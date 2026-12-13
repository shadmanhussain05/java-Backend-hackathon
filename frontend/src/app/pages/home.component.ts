import { Component, computed, signal, OnInit, OnDestroy } from '@angular/core';
import { RouterLink } from '@angular/router';
import { CORE } from '../content';

@Component({
  selector: 'app-home', standalone: true, imports: [RouterLink],
  template: `
    <div class="editorial-hero">
      <div class="hero-copy">
        <span class="eyebrow">IT SERVICES &amp; TECHNOLOGY OPERATIONS</span>
        <h1>Reliable IT.<br><em>Business moving.</em></h1>
        <p>Application, banking and infrastructure support that helps your team focus on business—not IT issues.</p>
        <div class="hero-actions"><a class="btn" routerLink="/contact">Discuss your project</a>
        <a class="btn hero-secondary" href="#capabilities">Explore our services</a></div>
        <div class="hero-footnote"><span>Built for business continuity</span><span>Designed around your operations</span></div>
      </div>
      <div class="enterprise-art" role="region" aria-roledescription="carousel" aria-label="Our technology expertise" (mouseenter)="hovered = true" (mouseleave)="hovered = false" (focusin)="paused = true">
        @for (slide of slides; track $index) {
        <div class="art-slide" [class.active]="activeSlide === $index" [attr.aria-hidden]="activeSlide !== $index" role="group" aria-roledescription="slide" [attr.aria-label]="($index + 1) + ' of 4: ' + slide.title">
        @if ($index === 0) {
        <svg viewBox="0 0 640 620" fill="none" aria-hidden="true">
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
        } @else {
        <svg viewBox="0 0 640 620" fill="none" aria-hidden="true">
          <g stroke="#80cfff" stroke-width="2" fill="#1568a5" fill-opacity=".24">
          @switch ($index) {
            @case (1) {
              <path d="M150 195 320 100 490 195Z"/><path d="M145 210H495M145 390H495M125 410H515M110 430H530"/>
              @for (x of [175,255,335,415]; track x) { <rect [attr.x]="x" y="230" width="50" height="140" rx="3"/> }
              <circle cx="320" cy="162" r="22"/><path d="M320 145V179M309 153H327L313 171H331"/>
              <path d="M90 310H130M510 310H550M320 450V475" stroke-dasharray="5 6"/>
            }
            @case (2) {
              <rect x="130" y="130" width="380" height="260" rx="14"/><path d="M130 175H510M260 390V430H380V390M220 430H420"/>
              <circle cx="153" cy="152" r="4"/><circle cx="171" cy="152" r="4"/><circle cx="189" cy="152" r="4"/>
              <rect x="160" y="205" width="105" height="150" rx="6"/><rect x="290" y="205" width="185" height="60" rx="6"/>
              <path d="m290 330 45-35 40 20 45-35 55 15" stroke-width="4"/><path d="M180 235H240M180 260H230M180 285H240"/>
            }
            @case (3) {
              <path d="M220 265H440C515 265 520 170 455 160 435 80 325 75 290 145 220 110 165 175 190 225 145 230 155 265 220 265Z"/>
              <path d="M320 265V320M190 350V320H450V350" stroke-dasharray="7 7"/>
              @for (x of [140,270,400]; track x) { <rect [attr.x]="x" y="350" width="100" height="90" rx="8"/><path [attr.d]="'M'+(x+15)+' 375h70m-70 20h70m-70 20h40'"/> }
            }
          }
          </g>
        </svg>
        }
        <div class="art-label">{{slide.title}} <span>0{{ $index + 1 }} / 04</span></div>
        <div class="art-caption"><span>{{slide.kicker}}</span><strong>{{slide.line1}}<br>{{slide.line2}}</strong></div>
        </div>
        }
        <div class="carousel-controls">
          <button type="button" aria-label="Previous slide" (click)="goTo(activeSlide - 1)">&#8592;</button>
          <div class="slide-dots">@for (slide of slides; track $index) {<button type="button" [class.selected]="activeSlide === $index" [attr.aria-label]="'Show slide ' + ($index + 1) + ': ' + slide.title" [attr.aria-current]="activeSlide === $index ? 'true' : null" (click)="goTo($index)"><span></span></button>}</div>
          <button type="button" aria-label="Next slide" (click)="goTo(activeSlide + 1)">&#8594;</button>
          <button type="button" [attr.aria-label]="paused ? 'Play slideshow' : 'Pause slideshow'" (click)="paused = !paused">{{paused ? 'Play' : 'Pause'}}</button>
        </div>
      </div>
    </div>
    <section id="capabilities">
      <div class="sh"><div><span class="eyebrow">What we do</span><h2>The support your business needs.</h2></div><p class="lead">Find the right expertise for your systems and your people.</p></div>
      <div class="practice-grid">
        @for (p of practices; track p.path) {
          <a class="practice" [routerLink]="p.path"><div class="service-number">0{{ $index + 1 }} <span aria-hidden="true">↗</span></div><div class="practice-body"><h3>{{p.title}}</h3><p>{{p.description}}</p><span class="text-link">Explore service <span aria-hidden="true">→</span></span></div></a>
        }
      </div>
      <p><a class="text-link" routerLink="/engagements">Explore service offers &amp; illustrative engagement examples →</a></p>
      <details class="service-directory"><summary>Explore all support capabilities</summary>
        <div class="search"><input placeholder="Search services" aria-label="Search services" (input)="q.set($any($event.target).value)"><span>Search</span></div>
        <div class="grid">@for (c of filtered(); track c.h) {<div class="card"><h3>{{c.h}}</h3><p>{{c.p}}</p></div>} @empty {<p>No matching services. <a routerLink="/contact">Talk to us</a>.</p>}</div>
      </details>
    </section>
    <section class="audience-section" aria-labelledby="audience-heading">
      <div class="sh"><div><span class="eyebrow">Built for your industry</span><h2 id="audience-heading">Your challenges. Relevant expertise.</h2></div><a class="text-link" routerLink="/industries">Explore industries <span aria-hidden="true">↗</span></a></div>
      <p class="lead">Services designed for these types of organizations.</p>
      <div class="audience-grid">
        @for (audience of audiences; track audience.title) {
          <a class="audience-card" [routerLink]="audience.path"><span class="audience-icon" aria-hidden="true">{{audience.symbol}}</span><h3>{{audience.title}}</h3><p>{{audience.need}}</p><span class="text-link">{{audience.link}} <span aria-hidden="true">→</span></span></a>
        }
      </div>
    </section>
    <section class="engagement-section" aria-labelledby="engagement-heading">
      <div><span class="eyebrow">A clear way to get started</span><h2 id="engagement-heading">From your requirements<br>to the right support.</h2><p class="lead">Start with one service or discuss a broader managed IT scope.</p><a class="text-link" routerLink="/about">Meet your technology partner →</a></div>
      <ol class="engagement-steps">
        <li><h3>Share your priorities</h3><p>Tell us about your systems, users and the challenges you want to solve.</p></li>
        <li><h3>Agree the scope</h3><p>Define responsibilities, service levels and access approvals before work begins.</p></li>
        <li><h3>Keep progress visible</h3><p>Plan onboarding, escalation paths and service reporting together.</p></li>
      </ol>
    </section>
    <section class="project-cta"><div><span class="eyebrow">Let's talk about your next step</span><h2>What would you like<br>your IT to do better?</h2><p>Share your requirements. Let's explore a support scope that fits.</p></div><a class="btn" routerLink="/contact">Discuss your project <span aria-hidden="true">↗</span></a></section>`,
  styles: [`
    section{margin-top:64px}.editorial-hero{padding:40px 0;gap:40px}.enterprise-art{height:480px}#capabilities{margin-top:24px}.practice{padding:24px}.service-number{margin-bottom:26px}.practice h3{font-size:23px}.practice p{margin-bottom:20px}.sh h2{font-size:clamp(28px,3vw,40px)}
    .audience-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px;margin-top:24px}.audience-card{display:flex;flex-direction:column;padding:24px;border:1px solid var(--line);text-decoration:none;background:var(--surface-soft)}.audience-card:hover{border-color:var(--blue)}.audience-icon{color:var(--blue);font-size:26px;margin-bottom:14px}.audience-card h3{font-size:20px;letter-spacing:-.02em}.audience-card p{color:var(--muted);font-size:14px;line-height:1.7}.audience-card .text-link{margin-top:auto;font-size:12px}
    .engagement-section{display:grid;grid-template-columns:1fr 1fr;gap:56px;padding-top:48px;border-top:1px solid var(--line)}.engagement-section h2{font-size:clamp(28px,3vw,40px)}.engagement-steps{list-style:none;counter-reset:engagement;padding:0;margin:0}.engagement-steps li{position:relative;counter-increment:engagement;padding:0 0 20px 48px}.engagement-steps li::before{content:'0' counter(engagement);position:absolute;left:0;top:0;color:var(--blue);font-size:13px;font-weight:600}.engagement-steps h3{font-size:19px;letter-spacing:-.02em;margin:0 0 8px}.engagement-steps p{font-size:14px;color:var(--muted);margin:0}
    .project-cta{display:flex;align-items:center;justify-content:space-between;gap:32px;background:var(--surface-soft);padding:40px}.project-cta h2{font-size:clamp(28px,3vw,40px);margin-bottom:16px}.project-cta p{color:var(--muted);margin:0}.project-cta .btn{flex-shrink:0}.project-cta .eyebrow{margin-bottom:18px}
    @media(max-width:900px){.audience-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.engagement-section{gap:28px}}
    @media(max-width:650px){section{margin-top:44px}.editorial-hero{padding:24px 0;gap:24px}.enterprise-art{height:400px}.audience-grid{grid-template-columns:1fr}.engagement-section{grid-template-columns:1fr;padding-top:28px}.project-cta{padding:28px;align-items:flex-start;flex-direction:column}}
    .art-slide{position:absolute;inset:0;opacity:0;visibility:hidden;transform:translateX(20px);transition:opacity .6s ease,transform .6s ease,visibility .6s;pointer-events:none}
    .art-slide.active{opacity:1;visibility:visible;transform:translateX(0)}
    .art-slide .art-caption{bottom:82px}.art-slide svg{height:80%;top:0}
    .carousel-controls{position:absolute;bottom:20px;left:28px;right:28px;display:flex;align-items:center;gap:8px}
    .carousel-controls button{display:grid;place-items:center;min-width:36px;height:36px;padding:0 10px;border:1px solid #ffffff40;background:#102b35;color:#e3f5ff;font:12px "Segoe UI",sans-serif;cursor:pointer;border-radius:4px}
    .carousel-controls button:hover{background:#24536a}.carousel-controls button:focus-visible{outline:2px solid #a6e8ff;outline-offset:3px}
    .slide-dots{display:flex;gap:2px;margin-right:auto}.slide-dots button{border:0;background:transparent;min-width:28px;padding:0 7px}.slide-dots span{width:6px;height:6px;border-radius:50%;background:#77949f}.slide-dots .selected span{background:#fff;box-shadow:0 0 0 3px #ffffff25}
    @media(prefers-reduced-motion:reduce){.art-slide{transition:none;transform:none}}
    @media(max-width:650px){.art-slide .art-caption{bottom:76px}.art-slide .art-caption strong{font-size:22px}.carousel-controls{left:20px;right:20px;bottom:16px}}
  `]
})
export class HomeComponent implements OnInit, OnDestroy {
  activeSlide = 0;
  paused = false;
  hovered = false;
  private timer?: ReturnType<typeof setInterval>;
  slides = [
    {title:'THE CONNECTED ENTERPRISE', kicker:'FROM FOUNDATION TO FORWARD', line1:'Complex technology.', line2:'One connected partner.'},
    {title:'BANKING TECHNOLOGY', kicker:'SUPPORT FOR CRITICAL OPERATIONS', line1:'Every transaction matters.', line2:'Every detail counts.'},
    {title:'ENTERPRISE APPLICATIONS', kicker:'KEEP YOUR BUSINESS MOVING', line1:'Reliable applications.', line2:'Confident operations.'},
    {title:'CLOUD & INFRASTRUCTURE', kicker:'A CONNECTED FOUNDATION', line1:'Stronger infrastructure.', line2:'Ready for what comes next.'}
  ];
  ngOnInit() {
    this.paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.timer = setInterval(() => {
      if (!this.paused && !this.hovered && !document.hidden) this.activeSlide = (this.activeSlide + 1) % this.slides.length;
    }, 5000);
  }
  ngOnDestroy() { clearInterval(this.timer); }
  goTo(index: number) {
    this.paused = true;
    this.activeSlide = (index + this.slides.length) % this.slides.length;
  }
  audiences = [
    {title:'Banks & financial institutions',symbol:'◎',need:'Core banking, Finacle and operational support for business-critical systems.',path:'/banking',link:'Banking expertise'},
    {title:'Fintech & digital businesses',symbol:'↗',need:'Application monitoring, release coordination and integration troubleshooting.',path:'/apps',link:'Application support'},
    {title:'Enterprises & IT teams',symbol:'▦',need:'Database, middleware and infrastructure support alongside your internal team.',path:'/cloud',link:'Infrastructure services'},
    {title:'Growing businesses',symbol:'◇',need:'Practical help with employee devices, servers and everyday IT requests.',path:'/managed',link:'Managed IT services'}
  ];
  q = signal('');
  filtered = computed(() => CORE.filter(c => (c.h + ' ' + c.p).toLowerCase().includes(this.q().trim().toLowerCase())));
  practices = [
    {path:'/banking',symbol:'◎',title:'Banking technology',description:'Operational support for core banking, digital channels and financial applications.'},
    {path:'/apps',symbol:'▦',title:'Enterprise applications',description:'Keep business-critical applications stable, supported and well documented.'},
    {path:'/managed',symbol:'⌘',title:'Managed IT services',description:'Server administration, end-user support and service desk operations, connected.'},
    {path:'/cloud',symbol:'◈',title:'Cloud & infrastructure',description:'Support for the databases, middleware and infrastructure your business depends on.'}
  ];
}
