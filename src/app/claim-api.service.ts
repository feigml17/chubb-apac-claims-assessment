import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type ClaimStatus = 'SUBMITTED' | 'IN_REVIEW' | 'INFORMATION_REQUESTED' | 'APPROVED' | 'REJECTED';
export interface ClaimEvent { status: ClaimStatus; note: string; actor: string; at: string; }
export interface Claim {
  reference: string; claimantName: string; claimantEmail: string; market: string; currencyCode: string; incidentDate: string;
  description: string; claimedAmount: number; assignedOfficer?: string; status: ClaimStatus;
  informationRequest?: string; claimantResponse?: string; submittedAt: string; history: ClaimEvent[];
}
export interface NewClaim {
  claimantName: string; claimantEmail: string; market: string; incidentDate: string;
  description: string; claimedAmount: number;
}

@Injectable({ providedIn: 'root' })
export class ClaimApiService {
  private readonly http = inject(HttpClient);
  private readonly base = 'http://localhost:8080/api/claims';
  list(): Observable<Claim[]> { return this.http.get<Claim[]>(this.base); }
  get(reference: string): Observable<Claim> { return this.http.get<Claim>(`${this.base}/${encodeURIComponent(reference)}`); }
  create(input: NewClaim): Observable<Claim> { return this.http.post<Claim>(this.base, input); }
  assign(reference: string, officer: string): Observable<Claim> { return this.http.post<Claim>(`${this.base}/${reference}/assign`, { officer }); }
  requestInfo(reference: string, officer: string, question: string): Observable<Claim> {
    return this.http.post<Claim>(`${this.base}/${reference}/information-requests`, { officer, question });
  }
  respond(reference: string, response: string): Observable<Claim> {
    return this.http.post<Claim>(`${this.base}/${reference}/responses`, { response });
  }
  decide(reference: string, officer: string, reason: string, decision: 'approve' | 'reject'): Observable<Claim> {
    return this.http.post<Claim>(`${this.base}/${reference}/${decision}`, { officer, reason });
  }
}
