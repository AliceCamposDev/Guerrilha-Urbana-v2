import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { ComponentFixture, TestBed } from '@angular/core/testing';
import { of } from 'rxjs';
import { vi } from 'vitest';
import {
  GraphResponse,
  KnowledgeGraphService,
  NoteDetailResponse,
  NoteMetadata,
} from '../../services/knowledge-graph.service';
import { GrafosPage } from './grafos.page';

describe('GrafosPage', () => {
  let component: GrafosPage;
  let fixture: ComponentFixture<GrafosPage>;
  let knowledgeMock: {
    getGraph: ReturnType<typeof vi.fn>;
    getNotes: ReturnType<typeof vi.fn>;
    getNote: ReturnType<typeof vi.fn>;
    clearCache: ReturnType<typeof vi.fn>;
  };

  const mockGraph: GraphResponse = {
    nodes: [
      { id: 'intro', label: 'intro', size: 7 },
      { id: 'ALN', label: 'ALN', size: 5 },
      { id: '"aparelhos"', label: '"aparelhos"', size: 4 },
    ],
    edges: [
      { id: 'intro-ALN', source: 'intro', target: 'ALN' },
      { id: 'intro-aparelhos', source: 'intro', target: '"aparelhos"' },
    ],
    stats: { total_notes: 3, total_links: 2 },
  };

  const mockNotes: NoteMetadata[] = [
    {
      rel_filepath: '01 - intro/intro.md',
      abs_filepath: 'book/01 - intro/intro.md',
      note_exists: true,
      n_backlinks: 0,
      n_wikilinks: '2.0',
      n_tags: '0.0',
      n_embedded_files: '0.0',
      modified_time: null,
    },
    {
      rel_filepath: 'ALN.md',
      abs_filepath: 'book/ALN.md',
      note_exists: true,
      n_backlinks: 1,
      n_wikilinks: '0.0',
      n_tags: '0.0',
      n_embedded_files: '0.0',
      modified_time: null,
    },
  ];

  const noteDetails: Record<string, NoteDetailResponse> = {
    intro: {
      name: 'intro',
      content: '# Introdução\nVeja [[ALN]] para saber mais.',
      metadata: mockNotes[0],
    },
    ALN: {
      name: 'ALN',
      content: 'Ação Libertadora Nacional',
      metadata: mockNotes[1],
    },
  };

  beforeEach(async () => {
    knowledgeMock = {
      getGraph: vi.fn().mockReturnValue(of(mockGraph)),
      getNotes: vi.fn().mockReturnValue(of(mockNotes)),
      getNote: vi.fn((name: string) => of(noteDetails[name])),
      clearCache: vi.fn(),
    };

    await TestBed.configureTestingModule({
      declarations: [GrafosPage],
      schemas: [CUSTOM_ELEMENTS_SCHEMA],
      providers: [{ provide: KnowledgeGraphService, useValue: knowledgeMock }],
    }).compileComponents();

    fixture = TestBed.createComponent(GrafosPage);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should load graph nodes, edges, and select the highest-degree node', () => {
    expect(component).toBeTruthy();
    expect(component.nodes().length).toBe(3);
    expect(component.renderedEdges().length).toBe(2);
    expect(component.selectedNodeId()).toBe('intro');
    expect(component.parsedNoteBlocks().length).toBe(2);
  });

  it('should navigate to a linked note when clicking a wikilink', () => {
    component.abrirWikilink('ALN');
    fixture.detectChanges();

    expect(component.selectedNodeId()).toBe('ALN');
    expect(component.noteDetail()?.content).toBe('Ação Libertadora Nacional');
    expect(component.selectedConnections().incoming.map((n) => n.id)).toEqual([
      'intro',
    ]);
  });

  it('should show informative message for ghost notes without files', () => {
    component.selecionarNo('"aparelhos"');
    fixture.detectChanges();

    expect(component.selectedNode()?.exists).toBe(false);
    expect(component.noteError()).toContain('ainda não foi criada');
  });
});
