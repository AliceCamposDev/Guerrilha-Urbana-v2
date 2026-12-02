import { inject, Injectable } from '@angular/core';
import {
  Auth as FirebaseAuth,
  authState,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  User,
  UserCredential,
} from '@angular/fire/auth';
import { Observable } from 'rxjs';

export interface AuthCredentials {
  email: string;
  password: string;
}

export interface AuthResult {
  user: UserCredential | null;
  error: string | null;
}

@Injectable({
  providedIn: 'root',
})
export class Auth {
  private readonly auth = inject(FirebaseAuth);
  readonly user$: Observable<User | null> = authState(this.auth);

  get currentUser(): User | null {
    return this.auth.currentUser;
  }

  async register({ email, password }: AuthCredentials): Promise<AuthResult> {
    try {
      const user = await createUserWithEmailAndPassword(
        this.auth,
        email.trim(),
        password,
      );
      return { user, error: null };
    } catch (e) {
      console.error('Erro no registro:', e);
      return { user: null, error: this.formatAuthError(e) };
    }
  }

  async login({ email, password }: AuthCredentials): Promise<AuthResult> {
    try {
      const user = await signInWithEmailAndPassword(
        this.auth,
        email.trim(),
        password,
      );
      return { user, error: null };
    } catch (e) {
      console.error('Erro no login:', e);
      return { user: null, error: this.formatAuthError(e) };
    }
  }

  logout(): Promise<void> {
    return signOut(this.auth);
  }

  private formatAuthError(error: unknown): string {
    const code =
      typeof error === 'object' && error !== null && 'code' in error
        ? String((error as { code?: unknown }).code)
        : '';

    switch (code) {
      case 'auth/invalid-credential':
      case 'auth/wrong-password':
      case 'auth/user-not-found':
        return 'E-mail ou senha incorretos.';
      case 'auth/invalid-email':
        return 'E-mail inválido.';
      case 'auth/email-already-in-use':
        return 'Este e-mail já está em uso.';
      case 'auth/weak-password':
        return 'A senha deve ter pelo menos 6 caracteres.';
      case 'auth/user-disabled':
        return 'Esta conta foi desativada.';
      case 'auth/too-many-requests':
        return 'Muitas tentativas. Aguarde um momento e tente novamente.';
      case 'auth/network-request-failed':
        return 'Erro de conexão. Verifique sua internet e tente novamente.';
      case 'auth/operation-not-allowed':
        return 'Login com e-mail e senha não está habilitado no Firebase.';
      default:
        return 'Ocorreu um erro na autenticação. Tente novamente.';
    }
  }
}
