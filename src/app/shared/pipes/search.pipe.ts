import { Pipe, PipeTransform } from '@angular/core';
import { User } from 'app/models/authentication/user';

@Pipe({
	name: 'search',
	standalone: false
})

export class SearchPipe implements PipeTransform {
	transform(allUsers: User[], username: string): any {
		if (username == '' || username == undefined) {
			return allUsers;
		}

		let returnUsers: User[] = [];

		returnUsers = allUsers.filter(user => user.username.toLowerCase().indexOf(username.toLowerCase()) > -1);

		return returnUsers;
	}
}
