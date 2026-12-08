# Student Management System

A full-stack web app where admins manage students, courses and enrollments, and students manage their own profile and see their courses. Built with Next.js, PostgreSQL and JWT authentication with access and refresh tokens.

Technical assessment for **YMBA FutureGen**.

**Live demo:** https://student-management-system-alpha-sepia.vercel.app (log in with the [test accounts](#test-login-credentials))<br>
**API docs:** https://student-management-system-alpha-sepia.vercel.app/docs

![Admin dashboard](docs/screenshots/admin-dashboard.png)

## Contents

- [Features](#features)
- [Tech stack](#tech-stack)
- [Quick start with Docker](#quick-start-with-docker)
- [Test login credentials](#test-login-credentials)
- [Local development without Docker](#local-development-without-docker)
- [Environment variables](#environment-variables)
- [API documentation](#api-documentation)
- [Authentication and security](#authentication-and-security)
- [Testing and CI](#testing-and-ci)
- [Project structure](#project-structure)
- [Git workflow](#git-workflow)
- [Design decisions](#design-decisions)
- [Known limitations and next steps](#known-limitations-and-next-steps)

## Features

**Admin**
- Dashboard with totals (students, courses, enrollments), newest students and the most popular courses
- Students: create, view, edit, delete; search by name, student number or email; filter by status or course; sort; paginate
- Courses: create, view, edit, delete; search by code or title; filter by status; paginate
- Enroll students in courses and remove them, with duplicate, capacity and archived-course checks
- Creating a student also creates their login; student numbers (`STU0001`...) are assigned automatically

**Student**
- View and update their own profile (name, phone, address, date of birth)
- See their courses and total credits
- Change their password (requires the current password; logs out other devices)

**Everywhere**
- JWT login with access and refresh tokens, logout, and role-based access enforced on the server
- Responsive UI: sidebar on desktop, top bar on phones
- Consistent JSON errors and field-level validation messages

| Students list | Student portal |
|---|---|
| ![Students list](docs/screenshots/admin-students.png) | ![Student portal](docs/screenshots/student-portal.png) |

## Tech stack

| Area | Choice |
|---|---|
| Frontend and API | Next.js 16 (App Router, Route Handlers), React 19, TypeScript |
| Styling | Tailwind CSS 4 |
| Database | PostgreSQL 17 with Prisma ORM 6 (migrations and seed) |
| Auth | `jose` (JWT, HS256), `bcryptjs` (password hashing), httpOnly cookies |
| Validation | Zod |
| Containers | Docker (multi-stage build, standalone Next.js output) and Docker Compose |
| CI | GitHub Actions (lint, build, API tests against PostgreSQL) |

## Quick start with Docker

Requirements: Docker Desktop (or Docker Engine with Compose v2).

```bash
git clone https://github.com/laseyae07-cmd/student-management-system.git
cd student-management-system
cp .env.example .env          # then change the two JWT secrets
docker compose up --build
```

Open **http://localhost:3000** and log in with one of the accounts below.

What happens:
1. `db` starts PostgreSQL and waits until it is healthy.
2. `migrate` runs once: applies the database migrations and adds the seed data, then exits.
3. `app` starts the Next.js server (pages and API) after the migrations succeed.

To start again from an empty database: `docker compose down -v && docker compose up --build`.

If port 3000 or 5432 is already in use on your machine, set `APP_PORT` or `DB_PORT` in `.env`.

## Test login credentials

| Role | Email | Password |
|---|---|---|
| Admin | `admin@example.com` | `Admin@123` |
| Student | `student1@example.com` | `Student@123` |
| Student | `student2@example.com` ... `student20@example.com` | `Student@123` |

The seed also creates 6 courses and enrolls every student in two of them.

## Local development without Docker

Requirements: Node.js 20.9+ (22 recommended) and a PostgreSQL database. The easiest way to get the database is to run just the `db` service from Docker Compose.

```bash
cp .env.example .env              # change the JWT secrets
npm install
docker compose up -d db           # or point DATABASE_URL at your own PostgreSQL
npx prisma migrate dev            # create the tables
npx prisma db seed                # add the test data
npm run dev                       # http://localhost:3000
```

Useful commands:

| Command | What it does |
|---|---|
| `npm run dev` | Start the app in development mode |
| `npm run build` | Production build (also type-checks) |
| `npm run lint` | ESLint |
| `npm run test:api` | End-to-end API tests against the running app (see [Testing](#testing-and-ci)) |
| `npx prisma studio` | Browse the database in the browser |

## Environment variables

Defined in `.env` (copy `.env.example`). Never commit `.env`.

| Variable | Required | Description |
|---|---|---|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Yes | Database credentials, used by the `db` container and to build the app's database URL in Docker |
| `DATABASE_URL` | For `npm run dev` | PostgreSQL connection string. Docker Compose builds its own URL that points at the `db` container |
| `JWT_ACCESS_SECRET` | Yes | Secret for signing access tokens (at least 32 characters, for example `openssl rand -base64 48`) |
| `JWT_REFRESH_SECRET` | Yes | A different secret for refresh tokens |
| `SEED_ADMIN_EMAIL`, `SEED_ADMIN_PASSWORD` | No | Admin account created by the seed (default `admin@example.com` / `Admin@123`) |
| `COOKIE_SECURE` | No | `true` sends cookies over HTTPS only. Defaults to `false` in Docker (plain `http://localhost`); set `true` on a real HTTPS deployment |
| `APP_PORT`, `DB_PORT` | No | Host ports for Docker Compose (default 3000 and 5432) |

## API documentation

- **Interactive docs (Swagger UI): http://localhost:3000/docs**
- **OpenAPI 3.1 spec:** [`public/openapi.yaml`](public/openapi.yaml), also served at `/openapi.yaml`

To try protected endpoints in Swagger UI: run `POST /api/auth/login`, copy the `accessToken` from the response, click **Authorize** and paste it. (If you are already logged in to the app in the same browser, the cookie also works.)

All endpoints:

| Method | Endpoint | Access | Description |
|---|---|---|---|
| POST | `/api/auth/login` | Public | Log in; sets the access and refresh cookies and returns the access token |
| POST | `/api/auth/refresh` | Refresh cookie | New token pair (rotation) |
| POST | `/api/auth/logout` | Public | Revoke the refresh token and clear cookies |
| GET | `/api/auth/me` | Logged in | The current user |
| GET | `/api/students` | Admin | List with `search`, `status`, `courseId`, `sortBy`, `order`, `page`, `pageSize` |
| POST | `/api/students` | Admin | Create a student and their login |
| GET | `/api/students/{id}` | Admin | One student with enrollments |
| PATCH | `/api/students/{id}` | Admin | Update a student |
| DELETE | `/api/students/{id}` | Admin | Delete a student (and their login and enrollments) |
| GET | `/api/courses` | Admin | List with `search`, `status`, `page`, `pageSize` |
| POST | `/api/courses` | Admin | Create a course |
| GET | `/api/courses/{id}` | Admin | One course with enrolled students |
| PATCH | `/api/courses/{id}` | Admin | Update a course |
| DELETE | `/api/courses/{id}` | Admin | Delete a course (only if nobody is enrolled) |
| POST | `/api/enrollments` | Admin | Enroll a student in a course |
| DELETE | `/api/enrollments/{id}` | Admin | Remove a student from a course |
| GET | `/api/admin/stats` | Admin | Dashboard statistics |
| GET | `/api/me/profile` | Student | My profile |
| PATCH | `/api/me/profile` | Student | Update my profile |
| GET | `/api/me/courses` | Student | My courses |
| POST | `/api/me/password` | Logged in | Change my password |
| GET | `/api/health` | Public | Health check (used by Docker) |

**Lists** return `{ "data": [...], "meta": { "page", "pageSize", "total", "totalPages" } }`. `pageSize` can be at most 100 (larger values return 400).

**Errors** always return `{ "error": { "code", "message", "details" } }` with a matching status code:

| Status | When |
|---|---|
| 400 | Invalid input (`VALIDATION_ERROR` with per-field `details`, `INVALID_JSON`) or a broken business rule |
| 401 | Not logged in, or the token is invalid or expired |
| 403 | Logged in, but the role isn't allowed |
| 404 | Not found |
| 409 | Conflict: duplicate email or course code, already enrolled, course full, course still has students |
| 500 | Unexpected error (details are logged on the server, never sent to the client) |

## Authentication and security

**How login works**

1. `POST /api/auth/login` checks the password against its bcrypt hash.
2. The server issues an **access token** (JWT, 15 minutes) and a **refresh token** (JWT, 7 days). Both are set as `httpOnly`, `SameSite=Lax` cookies; the access token is also returned in the body for API clients.
3. Only a **SHA-256 hash** of each refresh token is stored in the database.
4. When the access token expires, the browser calls `POST /api/auth/refresh`. The old refresh token is revoked and a new pair is issued (**rotation**). If a revoked refresh token is used again, every session of that user is revoked (**reuse detection**).
5. `POST /api/auth/logout` revokes the refresh token and clears the cookies.

**Security measures**
- **Server-side authorization:** every API route checks the token and role (`requireRole`). `src/proxy.ts` only redirects pages for a better experience; it is not relied on for security.
- **No IDOR:** student endpoints (`/api/me/...`) always use the student from the token, never an id from the request.
- **No mass assignment:** Zod schemas list exactly which fields are accepted; anything else (such as `role` or `status` from a student) is dropped.
- **Passwords:** bcrypt with cost 10; never returned by the API. Changing a password revokes other sessions.
- **Same error for wrong email and wrong password**, so valid emails can't be discovered.
- **Cookies:** `httpOnly` (not readable by JavaScript), `SameSite=Lax` (CSRF protection), `Secure` on HTTPS.
- **Safe redirects:** the login page only follows `?next=` paths on the same site.
- **Validation** of every request body and query string; consistent error responses without stack traces.
- **Secrets** live only in `.env` (git-ignored and excluded from the Docker image); Docker Compose refuses to start without them.
- **Containers:** the app runs as a non-root user and has a health check.

## Testing and CI

**API tests:** `scripts/api-smoke-test.mjs` logs in as an admin and a student and runs 34 end-to-end checks: login, permissions (401 and 403), search, filters and pagination, validation errors, duplicates, every create/update/delete, enrollment rules (duplicate, full course, course with students), the student's own profile and courses, and password change. It creates its own test data and cleans it up.

```bash
npm run test:api                                   # against http://localhost:3000
BASE_URL=http://localhost:3001 npm run test:api    # against another address
```

**CI:** `.github/workflows/ci.yml` runs on every pull request and on pushes to `main` and `develop`:
1. `build`: install, lint and production build (which also type-checks).
2. `api-tests`: starts PostgreSQL, runs the migrations and seed, starts the app, and runs the API tests.

## Project structure

```
prisma/
  schema.prisma          Database models (User, Student, Course, Enrollment, RefreshToken)
  migrations/            SQL migrations
  seed.ts                Test data (admin, 20 students, 6 courses, enrollments)
public/openapi.yaml      API specification
scripts/                 API test script
src/
  proxy.ts               Redirects pages by login state and role (Next.js 16 "proxy", formerly middleware)
  app/
    api/                 REST API (route handlers)
    admin/               Admin pages (dashboard, students, courses)
    student/             Student page
    login/               Login page
    docs/                Swagger UI
  components/            UI components and forms
  lib/
    auth/                Tokens, cookies, password hashing, session and role checks
    validation/          Zod schemas
    http.ts              Error handling for API routes
    api-client.ts        Browser fetch helper with automatic token refresh
    db.ts                Prisma client
Dockerfile               Multi-stage production image
docker-compose.yml       db + migrate + app
```

## Git workflow

- `main`: stable releases only
- `develop`: integration branch
- `feature/*`: one branch per feature, merged into `develop` through a pull request

Feature branches: `feature/database`, `feature/auth`, `feature/admin-api`, `feature/admin-panel`, `feature/student-portal`, `feature/docker`, `feature/docs`, `feature/ui-refresh`, `feature/live-demo-link`, `feature/security-update`. Commit messages follow Conventional Commits (`feat:`, `fix:`, `chore:`, `test:`, `docs:`).

Note: early in the project, `develop` was merged into `main` and then deleted by mistake (PR #2), so the auth feature (PR #3) was merged straight into `main`. `develop` was then recreated from `main`, and every later feature went through `develop` as intended. Later, `main` was merged back into `develop` (PR #12) and then deleted by mistake; it was restored at the same release commit, and both branches are now protected against deletion and force pushes. Releases are pull requests from `develop` to `main`, tagged `v1.0.0`, `v1.1.0` and `v1.1.1`.

## Design decisions

- **One Next.js app for UI and API.** Route Handlers give a real REST API (documented and testable on its own) without running a second server. The pages call the same API through `src/lib/api-client.ts`.
- **Access and refresh tokens in httpOnly cookies** instead of `localStorage`, so JavaScript (and any XSS) can't read them. Bearer tokens are also accepted for API clients and Swagger.
- **Prisma 6** rather than 7: stable, widely documented, and needs no extra driver adapter setup.
- **Cache Components turned off** (it's on by default in new Next.js 16 projects): every page and API call is rendered per request, which is simpler and correct for data that changes often.
- **Deleting a course with students is blocked** (archive it instead), so enrollment history isn't lost by accident. Deleting a student removes their enrollments.

## Known limitations and next steps

- Rate limiting on the login endpoint (for example per IP and per account)
- Audit log of admin actions, and CSV export of students
- Unit tests for the validation and auth helpers, in addition to the API tests
- Bulk enrollment and a "forgot password" email flow
- Server-side rendering of list pages for faster first load
- Upgrade to Prisma 7: `npm audit` reports issues in two packages used by the Prisma command-line tool (`deepmerge-ts`, `effect`). They only run during `prisma migrate` and `prisma generate`, not while the app handles requests, and are fixed in Prisma 7
