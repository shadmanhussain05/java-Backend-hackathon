import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { ApiService, EnquiryKind } from '../core/api.service';
import { BUSINESS_PROFILE } from '../business-profile';
import { SERVICES } from '../content';

@Component({
  selector: 'app-contact',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="pg">
      <div class="phead">
        <div class="crumb">Home / Contact Us</div>
        <span class="eyebrow">Start a conversation</span>
        <h1>Let's make your technology estate easier to run.</h1>
        <p class="lead">Discuss a project, introduce yourself for a career opportunity, or send an existing-customer request. Choose the right enquiry type below.</p>
      </div>
      <div class="cols">
        <div class="card">
          @if (status() === 'sent') {
            <span class="eyebrow">Message received</span>
            <h3>Thank you for reaching out.</h3>
            <p class="ok" role="status">Your enquiry has been received. Our team will review the details and get back to you.</p>
          } @else {
            <span class="eyebrow">Tell us a little more</span>
            <h3>How can we help?</h3>
            <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <label for="kind">I'm contacting you about</label>
              <select id="kind" formControlName="kind" (change)="changeKind()">
                <option value="SALES">A project or service enquiry</option><option value="CAREERS">A career opportunity</option><option value="SUPPORT">Existing-customer support</option>
              </select>
              @if (form.controls.kind.value === 'SUPPORT') { <p class="form-hint">For urgent incidents, use the escalation channel agreed in your support contract. This form is not an emergency support channel.</p> }
              @if (form.controls.kind.value === 'CAREERS') { <p class="form-hint">Share your skills and a professional profile link. Do not send identity documents. Our team will confirm whether a suitable role is available.</p> }
              <label for="name">Your name</label>
              <input id="name" formControlName="name" autocomplete="name" maxlength="100" required [attr.aria-invalid]="bad('name')" [attr.aria-describedby]="bad('name') ? 'name-error' : null">
              @if (bad('name')) { <p class="err" id="name-error">Enter your name.</p> }
              <label for="email">{{form.controls.kind.value === 'CAREERS' ? 'Email address' : 'Work email'}}</label>
              <input id="email" type="email" formControlName="email" autocomplete="email" maxlength="150" required [attr.aria-invalid]="bad('email')" [attr.aria-describedby]="bad('email') ? 'email-error' : null">
              @if (bad('email')) { <p class="err" id="email-error">Enter a valid email address.</p> }
              <label for="service">What do you need?</label>
              <select id="service" formControlName="service">
                @for (s of services; track s) { <option [value]="s">{{ s }}</option> }
              </select>
              <label for="message">How can we help?</label>
              <textarea id="message" rows="5" formControlName="message" maxlength="2000" required [attr.aria-invalid]="bad('message')" [attr.aria-describedby]="bad('message') ? 'message-hint message-error' : 'message-hint'"></textarea>
              <p class="form-hint" id="message-hint">Please do not include passwords, account numbers or confidential customer information.</p>
              @if (bad('message')) { <p class="err" id="message-error">Write at least a few words (up to 2,000 characters).</p> }
              <input class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" formControlName="website">
              <button class="btn" type="submit" [disabled]="status() === 'sending'">
                {{ status() === 'sending' ? 'Sending...' : 'Send enquiry' }}
              </button>
              @if (status() === 'error') { <p class="err" role="alert">{{ error() }}</p> }
            </form>
          }
        </div>
        <div class="card">
          <span class="eyebrow">What happens next</span>
          <h3>{{form.controls.kind.value === 'CAREERS' ? 'Start a career conversation.' : form.controls.kind.value === 'SUPPORT' ? 'Help us understand the issue.' : 'A practical path to the right support model.'}}</h3>
          @if (form.controls.kind.value === 'SALES') {
          <ul class="t">
            <li>We review your enquiry and the systems you run.</li>
            <li>We reply with a suggested support scope.</li>
            <li>We agree service levels and access approvals in writing.</li>
            <li>Support starts with regular service reporting.</li>
          </ul>
          } @else if (form.controls.kind.value === 'CAREERS') {
            <p>We will review your experience against available opportunities. Submitting an enquiry does not guarantee an interview or a current vacancy.</p>
          } @else {
            <p>Include your organization, affected service and business impact. Do not include credentials or customer records. Response arrangements depend on your existing agreement.</p>
          }
          @if (profile.email || profile.phone || profile.location || profile.linkedinUrl) {
            <div class="note"><strong>Contact details</strong>
              @if (profile.email) { <p><a [href]="'mailto:' + profile.email">{{profile.email}}</a></p> }
              @if (profile.phone) { <p><a [href]="'tel:' + profile.phone">{{profile.phone}}</a></p> }
              @if (profile.location) { <p>{{profile.location}}</p> }
              @if (profile.linkedinUrl) { <p><a [href]="profile.linkedinUrl" target="_blank" rel="noopener noreferrer">Company LinkedIn</a></p> }
            </div>
          }
          @if (profile.bookingUrl && form.controls.kind.value === 'SALES') { <p><a class="btn" [href]="profile.bookingUrl" target="_blank" rel="noopener noreferrer">Book a discovery call</a></p> }
          <div class="note">Security-sensitive changes and production access are performed only with written authorization and approved change procedures.</div>
        </div>
      </div>
    </div>`
})
export class ContactComponent {
  profile = BUSINESS_PROFILE;
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  services = SERVICES;
  status = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');
  error = signal('');
  form = this.fb.nonNullable.group({
    kind: ['SALES' as EnquiryKind, Validators.required],
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    service: [SERVICES[0], Validators.required],
    message: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(2000)]],
    website: ['']
  });

  constructor() {
    inject(ActivatedRoute, { optional: true })?.queryParamMap.pipe(takeUntilDestroyed()).subscribe(params => {
      const kind = params.get('kind');
      if (kind === 'SALES' || kind === 'CAREERS' || kind === 'SUPPORT') this.form.controls.kind.setValue(kind);
      const service = params.get('service');
      if (service && SERVICES.includes(service)) this.form.controls.service.setValue(service);
      this.changeKind();
    });
  }

  changeKind() {
    if (this.form.controls.kind.value === 'CAREERS') this.form.controls.service.setValue('Careers');
    else if (this.form.controls.service.value === 'Careers') this.form.controls.service.setValue(SERVICES[0]);
  }

  bad(c: 'name' | 'email' | 'message') { const x = this.form.controls[c]; return x.invalid && (x.touched || x.dirty); }

  submit() {
    if (this.status() === 'sending') return;
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { website, ...body } = this.form.getRawValue();
    if (body.kind === 'CAREERS' || body.service === 'Careers') { body.kind = 'CAREERS'; body.service = 'Careers'; }
    if (website) { this.status.set('sent'); return; }
    this.status.set('sending');
    this.api.sendEnquiry(body).subscribe({
      next: () => this.status.set('sent'),
      error: e => {
        this.error.set(e.status === 429 ? 'Too many attempts. Please wait a few minutes and try again.'
          : e.status === 0 || e.status >= 500 ? 'Our enquiry service is temporarily unavailable. Your message has not been sent. Please try again shortly.'
          : e.status === 403 ? 'The enquiry service could not accept this website address. Please contact the site administrator.'
          : 'Please check your name, email and message, then try again.');
        this.status.set('error');
      }
    });
  }
}
