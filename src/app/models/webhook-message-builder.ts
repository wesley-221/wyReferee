import { IWebhookCustomization } from 'app/interfaces/i-webhook-customization';
import { IWebhookMessage } from 'app/interfaces/i-webhook-message';
import { Lobby } from 'app/models/lobby';
import { MultiplayerDataUser } from 'app/models/store-multiplayer/multiplayer-data-user';
import { WyModBracketMap } from 'app/models/wytournament/mappool/wy-mod-bracket-map';

export class WebhookMessageBuilder {
	/**
	 * Build the final result message
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param extraMessage the extra message
	 * @param referee the referee
	 * @param customization the customizations setup by the user
	 */
	public static buildFinalResult(selectedLobby: Lobby, extraMessage: string, referee: string, customization: IWebhookCustomization): IWebhookMessage {
		const scoreString = (selectedLobby.getTeamOneScore() > selectedLobby.getTeamTwoScore()) ?
			`**Score:** __${this.escape(selectedLobby.teamOneName)}__ | **${selectedLobby.getTeamOneScore()}** - ${selectedLobby.getTeamTwoScore()} | ${this.escape(selectedLobby.teamTwoName)}` :
			`**Score:** ${this.escape(selectedLobby.teamOneName)} | ${selectedLobby.getTeamOneScore()} - **${selectedLobby.getTeamTwoScore()}** | __${this.escape(selectedLobby.teamTwoName)}__`;

		const body: IWebhookMessage = {
			embeds: [
				{
					title: `${selectedLobby.selectedStage.name}: **${this.escape(selectedLobby.teamOneName)}** vs. **${this.escape(selectedLobby.teamTwoName)}**`,
					url: selectedLobby.multiplayerLink,
					description: `${scoreString} \n\n**First pick**: ${selectedLobby.firstPick} \n\n${selectedLobby.multiplayerLink}`,
					color: 15258703,
					footer: {
						text: `Match referee was ${this.escape(referee)}`
					},
					fields: []
				}
			]
		};

		const teamOneBans: any[] = [];
		const teamTwoBans: any[] = [];

		if (selectedLobby.teamOneBans.length > 0) {
			for (const ban of selectedLobby.teamOneBans) {
				for (const modBracket of selectedLobby.mappool.modBrackets) {
					for (const beatmap of modBracket.beatmaps) {
						if (beatmap.beatmapId == ban) {
							teamOneBans.push(`[${beatmap.beatmapName}](${beatmap.beatmapUrl})`);
						}
					}
				}
			}

			body.embeds[0].fields.push({
				name: `**${this.escape(selectedLobby.teamOneName)}** bans:`,
				value: teamOneBans.join('\n'),
				inline: true
			});

		}

		if (selectedLobby.teamTwoBans.length > 0) {
			for (const ban of selectedLobby.teamTwoBans) {
				for (const modBracket of selectedLobby.mappool.modBrackets) {
					for (const beatmap of modBracket.beatmaps) {
						if (beatmap.beatmapId == ban) {
							teamTwoBans.push(`[${beatmap.beatmapName}](${beatmap.beatmapUrl})`);
						}
					}
				}
			}

			body.embeds[0].fields.push({
				name: `**${this.escape(selectedLobby.teamTwoName)}** bans:`,
				value: teamTwoBans.join('\n'),
				inline: true
			});
		}

		if (extraMessage != null) {
			body.embeds[0].fields.push({
				name: `**Additional message by ${this.escape(referee)}**`,
				value: extraMessage,
			});
		}

		this.setCustomizedFields(body, customization, true);

		return body;
	}

