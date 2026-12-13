import { TestBed } from '@angular/core/testing';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideHttpClient, withInterceptors } from '@angular/common/http';
import { provideRouter, Router } from '@angular/router';
import { ApiService } from './api.service';
import { AuthService } from './auth.service';
import { authInterceptor } from './auth.interceptor';

describe('API and authentication', () => {
  let http: HttpTestingController;
  let api: ApiService;
  let auth: AuthService;
  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideRouter([]), provideHttpClient(withInterceptors([authInterceptor])), provideHttpClientTesting()] });
    http = TestBed.inject(HttpTestingController);
    api = TestBed.inject(ApiService);
    auth = TestBed.inject(AuthService);
  });
  afterEach(() => http.verify());

  it('stores the token after login and clears it on logout', () => {
    expect(auth.isLoggedIn()).toBeFalse();
    auth.login('test-admin', 'test-password').subscribe();
    const req = http.expectOne('/api/auth/login');
    expect(req.request.method).toBe('POST');
    expect(req.request.body).toEqual({ username: 'test-admin', password: 'test-password' });
    req.flush({ token: 'test-token' });
    expect(auth.isLoggedIn()).toBeTrue();
    expect(auth.token()).toBe('test-token');
    auth.logout();
    expect(auth.token()).toBeNull();
  });

  it('does not authenticate after a failed login', () => {
    auth.login('wrong', 'wrong').subscribe({ error: () => {} });
    http.expectOne('/api/auth/login').flush({}, { status: 401, statusText: 'Unauthorized' });
    expect(auth.isLoggedIn()).toBeFalse();
  });

  it('lists enquiries with the admin token', () => {
    auth.token.set('test-token');
    api.listEnquiries().subscribe(rows => expect(rows).toEqual([]));
    const req = http.expectOne('/api/admin/enquiries');
    expect(req.request.method).toBe('GET');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    req.flush([]);
  });

  it('deletes only the requested enquiry', () => {
    api.deleteEnquiry(42).subscribe();
    const req = http.expectOne('/api/admin/enquiries/42');
    expect(req.request.method).toBe('DELETE');
    req.flush(null, { status: 204, statusText: 'No Content' });
  });

  it('updates workflow details with the admin token', () => {
    auth.token.set('test-token');
    const update = {status:'CONTACTED' as const, followUpAt:null, notes:'Discovery call requested'};
    api.updateEnquiry(42, update).subscribe();
    const req = http.expectOne('/api/admin/enquiries/42');
    expect(req.request.method).toBe('PATCH');
    expect(req.request.headers.get('Authorization')).toBe('Bearer test-token');
    expect(req.request.body).toEqual(update);
    req.flush({id:42,...update});
  });

  it('never sends the admin token on public enquiries', () => {
    auth.token.set('test-token');
    api.sendEnquiry({ name: 'Test', email: 'test@example.com', service: 'Support', message: 'Help please' }).subscribe();
    const req = http.expectOne('/api/enquiries');
    expect(req.request.headers.has('Authorization')).toBeFalse();
    req.flush({ status: 'received' });
  });

  for (const status of [401, 403]) {
    it(`logs out and redirects after admin HTTP ${status}`, () => {
      const navigate = spyOn(TestBed.inject(Router), 'navigate').and.resolveTo(true);
      auth.token.set('expired');
      api.listEnquiries().subscribe({ error: () => {} });
      http.expectOne('/api/admin/enquiries').flush({}, { status, statusText: 'Denied' });
      expect(auth.token()).toBeNull();
      expect(navigate).toHaveBeenCalledWith(['/admin/login']);
    });
  }
});
