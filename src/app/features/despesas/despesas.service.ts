import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { DespesaRequest, DespesaResponse, PageResponse } from '../../core/models/api.models';

export interface DespesaFilters {
  categoriaId?: string;
  valorMin?: number | null;
  valorMax?: number | null;
  page?: number;
  pageSize?: number;
}

@Injectable({
  providedIn: 'root'
})
export class DespesasService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/despesas`;

  constructor(private readonly http: HttpClient) {}

  list(filters: DespesaFilters): Observable<PageResponse<DespesaResponse>> {
    let params = new HttpParams()
      .set('page', filters.page ?? 0)
      .set('pageSize', filters.pageSize ?? 20);

    if (filters.categoriaId) {
      params = params.set('categoriaId', filters.categoriaId);
    }
    if (filters.valorMin != null) {
      params = params.set('valorMin', filters.valorMin);
    }
    if (filters.valorMax != null) {
      params = params.set('valorMax', filters.valorMax);
    }

    return this.http.get<PageResponse<DespesaResponse>>(this.apiUrl, { params });
  }

  create(payload: DespesaRequest): Observable<DespesaResponse> {
    return this.http.post<DespesaResponse>(this.apiUrl, payload);
  }

  update(id: string, payload: DespesaRequest): Observable<DespesaResponse> {
    return this.http.put<DespesaResponse>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
