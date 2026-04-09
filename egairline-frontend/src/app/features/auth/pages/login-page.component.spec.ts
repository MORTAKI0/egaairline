import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { vi } from 'vitest';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { LoginPageComponent } from './login-page.component';

describe('LoginPageComponent', () => {
  const createAuthStateStub = (overrides: Record<string, unknown> = {}) => ({
    initialize: vi.fn().mockResolvedValue(undefined),
    createAuthenticatedSession: vi.fn().mockResolvedValue(undefined),
    resolvePostLoginUrl: vi.fn().mockReturnValue('/app/bookings'),
    isAuthenticated: vi.fn().mockReturnValue(false),
    ...overrides
  });

  const createActivatedRouteStub = (returnUrl: string | null = null) => ({
    snapshot: {
      queryParamMap: convertToParamMap(returnUrl ? { returnUrl } : {})
    }
  });

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('submits credentials through auth state and navigates using the resolved redirect', async () => {
    const authState = createAuthStateStub();
    const navigateByUrl = vi.fn().mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        { provide: AuthStateService, useValue: authState },
        { provide: Router, useValue: { navigateByUrl } },
        { provide: ActivatedRoute, useValue: createActivatedRouteStub('/app/admin/flights') }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(LoginPageComponent);
    const component = fixture.componentInstance;
    component.loginForm.setValue({
      email: 'client@ega.test',
      password: 'password123',
      rememberMe: false
    });

    component.submit();
    await Promise.resolve();
    await Promise.resolve();

    expect(authState.createAuthenticatedSession).toHaveBeenCalledWith({
      email: 'client@ega.test',
      password: 'password123'
    });
    expect(authState.resolvePostLoginUrl).toHaveBeenCalledWith('/app/admin/flights');
    expect(navigateByUrl).toHaveBeenCalledWith('/app/bookings');
  });

  it('shows backend-backed invalid credential errors', async () => {
    const authState = createAuthStateStub({
      createAuthenticatedSession: vi.fn().mockRejectedValue(
        new HttpErrorResponse({
          status: 401,
          error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' }
        })
      )
    });

    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        { provide: AuthStateService, useValue: authState },
        {
          provide: Router,
          useValue: { navigateByUrl: vi.fn().mockResolvedValue(true) }
        },
        {
          provide: ActivatedRoute,
          useValue: createActivatedRouteStub()
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(LoginPageComponent);
    const component = fixture.componentInstance;
    component.loginForm.setValue({
      email: 'client@ega.test',
      password: 'password123',
      rememberMe: false
    });

    component.submit();
    await Promise.resolve();
    await Promise.resolve();

    expect(component.submitError()).toBe('Invalid email or password.');
    expect(component.isSubmitting()).toBe(false);
  });

  it('redirects authenticated users away from /login on init', async () => {
    const authState = createAuthStateStub({
      isAuthenticated: vi.fn().mockReturnValue(true),
      resolvePostLoginUrl: vi.fn().mockReturnValue('/app/admin/flights')
    });
    const navigateByUrl = vi.fn().mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        { provide: AuthStateService, useValue: authState },
        {
          provide: Router,
          useValue: { navigateByUrl }
        },
        {
          provide: ActivatedRoute,
          useValue: createActivatedRouteStub('/app/bookings')
        }
      ]
    }).compileComponents();

    TestBed.createComponent(LoginPageComponent);
    await Promise.resolve();
    await Promise.resolve();

    expect(authState.initialize).toHaveBeenCalled();
    expect(authState.resolvePostLoginUrl).toHaveBeenCalledWith('/app/bookings');
    expect(navigateByUrl).toHaveBeenCalledWith('/app/admin/flights');
  });

  it('shows a transient success banner when registration redirects with the registered flag', async () => {
    const authState = createAuthStateStub();
    const navigate = vi.fn().mockResolvedValue(true);
    const activatedRoute = {
      snapshot: {
        queryParamMap: convertToParamMap({ registered: '1' })
      }
    };

    await TestBed.configureTestingModule({
      imports: [LoginPageComponent],
      providers: [
        { provide: AuthStateService, useValue: authState },
        {
          provide: Router,
          useValue: { navigate, navigateByUrl: vi.fn().mockResolvedValue(true) }
        },
        {
          provide: ActivatedRoute,
          useValue: activatedRoute
        }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(LoginPageComponent);
    const component = fixture.componentInstance;
    await Promise.resolve();
    await Promise.resolve();

    expect(component.successMessage()).toBe('Account created. Please sign in.');
    expect(navigate).toHaveBeenCalledWith([], {
      relativeTo: activatedRoute,
      queryParams: { registered: null },
      queryParamsHandling: 'merge',
      replaceUrl: true
    });
  });
});
