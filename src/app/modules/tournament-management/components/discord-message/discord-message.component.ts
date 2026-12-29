import { Component, Input, ViewEncapsulation } from '@angular/core';
import { IWebhookEmbed, IWebhookMessage } from 'app/interfaces/i-webhook-message';

@Component({
	selector: 'app-discord-message',
	templateUrl: './discord-message.component.html',
	styleUrl: './discord-message.component.scss',
	encapsulation: ViewEncapsulation.None,
	standalone: false
})
export class DiscordMessageComponent {
	@Input() message: IWebhookMessage;

	/**
	 * Get the css color of the given embed
	 *
	 * @param embed the embed to get the color from
	 */
	getColor(embed: IWebhookEmbed): string {
		return `#${embed.color.toString(16).padStart(6, '0')}`;
	}
}