	/**
	 * Build the win by default message
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param extraMessage the extra message
	 * @param wbdWinningTeam the team that has the win
	 * @param wbdLosingTeam the team that has the loss
	 * @param referee the referee
	 * @param customization the customizations setup by the user
	 */
	public static buildWinByDefaultResult(selectedLobby: Lobby, extraMessage: string, wbdWinningTeam: string, wbdLosingTeam: string, referee: string, customization: IWebhookCustomization): IWebhookMessage {
		let resultDescription = `**Score:** __${this.escape(wbdWinningTeam)}__ | 1 - 0 | ${this.escape(wbdLosingTeam)} \n\n__${this.escape(wbdLosingTeam)}__ failed to show up.`;

		if (wbdWinningTeam == 'no-one') {
			resultDescription = `**Score:** ${this.escape(selectedLobby.teamOneName)} | 0 - 0 | ${this.escape(selectedLobby.teamTwoName)} \n\nBoth __${this.escape(selectedLobby.teamOneName)}__ and __${this.escape(selectedLobby.teamTwoName)}__ failed to show up.`;
		}

		const body: IWebhookMessage = {
			embeds: [
				{
					title: `${selectedLobby.selectedStage.name}: **${this.escape(selectedLobby.teamOneName)}** vs. **${this.escape(selectedLobby.teamTwoName)}**`,
					description: resultDescription,
					color: 15258703,
					footer: {
						text: `Match referee was ${this.escape(referee)}`
					},
					fields: []
				}
			]
		};

		if (extraMessage != null) {
			body.embeds[0].fields.push({
				name: `**Additional message by ${this.escape(referee)}**`,
				value: extraMessage,
			});
		}

		this.setCustomizedFields(body, customization, false);

		return body;
	}

	/**
	 * Build the qualifier lobby message
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param extraMessage the extra message
	 * @param referee the referee
	 * @param customization the customizations setup by the user
	 */
	public static buildQualifierResult(selectedLobby: Lobby, extraMessage: string, referee: string, customization: IWebhookCustomization): IWebhookMessage {
		const body: IWebhookMessage = {
			embeds: [
				{
					title: selectedLobby.getQualifierName(),
					description: '',
					url: selectedLobby.multiplayerLink,
					color: 15258703,
					footer: {
						text: `Match referee was ${this.escape(referee)}`
					},
					fields: []
				}
			]
		};

		if (extraMessage != null) {
			body.embeds[0].fields.push({
				name: `**Additional message by ${this.escape(referee)}**`,
				value: extraMessage,
			});
		}

		this.setCustomizedFields(body, customization, true);

		return body;
	}

	/**
	 * Build the ban message
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param teamName the name of the team that banned the map
	 * @param ban the map that was banned
	 * @param referee the referee
	 * @param customization the customizations setup by the user
	 */
	public static buildBanResult(selectedLobby: Lobby, teamName: string, ban: WyModBracketMap, referee: string, customization: IWebhookCustomization): IWebhookMessage {
		const body: IWebhookMessage = {
			embeds: [
				{
					title: `🔨 Ban update - ${this.escape(selectedLobby.teamOneName)} vs. ${this.escape(selectedLobby.teamTwoName)}`,
					url: selectedLobby.multiplayerLink,
					description: `**${this.escape(teamName)}** has banned [**${ban.beatmapName}**](${ban.beatmapUrl})`,
					color: 15258703,
					footer: {
						text: `Match referee was ${this.escape(referee)}`
					},
					thumbnail: {
						url: `https://b.ppy.sh/thumb/${ban.beatmapsetId}.jpg`
					},
					fields: []
				}
			]
		};

		this.setCustomizedFields(body, customization, false);

		return body;
	}

	/**
	 * Build the protect message
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param teamName the name of the team that protected the map
	 * @param protect the map that was protected
	 * @param referee the referee
	 * @param customization the customizations setup by the user
	 */
	public static buildProtectResult(selectedLobby: Lobby, teamName: string, protect: WyModBracketMap, referee: string, customization: IWebhookCustomization): IWebhookMessage {
		const body: IWebhookMessage = {
			embeds: [
				{
					title: `🛡 Protect update - ${this.escape(selectedLobby.teamOneName)} vs. ${this.escape(selectedLobby.teamTwoName)}`,
					url: selectedLobby.multiplayerLink,
					description: `**${this.escape(teamName)}** has protected [**${protect.beatmapName}**](${protect.beatmapUrl})`,
					color: 15258703,
					footer: {
						text: `Match referee was ${this.escape(referee)}`
					},
					thumbnail: {
						url: `https://b.ppy.sh/thumb/${protect.beatmapsetId}.jpg`
					},
					fields: []
				}
			]
		};

		this.setCustomizedFields(body, customization, false);

		return body;
	}

