# AI working journal

Keep adding short entries during implementation. Record prompts and decisions accurately; this initial entry describes the starter generated for the assessment.

## Initial implementation

- Asked AI: Help generate code for the full-stack claims assessment.
- Context used: The brief requires Angular, allows Spring Boot, prioritizes backend workflow, asks for a local application and an AI working journal.
- Accepted: Spring Boot + Angular, one service, REST commands and queries, claim status history, in-memory storage to keep the demo locally simple, claimant and staff workspaces in one Angular app.
- Reason: Java 17 and Maven are available in the workspace; .NET is not installed. A single workflow can be demonstrated within the assessment timebox.
- Deliberately deferred: Kafka broker, persistent database, authentication and authorization, full market-specific currencies, and production-grade liability calculation.
- Reason: They require infrastructure and design work beyond the first demonstrable vertical slice. The README records the intended production direction and trade-offs.
- Review before submission: Verify every generated line, run the app, and add notes for any changes or corrections made after this entry.

## Playwright verification

- Asked AI: Run the app through Playwright and exercise the claim workflow.
- Observed: The first browser run could not submit a claim because the UI used `127.0.0.1:4200`, while the API CORS setting allowed only `localhost:4200`.
- Changed: Allowed both local development origins in the API controller.
- Verified: `npm run build` completed, and `npm run test:e2e` passed the browser flow for submission, assignment, information request, claimant response, and approval.

## Market currency and form validation

- User feedback: The estimated amount stayed in SGD when the Thailand market was selected, and invalid fields needed a visible red state.
- Changed: The API derives currency from the selected market (SGD, HKD, AUD, MYR, THB or IDR). The Angular form updates its label and formats claim amounts accordingly. Open exposure is grouped by currency instead of adding unlike currencies together.
- Changed: Added field-level required/email/positive-amount errors, red borders, and accessible `aria-invalid` and `aria-describedby` attributes.
- Verified: Angular build passed; Playwright passed both the market/error-state test and the end-to-end claim lifecycle.

## Decision history

- User feedback: Asked whether the system records who approves or rejects a claim and said the history should show it.
- Reviewed: The API already stored events with actor and timestamp, and claim tracking rendered the timeline. Decision events only showed the reason as their note, so the action itself was not explicit. The staff queue also did not surface the officer or decision time.
- Changed: Approval and rejection events now state the decision and reason. The claims workspace shows the officer and timestamp for completed decisions; claim tracking shows the full event with its actor and timestamp.
- Verified: Playwright passed approval and rejection history checks, including decision reason, officer and timestamp.

## Claim action forms

- User feedback: Reported that Request info, Approve and Reject were not functioning.
- Diagnosed: The controls called JavaScript `prompt()`. The in-app browser does not support prompts; its console reported `prompt() is not supported`, so each click failed before reaching the API.
- Changed: Replaced browser prompts with inline forms in the claims workspace. Each form collects the question or decision reason and provides submit and cancel buttons. Corrected the rejection success message as well.
- Verified: In the live UI, all three actions opened their corresponding forms with no browser dialog. Playwright passed all three tests, covering validation, the information request and approval flow, and rejection history.

## GitHub update

- User request: Push the latest changes to GitHub.
- Changed: Pushed the tested decision history and inline action form changes to `main` in `feigml17/chubb-apac-claims-assessment`.
- Commit: `e5c8913590ecb2d51d22e03156a7a07da54c45ba` (`Fix claim actions and decision history`).

## Empty decision reason validation

- User feedback: Reported that confirming a rejection without entering a reason showed no error.
- Diagnosed: The inline form suppresses browser-native validation. The submit handler returned for an empty or whitespace-only value without updating the UI, so no feedback appeared.
- Changed: Added explicit blank/whitespace validation, an inline red error message, a red highlighted textarea, and `aria-invalid`/`aria-describedby` state for the staff action form. The same validation applies to information requests and approvals.
- Verified: Playwright submits an empty rejection reason and checks the error text, invalid state and red border before completing the rejection. All 3 end-to-end tests passed.
