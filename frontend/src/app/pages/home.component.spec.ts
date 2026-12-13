import { TestBed, fakeAsync, tick } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { HomeComponent } from './home.component';

describe('Home carousel', () => {
  beforeEach(() => TestBed.configureTestingModule({imports: [HomeComponent], providers: [provideRouter([])]}));

  it('presents concise services, industry links and a project enquiry action', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelectorAll('.practice').length).toBe(4);
    expect(root.querySelectorAll('.audience-card').length).toBe(4);
    expect(root.querySelectorAll('.engagement-steps li').length).toBe(3);
    expect(root.querySelector('.project-cta a')?.getAttribute('href')).toBe('/contact');
    expect(root.querySelector('.audience-section')?.textContent).toContain('types of organizations');
    fixture.destroy();
  });

  it('renders four slides and supports next, previous and dot navigation', () => {
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const root: HTMLElement = fixture.nativeElement;
    expect(root.querySelectorAll('.art-slide').length).toBe(4);
    (root.querySelector('[aria-label="Next slide"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(root.querySelector('.art-slide.active')?.textContent).toContain('02 / 04');
    (root.querySelector('[aria-label="Previous slide"]') as HTMLButtonElement).click();
    (root.querySelector('[aria-label="Previous slide"]') as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(fixture.componentInstance.activeSlide).toBe(3);
    (root.querySelectorAll('.slide-dots button')[2] as HTMLButtonElement).click();
    fixture.detectChanges();
    expect(root.querySelector('.art-slide.active')?.textContent).toContain('03 / 04');
    expect(fixture.componentInstance.paused).toBeTrue();
    fixture.destroy();
  });

  it('rotates, wraps, pauses on hover and stops after destruction', fakeAsync(() => {
    spyOnProperty(document, 'hidden', 'get').and.returnValue(false);
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    const component = fixture.componentInstance;
    component.paused = false;
    tick(5000); expect(component.activeSlide).toBe(1);
    tick(15000); expect(component.activeSlide).toBe(0);
    component.hovered = true;
    tick(5000); expect(component.activeSlide).toBe(0);
    component.hovered = false; component.paused = true;
    tick(5000); expect(component.activeSlide).toBe(0);
    fixture.destroy();
    tick(5000); expect(component.activeSlide).toBe(0);
  }));

  it('does not autoplay when reduced motion is requested', () => {
    spyOn(window, 'matchMedia').and.returnValue({matches: true} as MediaQueryList);
    const fixture = TestBed.createComponent(HomeComponent);
    fixture.detectChanges();
    expect(fixture.componentInstance.paused).toBeTrue();
    fixture.destroy();
  });
});
