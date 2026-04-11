import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// src/app/guards/auth.guard.ts

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // If the service is still fetching the profile, stay put.
  if (auth.loading()) {
    return true;
  }

  if (!auth.user()) {
    router.navigate(['/auth']);
    return false;
  }

  // Only redirect to setup if loading is DONE and profile is confirmed incomplete.
  if (!auth.isProfileComplete() && state.url !== '/setup-profile') {
    router.navigate(['/setup-profile']);
    return false;
  }

  return true;
};