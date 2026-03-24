import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';

import { authInterceptor } from '../interceptors/auth.interceptor';
import { AuthStateService } from './auth-state.service';
import { TokenStorageService } from './token-storage.service';

describe('AuthStateService', () => {
  let service: AuthStateService;
  let httpMock: HttpTestingController;
  let tokenStorage: TokenStorageService;

  beforeEach(() => {
    localStorage.clear();

    TestBed.configureTestingModule({
      providers: [
        provideRouter([]),
        provideHttpClient(withInterceptors([authInterceptor])),
        provideHttpClientTesting()
      ]
    });

    service = TestBed.inject(AuthStateService);
    httpMock = TestBed.inject(HttpTestingController);
    tokenStorage = TestBed.inject(TokenStorageService);
  });

  afterEach(() => {
    httpMock.verify();
    localStorage.clear();
    TestBed.resetTestingModule();
  });

  it('creates an authenticated session from login then /me', async () => {
    const loginPromise = service.createAuthenticatedSession({
      email: 'client@ega.test',
      password: 'password123'
    });

    const loginRequest = httpMock.expectOne('http://localhost:8080/api/v1/auth/login');
    expect(loginRequest.request.method).toBe('POST');
    expect(loginRequest.request.body).toEqual({
      email: 'client@ega.test',
      password: 'password123'
    });
    loginRequest.flush({
      token: 'jwt-token',
      user: { id: 7, email: 'client@ega.test', role: 'CLIENT' }
    });
    await Promise.resolve();

    const meRequest = httpMock.expectOne('http://localhost:8080/api/v1/auth/me');
    expect(meRequest.request.method).toBe('GET');
    expect(meRequest.request.headers.get('Authorization')).toBe('Bearer jwt-token');
    meRequest.flush({
      id: 7,
      email: 'client@ega.test',
      role: 'CLIENT'
    });

    await loginPromise;

    expect(tokenStorage.getToken()).toBe('jwt-token');
    expect(service.token()).toBe('jwt-token');
    expect(service.currentUser()).toEqual({
      id: 7,
      email: 'client@ega.test',
      role: 'CLIENT'
    });
    expect(service.isAuthenticated()).toBe(true);
    expect(service.authReady()).toBe(true);
  });

  it('restores a stored session by hydrating /me', async () => {
    tokenStorage.setToken('stored-token');

    const initializePromise = service.initialize();
    await Promise.resolve();

    const meRequest = httpMock.expectOne('http://localhost:8080/api/v1/auth/me');
    expect(meRequest.request.headers.get('Authorization')).toBe('Bearer stored-token');
    meRequest.flush({
      id: 1,
      email: 'admin@ega.test',
      role: 'ADMIN'
    });

    await initializePromise;

    expect(service.isAuthenticated()).toBe(true);
    expect(service.isAdmin()).toBe(true);
    expect(service.resolvePostLoginUrl(null)).toBe('/app/admin/flights');
  });

  it('clears session state when restore fails', async () => {
    tokenStorage.setToken('expired-token');

    const initializePromise = service.initialize();
    await Promise.resolve();

    const meRequest = httpMock.expectOne('http://localhost:8080/api/v1/auth/me');
    meRequest.flush(
      { code: 'UNAUTHENTICATED', message: 'Expired token' },
      { status: 401, statusText: 'Unauthorized' }
    );

    await initializePromise;

    expect(tokenStorage.getToken()).toBeNull();
    expect(service.token()).toBeNull();
    expect(service.currentUser()).toBeNull();
    expect(service.isAuthenticated()).toBe(false);
    expect(service.authReady()).toBe(true);
  });

  it('prefers safe return urls over role defaults', () => {
    service.currentUser.set({ id: 8, email: 'client@ega.test', role: 'CLIENT' });

    expect(service.resolvePostLoginUrl('/app/admin/bookings')).toBe('/app/admin/bookings');
    expect(service.resolvePostLoginUrl('https://malicious.example')).toBe('/app/bookings');
    expect(service.resolvePostLoginUrl('//malicious.example')).toBe('/app/bookings');
  });
});
