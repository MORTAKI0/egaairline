import { signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { Router, UrlTree, provideRouter } from '@angular/router';

import { AuthStateService } from '../auth/auth-state.service';
import { adminGuard } from './admin.guard';

describe('adminGuard', () => {
  it('allows admin users through', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthStateService,
          useValue: {
            initialize: () => Promise.resolve(),
            isAdmin: signal(true)
          }
        }
      ]
    });

    const result = await TestBed.runInInjectionContext(() => adminGuard({} as never, {} as never));

    expect(result).toBe(true);
  });

  it('redirects non-admin users to /app', async () => {
    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        {
          provide: AuthStateService,
          useValue: {
            initialize: () => Promise.resolve(),
            isAdmin: signal(false)
          }
        }
      ]
    });

    const result = (await TestBed.runInInjectionContext(() =>
      adminGuard({} as never, {} as never)
    )) as UrlTree;
    const router = TestBed.inject(Router);

    expect(router.serializeUrl(result)).toBe('/app');
  });
});
