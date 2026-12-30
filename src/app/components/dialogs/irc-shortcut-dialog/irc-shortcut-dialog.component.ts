import { CdkDragDrop, moveItemInArray } from '@angular/cdk/drag-drop';
import { Component, Inject, OnInit } from '@angular/core';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { IrcShortcutCommand } from 'app/models/irc-shortcut-command';
import { IrcShortcutCommandsService } from 'app/services/irc-shortcut-commands.service';

@Component({
	selector: 'app-irc-shortcut-dialog',
	templateUrl: './irc-shortcut-dialog.component.html',
	styleUrls: ['./irc-shortcut-dialog.component.scss'],
	standalone: false
})
export class IrcShortcutDialogComponent implements OnInit {
	constructor(
		@Inject(MAT_DIALOG_DATA) public data: string,
		public ircShortCutCommandsService: IrcShortcutCommandsService,
		private dialog: MatDialogRef<IrcShortcutDialogComponent>
	) { }

	ngOnInit(): void { }

	createNewShortcutCommand(): void {
		this.ircShortCutCommandsService.ircShortcutCommands.push(new IrcShortcutCommand());
	}

	deleteIrcShortcutCommand(ircShortcutCommand: IrcShortcutCommand): void {
		this.ircShortCutCommandsService.removeIrcShortcutCommand(ircShortcutCommand);
	}

	createGenericShortcutCommands(): void {
		this.ircShortCutCommandsService.addIrcShortcutCommand('start', '!mp start 10');
		this.ircShortCutCommandsService.addIrcShortcutCommand('timer', '!mp timer 120');
		this.ircShortCutCommandsService.addIrcShortcutCommand('aborttimer', '!mp aborttimer');
		this.ircShortCutCommandsService.addIrcShortcutCommand('settings', '!mp settings');
		this.ircShortCutCommandsService.addIrcShortcutCommand('clearhost', '!mp clearhost');
		this.ircShortCutCommandsService.addIrcShortcutCommand('team slots', '{{ team1 }} has slot {{ team1slots }} - team {{ team1colour }} // {{ team2 }} has slot {{ team2slots}} - team {{ team2colour }}');
		this.ircShortCutCommandsService.addIrcShortcutCommand('team 1 win roll', '{{ team1 }}: first ban AND second pick, or ban second AND pick first');
		this.ircShortCutCommandsService.addIrcShortcutCommand('team 2 win roll', '{{ team2 }}: first ban AND second pick, or ban second AND pick first');
		this.ircShortCutCommandsService.addIrcShortcutCommand('close', '!mp close', true);
	}

	dropChannel(event: CdkDragDrop<IrcShortcutCommand[]>) {
		moveItemInArray(this.ircShortCutCommandsService.ircShortcutCommands, event.previousIndex, event.currentIndex);
	}

	closeDialog() {
		this.dialog.close();
	}
}
