# HelpDesk Pro

IT helpdesk ticket management. Employees submit tickets, technicians work and resolve them, admins manage users and monitor activity.

> **Status:** all source code is written, but it was authored in an environment without network access, so it has **not been compiled or tested yet**. Follow "First run checklist" below and fix anything that surfaces. See `docs/PROGRESS.md`.

## Features
- JWT login/registration, BCrypt hashing, roles ADMIN / TECHNICIAN / EMPLOYEE, protected routes
- Tickets: create, view, edit, delete, assign, status workflow, priority, category, comments, full history
- Search, filters (status, priority, category, technician), sorting, pagination
- Dashboard: totals, by status, by priority, technician workload, recent activity
- User and technician management (create, edit, change role, activate/deactivate)
- Swagger UI, Flyway migrations, centralized error handling, demo data

## Stack
Java 21, Spring Boot 3.5, Spring Security + JWT (jjwt), Spring Data JPA, PostgreSQL 16, Flyway, springdoc OpenAPI, JUnit 5 + Mockito, React 18 + TypeScript + Vite, Tailwind CSS, Axios, React Router, Recharts, lucide-react, Docker Compose.

## Repository layout
```
backend/      Spring Boot API (Maven)
frontend/     React + Vite app (served by nginx in Docker)
database/     Notes + schema copy (Flyway owns the real migrations)
docs/         API.md, ARCHITECTURE.md, ERD.md, PROGRESS.md
screenshots/  Put screenshots here
docker-compose.yml  .env.example
```

## Run with Docker (recommended)
```bash
cp .env.example .env        # edit passwords / JWT_SECRET
docker compose up --build
```
- App: http://localhost:3000
- API: http://localhost:8080  ·  Swagger: http://localhost:8080/swagger-ui.html

## Run locally
Requirements: JDK 21, Maven 3.9+, Node 20+, PostgreSQL 16 (or only the `db` service from compose).
```bash
docker compose up -d db                  # or use your own PostgreSQL

# backend (defaults match .env.example's database name/user; set DB_PASSWORD to your POSTGRES_PASSWORD)
cd backend
DB_PASSWORD=change-me-db-password mvn spring-boot:run

# frontend (new terminal)
cd frontend
npm install
npm run dev                              # http://localhost:5173 (proxies /api to :8080)
```

## Demo credentials (created when `SEED_DEMO=true`)
| Role | Email | Password |
|---|---|---|
| Admin | admin@helpdesk.local | Admin@123 |
| Technician | tech@helpdesk.local | Tech@1234 |
| Technician | tech2@helpdesk.local | Tech@1234 |
| Employee | employee@helpdesk.local | Employee@123 |
| Employee | employee2@helpdesk.local | Employee@123 |

These are demo-only. Set `SEED_DEMO=false` outside demos.

## Tests
```bash
cd backend && mvn test            # unit tests (no database needed)
cd frontend && npm run build      # type-check + production build
```

## First run checklist
1. `cd backend && mvn test` then `mvn -DskipTests package`
2. `cd frontend && npm install && npm run build`
3. `cp .env.example .env && docker compose up --build`
4. Sign in with each demo role and click through: create ticket (employee), assign + change status (technician), manage users (admin)
5. Optional: `cd backend && mvn -N wrapper:wrapper` to add the Maven Wrapper

## Documentation
- [API reference](docs/API.md) · [Architecture](docs/ARCHITECTURE.md) · [ERD](docs/ERD.md) · [Progress / TODO](docs/PROGRESS.md)

## Screenshots
Add images to `screenshots/` and link them here.
