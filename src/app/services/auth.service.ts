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


  // src/app/services/auth.service.ts

login(data: AuthResponse): void {
  sessionStorage.setItem('ss_token', data.token);
  sessionStorage.setItem('ss_email', data.email);
  sessionStorage.setItem('ss_uid', data.userId);
  sessionStorage.setItem('ss_name', data.fullName);
  
  this._user.set(data);
  
  // Immediately fetch profile so isProfileComplete() becomes accurate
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

// Update the fetchProfile method to ensure loading stays true until done
fetchProfile(): void {
  this._loading.set(true); // Ensure it's true when starting
  this.api.get<ProfileResponse>('/api/profile').subscribe({
    next: (p) => { 
      this._profile.set(p); 
      this._loading.set(false); 
    },
    error: () => { 
      this._profile.set(null); 
      this._loading.set(false); 
    }
  });
}

// Update this logic: Only a user with NO college name is "incomplete"
isProfileComplete(): boolean {
  const p = this._profile();
  // If we haven't finished the API call, don't redirect yet
  if (this.loading()) return true; 

  // If the profile has a college name, they already did the "Setup"
  return !!(p && p.collegeName && p.collegeName.length > 0);
}
}
