# BriefReady Round 2 MVP

## Requirements
Java 17+, Maven 3.9+, Node.js 20+.

## Run backend
```bash
cd backend
mvn spring-boot:run
```
API: http://localhost:8080/api/health

## Run frontend (new terminal)
```bash
cd frontend
npm install
npm run dev
```
Open http://localhost:5173.

## Demo input
Build a website for a small bakery. Customers should be able to browse cakes and order online. It should look modern and work on mobile. We need it before next month. Include payment.

## Team split
- SANJAY V: React frontend, frontend/backend integration, end-to-end testing and deployment.
- VIJAY SACHIN K: Spring Boot analysis engine, rule improvements, test cases, documentation and demo support.
- Both: review, integration and judge demo.

The MVP uses transparent rule-based extraction, not a trained AI model. Confirmed means explicitly found in the user's text. Missing items are questions to verify, not invented requirements.
