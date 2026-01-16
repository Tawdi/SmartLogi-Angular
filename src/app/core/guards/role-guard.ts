import { CanActivateFn, Router } from '@angular/router';
import { inject } from '@angular/core';
import { Auth } from '../auth/auth';

export const roleGuard: CanActivateFn = (route, state) => {
  const authService = inject(Auth);
  const router = inject(Router);

  const userRole = authService.getRole()?.toLowerCase() ?? 'guest';

  const requiredRoles =
    (route.data?.['roles'] as string[] | undefined)
      ?.map(role => role.toLowerCase());

  if (!requiredRoles || requiredRoles.includes(userRole)) {
    return true;
  }

  return router.createUrlTree(['/unauthorized']);
};
