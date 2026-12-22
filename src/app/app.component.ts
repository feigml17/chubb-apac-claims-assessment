import { Component, inject } from '@angular/core';
import { FormsModule, NgForm } from '@angular/forms';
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
      @if (message) { <div class="notice" [class.notice-error]="messageIsError" role="status" [attr.aria-live]="messageIsError ? 'assertive' : 'polite'">{{message}}</div> }
      @if (view === 'claimant') {
        <div class="columns">
          <section class="card"><div class="card-heading"><div><div class="eyebrow">START HERE</div><h2>Report an incident</h2></div><span class="step">01</span></div>
            <form #claimForm="ngForm" novalidate (ngSubmit)="submitClaim(claimForm)">
              <label [class.field-invalid]="name.invalid && (name.touched || claimForm.submitted)">Your name
                <input #name="ngModel" name="claimantName" [(ngModel)]="draft.claimantName" required [attr.aria-invalid]="name.invalid && (name.touched || claimForm.submitted)" [attr.aria-describedby]="name.invalid && (name.touched || claimForm.submitted) ? 'claimant-name-error' : null">
                @if (name.invalid && (name.touched || claimForm.submitted)) { <small class="field-error" id="claimant-name-error">Enter your name.</small> }
              </label>
              <label [class.field-invalid]="email.invalid && (email.touched || claimForm.submitted)">Email address
                <input #email="ngModel" name="claimantEmail" type="email" [(ngModel)]="draft.claimantEmail" required email [attr.aria-invalid]="email.invalid && (email.touched || claimForm.submitted)" [attr.aria-describedby]="email.invalid && (email.touched || claimForm.submitted) ? 'claimant-email-error' : null">
                @if (email.invalid && (email.touched || claimForm.submitted)) { <small class="field-error" id="claimant-email-error">Enter a valid email address.</small> }
              </label>
              <div class="form-row">
                <label>Market<select name="market" [(ngModel)]="draft.market"><option>Singapore</option><option>Hong Kong</option><option>Australia</option><option>Malaysia</option><option>Thailand</option><option>Indonesia</option></select></label>
                <label [class.field-invalid]="incidentDate.invalid && (incidentDate.touched || claimForm.submitted)">Incident date
                  <input #incidentDate="ngModel" name="incidentDate" type="date" [(ngModel)]="draft.incidentDate" required [attr.aria-invalid]="incidentDate.invalid && (incidentDate.touched || claimForm.submitted)" [attr.aria-describedby]="incidentDate.invalid && (incidentDate.touched || claimForm.submitted) ? 'incident-date-error' : null">
                  @if (incidentDate.invalid && (incidentDate.touched || claimForm.submitted)) { <small class="field-error" id="incident-date-error">Choose the incident date.</small> }
                </label>
              </div>
              <label [class.field-invalid]="description.invalid && (description.touched || claimForm.submitted)">What happened?
                <textarea #description="ngModel" name="description" rows="3" [(ngModel)]="draft.description" required [attr.aria-invalid]="description.invalid && (description.touched || claimForm.submitted)" [attr.aria-describedby]="description.invalid && (description.touched || claimForm.submitted) ? 'description-error' : null"></textarea>
                @if (description.invalid && (description.touched || claimForm.submitted)) { <small class="field-error" id="description-error">Describe what happened.</small> }
              </label>
              <label [class.field-invalid]="amount.invalid && (amount.touched || claimForm.submitted)">Estimated amount ({{currencyCode}})
                <input #amount="ngModel" name="claimedAmount" type="number" min="0.01" [step]="draft.market === 'Indonesia' ? '1' : '0.01'" [(ngModel)]="draft.claimedAmount" required [attr.aria-invalid]="amount.invalid && (amount.touched || claimForm.submitted)" [attr.aria-describedby]="amount.invalid && (amount.touched || claimForm.submitted) ? 'amount-error' : null">
                @if (amount.invalid && (amount.touched || claimForm.submitted)) { <small class="field-error" id="amount-error">Enter an amount greater than zero.</small> }
              </label>
              <button class="primary" type="submit" [disabled]="busy">{{busy ? 'Submitting…' : 'Submit claim'}} <span>→</span></button>
            </form>
          </section>
          <section class="card track-card"><div class="card-heading"><div><div class="eyebrow">CLAIM STATUS</div><h2>Track your claim</h2></div><span class="step">02</span></div>
            <p class="helper">Enter your claim reference to see its current status and history.</p>
            <form class="lookup" (ngSubmit)="lookup()"><input aria-label="Claim reference" name="lookupRef" placeholder="e.g. CLM-DEMO01" [(ngModel)]="lookupRef" required><button class="secondary" type="submit">Look up</button></form>
            @if (selected) {
              <div class="claim-summary">
                <div class="summary-top"><strong>{{selected.reference}}</strong><span class="badge" [attr.data-status]="selected.status">{{label(selected.status)}}</span></div>
                <h3>{{selected.description}}</h3><p>{{selected.market}} · {{selected.incidentDate}} · {{money(selected.claimedAmount, selected.currencyCode)}}</p>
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
          <div class="metrics"><div class="metric"><span>Open claims</span><b>{{openCount}}</b></div><div class="metric"><span>Claimed exposure by currency</span><b class="metric-currencies">{{exposureSummary}}</b></div><div class="metric"><span>Awaiting information</span><b>{{infoCount}}</b></div></div>
          <div class="queue-head"><span>CLAIM</span><span>CLAIMANT</span><span>MARKET</span><span>AMOUNT</span><span>STATUS</span><span>NEXT ACTION</span></div>
          @for (claim of claims; track claim.reference) { <article class="queue-row"><div><b>{{claim.reference}}</b><small>{{claim.incidentDate}}</small></div><div>{{claim.claimantName}}<small>{{claim.claimantEmail}}</small></div><div>{{claim.market}}</div><div>{{money(claim.claimedAmount, claim.currencyCode)}}</div><div><span class="badge" [attr.data-status]="claim.status">{{label(claim.status)}}</span>@if (decisionEvent(claim); as event) { <small class="decision-meta">{{event.actor}} · {{dateTime(event.at)}}</small> }</div><div class="actions">
            @if (claim.status === 'SUBMITTED') { <button class="tiny primary" (click)="assign(claim)">Take claim</button> }
            @if (claim.status === 'IN_REVIEW') { <button class="tiny secondary" (click)="startAction(claim,'info')">Request info</button><button class="tiny primary" (click)="startAction(claim,'approve')">Approve</button><button class="tiny danger" (click)="startAction(claim,'reject')">Reject</button> }
            @if (activeAction?.reference === claim.reference) { <form #staffActionForm="ngForm" class="staff-action-form" novalidate (ngSubmit)="submitAction(claim)"><label [class.field-invalid]="(staffActionText.invalid && staffActionForm.submitted) || actionFieldError">{{actionPrompt}}
              <textarea #staffActionText="ngModel" name="staffActionText" rows="2" [(ngModel)]="activeAction!.text" (ngModelChange)="actionFieldError = false" required maxlength="1000" [attr.aria-invalid]="(staffActionText.invalid && staffActionForm.submitted) || actionFieldError" [attr.aria-describedby]="(staffActionText.invalid && staffActionForm.submitted) || actionFieldError ? 'staff-action-error' : null"></textarea>
              @if ((staffActionText.invalid && staffActionForm.submitted) || actionFieldError) { <small class="field-error" id="staff-action-error" role="alert">{{actionErrorMessage}}</small> }
            </label><div class="staff-action-buttons"><button class="tiny primary" type="submit">{{actionSubmitLabel}}</button><button class="tiny secondary" type="button" (click)="activeAction = undefined; actionFieldError = false">Cancel</button></div></form> }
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
  activeAction?: { reference: string; type: 'info' | 'approve' | 'reject'; text: string };
  actionFieldError = false;
  busy = false;
  message = '';
  messageIsError = false;
  draft: NewClaim = { claimantName: '', claimantEmail: '', market: 'Singapore', incidentDate: '', description: '', claimedAmount: 0 };
  readonly officer = 'Alex Morgan';
  readonly currencyByMarket = { Singapore: 'SGD', 'Hong Kong': 'HKD', Australia: 'AUD', Malaysia: 'MYR', Thailand: 'THB', Indonesia: 'IDR' } as const;

  get openCount(): number { return this.claims.filter(c => !['APPROVED', 'REJECTED'].includes(c.status)).length; }
  get infoCount(): number { return this.claims.filter(c => c.status === 'INFORMATION_REQUESTED').length; }
  get currencyCode(): string { return this.currencyByMarket[this.draft.market as keyof typeof this.currencyByMarket] ?? 'SGD'; }
  get exposureSummary(): string {
    const totals = new Map<string, number>();
    for (const claim of this.claims.filter(c => !['APPROVED', 'REJECTED'].includes(c.status))) {
      totals.set(claim.currencyCode, (totals.get(claim.currencyCode) ?? 0) + Number(claim.claimedAmount));
    }
    return totals.size ? [...totals].map(([currency, amount]) => this.money(amount, currency)).join(' · ') : '—';
  }
  refresh(): void { this.api.list().subscribe({ next: claims => this.claims = claims, error: () => { this.message = 'Could not reach the API. Start the backend on port 8080.'; this.messageIsError = true; } }); }
  submitClaim(form: NgForm): void {
    if (form.invalid) {
      form.control.markAllAsTouched();
      this.message = 'Please fix the highlighted fields and try again.';
      this.messageIsError = true;
      return;
    }
    this.busy = true;
    this.api.create(this.draft).subscribe({
      next: claim => {
        this.busy = false;
        this.selected = claim;
        this.lookupRef = claim.reference;
        this.message = `Claim submitted. Save this reference: ${claim.reference}`;
        this.messageIsError = false;
        this.draft = { claimantName: '', claimantEmail: '', market: 'Singapore', incidentDate: '', description: '', claimedAmount: 0 };
        form.resetForm(this.draft);
      },
      error: err => {
        this.busy = false;
        this.message = err?.error?.detail ?? 'Claim could not be submitted. Check the fields and try again.';
        this.messageIsError = true;
      }
    });
  }
  lookup(): void { this.api.get(this.lookupRef.trim()).subscribe({ next: claim => { this.selected = claim; this.message = ''; this.messageIsError = false; }, error: () => { this.selected = undefined; this.message = 'No claim found for that reference.'; this.messageIsError = true; } }); }
  assign(claim: Claim): void { this.run(this.api.assign(claim.reference, this.officer), 'Claim assigned to you.'); }
  get actionPrompt(): string {
    if (this.activeAction?.type === 'info') return 'What information should the claimant provide?';
    if (this.activeAction?.type === 'approve') return 'Reason for approval';
    return 'Reason for rejection';
  }
  get actionSubmitLabel(): string {
    if (this.activeAction?.type === 'info') return 'Send request';
    return this.activeAction?.type === 'approve' ? 'Confirm approval' : 'Confirm rejection';
  }
  startAction(claim: Claim, type: 'info' | 'approve' | 'reject'): void {
    this.activeAction = { reference: claim.reference, type, text: '' };
    this.actionFieldError = false;
  }
  get actionErrorMessage(): string {
    if (this.activeAction?.type === 'info') return 'Enter the information needed from the claimant.';
    return this.activeAction?.type === 'approve' ? 'Enter a reason before approving this claim.' : 'Enter a reason before rejecting this claim.';
  }
  submitAction(claim: Claim): void {
    const action = this.activeAction;
    const text = action?.text.trim();
    if (!action || action.reference !== claim.reference) return;
    if (!text) {
      this.actionFieldError = true;
      return;
    }
    this.actionFieldError = false;
    if (action.type === 'info') {
      this.run(this.api.requestInfo(claim.reference, this.officer, text), 'Information request sent.', () => this.activeAction = undefined);
    } else {
      const decision = action.type;
      this.run(this.api.decide(claim.reference, this.officer, text, decision), `Claim ${decision === 'approve' ? 'approved' : 'rejected'}.`, () => this.activeAction = undefined);
    }
  }
  sendResponse(): void { if (!this.selected) return; this.run(this.api.respond(this.selected.reference, this.claimantResponse), 'Additional information sent.'); this.claimantResponse = ''; }
  private run(request: import('rxjs').Observable<Claim>, success: string, onSuccess?: () => void): void { request.subscribe({ next: () => { onSuccess?.(); this.message = success; this.messageIsError = false; this.refresh(); if (this.selected) this.lookup(); }, error: err => { this.message = err?.error?.detail ?? 'That action could not be completed.'; this.messageIsError = true; } }); }
  label(status: ClaimStatus): string { return ({ SUBMITTED: 'Submitted', IN_REVIEW: 'In review', INFORMATION_REQUESTED: 'Info requested', APPROVED: 'Approved', REJECTED: 'Rejected' })[status]; }
  decisionEvent(claim: Claim) { return [...claim.history].reverse().find(event => event.status === 'APPROVED' || event.status === 'REJECTED'); }
  money(amount: number, currency = 'SGD'): string {
    return new Intl.NumberFormat('en', { style: 'currency', currency, minimumFractionDigits: 0, maximumFractionDigits: currency === 'IDR' ? 0 : 2 }).format(amount);
  }
  dateTime(value: string): string { return new Date(value).toLocaleString(); }
}
