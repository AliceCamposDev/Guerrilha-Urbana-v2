import {
  Component,
  computed,
  ElementRef,
  inject,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { addIcons } from 'ionicons';
import {
  addOutline,
  alertCircleOutline,
  arrowBackOutline,
  arrowForwardOutline,
  closeOutline,
  documentTextOutline,
  gitNetworkOutline,
  linkOutline,
  locateOutline,
  openOutline,
  refreshOutline,
  removeOutline,
  searchOutline,
} from 'ionicons/icons';
import { catchError, forkJoin, of } from 'rxjs';
import { environment } from '../../../environments/environment';
import {
  GraphEdge,
  GraphNode,
  GraphStats,
  KnowledgeGraphService,
  NoteDetailResponse,
  NoteMetadata,
} from '../../services/knowledge-graph.service';

export interface PositionedNode extends GraphNode {
  x: number;
  y: number;
  radius: number;
  degree: number;
  exists: boolean;
  filepath: string | null;
}

export interface RenderedEdge {
  id: string;
  source: string;
  target: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

export interface InlineToken {
  type: 'text' | 'bold' | 'italic' | 'code' | 'wikilink' | 'url';
  text: string;
  target?: string;
}

export interface MarkdownBlock {
  type: 'h1' | 'h2' | 'h3' | 'p' | 'li' | 'quote' | 'hr';
  tokens: InlineToken[];
}

const CANVAS_WIDTH = 900;
const CANVAS_HEIGHT = 600;

@Component({
  selector: 'app-grafos',
  templateUrl: './grafos.page.html',
  styleUrls: ['./grafos.page.scss'],
  standalone: false,
})
export class GrafosPage implements OnInit {
  private readonly knowledgeService = inject(KnowledgeGraphService);

  @ViewChild('graphSvg') graphSvgRef?: ElementRef<SVGSVGElement>;

  readonly apiDocsUrl = environment.knowledgeDocsUrl;
  readonly canvasWidth = CANVAS_WIDTH;
  readonly canvasHeight = CANVAS_HEIGHT;

  readonly isLoading = signal(false);
  readonly errorMessage = signal<string | null>(null);
  readonly stats = signal<GraphStats>({ total_notes: 0, total_links: 0 });
  readonly nodes = signal<PositionedNode[]>([]);
  readonly edges = signal<GraphEdge[]>([]);

  readonly searchTerm = signal('');
  readonly panelTab = signal<'nota' | 'lista'>('nota');
  readonly selectedNodeId = signal<string | null>(null);
  readonly hoveredNodeId = signal<string | null>(null);

  readonly isLoadingNote = signal(false);
  readonly noteDetail = signal<NoteDetailResponse | null>(null);
  readonly noteError = signal<string | null>(null);

  readonly zoom = signal(1);
  readonly panX = signal(0);
  readonly panY = signal(0);

  private dragMode: 'none' | 'node' | 'pan' = 'none';
  private draggedNodeId: string | null = null;
  private dragStartClientX = 0;
  private dragStartClientY = 0;
  private dragStartPanX = 0;
  private dragStartPanY = 0;
  private hasMovedDuringDrag = false;

  readonly viewBox = computed(() => {
    const z = this.zoom();
    const w = CANVAS_WIDTH / z;
    const h = CANVAS_HEIGHT / z;
    const x = (CANVAS_WIDTH - w) / 2 - this.panX();
    const y = (CANVAS_HEIGHT - h) / 2 - this.panY();
    return `${x.toFixed(1)} ${y.toFixed(1)} ${w.toFixed(1)} ${h.toFixed(1)}`;
  });

  readonly nodeMap = computed(() => {
    const map = new Map<string, PositionedNode>();
    for (const node of this.nodes()) {
      map.set(node.id, node);
    }
    return map;
  });

  readonly renderedEdges = computed<RenderedEdge[]>(() => {
    const map = this.nodeMap();
    const list: RenderedEdge[] = [];
    for (const edge of this.edges()) {
      const s = map.get(edge.source);
      const t = map.get(edge.target);
      if (s && t) {
        list.push({
          id: edge.id,
          source: edge.source,
          target: edge.target,
          x1: s.x,
          y1: s.y,
          x2: t.x,
          y2: t.y,
        });
      }
    }
    return list;
  });

  readonly activeFocusId = computed(
    () => this.hoveredNodeId() ?? this.selectedNodeId(),
  );

  readonly connectedNodeIds = computed(() => {
    const focusId = this.activeFocusId();
    const set = new Set<string>();
    if (!focusId) {
      return set;
    }
    set.add(focusId);
    for (const edge of this.edges()) {
      if (edge.source === focusId) {
        set.add(edge.target);
      } else if (edge.target === focusId) {
        set.add(edge.source);
      }
    }
    return set;
  });

  readonly matchingNodeIds = computed(() => {
    const query = this.searchTerm().trim().toLocaleLowerCase();
    if (!query) {
      return null;
    }
    const set = new Set<string>();
    for (const node of this.nodes()) {
      if (node.label.toLocaleLowerCase().includes(query)) {
        set.add(node.id);
      }
    }
    return set;
  });

  readonly filteredNotesList = computed(() => {
    const matches = this.matchingNodeIds();
    const sorted = [...this.nodes()].sort(
      (a, b) => b.degree - a.degree || a.label.localeCompare(b.label),
    );
    if (!matches) {
      return sorted;
    }
    return sorted.filter((n) => matches.has(n.id));
  });

  readonly selectedNode = computed(() => {
    const id = this.selectedNodeId();
    return id ? (this.nodeMap().get(id) ?? null) : null;
  });

  readonly selectedConnections = computed(() => {
    const id = this.selectedNodeId();
    if (!id) {
      return { outgoing: [] as PositionedNode[], incoming: [] as PositionedNode[] };
    }
    const map = this.nodeMap();
    const outgoing: PositionedNode[] = [];
    const incoming: PositionedNode[] = [];
    const outSeen = new Set<string>();
    const inSeen = new Set<string>();

    for (const edge of this.edges()) {
      if (edge.source === id && !outSeen.has(edge.target)) {
        const target = map.get(edge.target);
        if (target) {
          outSeen.add(edge.target);
          outgoing.push(target);
        }
      }
      if (edge.target === id && !inSeen.has(edge.source)) {
        const source = map.get(edge.source);
        if (source) {
          inSeen.add(edge.source);
          incoming.push(source);
        }
      }
    }
    return { outgoing, incoming };
  });

  readonly parsedNoteBlocks = computed<MarkdownBlock[]>(() => {
    const content = this.noteDetail()?.content ?? '';
    return this.parseMarkdown(content);
  });

  constructor() {
    addIcons({
      'refresh-outline': refreshOutline,
      'add-outline': addOutline,
      'remove-outline': removeOutline,
      'locate-outline': locateOutline,
      'document-text-outline': documentTextOutline,
      'git-network-outline': gitNetworkOutline,
      'link-outline': linkOutline,
      'arrow-forward-outline': arrowForwardOutline,
      'arrow-back-outline': arrowBackOutline,
      'alert-circle-outline': alertCircleOutline,
      'open-outline': openOutline,
      'search-outline': searchOutline,
      'close-outline': closeOutline,
    });
  }

  ngOnInit(): void {
    this.carregarGrafo();
  }

  carregarGrafo(forceRefresh = false): void {
    if (forceRefresh) {
      this.knowledgeService.clearCache();
    }

    this.isLoading.set(true);
    this.errorMessage.set(null);

    forkJoin({
      graph: this.knowledgeService.getGraph(),
      notes: this.knowledgeService.getNotes().pipe(catchError(() => of([]))),
    }).subscribe({
      next: ({ graph, notes }) => {
        const metadataByName = this.indexarMetadados(notes);
        const positioned = this.calcularLayout(
          graph.nodes ?? [],
          graph.edges ?? [],
          metadataByName,
        );

        this.nodes.set(positioned);
        this.edges.set(graph.edges ?? []);
        this.stats.set(
          graph.stats ?? {
            total_notes: positioned.length,
            total_links: (graph.edges ?? []).length,
          },
        );
        this.isLoading.set(false);

        const currentSelected = this.selectedNodeId();
        if (currentSelected && positioned.some((n) => n.id === currentSelected)) {
          this.selecionarNo(currentSelected, forceRefresh);
        } else if (positioned.length > 0) {
          const principal = [...positioned].sort((a, b) => b.degree - a.degree)[0];
          this.selecionarNo(principal.id, forceRefresh);
        }
      },
      error: (err) => {
        console.error('Erro ao carregar base de conhecimento:', err);
        this.errorMessage.set(
          'Não foi possível conectar à API da Base de Conhecimento. Verifique sua conexão e tente novamente.',
        );
        this.isLoading.set(false);
      },
    });
  }

  selecionarNo(nodeId: string, forceRefresh = false): void {
    const node = this.nodeMap().get(nodeId);
    if (!node) {
      return;
    }

    this.selectedNodeId.set(node.id);
    this.panelTab.set('nota');
    this.noteError.set(null);

    if (!node.exists) {
      this.noteDetail.set(null);
      this.isLoadingNote.set(false);
      this.noteError.set(
        'Esta nota ainda não foi criada no vault Obsidian — ela aparece no grafo porque é referenciada por outras notas.',
      );
      return;
    }

    this.isLoadingNote.set(true);
    this.knowledgeService.getNote(node.id, forceRefresh).subscribe({
      next: (detail) => {
        if (this.selectedNodeId() === node.id) {
          this.noteDetail.set(detail);
          this.isLoadingNote.set(false);
        }
      },
      error: () => {
        if (this.selectedNodeId() === node.id) {
          this.noteDetail.set(null);
          this.isLoadingNote.set(false);
          this.noteError.set(
            'Não foi possível carregar o conteúdo desta nota no servidor.',
          );
        }
      },
    });
  }

  abrirWikilink(targetName: string): void {
    const normalized = targetName.trim().toLocaleLowerCase();
    const match = this.nodes().find(
      (n) =>
        n.id.trim().toLocaleLowerCase() === normalized ||
        n.label.trim().toLocaleLowerCase() === normalized,
    );
    if (match) {
      this.selecionarNo(match.id);
    }
  }

  onSearchChange(event: Event): void {
    const detail = (event as CustomEvent<{ value?: string | null }>).detail;
    this.searchTerm.set(detail?.value ?? '');
  }

  onTabChange(event: Event): void {
    const detail = (event as CustomEvent<{ value?: string }>).detail;
    if (detail?.value === 'nota' || detail?.value === 'lista') {
      this.panelTab.set(detail.value);
    }
  }

  isNodeDimmed(nodeId: string): boolean {
    const matches = this.matchingNodeIds();
    if (matches && !matches.has(nodeId)) {
      return true;
    }
    const focusId = this.activeFocusId();
    if (focusId && !this.connectedNodeIds().has(nodeId)) {
      return true;
    }
    return false;
  }

  isEdgeHighlighted(edge: RenderedEdge): boolean {
    const focusId = this.activeFocusId();
    if (!focusId) {
      return false;
    }
    return edge.source === focusId || edge.target === focusId;
  }

  isEdgeDimmed(edge: RenderedEdge): boolean {
    const matches = this.matchingNodeIds();
    if (matches && !matches.has(edge.source) && !matches.has(edge.target)) {
      return true;
    }
    const focusId = this.activeFocusId();
    if (focusId && edge.source !== focusId && edge.target !== focusId) {
      return true;
    }
    return false;
  }

  zoomIn(): void {
    this.zoom.update((z) => Math.min(2.5, Number((z + 0.25).toFixed(2))));
  }

  zoomOut(): void {
    this.zoom.update((z) => Math.max(0.5, Number((z - 0.25).toFixed(2))));
  }

  resetView(): void {
    this.zoom.set(1);
    this.panX.set(0);
    this.panY.set(0);
  }

  onWheel(event: WheelEvent): void {
    event.preventDefault();
    if (event.deltaY < 0) {
      this.zoomIn();
    } else {
      this.zoomOut();
    }
  }

  onCanvasPointerDown(event: PointerEvent): void {
    if (event.button !== 0) {
      return;
    }
    this.dragMode = 'pan';
    this.draggedNodeId = null;
    this.dragStartClientX = event.clientX;
    this.dragStartClientY = event.clientY;
    this.dragStartPanX = this.panX();
    this.dragStartPanY = this.panY();
    this.hasMovedDuringDrag = false;
  }

  onNodePointerDown(event: PointerEvent, node: PositionedNode): void {
    if (event.button !== 0) {
      return;
    }
    event.stopPropagation();
    this.dragMode = 'node';
    this.draggedNodeId = node.id;
    this.dragStartClientX = event.clientX;
    this.dragStartClientY = event.clientY;
    this.hasMovedDuringDrag = false;
  }

  onCanvasPointerMove(event: PointerEvent): void {
    if (this.dragMode === 'none') {
      return;
    }

    const dxClient = event.clientX - this.dragStartClientX;
    const dyClient = event.clientY - this.dragStartClientY;
    if (Math.hypot(dxClient, dyClient) > 4) {
      this.hasMovedDuringDrag = true;
    }

    const svgEl = this.graphSvgRef?.nativeElement;
    if (!svgEl) {
      return;
    }
    const rect = svgEl.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      return;
    }

    const scaleX = CANVAS_WIDTH / this.zoom() / rect.width;
    const scaleY = CANVAS_HEIGHT / this.zoom() / rect.height;

    if (this.dragMode === 'pan') {
      this.panX.set(this.dragStartPanX + dxClient * scaleX);
      this.panY.set(this.dragStartPanY + dyClient * scaleY);
    } else if (this.dragMode === 'node' && this.draggedNodeId) {
      const targetId = this.draggedNodeId;
      const moveX = dxClient * scaleX;
      const moveY = dyClient * scaleY;
      this.dragStartClientX = event.clientX;
      this.dragStartClientY = event.clientY;

      this.nodes.update((list) =>
        list.map((item) =>
          item.id === targetId
            ? { ...item, x: item.x + moveX, y: item.y + moveY }
            : item,
        ),
      );
    }
  }

  onCanvasPointerUp(): void {
    const clickedNodeId =
      this.dragMode === 'node' && !this.hasMovedDuringDrag
        ? this.draggedNodeId
        : null;

    this.dragMode = 'none';
    this.draggedNodeId = null;

    if (clickedNodeId) {
      this.selecionarNo(clickedNodeId);
    }
  }

  formatarRotuloCurto(label: string): string {
    const clean = label.trim();
    return clean.length > 26 ? `${clean.slice(0, 24)}…` : clean;
  }

  private indexarMetadados(notes: NoteMetadata[]): Map<string, NoteMetadata> {
    const map = new Map<string, NoteMetadata>();
    for (const note of notes) {
      if (!note.rel_filepath) {
        continue;
      }
      const basename = note.rel_filepath
        .split('/')
        .pop()
        ?.replace(/\.md$/i, '');
      if (basename) {
        map.set(basename.trim().toLocaleLowerCase(), note);
      }
    }
    return map;
  }

  private calcularLayout(
    rawNodes: GraphNode[],
    rawEdges: GraphEdge[],
    metadataMap: Map<string, NoteMetadata>,
  ): PositionedNode[] {
    if (rawNodes.length === 0) {
      return [];
    }

    const degreeMap = new Map<string, number>();
    for (const n of rawNodes) {
      degreeMap.set(n.id, 0);
    }
    for (const e of rawEdges) {
      degreeMap.set(e.source, (degreeMap.get(e.source) ?? 0) + 1);
      degreeMap.set(e.target, (degreeMap.get(e.target) ?? 0) + 1);
    }

    const cx = CANVAS_WIDTH / 2;
    const cy = CANVAS_HEIGHT / 2;
    const sorted = [...rawNodes].sort(
      (a, b) => (degreeMap.get(b.id) ?? 0) - (degreeMap.get(a.id) ?? 0),
    );

    const nodes: PositionedNode[] = sorted.map((node, index) => {
      const degree = degreeMap.get(node.id) ?? 0;
      const angle = (index / Math.max(1, sorted.length)) * Math.PI * 2;
      const ringRadius =
        index === 0 ? 15 : degree > 0 ? 150 + (index % 3) * 45 : 230;
      const meta = metadataMap.get(node.id.trim().toLocaleLowerCase());
      const exists = metadataMap.size === 0 ? true : (meta?.note_exists ?? false);

      return {
        ...node,
        degree,
        exists,
        filepath: meta?.rel_filepath ?? null,
        radius: Math.max(10, Math.min(24, 9 + Math.sqrt(Math.max(1, node.size)) * 3.8)),
        x: cx + Math.cos(angle) * ringRadius,
        y: cy + Math.sin(angle) * ringRadius,
      };
    });

    const byId = new Map(nodes.map((n) => [n.id, n]));
    const iterations = 180;
    const repulsion = 24000;
    const springLength = 145;
    const springStrength = 0.045;
    const centerPull = 0.014;

    for (let iter = 0; iter < iterations; iter++) {
      const cooling = 1 - iter / (iterations + 20);
      const disp = new Map(nodes.map((n) => [n.id, { dx: 0, dy: 0 }]));

      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i];
          const b = nodes[j];
          const dx = a.x - b.x || 0.5;
          const dy = a.y - b.y || 0.5;
          const distSq = Math.max(400, dx * dx + dy * dy);
          const dist = Math.sqrt(distSq);
          const force = repulsion / distSq;
          const fx = (dx / dist) * force;
          const fy = (dy / dist) * force;

          disp.get(a.id)!.dx += fx;
          disp.get(a.id)!.dy += fy;
          disp.get(b.id)!.dx -= fx;
          disp.get(b.id)!.dy -= fy;
        }
      }

      for (const edge of rawEdges) {
        const s = byId.get(edge.source);
        const t = byId.get(edge.target);
        if (!s || !t) {
          continue;
        }
        const dx = t.x - s.x;
        const dy = t.y - s.y;
        const dist = Math.max(1, Math.hypot(dx, dy));
        const delta = dist - springLength;
        const fx = (dx / dist) * delta * springStrength;
        const fy = (dy / dist) * delta * springStrength;

        disp.get(s.id)!.dx += fx;
        disp.get(s.id)!.dy += fy;
        disp.get(t.id)!.dx -= fx;
        disp.get(t.id)!.dy -= fy;
      }

      for (const node of nodes) {
        const d = disp.get(node.id)!;
        d.dx += (cx - node.x) * centerPull;
        d.dy += (cy - node.y) * centerPull;

        const maxStep = 28 * cooling;
        const mag = Math.hypot(d.dx, d.dy);
        if (mag > 0) {
          const step = Math.min(mag, maxStep);
          node.x += (d.dx / mag) * step;
          node.y += (d.dy / mag) * step;
        }

        node.x = Math.max(75, Math.min(CANVAS_WIDTH - 75, node.x));
        node.y = Math.max(55, Math.min(CANVAS_HEIGHT - 65, node.y));
      }
    }

    return nodes;
  }

  private parseMarkdown(raw: string): MarkdownBlock[] {
    if (!raw.trim()) {
      return [];
    }

    const lines = raw.replace(/\r\n/g, '\n').split('\n');
    const blocks: MarkdownBlock[] = [];

    for (const line of lines) {
      const trimmed = line.trim();
      if (!trimmed) {
        continue;
      }
      if (/^---+$/.test(trimmed)) {
        blocks.push({ type: 'hr', tokens: [] });
      } else if (trimmed.startsWith('### ')) {
        blocks.push({ type: 'h3', tokens: this.tokenizeInline(trimmed.slice(4)) });
      } else if (trimmed.startsWith('## ')) {
        blocks.push({ type: 'h2', tokens: this.tokenizeInline(trimmed.slice(3)) });
      } else if (trimmed.startsWith('# ')) {
        blocks.push({ type: 'h1', tokens: this.tokenizeInline(trimmed.slice(2)) });
      } else if (trimmed.startsWith('> ')) {
        blocks.push({ type: 'quote', tokens: this.tokenizeInline(trimmed.slice(2)) });
      } else if (/^[-*+]\s+/.test(trimmed)) {
        blocks.push({
          type: 'li',
          tokens: this.tokenizeInline(trimmed.replace(/^[-*+]\s+/, '')),
        });
      } else {
        blocks.push({ type: 'p', tokens: this.tokenizeInline(trimmed) });
      }
    }

    return blocks;
  }

  private tokenizeInline(text: string): InlineToken[] {
    const tokens: InlineToken[] = [];
    const regex =
      /\[\[([^\]|]+)(?:\|([^\]]+))?\]\]|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|(https?:\/\/[^\s)]+)/g;

    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = regex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        tokens.push({
          type: 'text',
          text: text.slice(lastIndex, match.index),
        });
      }

      if (match[1]) {
        tokens.push({
          type: 'wikilink',
          target: match[1],
          text: match[2] || match[1],
        });
      } else if (match[3]) {
        tokens.push({ type: 'bold', text: match[3] });
      } else if (match[4]) {
        tokens.push({ type: 'italic', text: match[4] });
      } else if (match[5]) {
        tokens.push({ type: 'code', text: match[5] });
      } else if (match[6]) {
        tokens.push({ type: 'url', text: match[6], target: match[6] });
      }

      lastIndex = regex.lastIndex;
    }

    if (lastIndex < text.length) {
      tokens.push({ type: 'text', text: text.slice(lastIndex) });
    }

    return tokens;
  }
}
