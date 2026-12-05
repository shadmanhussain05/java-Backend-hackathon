import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cta',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="band">
      <h2>Need dependable IT support?</h2>
      <p>Tell us about your applications, servers and users, and we will propose a support scope that fits.</p>
      <a class="btn" routerLink="/contact">Contact us</a>
    </div>`
})
export class CtaComponent {}
