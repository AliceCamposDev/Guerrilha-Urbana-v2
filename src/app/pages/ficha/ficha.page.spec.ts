import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { User } from '@angular/fire/auth';
import {
  AlertController,
  IonicModule,
  ToastController,
} from '@ionic/angular/lazy';
import { BehaviorSubject } from 'rxjs';
import { vi } from 'vitest';
import { Auth } from '../../services/auth';
import { PersonagensService } from '../../services/personagens.service';
import { FichaPage } from './ficha.page';

describe('FichaPage', () => {
  let component: FichaPage;
  let fixture: ComponentFixture<FichaPage>;
  let personagensService: PersonagensService;
  let toastCreateMock: ReturnType<typeof vi.fn>;
  let alertCreateMock: ReturnType<typeof vi.fn>;

  beforeEach(async () => {
    localStorage.clear();
    const userSubject = new BehaviorSubject<User | null>({
      uid: 'u1',
      email: 'u1@test.com',
    } as User);

    toastCreateMock = vi.fn().mockResolvedValue({
      present: vi.fn().mockResolvedValue(undefined),
    });
    alertCreateMock = vi.fn().mockResolvedValue({
      present: vi.fn().mockResolvedValue(undefined),
    });

    await TestBed.configureTestingModule({
      declarations: [FichaPage],
      imports: [IonicModule.forRoot(), ReactiveFormsModule],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [
        {
          provide: Auth,
          useValue: {
            currentUser: userSubject.value,
            user$: userSubject.asObservable(),
          },
        },
        {
          provide: ToastController,
          useValue: { create: toastCreateMock },
        },
        {
          provide: AlertController,
          useValue: { create: alertCreateMock },
        },
      ],
    }).compileComponents();

    personagensService = TestBed.inject(PersonagensService);
    fixture = TestBed.createComponent(FichaPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should block saving when nome is empty', () => {
    component.salvar();

    expect(personagensService.personagens().length).toBe(0);
    expect(component.nomeControl?.hasError('required')).toBe(true);
    expect(toastCreateMock).toHaveBeenCalledWith(
      expect.objectContaining({
        message: 'O nome do personagem é obrigatório.',
        color: 'danger',
      }),
    );
  });

  it('should save the sheet and block duplicate names on a new sheet', () => {
    component.fichaForm.patchValue({
      nome: 'Marilene Vilas-Boas',
      codinome: 'Lene',
    });

    component.salvar();
    expect(personagensService.personagens().length).toBe(1);

    personagensService.selecionar(null);
    fixture.detectChanges();

    component.fichaForm.patchValue({
      nome: 'marilene vilas-boas',
    });
    component.salvar();

    expect(personagensService.personagens().length).toBe(1);
    expect(component.nomeControl?.hasError('nomeDuplicado')).toBe(true);
    expect(toastCreateMock).toHaveBeenLastCalledWith(
      expect.objectContaining({
        message: 'Já existe um personagem salvo com este nome.',
        color: 'danger',
      }),
    );
  });

  it('should reload character data into the same form instance when clicked in sidebar', () => {
    const formRef = component.fichaForm;
    const salvo = personagensService.salvar({
      ...component.fichaForm.value,
      nome: 'Carlos Marighella',
      codinome: 'Velho',
      origem: 'Salvador, Bahia',
    }).personagem!;

    personagensService.selecionar(null);
    fixture.detectChanges();
    expect(component.fichaForm).toBe(formRef);
    expect(component.fichaForm.get('nome')?.value).toBe('');

    personagensService.selecionar(salvo.id);
    fixture.detectChanges();
    expect(component.fichaForm).toBe(formRef);
    expect(component.fichaForm.get('nome')?.value).toBe('Carlos Marighella');
    expect(component.fichaForm.get('codinome')?.value).toBe('Velho');
    expect(component.fichaForm.get('origem')?.value).toBe('Salvador, Bahia');

    // Editing without saving and re-selecting the same character restores saved values
    component.fichaForm.patchValue({ codinome: 'Alterado sem salvar' });
    personagensService.selecionar(salvo.id);
    fixture.detectChanges();
    expect(component.fichaForm.get('codinome')?.value).toBe('Velho');
  });

  it('should confirm and delete the active character via excluir()', async () => {
    personagensService.salvar({
      ...component.fichaForm.value,
      nome: 'Carlos Marighella',
    });
    fixture.detectChanges();
    expect(personagensService.personagens().length).toBe(1);

    await component.excluir();

    expect(alertCreateMock).toHaveBeenCalled();
    const alertOptions = alertCreateMock.mock.calls[0][0] as {
      buttons: Array<{ role?: string; handler?: () => void }>;
    };
    const deleteBtn = alertOptions.buttons.find(
      (b) => b.role === 'destructive',
    );
    deleteBtn?.handler?.();
    fixture.detectChanges();

    expect(personagensService.personagens().length).toBe(0);
    expect(component.personagemAtivo()).toBeNull();
    expect(component.fichaForm.get('nome')?.value).toBe('');
  });
});
