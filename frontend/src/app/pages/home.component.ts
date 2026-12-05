import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CORE, STEPS, SUPPORTS, WHY } from '../content';
import { CtaComponent } from './cta.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, CtaComponent],
  template: `
    <div class="hero">
      <div>
        <span class="tag">Nxt gen Innovation</span>
        <h1>IT Support Services</h1>
        <p>Reliable technology operations, application support, infrastructure management and end-user assistance for businesses and financial institutions.</p>
        <a class="btn" routerLink="/contact">Request support</a>
        <a class="btn ghost" routerLink="/banking">Banking technology services</a>
      </div>
      <div class="panel">
        <h3>What we support</h3>
        <ul>@for (s of supports; track s) { <li>{{ s }}</li> }</ul>
      </div>
    </div>
    <div class="stats">
      <div><b>L1 to L3</b>support tiers</div><div><b>ITIL-aligned</b>service processes</div>
      <div><b>Remote-first</b>on-site where required</div><div><b>India + global</b>client coverage</div>
    </div>
    <section>
      <div class="sh">
        <div><h2>Our core services</h2><p class="lead">Ten service areas, one accountable support partner.</p></div>
        <div class="search">
          <input placeholder="Search services, e.g. Linux or Finacle" aria-label="Search services" (input)="q.set($any($event.target).value)">
          <span>Search</span>
        </div>
      </div>
      <div class="grid">
        @for (c of filtered(); track c.h) { <div class="card"><h3>{{ c.h }}</h3><p>{{ c.p }}</p></div>
        } @empty { <p class="lead">No service matches your search. <a routerLink="/contact">Ask us about it</a>.</p> }
      </div>
    </section>
    <section>
      <h2>Why choose Nxt gen Innovation</h2>
      <div class="grid">@for (w of why; track w.h) { <div class="card"><h3>{{ w.h }}</h3><p>{{ w.p }}</p></div> }</div>
    </section>
    <section>
      <h2>How we work</h2>
      <p class="lead">Structured IT service management: incident, problem and change management, service requests, escalation management and SLA reporting.</p>
      <div class="steps">
        @for (s of steps; track s.h; let i = $index) { <div class="step"><span class="n">{{ i + 1 }}</span><h3>{{ s.h }}</h3><p>{{ s.p }}</p></div> }
      </div>
    </section>
    <section class="two">
      <div class="card"><h3>Our mission</h3><p>To provide dependable, secure and cost-effective IT support services that help businesses maintain reliable technology operations.</p></div>
      <div class="card"><h3>Our vision</h3><p>To become a trusted IT support and managed services partner for financial institutions, enterprises and growing businesses in India and international markets.</p></div>
    </section>
    <app-cta />`
})
export class HomeComponent {
  steps = STEPS; why = WHY; supports = SUPPORTS;
  q = signal('');
  filtered = computed(() => {
    const v = this.q().trim().toLowerCase();
    return CORE.filter(c => (c.h + ' ' + c.p).toLowerCase().includes(v));
  });
}
