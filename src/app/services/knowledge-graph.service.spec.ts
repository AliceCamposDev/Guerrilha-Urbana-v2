import { provideHttpClient } from '@angular/common/http';
import {
  HttpTestingController,
  provideHttpClientTesting,
} from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { environment } from '../../environments/environment';
import { KnowledgeGraphService } from './knowledge-graph.service';

describe('KnowledgeGraphService', () => {
  let service: KnowledgeGraphService;
  let httpMock: HttpTestingController;
  const baseUrl = environment.knowledgeApiUrl.replace(/\/+$/, '');

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    service = TestBed.inject(KnowledgeGraphService);
    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  it('fetches graph data from /api/graph', async () => {
    const promise = firstValueFrom(service.getGraph());

    const req = httpMock.expectOne(`${baseUrl}/api/graph`);
    expect(req.request.method).toBe('GET');
    req.flush({
      nodes: [{ id: 'ALN', label: 'ALN', size: 5 }],
      edges: [],
      stats: { total_notes: 1, total_links: 0 },
    });

    const data = await promise;
    expect(data.nodes[0].id).toBe('ALN');
    expect(data.stats.total_notes).toBe(1);
  });

  it('fetches and caches note content with URL-encoded note name', async () => {
    const firstPromise = firstValueFrom(service.getNote('Manual do Guerrilheiro'));

    const req = httpMock.expectOne(
      `${baseUrl}/api/note/Manual%20do%20Guerrilheiro`,
    );
    req.flush({
      name: 'Manual do Guerrilheiro',
      content: 'Veja [[ALN]].',
      metadata: {
        rel_filepath: 'Manual do Guerrilheiro.md',
        abs_filepath: 'book/Manual do Guerrilheiro.md',
        note_exists: true,
        n_backlinks: 1,
        n_wikilinks: 1,
        n_tags: 0,
        n_embedded_files: 0,
        modified_time: null,
      },
    });

    const first = await firstPromise;
    expect(first.content).toBe('Veja [[ALN]].');

    // Second call uses cache (no new HTTP request)
    const second = await firstValueFrom(service.getNote('Manual do Guerrilheiro'));
    expect(second.content).toBe('Veja [[ALN]].');
  });
});
