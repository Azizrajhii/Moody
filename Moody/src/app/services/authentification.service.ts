import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AuthentificationService {
  private apiUrl = environment.apiUrl;
  private isBrowser: boolean;

  /** Stores the full user object returned by Laravel */
  private currentUser: any = null;

  loggedIn = new BehaviorSubject<boolean>(false);

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);

    if (this.isBrowser) {
      const token = localStorage.getItem('token');
      const user  = localStorage.getItem('user');

      if (token) {
        this.loggedIn.next(true);
      }
      if (user) {
        try {
          this.currentUser = JSON.parse(user);
        } catch {}
      }
    }
  }

  // ─── Auth ──────────────────────────────────────────────────────────────────

  login(credentials: { username: string; pwd: string }): Observable<any> {
    const login = credentials.username?.trim() ?? '';
    const password = credentials.pwd?.trim() ?? '';

    const payload = {
      email: login,
      username: login,
      password,
    };

    return this.http.post<any>(`${this.apiUrl}/login`, payload).pipe(
      tap(response => {
        if (response.token && this.isBrowser) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
          this.currentUser = response.user;
          this.loggedIn.next(true);
        }
      })
    );
  }

  register(data: { name: string; email: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/register`, data).pipe(
      tap(response => {
        if (response.token && this.isBrowser) {
          localStorage.setItem('token', response.token);
          localStorage.setItem('user', JSON.stringify(response.user));
          this.currentUser = response.user;
          this.loggedIn.next(true);
        }
      })
    );
  }

  logout(): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/logout`, {}).pipe(
      tap(() => this.clearSession())
    );
  }

  clearSession(): void {
    if (this.isBrowser) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.currentUser = null;
    this.loggedIn.next(false);
  }

  // ─── Accessors ─────────────────────────────────────────────────────────────

  isLoggedIn(): Observable<boolean> {
    return this.loggedIn.asObservable();
  }

  getUser(): any {
    return this.currentUser;
  }

  getUsername(): string | undefined {
    return this.currentUser?.name ?? undefined;
  }

  /** Alias used by legacy components */
  get username(): string | undefined {
    return this.getUsername();
  }

  getUserEmail(): string | null {
    return this.currentUser?.email ?? null;
  }

  isAdmin(): boolean {
    return !!this.currentUser?.is_admin;
  }

  getToken(): string | null {
    if (!this.isBrowser) return null;
    return localStorage.getItem('token');
  }

  /** Refresh user data from the API */
  refreshUser(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/user`).pipe(
      tap(response => {
        if (response.user && this.isBrowser) {
          this.currentUser = response.user;
          localStorage.setItem('user', JSON.stringify(response.user));
        }
      })
    );
  }
}