	/**
	 * Build the match summary message. The user customizations are not applied to this message
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param referee the referee that is running the lobby
	 */
	public static buildMatchSummary(selectedLobby: Lobby, referee: string): IWebhookMessage {
		const teamOneBans = [];
		const teamTwoBans = [];

		for (const ban of selectedLobby.teamOneBans) {
			teamOneBans.push(selectedLobby.tournament.getBeatmapForMatchSummary(ban));
		}

		for (const ban of selectedLobby.teamTwoBans) {
			teamTwoBans.push(selectedLobby.tournament.getBeatmapForMatchSummary(ban));
		}

		const firstPickTeam = selectedLobby.firstPick == selectedLobby.teamOneName ? 1 : 2;
		const teamOneLength = selectedLobby.teamOnePicks.length;
		const teamTwoLength = selectedLobby.teamTwoPicks.length;
		const maxLength = Math.max(teamOneLength, teamTwoLength);

		const picks: string[] = [];

		for (let i = 0; i < maxLength; i++) {
			if (firstPickTeam === 1) {
				if (i < teamOneLength) {
					const teamOnePick = selectedLobby.teamOnePicks[i];
					picks.push(`${selectedLobby.tournament.getBeatmapForMatchSummary(teamOnePick)} was picked by **${this.escape(selectedLobby.teamOneName)}**`);
				}
				if (i < teamTwoLength) {
					const teamTwoPick = selectedLobby.teamTwoPicks[i];
					picks.push(`${selectedLobby.tournament.getBeatmapForMatchSummary(teamTwoPick)} was picked by **${this.escape(selectedLobby.teamTwoName)}**`);
				}
			} else if (firstPickTeam === 2) {
				if (i < teamTwoLength) {
					const teamTwoPick = selectedLobby.teamTwoPicks[i];
					picks.push(`${selectedLobby.tournament.getBeatmapForMatchSummary(teamTwoPick)} was picked by **${this.escape(selectedLobby.teamTwoName)}**`);
				}
				if (i < teamOneLength) {
					const teamOnePick = selectedLobby.teamOnePicks[i];
					picks.push(`${selectedLobby.tournament.getBeatmapForMatchSummary(teamOnePick)} was picked by **${this.escape(selectedLobby.teamOneName)}**`);
				}
			}
		}

		const body: IWebhookMessage = {
			embeds: [
				{
					title: `Match summary - ${this.escape(selectedLobby.teamOneName)} vs. ${this.escape(selectedLobby.teamTwoName)}`,
					url: selectedLobby.multiplayerLink,
					color: 15258703,
					footer: {
						text: `Match referee was ${this.escape(referee)}`
					},
					fields: []
				}
			]
		};

		body.embeds[0].fields.push(
			{
				name: `${this.escape(selectedLobby.teamOneName)} bans`,
				value: teamOneBans.join('\n'),
				inline: true
			},
			{
				name: `${this.escape(selectedLobby.teamTwoName)} bans`,
				value: teamTwoBans.join('\n'),
				inline: true
			});

		body.embeds[0].fields.push(
			{
				name: 'Match picks',
				value: picks.join('\n')
			});

		return body;
	}

