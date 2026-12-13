import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { ContactComponent } from './contact.component';
import { ActivatedRoute, convertToParamMap } from '@angular/router';
import { BehaviorSubject } from 'rxjs';

describe('Contact enquiry form', () => {
  let fixture: ComponentFixture<ContactComponent>;
  let http: HttpTestingController;
  let query: BehaviorSubject<ReturnType<typeof convertToParamMap>>;
  const valid = { kind: 'SALES' as const, name: 'Test User', email: 'test@example.com', service: 'Application support', message: 'Please help with our application.', website: '' };

  beforeEach(() => {
    query = new BehaviorSubject(convertToParamMap({}));
    TestBed.configureTestingModule({ imports: [ContactComponent], providers: [provideHttpClient(), provideHttpClientTesting(), {provide: ActivatedRoute, useValue: {queryParamMap: query.asObservable()}}] });
    fixture = TestBed.createComponent(ContactComponent);
    http = TestBed.inject(HttpTestingController);
    fixture.detectChanges();
  });
  afterEach(() => http.verify());

  it('preselects the careers service for careers links even with a conflicting service parameter', () => {
    query.next(convertToParamMap({kind: 'CAREERS', service: 'Application support'}));
    fixture.detectChanges();
    expect(fixture.componentInstance.form.controls.service.value).toBe('Careers');
    expect(fixture.nativeElement.querySelector('select[formControlName="service"]').value).toBe('Careers');
  });

  function submit() {
    fixture.nativeElement.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
    fixture.detectChanges();
  }

  it('shows required errors without sending an invalid form', () => {
    submit();
    expect(fixture.nativeElement.querySelectorAll('.err').length).toBe(3);
    http.expectNone('/api/enquiries');
  });

  for (const [field, value] of [['email', 'invalid'], ['name', 'x'.repeat(101)], ['message', 'tiny'], ['message', 'x'.repeat(2001)]]) {
    it(`rejects invalid ${field} (${value.length} characters)`, () => {
      fixture.componentInstance.form.setValue(valid);
      fixture.componentInstance.form.patchValue({ [field]: value });
      submit();
      expect(fixture.componentInstance.form.invalid).toBeTrue();
      http.expectNone('/api/enquiries');
    });
  }

  it('posts the payload once and shows success only after confirmation', () => {
    fixture.componentInstance.form.setValue(valid);
    submit();
    expect(fixture.nativeElement.querySelector('button').disabled).toBeTrue();
    expect(fixture.nativeElement.textContent).not.toContain('Message received');
    fixture.componentInstance.submit();
    const req = http.expectOne('/api/enquiries');
    expect(req.request.method).toBe('POST');
    const { website, ...payload } = valid;
    expect(req.request.body).toEqual(payload);
    req.flush({ status: 'received' }, { status: 201, statusText: 'Created' });
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('Message received');
    expect(fixture.nativeElement.querySelector('form')).toBeNull();
  });

  it('does not send a honeypot submission', () => {
    fixture.componentInstance.form.setValue({ ...valid, website: 'spam.example' });
    submit();
    http.expectNone('/api/enquiries');
    expect(fixture.componentInstance.status()).toBe('sent');
  });

  it('routes career enquiries with the careers service', () => {
    fixture.componentInstance.form.patchValue({...valid, kind:'CAREERS'});
    fixture.componentInstance.changeKind();
    submit();
    const req = http.expectOne('/api/enquiries');
    expect(req.request.body.kind).toBe('CAREERS');
    expect(req.request.body.service).toBe('Careers');
    req.flush({status:'received'});
  });

  it('separates existing-customer requests and shows the escalation notice', () => {
    fixture.componentInstance.form.patchValue({...valid, kind:'SUPPORT'});
    fixture.detectChanges();
    expect(fixture.nativeElement.textContent).toContain('not an emergency support channel');
    submit();
    const req = http.expectOne('/api/enquiries');
    expect(req.request.body.kind).toBe('SUPPORT');
    req.flush({status:'received'});
  });

  for (const [status, text] of [[400, 'Please check your name'], [403, 'website address'], [429, 'Too many attempts'], [500, 'temporarily unavailable'], [0, 'temporarily unavailable']] as const) {
    it(`shows a useful error for ${status} and permits retry`, () => {
      fixture.componentInstance.form.setValue(valid);
      submit();
      const req = http.expectOne('/api/enquiries');
      if (status === 0) req.error(new ProgressEvent('error'));
      else req.flush({}, { status, statusText: 'Failure' });
      fixture.detectChanges();
      expect(fixture.nativeElement.textContent).toContain(text);
      expect(fixture.nativeElement.textContent).not.toContain('Message received');
      expect(fixture.nativeElement.querySelector('button').disabled).toBeFalse();
      expect(fixture.componentInstance.form.getRawValue()).toEqual(valid);
      submit();
      http.expectOne('/api/enquiries').flush({ status: 'received' });
      expect(fixture.componentInstance.status()).toBe('sent');
    });
  }
});
