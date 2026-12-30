import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Toast, ToastType } from 'app/models/toast';
import { ToastService } from 'app/services/toast.service';

@Component({
	selector: 'app-toast',
	templateUrl: './toast.component.html',
	styleUrls: ['./toast.component.scss'],
	changeDetection: ChangeDetectionStrategy.Eager,
	standalone: false
})

export class ToastComponent implements OnInit {
	allToasts: Toast[];
	toastType: any;

	constructor(private toastService: ToastService) {
		this.allToasts = toastService.getAllToasts();
		this.toastType = ToastType;
	}

	ngOnInit() { }

	removeToast(toast: Toast): void {
		this.toastService.removeToast(toast);
	}
}
