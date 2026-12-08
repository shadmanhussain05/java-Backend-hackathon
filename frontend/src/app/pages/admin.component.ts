import { Component, OnInit, inject, signal } from '@angular/core';
import { DatePipe } from '@angular/common';
import { Router } from '@angular/router';
import { ApiService, EnquiryRow } from '../core/api.service';
import { AuthService } from '../core/auth.service';

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [DatePipe],
  template: `
    <div class="pg">
      <div class="phead"><span class="eyebrow">Internal workspace</span><h1>Enquiries</h1><p class="lead">Messages sent through the website contact form, newest first.</p></div>
      <p><button class="btn alt sm" (click)="logout()">Sign out</button></p>
      <div class="wrap">
        <table>
          <thead><tr><th>Received</th><th>Name</th><th>Email</th><th>Service</th><th>Message</th><th></th></tr></thead>
          <tbody>
            @for (r of rows(); track r.id) {
              <tr>
                <td>{{ r.createdAt | date: 'dd MMM yyyy, HH:mm' }}</td><td>{{ r.name }}</td><td>{{ r.email }}</td>
                <td>{{ r.service }}</td><td>{{ r.message }}</td>
                <td><button class="btn alt sm" (click)="remove(r.id)">Delete</button></td>
              </tr>
            } @empty { <tr><td colspan="6">No enquiries yet.</td></tr> }
          </tbody>
        </table>
      </div>
    </div>`
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);
  private auth = inject(AuthService);
  private router = inject(Router);
  rows = signal<EnquiryRow[]>([]);

  ngOnInit() { this.api.listEnquiries().subscribe(r => this.rows.set(r)); }
  remove(id: number) {
    if (confirm('Delete this enquiry permanently?')) this.api.deleteEnquiry(id).subscribe(() => this.rows.update(a => a.filter(x => x.id !== id)));
  }
  logout() { this.auth.logout(); this.router.navigate(['/admin/login']); }
}
