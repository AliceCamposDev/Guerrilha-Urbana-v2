import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable, of, tap } from 'rxjs';
import { environment } from '../../environments/environment';

export interface GraphNode {
  id: string;
  label: string;
  size: number;
}

export interface GraphEdge {
  id: string;
  source: string;
  target: string;
}

export interface GraphStats {
  total_notes: number;
  total_links: number;
}

export interface GraphResponse {
  nodes: GraphNode[];
  edges: GraphEdge[];
  stats: GraphStats;
}

export interface NoteMetadata {
  rel_filepath: string | null;
  abs_filepath: string | null;
  note_exists: boolean;
  n_backlinks: number;
  n_wikilinks: string | number | null;
  n_tags: string | number | null;
  n_embedded_files: string | number | null;
  modified_time: string | null;
}

export interface NoteDetailResponse {
  name: string;
  content: string;
  metadata: NoteMetadata;
}

@Injectable({
  providedIn: 'root',
})
export class KnowledgeGraphService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = environment.knowledgeApiUrl.replace(/\/+$/, '');
  private readonly noteCache = new Map<string, NoteDetailResponse>();

  getGraph(): Observable<GraphResponse> {
    return this.http.get<GraphResponse>(`${this.baseUrl}/api/graph`);
  }

  getNotes(): Observable<NoteMetadata[]> {
    return this.http.get<NoteMetadata[]>(`${this.baseUrl}/api/notes`);
  }

  getNote(noteName: string, forceRefresh = false): Observable<NoteDetailResponse> {
    if (!forceRefresh) {
      const cached = this.noteCache.get(noteName);
      if (cached) {
        return of(cached);
      }
    }

    const encoded = encodeURIComponent(noteName);
    return this.http
      .get<NoteDetailResponse>(`${this.baseUrl}/api/note/${encoded}`)
      .pipe(tap((detail) => this.noteCache.set(noteName, detail)));
  }

  clearCache(): void {
    this.noteCache.clear();
  }
}
