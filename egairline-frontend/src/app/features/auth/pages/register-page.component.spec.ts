import { HttpErrorResponse } from '@angular/common/http';
import { TestBed } from '@angular/core/testing';
import { ActivatedRoute, Router, convertToParamMap } from '@angular/router';
import { of, throwError } from 'rxjs';
import { vi } from 'vitest';

import { AuthStateService } from '../../../core/auth/auth-state.service';
import { AuthApiService } from '../data-access/auth-api.service';
import { RegisterPageComponent } from './register-page.component';

describe('RegisterPageComponent', () => {
  const createAuthStateStub = (overrides: Record<string, unknown> = {}) => ({
    initialize: vi.fn().mockResolvedValue(undefined),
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

  it('submits only email and password then redirects to login with the registration flag', async () => {
    const authApi = {
      register: vi.fn().mockReturnValue(
        of({
          user: { id: 5, email: 'client@ega.test', role: 'CLIENT' }
        })
      )
    };
    const navigate = vi.fn().mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent],
      providers: [
        { provide: AuthApiService, useValue: authApi },
        { provide: AuthStateService, useValue: createAuthStateStub() },
        { provide: Router, useValue: { navigate, navigateByUrl: vi.fn().mockResolvedValue(true) } },
        { provide: ActivatedRoute, useValue: createActivatedRouteStub() }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(RegisterPageComponent);
    const component = fixture.componentInstance;
    component.registerForm.setValue({
      email: 'client@ega.test',
      password: 'Password123!',
      confirmPassword: 'Password123!'
    });

    component.submit();

    expect(authApi.register).toHaveBeenCalledWith({
      email: 'client@ega.test',
      password: 'Password123!'
    });
    expect(navigate).toHaveBeenCalledWith(['/login'], {
      queryParams: { registered: 1 }
    });
  });

  it('prevents submission while the form is invalid', async () => {
    const authApi = {
      register: vi.fn()
    };

    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent],
      providers: [
        { provide: AuthApiService, useValue: authApi },
        { provide: AuthStateService, useValue: createAuthStateStub() },
        {
          provide: Router,
          useValue: { navigate: vi.fn().mockResolvedValue(true), navigateByUrl: vi.fn().mockResolvedValue(true) }
        },
        { provide: ActivatedRoute, useValue: createActivatedRouteStub() }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(RegisterPageComponent);
    const component = fixture.componentInstance;
    component.registerForm.setValue({
      email: 'client@ega.test',
      password: 'Password123!',
      confirmPassword: 'Mismatch123!'
    });

    component.submit();

    expect(authApi.register).not.toHaveBeenCalled();
  });

  it('shows backend conflict errors when the email is already in use', async () => {
    const authApi = {
      register: vi.fn().mockReturnValue(
        throwError(
          () =>
            new HttpErrorResponse({
              status: 409,
              error: { code: 'EMAIL_ALREADY_IN_USE', message: 'Email is already in use' }
            })
        )
      )
    };

    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent],
      providers: [
        { provide: AuthApiService, useValue: authApi },
        { provide: AuthStateService, useValue: createAuthStateStub() },
        {
          provide: Router,
          useValue: { navigate: vi.fn().mockResolvedValue(true), navigateByUrl: vi.fn().mockResolvedValue(true) }
        },
        { provide: ActivatedRoute, useValue: createActivatedRouteStub() }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(RegisterPageComponent);
    const component = fixture.componentInstance;
    component.registerForm.setValue({
      email: 'client@ega.test',
      password: 'Password123!',
      confirmPassword: 'Password123!'
    });

    component.submit();

    expect(component.submitError()).toBe('Email is already in use');
    expect(component.isSubmitting()).toBe(false);
  });

  it('falls back to a safe generic message when the error payload shape is unexpected', async () => {
    const authApi = {
      register: vi.fn().mockReturnValue(
        throwError(
          () =>
            new HttpErrorResponse({
              status: 400,
              error: 'bad request'
            })
        )
      )
    };

    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent],
      providers: [
        { provide: AuthApiService, useValue: authApi },
        { provide: AuthStateService, useValue: createAuthStateStub() },
        {
          provide: Router,
          useValue: { navigate: vi.fn().mockResolvedValue(true), navigateByUrl: vi.fn().mockResolvedValue(true) }
        },
        { provide: ActivatedRoute, useValue: createActivatedRouteStub() }
      ]
    }).compileComponents();

    const fixture = TestBed.createComponent(RegisterPageComponent);
    const component = fixture.componentInstance;
    component.registerForm.setValue({
      email: 'client@ega.test',
      password: 'Password123!',
      confirmPassword: 'Password123!'
    });

    component.submit();

    expect(component.submitError()).toBe('Please review the form and try again.');
  });

  it('redirects authenticated users away from /register using the login redirect logic', async () => {
    const authState = createAuthStateStub({
      isAuthenticated: vi.fn().mockReturnValue(true),
      resolvePostLoginUrl: vi.fn().mockReturnValue('/app/admin/flights')
    });
    const navigateByUrl = vi.fn().mockResolvedValue(true);

    await TestBed.configureTestingModule({
      imports: [RegisterPageComponent],
      providers: [
        { provide: AuthApiService, useValue: { register: vi.fn() } },
        { provide: AuthStateService, useValue: authState },
        {
          provide: Router,
          useValue: { navigate: vi.fn().mockResolvedValue(true), navigateByUrl }
        },
        { provide: ActivatedRoute, useValue: createActivatedRouteStub('/app/bookings') }
      ]
    }).compileComponents();

    TestBed.createComponent(RegisterPageComponent);
    await Promise.resolve();
    await Promise.resolve();

    expect(authState.initialize).toHaveBeenCalled();
    expect(authState.resolvePostLoginUrl).toHaveBeenCalledWith('/app/bookings');
    expect(navigateByUrl).toHaveBeenCalledWith('/app/admin/flights');
  });
});
