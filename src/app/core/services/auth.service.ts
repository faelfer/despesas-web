import { Injectable, computed, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { environment } from '../../../environments/environment';
import { LoginRequest, LoginResponse } from '../models/api.models';
import { TokenStorageService } from './token-storage.service';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private readonly apiUrl = `${environment.apiBaseUrl}/api/auth`;
  private readonly isAuthenticatedSignal = signal<boolean>(false);
  readonly isAuthenticated = computed(() => this.isAuthenticatedSignal());

  constructor(
    private readonly http: HttpClient,
    private readonly tokenStorage: TokenStorageService
  ) {
    this.isAuthenticatedSignal.set(Boolean(this.tokenStorage.getAccessToken()));
  }

  login(payload: LoginRequest): Observable<LoginResponse> {
    return this.http.post<LoginResponse>(`${this.apiUrl}/login`, payload).pipe(
      tap((response) => {
        this.tokenStorage.setAccessToken(response.access_token);
        this.isAuthenticatedSignal.set(true);
      })
    );
  }

  logout(): void {
    this.tokenStorage.clearSession();
    this.isAuthenticatedSignal.set(false);
  }

  getToken(): string | null {
    return this.tokenStorage.getAccessToken();
  }
}
