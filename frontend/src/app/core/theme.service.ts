import { Injectable, OnDestroy, signal } from '@angular/core';

export type ThemeMode = 'light' | 'dark' | 'system';

@Injectable({ providedIn: 'root' })
export class ThemeService implements OnDestroy {
  readonly mode = signal<ThemeMode>('system');
  readonly isDark = signal(false);
  private readonly media = window.matchMedia('(prefers-color-scheme: dark)');
  private readonly onChange = () => this.apply();

  constructor() {
    try {
      const saved = localStorage.getItem('nxt-theme');
      if (saved === 'light' || saved === 'dark' || saved === 'system') this.mode.set(saved);
    } catch { /* Storage may be disabled; themes still work for this visit. */ }
    this.media.addEventListener('change', this.onChange);
    this.apply();
  }

  setMode(mode: ThemeMode) {
    this.mode.set(mode);
    try { localStorage.setItem('nxt-theme', mode); } catch { /* Keep the in-memory preference. */ }
    this.apply();
  }

  toggleDark() { this.setMode(this.isDark() ? 'light' : 'dark'); }

  private apply() {
    const dark = this.mode() === 'dark' || (this.mode() === 'system' && this.media.matches);
    this.isDark.set(dark);
    document.documentElement.dataset['theme'] = dark ? 'dark' : 'light';
    document.documentElement.style.colorScheme = dark ? 'dark' : 'light';
  }

  ngOnDestroy() { this.media.removeEventListener('change', this.onChange); }
}
