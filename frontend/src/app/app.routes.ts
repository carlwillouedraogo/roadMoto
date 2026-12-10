import { Routes } from '@angular/router';
import { ListeSortieComponent } from './sorties/liste-sortie-component';
import { LoginComponent } from './auth-service/login/login-component';
import { InscriptionComponent } from './auth-service/login/inscription-component';

export const routes: Routes = [
  { path: 'sorties', component: ListeSortieComponent },
  { path: 'login', component: LoginComponent },
  { path: 'inscription', component: InscriptionComponent },
  { path: '', redirectTo: '/sorties', pathMatch: 'full' }
];