	/**
	 * Build the message for the result of the last played beatmap.
	 * Returns null when the beatmap is not in any of the mappools, which most likely means it was a warmup
	 *
	 * @param multiplayerLobby the lobby to get the data from
	 * @param referee the referee
	 * @param getUsername resolves the username of the given user id
	 * @param customization the customizations setup by the user
	 */
	public static buildMatchFinishedResult(multiplayerLobby: Lobby, referee: string, getUsername: (userId: number) => string, customization: IWebhookCustomization): IWebhookMessage {
		const lastMultiplayerData = multiplayerLobby.multiplayerData[multiplayerLobby.multiplayerData.length - 1];

		let foundBeatmap: WyModBracketMap = null;

		for (const mappool of multiplayerLobby.tournament.mappools) {
			for (const modBracket of mappool.modBrackets) {
				for (const beatmap of modBracket.beatmaps) {
					if (beatmap.beatmapId == lastMultiplayerData.beatmap_id) {
						foundBeatmap = WyModBracketMap.makeTrueCopy(beatmap);

						break;
					}
				}
			}
		}

		// Map is a warmup map most likely, skip
		if (foundBeatmap == null) {
			return null;
		}

		let resultString = '';
		let embedHeader = '';
		let lostTheirPick = false;

		const winningTeam = WyModBracketMap.getWinningTeam(foundBeatmap, lastMultiplayerData);
		const compare = foundBeatmap.winningConditionCompare ?? 'score';
		let diffText = '';

		if (compare === 'accuracy') {
			diffText = `${Math.abs(lastMultiplayerData.getTeamOneAccuracy() - lastMultiplayerData.getTeamTwoAccuracy()).toFixed(2)}% accuracy`;
		}
		else if (compare === 'misses') {
			diffText = `${Math.abs(lastMultiplayerData.getTeamOneMisses() - lastMultiplayerData.getTeamTwoMisses())} misses`;
		}
		else {
			diffText = `${Math.abs(lastMultiplayerData.team_one_score - lastMultiplayerData.team_two_score)} points`;
		}

		// The pick was from team two
		if (multiplayerLobby.getNextPick() == multiplayerLobby.teamOneName) {
			embedHeader += `${this.escape(multiplayerLobby.teamTwoName)} `;

			if (winningTeam === 'teamTwo') {
				embedHeader += `won their pick by ${diffText}`;
				lostTheirPick = false;
			}
			else if (winningTeam === 'teamOne') {
				embedHeader += `lost their pick by ${diffText}`;
				lostTheirPick = true;
			}
			else {
				embedHeader += `tied their pick`;
				lostTheirPick = false;
			}
		}
		// The pick was from team one
		else {
			embedHeader += `${this.escape(multiplayerLobby.teamOneName)} `;

			if (winningTeam === 'teamOne') {
				embedHeader += `won their pick by ${diffText}`;
				lostTheirPick = false;
			}
			else if (winningTeam === 'teamTwo') {
				embedHeader += `lost their pick by ${diffText}`;
				lostTheirPick = true;
			}
			else {
				embedHeader += `tied their pick`;
				lostTheirPick = false;
			}
		}

		resultString += `[**${foundBeatmap.beatmapName}**](${foundBeatmap.beatmapUrl})\n\n`;

		const matchLeadingTeam = multiplayerLobby.getTeamOneScore() >= multiplayerLobby.getTeamTwoScore() ? 1 : 2;

		resultString += (matchLeadingTeam == 1) ?
			`**Score:** __${this.escape(multiplayerLobby.teamOneName)}__ | **${multiplayerLobby.getTeamOneScore()}** - ${multiplayerLobby.getTeamTwoScore()} | ${this.escape(multiplayerLobby.teamTwoName)}\n\n` :
			`**Score:** ${this.escape(multiplayerLobby.teamOneName)} | ${multiplayerLobby.getTeamOneScore()} - **${multiplayerLobby.getTeamTwoScore()}** | __${this.escape(multiplayerLobby.teamTwoName)}__\n\n`;

		let highestScorePlayer: MultiplayerDataUser = new MultiplayerDataUser();
		let highestAccuracyPlayer: MultiplayerDataUser = new MultiplayerDataUser();

		for (const user of lastMultiplayerData.getPlayers()) {
			if (user != null && user != undefined) {
				// Cast score and accuracy to actual int and float to prevent string comparison
				user.score = parseInt(user.score as any);
				user.accuracy = parseFloat(user.accuracy as any);

				if (user.score > highestScorePlayer.score) {
					highestScorePlayer = user;
				}

				if (user.accuracy > highestAccuracyPlayer.accuracy) {
					highestAccuracyPlayer = user;
				}
			}
		}

		const highestScorePlayerName = getUsername(highestScorePlayer.user);
		const highestAccuracyPlayerName = getUsername(highestAccuracyPlayer.user);

		resultString += `**MVP score**: __${this.escape(highestScorePlayerName)}__ with ${highestScorePlayer.score} points and ${highestScorePlayer.accuracy}% accuracy\n`;
		resultString += `**MVP accuracy**: __${this.escape(highestAccuracyPlayerName)}__ with ${highestAccuracyPlayer.score} points and ${highestAccuracyPlayer.accuracy}% accuracy\n\n`;

		resultString += `Next pick is for __${this.escape(multiplayerLobby.getNextPick())}__`;

		const body: IWebhookMessage = {
			embeds: [
				{
					title: `🏁 ${embedHeader}`,
					url: multiplayerLobby.multiplayerLink,
					description: resultString,
					color: lostTheirPick ? 0xad324f : 0x32a852,
					thumbnail: {
						url: `https://b.ppy.sh/thumb/${foundBeatmap.beatmapsetId}.jpg`
					},
					footer: {
						text: `Match referee was ${referee}`
					},
					fields: []
				}
			]
		};

		this.setCustomizedFields(body, customization, false);

		return body;
	}

