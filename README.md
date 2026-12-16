# BriefReady — Round 3 development

BriefReady helps freelancers and small teams turn informal project requests into reviewable requirement briefs. The current analysis engine is deterministic and rule-based; it is not a trained AI model or an LLM.

## Current implementation

- React 18 + Vite frontend.
- Java 17 + Spring Boot 3.3.5 REST API.
- Requirement findings grouped as Confirmed, Unclear and Missing.
- Evidence snippets, clarification questions, delivery checklist and heuristic risk/readiness indicators.
- Editable brief and requirement backlog.
- Browser-local saving of the current working draft.
- Round 3 development update: answer clarification questions and submit the answers for a fresh analysis; print/save the current brief as PDF through the browser print dialog.

## Requirements

- Node.js 20 or newer and npm.
- Java 17 or newer.
- Maven 3.9 or newer.

## Run locally

Terminal 1 — backend:

```bash
cd backend
mvn spring-boot:run
```

Health check: http://localhost:8080/api/health

Terminal 2 — frontend:

```bash
cd frontend
npm ci
npm run dev
```

Open http://localhost:5173.

## Production build

```bash
cd frontend
npm ci
npm run build
```

The production files are written to `frontend/dist`.

## Configuration

Set `VITE_API_URL` to the backend base URL when building the frontend. If omitted, the frontend uses `http://localhost:8080`.

## Demo request

```text
Build a website for a small bakery. Customers should be able to browse cakes and order online. It should look modern and work on mobile. We need it before next month. Include payment.
```

## Team

- SANJAY V — project lead, frontend, integration, deployment and end-to-end testing.
- VIJAY SACHIN K — backend analysis, rule improvements, test cases and documentation.

## Known limitations / Round 3 work remaining

- Analysis is rule-based; complex phrasing and domain-specific requirements may need manual review.
- Clarification answers are appended to the request and reanalysed. The current implementation does not yet maintain a formal, immutable provenance ledger separating original statements from clarification records.
- PDF output uses the browser print dialog; a server-generated, consistently formatted PDF is not yet implemented.
- Current draft persistence uses browser `localStorage`, not a backend database. It is limited to the same browser/device and is not multi-user or cross-device storage.
- Project workspace, backend database persistence and version history remain to be implemented and tested.
- Automated frontend and backend test suites are not yet included in this package.

Do not describe the remaining items above as completed until they are implemented and verified.
