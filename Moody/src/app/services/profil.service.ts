import { HttpClient } from '@angular/common/http';
import { Injectable, Inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Observable, of } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { environment } from '../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class PROFILService {
  private apiUrl = environment.apiUrl;
  private isBrowser: boolean;

  constructor(
    private http: HttpClient,
    @Inject(PLATFORM_ID) private platformId: Object
  ) {
    this.isBrowser = isPlatformBrowser(this.platformId);
  }

  /**
   * Get the authenticated user's profile with songs.
   * POST /api/profile
   */
  profiledata(): Observable<any> {
    if (!this.isBrowser) return of(null);

    return this.http.post<any>(`${this.apiUrl}/profile`, {}).pipe(
      catchError(err => {
        console.error('Profile error', err);
        return of(null);
      })
    );
  }

  /**
   * Get followers count for the authenticated user.
   * POST /api/profile/followers
   */
  follow(): Observable<any> {
    if (!this.isBrowser) return of(null);

    return this.http.post<any>(`${this.apiUrl}/profile/followers`, {}).pipe(
      catchError(err => {
        console.error('Followers error', err);
        return of(null);
      })
    );
  }

  /**
   * Update user profile (name / nickname / profile image).
   * POST /api/profile/update
   */
  updateProfile(formData: FormData): Observable<any> {
    return this.http.post<any>(`${this.apiUrl}/profile/update`, formData).pipe(
      catchError(err => {
        console.error('Update profile error', err);
        return of(null);
      })
    );
  }
}
