import { Routes } from '@angular/router';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./components/landing/landing.component').then(m => m.LandingComponent)
  },
  {
    path: 'auth',
    loadComponent: () => import('./components/auth/auth.component').then(m => m.AuthComponent)
  },
  {
    path: 'dashboard',
    canActivate: [authGuard],
    loadComponent: () => import('./components/dashboard/dashboard.component').then(m => m.DashboardComponent)
  },
  {
    path: 'setup-profile',
    canActivate: [authGuard],
    loadComponent: () => import('./components/profile-setup/profile-setup.component').then(m => m.ProfileSetupComponent)
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./components/profile/profile.component').then(m => m.ProfileComponent)
  },
  {
    path: 'cards/new',
    canActivate: [authGuard],
    loadComponent: () => import('./components/create-card/create-card.component').then(m => m.CreateCardComponent)
  },
  {
    path: 'cards/:id',
    canActivate: [authGuard],
    loadComponent: () => import('./components/card-detail/card-detail.component').then(m => m.CardDetailComponent)
  },
  {
    path: 'pings',
    canActivate: [authGuard],
    loadComponent: () => import('./components/pings/pings.component').then(m => m.PingsComponent)
  },
  { path: '**', redirectTo: '' }
];
