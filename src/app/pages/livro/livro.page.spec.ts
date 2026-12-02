import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { RouterModule } from '@angular/router';
import { LivroPage } from './livro.page';

describe('LivroPage', () => {
  let component: LivroPage;
  let fixture: ComponentFixture<LivroPage>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LivroPage],
      imports: [RouterModule.forRoot([])],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
    }).compileComponents();

    fixture = TestBed.createComponent(LivroPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create and display all 8 chapters by default', () => {
    expect(component).toBeTruthy();
    expect(component.totalCapitulosVisiveis()).toBe(8);
  });

  it('should filter chapters by search term', () => {
    component.busca.set('MDAME');
    fixture.detectChanges();

    expect(component.mostrarCapitulo('logistica')).toBe(true);
    expect(component.mostrarCapitulo('armas')).toBe(false);
  });

  it('should calculate PV and proficiency according to rulebook formula', () => {
    const cases: Array<[number, number, number]> = [
      [1, 10, 2],
      [3, 12, 3],
      [7, 16, 4],
      [11, 20, 5],
      [15, 24, 6],
      [20, 29, 6],
    ];

    for (const [nivel, pvEsperado, profEsperada] of cases) {
      component.nivelSimulado.set(nivel);
      expect(component.pvSimulado()).toBe(pvEsperado);
      expect(component.proficienciaSimulada()).toBe(profEsperada);
    }
  });
});
