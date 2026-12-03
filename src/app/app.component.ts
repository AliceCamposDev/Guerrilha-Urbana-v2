import { Component, computed, inject, signal } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router } from '@angular/router';
import { AlertController, MenuController } from '@ionic/angular/lazy';
import { addIcons } from 'ionicons';
import {
  addOutline,
  bookOutline,
  bookSharp,
  bookmarkOutline,
  bookmarkSharp,
  documentOutline,
  documentSharp,
  downloadOutline,
  downloadSharp,
  libraryOutline,
  librarySharp,
  logOutOutline,
  logOutSharp,
  trashOutline,
} from 'ionicons/icons';
import { filter, map } from 'rxjs';
import { Auth } from './services/auth';
import {
  Personagem,
  PersonagensService,
} from './services/personagens.service';

interface BeforeInstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
  standalone: false,
})
export class AppComponent {
  private readonly authService = inject(Auth);
  private readonly personagensService = inject(PersonagensService);
  private readonly router = inject(Router);
  private readonly menuController = inject(MenuController);
  private readonly alertController = inject(AlertController);

  protected readonly currentUser = toSignal(this.authService.user$, {
    initialValue: null,
  });
  protected readonly currentUrl = toSignal(
    this.router.events.pipe(
      filter((event): event is NavigationEnd => event instanceof NavigationEnd),
      map((event) => event.urlAfterRedirects),
    ),
    { initialValue: this.router.url },
  );
  protected readonly personagens = this.personagensService.personagens;
  protected readonly personagemAtivoId =
    this.personagensService.personagemAtivoId;
  protected readonly isOnFichaRoute = computed(() =>
    this.currentUrl().startsWith('/ficha'),
  );
  private deferredInstallPrompt: BeforeInstallPromptEvent | null = null;
  protected readonly canInstallPwa = signal(false);

  protected readonly appPages = [
    { title: 'Nova Ficha', url: '/ficha', icon: 'document' },
    { title: 'Livro', url: '/livro', icon: 'book' },
    { title: 'Base de conhecimento', url: '/grafos', icon: 'library' },
  ];

  constructor() {
    addIcons({
      'add-outline': addOutline,
      'document-outline': documentOutline,
      'document-sharp': documentSharp,
      'book-outline': bookOutline,
      'book-sharp': bookSharp,
      'library-outline': libraryOutline,
      'library-sharp': librarySharp,
      'bookmark-outline': bookmarkOutline,
      'bookmark-sharp': bookmarkSharp,
      'log-out-outline': logOutOutline,
      'log-out-sharp': logOutSharp,
      'download-outline': downloadOutline,
      'download-sharp': downloadSharp,
      'trash-outline': trashOutline,
    });

    if (typeof window !== 'undefined') {
      window.addEventListener('beforeinstallprompt', (event: Event) => {
        event.preventDefault();
        this.deferredInstallPrompt = event as BeforeInstallPromptEvent;
        this.canInstallPwa.set(true);
      });
      window.addEventListener('appinstalled', () => {
        this.deferredInstallPrompt = null;
        this.canInstallPwa.set(false);
      });
    }
  }

  async instalarApp(): Promise<void> {
    if (!this.deferredInstallPrompt) {
      return;
    }
    await this.deferredInstallPrompt.prompt();
    await this.deferredInstallPrompt.userChoice;
    this.deferredInstallPrompt = null;
    this.canInstallPwa.set(false);
  }

  protected isPageSelected(url: string): boolean {
    if (url === '/ficha') {
      return this.isOnFichaRoute() && !this.personagemAtivoId();
    }
    return this.currentUrl().startsWith(url);
  }

  protected isPersonagemSelected(id: string): boolean {
    return this.isOnFichaRoute() && this.personagemAtivoId() === id;
  }

  protected obterNomeExibicao(personagem: Personagem): string {
    return this.personagensService.obterNomeExibicao(personagem);
  }

  async navegarParaPagina(url: string): Promise<void> {
    if (url === '/ficha') {
      await this.criarNovaFicha();
      return;
    }
    await this.router.navigateByUrl(url);
  }

  async criarNovaFicha(): Promise<void> {
    this.personagensService.selecionar(null);
    await this.router.navigateByUrl('/ficha');
  }

  async abrirPersonagem(id: string): Promise<void> {
    this.personagensService.selecionar(id);
    await this.router.navigateByUrl('/ficha');
  }

  async removerPersonagem(
    event: Event,
    personagem: Personagem,
  ): Promise<void> {
    event.preventDefault();
    event.stopPropagation();

    const alert = await this.alertController.create({
      header: 'Excluir ficha',
      message: `Deseja excluir a ficha de "${this.obterNomeExibicao(personagem)}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => {
            this.personagensService.remover(personagem.id);
          },
        },
      ],
    });
    await alert.present();
  }

  async logout(): Promise<void> {
    await this.menuController.close();
    await this.authService.logout();
    await this.router.navigateByUrl('/login', { replaceUrl: true });
  }
}
