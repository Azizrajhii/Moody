import { HttpClient } from '@angular/common/http';
import { Inject, Injectable, PLATFORM_ID } from '@angular/core';
import { Observable, of } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class FUPService {
  private apiUrl = environment.apiUrl;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  /**
   * Send a reset code to the given email.
   * POST /api/forgot-password
   */
  sendCode(email: string): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/forgot-password`, { email }).pipe(
      catchError(err => {
        console.error('Send code error', err);
        return of({ result: 'failure' });
      })
    );
  }

  /**
   * Verify a reset code.
   * POST /api/code  body: { email, code }
   */
  code(user: { code: string; email: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/code`, user).pipe(
      catchError(err => {
        console.error('Verify code error', err);
        return of({ result: 'failure' });
      })
    );
  }

  /**
   * Reset the password.
   * POST /api/reset-password  body: { email, code, password }
   */
  resetPassword(data: { email: string; code: string; password: string }): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/reset-password`, data).pipe(
      catchError(err => {
        console.error('Reset password error', err);
        return of({ result: 'failure' });
      })
    );
  }

  /** Keep compatibility — stored reset token no longer needed */
  check_code(): Observable<any> {
    return of(localStorage.getItem('reset_email'));
  }

  rpwd(): void {
    localStorage.removeItem('reset_email');
  }

  username_ch(username: string): Observable<any> {
    return of(null);
  }
}
