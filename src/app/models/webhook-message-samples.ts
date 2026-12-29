import { IWebhookCustomization } from 'app/interfaces/i-webhook-customization';
import { IWebhookMessage } from 'app/interfaces/i-webhook-message';
import { Lobby } from 'app/models/lobby';
import { MultiplayerData } from 'app/models/store-multiplayer/multiplayer-data';
import { MultiplayerDataUser, Team } from 'app/models/store-multiplayer/multiplayer-data-user';
import { WebhookMessageBuilder } from 'app/models/webhook-message-builder';
import { WyMappool } from 'app/models/wytournament/mappool/wy-mappool';
import { WyModBracket } from 'app/models/wytournament/mappool/wy-mod-bracket';
import { WyModBracketMap } from 'app/models/wytournament/mappool/wy-mod-bracket-map';
import { WyStage } from 'app/models/wytournament/wy-stage';
import { WyTournament } from 'app/models/wytournament/wy-tournament';
import { WyWebhook } from 'app/models/wytournament/wy-webhook';

/**
 * The options of a webhook that decide which messages are sent
 */
export type WebhookMessageType = keyof Pick<WyWebhook, 'matchCreation' | 'picks' | 'bans' | 'matchResult' | 'matchSummary' | 'finalResult'>;

export class WebhookMessageSamples {
	private static readonly TEAM_ONE = 'Team Red';
	private static readonly TEAM_TWO = 'Team Blue';

	private static readonly NM1 = 1;
	private static readonly NM2 = 2;
	private static readonly HD2 = 4;
	private static readonly HR1 = 5;
	private static readonly DT1 = 6;

	/**
	 * Build a sample of every message a webhook can send
	 *
	 * @param referee the referee
	 * @param customization the customizations setup by the user
	 */
	public static build(referee: string, customization: IWebhookCustomization): Record<WebhookMessageType, IWebhookMessage> {
		const usernames: Record<number, string> = { 1: 'Red player', 2: 'Blue player' };
		const lobby = this.createLobby();

		const playedLobby = this.createLobby({
			teamOneScore: 1,
			multiplayerData: [this.createMultiplayerData()]
		});

		const finishedLobby = this.createLobby({
			teamOneScore: 5,
			teamTwoScore: 3,
			teamOneBans: [this.HD2],
			teamTwoBans: [this.HR1],
			teamOnePicks: [this.DT1],
			teamTwoPicks: [this.NM1, this.NM2]
		});

		return {
			matchCreation: WebhookMessageBuilder.buildMatchCreation(lobby, referee, customization, ['Streamer'], ['Caster 1', 'Caster 2']),
			picks: WebhookMessageBuilder.buildBeatmapPicked(lobby, referee, this.TEAM_TWO, this.getBeatmap(lobby, this.NM1), customization),
			bans: WebhookMessageBuilder.buildBanResult(lobby, this.TEAM_ONE, this.getBeatmap(lobby, this.HD2), referee, customization),
			matchResult: WebhookMessageBuilder.buildMatchFinishedResult(playedLobby, referee, userId => usernames[userId], customization),
			matchSummary: WebhookMessageBuilder.buildMatchSummary(finishedLobby, referee),
			finalResult: WebhookMessageBuilder.buildFinalResult(finishedLobby, null, referee, customization)
		};
	}

	/**
	 * Create a lobby where team two has the first pick
	 *
	 * @param init the properties to overwrite
	 */
	private static createLobby(init?: Partial<Lobby>): Lobby {
		const mappool = new WyMappool({
			name: 'Grand Finals',
			modBrackets: [
				this.createModBracket('NM', [this.NM1, this.NM2]),
				this.createModBracket('HD', [3, this.HD2]),
				this.createModBracket('HR', [this.HR1]),
				this.createModBracket('DT', [this.DT1])
			]
		});

		return new Lobby({
			tournament: new WyTournament({
				name: 'Tournament name',
				mappools: [mappool]
			}),
			mappool: mappool,
			selectedStage: new WyStage({ name: 'Grand Finals' }),
			multiplayerLink: 'https://osu.ppy.sh/community/matches/123456789',
			teamOneName: this.TEAM_ONE,
			teamTwoName: this.TEAM_TWO,
			firstPick: this.TEAM_TWO,
			...init
		});
	}

	/**
	 * Create a mod bracket with a beatmap for each of the given ids
	 *
	 * @param acronym the acronym of the mod bracket
	 * @param beatmapIds the ids of the beatmaps
	 */
	private static createModBracket(acronym: string, beatmapIds: number[]): WyModBracket {
		return new WyModBracket({
			acronym: acronym,
			beatmaps: beatmapIds.map((beatmapId, index) => new WyModBracketMap({
				index: index,
				beatmapId: beatmapId,
				beatmapsetId: 1167019,
				beatmapName: 'Artist - Title [Difficulty]',
				beatmapUrl: `https://osu.ppy.sh/beatmaps/${beatmapId}`
			}))
		});
	}

	/**
	 * Create the result of NM1, won by team one
	 */
	private static createMultiplayerData(): MultiplayerData {
		const multiplayerData = new MultiplayerData({
			beatmap_id: this.NM1,
			team_one_score: 954321,
			team_two_score: 912345
		});

		multiplayerData.addPlayer(new MultiplayerDataUser({
			slot: 0,
			user: 1,
			team: Team.Red,
			passed: 1,
			score: 954321,
			accuracy: 98.76
		}));

		multiplayerData.addPlayer(new MultiplayerDataUser({
			slot: 1,
			user: 2,
			team: Team.Blue,
			passed: 1,
			score: 912345,
			accuracy: 99.12
		}));

		return multiplayerData;
	}

	/**
	 * Get a beatmap from the mappool of the lobby
	 *
	 * @param lobby the lobby to get the beatmap from
	 * @param beatmapId the id of the beatmap
	 */
	private static getBeatmap(lobby: Lobby, beatmapId: number): WyModBracketMap {
		return lobby.mappool.modBrackets
			.flatMap(modBracket => modBracket.beatmaps)
			.find(beatmap => beatmap.beatmapId == beatmapId);
	}
}
