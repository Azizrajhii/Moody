# Angular service examples for Laravel API

Exemples minimalistes pour intégrer l'API Laravel depuis l'app Angular (HTTP + Bearer token).

## AuthService (Angular)

```typescript
import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  base = 'http://localhost:8000/api';
  constructor(private http: HttpClient) {}

  register(data:any): Observable<any> { return this.http.post(`${this.base}/register`, data); }
  login(data:any): Observable<any> { return this.http.post(`${this.base}/login`, data); }
  logout(token:string): Observable<any> { return this.http.post(`${this.base}/logout`, {}, { headers: { Authorization: `Bearer ${token}` } }); }
  me(token:string) { return this.http.get(`${this.base}/user`, { headers: { Authorization: `Bearer ${token}` } }); }
}
```

## SongService (upload & list)

```typescript
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({ providedIn: 'root' })
export class SongService {
  base = 'http://localhost:8000/api';
  constructor(private http: HttpClient) {}

  list(token:string) {
    return this.http.get(`${this.base}/songs`, { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) });
  }

  upload(form:FormData, token:string) {
    const headers = new HttpHeaders({ Authorization: `Bearer ${token}` });
    return this.http.post(`${this.base}/songs`, form, { headers });
  }

  toggleLike(songId:number, token:string) {
    return this.http.post(`${this.base}/songs/${songId}/like`, {}, { headers: new HttpHeaders({ Authorization: `Bearer ${token}` }) });
  }
}
```

Notes:
- Remplacez `base` par l'URL de production si besoin.
- Gérer le stockage du token côté client (localStorage / state service) et intercepteur HTTP pour ajouter le header Authorization globalement.
