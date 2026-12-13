import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';
import { SERVICE_OFFERS } from '../service-offers';

@Component({
  selector: 'app-engagements', standalone: true, imports: [RouterLink],
  template: `
    <div class="pg">
      <div class="phead"><div class="crumb"><a routerLink="/">Home</a> / Engagement examples</div><span class="eyebrow">Explore a possible engagement</span><h1>See how your requirements could become a support plan.</h1><p class="lead">Illustrative scenarios—not client case studies, completed projects or measured results. Every engagement needs a separate scope and capability review.</p></div>
      <div class="grid">
        @for (example of examples; track example.title) {
          <article class="card"><span class="eyebrow">Illustrative scenario</span><h2>{{example.title}}</h2><h3>The requirement</h3><p>{{example.problem}}</p><h3>Proposed approach</h3><p>{{example.approach}}</p><h3>Proposed deliverable</h3><p>{{example.deliverable}}</p><a class="text-link" [routerLink]="'/' + example.slug">Explore related services →</a></article>
        }
      </div>
      <section><span class="eyebrow">Clear offers, agreed scope</span><h2>Choose a starting point.</h2><div class="two">
        @for (offer of offers; track offer.slug) {
          <article class="card"><h3>{{offer.title}}</h3><ul class="t">@for (item of offer.deliverables; track item) {<li>{{item}}</li>}</ul><p>{{offer.onboarding}}</p><a class="text-link" [routerLink]="'/' + offer.slug">Scope &amp; responsibilities →</a></article>
        }
      </div></section>
      <div class="band"><span class="tag">Your requirements come first</span><h2>Tell us what you need to improve.</h2><p>We will discuss fit, deliverables and access requirements before agreeing any work.</p><a class="btn" routerLink="/contact" [queryParams]="{kind:'SALES'}">Request a proposal</a></div>
    </div>`,
  styles: [`.card h2{font-size:25px}.card h3{font-size:15px;letter-spacing:0;margin:22px 0 8px}.card .text-link{display:inline-block;margin-top:20px}`]
})
export class EngagementsComponent {
  offers = Object.entries(SERVICE_OFFERS).filter(([slug]) => slug !== 'finacle').map(([slug, offer]) => ({slug, ...offer}));
  examples = [
    {title:'Recurring application incidents', slug:'apps', problem:'An internal team needs a clearer way to investigate repeated application failures.', approach:'Review available logs, dependencies and escalation ownership within an agreed assessment scope.', deliverable:'An incident-pattern summary, prioritized recommendations and a draft support runbook.'},
    {title:'Growing employee IT demand', slug:'managed', problem:'A growing business needs consistent handling of device and user-support requests.', approach:'Agree covered assets, triage rules, access approvals and escalation contacts.', deliverable:'A service catalogue, onboarding checklist and reporting template for the proposed helpdesk.'},
    {title:'Infrastructure handover gaps', slug:'cloud', problem:'A team wants better visibility of database, middleware and backup responsibilities.', approach:'Review the approved inventory, monitoring coverage and available recovery documentation.', deliverable:'An ownership matrix, gap register and agreed maintenance recommendations.'}
  ];
}
