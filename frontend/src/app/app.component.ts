import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { NAV } from './content';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
    <header>
      <div class="topbar">IT Support &amp; Managed Services for businesses and financial institutions · India and international clients</div>
      <div class="bar">
        <a class="logo" routerLink="/"><i>N</i>Nxt gen Innovation</a>
        <nav>
          @for (n of nav; track n.path) {
            <a [routerLink]="n.path" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">{{ n.label }}</a>
          }
        </nav>
        <a class="sign" routerLink="/contact">Get support</a>
      </div>
    </header>
    <main><router-outlet /></main>
    <footer>
      <div class="fgrid">
        <div>
          <div class="fbrand">Nxt gen Innovation</div>
          <p>Dependable, secure and cost-effective IT support that keeps technology operations reliable.</p>
        </div>
        <div>
          <h4>Services</h4>
          <a routerLink="/banking">Banking Technology</a><a routerLink="/finacle">Finacle Support</a>
          <a routerLink="/managed">Managed IT &amp; OS</a><a routerLink="/cloud">Cloud, DB &amp; Middleware</a>
        </div>
        <div>
          <h4>Company</h4>
          <a routerLink="/about">About Us</a><a routerLink="/industries">Industries</a>
          <a routerLink="/careers">Careers</a><a routerLink="/contact">Contact Us</a>
        </div>
      </div>
      <div class="fbase"><span>© 2026 Nxt gen Innovation. All rights reserved.</span><a routerLink="/admin">Staff login</a></div>
    </footer>
  `
})
export class AppComponent {
  nav = NAV;
}
