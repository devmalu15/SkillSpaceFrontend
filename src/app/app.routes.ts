import { Routes } from '@angular/router';
import { authGuard } from './core/auth.guard';

export const routes: Routes = [
  { path: '', redirectTo: 'landing', pathMatch: 'full' },
  { path: 'landing', loadComponent: () => import('./landing/landing').then(m => m.Landing) },
  { path: 'auth', loadComponent: () => import('./auth/auth').then(m => m.Auth) },
  { path: 'login-success', loadComponent: () => import('./auth/login-success').then(m => m.LoginSuccess) },
  { path: 'setup-profile', canActivate: [authGuard], loadComponent: () => import('./setup-profile/setup-profile').then(m => m.SetupProfile) },
  { path: 'dashboard', canActivate: [authGuard], loadComponent: () => import('./dashboard/dashboard').then(m => m.Dashboard) },
  { path: 'profile', canActivate: [authGuard], loadComponent: () => import('./profile/profile').then(m => m.Profile) },
  { path: 'cards/new', canActivate: [authGuard], loadComponent: () => import('./cards/create-card').then(m => m.CreateCard) },
  { path: 'cards/:id', loadComponent: () => import('./cards/card-detail').then(m => m.CardDetail) },
  { path: 'pings', canActivate: [authGuard], loadComponent: () => import('./pings/pings').then(m => m.Pings) },
  { path: '**', redirectTo: 'landing' }
];
