import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { CategoriaRequest, CategoriaResponse, PageResponse } from '../../core/models/api.models';

@Injectable({
  providedIn: 'root'
})
export class CategoriasService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/categorias`;

  constructor(private readonly http: HttpClient) {}

  list(nome = '', page = 0, pageSize = 20): Observable<PageResponse<CategoriaResponse>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (nome.trim()) {
      params = params.set('nome', nome.trim());
    }
    return this.http.get<PageResponse<CategoriaResponse>>(this.apiUrl, { params });
  }

  create(payload: CategoriaRequest): Observable<CategoriaResponse> {
    return this.http.post<CategoriaResponse>(this.apiUrl, payload);
  }

  update(id: string, payload: CategoriaRequest): Observable<CategoriaResponse> {
    return this.http.put<CategoriaResponse>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