	/**
	 * Build the multiplayer lobby details message
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param referee the referee
	 * @param customization the customizations setup by the user
	 * @param streamerList the names of the streamers
	 * @param commentatorList the names of the commentators
	 */
	public static buildMatchCreation(selectedLobby: Lobby, referee: string, customization: IWebhookCustomization, streamerList?: string[], commentatorList?: string[]): IWebhookMessage {
		const body: IWebhookMessage = {
			embeds: [
				{
					title: '',
					url: selectedLobby.multiplayerLink,
					color: 15258703,
					footer: {
						text: `Match referee was ${this.escape(referee)}`
					},
					fields: []
				}
			]
		};

		if (selectedLobby.isQualifierLobby == true) {
			body.embeds[0].title = `Multiplayer lobby - ${selectedLobby.description}`;

			body.embeds[0].fields.push(
				{
					name: 'Twitch multiplayer link command',
					value: `\`!editcom !mp ${selectedLobby.tournament.name}: ${selectedLobby.description}\``
				},
				{
					name: 'Twitch stream title command',
					value: `\`!title ${selectedLobby.tournament.name}: ${selectedLobby.description}\``
				});
		}
		else {
			body.embeds[0].title = `Multiplayer lobby - ${this.escape(selectedLobby.teamOneName)} vs. ${this.escape(selectedLobby.teamTwoName)}`;

			body.embeds[0].fields.push(
				{
					name: 'Twitch multiplayer link command',
					value: `\`!editcom !mp ${selectedLobby.teamOneName} vs. ${selectedLobby.teamTwoName}: ${selectedLobby.multiplayerLink}\``
				},
				{
					name: 'Twitch stream title command',
					value: `\`!title ${selectedLobby.tournament.name} - ${selectedLobby.selectedStage.name}: ${selectedLobby.teamOneName} vs. ${selectedLobby.teamTwoName}\``
				});

			if (streamerList != null && streamerList.length > 0) {
				const streamers = streamerList.length == 1 ? streamerList[0] : streamerList.join(' and ');

				body.embeds[0].fields.push(
					{
						name: 'Twitch streamer command',
						value: `\`!editcom !streamer Streaming this match is ${streamers}\``
					});
			}
			else {
				body.embeds[0].fields.push(
					{
						name: 'Twitch streamer command',
						value: `\`!editcom !streamer No streamers available for this match\``
					});
			}

			if (commentatorList != null && commentatorList.length > 0) {
				const casters = commentatorList.length == 1 ? commentatorList[0] : commentatorList.join(' and ');

				body.embeds[0].fields.push(
					{
						name: 'Twitch casters command',
						value: `\`!editcom !casters Casting this match is ${casters}\``
					});
			}
			else {
				body.embeds[0].fields.push(
					{
						name: 'Twitch casters command',
						value: `\`!editcom !casters No casters available for this\``
					});
			}
		}

		this.setCustomizedFields(body, customization, false);

		return body;
	}

