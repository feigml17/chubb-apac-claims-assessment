import { Component, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Claim, ClaimApiService, ClaimStatus, NewClaim } from './claim-api.service';

@Component({
  selector: 'app-root', standalone: true, imports: [FormsModule],
  template: `
    <header class="topbar"><a class="brand" href="#" (click)="view='claimant'; $event.preventDefault()"><span class="brand-mark">C</span> claims<span class="brand-apac">APAC</span></a><span class="demo-label">ASSESSMENT DEMO</span></header>
    <main class="shell">
      <section class="intro"><div class="eyebrow">MOTOR & PROPERTY CLAIMS</div><h1>Claims, with a clearer path forward.</h1><p>Submit an incident or keep track of the next step in your claim.</p></section>
      <nav class="tabs" aria-label="Application view">
        <button [class.active]="view==='claimant'" (click)="view='claimant'; message=''">Claimant portal</button>
        <button [class.active]="view==='staff'" (click)="view='staff'; refresh()">Claims workspace</button>
      </nav>
      @if (message) { <div class="notice" role="status">{{message}}</div> }
      @if (view === 'claimant') {
        <div class="columns">
          <section class="card"><div class="card-heading"><div><div class="eyebrow">START HERE</div><h2>Report an incident</h2></div><span class="step">01</span></div>
            <form (ngSubmit)="submitClaim()">
              <label>Your name<input name="claimantName" [(ngModel)]="draft.claimantName" required></label>
              <label>Email address<input name="claimantEmail" type="email" [(ngModel)]="draft.claimantEmail" required></label>
              <div class="form-row"><label>Market<select name="market" [(ngModel)]="draft.market"><option>Singapore</option><option>Hong Kong</option><option>Australia</option><option>Malaysia</option><option>Thailand</option><option>Indonesia</option></select></label><label>Incident date<input name="incidentDate" type="date" [(ngModel)]="draft.incidentDate" required></label></div>
              <label>What happened?<textarea name="description" rows="3" [(ngModel)]="draft.description" required></textarea></label>
              <label>Estimated amount (SGD)<input name="claimedAmount" type="number" min="0.01" step="0.01" [(ngModel)]="draft.claimedAmount" required></label>
              <button class="primary" type="submit" [disabled]="busy">{{busy ? 'Submitting…' : 'Submit claim'}} <span>→</span></button>
            </form>
          </section>
          <section class="card track-card"><div class="card-heading"><div><div class="eyebrow">CLAIM STATUS</div><h2>Track your claim</h2></div><span class="step">02</span></div>
            <p class="helper">Enter your claim reference to see its current status and history.</p>
            <form class="lookup" (ngSubmit)="lookup()"><input aria-label="Claim reference" name="lookupRef" placeholder="e.g. CLM-DEMO01" [(ngModel)]="lookupRef" required><button class="secondary" type="submit">Look up</button></form>
            @if (selected) {
              <div class="claim-summary">
                <div class="summary-top"><strong>{{selected.reference}}</strong><span class="badge" [attr.data-status]="selected.status">{{label(selected.status)}}</span></div>
                <h3>{{selected.description}}</h3><p>{{selected.market}} · {{selected.incidentDate}} · {{money(selected.claimedAmount)}}</p>
                @if (selected.status === 'INFORMATION_REQUESTED') {
                  <div class="request-box"><b>More information requested</b><p>{{selected.informationRequest}}</p><form (ngSubmit)="sendResponse()"><textarea name="claimantResponse" rows="2" [(ngModel)]="claimantResponse" placeholder="Add your response" required></textarea><button class="secondary" type="submit">Send information</button></form></div>
                }
                <div class="timeline"><h4>Activity</h4>@for (event of selected.history; track event.at) { <div class="event"><i></i><div><b>{{event.note}}</b><small>{{event.actor}} · {{dateTime(event.at)}}</small></div></div> }</div>
              </div>
            }
          </section>
        </div>
      } @else {
        <section class="staff-panel"><div class="staff-title"><div><div class="eyebrow">TEAM OVERVIEW</div><h2>Claims queue</h2><p>Review incoming claims and move each case to its next step.</p></div><button class="secondary" (click)="refresh()">↻ Refresh</button></div>
          <div class="metrics"><div class="metric"><span>Open claims</span><b>{{openCount}}</b></div><div class="metric"><span>Claimed exposure</span><b>{{money(exposure)}}</b></div><div class="metric"><span>Awaiting information</span><b>{{infoCount}}</b></div></div>
          <div class="queue-head"><span>CLAIM</span><span>CLAIMANT</span><span>MARKET</span><span>AMOUNT</span><span>STATUS</span><span>NEXT ACTION</span></div>
          @for (claim of claims; track claim.reference) { <article class="queue-row"><div><b>{{claim.reference}}</b><small>{{claim.incidentDate}}</small></div><div>{{claim.claimantName}}<small>{{claim.claimantEmail}}</small></div><div>{{claim.market}}</div><div>{{money(claim.claimedAmount)}}</div><div><span class="badge" [attr.data-status]="claim.status">{{label(claim.status)}}</span></div><div class="actions">
            @if (claim.status === 'SUBMITTED') { <button class="tiny primary" (click)="assign(claim)">Take claim</button> }
            @if (claim.status === 'IN_REVIEW') { <button class="tiny secondary" (click)="requestInfo(claim)">Request info</button><button class="tiny primary" (click)="decide(claim,'approve')">Approve</button><button class="tiny danger" (click)="decide(claim,'reject')">Reject</button> }
            @if (claim.status === 'INFORMATION_REQUESTED') { <span class="waiting">Waiting for claimant</span> }
            @if (claim.status === 'APPROVED' || claim.status === 'REJECTED') { <span class="waiting">Decision recorded</span> }
          </div></article> } @empty { <p class="empty">No claims yet. Refresh to load the queue.</p> }
          <p class="footnote">Exposure is the sum of requested amounts for open claims. It is not an approved liability estimate.</p>
        </section>
      }
      <footer>Chubb APAC · Claims service demonstration <span>Reference workflow only</span></footer>
    </main>
  `
})
export class AppComponent {
  private readonly api = inject(ClaimApiService);
  view: 'claimant' | 'staff' = 'claimant';
  claims: Claim[] = [];
  selected?: Claim;
  lookupRef = '';
  claimantResponse = '';
  busy = false;
  message = '';
  draft: NewClaim = { claimantName: '', claimantEmail: '', market: 'Singapore', incidentDate: '', description: '', claimedAmount: 0 };
  readonly officer = 'Alex Morgan';

