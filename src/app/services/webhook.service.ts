import { Injectable } from '@angular/core';
import { CacheService } from './cache.service';
import { Lobby } from 'app/models/lobby';
import { WyModBracketMap } from 'app/models/wytournament/mappool/wy-mod-bracket-map';
import { ToastService } from './toast.service';
import { ToastType } from 'app/models/toast';
import { WebhookStoreService } from './storage/webhook-store.service';
import { filter, take } from 'rxjs';
import { IWebhookCustomization } from 'app/interfaces/i-webhook-customization';
import { WebhookMessageBuilder } from 'app/models/webhook-message-builder';

@Injectable({
	providedIn: 'root'
})
export class WebhookService {
	authorImage: string;
	authorName: string;
	bottomImage: string;
	footerIconUrl: string;
	footerText: string;

	constructor(private cacheService: CacheService, private toastService: ToastService, private webhookStore: WebhookStoreService) {
		webhookStore
			.watchWebhookSettings()
			.pipe(
				filter(webhookStore => webhookStore != null),
				take(1)
			)
			.subscribe(webhookStore => {
				this.authorImage = webhookStore.authorImage;
				this.authorName = webhookStore.authorName;
				this.bottomImage = webhookStore.bottomImage;
				this.footerIconUrl = webhookStore.footerIconUrl;
				this.footerText = webhookStore.footerText;
			});
	}

	/**
	 * Update the webhook customizations
	 */
	updateWebhookCustomization(authorImage: string, authorName: string, bottomImage: string, footerIconUrl: string, footerText: string): void {
		const fields = [
			{ key: 'authorImage', value: authorImage, property: 'authorImage' },
			{ key: 'authorName', value: authorName, property: 'authorName' },
			{ key: 'bottomImage', value: bottomImage, property: 'bottomImage' },
			{ key: 'footerIconUrl', value: footerIconUrl, property: 'footerIconUrl' },
			{ key: 'footerText', value: footerText, property: 'footerText' }
		];

		fields.forEach(field => {
			this.webhookStore.set(field.key, field.value);
			this[field.property] = field.value;
		});
	}

	/**
	 * Send final result to discord through a webhook
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param extraMessage the extra message
	 * @param referee the referee
	 */
	sendFinalResult(selectedLobby: Lobby, extraMessage: string, referee: string) {
		// Dont send webhooks if its disabled
		if (!this.doSendWebhooks(selectedLobby)) {
			return;
		}

		const body = WebhookMessageBuilder.buildFinalResult(selectedLobby, extraMessage, referee, this.getCustomization());

		for (const webhook of selectedLobby.tournament.webhooks) {
			if (webhook.finalResult == true) {
				window.electronApi.webhook.sendWebhook(webhook.url, body).then(() => {
					this.toastService.addToast('Successfully send the message to Discord.');
				});
			}
		}
	}

	/**
	 * Send win by default message to discord through a webhook
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param extraMessage the extra message
	 * @param wbdWinningTeam the team that has the win
	 * @param wbdLosingTeam the team that has the loss
	 * @param referee the referee
	 */
	sendWinByDefaultResult(selectedLobby: Lobby, extraMessage: string, wbdWinningTeam: string, wbdLosingTeam: string, referee: string) {
		// Dont send webhooks if its disabled
		if (!this.doSendWebhooks(selectedLobby)) {
			return;
		}

		const body = WebhookMessageBuilder.buildWinByDefaultResult(selectedLobby, extraMessage, wbdWinningTeam, wbdLosingTeam, referee, this.getCustomization());

		for (const webhook of selectedLobby.tournament.webhooks) {
			if (webhook.finalResult == true) {
				window.electronApi.webhook.sendWebhook(webhook.url, body).then(() => {
					this.toastService.addToast('Successfully send the message to Discord.');
				});
			}
		}
	}

	/**
	 * Send qualifier lobby message to discord through a webhook
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param extraMessage the extra message
	 * @param referee the referee
	 */
	sendQualifierResult(selectedLobby: Lobby, extraMessage: string, referee: string) {
		// Dont send webhooks if its disabled
		if (!this.doSendWebhooks(selectedLobby)) {
			return;
		}

		const body = WebhookMessageBuilder.buildQualifierResult(selectedLobby, extraMessage, referee, this.getCustomization());

		for (const webhook of selectedLobby.tournament.webhooks) {
			if (webhook.finalResult == true) {
				window.electronApi.webhook.sendWebhook(webhook.url, body).then(() => {
					this.toastService.addToast('Successfully send the message to Discord.');
				});
			}
		}
	}

	/**
	 * Send the ban through a discord webhook
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param teamName the name of the banner
	 * @param ban the map that was banned
	 * @param referee the referee
	 */
	sendBanResult(selectedLobby: Lobby, teamName: string, ban: WyModBracketMap, referee: string) {
		// Dont send webhooks if its disabled
		if (!this.doSendWebhooks(selectedLobby)) {
			return;
		}

		const body = WebhookMessageBuilder.buildBanResult(selectedLobby, teamName, ban, referee, this.getCustomization());

		for (const webhook of selectedLobby.tournament.webhooks) {
			if (webhook.bans == true) {
				window.electronApi.webhook.sendWebhook(webhook.url, body);
			}
		}
	}

