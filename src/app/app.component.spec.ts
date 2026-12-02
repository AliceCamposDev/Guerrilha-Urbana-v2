import { Component, CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, RouterModule } from '@angular/router';
import { User } from '@angular/fire/auth';
import {
  AlertController,
  IonicModule,
  MenuController,
} from '@ionic/angular/lazy';
import { BehaviorSubject } from 'rxjs';
import { vi } from 'vitest';

import { AppComponent } from './app.component';
import { Auth } from './services/auth';
import { PersonagensService } from './services/personagens.service';

@Component({ template: '', standalone: true })
class DummyRouteComponent {}

describe('AppComponent', () => {
  let userSubject: BehaviorSubject<User | null>;
  let authMock: {
    currentUser: User | null;
    user$: BehaviorSubject<User | null>;
    logout: ReturnType<typeof vi.fn>;
  };
  let menuControllerMock: { close: ReturnType<typeof vi.fn> };
  let alertCreateMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    localStorage.clear();
    const user = {
      uid: '123',
      email: 'guerrilheiro@exemplo.com',
    } as User;
    userSubject = new BehaviorSubject<User | null>(user);
    authMock = {
      currentUser: user,
      user$: userSubject,
      logout: vi.fn().mockResolvedValue(undefined),
    };
    menuControllerMock = {
      close: vi.fn().mockResolvedValue(true),
    };
    alertCreateMock = vi.fn().mockResolvedValue({
      present: vi.fn().mockResolvedValue(undefined),
    });

    await TestBed.configureTestingModule({
      declarations: [AppComponent],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      imports: [
        IonicModule.forRoot(),
        RouterModule.forRoot([
          { path: 'ficha', component: DummyRouteComponent },
          { path: 'livro', component: DummyRouteComponent },
          { path: 'grafos', component: DummyRouteComponent },
          { path: 'login', component: DummyRouteComponent },
        ]),
      ],
      providers: [
        { provide: Auth, useValue: authMock },
        { provide: MenuController, useValue: menuControllerMock },
        { provide: AlertController, useValue: { create: alertCreateMock } },
      ],
    }).compileComponents();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create the app', () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    expect(app).toBeTruthy();
  });

  it('should highlight only one sidebar item at a time across routes and active character', async () => {
    const router = TestBed.inject(Router);
    const personagensService = TestBed.inject(PersonagensService);
    const fixture = TestBed.createComponent(AppComponent);

    await router.navigateByUrl('/ficha');
    fixture.detectChanges();

    const getSelectedLabels = (): string[] =>
      Array.from<HTMLElement>(
        fixture.nativeElement.querySelectorAll('ion-item.selected'),
      ).map((el) => el.textContent?.trim() ?? '');

    // New sheet on /ficha -> only "Nova Ficha" is selected
    expect(getSelectedLabels()).toEqual(['Nova Ficha']);

    // Save/open a character on /ficha -> only that character is selected (NOT "Nova Ficha")
    const salvo = personagensService.salvar({
      nome: 'Carlos Marighella',
      codinome: 'Velho',
      idade: 57,
      origem: 'Salvador',
      ocupacao: 'Engenheiro',
      celula: 'ALN',
      atributos: {
        forca: 1,
        agilidade: 1,
        resistencia: 1,
        inteligencia: 1,
        percepcao: 1,
        carisma: 1,
      },
      status: {
        pv: 10,
        pvMax: 10,
        sanidade: 10,
        sanidadeMax: 10,
        iniciativa: 0,
        defesa: 10,
      },
      pericias: [],
      equipamento: '',
      anotacoes: '',
    }).personagem!;

    await fixture.componentInstance.abrirPersonagem(salvo.id);
    fixture.detectChanges();
    expect(getSelectedLabels().length).toBe(1);
    expect(getSelectedLabels()[0]).toContain('Carlos Marighella');

    // Navigate to /livro -> only "Livro" is selected (character is NOT selected)
    await router.navigateByUrl('/livro');
    fixture.detectChanges();
    expect(getSelectedLabels()).toEqual(['Livro']);

    // Create new sheet -> clears active character and highlights only "Nova Ficha"
    await fixture.componentInstance.criarNovaFicha();
    fixture.detectChanges();
    expect(personagensService.personagemAtivoId()).toBeNull();
    expect(getSelectedLabels()).toEqual(['Nova Ficha']);
  });

  it('should sign out and navigate to /login on logout', async () => {
    const fixture = TestBed.createComponent(AppComponent);
    const app = fixture.componentInstance;
    const router = TestBed.inject(Router);
    const navigateSpy = vi
      .spyOn(router, 'navigateByUrl')
      .mockResolvedValue(true);

    await app.logout();

    expect(menuControllerMock.close).toHaveBeenCalled();
    expect(authMock.logout).toHaveBeenCalled();
    expect(navigateSpy).toHaveBeenCalledWith('/login', { replaceUrl: true });
  });
});
