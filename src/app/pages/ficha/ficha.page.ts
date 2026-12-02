import {
  ChangeDetectorRef,
  Component,
  effect,
  inject,
  untracked,
} from '@angular/core';
import {
  AbstractControl,
  FormArray,
  FormBuilder,
  FormGroup,
  ValidationErrors,
} from '@angular/forms';
import { AlertController, ToastController } from '@ionic/angular/lazy';
import { addIcons } from 'ionicons';
import {
  addOutline,
  refreshOutline,
  saveOutline,
  trashOutline,
} from 'ionicons/icons';
import {
  FichaData,
  Personagem,
  PersonagensService,
} from '../../services/personagens.service';

const PERICIAS_PADRAO = [
  'Combate',
  'Furtividade',
  'Tecnologia',
  'Sobrevivência',
  'Intimidação',
  'Investigação',
];

const VALORES_PADRAO = {
  nome: '',
  codinome: '',
  idade: null as number | null,
  origem: '',
  ocupacao: '',
  celula: '',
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
  equipamento: '',
  anotacoes: '',
};

@Component({
  selector: 'app-ficha',
  templateUrl: './ficha.page.html',
  styleUrls: ['./ficha.page.scss'],
  standalone: false,
})
export class FichaPage {
  private readonly fb = inject(FormBuilder);
  private readonly toastCtrl = inject(ToastController);
  private readonly alertCtrl = inject(AlertController);
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly personagensService = inject(PersonagensService);

  readonly fichaForm: FormGroup;
  readonly personagemAtivo = this.personagensService.personagemAtivo;

  readonly atributosList = [
    { key: 'forca', label: 'Força' },
    { key: 'agilidade', label: 'Agilidade' },
    { key: 'resistencia', label: 'Resistência' },
    { key: 'inteligencia', label: 'Inteligência' },
    { key: 'percepcao', label: 'Percepção' },
    { key: 'carisma', label: 'Carisma' },
  ];

  constructor() {
    addIcons({
      'save-outline': saveOutline,
      'refresh-outline': refreshOutline,
      'trash-outline': trashOutline,
      'add-outline': addOutline,
    });

    this.fichaForm = this.criarFormulario();

    effect(() => {
      this.personagensService.selecaoVersao();
      const ativo = this.personagensService.personagemAtivo();
      untracked(() => {
        if (ativo) {
          this.carregarPersonagem(ativo);
        } else {
          this.resetarFormulario();
        }
      });
    });

    effect(() => {
      this.personagensService.personagens();
      untracked(() => {
        this.nomeControl?.updateValueAndValidity({ emitEvent: false });
        this.cdr.markForCheck();
      });
    });
  }

  get nomeControl(): AbstractControl | null {
    return this.fichaForm.get('nome');
  }

  get nomeError(): string {
    if (this.nomeControl?.hasError('required')) {
      return 'O nome do personagem é obrigatório.';
    }
    if (this.nomeControl?.hasError('nomeDuplicado')) {
      return 'Já existe um personagem salvo com este nome.';
    }
    return '';
  }

  get pericias(): FormArray {
    return this.fichaForm.get('pericias') as FormArray;
  }

  private criarFormulario(): FormGroup {
    return this.fb.group({
      nome: [
        VALORES_PADRAO.nome,
        [
          (control: AbstractControl) => this.nomeObrigatorioValidator(control),
          (control: AbstractControl) => this.nomeUnicoValidator(control),
        ],
      ],
      codinome: [VALORES_PADRAO.codinome],
      idade: [VALORES_PADRAO.idade],
      origem: [VALORES_PADRAO.origem],
      ocupacao: [VALORES_PADRAO.ocupacao],
      celula: [VALORES_PADRAO.celula],
      atributos: this.fb.group({
        forca: [VALORES_PADRAO.atributos.forca],
        agilidade: [VALORES_PADRAO.atributos.agilidade],
        resistencia: [VALORES_PADRAO.atributos.resistencia],
        inteligencia: [VALORES_PADRAO.atributos.inteligencia],
        percepcao: [VALORES_PADRAO.atributos.percepcao],
        carisma: [VALORES_PADRAO.atributos.carisma],
      }),
      status: this.fb.group({
        pv: [VALORES_PADRAO.status.pv],
        pvMax: [VALORES_PADRAO.status.pvMax],
        sanidade: [VALORES_PADRAO.status.sanidade],
        sanidadeMax: [VALORES_PADRAO.status.sanidadeMax],
        iniciativa: [VALORES_PADRAO.status.iniciativa],
        defesa: [VALORES_PADRAO.status.defesa],
      }),
      pericias: this.fb.array(
        PERICIAS_PADRAO.map((nome) => this.criarPericia(nome, 0)),
      ),
      equipamento: [VALORES_PADRAO.equipamento],
      anotacoes: [VALORES_PADRAO.anotacoes],
    });
  }

