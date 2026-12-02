import { TestBed } from '@angular/core/testing';
import { User } from '@angular/fire/auth';
import { BehaviorSubject } from 'rxjs';
import { Auth } from './auth';
import { FichaData, PersonagensService } from './personagens.service';

const criarFichaExemplo = (overrides: Partial<FichaData> = {}): FichaData => ({
  nome: 'Carlos Marighella',
  codinome: 'Velho',
  idade: 57,
  origem: 'Salvador',
  ocupacao: 'Engenheiro',
  celula: 'ALN',
  atributos: {
    forca: 6,
    agilidade: 5,
    resistencia: 9,
    inteligencia: 9,
    percepcao: 8,
    carisma: 9,
  },
  status: {
    pv: 16,
    pvMax: 16,
    sanidade: 14,
    sanidadeMax: 14,
    iniciativa: 4,
    defesa: 13,
  },
  pericias: [{ nome: 'Combate', valor: 5 }],
  equipamento: 'Documentos falsos',
  anotacoes: 'Líder da ALN',
  ...overrides,
});

describe('PersonagensService', () => {
  let service: PersonagensService;
  let userSubject: BehaviorSubject<User | null>;

  beforeEach(() => {
    localStorage.clear();
    userSubject = new BehaviorSubject<User | null>({
      uid: 'user-1',
      email: 'teste@exemplo.com',
    } as User);

    TestBed.configureTestingModule({
      providers: [
        {
          provide: Auth,
          useValue: {
            currentUser: userSubject.value,
            user$: userSubject.asObservable(),
          },
        },
      ],
    });

    service = TestBed.inject(PersonagensService);
  });

  afterEach(() => {
    localStorage.clear();
  });

  it('saves a new character, selects it, and persists to localStorage', () => {
    const res = service.salvar(criarFichaExemplo());

    expect(res.erro).toBeNull();
    expect(res.personagem).not.toBeNull();
    expect(service.personagens().length).toBe(1);
    expect(service.personagens()[0].nome).toBe('Carlos Marighella');
    expect(service.personagemAtivoId()).toBe(res.personagem!.id);

    const stored = JSON.parse(
      localStorage.getItem('personagens-guerrilha-urbana:user-1') || '[]',
    );
    expect(stored.length).toBe(1);
    expect(stored[0].id).toBe(res.personagem!.id);
  });

  it('rejects saving when nome is blank', () => {
    const res = service.salvar(criarFichaExemplo({ nome: '   ' }));

    expect(res.personagem).toBeNull();
    expect(res.erro).toBe('O nome do personagem é obrigatório.');
    expect(service.personagens().length).toBe(0);
  });

  it('rejects duplicate nome (case-insensitive) for a new character', () => {
    service.salvar(criarFichaExemplo({ nome: 'Carlos Marighella' }));
    service.selecionar(null);

    const res = service.salvar(
      criarFichaExemplo({ nome: '  carlos marighella  ' }),
    );

    expect(res.personagem).toBeNull();
    expect(res.erro).toBe('Já existe um personagem salvo com este nome.');
    expect(service.personagens().length).toBe(1);
  });

  it('updates the active character keeping its own name, but blocks renaming to another existing name', () => {
    const primeiro = service.salvar(
      criarFichaExemplo({ nome: 'Carlos Marighella' }),
    ).personagem!;
    service.selecionar(null);
    const segundo = service.salvar(
      criarFichaExemplo({ nome: 'Marilene Vilas-Boas' }),
    ).personagem!;

    const mesmaEdicao = service.salvar(
      criarFichaExemplo({ nome: 'Marilene Vilas-Boas', idade: 30 }),
    );
    expect(mesmaEdicao.erro).toBeNull();
    expect(mesmaEdicao.personagem!.id).toBe(segundo.id);
    expect(mesmaEdicao.personagem!.idade).toBe(30);

    const conflito = service.salvar(
      criarFichaExemplo({ nome: 'Carlos Marighella' }),
    );
    expect(conflito.personagem).toBeNull();
    expect(conflito.erro).toBe('Já existe um personagem salvo com este nome.');
    expect(service.personagens().map((p) => p.id)).toEqual([
      segundo.id,
      primeiro.id,
    ]);
  });

  it('increments selecaoVersao even when selecting the already-active character', () => {
    const salvo = service.salvar(criarFichaExemplo()).personagem!;
    const versaoAntes = service.selecaoVersao();

    service.selecionar(salvo.id);

    expect(service.selecaoVersao()).toBe(versaoAntes + 1);
  });

  it('removes a character and clears active selection if it was active', () => {
    const salvo = service.salvar(criarFichaExemplo()).personagem!;
    service.remover(salvo.id);

    expect(service.personagens().length).toBe(0);
    expect(service.personagemAtivoId()).toBeNull();
  });
});
