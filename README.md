# APAC Claims Demo

A time-boxed full-stack interview assessment starter. It demonstrates one claim journey for a claimant and a claims officer using an Angular UI and a Spring Boot REST API.

## Run locally

Requirements: Java 17+, Maven 3.9+, Node.js 20+, npm.

Backend (terminal 1):

```powershell
mvn spring-boot:run
```

Frontend (terminal 2):

```powershell
npm install
npm start
```

Open http://localhost:4200. The API listens on http://localhost:8080. Use sample reference `CLM-DEMO01` to inspect the seeded claim.

## Playwright end-to-end check

Requirements: Google Chrome installed. Playwright starts the Angular dev server and reuses the backend if it is already running.

```powershell
npm run test:e2e
```

The browser flow submits a claim, assigns it, requests and supplies more information, and approves it.

## Included workflow

- Submit a claim with claimant, market, incident and amount details.
- View a claim by its reference and inspect its event history, including the decision, reason, officer and timestamp for approvals and rejections.
- Staff can take a submitted claim, request information, and approve or reject a claim in review.
- Claimants can respond to an information request.
- Staff queue shows open count, claimed amount exposure, market, status and next action.
- The selected market determines its display currency: SGD, HKD, AUD, MYR, THB or IDR. Exposure totals stay grouped by currency; no exchange-rate conversion is implied.
- Required fields, email format and positive amount are validated with inline red errors and highlighted controls.

## Design decisions

- One Spring Boot service owns the claim state and workflow. At this assessment size, one deployable keeps the domain easy to change and debug. Split services only when separate scaling, ownership or deployment needs justify it.
- REST handles commands and queries that need an immediate result. A production system could publish claim lifecycle events to Kafka for notifications and reporting projections. Kafka is not required for this local demo; keeping the broker out avoids making the assessment dependent on extra infrastructure.
- The frontend uses one Angular codebase with claimant and staff workspaces. This demo switches workspaces locally; it does not provide authentication or authorization.
- The sample uses an in-memory concurrent map so it starts without database setup. Data resets on restart. A production version should use a relational database, transactional state changes, durable event history, and an outbox for reliable Kafka publication.
- Claimed exposure is the sum of requested amounts for open claims, not an actuarial or approved-liability calculation.

## API

| Method | Endpoint | Purpose |
| --- | --- | --- |
| POST | `/api/claims` | Submit claim |
| GET | `/api/claims` | Staff queue |
| GET | `/api/claims/{reference}` | Claimant tracking |
| POST | `/api/claims/{reference}/assign` | Take a submitted claim |
| POST | `/api/claims/{reference}/information-requests` | Ask claimant for information |
| POST | `/api/claims/{reference}/responses` | Submit claimant response |
| POST | `/api/claims/{reference}/approve` | Approve an in-review claim |
| POST | `/api/claims/{reference}/reject` | Reject an in-review claim |

Invalid transitions return HTTP 409. Request field validation is handled at the API boundary.

## Next steps with more time

Add durable persistence and migrations, authenticated role-based access, exchange-rate-aware reporting, a real notification consumer, API integration tests, and an OpenAPI contract. Replace browser prompts with accessible dialog forms and add pagination/filtering for the staff queue.