	/**
	 * Send the protect through a discord webhook
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param teamName the name of the banner
	 * @param protect the map that was protected
	 * @param referee the referee
	 */
	sendProtectResult(selectedLobby: Lobby, teamName: string, protect: WyModBracketMap, referee: string) {
		// Dont send webhooks if its disabled
		if (!this.doSendWebhooks(selectedLobby)) {
			return;
		}

		const body = WebhookMessageBuilder.buildProtectResult(selectedLobby, teamName, protect, referee, this.getCustomization());

		for (const webhook of selectedLobby.tournament.webhooks) {
			if (webhook.bans == true) {
				window.electronApi.webhook.sendWebhook(webhook.url, body);
			}
		}
	}

	/**
	 * Send a summary of the match through a discord webhook
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param referee the referee that is running the lobby
	 */
	sendMatchSummary(selectedLobby: Lobby, referee: string) {
		if (!this.doSendWebhooks(selectedLobby)) {
			return;
		}

		const body = WebhookMessageBuilder.buildMatchSummary(selectedLobby, referee);

		for (const webhook of selectedLobby.tournament.webhooks) {
			if (webhook.matchSummary == true) {
				window.electronApi.webhook.sendWebhook(webhook.url, body);
			}
		}
	}

	/**
	 * Send the result of the last played beatmap to a discord webhook
	 *
	 * @param multiplayerLobby the lobby to get the data from
	 * @param referee the referee
	 */
	sendMatchFinishedResult(multiplayerLobby: Lobby, referee: string) {
		// Dont send webhooks if its disabled
		if (!this.doSendWebhooks(multiplayerLobby)) {
			return;
		}

		const getUsername = (userId: number) => this.cacheService.getCachedUser(userId).username;
		const body = WebhookMessageBuilder.buildMatchFinishedResult(multiplayerLobby, referee, getUsername, this.getCustomization());

		// Map is a warmup map most likely, skip
		if (body == null) {
			return;
		}

		for (const webhook of multiplayerLobby.tournament.webhooks) {
			if (webhook.matchResult == true) {
				window.electronApi.webhook.sendWebhookMainOnly(webhook.url, body);
			}
		}
	}

	/**
	 * Send the multiplayer lobby details through a discord webhook
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param referee the referee
	 */
	sendMatchCreation(selectedLobby: Lobby, referee: string, streamerList?: string[], commentatorList?: string[]): void {
		// Dont send webhooks if its disabled
		if (!this.doSendWebhooks(selectedLobby, true)) {
			return;
		}

		const body = WebhookMessageBuilder.buildMatchCreation(selectedLobby, referee, this.getCustomization(), streamerList, commentatorList);

		for (const webhook of selectedLobby.tournament.webhooks) {
			if (webhook.matchCreation == true) {
				window.electronApi.webhook.sendWebhook(webhook.url, body);
			}
		}
	}

	/**
	 * Send the picked beatmap through a discord webhook
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param referee the referee
	 * @param teamName the team that picked the map
	 * @param pick the picked map
	 */
	sendBeatmapPicked(selectedLobby: Lobby, referee: string, teamName: string, pick: WyModBracketMap): void {
		// Dont send webhooks if its disabled
		if (!this.doSendWebhooks(selectedLobby)) {
			return;
		}

		// Dont send webhook if its a qualifier lobby
		if (selectedLobby.isQualifierLobby == true) {
			return;
		}

		const body = WebhookMessageBuilder.buildBeatmapPicked(selectedLobby, referee, teamName, pick, this.getCustomization());

		for (const webhook of selectedLobby.tournament.webhooks) {
			if (webhook.picks == true) {
				window.electronApi.webhook.sendWebhook(webhook.url, body);
			}
		}
	}

	/**
	 * Send a test message to a discord webhook
	 *
	 * @param webhookUrl the url of the webhook
	 * @param webhookName the name of the webhook
	 * @param referee the referee
	 */
	async sendTestMessage(webhookUrl: string, webhookName: string, referee: string): Promise<void> {
		const body = WebhookMessageBuilder.buildTestMessage(webhookName, referee, this.getCustomization());

		try {
			await window.electronApi.webhook.sendWebhook(webhookUrl, body);

			this.toastService.addToast('Successfully sent the test message to Discord.');
		}
		catch {
			this.toastService.addToast('Unable to send the test message. Make sure the webhook URL is correct.', ToastType.Error);
		}
	}

	/**
	 * Get the webhook customizations setup by the user
	 */
	private getCustomization(): IWebhookCustomization {
		return {
			authorImage: this.authorImage,
			authorName: this.authorName,
			bottomImage: this.bottomImage,
			footerIconUrl: this.footerIconUrl,
			footerText: this.footerText
		};
	}

	/**
	 * Check if webhooks are supposed to be sent
	 *
	 * @param lobby the lobby to check
	 */
	private doSendWebhooks(lobby: Lobby, matchCreation?: boolean): boolean {
		if (lobby.sendWebhooks == null || lobby.sendWebhooks == undefined || lobby.sendWebhooks == false) {
			return false;
		}

		if (lobby.isQualifierLobby == true) {
			if (matchCreation == true) {
				return true;
			}
			else {
				return false;
			}
		}

		return true;
	}
}
