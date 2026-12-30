import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';

import { ChangelogRoutingModule } from './changelog-routing.module';
import { ChangelogComponent } from './components/changelog/changelog.component';
import { SharedModule } from 'app/shared/shared.module';


@NgModule({
	declarations: [
		ChangelogComponent
	],
	imports: [
		CommonModule,
		ChangelogRoutingModule,
		SharedModule
	]
})
export class ChangelogModule { }
