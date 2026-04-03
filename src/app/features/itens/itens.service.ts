import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ItemRequest, ItemResponse, PageResponse } from '../../core/models/api.models';

@Injectable({
  providedIn: 'root'
})
export class ItensService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/itens`;

  constructor(private readonly http: HttpClient) {}

  list(nome = '', page = 0, pageSize = 20): Observable<PageResponse<ItemResponse>> {
    let params = new HttpParams().set('page', page).set('pageSize', pageSize);
    if (nome.trim()) {
      params = params.set('nome', nome.trim());
    }
    return this.http.get<PageResponse<ItemResponse>>(this.apiUrl, { params });
  }

  create(payload: ItemRequest): Observable<ItemResponse> {
    return this.http.post<ItemResponse>(this.apiUrl, payload);
  }

  update(id: string, payload: ItemRequest): Observable<ItemResponse> {
    return this.http.put<ItemResponse>(`${this.apiUrl}/${id}`, payload);
  }

  delete(id: string): Observable<void> {
    return this.http.delete<void>(`${this.apiUrl}/${id}`);
  }
}
