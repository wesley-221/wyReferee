export interface IWebhookMessage {
	username?: string;
	avatar_url?: string;
	embeds: IWebhookEmbed[];
}

export interface IWebhookEmbed {
	title: string;
	url?: string;
	description?: string;
	color: number;
	footer: IWebhookEmbedFooter;
	thumbnail?: IWebhookEmbedImage;
	image?: IWebhookEmbedImage;
	fields: IWebhookEmbedField[];
}

export interface IWebhookEmbedFooter {
	text: string;
	icon_url?: string;
}

export interface IWebhookEmbedImage {
	url: string;
}

export interface IWebhookEmbedField {
	name: string;
	value: string;
	inline?: boolean;
}
