import { HttpErrorResponse } from '@angular/common/http';
import { Component, OnDestroy, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { User } from 'app/models/authentication/user';
import { ToastType } from 'app/models/toast';
import { WyTournament } from 'app/models/wytournament/wy-tournament';
import { AuthenticateService } from 'app/services/authenticate.service';
import { ElectronService } from 'app/services/electron.service';
import { ToastService } from 'app/services/toast.service';
import { WybinService } from 'app/services/wybin.service';
import { Subject, finalize, takeUntil } from 'rxjs';
import { TournamentAccessFilter, TournamentAccessMember, TournamentAccessRole } from '../../../interfaces/tournament-access-member.interface';
import { TournamentEditStateService } from '../../../services/tournament-edit-state.service';

@Component({
	selector: 'app-tournament-access',
	templateUrl: './tournament-access.component.html',
	styleUrls: ['./tournament-access.component.scss'],
	changeDetection: ChangeDetectionStrategy.Eager,
	standalone: false
})
export class TournamentAccessComponent implements OnInit, OnDestroy {
	tournament: WyTournament;
	members: TournamentAccessMember[];

	osuUsername: string;
	searchFilter: string;
	roleFilter: TournamentAccessFilter;

	addingPerson: boolean;
	importingFromWyBin: boolean;

	private destroyed$ = new Subject<void>();

	constructor(
		public electronService: ElectronService,
		private authenticateService: AuthenticateService,
		private toastService: ToastService,
		private wybinService: WybinService,
		private tournamentEditStateService: TournamentEditStateService
	) {
		this.members = [];

		this.osuUsername = '';
		this.searchFilter = '';
		this.roleFilter = 'all';

		this.addingPerson = false;
		this.importingFromWyBin = false;
	}

	get adminCount(): number {
		return this.members.filter(member => member.role === 'admin').length;
	}

	get filteredMembers(): TournamentAccessMember[] {
		const search = this.searchFilter.trim().toLowerCase();

		return this.members.filter(member =>
			(this.roleFilter === 'all' || member.role === this.roleFilter) &&
			member.user.username.toLowerCase().includes(search)
		);
	}

	ngOnInit(): void {
		this.tournamentEditStateService.getDraft$()
			.pipe(
				takeUntil(this.destroyed$)
			)
			.subscribe(tournament => {
				this.tournament = tournament;
				this.members = tournament ? this.getMembers(tournament) : [];
			});
	}

	ngOnDestroy(): void {
		this.destroyed$.next();
		this.destroyed$.complete();
	}

	trackByUserId(_index: number, member: TournamentAccessMember): number {
		return member.user.id;
	}

	/**
	 * Import staff members from wyBin
	 */
	importWyBinStaff() {
		this.importingFromWyBin = true;

		const tournament = this.tournamentEditStateService.getCurrent();

		this.wybinService.importStaff(tournament.wyBinTournamentId).subscribe({
			next: (allStaff: any[]) => {
				const newAdmins = [...tournament.administrators];
				const newAvailableTo = [...tournament.availableTo];

				for (const staff of allStaff) {
					if (staff.user == null) {
						continue;
					}

					const user = User.makeTrueCopy(staff.user);

					const isHost = staff.roles.some(r => r.tournamentHostPermission === true);
					const isReferee = staff.roles.some(r => r.refereePermission === true);

					if (isHost && !newAdmins.find(u => u.id == user.id)) {
						newAdmins.push(user);
					}

					if (isReferee && !newAvailableTo.find(u => u.id == user.id)) {
						newAvailableTo.push(user);
					}
				}

				this.tournamentEditStateService.updateAccessState({
					administrators: newAdmins,
					availableTo: newAvailableTo
				});

				this.toastService.addToast('All staff members have been imported from wyBin.');

				this.importingFromWyBin = false;
			},
			error: (error: HttpErrorResponse) => {
				this.toastService.addToast(error.error.message, ToastType.Error);

				this.importingFromWyBin = false;
			}
		});
	}

	/**
	 * Look up the entered osu! username and give the user access to the tournament
	 */
	addPerson(): void {
		const osuUsername = this.osuUsername.trim();

		if (!osuUsername || this.addingPerson) {
			return;
		}

		this.addingPerson = true;

		this.authenticateService.getUserByOsuUsername(osuUsername)
			.pipe(
				takeUntil(this.destroyed$),
				finalize(() => this.addingPerson = false)
			)
			.subscribe({
				next: foundUser => {
					const user = User.makeTrueCopy(foundUser);

					if (this.members.some(member => member.user.id === user.id)) {
						this.toastService.addToast(`${user.username} has already been added.`, ToastType.Warning);
						return;
					}

					const { administrators, availableTo } = this.tournamentEditStateService.getCurrent();

					this.tournamentEditStateService.updateAccessState({
						administrators: administrators,
						availableTo: [...availableTo, user]
					});

					this.osuUsername = '';
					this.toastService.addToast(`Successfully added ${user.username} to the tournament.`);
				},
				error: (error: HttpErrorResponse) => {
					this.toastService.addToast(error.error?.message ?? `Unable to find ${osuUsername}.`, ToastType.Error);
				}
			});
	}

	/**
	 * Change the role of a user. Admins keep their regular access, so that they stay in the list when they are no longer an admin
	 *
	 * @param user the user to change the role of
	 * @param role the new role of the user
	 */
	changeRole(user: User, role: TournamentAccessRole): void {
		const { administrators, availableTo } = this.tournamentEditStateService.getCurrent();
		const otherAdministrators = administrators.filter(administrator => administrator.id !== user.id);
		const hasAccess = availableTo.some(u => u.id === user.id);

		this.tournamentEditStateService.updateAccessState({
			administrators: role === 'admin' ? [...otherAdministrators, user] : otherAdministrators,
			availableTo: hasAccess ? availableTo : [...availableTo, user]
		});
	}

	/**
	 * Remove a user from the tournament, regardless of their role
	 *
	 * @param user the user to remove
	 */
	removePerson(user: User): void {
		const { administrators, availableTo } = this.tournamentEditStateService.getCurrent();

		this.tournamentEditStateService.updateAccessState({
			administrators: administrators.filter(administrator => administrator.id !== user.id),
			availableTo: availableTo.filter(u => u.id !== user.id)
		});

		this.toastService.addToast(`Successfully removed ${user.username} from the tournament.`);
	}

	/**
	 * Combine the administrators and users with access into a single list
	 *
	 * @param tournament the tournament to get the members of
	 */
	private getMembers(tournament: WyTournament): TournamentAccessMember[] {
		const administratorIds = new Set(tournament.administrators.map(administrator => administrator.id));

		const members: TournamentAccessMember[] = [
			...tournament.administrators.map(user => ({ user, role: 'admin' as const })),
			...tournament.availableTo
				.filter(user => !administratorIds.has(user.id))
				.map(user => ({ user, role: 'access' as const }))
		];

		const currentPositions = new Map(this.members.map((member, index) => [member.user.id, index]));
		const getPosition = (member: TournamentAccessMember) => currentPositions.get(member.user.id) ?? currentPositions.size;

		return members.sort((a, b) => getPosition(a) - getPosition(b));
	}
}
