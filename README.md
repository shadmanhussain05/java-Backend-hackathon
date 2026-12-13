# Nxt gen Innovation – company website

Angular (frontend) + Spring Boot (backend) + MySQL (database).

```
nxt-gen-innovation/
├── frontend/   Angular 17 app (all 10 pages, contact form, staff login, enquiries list)
├── backend/    Spring Boot 3 REST API (Java 17, Maven)
├── docker-compose.yml   local MySQL
└── .env.example         settings and secrets (copy to .env)
```

## What gets saved in MySQL
- `enquiries` – every message sent from the Contact Us page (name, email, service, message, time).
- `admin_users` – staff accounts (password stored only as a BCrypt hash).

## Run it locally
On Windows, after configuring `.env`, run `powershell -ExecutionPolicy Bypass -File .\start-backend.ps1` from the project root. This loads the settings and starts the backend using Maven from PATH or IntelliJ. Keep that terminal running alongside the Angular frontend.

For the frontend on port 4300, include `http://127.0.0.1:4300` and `http://localhost:4300` in `CORS_ORIGINS`. If the backend reports `Access denied for user 'fusion_app'@'localhost'`, correct `DB_USER` and `DB_PASSWORD` in `.env` using a MySQL account with access to `Nxt-Gen`. A success message is shown only after the API saves the enquiry. Optional SMTP notifications are disabled by default and require configuration; see the backend enquiry-workflow documentation.

1. **Settings:** copy `.env.example` to `.env` and change every value.
2. **Database:** `docker compose --env-file .env up -d`
   (or use your own MySQL 8 and create database `Nxt-Gen` and user `fusion_app`).
3. **Backend** (Java 17 + Maven). Load the `.env` values as environment variables, then:
   `cd backend && mvn spring-boot:run`
   Tables are created from `src/main/resources/schema.sql`. The first admin is created from `ADMIN_USERNAME` / `ADMIN_PASSWORD`.
4. **Frontend** (Node 18+): `cd frontend && npm install && npm start`
   Open http://localhost:4200. Staff login is at http://localhost:4200/admin/login.

## How the site is protected
| Risk | Protection in this project |
|---|---|
| SQL injection | All database access uses JPA parameterized queries. |
| Cross-site scripting (XSS) | Angular escapes all displayed text. The API sends a strict Content-Security-Policy. The staff token is kept in memory, not in browser storage. |
| Bad or oversized input | Server-side validation on every field (length, email format). Errors never reveal internal details. |
| Password guessing and spam | Per-IP rate limit: 5 login attempts per 5 min, 5 enquiries per 10 min. Honeypot field on the form. |
| Stolen passwords | BCrypt (cost 12). No default password. Admin password needs 12+ characters. |
| Unauthorized access | `/api/admin/**` needs a valid signed token (JWT, 30-minute expiry). Every other URL is denied by default. |
| Other websites calling your API | CORS allows only the origins in `CORS_ORIGINS`. |
| Clickjacking and sniffing | Security headers: frame deny, nosniff, no-referrer, HSTS. |
| Leaked secrets | Database password, JWT secret and admin password come from environment variables, never from code. `.env` is in `.gitignore`. |

## Before you go live (important)
- Serve everything over **HTTPS** (see `frontend/nginx.conf`; add a free Let's Encrypt certificate). Without HTTPS the login and form data travel unencrypted.
- Use long random values for `JWT_SECRET` and all passwords. Change `CORS_ORIGINS` to your real domain.
- Do not expose MySQL to the internet. Use a firewall, and back up the database regularly.
- Keep Java, Spring Boot, Angular and npm packages updated (`mvn versions:display-dependency-updates`, `npm audit`).
- The rate limiter is in memory (fine for one server). With several servers, move it to a shared store such as Redis.
- Optional next steps: two-factor login for staff and a Web Application Firewall (for example Cloudflare).

## Enquiries and service offers

- The contact form separates sales, careers and existing-customer support. Service-page proposal links preselect the relevant service; careers links preselect the careers enquiry type.
- The staff dashboard supports stages (New, Contacted, Proposal, Won, Lost), internal notes and a next follow-up date. The due filter is an **in-dashboard reminder**, not an automated email/calendar reminder. Refresh to update the list and due state. Times are entered in the browser's local timezone and sent as UTC.
- SMTP notification status indicates submission to the email server, not delivery to an inbox. Email errors must not discard saved enquiries. See [backend setup](backend/ENQUIRY-WORKFLOW.md) for configuration and limits.
- Configure verified public email, phone, location, LinkedIn, optional booking URL and team profiles in [business-profile.ts](frontend/src/app/business-profile.ts). Empty values are intentionally hidden. Only publish authorized, accurate details; do not put SMTP credentials in frontend code.
- [Service offers](frontend/src/app/service-offers.ts) describe proposed deliverables, responsibilities and onboarding. Confirm delivery capability and scope before making an offer to a customer.
- `/engagements` contains clearly labelled illustrative scenarios, **not client case studies or completed demo projects**. Replace or supplement these only with approved, factual project information and permission to use client names/logos. No client endorsement or quantified result is invented.
- Call booking appears only when an actual booking URL is configured. Until then, the enquiry form remains the way to request a conversation.