  private nomeObrigatorioValidator(
    control: AbstractControl,
  ): ValidationErrors | null {
    const valor = typeof control.value === 'string' ? control.value.trim() : '';
    return valor.length > 0 ? null : { required: true };
  }

  private nomeUnicoValidator(
    control: AbstractControl,
  ): ValidationErrors | null {
    const valor = typeof control.value === 'string' ? control.value : '';
    const ativoId = this.personagensService.personagemAtivoId();
    return this.personagensService.nomeJaExiste(valor, ativoId)
      ? { nomeDuplicado: true }
      : null;
  }

  private criarPericia(nome = '', valor = 0): FormGroup {
    return this.fb.group({ nome: [nome], valor: [valor] });
  }

  adicionarPericia(): void {
    this.pericias.push(this.criarPericia());
    this.fichaForm.markAsDirty();
    this.cdr.markForCheck();
  }

  removerPericia(index: number): void {
    this.pericias.removeAt(index);
    this.fichaForm.markAsDirty();
    this.cdr.markForCheck();
  }

  salvar(): void {
    this.nomeControl?.updateValueAndValidity();

    if (this.fichaForm.invalid) {
      this.fichaForm.markAllAsTouched();
      this.cdr.markForCheck();
      void this.toast(
        this.nomeError || 'Preencha um nome válido para salvar a ficha.',
        'danger',
      );
      return;
    }

    const resultado = this.personagensService.salvar(
      this.fichaForm.value as FichaData,
    );

    if (resultado.erro || !resultado.personagem) {
      this.nomeControl?.markAsTouched();
      this.cdr.markForCheck();
      void this.toast(
        resultado.erro ?? 'Não foi possível salvar a ficha.',
        'danger',
      );
      return;
    }

    this.fichaForm.markAsPristine();
    this.cdr.markForCheck();
    const nome = this.personagensService.obterNomeExibicao(
      resultado.personagem,
    );
    void this.toast(`Ficha "${nome}" salva em Personagens!`);
  }

  private carregarPersonagem(personagem: Personagem): void {
    this.fichaForm.reset(VALORES_PADRAO);
    const { pericias, ...resto } = personagem;
    this.fichaForm.patchValue(resto);

    this.pericias.clear();
    if (Array.isArray(pericias) && pericias.length > 0) {
      pericias.forEach((p) =>
        this.pericias.push(this.criarPericia(p?.nome ?? '', p?.valor ?? 0)),
      );
    }

    this.nomeControl?.updateValueAndValidity({ emitEvent: false });
    this.fichaForm.markAsPristine();
    this.fichaForm.markAsUntouched();
    this.cdr.markForCheck();
  }

  private resetarFormulario(): void {
    this.fichaForm.reset(VALORES_PADRAO);
    this.pericias.clear();
    PERICIAS_PADRAO.forEach((nome) =>
      this.pericias.push(this.criarPericia(nome, 0)),
    );
    this.fichaForm.markAsPristine();
    this.fichaForm.markAsUntouched();
    this.cdr.markForCheck();
  }

  async excluir(): Promise<void> {
    const ativo = this.personagemAtivo();
    if (!ativo) {
      return;
    }

    const nome = this.personagensService.obterNomeExibicao(ativo);
    const alert = await this.alertCtrl.create({
      header: 'Excluir ficha',
      message: `Deseja excluir a ficha de "${nome}"?`,
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Excluir',
          role: 'destructive',
          handler: () => {
            this.personagensService.remover(ativo.id);
            void this.toast(`Ficha "${nome}" excluída.`, 'medium');
          },
        },
      ],
    });
    await alert.present();
  }

  async limpar(): Promise<void> {
    if (!this.fichaForm.dirty) {
      this.iniciarNovaFicha();
      return;
    }

    const alert = await this.alertCtrl.create({
      header: 'Nova ficha',
      message: 'Descartar as alterações não salvas e iniciar uma nova ficha?',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Nova ficha',
          role: 'destructive',
          handler: () => {
            this.iniciarNovaFicha();
          },
        },
      ],
    });
    await alert.present();
  }

  private iniciarNovaFicha(): void {
    this.personagensService.selecionar(null);
    this.resetarFormulario();
    void this.toast('Nova ficha em branco criada.', 'medium');
  }

  private async toast(message: string, color = 'success'): Promise<void> {
    const t = await this.toastCtrl.create({
      message,
      duration: 2200,
      color,
      position: 'bottom',
    });
    await t.present();
  }
}