	/**
	 * Build the picked beatmap message
	 *
	 * @param selectedLobby the lobby to get the data from
	 * @param referee the referee
	 * @param teamName the team that picked the map
	 * @param pick the picked map
	 * @param customization the customizations setup by the user
	 */
	public static buildBeatmapPicked(selectedLobby: Lobby, referee: string, teamName: string, pick: WyModBracketMap, customization: IWebhookCustomization): IWebhookMessage {
		const body: IWebhookMessage = {
			embeds: [
				{
					title: `📌 Pick update - ${this.escape(selectedLobby.teamOneName)} vs. ${this.escape(selectedLobby.teamTwoName)}`,
					url: selectedLobby.multiplayerLink,
					description: `**${teamName}** has picked [**${pick.beatmapName}**](${pick.beatmapUrl})`,
					color: 15258703,
					footer: {
						text: `Match referee was ${this.escape(referee)}`
					},
					thumbnail: {
						url: `https://b.ppy.sh/thumb/${pick.beatmapsetId}.jpg`
					},
					fields: []
				}
			]
		};

		this.setCustomizedFields(body, customization, false);

		return body;
	}

	/**
	 * Build the message to test if a webhook works
	 *
	 * @param webhookName the name of the webhook
	 * @param referee the referee
	 * @param customization the customizations setup by the user
	 */
	public static buildTestMessage(webhookName: string, referee: string, customization: IWebhookCustomization): IWebhookMessage {
		const body: IWebhookMessage = {
			embeds: [
				{
					title: 'Webhook test',
					description: `The webhook **${this.escape(webhookName || 'Unnamed webhook')}** is set up correctly. Match updates will be sent to this channel.`,
					color: 15258703,
					footer: {
						text: `Test sent by ${referee}`
					},
					fields: []
				}
			]
		};

		this.setCustomizedFields(body, customization, false);

		return body;
	}

	/**
	 * Escape a string so it is safe to use inside of the webhook
	 *
	 * @param content the content to escape
	 */
	private static escape(content: string): string {
		return content
			.replace(/\*/g, '\\*')
			.replace(/_/g, '\\_')
			.replace(/~/g, '\\~')
			.replace(/`/g, '\\`')
			.replace(/\|/g, '\\|')
			.replace(/>/g, '\\>');
	}

	/**
	 * Set the various customized fields if setup by the user
	 *
	 * @param message the message to add the customized fields to
	 * @param customization the customizations setup by the user
	 * @param useBottomImage whether the bottom image should be added to the message
	 */
	private static setCustomizedFields(message: IWebhookMessage, customization: IWebhookCustomization, useBottomImage: boolean): void {
		const embed = message.embeds[0];

		if (customization.authorImage) {
			message.avatar_url = customization.authorImage;
		}

		if (customization.authorName) {
			message.username = customization.authorName;
		}

		if (customization.bottomImage && useBottomImage) {
			embed.image = { url: customization.bottomImage };
		}

		if (customization.footerIconUrl) {
			embed.footer.icon_url = customization.footerIconUrl;
		}

		if (customization.footerText) {
			embed.footer.text = customization.footerText;
		}
	}
}
