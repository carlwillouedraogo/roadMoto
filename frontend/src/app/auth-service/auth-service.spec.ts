import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { provideHttpClientTesting } from '@angular/common/http/testing';

import { AuthService } from './auth-service';

function tokenFactice(expireDepuis = false): string {
  const payload = {
    sub: 'felix@example.com',
    roles: ['ROLE_USER'],
    exp: Math.floor(Date.now() / 1000) + (expireDepuis ? -3600 : 3600),
  };
  return `entete.${btoa(JSON.stringify(payload))}.signature`;
}

describe('AuthService', () => {
  beforeEach(() => localStorage.clear());

  function creerService(token?: string) {
    if (token) localStorage.setItem('auth-token', token);
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    return TestBed.inject(AuthService);
  }

  it('peuple l_utilisateur depuis un token valide', () => {
    const service = creerService(tokenFactice());
    expect(service.user()?.email).toBe('felix@example.com');
    expect(service.user()?.roles).toContain('ROLE_USER');
  });

  it('rejette un token expiré et le retire du stockage', () => {
    const service = creerService(tokenFactice(true));
    expect(service.user()).toBeNull();
    expect(localStorage.getItem('auth-token')).toBeNull();
  });
});