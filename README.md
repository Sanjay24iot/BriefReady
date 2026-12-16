# BriefReady

**Turn informal client requests into structured, reviewable project briefs.**

BriefReady is a requirements-intelligence workspace for freelancers and small teams. It analyses a client's project request, highlights confirmed, unclear and missing requirements, guides the client through clarification, and helps turn the result into an editable project brief.

- **Live frontend:** https://briefready-7ddo.netlify.app
- **Backend health endpoint:** https://briefready-ievv.onrender.com/api/health
- **GitHub repository:** https://github.com/Sanjay24iot/BriefReady

> The analysis engine is currently deterministic and rule-based. It is not a trained machine-learning model or an LLM. Findings and readiness/risk indicators are decision-support suggestions and should be reviewed by a person.

## Core capabilities

### 1. Requirement intelligence and evidence review

- Analyse a natural-language project request.
- Organise detected requirements into **Confirmed**, **Unclear** and **Missing** groups.
- Show evidence snippets and identify areas that may need further detail.
- Generate clarification questions and a delivery checklist.
- Display heuristic risk/readiness indicators to help prioritise review.

### 2. Interactive clarification and dynamic brief generation

- Collect answers to generated clarification questions.
- Submit clarification answers for a fresh analysis.
- Retain previously submitted clarification answers across successive clarification rounds.
- Use the updated analysis to refine the project brief and checklist.
- Keep the original client request distinct from the clarification answers in the request data.

### 3. Persistent project workspace and PDF export

- Save project work in browser `localStorage`.
- Reopen, update and delete saved projects.
- Retain saved workspace data after a page refresh in the same browser profile.
- Export a formatted project report through the browser's print dialog using **Save as PDF**.

**Persistence and export limitations:** Workspace data is stored locally in the browser; it is not synchronised across devices or users and is not backed by a server database. PDF export uses browser printing rather than a server-side PDF generation service. Clearing browser site data can remove locally saved projects.

## Technology stack

| Layer | Technology |
|---|---|
| Frontend | React 18, Vite 5, JavaScript, CSS |
| UI icons | Lucide React |
| Backend | Java 17, Spring Boot 3.3.5 |
| API | Spring Web REST endpoints |
| Validation dependency | Spring Boot Starter Validation |
| Workspace storage | Browser `localStorage` |
| PDF export | Browser print dialog / Save as PDF |

## Project structure

```text
BriefReady/
├── .gitignore
├── README.md
├── frontend/
│   ├── index.html
│   ├── package.json
│   ├── package-lock.json
│   ├── vite.config.js
│   └── src/
│       ├── main.jsx
│       └── style.css
└── backend/
    ├── pom.xml
    └── src/
        └── main/
            ├── java/
            │   └── com/briefready/api/
            │       ├── BriefReadyApplication.java
            │       └── AnalysisController.java
            └── resources/
                └── application.properties
```

The exact source-file layout may vary slightly as the project evolves. Keep the Maven `pom.xml`, frontend package files and application entry points in the repository.

## Prerequisites

- Node.js 20 or newer and npm.
- Java Development Kit (JDK) 17 or newer.
- Apache Maven 3.9 or newer, or use the Maven Wrapper if one is added to the repository.
- Git (for cloning and contributing).

## Run locally

Open two terminals from the repository root.

### 1. Start the backend

```bash
cd backend
mvn spring-boot:run
```

The API starts on `http://localhost:8080` by default.

Health check:

```text
http://localhost:8080/api/health
```

### 2. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open the local Vite URL shown in the terminal, normally:

```text
http://localhost:5173
```

## Production build

Build the frontend:

```bash
cd frontend
npm ci
npm run build
```

Vite writes the production bundle to `frontend/dist/`. This generated folder should not be committed; the deployment platform should build it from the source repository.

Build the backend:

```bash
cd backend
mvn clean package
```

The generated Maven output is written to `backend/target/` and should not be committed.

## Configuration

The frontend supports the `VITE_API_URL` build-time environment variable for the backend base URL. For local development, the frontend defaults to `http://localhost:8080` when the variable is not set.

For a deployed frontend, configure `VITE_API_URL` in the hosting provider with the backend base URL, for example:

```text
VITE_API_URL=https://briefready-ievv.onrender.com
```

The backend must also allow requests from the deployed frontend origin through its CORS configuration. When changing the Netlify domain, update the allowed origin accordingly. Never commit real credentials, API keys or private environment files. If environment variables are required, provide only safe placeholder names in an `.env.example` file.

## API endpoints

| Method | Endpoint | Purpose |
|---|---|---|
| `GET` | `/api/health` | Health check |
| `POST` | `/api/analyse` | Analyse the client request and supplied clarification data |

Example health response:

```json
{
  "service": "BriefReady API",
  "status": "UP"
}
```

## Suggested end-to-end verification

Before a release or hackathon submission, verify the following in the deployed or local environment:

1. The backend health endpoint returns `UP`.
2. The frontend can submit a client request and display analysis results.
3. Findings are grouped into Confirmed, Unclear and Missing.
4. Clarification answers can be submitted and trigger a refreshed analysis.
5. Earlier clarification answers remain available after a second clarification round.
6. A project can be saved, reopened, updated and deleted.
7. A saved project remains available after refreshing the same browser profile.
8. The professional report opens in the print dialog and can be saved as an A4 PDF.
9. The PDF contains the expected project details, analysis and clarification information.
10. Both frontend production build and backend Maven package complete successfully.

Record actual test results before describing a test as passed. The checklist is a recommended verification plan, not a claim that every environment has been tested.

## Known limitations and future work

- Requirement detection is rule-based and may miss nuanced or domain-specific wording; human review is required.
- Risk/readiness values are heuristic indicators, not statistically calibrated failure probabilities.
- Browser-local workspace storage is limited to the current browser profile and device. A shared database, authentication and multi-user collaboration would be needed for cross-device/team workspaces.
- PDF export relies on the browser's print engine; output can vary slightly by browser and print settings.
- A future release could add persistent server-side storage, project version history, role-based access, stronger automated tests and server-generated PDF documents.

## Team

- **SANJAY V** — frontend development, integration, deployment and end-to-end testing.
- **VIJAY SACHIN K** — backend analysis, rule improvements, test cases and documentation.

## Repository hygiene

Commit application source, configuration templates, documentation and lockfiles. Do **not** commit `node_modules/`, `dist/`, `target/`, local databases, logs, IDE metadata, real `.env` files, credentials or generated temporary files. The root `.gitignore` contains rules for these items.
