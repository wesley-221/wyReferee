import { Injectable } from '@angular/core';
import { INavigationItem } from '../../../interfaces/i-navigation-item';
import { AuthenticateService } from '../../../services/authenticate.service';
import { BehaviorSubject, Observable, Subscription, map, shareReplay } from 'rxjs';
import { WyTournament } from '../../../models/wytournament/wy-tournament';
import { PageState, TournamentEditStateService } from './tournament-edit-state.service';

@Injectable({
	providedIn: 'root'
})
export class ManagementSidebarService {
	isLoggedIn$ = this.authenticateService.userLoggedIn()
		.pipe(
			map(loggedIn => {
				return loggedIn ?? false;
			}),
			shareReplay(1)
		);

	isTournamentManager$ = this.authenticateService.userLoggedIn()
		.pipe(
			map(() => {
				const user = this.authenticateService.loggedInUser;
				return user && (user.isAdmin || user.isTournamentManager) ? true : false;
			}),
			shareReplay(1)
		);

	baseLink: string;

	private readonly defaultRoutesItems: INavigationItem[] = [
		{ type: 'header', header: 'browse' },
		{ icon: 'computer', header: 'local', link: 'local-tournaments' },
		{ icon: 'language', header: 'published', link: 'published-tournaments', showIfObservable: this.isLoggedIn$ },
		{ type: 'header', header: 'actions' },
		{ icon: 'add', header: 'create', link: 'tournament-create/0/0' },
		{ icon: 'cloud_download', header: 'import tournament', link: 'import-tournament', showIfObservable: this.isLoggedIn$ },
		{ icon: 'admin_panel_settings', header: 'administrator', link: 'administrator-tournaments', showIfObservable: this.isTournamentManager$ },
	];

	private sidebarMenu$: BehaviorSubject<INavigationItem[]>;
	private tournament$: BehaviorSubject<WyTournament>;
	private pageStateSubscription: Subscription;

	constructor(
		private authenticateService: AuthenticateService,
		private tournamentEditStateService: TournamentEditStateService
	) {
		this.sidebarMenu$ = new BehaviorSubject<INavigationItem[]>(this.defaultRoutesItems);
		this.tournament$ = new BehaviorSubject<WyTournament>(null);
	}

	getSidebarMenu(): Observable<INavigationItem[]> {
		return this.sidebarMenu$.asObservable();
	}

	setTournamentManagementItems(type: 'local' | 'published' | 'create') {
		const tournament = this.tournament$.value;

		if (!tournament) {
			return;
		}

		this.pageStateSubscription?.unsubscribe();
		this.pageStateSubscription = this.tournamentEditStateService.pageState$.subscribe(pageState => {
			this.sidebarMenu$.next(this.buildTournamentManagementItems(tournament.id, type, pageState));
		});
	}

	setDefaultItems() {
		this.pageStateSubscription?.unsubscribe();
		this.pageStateSubscription = null;

		this.sidebarMenu$.next(this.defaultRoutesItems);
		this.baseLink = null;
	}

	setTournament(tournament: WyTournament) {
		this.tournament$.next(tournament);
	}

	private buildTournamentManagementItems(tournamentId: number, type: 'local' | 'published' | 'create', pageState: PageState): INavigationItem[] {
		this.baseLink = `/tournament-management/${type == 'create' ? 'tournament-create' : 'tournament-edit'}/${type == 'published' ? 1 : 0}/${tournamentId ?? 0}`;

		return [
			{ type: 'link', icon: 'arrow_back', header: 'management', link: '/tournament-management' },
			{ type: 'divider' },

			{ type: 'header', header: 'settings' },

			{ icon: 'settings', header: 'general', link: `${this.baseLink}/general`, validationBadgeCount: pageState.general.errorCount },
			{ icon: 'link', header: 'wyBin', link: `${this.baseLink}/wybin`, validationBadgeCount: pageState.wyBin.errorCount },
			{ icon: 'lock', header: 'access', link: `${this.baseLink}/access`, validationBadgeCount: pageState.access.errorCount },
			{ icon: 'webhook', header: 'webhooks', link: `${this.baseLink}/webhooks`, validationBadgeCount: pageState.webhooks.errorCount },
			{ icon: 'message', header: 'triggers', link: `${this.baseLink}/trigger-messages`, validationBadgeCount: pageState.triggerMessages.errorCount },

			{ type: 'header', header: 'structure' },

			{ icon: 'air', header: 'match flow', link: `${this.baseLink}/match-flow`, validationBadgeCount: pageState.matchFlow.errorCount },
			{ icon: 'timeline', header: 'stages', link: `${this.baseLink}/stages`, validationBadgeCount: pageState.stages.errorCount },
			{ icon: 'people', header: 'participants', link: `${this.baseLink}/participants`, validationBadgeCount: pageState.participants.errorCount },
			{ icon: 'map', header: 'mappools', link: `${this.baseLink}/mappools`, validationBadgeCount: pageState.mappools.errorCount }
		];
	}
}
