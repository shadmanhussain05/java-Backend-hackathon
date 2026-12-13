import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export type EnquiryKind = 'SALES' | 'CAREERS' | 'SUPPORT';
export type LeadStatus = 'NEW' | 'CONTACTED' | 'PROPOSAL' | 'WON' | 'LOST';
export interface EnquiryForm { name: string; email: string; service: string; message: string; kind?: EnquiryKind; }
export interface LeadUpdate { status: LeadStatus; followUpAt: string | null; notes: string; }
export interface EnquiryRow extends EnquiryForm { id: number; createdAt: string; status?: LeadStatus; followUpAt?: string | null; notes?: string; notificationStatus?: string; }

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  sendEnquiry(f: EnquiryForm) { return this.http.post<{ status: string }>('/api/enquiries', f); }
  listEnquiries() { return this.http.get<EnquiryRow[]>('/api/admin/enquiries'); }
  updateEnquiry(id: number, update: LeadUpdate) { return this.http.patch<EnquiryRow>(`/api/admin/enquiries/${id}`, update); }
  deleteEnquiry(id: number) { return this.http.delete<void>(`/api/admin/enquiries/${id}`); }
}
