import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';

export const authGuard: CanActivateFn = async (_route, state) => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  await authState.initialize();

  if (authState.isAuthenticated()) {
    return true;
  }

  return router.createUrlTree(['/login'], {
    queryParams: { returnUrl: state.url }
  });
};
