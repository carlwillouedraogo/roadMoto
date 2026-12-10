import {Component, inject, signal} from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../auth-service';
import { Router, ActivatedRoute, RouterLink} from '@angular/router';

@Component({
    imports: [ReactiveFormsModule, RouterLink],
    template: `
        <div class="login-container">
            <h1>Connexion</h1>
            <form [formGroup]="form" (ngSubmit)="submit()">
                <div class="form-field">
                    <label for="email">Email</label>
                    <input id="email" type="email" formControlName="email" />
                    @if (form.controls.email.touched) {
                        @if (form.controls.email.hasError('required')) {
                            <span class="error">L'email est requis</span>
                        } @else if (form.controls.email.hasError('email')) {
                            <span class="error">Format d'email invalide</span>
                        }
                    }
                </div>
                <div class="form-field">
                    <label for="motDePasse">Mot de passe</label>
                    <input id="motDePasse" type="password" formControlName="motDePasse" />
                    @if (form.controls.motDePasse.touched) {
                        @if (form.controls.motDePasse.hasError('required')) {
                            <span class="error">Le mot de passe est requis</span>
                        } @else if (form.controls.motDePasse.hasError('minlength')) {
                            <span class="error">Le mot de passe doit faire au moins 6 caractères</span>
                      }
                    }   
                </div>
                @if (errorMessage()){
                    <p class="error-banner">{{ errorMessage() }}</p>
                }
                <button type="submit" [disabled]="loading()">
                {{ loading() ? 'Connexion...' : 'Se connecter' }}
                </button>
            </form>
        </div>  
        <p>Pas encore de compte ? <a routerLink="/inscription">S'inscrire</a></p>      
    `,
    selector: 'app-login',
})

export class LoginComponent {
    private fb = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    loading = signal(false);
    errorMessage = signal<string | null>(null);
    

    form = this.fb.nonNullable.group({
        email: ['', [Validators.required, Validators.email]],
        motDePasse: ['', [Validators.required]]
    });

    submit(){
        if (this.form.invalid){
            this.form.markAllAsTouched();
            return;
        }
        this.loading.set(true);
        this.errorMessage.set(null);

        this.authService.login(this.form.getRawValue())
            .subscribe({
                next: () => {
                    const retour = this.route.snapshot.queryParamMap.get('retour');
                    this.router.navigateByUrl(retour?.startsWith('/') ? retour : '/sorties') },
                    error: (err: Error) =>{
                        this.loading.set(false);
                        this.errorMessage.set(err.message);
                    },
                });
            }
}