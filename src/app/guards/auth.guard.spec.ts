import { TestBed } from '@angular/core/testing';
import {
  ActivatedRouteSnapshot,
  Router,
  RouterModule,
  RouterStateSnapshot,
  UrlTree,
} from '@angular/router';
import { User } from '@angular/fire/auth';
import { BehaviorSubject, firstValueFrom, Observable } from 'rxjs';
import { Auth } from '../services/auth';
import { authGuard, guestGuard } from './auth.guard';

describe('authGuard & guestGuard', () => {
  let userSubject: BehaviorSubject<User | null>;
  let router: Router;

  beforeEach(() => {
    userSubject = new BehaviorSubject<User | null>(null);

    TestBed.configureTestingModule({
      imports: [RouterModule.forRoot([])],
      providers: [
        {
          provide: Auth,
          useValue: { user$: userSubject.asObservable() },
        },
      ],
    });

    router = TestBed.inject(Router);
  });

  it('redirects unauthenticated users to /login with returnUrl', async () => {
    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        authGuard(
          {} as ActivatedRouteSnapshot,
          { url: '/livro' } as RouterStateSnapshot,
        ) as Observable<boolean | UrlTree>,
      ),
    );

    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe(
      '/login?returnUrl=%2Flivro',
    );
  });

  it('allows authenticated users through authGuard', async () => {
    userSubject.next({ uid: '123', email: 'user@test.com' } as User);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        authGuard(
          {} as ActivatedRouteSnapshot,
          { url: '/ficha' } as RouterStateSnapshot,
        ) as Observable<boolean | UrlTree>,
      ),
    );

    expect(result).toBe(true);
  });

  it('allows unauthenticated users through guestGuard', async () => {
    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        guestGuard(
          {} as ActivatedRouteSnapshot,
          { url: '/login' } as RouterStateSnapshot,
        ) as Observable<boolean | UrlTree>,
      ),
    );

    expect(result).toBe(true);
  });

  it('redirects authenticated users away from /login to /ficha', async () => {
    userSubject.next({ uid: '123', email: 'user@test.com' } as User);

    const result = await TestBed.runInInjectionContext(() =>
      firstValueFrom(
        guestGuard(
          {} as ActivatedRouteSnapshot,
          { url: '/login' } as RouterStateSnapshot,
        ) as Observable<boolean | UrlTree>,
      ),
    );

    expect(result instanceof UrlTree).toBe(true);
    expect(router.serializeUrl(result as UrlTree)).toBe('/ficha');
  });
});
