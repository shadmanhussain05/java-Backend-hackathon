# Automated tests

Tests use synthetic data and mocked HTTP/database dependencies. They do not require the running backend, MySQL, or `.env`, and do not read or modify production enquiries.

## Frontend

From `frontend/`:

```sh
npm install
npm test
npm run test:coverage
```

The Angular CLI runs Jasmine tests in headless Chrome. Install Chrome, or set `CHROME_BIN` to the path of a Chrome/Chromium executable. `npm run test:watch` runs the interactive watch mode. Coverage reports are generated under `frontend/coverage/`.

| Area | Cases |
| --- | --- |
| Contact validation | Required fields, invalid email, overlong name/message, short message |
| Submission | Correct POST payload, disabled submit button, duplicate prevention, success only after API confirmation |
| Failure handling | Validation failure, forbidden origin, rate limit, server failure, network failure, retry with retained input |
| Spam trap | Honeypot submission does not call the API |
| API and auth | Login, failed login, logout, list/delete methods, bearer token only on admin endpoints, expired/forbidden session redirect |
| Navigation regression | All eight service/company footer links, page headings, scroll-to-top, same-page click, closing menus |
| Access control | Anonymous admin redirect and authenticated admin navigation |

Frontend tests live alongside implementation files as `*.spec.ts`. All requests use Angular's `HttpTestingController`; unexpected requests fail tests rather than reaching a real API. Router tests spy on scrolling; they do not measure the visual smooth-scroll animation.

## Backend

From `backend/`, with Java 17+ and Maven installed:

```sh
mvn test
```

For this Windows checkout, Maven bundled with IntelliJ can also be used:

```powershell
& 'C:/Program Files/JetBrains/IntelliJ IDEA Community Edition 2025.2.6.2/plugins/maven/lib/maven3/bin/mvn.cmd' '-Dmaven.repo.local=../.m2/repository' test
```

Backend tests live in `backend/src/test/java`. JUnit reports are written to `backend/target/surefire-reports/`. Repositories are mocked: these tests verify API, validation and security behavior, not MySQL schema compatibility or persistence across restarts.

| Area | Cases |
| --- | --- |
| Enquiry API | Creation and normalization, invalid fields, malformed JSON, safe repository-error responses |
| Authorization | Anonymous/invalid JWT denial, non-admin denial, authorized listing/deletion, missing-record deletion |
| Login | Successful login with usable JWT, wrong password, unknown user, missing credentials |
| CORS | Allowed preflight and POST, forbidden origins, methods and headers |
| JWT | Subject/lifetime, invalid secrets, malformed/tampered/expired tokens |
| Rate limiting | Thresholds, client and endpoint isolation, window expiry |
| Test isolation | No DataSource, JPA EntityManagerFactory or admin seeder in the MVC test context |

## Additional release checks

- Run `npm run build` in `frontend/`.
- In an isolated staging database, verify a valid enquiry returns HTTP 201 and is persisted.
- Test keyboard navigation, mobile menu, Back/Forward scroll restoration, and smooth scrolling in a visible browser.
- Confirm production CORS origins, secret configuration, database account permissions, and HTTPS separately.
