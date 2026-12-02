import { computed, inject, Injectable, signal } from '@angular/core';
import { Auth } from './auth';

export interface Pericia {
  nome: string;
  valor: number;
}

export interface FichaData {
  nome: string;
  codinome: string;
  idade: number | null;
  origem: string;
  ocupacao: string;
  celula: string;
  atributos: {
    forca: number;
    agilidade: number;
    resistencia: number;
    inteligencia: number;
    percepcao: number;
    carisma: number;
  };
  status: {
    pv: number;
    pvMax: number;
    sanidade: number;
    sanidadeMax: number;
    iniciativa: number;
    defesa: number;
  };
  pericias: Pericia[];
  equipamento: string;
  anotacoes: string;
}

export interface Personagem extends FichaData {
  id: string;
  updatedAt: number;
}

export type SalvarPersonagemResult =
  | { personagem: Personagem; erro: null }
  | { personagem: null; erro: string };

const STORAGE_PREFIX = 'personagens-guerrilha-urbana';
const LEGACY_STORAGE_KEY = 'ficha-guerrilheiro-urbano';

@Injectable({
  providedIn: 'root',
})
export class PersonagensService {
  private readonly auth = inject(Auth);

  private currentUid: string | null = this.auth.currentUser?.uid ?? null;
  private readonly _personagens = signal<Personagem[]>([]);
  private readonly _personagemAtivoId = signal<string | null>(null);
  private readonly _selecaoVersao = signal(0);

  readonly personagens = this._personagens.asReadonly();
  readonly personagemAtivoId = this._personagemAtivoId.asReadonly();
  readonly selecaoVersao = this._selecaoVersao.asReadonly();
  readonly personagemAtivo = computed(() => {
    const id = this._personagemAtivoId();
    if (!id) {
      return null;
    }
    return this._personagens().find((p) => p.id === id) ?? null;
  });

  constructor() {
    this.carregarDoStorage();
    this.auth.user$.subscribe((user) => {
      const nextUid = user?.uid ?? null;
      if (nextUid !== this.currentUid) {
        this.currentUid = nextUid;
        this._personagemAtivoId.set(null);
        this.carregarDoStorage();
        this._selecaoVersao.update((v) => v + 1);
      }
    });
  }

  nomeJaExiste(nome: string, ignorarId?: string | null): boolean {
    const normalizado = this.normalizarNomeChave(nome);
    if (!normalizado) {
      return false;
    }
    return this._personagens().some(
      (p) =>
        p.id !== ignorarId && this.normalizarNomeChave(p.nome) === normalizado,
    );
  }

  salvar(dados: FichaData, id?: string | null): SalvarPersonagemResult {
    const targetId = id ?? this._personagemAtivoId();
    const listaAtual = this._personagens();
    const existente = targetId
      ? listaAtual.find((p) => p.id === targetId)
      : undefined;

    const normalizado = this.normalizarFicha(dados);

    if (!normalizado.nome) {
      return {
        personagem: null,
        erro: 'O nome do personagem é obrigatório.',
      };
    }

    if (this.nomeJaExiste(normalizado.nome, existente?.id ?? null)) {
      return {
        personagem: null,
        erro: 'Já existe um personagem salvo com este nome.',
      };
    }

    const personagemSalvo: Personagem = {
      ...normalizado,
      id: existente ? existente.id : this.gerarId(),
      updatedAt: Date.now(),
    };

    const novaLista = existente
      ? listaAtual.map((p) => (p.id === existente.id ? personagemSalvo : p))
      : [personagemSalvo, ...listaAtual];

    this._personagens.set(novaLista);
    this._personagemAtivoId.set(personagemSalvo.id);
    this.persistir(novaLista);

    return { personagem: personagemSalvo, erro: null };
  }

