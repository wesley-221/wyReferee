import { Component, OnInit, ChangeDetectionStrategy } from '@angular/core';
import { SidebarItem } from 'app/models/sidebar-item';
import { AuthenticateService } from 'app/services/authenticate.service';

@Component({
	selector: 'app-axs-router',
	templateUrl: './axs-router.component.html',
	styleUrls: ['./axs-router.component.scss'],
	changeDetection: ChangeDetectionStrategy.Eager,
	standalone: false
})
export class AxsRouterComponent implements OnInit {
	sidebarMenu: SidebarItem[] = [
		new SidebarItem({ name: 'Information', logo: 'map', link: '/axs/information' }),
		new SidebarItem({ name: 'Manual calculation', logo: 'add', link: '/axs/manual-calculator' }),
		new SidebarItem({ name: 'Formula development', logo: 'code', link: '/axs/axs-formula' })
	];

	constructor(public authenticateService: AuthenticateService) { }
	ngOnInit(): void { }
}
