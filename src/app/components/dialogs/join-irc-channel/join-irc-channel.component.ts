import { Component, Inject } from '@angular/core';
import { MatDialogRef, MAT_DIALOG_DATA } from '@angular/material/dialog';
import { FormGroup, FormControl, Validators } from '@angular/forms';

@Component({
	selector: 'app-join-irc-channel',
	templateUrl: './join-irc-channel.component.html',
	styleUrls: ['./join-irc-channel.component.scss'],
	standalone: false
})
export class JoinIrcChannelComponent {
	validationForm: FormGroup;

	constructor(@Inject(MAT_DIALOG_DATA) public data: string, private dialogRef: MatDialogRef<JoinIrcChannelComponent>) {
		this.validationForm = new FormGroup({
			'channel-name': new FormControl('', Validators.required)
		});
	}

	onEnter(): void {
		if (!this.validationForm.invalid) {
			this.dialogRef.close(this.getChannelName());
		}
	}

	close(): void {
		this.dialogRef.close(null);
	}

	getChannelName(): string {
		return this.validationForm.get('channel-name').value;
	}
}
