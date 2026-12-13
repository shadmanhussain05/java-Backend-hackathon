import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { AdminComponent } from './admin.component';
import { EnquiryRow } from '../core/api.service';

describe('Enquiry workflow dashboard', () => {
  let http: HttpTestingController;
  const lead: EnquiryRow = {id:1,name:'Test User',email:'test@example.com',service:'Application support',message:'Test enquiry',kind:'SALES',status:'NEW',createdAt:'2026-01-01T00:00:00Z',followUpAt:'2026-01-01T00:00:00Z',notes:''};
  beforeEach(() => {
    TestBed.configureTestingModule({imports:[AdminComponent],providers:[provideRouter([]),provideHttpClient(),provideHttpClientTesting()]});
    http = TestBed.inject(HttpTestingController);
  });
  afterEach(() => http.verify());
  function setup() {
    const fixture = TestBed.createComponent(AdminComponent); fixture.detectChanges();
    http.expectOne('/api/admin/enquiries').flush([lead,{...lead,id:2,kind:'CAREERS',status:'WON'}]);
    fixture.detectChanges(); return fixture;
  }
  it('filters types and excludes closed leads from due reminders', () => {
    const component = setup().componentInstance;
    component.dueOnly.set(true); expect(component.filtered().map(r=>r.id)).toEqual([1]);
    component.dueOnly.set(false); component.kindFilter.set('CAREERS');
    expect(component.filtered().map(r=>r.id)).toEqual([2]);
  });
  it('saves the stage and notes only after API confirmation', fakeAsync(() => {
    const component = setup().componentInstance; component.edit(lead); tick();
    component.draft.status = 'CONTACTED'; component.draft.notes = 'Call next week';
    component.save(); component.save();
    const req = http.expectOne('/api/admin/enquiries/1');
    expect(req.request.body.status).toBe('CONTACTED');
    expect(component.rows()[0].status).toBe('NEW');
    req.flush({...lead,...req.request.body});
    expect(component.rows()[0].status).toBe('CONTACTED');
    expect(component.editingId()).toBeNull();
  }));
  it('preserves edits when save fails', fakeAsync(() => {
    const component = setup().componentInstance; component.edit(lead); tick();
    component.draft.notes = 'Keep this note'; component.save();
    http.expectOne('/api/admin/enquiries/1').flush({}, {status:500,statusText:'Failure'});
    expect(component.draft.notes).toBe('Keep this note');
    expect(component.editingId()).toBe(1); expect(component.saving()).toBeFalse();
    expect(component.error()).toContain('Could not save');
  }));
  it('reports load failures instead of an unexplained empty table', () => {
    const fixture = TestBed.createComponent(AdminComponent); fixture.detectChanges();
    http.expectOne('/api/admin/enquiries').flush({}, {status:500,statusText:'Failure'});
    expect(fixture.componentInstance.error()).toContain('Could not load');
  });
});
