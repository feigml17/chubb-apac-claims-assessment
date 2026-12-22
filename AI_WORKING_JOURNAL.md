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
