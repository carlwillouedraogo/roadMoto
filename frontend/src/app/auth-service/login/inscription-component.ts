import { Component, inject, signal } from '@angular/core';
import { FormBuilder, Validators, ReactiveFormsModule } from '@angular/forms';
import { AuthService } from '../auth-service';
import { Router, RouterLink, ActivatedRoute } from '@angular/router';
import { NIVEAUX, Niveau } from '../models/auth-model';

@Component({
    selector: 'app-inscription',
    imports: [ReactiveFormsModule, RouterLink],
    template: `
        <h1>Inscription</h1>
        <form [formGroup]="inscriptionForm" (ngSubmit)="onSubmit()">
            <div class="inscription-form">
                <div class="form-field">
                    <label for="email">Email :</label>
                    <input id="email" formControlName="email" type="email" />
                    @if (inscriptionForm.controls.email.touched) {
                        @if (inscriptionForm.controls.email.hasError('required')) {
                            <span class="error">L'email est requis</span>
                        } @else if (inscriptionForm.controls.email.hasError('email')) {
                            <span class="error">Format d'email invalide</span>
                        }
                    }
                </div>

                <div class="form-field">
                    <label for="motDePasse">Mot de passe :</label>
                    <input id="motDePasse" formControlName="motDePasse" [type]="showPassword() ? 'text' : 'password'" />
                    @if (inscriptionForm.controls.motDePasse.touched) {
                        @if (inscriptionForm.controls.motDePasse.hasError('required')) {
                            <span class="error">Le mot de passe est requis</span>
                        } @else if (inscriptionForm.controls.motDePasse.hasError('minlength')) {
                            <span class="error">Le mot de passe doit faire au moins 8 caractères</span>
                        }
                    }
                    <input type="checkbox" id="showPassword" [checked]="showPassword()" (change)="showPassword.set(!showPassword())" />
                    <label for="showPassword">Afficher le mot de passe</label>
                </div>

                <div class="form-field">
                    <label for="pseudo">Pseudo :</label>
                    <input id="pseudo" formControlName="pseudo" type="text" />
                    @if (inscriptionForm.controls.pseudo.touched) {
                        @if (inscriptionForm.controls.pseudo.hasError('required')) {
                            <span class="error">Le pseudo est requis</span>
                        } @else if (inscriptionForm.controls.pseudo.hasError('minlength')
                                 || inscriptionForm.controls.pseudo.hasError('maxlength')) {
                            <span class="error">Le pseudo doit faire entre 3 et 50 caractères</span>
                        }
                    }
                </div>

                <div class="form-field">
                    <label for="motoModele">Modèle de moto :</label>
                    <input id="motoModele" formControlName="motoModele" type="text" />
                </div>

                <div class="form-field">
                    <label for="niveau">Niveau :</label>
                    <select id="niveau" formControlName="niveau">
                        <option value="" disabled>-- Choisir un niveau --</option>
                        @for (n of niveaux; track n) {
                            <option [value]="n">{{ n }}</option>
                        }
                    </select>
                    @if (inscriptionForm.controls.niveau.touched && inscriptionForm.controls.niveau.hasError('required')) {
                        <span class="error">Le niveau est requis</span>
                    }
                </div>

                @if (errorMessage()) {
                    <p class="error-banner">{{ errorMessage() }}</p>
                }

                <button type="submit" [disabled]="loading()">
                    {{ loading() ? 'Inscription...' : "S'inscrire" }}
                </button>
            </div>
            <p>Déjà un compte ? <a routerLink="/login">Se connecter</a></p>
        </form>
    `,
})
export class InscriptionComponent {
    private formBuilder = inject(FormBuilder);
    private authService = inject(AuthService);
    private router = inject(Router);
    private route = inject(ActivatedRoute);

    readonly niveaux = NIVEAUX;

    loading = signal(false);
    showPassword = signal(false);
    errorMessage = signal<string | null>(null);

    // Les validateurs reprennent les contraintes du backend (InscriptionRequest.java)
    inscriptionForm = this.formBuilder.nonNullable.group({
        email: ['', [Validators.required, Validators.email]],
        motDePasse: ['', [Validators.required, Validators.minLength(8)]],
        pseudo: ['', [Validators.required, Validators.minLength(3), Validators.maxLength(50)]],
        motoModele: [''],
        niveau: ['' as Niveau | '', [Validators.required]],
    });

    onSubmit() {
        if (this.inscriptionForm.invalid) {
            this.inscriptionForm.markAllAsTouched();
            return;
        }

        this.loading.set(true);
        this.errorMessage.set(null);

        this.authService.register(this.inscriptionForm.getRawValue()).subscribe({
            next: () => {
                this.loading.set(false);
                // Après l'inscription on envoie vers la connexion, en conservant l'éventuelle page de retour
                const retour = this.route.snapshot.queryParamMap.get('retour');
                this.router.navigate(['/login'], {
                    queryParams: retour?.startsWith('/') ? { retour } : {},
                });
            },
            error: (err: Error) => {
                this.loading.set(false);
                this.errorMessage.set(err.message);
            },
        });
    }
}
