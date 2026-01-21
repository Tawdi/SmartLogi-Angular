import {Component, inject} from '@angular/core';
import {Router} from '@angular/router';

@Component({
  selector: 'app-unauthorized',
  imports: [],
  templateUrl: './unauthorized.html'
})
export class Unauthorized {

 private router = inject(Router);

  goToHome() {
    this.router.navigate(['']);
  }

  goBack() {
    history.back();
  }
}
