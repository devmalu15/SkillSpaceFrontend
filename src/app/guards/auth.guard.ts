import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

// src/app/guards/auth.guard.ts

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  // CRITICAL: If still checking the database, let the user stay on the 
  // current route. The component loader will show a spinner.
  if (auth.loading()) {
    return true;
  }

  // If not logged in at all, go to auth
  if (!auth.user()) {
    router.navigate(['/auth']);
    return false;
  }

  // If logged in but profile is empty, and they aren't already on setup
  if (!auth.isProfileComplete() && state.url !== '/setup-profile') {
    router.navigate(['/setup-profile']);
    return false;
  }

  return true;
};