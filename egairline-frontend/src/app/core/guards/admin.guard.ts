import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';

export const adminGuard: CanActivateFn = async () => {
  const authState = inject(AuthStateService);
  const router = inject(Router);

  await authState.initialize();

  if (authState.isAdmin()) {
    return true;
  }

  return router.createUrlTree(['/app']);
};
