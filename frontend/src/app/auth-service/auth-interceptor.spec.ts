import { TestBed } from '@angular/core/testing';
import { HttpClient, provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideHttpClientTesting, HttpTestingController } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { authInterceptor } from './auth-interceptor';


function tokenFactice(expireDepuis = false): string {
  const payload = {
    sub: 'felix@example.com',
    roles: ['ROLE_USER'],
    exp: Math.floor(Date.now() / 1000) + (expireDepuis ? -3600 : 3600),
  };
  return `entete.${btoa(JSON.stringify(payload))}.signature`;
}

describe('authInterceptor', () => {
  let http: HttpClient;
  let controleur: HttpTestingController;

  beforeEach(() => {
    localStorage.setItem('auth-token', tokenFactice());
    TestBed.configureTestingModule({
      providers: [
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting(),
        provideRouter([]),
      ],
    });
    http = TestBed.inject(HttpClient);
    controleur = TestBed.inject(HttpTestingController);
  });

  afterEach(() => controleur.verify());

  it('attache l_en-tête Authorization', () => {
    http.get('/api/sorties').subscribe();
    const requete = controleur.expectOne('/api/sorties');
    expect(requete.request.headers.get('Authorization')).toContain('Bearer ');
    requete.flush({});
  });

  it('n_attache rien sur les endpoints d_authentification', () => {
    http.post('/api/auth/login', {}).subscribe();
    const requete = controleur.expectOne('/api/auth/login');
    expect(requete.request.headers.has('Authorization')).toBe(false);
    requete.flush({});
  });
});