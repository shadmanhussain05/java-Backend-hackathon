import { Injectable, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { tap } from 'rxjs';

/** The token is kept in memory only (not localStorage), so injected scripts cannot read it from storage. */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  readonly token = signal<string | null>(null);
  readonly isLoggedIn = computed(() => this.token() !== null);

  login(username: string, password: string) {
    return this.http.post<{ token: string }>('/api/auth/login', { username, password })
      .pipe(tap(r => this.token.set(r.token)));
  }
  logout() { this.token.set(null); }
}
