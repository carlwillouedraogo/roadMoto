import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { UserResponse, LoginResponse, LoginRequest, InscriptionResponse, InscriptionRequest } from './models/auth-model';
import { HttpErrorResponse } from '@angular/common/http';
import { tap, catchError, throwError } from 'rxjs';
const TOKEN_KEY = 'auth-token';

@Injectable({
  providedIn: 'root',
})

export class AuthService {
  private http = inject (HttpClient);
  private router = inject(Router);

  private apiUrl = '/api/auth';

  private _user = signal<UserResponse | null>(this.loadUserFromToken());

  readonly user = this._user.asReadonly();
  readonly isAuthenticated = computed(() => this._user() !== null);

  login(credentials: LoginRequest) {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, credentials).pipe(
      tap(response => {
        localStorage.setItem(TOKEN_KEY, response.token);
        this._user.set(this.loadUserFromToken());
        
      }),
      catchError(error => throwError(() => new Error(this.extraireMessage(error, 'Erreur lors de la connexion'))))
    );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    this._user.set(null);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private loadUserFromToken(): UserResponse | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    try {
      // Decode the JWT token to extract user information
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.exp * 1000 < Date.now()) {
        localStorage.removeItem(TOKEN_KEY);
        return null;
      }
      return { email: payload.sub, roles: payload.roles };
    } catch {
      return null;
    }
  }

  register(credentials: InscriptionRequest) {
    return this.http.post<InscriptionResponse>(`${this.apiUrl}/register`, credentials).pipe(
      catchError(error => throwError(() => new Error(this.extraireMessage(error, "Erreur lors de l'inscription"))))
    );
  }

  // Le backend renvoie des ProblemDetail (RFC 7807) : le message est dans "detail"
  private extraireMessage(error: HttpErrorResponse, parDefaut: string): string {
    return error.error?.detail ?? error.error?.message ?? parDefaut;
  }
}
