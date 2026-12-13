import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs';
import { NAV, PAGES } from '../content';
import { CtaComponent } from './cta.component';
import { SERVICE_OFFERS } from '../service-offers';
import { BUSINESS_PROFILE } from '../business-profile';

@Component({
  selector: 'app-page',
  standalone: true,
  imports: [AsyncPipe, RouterLink, RouterLinkActive, CtaComponent],
  template: `
    @if (page$ | async; as page) {
      <div class="layout service-page">
        <aside>
          <h3>Explore capabilities</h3>
          @for (n of nav; track n.path) {
            <a [routerLink]="n.path" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">{{ n.label }}</a>
          }
        </aside>
        <div class="pg">
          <div class="phead">
            <div class="crumb"><a routerLink="/">Home</a> / {{ page.title }}</div>
            <span class="eyebrow">{{ page.slug === 'careers' ? 'Build your next chapter with us' : 'Nxt gen Innovation / expertise' }}</span>
            <h1>{{ page.title }}</h1>
            <p class="lead">{{ page.lead }}</p>
            <a class="btn" routerLink="/contact" [queryParams]="{kind: page.slug === 'careers' ? 'CAREERS' : 'SALES', service: offers[page.slug]?.service}">{{ page.slug === 'careers' ? 'Introduce yourself' : 'Discuss your requirements' }} <span aria-hidden="true">↗</span></a>
          </div>
          @if (page.cards) {
            <div class="grid">
              @for (c of page.cards; track c.h; let i = $index) {
                <div class="card"><div class="service-kicker"><span>{{ page.slug === 'careers' ? 'Career area' : 'Our expertise' }}</span><span>0{{ i + 1 }}</span></div><h3>{{ c.h }}</h3><p>{{ c.p }}</p></div>
              }
            </div>
          }
          @if (page.columns) {
            <div class="two">
              @for (col of page.columns; track col.h) {
                <div class="card"><span class="eyebrow">Service layer</span><h3>{{ col.h }}</h3><ul class="t">@for (i of col.items; track i) { <li>{{ i }}</li> }</ul></div>
              }
            </div>
          }
          @if (page.note) { <div class="note">{{ page.note }}</div> }
          @if (offers[page.slug]; as offer) {
            <section class="card" style="margin-top:32px"><span class="eyebrow">A practical starting point</span><h2>{{offer.title}}</h2><h3>Proposed deliverables</h3><ul class="t">@for (item of offer.deliverables; track item) {<li>{{item}}</li>}</ul><h3>Responsibilities &amp; boundaries</h3><p>{{offer.responsibilities}}</p><h3>How onboarding works</h3><p>{{offer.onboarding}}</p><div class="note">Pricing, timelines and service levels are confirmed after reviewing your requirements. No availability or response-time guarantee is implied.</div><a class="btn" routerLink="/contact" [queryParams]="{kind:'SALES',service:offer.service}">Request a proposal</a></section>
          }
          @if (page.slug === 'about' && profile.team.length) {
            <section><h2>Meet the team</h2><div class="grid">@for (person of profile.team; track person.name) {<article class="card"><h3>{{person.name}}</h3><span class="eyebrow">{{person.role}}</span><p>{{person.bio}}</p>@if (person.linkedinUrl) {<a [href]="person.linkedinUrl" target="_blank" rel="noopener noreferrer">LinkedIn profile</a>}</article>}</div></section>
          }
          @if (page.slug === 'careers') { <p><a class="btn" routerLink="/contact" [queryParams]="{kind:'CAREERS'}">Introduce yourself</a></p> }
        </div>
      </div>
      <app-cta />
    } @else {
      <div class="pg"><h1>Page not found</h1><p class="lead"><a routerLink="/">Go to the home page</a></p></div>
    }`
})
export class PageComponent {
  offers = SERVICE_OFFERS;
  profile = BUSINESS_PROFILE;
  nav = NAV;
  page$ = inject(ActivatedRoute).paramMap.pipe(map(p => PAGES.find(x => x.slug === p.get('slug'))));
}
