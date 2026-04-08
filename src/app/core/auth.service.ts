import { Injectable, inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { BehaviorSubject, Observable, tap } from 'rxjs';
import { AuthResponse, LoginRequest, RegisterRequest } from '../models/models';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly TOKEN_KEY = 'ss_token';
  private readonly EMAIL_KEY = 'ss_email';
  private readonly UID_KEY   = 'ss_uid';
  private readonly NAME_KEY  = 'ss_name';

  // ─────────────────────────────────────────────────────────────
  // TODO: Replace with your actual MonsterASP.NET backend URL
  // Example: 'https://myskillspace.runasp.net'
  // ─────────────────────────────────────────────────────────────
  readonly API = 'https://skill-space.runasp.net';

  private http       = inject(HttpClient);
  private isBrowser  = isPlatformBrowser(inject(PLATFORM_ID));
  private loggedIn$  = new BehaviorSubject<boolean>(this.hasToken());

  get isLoggedIn$() { return this.loggedIn$.asObservable(); }
  get isLoggedIn()  { return this.hasToken(); }

  get token()    { return this.isBrowser ? sessionStorage.getItem(this.TOKEN_KEY) : null; }
  get email()    { return this.isBrowser ? sessionStorage.getItem(this.EMAIL_KEY) : null; }
  get userId()   { return this.isBrowser ? sessionStorage.getItem(this.UID_KEY)   : null; }
  get fullName() { return this.isBrowser ? sessionStorage.getItem(this.NAME_KEY)  : null; }

  register(data: RegisterRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API}/api/auth/register`, data).pipe(
      tap(res => this.saveSession(res))
    );
  }

  login(data: LoginRequest): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.API}/api/auth/login`, data).pipe(
      tap(res => this.saveSession(res))
    );
  }

  loginWithGoogle() {
    if (this.isBrowser) window.location.href = `${this.API}/api/auth/google-login`;
  }

  loginWithToken(token: string) {
    if (!this.isBrowser) return;
    sessionStorage.setItem(this.TOKEN_KEY, token);
    try {
      const p        = JSON.parse(atob(token.split('.')[1]));
      const email    = p['email'] || p['http://schemas.xmlsoap.org/ws/2005/05/identity/claims/emailaddress'];
      const userId   = p['sub'];
      const fullName = p['fullName'] || email;
      if (email)    sessionStorage.setItem(this.EMAIL_KEY, email);
      if (userId)   sessionStorage.setItem(this.UID_KEY,   userId);
      if (fullName) sessionStorage.setItem(this.NAME_KEY,  fullName);
    } catch { /* ignore parse errors */ }
    this.loggedIn$.next(true);
  }

  logout() {
    if (this.isBrowser) {
      [this.TOKEN_KEY, this.EMAIL_KEY, this.UID_KEY, this.NAME_KEY]
        .forEach(k => sessionStorage.removeItem(k));
    }
    this.loggedIn$.next(false);
  }

  private saveSession(res: AuthResponse) {
    if (!this.isBrowser) return;
    sessionStorage.setItem(this.TOKEN_KEY, res.token);
    sessionStorage.setItem(this.EMAIL_KEY, res.email);
    sessionStorage.setItem(this.UID_KEY,   res.userId);
    sessionStorage.setItem(this.NAME_KEY,  res.fullName);
    this.loggedIn$.next(true);
  }

  private hasToken() {
    if (!this.isBrowser) return false;
    return !!sessionStorage.getItem(this.TOKEN_KEY);
  }
}
