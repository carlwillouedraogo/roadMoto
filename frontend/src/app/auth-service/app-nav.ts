import { Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AuthService } from './auth-service';

@Component({
  selector: 'app-nav',
  imports: [RouterLink],
  template: ` 
   @if (authService.isAuthenticated()){
    <span> Bienvenue {{ authService.user()?.email }}</span>
    <button (click)="authService.logout()">Se déconnecter</button>
   } @else {
    <a routerLink="/login">Se connecter</a>
    <a routerLink="/inscription">S'inscrire</a>
   } `,
})
export class AppNavComponent {
  authService = inject(AuthService);
}