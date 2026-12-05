import { Component, inject } from '@angular/core';
import { AsyncPipe } from '@angular/common';
import { ActivatedRoute, RouterLink, RouterLinkActive } from '@angular/router';
import { map } from 'rxjs';
import { NAV, PAGES } from '../content';
import { CtaComponent } from './cta.component';

@Component({
  selector: 'app-page',
  standalone: true,
  imports: [AsyncPipe, RouterLink, RouterLinkActive, CtaComponent],
  template: `
    @if (page$ | async; as page) {
      <div class="layout">
        <aside>
          <h3>Explore</h3>
          @for (n of nav; track n.path) {
            <a [routerLink]="n.path" routerLinkActive="on" [routerLinkActiveOptions]="{ exact: true }">{{ n.label }}</a>
          }
        </aside>
        <div class="pg">
          <div class="phead">
            <div class="crumb">Home › {{ page.title }}</div>
            <h1>{{ page.title }}</h1>
            <p class="lead">{{ page.lead }}</p>
          </div>
          @if (page.cards) {
            <div class="grid">
              @for (c of page.cards; track c.h) { <div class="card"><h3>{{ c.h }}</h3><p>{{ c.p }}</p></div> }
            </div>
          }
          @if (page.columns) {
            <div class="two">
              @for (col of page.columns; track col.h) {
                <div class="card"><h3>{{ col.h }}</h3><ul class="t">@for (i of col.items; track i) { <li>{{ i }}</li> }</ul></div>
              }
            </div>
          }
          @if (page.note) { <div class="note">{{ page.note }}</div> }
        </div>
      </div>
      <app-cta />
    } @else {
      <div class="pg"><h1>Page not found</h1><p class="lead"><a routerLink="/">Go to the home page</a></p></div>
    }`
})
export class PageComponent {
  nav = NAV;
  page$ = inject(ActivatedRoute).paramMap.pipe(map(p => PAGES.find(x => x.slug === p.get('slug'))));
}
