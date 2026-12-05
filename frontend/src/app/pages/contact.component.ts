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
        <div class="crumb">Home › Contact Us</div>
        <h1>Contact Us</h1>
        <p class="lead">Tell us what you run and what support you need. We will reply with a suggested scope.</p>
      </div>
      <div class="cols">
      <div class="card">
        @if (status() === 'sent') {
          <p class="ok">Thank you. Your enquiry has been received and we will get back to you.</p>
        } @else {
          <form [formGroup]="form" (ngSubmit)="submit()" novalidate>
            <label for="name">Your name</label>
            <input id="name" formControlName="name" autocomplete="name" maxlength="100">
            @if (bad('name')) { <p class="err">Enter your name.</p> }
            <label for="email">Work email</label>
            <input id="email" type="email" formControlName="email" autocomplete="email" maxlength="150">
            @if (bad('email')) { <p class="err">Enter a valid email address.</p> }
            <label for="service">What do you need?</label>
            <select id="service" formControlName="service">
              @for (s of services; track s) { <option>{{ s }}</option> }
            </select>
            <label for="message">How can we help?</label>
            <textarea id="message" rows="5" formControlName="message" maxlength="2000"></textarea>
            @if (bad('message')) { <p class="err">Write at least a few words (up to 2,000 characters).</p> }
            <input class="hp" tabindex="-1" autocomplete="off" aria-hidden="true" formControlName="website">
            <button class="btn" type="submit" [disabled]="status() === 'sending'">
              {{ status() === 'sending' ? 'Sending…' : 'Send enquiry' }}
            </button>
            @if (status() === 'error') { <p class="err">{{ error() }}</p> }
          </form>
        }
      </div>
      <div class="card">
        <h3>What happens next</h3>
        <ul class="t">
          <li>We review your enquiry and the systems you run.</li>
          <li>We reply with a suggested support scope.</li>
          <li>We agree service levels and access approvals in writing.</li>
          <li>Support starts, with regular service reports.</li>
        </ul>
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
    website: ['']   // honeypot: real visitors never see or fill this
  });

  bad(c: 'name' | 'email' | 'message') { const x = this.form.controls[c]; return x.invalid && (x.touched || x.dirty); }

  submit() {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    const { website, ...body } = this.form.getRawValue();
    if (website) { this.status.set('sent'); return; }   // bot: pretend success, store nothing
    this.status.set('sending');
    this.api.sendEnquiry(body).subscribe({
      next: () => this.status.set('sent'),
      error: e => {
        this.error.set(e.status === 429 ? 'Too many attempts. Please wait a few minutes and try again.' : 'We could not send your enquiry. Please check the details and try again.');
        this.status.set('error');
      }
    });
  }
}
