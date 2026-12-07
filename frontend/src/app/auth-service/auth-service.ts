import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router } from '@angular/router';
import { UserResponse, LoginResponse, LoginRequest } from './models/auth-model';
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
      catchError(error => {
        const message = error.error?.message ?? 'Erreur lors de la connexion';
        return throwError(() => new Error(message));
      })
    );
  }

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    this._user.set(null);
    this.router.navigate(['/login']);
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
      return { email: payload.sub, role: payload.roles };
    } catch {
      return null;
    }
  }
}
