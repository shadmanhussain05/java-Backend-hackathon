import { ViewportScroller } from '@angular/common';
import { APP_BOOTSTRAP_LISTENER, ApplicationRef, NgZone } from '@angular/core';
import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { Router } from '@angular/router';
import { AppComponent } from './app.component';
import { appConfig } from './app.config';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { AuthService } from './core/auth.service';

describe('Site navigation regression tests', () => {
  let scroller: jasmine.SpyObj<ViewportScroller>;
  function createApp() {
    const fixture = TestBed.createComponent(AppComponent);
    // TestBed creates a component but does not run application bootstrap listeners.
    // Run the public router initializer so scrolling is exercised, not simulated.
    const app = TestBed.inject(ApplicationRef);
    app.components.push(fixture.componentRef);
    app.componentTypes.push(AppComponent);
    fixture.detectChanges();
    TestBed.inject(NgZone).run(() => {
      for (const listener of TestBed.inject(APP_BOOTSTRAP_LISTENER)) listener(fixture.componentRef);
    });
    tick();
    fixture.detectChanges();
    return fixture;
  }
  beforeEach(() => {
    scroller = jasmine.createSpyObj('ViewportScroller', ['setOffset', 'getScrollPosition', 'scrollToPosition', 'scrollToAnchor', 'setHistoryScrollRestoration']);
    scroller.getScrollPosition.and.returnValue([0, 900]);
    TestBed.configureTestingModule({ imports: [AppComponent], providers: [...appConfig.providers, provideHttpClientTesting(), { provide: ViewportScroller, useValue: scroller }] });
  });

  for (const [path, heading] of [
    ['/banking', 'Banking Technology Services'], ['/finacle', 'Finacle Implementation & Support'],
    ['/apps', 'Enterprise Application Support'],
    ['/managed', 'Managed IT & Operating System Support'], ['/cloud', 'Cloud, Database & Middleware Services'],
    ['/about', 'About Us'], ['/industries', 'Industries We Serve'], ['/careers', 'Careers'],
    ['/contact', "Let's make your technology estate easier to run."]
  ]) {
    it(`opens ${path} from the footer and scrolls to the top`, fakeAsync(() => {
      const fixture = createApp();
      const router = TestBed.inject(Router);
      fixture.detectChanges();
      TestBed.inject(NgZone).run(() => router.navigateByUrl('/')); tick(); fixture.detectChanges();
      scroller.scrollToPosition.calls.reset();
      fixture.componentInstance.menuOpen = true;
      fixture.componentInstance.servicesOpen = true;
      const link: HTMLAnchorElement = fixture.nativeElement.querySelector(`footer a[href="${path}"]`);
      expect(link).not.toBeNull();
      TestBed.inject(NgZone).run(() => link.click()); tick(); fixture.detectChanges();
      expect(router.url).toBe(path);
      expect(fixture.nativeElement.querySelector('h1').textContent).toContain(heading);
      expect(scroller.scrollToPosition).toHaveBeenCalledWith([0, 0]);
      expect(fixture.componentInstance.menuOpen).toBeFalse();
      expect(fixture.componentInstance.servicesOpen).toBeFalse();
    }));
  }

  it('scrolls to the top when the current page link is clicked again', fakeAsync(() => {
    const fixture = createApp();
    fixture.detectChanges();
    const router = TestBed.inject(Router);
    TestBed.inject(NgZone).run(() => router.navigateByUrl('/about')); tick(); fixture.detectChanges();
    scroller.scrollToPosition.calls.reset();
    TestBed.inject(NgZone).run(() => fixture.nativeElement.querySelector('footer a[href="/about"]').click());
    tick();
    expect(scroller.scrollToPosition).toHaveBeenCalledWith([0, 0]);
  }));

  it('redirects unauthenticated staff to login', fakeAsync(() => {
    const fixture = createApp();
    fixture.detectChanges();
    TestBed.inject(NgZone).run(() => TestBed.inject(Router).navigateByUrl('/admin')); tick(); fixture.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/admin/login');
  }));

  it('allows authenticated staff to open the admin page', fakeAsync(() => {
    TestBed.inject(AuthService).token.set('test-token');
    const fixture = createApp();
    fixture.detectChanges();
    TestBed.inject(NgZone).run(() => TestBed.inject(Router).navigateByUrl('/admin')); tick(); fixture.detectChanges();
    expect(TestBed.inject(Router).url).toBe('/admin');
    TestBed.inject(HttpTestingController).expectOne('/api/admin/enquiries').flush([]);
    tick(); TestBed.inject(HttpTestingController).verify();
  }));
});
