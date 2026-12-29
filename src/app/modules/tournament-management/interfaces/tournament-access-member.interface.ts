import { User } from '../../../models/authentication/user';

export type TournamentAccessRole = 'admin' | 'access';

export type TournamentAccessFilter = 'all' | TournamentAccessRole;

export interface TournamentAccessMember {
	user: User;
	role: TournamentAccessRole;
}