  selecionar(id: string | null): void {
    if (id === null) {
      this._personagemAtivoId.set(null);
      this._selecaoVersao.update((v) => v + 1);
      return;
    }
    if (this._personagens().some((p) => p.id === id)) {
      this._personagemAtivoId.set(id);
      this._selecaoVersao.update((v) => v + 1);
    }
  }

  remover(id: string): void {
    const novaLista = this._personagens().filter((p) => p.id !== id);
    this._personagens.set(novaLista);
    if (this._personagemAtivoId() === id) {
      this._personagemAtivoId.set(null);
      this._selecaoVersao.update((v) => v + 1);
    }
    this.persistir(novaLista);
  }

  obterNomeExibicao(
    personagem: Pick<FichaData, 'nome' | 'codinome'>,
  ): string {
    const nome = personagem.nome?.trim();
    const codinome = personagem.codinome?.trim();
    return nome || codinome || 'Personagem sem nome';
  }

  private get storageKey(): string {
    return this.currentUid
      ? `${STORAGE_PREFIX}:${this.currentUid}`
      : STORAGE_PREFIX;
  }

  private normalizarNomeChave(nome?: string | null): string {
    return (nome ?? '').trim().toLocaleLowerCase();
  }

  private carregarDoStorage(): void {
    const raw = localStorage.getItem(this.storageKey);
    if (raw) {
      try {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          this._personagens.set(parsed);
          return;
        }
      } catch (err) {
        console.error('Falha ao carregar personagens salvos:', err);
      }
    }

    const legacyRaw = localStorage.getItem(LEGACY_STORAGE_KEY);
    if (legacyRaw) {
      try {
        const legacyData = JSON.parse(legacyRaw) as Partial<FichaData>;
        const normalizado = this.normalizarFicha(legacyData);
        if (normalizado.nome) {
          const migrado: Personagem = {
            ...normalizado,
            id: this.gerarId(),
            updatedAt: Date.now(),
          };
          this._personagens.set([migrado]);
          this.persistir([migrado]);
        }
        localStorage.removeItem(LEGACY_STORAGE_KEY);
        return;
      } catch (err) {
        console.error('Falha ao migrar ficha anterior:', err);
      }
    }

    this._personagens.set([]);
  }

  private persistir(lista: Personagem[]): void {
    localStorage.setItem(this.storageKey, JSON.stringify(lista));
  }

  private normalizarFicha(dados: Partial<FichaData>): FichaData {
    return {
      nome: dados.nome?.trim() ?? '',
      codinome: dados.codinome?.trim() ?? '',
      idade: dados.idade ?? null,
      origem: dados.origem ?? '',
      ocupacao: dados.ocupacao ?? '',
      celula: dados.celula ?? '',
      atributos: {
        forca: dados.atributos?.forca ?? 1,
        agilidade: dados.atributos?.agilidade ?? 1,
        resistencia: dados.atributos?.resistencia ?? 1,
        inteligencia: dados.atributos?.inteligencia ?? 1,
        percepcao: dados.atributos?.percepcao ?? 1,
        carisma: dados.atributos?.carisma ?? 1,
      },
      status: {
        pv: dados.status?.pv ?? 10,
        pvMax: dados.status?.pvMax ?? 10,
        sanidade: dados.status?.sanidade ?? 10,
        sanidadeMax: dados.status?.sanidadeMax ?? 10,
        iniciativa: dados.status?.iniciativa ?? 0,
        defesa: dados.status?.defesa ?? 10,
      },
      pericias: Array.isArray(dados.pericias)
        ? dados.pericias.map((p) => ({
            nome: p?.nome ?? '',
            valor: p?.valor ?? 0,
          }))
        : [],
      equipamento: dados.equipamento ?? '',
      anotacoes: dados.anotacoes ?? '',
    };
  }

  private gerarId(): string {
    if (
      typeof crypto !== 'undefined' &&
      typeof crypto.randomUUID === 'function'
    ) {
      return crypto.randomUUID();
    }
    return `personagem-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  }
}
