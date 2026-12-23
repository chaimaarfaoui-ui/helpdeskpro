# HelpDesk Pro

A full-stack IT helpdesk ticketing system. Employees submit support tickets, technicians work them through a status workflow, and admins manage users and monitor activity from a dashboard.

Built as a portfolio project with **Spring Boot, PostgreSQL, JWT security, React and Docker**.

## Live demo

|             | URL                                                   |
| ----------- | ----------------------------------------------------- |
| Application | https://helpdesk-pro-lgu3.onrender.com                |
| Swagger UI  | https://helpdeskpro-kclt.onrender.com/swagger-ui.html |

Sign in with one of the [demo accounts](#demo-accounts).

> Hosted on Render's free plan: the backend sleeps when idle, so the first request can take a few minutes. Please don't enter real data.

## Screenshots

| Dashboard                               | Tickets                             |
| --------------------------------------- | ----------------------------------- |
| ![Dashboard](screenshots/dashboard.png) | ![Tickets](screenshots/tickets.png) |

| Ticket detail and history                       | Users                           |
| ----------------------------------------------- | ------------------------------- |
| ![Ticket detail](screenshots/ticket-detail.png) | ![Users](screenshots/users.png) |

![Login](screenshots/login.png)

## Features

- **Authentication:** registration and login with JWT, BCrypt password hashing, protected routes
- **Roles:** `ADMIN`, `TECHNICIAN`, `EMPLOYEE`, enforced on the server (not only in the UI)
- **Tickets:** create, view, edit, delete, assign, change status, set priority, categorize, comment, full history
- **Search and filters:** text search, status, priority, category, technician, sorting, pagination
- **Dashboard:** totals, tickets by status and priority, technician workload, recent activity
- **User management:** create users, change roles, activate or deactivate accounts
- **Quality:** Flyway migrations, centralized error handling, input validation, Swagger UI, unit tests

## Tech stack

| Layer          | Technology                                                                            |
| -------------- | ------------------------------------------------------------------------------------- |
| Backend        | Java 21, Spring Boot 3.5, Spring Security, Spring Data JPA / Hibernate                |
| Auth           | JWT (jjwt), BCrypt                                                                    |
| Database       | PostgreSQL (16 in Docker, 18 on Render), Flyway migrations                            |
| API docs       | springdoc OpenAPI (Swagger UI)                                                        |
| Tests          | JUnit 5, Mockito                                                                      |
| Frontend       | React 18, TypeScript, Vite, Tailwind CSS, Axios, React Router, Recharts, lucide-react |
| Infrastructure | Docker, Docker Compose, nginx, Render                                                 |

## Architecture

Local Docker setup (on Render there is no nginx, see [Deployment](#deployment-render)):

```mermaid
flowchart LR
    B[Browser: React + Tailwind] -->|HTTPS/JSON + Bearer JWT| N[nginx]
    N -->|/api/*| API[Spring Boot REST API]
    API --> DB[(PostgreSQL)]
    F[Flyway migrations] --> DB
```

The backend follows a layered design:

| Package               | Responsibility                                                     |
| --------------------- | ------------------------------------------------------------------ |
| `controller`          | HTTP only: routing, validation, status codes, role checks          |
| `service`             | Business rules, transactions, ownership checks                     |
| `repository`          | Spring Data JPA, dynamic search with Specifications                |
| `entity`              | JPA entities: User, Ticket, Category, TicketComment, TicketHistory |
| `dto` / `mapper`      | API contract (Java records) and entity-to-DTO mapping              |
| `security` / `config` | JWT filter, security configuration, OpenAPI, demo-data seeder      |
| `exception`           | Domain exceptions and one global error handler                     |

More detail in [docs/ARCHITECTURE.md](docs/ARCHITECTURE.md).

## Roles and permissions

| Action        | Employee                  | Technician            | Admin             |
| ------------- | ------------------------- | --------------------- | ----------------- |
| See tickets   | own only                  | all                   | all               |
| Create ticket | yes                       | yes                   | yes               |
| Edit ticket   | own, while Open           | assigned to them      | any               |
| Delete ticket | own, while Open           | no                    | any               |
| Assign ticket | no                        | to themselves         | to any technician |
| Change status | close own Resolved ticket | assigned tickets only | any valid move    |
| Manage users  | no                        | no                    | yes               |

## Ticket lifecycle

```
OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED
```

Only valid transitions are allowed (an Open ticket can also be closed directly, and a few back-steps exist, defined in `TicketStatus.allowedNext()`). Every action is recorded in the ticket history.

## Quick start with Docker (recommended)

Requirements: Docker Desktop (running).

```bash
# 1. Create your environment file
cp .env.example .env            # Windows PowerShell: copy .env.example .env

# 2. Edit .env: set POSTGRES_PASSWORD and a JWT_SECRET of at least 32 characters

# 3. Build and start everything
docker compose up --build
```

| Service     | URL                                   |
| ----------- | ------------------------------------- |
| Application | http://localhost:3000                 |
| API         | http://localhost:8081                 |
| Swagger UI  | http://localhost:8081/swagger-ui.html |

> Docker publishes the API on port **8081** to avoid clashes with other programs on 8080. The app on port 3000 reaches the API inside Docker.

Stop with `Ctrl+C`, then `docker compose down`. Add `-v` to also delete the database volume.

## Deployment (Render)

The live demo runs as three Render services. It does not use nginx: the frontend calls the API directly, and CORS allows the frontend's origin.

| Service  | Render type          | Settings                                                                                                                                             |
| -------- | -------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------- |
| Database | PostgreSQL           | Frankfurt, free plan                                                                                                                                 |
| Backend  | Web Service (Docker) | root `backend`, health check `/actuator/health`; variables `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `JWT_SECRET`, `SEED_DEMO`, `CORS_ALLOWED_ORIGINS` |
| Frontend | Static Site          | root `frontend`, build `npm install && npm run build`, publish `dist`; variables `VITE_API_URL`, `NODE_VERSION=22`                                   |

- `DB_URL` uses the JDBC format: `jdbc:postgresql://<host>:5432/<database>`
- `VITE_API_URL` is the backend URL followed by `/api`
- The static site needs a rewrite rule from `/*` to `/index.html` so that page refreshes work

## Demo accounts

Created automatically on first start when `SEED_DEMO=true` (the default in `.env.example`).

| Role       | Email                      | Password       |
| ---------- | -------------------------- | -------------- |
| Admin      | `admin@helpdesk.local`     | `Admin@123`    |
| Technician | `tech@helpdesk.local`      | `Tech@1234`    |
| Technician | `tech2@helpdesk.local`     | `Tech@1234`    |
| Employee   | `employee@helpdesk.local`  | `Employee@123` |
| Employee   | `employee2@helpdesk.local` | `Employee@123` |

These are demo-only credentials. Set `SEED_DEMO=false` and use strong secrets outside local demos.

## Run without Docker (development)

Requirements: JDK 21, Maven 3.9+, Node 20+, a PostgreSQL 16 database.

```bash
# database only
docker compose up -d db

# backend (set DB_PASSWORD to your POSTGRES_PASSWORD)
cd backend
mvn spring-boot:run

# frontend, in a second terminal
cd frontend
npm install
npm run dev                     # http://localhost:5173 (proxies /api to :8080)
```

## Configuration

Environment variables (see `.env.example`):

| Variable                                            | Purpose                                                      |
| --------------------------------------------------- | ------------------------------------------------------------ |
| `POSTGRES_DB`, `POSTGRES_USER`, `POSTGRES_PASSWORD` | Database credentials                                         |
| `JWT_SECRET`                                        | Signing key, at least 32 characters. Never commit a real one |
| `JWT_EXPIRATION_MS`                                 | Token lifetime (default 24 h)                                |
| `SEED_DEMO`                                         | Insert demo users and tickets on first start                 |
| `CORS_ALLOWED_ORIGINS`                              | Origins allowed to call the API directly                     |

`.env` is git-ignored. Hosting variables are listed under [Deployment](#deployment-render).

## Tests

```bash
# backend: 19 unit tests (no database needed)
cd backend && mvn test

# or without installing Maven or Java 21 (PowerShell, from the backend folder):
docker run --rm -v "${PWD}:/app" -v "$HOME/.m2:/root/.m2" -w /app maven:3.9-eclipse-temurin-21 mvn test

# frontend: type-check and production build
cd frontend && npm install && npm run build
```

What the tests cover:

- ticket creation, assignment and status transitions (valid and invalid)
- authorization rules (who may view, delete, assign and change status)
- JWT generation, tampering, wrong key and expiry
- request validation (required fields, lengths, email format)

## API overview

Interactive docs: http://localhost:8081/swagger-ui.html with Docker (port 8080 without Docker) (click **Authorize** and paste the token from `/api/auth/login`).

| Area    | Endpoints                                                                                                                                         |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| Auth    | `POST /api/auth/register`, `POST /api/auth/login`                                                                                                 |
| Tickets | `GET/POST /api/tickets`, `GET/PUT/DELETE /api/tickets/{id}`, `PATCH .../assignee`, `PATCH .../status`, `GET/POST .../comments`, `GET .../history` |
| Users   | `GET/POST /api/users`, `PUT /api/users/{id}`, `PATCH /api/users/{id}/active`, `/api/users/me`                                                     |
| Other   | `GET /api/categories`, `GET /api/dashboard`                                                                                                       |

Full reference: [docs/API.md](docs/API.md). Database design: [docs/ERD.md](docs/ERD.md).

## Repository layout

```
backend/      Spring Boot API (Maven)
frontend/     React + Vite app (served by nginx in Docker)
database/     Notes and a schema copy (Flyway owns the real migrations)
docs/         API.md, ARCHITECTURE.md, ERD.md, PROGRESS.md
screenshots/  Images used in this README
docker-compose.yml
.env.example
```

## Security notes

- Passwords are stored as BCrypt hashes, never in plain text.
- Authorization is enforced on the server in two layers: role checks on endpoints and ownership rules in the service layer.
- Public registration always creates an `EMPLOYEE`; only an admin can create other roles.
- Deactivated accounts cannot sign in, and their existing tokens stop working.
- Known trade-offs: the JWT is kept in `localStorage` (an httpOnly cookie plus CSRF protection would be stronger), and there are no refresh tokens or login rate limiting yet.

## Status and roadmap

Verified: backend compiles and passes 19 unit tests, frontend type-checks and builds, the full stack runs with Docker Compose, and the admin, technician and employee workflows were exercised manually on the local Docker setup. On the live deployment, admin sign-in and the dashboard have been checked.

Planned improvements:

- Integration tests with Testcontainers and controller security tests
- GitHub Actions pipeline running tests and the frontend build
- Refresh tokens and login rate limiting
- Maven Wrapper (`mvn -N wrapper:wrapper`)
- Email notifications and file attachments on tickets

## Author

**Chaima Arfaoui**
