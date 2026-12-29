import { app, ipcMain, safeStorage } from "electron";

import * as fs from 'fs/promises';
import * as path from 'path';
import { IPC_CHANNELS } from "../ipc-channels";

const ircAuthFilePath = path.join(app.getPath('userData'), 'data', 'osu-credentials.bin');

interface IrcAuthData {
	username: string;
	password: string;
	apiKey: string;
}

export function registerIrcAuthenticationHandlers() {
	/**
	 * Get the stored irc credentials
	 */
	ipcMain.handle(IPC_CHANNELS.GET_IRC_CREDENTIALS, async (event) => {
		return getDecryptedIrcAuthData();
	});

	/**
	 * Get the stored irc username
	 */
	ipcMain.handle(IPC_CHANNELS.GET_IRC_USERNAME, async (event) => {
		const currentData = await getDecryptedIrcAuthData();
		return currentData.username;
	});

	/**
	 * Get the stored api key
	 */
	ipcMain.handle(IPC_CHANNELS.GET_API_KEY, async (event) => {
		const currentData = await getDecryptedIrcAuthData();
		return currentData.apiKey;
	});

	/**
	 * Update the api key in storage
	 */
	ipcMain.handle(IPC_CHANNELS.SET_API_KEY, async (event, apiKey: string) => {
		const currentData = await getDecryptedIrcAuthData();

		currentData.apiKey = apiKey;

		await saveIrcAuthData(currentData);
	});

	/**
	 * Update the irc login credentials in storage
	 */
	ipcMain.handle(IPC_CHANNELS.SET_IRC_LOGIN, async (event, username: string, password: string) => {
		const currentData = await getDecryptedIrcAuthData();

		currentData.username = username;
		currentData.password = password;

		await saveIrcAuthData(currentData);
	});

	/**
	 * Clear the stored irc login credentials
	 */
	ipcMain.handle(IPC_CHANNELS.CLEAR_IRC_LOGIN, async (event) => {
		const currentData = await getDecryptedIrcAuthData();

		currentData.username = '';
		currentData.password = '';

		await saveIrcAuthData(currentData);
	});

	/**
	 * Clear the stored api key
	 */
	ipcMain.handle(IPC_CHANNELS.CLEAR_API_KEY, async (event) => {
		const currentData = await getDecryptedIrcAuthData();

		currentData.apiKey = '';

		await saveIrcAuthData(currentData);
	});
}

/**
 * Read and decrypt the irc authentication data from storage
 */
async function getDecryptedIrcAuthData(): Promise<IrcAuthData> {
	let fileContent: Buffer;

	try {
		fileContent = await fs.readFile(ircAuthFilePath);
	}
	catch (error: any) {
		if (error?.code === 'ENOENT') {
			return { username: '', password: '', apiKey: '' };
		}

		throw error;
	}

	const { result } = await safeStorage.decryptStringAsync(fileContent);

	return JSON.parse(result);
}

/**
 * Encrypt and write the irc authentication data to storage
 *
 * @param data the data to store
 */
async function saveIrcAuthData(data: IrcAuthData) {
	const encryptedData = await safeStorage.encryptStringAsync(JSON.stringify(data));

	await fs.mkdir(path.dirname(ircAuthFilePath), { recursive: true });
	await fs.writeFile(ircAuthFilePath, new Uint8Array(encryptedData));
}

