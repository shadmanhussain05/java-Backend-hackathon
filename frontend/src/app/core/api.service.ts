import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface EnquiryForm { name: string; email: string; service: string; message: string; }
export interface EnquiryRow extends EnquiryForm { id: number; createdAt: string; }

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  sendEnquiry(f: EnquiryForm) { return this.http.post<{ status: string }>('/api/enquiries', f); }
  listEnquiries() { return this.http.get<EnquiryRow[]>('/api/admin/enquiries'); }
  deleteEnquiry(id: number) { return this.http.delete<void>(`/api/admin/enquiries/${id}`); }
}
