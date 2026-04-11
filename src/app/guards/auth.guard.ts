import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// src/app/guards/auth.guard.ts

// src/app/guards/auth.guard.ts

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // CRITICAL: If the service is still "loading" the profile, 
  // do not redirect anywhere.
  if (auth.loading()) {
    return true;
  }

  if (!auth.user()) {
    router.navigate(['/auth']);
    return false;
  }

  // Only check completeness once loading is false
  if (!auth.isProfileComplete() && state.url !== '/setup-profile') {
    router.navigate(['/setup-profile']);
    return false;
  }

  return true;
};