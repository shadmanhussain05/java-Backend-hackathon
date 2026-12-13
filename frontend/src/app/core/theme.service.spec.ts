import { TestBed } from '@angular/core/testing';
import { ThemeService } from './theme.service';

describe('ThemeService', () => {
  let dark: boolean;
  let change: () => void;
  let saved: string | null;
  beforeEach(() => {
    saved = localStorage.getItem('nxt-theme');
    localStorage.removeItem('nxt-theme');
    dark = false;
    spyOn(window, 'matchMedia').and.returnValue({
      get matches() { return dark; },
      addEventListener: (_: string, callback: () => void) => { change = callback; },
      removeEventListener: () => {}
    } as unknown as MediaQueryList);
  });
  afterEach(() => {
    TestBed.resetTestingModule();
    if (saved === null) localStorage.removeItem('nxt-theme'); else localStorage.setItem('nxt-theme', saved);
    delete document.documentElement.dataset['theme'];
    document.documentElement.style.removeProperty('color-scheme');
  });
  it('defaults to system and follows system changes', () => {
    const theme = TestBed.inject(ThemeService);
    expect(theme.mode()).toBe('system');
    expect(document.documentElement.dataset['theme']).toBe('light');
    dark = true; change();
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });
  it('persists manual mode and ignores system changes until system is selected', () => {
    const theme = TestBed.inject(ThemeService);
    theme.setMode('dark');
    expect(localStorage.getItem('nxt-theme')).toBe('dark');
    change();
    expect(document.documentElement.dataset['theme']).toBe('dark');
    theme.setMode('light'); dark = true; change();
    expect(document.documentElement.dataset['theme']).toBe('light');
    theme.setMode('system');
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });
  it('restores a saved preference', () => {
    localStorage.setItem('nxt-theme', 'dark');
    expect(TestBed.inject(ThemeService).mode()).toBe('dark');
    expect(document.documentElement.style.colorScheme).toBe('dark');
  });
  it('toggles the effective system theme off and on and saves the choice', () => {
    dark = true;
    const theme = TestBed.inject(ThemeService);
    expect(theme.isDark()).toBeTrue();
    theme.toggleDark();
    expect(theme.isDark()).toBeFalse();
    expect(theme.mode()).toBe('light');
    expect(localStorage.getItem('nxt-theme')).toBe('light');
    theme.toggleDark();
    expect(theme.isDark()).toBeTrue();
    expect(theme.mode()).toBe('dark');
  });
  it('handles unavailable storage', () => {
    spyOn(Storage.prototype, 'getItem').and.throwError('blocked');
    spyOn(Storage.prototype, 'setItem').and.throwError('blocked');
    const theme = TestBed.inject(ThemeService);
    expect(() => theme.setMode('dark')).not.toThrow();
    expect(document.documentElement.dataset['theme']).toBe('dark');
  });
});
