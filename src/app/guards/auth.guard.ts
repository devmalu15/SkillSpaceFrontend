import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

export const authGuard: CanActivateFn = (route, state) => {
  const auth = inject(AuthService);
  const router = inject(Router);

  if (auth.loading()) {
    // Wait for loading to finish — handled by component-level loading screen
    return true;
  }

  if (!auth.user()) {
    router.navigate(['/auth']);
    return false;
  }

  if (!auth.isProfileComplete() && state.url !== '/setup-profile') {
    router.navigate(['/setup-profile']);
    return false;
  }

  return true;
};
