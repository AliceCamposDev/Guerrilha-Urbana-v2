import { Component, inject, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, Validators } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular/lazy';
import { Auth as AuthService } from '../../services/auth';

@Component({
  selector: 'app-login',
  styleUrls: ['./login.page.scss'],
  standalone: false,
  templateUrl: './login.page.html',
})
export class LoginPage implements OnInit {
  private readonly fb = inject(FormBuilder);
  private readonly loadingController = inject(LoadingController);
  private readonly alertController = inject(AlertController);
  private readonly authService = inject(AuthService);
  private readonly router = inject(Router);
  private readonly route = inject(ActivatedRoute);

  credentials!: FormGroup;
  isSubmitting = false;

  get email() {
    return this.credentials.get('email');
  }

  get password() {
    return this.credentials.get('password');
  }

  get emailError(): string {
    if (this.email?.hasError('required')) {
      return 'Informe seu e-mail.';
    }
    if (this.email?.hasError('email')) {
      return 'Informe um e-mail válido.';
    }
    return '';
  }

  get passwordError(): string {
    if (this.password?.hasError('required')) {
      return 'Informe sua senha.';
    }
    if (this.password?.hasError('minlength')) {
      return 'A senha deve ter pelo menos 6 caracteres.';
    }
    return '';
  }

  ngOnInit(): void {
    this.credentials = this.fb.group({
      email: ['', [Validators.required, Validators.email]],
      password: ['', [Validators.required, Validators.minLength(6)]],
    });
  }

  async register(): Promise<void> {
    await this.submitAuth('register');
  }

  async login(): Promise<void> {
    await this.submitAuth('login');
  }

  private async submitAuth(mode: 'login' | 'register'): Promise<void> {
    if (this.isSubmitting) {
      return;
    }

    if (this.credentials.invalid) {
      this.credentials.markAllAsTouched();
      return;
    }

    this.isSubmitting = true;
    const loading = await this.loadingController.create({
      message: mode === 'login' ? 'Entrando...' : 'Criando conta...',
    });
    await loading.present();

    try {
      const result =
        mode === 'login'
          ? await this.authService.login(this.credentials.value)
          : await this.authService.register(this.credentials.value);

      if (result.user) {
        await this.router.navigateByUrl(this.getRedirectUrl(), {
          replaceUrl: true,
        });
      } else {
        await this.showAlert(
          mode === 'login' ? 'Falha na entrada' : 'Falha no registro',
          result.error ?? 'Tente novamente!',
        );
      }
    } finally {
      await loading.dismiss();
      this.isSubmitting = false;
    }
  }

  private getRedirectUrl(): string {
    const returnUrl = this.route.snapshot.queryParamMap.get('returnUrl');
    if (
      returnUrl &&
      returnUrl.startsWith('/') &&
      !returnUrl.startsWith('//') &&
      !returnUrl.startsWith('/login')
    ) {
      return returnUrl;
    }
    return '/ficha';
  }

  async showAlert(header: string, message: string): Promise<void> {
    const alert = await this.alertController.create({
      header,
      message,
      buttons: ['OK'],
    });
    await alert.present();
  }
}
