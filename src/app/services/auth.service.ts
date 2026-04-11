import { Injectable, signal, computed } from '@angular/core';
import { Router } from '@angular/router';
import { AuthResponse, ProfileResponse } from '../models';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private _user = signal<AuthResponse | null>(null);
  private _profile = signal<ProfileResponse | null>(null);
  private _loading = signal(true);

  readonly user = this._user.asReadonly();
  readonly profile = this._profile.asReadonly();
  readonly loading = this._loading.asReadonly();

  constructor(private api: ApiService, private router: Router) {
    this.initFromSession();
  }

  private initFromSession(): void {
    const token = sessionStorage.getItem('ss_token');
    const email = sessionStorage.getItem('ss_email');
    const userId = sessionStorage.getItem('ss_uid');
    const fullName = sessionStorage.getItem('ss_name');
    if (token && email && userId && fullName) {
      this._user.set({ token, email, userId, fullName, expiry: '' });
      this.fetchProfile();
    } else {
      this._loading.set(false);
    }
  }

  fetchProfile(): void {
    this.api.get<ProfileResponse>('/api/profile').subscribe({
      next: (p) => { this._profile.set(p); this._loading.set(false); },
      error: () => { this._profile.set(null); this._loading.set(false); }
    });
  }

  login(data: AuthResponse): void {
    sessionStorage.setItem('ss_token', data.token);
    sessionStorage.setItem('ss_email', data.email);
    sessionStorage.setItem('ss_uid', data.userId);
    sessionStorage.setItem('ss_name', data.fullName);
    this._user.set(data);
    this.fetchProfile();
  }

  logout(): void {
    sessionStorage.removeItem('ss_token');
    sessionStorage.removeItem('ss_email');
    sessionStorage.removeItem('ss_uid');
    sessionStorage.removeItem('ss_name');
    this._user.set(null);
    this._profile.set(null);
    this.router.navigate(['/']);
  }

  refreshProfile(): Promise<void> {
    return new Promise((resolve) => {
      this.api.get<ProfileResponse>('/api/profile').subscribe({
        next: (p) => { this._profile.set(p); resolve(); },
        error: () => resolve()
      });
    });
  }

  // src/app/services/auth.service.ts

isProfileComplete(): boolean {
  const p = this._profile();
  
  // If we are currently fetching data, don't trigger a redirect yet
  if (this._loading()) {
    return true; 
  }

  // A user is "Complete" if they have a college name assigned.
  // New registrations (empty profiles) will have this as null/empty,
  // while returning users will have their data.
  return !!(p && p.collegeName && p.collegeName.trim() !== '');
}
}
