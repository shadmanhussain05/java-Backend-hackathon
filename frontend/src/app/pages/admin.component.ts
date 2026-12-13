import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { ApiService, EnquiryRow, LeadStatus } from '../core/api.service';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [DatePipe, FormsModule],
  template: `
    <div class="pg">
      <div class="phead"><span class="eyebrow">Internal workspace</span><h1>Enquiries</h1><p class="lead">Track conversations, proposals and follow-ups. Showing the latest 500 enquiries.</p></div>
      <p><button class="btn alt sm" (click)="logout()">Sign out</button></p>
      <div class="lead-toolbar">
        <label>Enquiry type <select [ngModel]="kindFilter()" (ngModelChange)="kindFilter.set($event)"><option value="ALL">All types</option><option value="SALES">Sales</option><option value="CAREERS">Careers</option><option value="SUPPORT">Support</option></select></label>
        <label>Stage <select [ngModel]="stageFilter()" (ngModelChange)="stageFilter.set($event)"><option value="ALL">All stages</option>@for (stage of stages; track stage) {<option [value]="stage">{{stage}}</option>}</select></label>
        <label><input type="checkbox" [ngModel]="dueOnly()" (ngModelChange)="dueOnly.set($event)"> Follow-ups due</label>
        <button class="btn alt sm" (click)="load()" [disabled]="loading()">Refresh</button>
      </div>
      <p class="form-hint">Follow-up reminders appear here when due; they are not calendar or email reminders. Times use your device's timezone. Email status reports SMTP handoff, not inbox delivery.</p>
      @if (error()) { <p class="err" role="alert">{{error()}}</p> }
      @if (notice()) { <p class="ok" role="status">{{notice()}}</p> }
      @if (loading()) { <p role="status">Loading enquiries...</p> }
      <div class="wrap">
        <table>
          <thead><tr><th>Received / type</th><th>Contact</th><th>Service / message</th><th>Follow-up</th><th>Actions</th></tr></thead>
          <tbody>
            @for (r of filtered(); track r.id) {
              <tr>
                <td>#{{r.id}}<br>{{ r.createdAt | date: 'dd MMM yyyy, HH:mm' }}<br><strong>{{r.kind || (r.service === 'Careers' ? 'CAREERS' : 'SALES')}}</strong><br><small>Email: {{r.notificationStatus || 'DISABLED'}}</small></td>
                <td>{{ r.name }}<br><a [href]="'mailto:' + r.email">{{ r.email }}</a></td>
                <td><strong>{{ r.service }}</strong><p class="enquiry-message">{{ r.message }}</p></td>
                <td>{{r.status || 'NEW'}}
                  @if (r.followUpAt) { <p [class.err]="isDue(r)">{{r.followUpAt | date:'dd MMM yyyy, HH:mm'}} @if (isDue(r)) {<strong> — Due</strong>}</p> }
                  @if (r.notes) { <p class="enquiry-message">{{r.notes}}</p> }
                </td>
                <td><button class="btn sm" (click)="edit(r)">Update</button> <button class="btn alt sm" [disabled]="deleting() === r.id" (click)="remove(r.id)">Delete</button></td>
              </tr>
            } @empty { <tr><td colspan="5">{{loading() ? 'Loading...' : 'No matching enquiries.'}}</td></tr> }
          </tbody>
        </table>
      </div>
      @if (editingId() !== null) {
        <section class="card lead-editor" aria-labelledby="edit-heading">
          <h2 id="edit-heading">Update enquiry #{{editingId()}}</h2>
          <form (ngSubmit)="save()">
            <label for="lead-stage">Stage</label><select id="lead-stage" name="stage" [(ngModel)]="draft.status">@for (stage of stages; track stage) {<option [value]="stage">{{stage}}</option>}</select>
            <label for="lead-date">Next follow-up (local time, optional)</label><input id="lead-date" type="datetime-local" name="date" [(ngModel)]="draft.followUpAt">
            <label for="lead-notes">Internal notes</label><textarea id="lead-notes" name="notes" rows="4" maxlength="2000" [(ngModel)]="draft.notes"></textarea>
            <p class="form-hint">Do not store passwords or sensitive customer data in notes.</p>
            <div><button class="btn" [disabled]="saving()" type="submit">{{saving() ? 'Saving...' : 'Save changes'}}</button> <button class="btn alt" type="button" [disabled]="saving()" (click)="editingId.set(null)">Cancel</button></div>
          </form>
        </section>
      }
    </div>`,
  styles: [`
    .lead-toolbar{display:flex;gap:16px;flex-wrap:wrap;align-items:center;margin-bottom:18px}.lead-toolbar select{background:var(--surface-soft);color:var(--ink);border:1px solid var(--line);padding:8px}.lead-toolbar label{font-size:13px}.enquiry-message{white-space:pre-wrap;overflow-wrap:anywhere;min-width:180px;max-width:360px;font-size:13px;margin:8px 0}td{vertical-align:top;overflow-wrap:anywhere}td .btn{margin-bottom:8px}.lead-editor{margin-top:28px;max-width:700px}.lead-editor h2{font-size:26px}
  `]
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  rows = signal<EnquiryRow[]>([]);
  stages: LeadStatus[] = ['NEW', 'CONTACTED', 'PROPOSAL', 'WON', 'LOST'];
  kindFilter = signal('ALL'); stageFilter = signal('ALL'); dueOnly = signal(false);
  loading = signal(false); saving = signal(false); deleting = signal<number | null>(null);
  error = signal(''); notice = signal(''); editingId = signal<number | null>(null);
  draft = { status: 'NEW' as LeadStatus, followUpAt: '', notes: '' };
  filtered = computed(() => this.rows().filter(r =>
    (this.kindFilter() === 'ALL' || (r.kind || (r.service === 'Careers' ? 'CAREERS' : 'SALES')) === this.kindFilter()) &&
    (this.stageFilter() === 'ALL' || (r.status || 'NEW') === this.stageFilter()) && (!this.dueOnly() || this.isDue(r))));

  ngOnInit() { this.load(); }
  load() {
    this.loading.set(true); this.error.set('');
    this.api.listEnquiries().subscribe({next: r => {this.rows.set(r); this.loading.set(false);}, error: () => {this.loading.set(false); this.error.set('Could not load enquiries. Please retry.');}});
  }
  isDue(r: EnquiryRow) { return !!r.followUpAt && !['WON', 'LOST'].includes(r.status || 'NEW') && Date.parse(r.followUpAt) <= Date.now(); }
  edit(r: EnquiryRow) {
    this.editingId.set(r.id); this.notice.set('');
    const date = r.followUpAt ? new Date(r.followUpAt) : null;
    this.draft = {status: r.status || 'NEW', notes: r.notes || '', followUpAt: date ? new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0,16) : ''};
    setTimeout(() => document.getElementById('lead-stage')?.focus());
  }
  save() {
    const id = this.editingId();
    if (id === null || this.saving()) return;
    const date = this.draft.followUpAt ? new Date(this.draft.followUpAt) : null;
    if (date && !Number.isFinite(date.getTime())) {this.error.set('Please enter a valid follow-up date.'); return;}
    this.saving.set(true); this.error.set('');
    this.api.updateEnquiry(id, {status:this.draft.status, notes:this.draft.notes, followUpAt:date?.toISOString() || null}).subscribe({
      next: row => {this.rows.update(rows => rows.map(r => r.id === id ? row : r)); this.saving.set(false); this.editingId.set(null); this.notice.set('Enquiry updated.');},
      error: () => {this.saving.set(false); this.error.set('Could not save the enquiry. Your edits are still here; please retry.');}
    });
  }
  remove(id: number) {
    if (!confirm('Delete this enquiry permanently?')) return;
    this.deleting.set(id); this.error.set('');
    this.api.deleteEnquiry(id).subscribe({next: () => {this.rows.update(a => a.filter(x => x.id !== id)); this.deleting.set(null); if (this.editingId() === id) this.editingId.set(null);}, error: () => {this.deleting.set(null); this.error.set('Could not delete the enquiry. Please retry.');}});
  }
  logout() { this.auth.logout(); this.router.navigate(['/admin/login']); }
}