  get openCount(): number { return this.claims.filter(c => !['APPROVED', 'REJECTED'].includes(c.status)).length; }
  get infoCount(): number { return this.claims.filter(c => c.status === 'INFORMATION_REQUESTED').length; }
  get exposure(): number { return this.claims.filter(c => !['APPROVED', 'REJECTED'].includes(c.status)).reduce((sum, c) => sum + Number(c.claimedAmount), 0); }
  refresh(): void { this.api.list().subscribe({ next: claims => this.claims = claims, error: () => this.message = 'Could not reach the API. Start the backend on port 8080.' }); }
  submitClaim(): void { this.busy = true; this.api.create(this.draft).subscribe({ next: claim => { this.busy = false; this.selected = claim; this.lookupRef = claim.reference; this.message = `Claim submitted. Save this reference: ${claim.reference}`; this.draft = { claimantName: '', claimantEmail: '', market: 'Singapore', incidentDate: '', description: '', claimedAmount: 0 }; }, error: err => { this.busy = false; this.message = err?.error?.detail ?? 'Claim could not be submitted. Check the fields and try again.'; } }); }
  lookup(): void { this.api.get(this.lookupRef.trim()).subscribe({ next: claim => { this.selected = claim; this.message = ''; }, error: () => { this.selected = undefined; this.message = 'No claim found for that reference.'; } }); }
  assign(claim: Claim): void { this.run(this.api.assign(claim.reference, this.officer), 'Claim assigned to you.'); }
  requestInfo(claim: Claim): void { const question = window.prompt('What information should the claimant provide?'); if (question?.trim()) this.run(this.api.requestInfo(claim.reference, this.officer, question.trim()), 'Information request sent.'); }
  decide(claim: Claim, decision: 'approve' | 'reject'): void { const reason = window.prompt(`Reason for ${decision}?`); if (reason?.trim()) this.run(this.api.decide(claim.reference, this.officer, reason.trim(), decision), `Claim ${decision}d.`); }
  sendResponse(): void { if (!this.selected) return; this.run(this.api.respond(this.selected.reference, this.claimantResponse), 'Additional information sent.'); this.claimantResponse = ''; }
  private run(request: import('rxjs').Observable<Claim>, success: string): void { request.subscribe({ next: () => { this.message = success; this.refresh(); if (this.selected) this.lookup(); }, error: err => this.message = err?.error?.detail ?? 'That action could not be completed.' }); }
  label(status: ClaimStatus): string { return ({ SUBMITTED: 'Submitted', IN_REVIEW: 'In review', INFORMATION_REQUESTED: 'Info requested', APPROVED: 'Approved', REJECTED: 'Rejected' })[status]; }
  money(amount: number): string { return new Intl.NumberFormat('en-SG', { style: 'currency', currency: 'SGD', maximumFractionDigits: 0 }).format(amount); }
  dateTime(value: string): string { return new Date(value).toLocaleString(); }
}
