import { Component, computed, signal } from '@angular/core';
import { addIcons } from 'ionicons';
import {
  bookOutline,
  buildOutline,
  carOutline,
  constructOutline,
  documentTextOutline,
  flameOutline,
  gitNetworkOutline,
  peopleOutline,
  shieldOutline,
} from 'ionicons/icons';
import {
  CAPITULOS_LIVRO,
  HABILIDADES_E_PERICIAS,
  LEITURAS_RECOMENDADAS,
  MODOS_DISPARO,
  REGRAS_ALCANCE,
  TABELA_ARMAS,
  TABELA_IMOVEIS_EPOCA,
  TABELA_OFICINA,
  TABELA_PROFICIENCIA,
  TABELA_VEICULOS_VW_1970,
  TODOS_PLANEJADOS,
} from './livro.data';

@Component({
  selector: 'app-livro',
  templateUrl: './livro.page.html',
  styleUrls: ['./livro.page.scss'],
  standalone: false,
})
export class LivroPage {
  readonly capitulos = CAPITULOS_LIVRO;
  readonly leiturasRecomendadas = LEITURAS_RECOMENDADAS;
  readonly tabelaProficiencia = TABELA_PROFICIENCIA;
  readonly habilidadesEPericias = HABILIDADES_E_PERICIAS;
  readonly tabelaArmas = TABELA_ARMAS;
  readonly modosDisparo = MODOS_DISPARO;
  readonly regrasAlcance = REGRAS_ALCANCE;
  readonly tabelaOficina = TABELA_OFICINA;
  readonly tabelaVeiculos = TABELA_VEICULOS_VW_1970;
  readonly tabelaImoveis = TABELA_IMOVEIS_EPOCA;
  readonly todosPlanejados = TODOS_PLANEJADOS;

  readonly busca = signal('');
  readonly nivelSimulado = signal(1);

  readonly pvSimulado = computed(() => 10 + (this.nivelSimulado() - 1));
  readonly proficienciaSimulada = computed(() =>
    Math.min(Math.floor((this.nivelSimulado() + 1) / 4) + 2, 6),
  );

  readonly capitulosVisiveisIds = computed(() => {
    const termo = this.busca().trim().toLocaleLowerCase();
    if (!termo) {
      return new Set(this.capitulos.map((c) => c.id));
    }
    return new Set(
      this.capitulos
        .filter((c) =>
          `${c.titulo} ${c.resumo} ${c.palavrasChave}`
            .toLocaleLowerCase()
            .includes(termo),
        )
        .map((c) => c.id),
    );
  });

  readonly totalCapitulosVisiveis = computed(
    () => this.capitulosVisiveisIds().size,
  );

  constructor() {
    addIcons({
      'book-outline': bookOutline,
      'shield-outline': shieldOutline,
      'flame-outline': flameOutline,
      'people-outline': peopleOutline,
      'construct-outline': constructOutline,
      'car-outline': carOutline,
      'build-outline': buildOutline,
      'document-text-outline': documentTextOutline,
      'git-network-outline': gitNetworkOutline,
    });
  }

  mostrarCapitulo(id: string): boolean {
    return this.capitulosVisiveisIds().has(id);
  }

  onBuscaChange(event: Event): void {
    const detail = (event as CustomEvent<{ value?: string | null }>).detail;
    this.busca.set(detail?.value ?? '');
  }

  onNivelChange(event: Event): void {
    const detail = (event as CustomEvent<{ value?: number }>).detail;
    const valor = Number(detail?.value ?? 1);
    if (!Number.isNaN(valor)) {
      this.nivelSimulado.set(Math.max(1, Math.min(20, valor)));
    }
  }

  irParaCapitulo(id: string): void {
    if (this.busca().trim()) {
      this.busca.set('');
    }
    setTimeout(() => {
      const el = document.getElementById(`cap-${id}`);
      el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });
  }
}
