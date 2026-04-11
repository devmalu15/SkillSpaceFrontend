import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-auth',
  standalone: true,
  imports: [CommonModule, FormsModule, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
<div class="min-h-screen flex items-center justify-center px-5 py-12 bg-glow-green-corner">

  <!-- Back link -->
  <a routerLink="/landing" class="fixed top-6 left-6 btn btn-ghost text-sm py-2 px-3 hidden md:inline-flex">
    <mat-icon class="!text-base">arrow_back</mat-icon>
    Back
  </a>

  <div class="w-full max-w-sm animate-scale-in">
    <!-- Logo -->
    <div class="text-center mb-8">
      <a routerLink="/landing" class="inline-block font-display text-2xl font-bold tracking-tight">
        <span class="text-green-gradient">S</span><span style="color:var(--text-primary)">kill</span><span class="text-green-gradient">S</span><span style="color:var(--text-primary)">pace</span>
      </a>
      <p class="mt-3 text-sm" style="color:var(--text-secondary)">
        {{ isLogin() ? 'Welcome back' : 'Create your account' }}
      </p>
    </div>

    <div class="card" style="padding:32px">
      <!-- Tab toggle -->
      <div class="flex p-1 rounded-xl mb-6" style="background:var(--surface-2)">
        <button (click)="isLogin.set(true)"
          class="flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200"
          [style]="isLogin() ? 'background:var(--surface-4);color:var(--text-primary)' : 'background:transparent;color:var(--text-tertiary)'">
          Sign In
        </button>
        <button (click)="isLogin.set(false)"
          class="flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200"
          [style]="!isLogin() ? 'background:var(--surface-4);color:var(--text-primary)' : 'background:transparent;color:var(--text-tertiary)'">
          Register
        </button>
      </div>

      <!-- Form -->
      <div class="space-y-3">
        @if (!isLogin()) {
          <div>
            <label class="label">Full Name</label>
            <input type="text" [(ngModel)]="fullName" class="input-field" placeholder="Your full name">
          </div>
        }
        <div>
          <label class="label">Email</label>
          <input type="email" [(ngModel)]="email" class="input-field" placeholder="you@college.edu">
        </div>
        <div class="relative">
          <label class="label">Password</label>
          <input [type]="showPwd() ? 'text' : 'password'" [(ngModel)]="password"
            class="input-field pr-12" placeholder="Min. 6 characters">
          <button (click)="showPwd.set(!showPwd())" type="button"
            class="absolute right-3 bottom-0 p-0.5 rounded transition-colors"
            style="color:var(--text-tertiary)">
            <mat-icon class="!text-base">{{ showPwd() ? 'visibility_off' : 'visibility' }}</mat-icon>
          </button>
        </div>

        @if (error()) {
          <div class="px-4 py-3 rounded-xl text-sm" style="background:rgba(255,59,48,0.08);color:#ff3b30;border:1px solid rgba(255,59,48,0.15)">
            {{ error() }}
          </div>
        }

        <button (click)="onSubmit()" [disabled]="loading()" class="btn btn-primary w-full py-3 mt-2">
          @if (loading()) { <span class="spinner"></span> }
          {{ isLogin() ? 'Sign In' : 'Create Account' }}
        </button>
      </div>

      <!-- Divider -->
      <div class="flex items-center gap-3 my-5">
        <div class="flex-1 divider"></div>
        <span class="text-xs font-medium" style="color:var(--text-tertiary)">or</span>
        <div class="flex-1 divider"></div>
      </div>

      <!-- Google -->
      <button (click)="googleLogin()" class="btn btn-secondary w-full py-3 text-sm">
        <svg class="w-4 h-4 flex-shrink-0" viewBox="0 0 24 24">
          <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
          <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
          <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
          <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
        </svg>
        Continue with Google
      </button>
    </div>
  </div>
</div>`
})
export class Auth {
  private auth   = inject(AuthService);
  private router = inject(Router);

  isLogin  = signal(true);
  email    = '';
  password = '';
  fullName = '';
  showPwd  = signal(false);
  loading  = signal(false);
  error    = signal('');

  onSubmit() {
    if (!this.email || !this.password) { this.error.set('Email and password are required.'); return; }
    this.loading.set(true); this.error.set('');

    const obs$ = this.isLogin()
      ? this.auth.login({ email: this.email, password: this.password })
      : this.auth.register({ email: this.email, password: this.password, fullName: this.fullName });

    obs$.subscribe({
      next: (res) => {
        // On register, redirect to setup-profile; on login go to dashboard
        if (!this.isLogin()) {
          this.router.navigate(['/setup-profile']);
        } else {
          this.router.navigate(['/dashboard']);
        }
      },
      error: (e) => { this.error.set(e.error?.message ?? 'Something went wrong'); this.loading.set(false); }
    });
  }

  googleLogin() { this.auth.loginWithGoogle(); }
}
