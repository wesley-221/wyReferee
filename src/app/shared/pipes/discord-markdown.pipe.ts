import { Pipe, PipeTransform } from '@angular/core';

interface MarkdownRule {
	pattern: RegExp;
	render: (match: RegExpExecArray) => string;
}

@Pipe({
	name: 'discordMarkdown',
	standalone: false
})
export class DiscordMarkdownPipe implements PipeTransform {
	private readonly rules: MarkdownRule[] = [
		{ pattern: /\\([^\sA-Za-z0-9])/y, render: match => this.escapeHtml(match[1]) },
		{ pattern: /`([^`]+)`/y, render: match => `<code>${this.escapeHtml(match[1])}</code>` },
		// The text of a link can contain brackets, for example the difficulty of a beatmap
		{ pattern: /\[((?:\\.|\[[^[\]]*\]|[^[\]\\])+)\]\(https?:\/\/[^\s)]+\)/y, render: match => this.renderLink(this.render(match[1])) },
		{ pattern: /https?:\/\/[^\s<>]+/y, render: match => this.renderLink(this.escapeHtml(match[0])) },
		{ pattern: /\*\*((?:\\.|[^\\])+?)\*\*(?!\*)/sy, render: match => `<strong>${this.render(match[1])}</strong>` },
		{ pattern: /__((?:\\.|[^\\])+?)__(?!_)/sy, render: match => `<u>${this.render(match[1])}</u>` },
		{ pattern: /~~((?:\\.|[^\\])+?)~~/sy, render: match => `<s>${this.render(match[1])}</s>` },
		{ pattern: /\*((?:\\.|[^\\*])+)\*/y, render: match => `<em>${this.render(match[1])}</em>` },
		{ pattern: /_((?:\\.|[^\\_])+)_(?!\w)/y, render: match => `<em>${this.render(match[1])}</em>` },
		{ pattern: /\n/y, render: () => '<br>' }
	];

	transform(value: string): string {
		return this.render(value ?? '');
	}

	/**
	 * Render the given markdown to html
	 *
	 * @param content the markdown to render
	 */
	private render(content: string): string {
		let html = '';
		let position = 0;

		while (position < content.length) {
			let match: RegExpExecArray = null;

			for (const rule of this.rules) {
				rule.pattern.lastIndex = position;
				match = rule.pattern.exec(content);

				if (match != null) {
					html += rule.render(match);
					position += match[0].length;
					break;
				}
			}

			if (match == null) {
				html += this.escapeHtml(content[position]);
				position++;
			}
		}

		return html;
	}

	/**
	 * Links are not clickable, as they would navigate away from the client
	 *
	 * @param html the content of the link
	 */
	private renderLink(html: string): string {
		return `<span class="link">${html}</span>`;
	}

	private escapeHtml(content: string): string {
		return content
			.replace(/&/g, '&amp;')
			.replace(/</g, '&lt;')
			.replace(/>/g, '&gt;')
			.replace(/"/g, '&quot;');
	}
}
