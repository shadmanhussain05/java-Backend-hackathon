import { Component, computed, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CORE, STEPS, WHY } from '../content';
import { CtaComponent } from './cta.component';

@Component({
  selector: 'app-home', standalone: true, imports: [RouterLink, CtaComponent],
  template: `
    <div class="editorial-hero">
      <div class="hero-copy">
        <span class="eyebrow">IT SERVICES &amp; TECHNOLOGY OPERATIONS</span>
        <h1>Your business.<br>Always moving.<br><em>Always forward.</em></h1>
        <p>Keep your business moving with dependable application support, managed infrastructure and banking technology expertise.</p>
        <div class="hero-actions"><a class="btn" routerLink="/contact">Connect with our team</a>
        <a class="btn hero-secondary" href="#capabilities">Explore our services</a></div>
        <div class="hero-footnote"><span>Built for business continuity</span><span>Designed around your operations</span></div>
      </div>
      <div class="enterprise-art" aria-hidden="true">
        <svg viewBox="0 0 640 620" fill="none">
          <defs>
            <linearGradient id="glass" x1="100" y1="0" x2="500" y2="550" gradientUnits="userSpaceOnUse"><stop stop-color="#91dfff" stop-opacity=".75"/><stop offset=".48" stop-color="#1978ee" stop-opacity=".3"/><stop offset="1" stop-color="#062851" stop-opacity=".6"/></linearGradient>
            <linearGradient id="edge" x1="0" y1="0" x2="600" y2="600"><stop stop-color="#c5f0ff"/><stop offset="1" stop-color="#1177ff"/></linearGradient>
            <radialGradient id="halo"><stop stop-color="#087bff" stop-opacity=".45"/><stop offset="1" stop-color="#087bff" stop-opacity="0"/></radialGradient>
            <pattern id="floor" width="48" height="48" patternUnits="userSpaceOnUse"><path d="M48 0H0V48" stroke="#5fafff" stroke-opacity=".12"/></pattern>
          </defs>
          <circle cx="330" cy="300" r="290" fill="url(#halo)"/>
          <path d="M0 420L320 240L640 420L320 610Z" fill="url(#floor)" stroke="#3386db" stroke-opacity=".2"/>
          <g stroke="url(#edge)" stroke-width="1.2">
            <path d="M180 195L335 110L490 195L335 282Z" fill="url(#glass)"/>
            <path d="M180 195V420L335 510V282Z" fill="url(#glass)"/>
            <path d="M335 282L490 195V420L335 510Z" fill="url(#glass)"/>
            <path d="M180 250L335 337L490 250M180 307L335 394L490 307M180 365L335 452L490 365" stroke-opacity=".5"/>
            <path d="M230 223V450M282 252V480M386 253V480M438 224V450" stroke-opacity=".35"/>
            <path d="M245 140L335 90L425 140L335 190Z" fill="#7bc9ff" fill-opacity=".15"/>
            <path d="M245 140V90L335 40L425 90V140M245 90L335 140L425 90M335 140V190" stroke-opacity=".6"/>
            <path d="M65 360L130 322L195 360L130 398Z" fill="url(#glass)"/>
            <path d="M65 360V435L130 473V398M130 473L195 435V360" fill="url(#glass)"/>
            <path d="M455 355L520 317L585 355L520 393Z" fill="url(#glass)"/>
            <path d="M455 355V430L520 468V393M520 468L585 430V355" fill="url(#glass)"/>
          </g>
          <path d="M130 473V510L270 590L335 553V510M520 468V510L410 574" stroke="#5dbfff" stroke-width="2"/>
          <g fill="#a6e8ff"><circle cx="130" cy="510" r="4"/><circle cx="335" cy="553" r="4"/><circle cx="520" cy="510" r="4"/></g>
        </svg>
        <div class="art-label">THE CONNECTED ENTERPRISE <span>01 / 04</span></div>
        <div class="art-caption"><span>FROM FOUNDATION TO FORWARD</span><strong>Complex technology.<br>One connected partner.</strong></div>
      </div>
    </div>
    <div class="expertise-strip"><span>ONE PARTNER.<br>CONNECTED EXPERTISE.</span><div><a routerLink="/banking">Banking technology</a><a routerLink="/apps">Enterprise applications</a><a routerLink="/cloud">Cloud &amp; infrastructure</a><a routerLink="/managed">Managed IT services</a></div></div>
    <section class="statement">
      <span class="eyebrow">YOUR TECHNOLOGY PARTNER</span>
      <div><h2>Resilient operations.<br><span>A stronger foundation for growth.</span></h2><p>Technology is at the heart of your business. We bring the technical depth, service discipline and personal accountability to help you keep it running reliably.</p><a class="text-link" routerLink="/about">Discover Nxt gen Innovation</a></div>
    </section>
    <section id="capabilities">
      <div class="sh"><div><span class="eyebrow">What we do</span><h2>Deep expertise.<br>Connected services.</h2></div><p class="lead">A focused support partner for your applications, infrastructure and people.</p></div>
      <div class="practice-grid">
        @for (p of practices; track p.path) {
          <a class="practice" [routerLink]="p.path"><div class="service-number">0{{ $index + 1 }} <span aria-hidden="true">↗</span></div><div class="practice-body"><h3>{{p.title}}</h3><p>{{p.description}}</p><span class="text-link">Explore service <span aria-hidden="true">→</span></span></div></a>
        }
      </div>
      <details class="service-directory"><summary>Explore all support capabilities</summary>
        <div class="search"><input placeholder="Search services" aria-label="Search services" (input)="q.set($any($event.target).value)"><span>Search</span></div>
        <div class="grid">@for (c of filtered(); track c.h) {<div class="card"><h3>{{c.h}}</h3><p>{{c.p}}</p></div>} @empty {<p>No matching services. <a routerLink="/contact">Talk to us</a>.</p>}</div>
      </details>
    </section>
    <section class="industry-feature">
      <div><span class="eyebrow">Banking &amp; financial services</span><h2>For systems where<br>every detail matters.</h2><p>Core banking, Finacle, interfaces and production environments. Support shaped around your processes, access controls and business priorities.</p><a class="btn" routerLink="/banking">Explore banking support</a></div>
      <div class="industry-stack"><div><span>APPLICATION LAYER</span><h3>Core banking &amp; Finacle</h3></div><div><span>OPERATIONS LAYER</span><h3>Monitoring &amp; incident response</h3></div><div><span>FOUNDATION LAYER</span><h3>Infrastructure &amp; databases</h3></div></div>
    </section>
    <section><div class="sh"><div><span class="eyebrow">Our commitment</span><h2>Technical depth.<br>A personal approach.</h2></div><a class="text-link" routerLink="/about">How we partner with you</a></div>
      <div class="values-grid">@for (w of why; track w.h) {<article><h3>{{w.h}}</h3><p>{{w.p}}</p></article>}</div>
    </section>
    <section><span class="eyebrow">How we work</span><h2>Clarity at every step.</h2><p class="lead">From the first report to a documented resolution, a structured approach to service delivery.</p><div class="steps">@for (s of steps; track s.h; let i = $index) {<div class="step"><span class="n">{{i + 1}}</span><h3>{{s.h}}</h3><p>{{s.p}}</p></div>}</div></section>
    <section class="careers-banner"><div><span class="eyebrow">Grow with us</span><h2>Good technology starts<br>with thoughtful people.</h2></div><a class="btn alt" routerLink="/careers">Explore careers</a></section>
    <app-cta />`
})
export class HomeComponent {
  steps = STEPS; why = WHY; q = signal('');
  filtered = computed(() => CORE.filter(c => (c.h + ' ' + c.p).toLowerCase().includes(this.q().trim().toLowerCase())));
  practices = [
    {path:'/banking',symbol:'◎',title:'Banking technology',description:'Operational support for core banking, digital channels and financial applications.'},
    {path:'/apps',symbol:'▦',title:'Enterprise applications',description:'Keep business-critical applications stable, supported and well documented.'},
    {path:'/managed',symbol:'⌘',title:'Managed IT services',description:'Server administration, end-user support and service desk operations, connected.'},
    {path:'/cloud',symbol:'◈',title:'Cloud & infrastructure',description:'Support for the databases, middleware and infrastructure your business depends on.'}
  ];
}
