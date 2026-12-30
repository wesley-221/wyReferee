import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'app-error',
	templateUrl: './error.component.html',
	styleUrls: ['./error.component.scss'],
	standalone: false
})

export class ErrorComponent implements OnInit {
	constructor(public route: Router) { }
	ngOnInit() { }
}
