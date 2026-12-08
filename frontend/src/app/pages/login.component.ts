import { Component, inject, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [ReactiveFormsModule],
  template: `
    <div class="pg">
      <div class="phead"><span class="eyebrow">Internal workspace</span><h1>Staff login</h1><p class="lead">Access the enquiry workspace for Nxt gen Innovation.</p></div>
      <div class="card" style="max-width:420px;margin-top:18px">
        <form [formGroup]="form" (ngSubmit)="submit()">
          <label for="u">Username</label>
          <input id="u" formControlName="username" autocomplete="username">
          <label for="p">Password</label>
          <input id="p" type="password" formControlName="password" autocomplete="current-password">
          <button class="btn" type="submit" [disabled]="form.invalid || busy()">Sign in</button>
          @if (error()) { <p class="err">{{ error() }}</p> }
        </form>
      </div>
    </div>`
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);
  busy = signal(false);
  error = signal('');
  form = this.fb.nonNullable.group({ username: ['', Validators.required], password: ['', Validators.required] });

  submit() {
    const { username, password } = this.form.getRawValue();
    this.busy.set(true); this.error.set('');
    this.auth.login(username, password).subscribe({
      next: () => this.router.navigate(['/admin']),
      error: e => {
        this.busy.set(false);
        this.error.set(e.status === 429 ? 'Too many attempts. Wait a few minutes and try again.' : 'Sign-in failed. Check your username and password.');
      }
    });
  }
}
