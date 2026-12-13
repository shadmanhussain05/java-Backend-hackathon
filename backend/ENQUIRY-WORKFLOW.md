# Enquiry workflow backend

## HTTP contract

POST `/api/enquiries` retains the existing required name, email, service and message validation. Optional `kind` accepts `SALES`, `CAREERS`, `SUPPORT`; omitted or null means `SALES` (even when service is Careers). Invalid enum values return 400. Success remains HTTP 201 with `{"status":"received"}`.

Authenticated ADMIN GET `/api/admin/enquiries` retains its newest-first 500-row limit and all original fields. Every row adds:

- `kind`: SALES, CAREERS or SUPPORT.
- `status`: NEW, CONTACTED, PROPOSAL, WON or LOST.
- `followUpAt`: ISO-8601 UTC timestamp or null.
- `notes`: string, initially empty, maximum 5000 characters.
- `notificationStatus`: DISABLED, SENT or FAILED.

ADMIN PATCH `/api/admin/enquiries/{id}` accepts `{status,followUpAt,notes}` and returns the complete updated row. Omitted fields remain unchanged. Null followUpAt clears it; empty notes clears notes. Status and notes cannot be null. Dates require an ISO timestamp with an offset (UTC Z recommended); values are returned in UTC. Unknown fields, invalid types/status/dates and overlong notes return 400; missing IDs return 404. Empty object is a valid no-op (and may materialize legacy defaults). Status transitions are unrestricted. PATCH is included in configured-origin CORS. Existing authentication and rate limits remain in force.

## Persistence and schema

The existing enquiries table/entity is unchanged. On the next explicitly authorized backend start, the existing SQL initializer executes the additive `CREATE TABLE IF NOT EXISTS enquiry_workflow` in schema.sql. No ALTER, DROP, backfill or destructive migration is required. Its primary key enquiry_id references enquiries(id), with ON DELETE CASCADE. The table stores kind, status, follow_up_at, notes and notification_status. The application also removes workflow data when deleting an enquiry. Database permissions must allow creation of this table and its foreign key. Existing database data is preserved.

Legacy enquiries without workflow rows read as NEW, null followUpAt, empty notes and DISABLED. Kind is CAREERS when the trimmed service equals Careers (case-insensitive), otherwise SALES. Reads do not write a backfill. First PATCH creates that row using these defaults. New enquiries and initial workflow rows commit in one transaction, before SMTP attempts. Notification status is recorded in a separate transaction. Concurrent admin updates use last-write-wins semantics.

## Optional email configuration

Environment variables must be supplied to the backend process; Spring Boot does not independently load the root .env file. The existing startup script loads it. Do not enable email until provider details and sender/recipient addresses have been supplied and verified.

| Variable | Default | Purpose |
| --- | --- | --- |
| ENQUIRY_MAIL_ENABLED | false | Enables both messages only when true |
| ENQUIRY_MAIL_FROM | empty | Provider-approved sender mailbox |
| ENQUIRY_MAIL_TEAM | empty | One internal destination mailbox |
| SMTP_HOST | empty | SMTP server hostname |
| SMTP_PORT | 587 | SMTP server port |
| SMTP_USERNAME | empty | SMTP login |
| SMTP_PASSWORD | empty | SMTP password/app password |
| SMTP_AUTH | true | SMTP authentication |
| SMTP_STARTTLS_ENABLED | true | Enable STARTTLS |
| SMTP_STARTTLS_REQUIRED | true | Require STARTTLS |
| SMTP_SSL_ENABLED | false | Implicit TLS; for port 465 set true and disable both STARTTLS flags |

Connection, read and write timeouts are each fixed at 3000 ms in application.yml. These are per operation, not an overall request deadline. Messages are sent synchronously after the enquiry transaction commits. Team mail contains only the enquiry reference and an instruction to view the admin dashboard. Acknowledgement uses fixed text, without the submitted name, service or message. SMTP debug logging is disabled. Exception bodies, submitted data and secrets are not logged by this workflow.

DISABLED means email was disabled for that submission (or a legacy row has no attempt history). SENT means both sends were accepted by the SMTP client/server handoff; it does not guarantee inbox delivery. FAILED means at least one send failed or required mail configuration was missing. Both messages are attempted independently. There is no retry queue or automatic historical delivery. Email failure does not roll back the enquiry or change the public success response. If the process stops between commit and notification recording, or notification status persistence fails, the stored status remains its initial conservative value (FAILED when enabled, DISABLED when disabled); this is not a durable delivery ledger. FAILED can therefore also mean that successful handoff was not confirmed/persisted.

## Verification and operation

Tests use mocked repositories/mail transport and the explicit application-test.yml configuration, with no live database connection and no real mail. Run the bundled Maven executable with `-Dmaven.repo.local=D:/Hackathon/nxt-gen-innovation/.m2/repository -f backend/pom.xml test`; add `-o` once dependencies are cached. Schema DDL and transaction behavior have not been exercised against live MySQL. Deployment/restart and any SMTP smoke test require separate coordination; neither is performed by this change.

Verified 2026-12-13 with the bundled Maven executable and existing local cache: offline Maven test completed BUILD SUCCESS, 64 tests, 0 failures, 0 errors, 0 skipped (43 API/workflow, 5 email, 11 JWT, 5 rate-limit). Backend editor diagnostics and git diff --check also passed.
