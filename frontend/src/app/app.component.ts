import { Component, inject } from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { NavigationEnd, Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NAV } from './content';
import { ChatComponent } from './chat/chat.component';
import { ThemeService } from './core/theme.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, ChatComponent],
  template: `
    <a class="skip-link" href="#main-content">Skip to main content</a>
    <header>
      <div class="bar corporate-header">
        <a class="logo" routerLink="/" aria-label="Nxt gen Innovation home"><i aria-hidden="true">N</i><span>Nxt gen <strong>Innovation</strong></span></a>
        <div class="theme-switch" role="group" aria-label="Website appearance">
          <button class="dark-toggle" type="button" [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'" [attr.title]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'" (click)="theme.toggleDark()">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">
              @if (theme.isDark()) {
                <circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5"/>
              } @else {
                <path d="M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z"/>
              }
            </svg>
          </button>
        </div>
        <button class="menu-toggle" (click)="menuOpen = !menuOpen" [attr.aria-expanded]="menuOpen" aria-controls="primary-navigation">{{ menuOpen ? 'Close menu' : 'Menu' }}</button>
        <nav id="primary-navigation" aria-label="Main navigation" [class.menu-open]="menuOpen" (keydown.escape)="menuOpen = false; servicesOpen = false">
          <a routerLink="/" (click)="menuOpen = false" routerLinkActive="on" [routerLinkActiveOptions]="{exact:true}">Home</a>
          <div class="nav-services">
            <button (click)="servicesOpen = !servicesOpen" [attr.aria-expanded]="servicesOpen" aria-controls="services-menu">Services <span aria-hidden="true">⌄</span></button>
            @if (servicesOpen) {
              <div class="services-menu" id="services-menu">
                @for (n of serviceNav; track n.path) {
                  <a [routerLink]="n.path" (click)="servicesOpen = false; menuOpen = false">{{ n.label }}</a>
                }
              </div>
            }
          </div>
          <a routerLink="/industries" routerLinkActive="on" (click)="menuOpen = false">Industries</a>
          <a routerLink="/about" routerLinkActive="on" (click)="menuOpen = false">About us</a>
          <a routerLink="/careers" routerLinkActive="on" (click)="menuOpen = false">Careers</a>
          <a class="mobile-contact" routerLink="/contact" routerLinkActive="on" (click)="menuOpen = false">Contact us</a>
        </nav>
        <a class="sign" routerLink="/contact">Contact us <span aria-hidden="true">↗</span></a>
      </div>
    </header>
    <main id="main-content" tabindex="-1"><router-outlet /></main>
    <footer>
      <div class="fgrid">
        <div>
          <div class="fbrand">Nxt gen Innovation</div>
          <p>Operational confidence for the systems your business depends on.</p>
        </div>
        <div>
          <h4>Services</h4>
          <a routerLink="/banking">Banking Technology</a><a routerLink="/finacle">Finacle Support</a>
          <a routerLink="/apps">Enterprise Applications</a>
          <a routerLink="/engagements">Engagement examples</a>
          <a routerLink="/managed">Managed IT &amp; OS</a><a routerLink="/cloud">Cloud, DB &amp; Middleware</a>
        </div>
        <div>
          <h4>Company</h4>
          <a routerLink="/about">About Us</a><a routerLink="/industries">Industries</a>
          <a routerLink="/careers">Careers</a><a routerLink="/contact">Contact Us</a>
          <a routerLink="/contact" [queryParams]="{kind:'SUPPORT'}">Existing-customer support</a>
        </div>
      </div>
      <div class="fbase"><span>© 2026 Nxt gen Innovation. All rights reserved.</span><a routerLink="/admin">Staff login</a></div>
    </footer>
    <app-chat />
  `
})
export class AppComponent {
  readonly theme = inject(ThemeService);
  nav = NAV;
  serviceNav = NAV.filter(n => ['/banking','/finacle','/apps','/managed','/cloud'].includes(n.path));
  menuOpen = false;
  servicesOpen = false;
  constructor() {
    inject(Router).events.pipe(takeUntilDestroyed()).subscribe(event => {
      if (event instanceof NavigationEnd) {
        this.menuOpen = false;
        this.servicesOpen = false;
      }
    });
  }
}
