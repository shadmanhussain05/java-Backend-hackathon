import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../core/api.service';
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
        <p class="lead">Tell us what you run, where the pressure is, and what good looks like. We will come back with a focused support scope.</p>
      </div>
      <div class="cols">
        <div class="card">
          @if (status() === 'sent') {
            <span class="eyebrow">Message received</span>
            <h3>Thank you for reaching out.</h3>
            <p class="ok" role="status">Your enquiry has been received. Our team will review the details and get back to you.</p>
          } @else {
            <span class="eyebrow">Tell us a little more</span>
            <h3>What can we help you run better?</h3>
            <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
              <label for="name">Your name</label>
              <input id="name" formControlName="name" autocomplete="name" maxlength="100" required [attr.aria-invalid]="bad('name')" [attr.aria-describedby]="bad('name') ? 'name-error' : null">
              @if (bad('name')) { <p class="err" id="name-error">Enter your name.</p> }
              <label for="email">Work email</label>
              <input id="email" type="email" formControlName="email" autocomplete="email" maxlength="150" required [attr.aria-invalid]="bad('email')" [attr.aria-describedby]="bad('email') ? 'email-error' : null">
              @if (bad('email')) { <p class="err" id="email-error">Enter a valid email address.</p> }
              <label for="service">What do you need?</label>
              <select id="service" formControlName="service">
                @for (s of services; track s) { <option>{{ s }}</option> }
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
          <h3>A practical path to the right support model.</h3>
          <ul class="t">
            <li>We review your enquiry and the systems you run.</li>
            <li>We reply with a suggested support scope.</li>
            <li>We agree service levels and access approvals in writing.</li>
            <li>Support starts with regular service reporting.</li>
          </ul>
          <div class="note">Security-sensitive changes and production access are performed only with written authorization and approved change procedures.</div>
        </div>
      </div>
    </div>`
})
export class ContactComponent {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  services = SERVICES;
  status = signal<'idle' | 'sending' | 'sent' | 'error'>('idle');
  error = signal('');
  form = this.fb.nonNullable.group({
    name: ['', [Validators.required, Validators.maxLength(100)]],
    email: ['', [Validators.required, Validators.email, Validators.maxLength(150)]],
    service: [SERVICES[0], Validators.required],
    message: ['', [Validators.required, Validators.minLength(5), Validators.maxLength(2000)]],
    website: ['']
  });

  bad(c: 'name' | 'email' | 'message') { const x = this.form.controls[c]; return x.invalid && (x.touched || x.dirty); }

  submit() {
    if (this.status() === 'sending') return;
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { website, ...body } = this.form.getRawValue();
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
