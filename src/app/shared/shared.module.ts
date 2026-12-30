import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';
import { AngularMaterialModule } from 'app/shared/angular-material.module';
import { RouterModule } from '@angular/router';
import { DragDropModule } from '@angular/cdk/drag-drop';
import { FilterTournamentPipe } from './pipes/filter-tournament.pipe';
import { ReversePipe } from './pipes/reverse.pipe';
import { SearchModBracketPipe } from './pipes/search-mod-bracket.pipe';
import { SearchPipe } from './pipes/search.pipe';
import { DebugComponent } from './components/debug/debug.component';
import { AlertComponent } from './components/alert/alert.component';
import { NgVarDirective } from './directives/ng-var.directive';
import { FilterTeamPipe } from './pipes/filter-team.pipe';
import { ClickableLinksDirective } from 'app/core/directive/clickable-links.directive';
import { ToastComponent } from './components/toast/toast.component';
import { TutorialComponent } from './components/tutorial/tutorial.component';
import { MarkdownComponent } from 'ngx-markdown';
import { WybinScheduleTournamentComponent } from './components/wybin-schedule-tournament/wybin-schedule-tournament.component';
import { ResizeDirective } from './directives/resize.directive';
import { DiscordMarkdownPipe } from './pipes/discord-markdown.pipe';

const declerations = [
	FilterTournamentPipe,
	ReversePipe,
	SearchModBracketPipe,
	SearchPipe,
	DebugComponent,
	DebugComponent,
	AlertComponent,
	NgVarDirective,
	FilterTeamPipe,
	ClickableLinksDirective,
	ToastComponent,
	TutorialComponent,
	WybinScheduleTournamentComponent,
	ResizeDirective,
	DiscordMarkdownPipe
];

const modules = [
	CommonModule,
	FormsModule,
	ReactiveFormsModule,
	AngularMaterialModule,
	RouterModule,
	DragDropModule,
	MarkdownComponent
];

@NgModule({
	declarations: [declerations],
	imports: [...modules],
	exports: [...modules, ...declerations]
})
export class SharedModule { }
