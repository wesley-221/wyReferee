import { Component, OnDestroy, OnInit, TemplateRef, ChangeDetectionStrategy } from '@angular/core';
import { AbstractControl, FormArray, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { IWebhookMessage } from 'app/interfaces/i-webhook-message';
import { WebhookMessageSamples, WebhookMessageType } from 'app/models/webhook-message-samples';
import { IrcService } from 'app/services/irc.service';
import { WebhookStoreService } from 'app/services/storage/webhook-store.service';
import { WebhookService } from 'app/services/webhook.service';
import { TournamentEditStateService } from '../../../services/tournament-edit-state.service';
import { debounceTime, filter, Subject, takeUntil } from 'rxjs';
import { TournamentWebhookForm } from '../../../interfaces/tournament-webhook-form.interface';

interface WebhookMessageOption {
	type: WebhookMessageType;
	name: string;
	description: string;
}

interface WebhookMessageGroup {
	title: string;
	options: WebhookMessageOption[];
}

@Component({
	selector: 'app-tournament-webhook',
	templateUrl: './tournament-webhook.component.html',
	styleUrls: ['./tournament-webhook.component.scss'],
	changeDetection: ChangeDetectionStrategy.Eager,
	standalone: false
})
export class TournamentWebhookComponent implements OnInit, OnDestroy {
	form: FormGroup;

	selectedIndex: number;
	isSendingTest: boolean;

	sampleMessages: Record<WebhookMessageType, IWebhookMessage>;

	readonly messageGroups: WebhookMessageGroup[] = [
		{
			title: 'Before the match',
			options: [
				{ type: 'matchCreation', name: 'Match creation', description: 'Twitch commands and link to multiplayer lobby' }
			]
		},
		{
			title: 'During the match',
			options: [
				{ type: 'picks', name: 'Picks', description: 'Who picked which beatmap' },
				{ type: 'bans', name: 'Bans', description: 'Who banned which beatmap' },
				{ type: 'matchResult', name: 'Match result', description: 'Winner of each beatmap and the current score' }
			]
		},
		{
			title: 'Sent by the referee',
			options: [
				{ type: 'matchSummary', name: 'Match summary', description: 'All picks and bans, when you press the summary button' },
				{ type: 'finalResult', name: 'Final result', description: 'Final score, multiplayer link, first pick and bans' }
			]
		}
	];

	private destroyed$: Subject<void>;

	constructor(
		private tournamentEditStateService: TournamentEditStateService,
		private webhookService: WebhookService,
		private webhookStore: WebhookStoreService,
		private ircService: IrcService,
		private dialog: MatDialog
	) {
		this.form = new FormGroup({
			webhooks: new FormArray([])
		});

		this.selectedIndex = 0;
		this.isSendingTest = false;
		this.destroyed$ = new Subject<void>();
	}

	ngOnInit(): void {
		this.tournamentEditStateService.getDraft$()
			.pipe(
				filter(v => !!v),
				takeUntil(this.destroyed$)
			)
			.subscribe(tournament => {
				if (this.webhooks.length === 0) {
					const formArray = new FormArray(
						tournament.webhooks.map(w => this.createWebhookGroup(w))
					);

					this.form.setControl('webhooks', formArray, { emitEvent: false });
				}
				else {
					tournament.webhooks.forEach((cm, i) => {
						this.webhooks.at(i)?.patchValue(cm, { emitEvent: false });
					});
				}
			});

		this.form.valueChanges
			.pipe(
				takeUntil(this.destroyed$),
				debounceTime(200)
			)
			.subscribe(value => {
				this.tournamentEditStateService.updateWebhooksForm(value.webhooks);
			});

		this.webhookStore.watchWebhookSettings()
			.pipe(
				filter(settings => settings != null),
				takeUntil(this.destroyed$)
			)
			.subscribe(settings => {
				this.sampleMessages = WebhookMessageSamples.build(this.getRefereeName(), settings);
			});
	}

	ngOnDestroy(): void {
		this.destroyed$.next();
		this.destroyed$.complete();
	}

	get webhooks(): FormArray {
		return this.form.get('webhooks') as FormArray;
	}

	get selectedWebhook(): FormGroup | null {
		return (this.webhooks.at(this.selectedIndex) as FormGroup) ?? null;
	}

	selectWebhook(index: number): void {
		this.selectedIndex = index;
	}

	createWebhook(): void {
		this.webhooks.push(this.createWebhookGroup());
		this.selectedIndex = this.webhooks.length - 1;
	}

	removeWebhook(index: number): void {
		this.webhooks.removeAt(index);
		this.selectedIndex = Math.max(0, Math.min(this.selectedIndex, this.webhooks.length - 1));
	}

	/**
	 * Check if the given webhook sends at least one message
	 *
	 * @param webhook the webhook to check
	 */
	hasEnabledMessages(webhook: AbstractControl): boolean {
		return this.messageGroups.some(group => group.options.some(option => webhook.get(option.type).value));
	}

	/**
	 * Get the names of the messages that the given webhook sends
	 *
	 * @param webhook the webhook to get the messages from
	 */
	getEnabledMessages(webhook: AbstractControl): string {
		const enabledMessages = this.messageGroups
			.flatMap(group => group.options)
			.filter(option => webhook.get(option.type).value)
			.map(option => option.name);

		return enabledMessages.length > 0 ? enabledMessages.join(', ') : 'No messages';
	}

	/**
	 * Send a test message to the selected webhook
	 */
	async sendTest(): Promise<void> {
		const { url, name } = this.selectedWebhook.value;

		this.isSendingTest = true;

		try {
			await this.webhookService.sendTestMessage(url, name, this.getRefereeName());
		}
		finally {
			this.isSendingTest = false;
		}
	}

	/**
	 * Open the dialog that explains how to create a webhook
	 *
	 * @param instructions the template of the dialog
	 */
	openInstructions(instructions: TemplateRef<unknown>): void {
		this.dialog.open(instructions, { width: '560px' });
	}

	/**
	 * Get the name of the referee, or a placeholder when not logged in to irc
	 */
	private getRefereeName(): string {
		const username = this.ircService.authenticatedUser;

		return username && username != 'none' ? username : 'Referee';
	}

	private createWebhookGroup(webhook?: TournamentWebhookForm): FormGroup {
		return new FormGroup({
			id: new FormControl(webhook?.id || null),
			name: new FormControl(webhook?.name || '', Validators.required),
			url: new FormControl(webhook?.url || '', Validators.required),
			matchCreation: new FormControl(webhook?.matchCreation ?? false),
			picks: new FormControl(webhook?.picks ?? false),
			bans: new FormControl(webhook?.bans ?? true),
			matchSummary: new FormControl(webhook?.matchSummary ?? false),
			matchResult: new FormControl(webhook?.matchResult ?? true),
			finalResult: new FormControl(webhook?.finalResult ?? true)
		});
	}
}
