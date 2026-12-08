import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-cta',
  standalone: true,
  imports: [RouterLink],
  template: `
    <div class="band">
      <span class="tag">Let's make operations easier</span>
      <h2>Bring us the hard part of your technology estate.</h2>
      <p>Tell us about your applications, servers and users. We will shape a support scope that fits your priorities, controls and growth plans.</p>
      <a class="btn" routerLink="/contact">Talk to our team</a>
    </div>`
})
export class CtaComponent {}
