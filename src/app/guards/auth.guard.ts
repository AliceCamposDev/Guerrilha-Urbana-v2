import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { map, take } from 'rxjs';
import { Auth } from '../services/auth';

export const authGuard: CanActivateFn = (_route, state) => {
  const authService = inject(Auth);
  const router = inject(Router);

  return authService.user$.pipe(
    take(1),
    map((user) => {
      if (user) {
        return true;
      }

      const queryParams =
        state.url && state.url !== '/' && !state.url.startsWith('/login')
          ? { returnUrl: state.url }
          : undefined;

      return router.createUrlTree(['/login'], { queryParams });
    }),
  );
};

export const guestGuard: CanActivateFn = () => {
  const authService = inject(Auth);
  const router = inject(Router);

  return authService.user$.pipe(
    take(1),
    map((user) => (user ? router.createUrlTree(['/ficha']) : true)),
  );
};
