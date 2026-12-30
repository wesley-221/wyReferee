import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { Router } from '@angular/router';

@Component({
	selector: 'app-main',
	templateUrl: './main.component.html',
	styleUrls: ['./main.component.scss'],
	changeDetection: ChangeDetectionStrategy.Eager,
	standalone: false
})

export class MainComponent implements OnInit {
	constructor(public router: Router) { }
	ngOnInit() { }
}
