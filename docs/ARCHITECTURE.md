# Architecture

```
React (Vite, Tailwind)  --HTTP/JSON + Bearer JWT-->  Spring Boot REST API  --JPA-->  PostgreSQL
                                                         |
                                           Flyway migrations (schema), DataSeeder (demo data)
```

## Backend layers (`com.helpdeskpro`)
| Package | Responsibility |
|---|---|
| `controller` | HTTP only: routing, `@Valid`, status codes, `@PreAuthorize` for coarse role checks |
| `service` | Business rules, transactions, fine-grained authorization (who may touch which ticket) |
| `repository` | Spring Data JPA; `TicketSpecs` builds dynamic filters (Specification API) |
| `entity` | JPA entities (User, Ticket, Category, TicketComment, TicketHistory) |
| `dto` / `mapper` | API contract (Java records) and entity-to-DTO mapping; entities never leave the service layer |
| `security` / `config` | JWT filter, `SecurityConfig` (stateless, CORS), OpenAPI, demo-data seeder |
| `exception` | Domain exceptions + `GlobalExceptionHandler` (consistent JSON errors) |

## Security model
1. `POST /api/auth/login` verifies the BCrypt hash through `AuthenticationManager`, returns a signed JWT (HS256, subject = email, `role` claim).
2. `JwtAuthFilter` validates the `Authorization: Bearer` token on each request and loads the user (so deactivated accounts lose access immediately).
3. Two levels of authorization: `@PreAuthorize` on endpoints (e.g. only ADMIN manages users) and rules in `TicketService` (an employee sees only their own tickets; a technician changes status only on tickets assigned to them).
4. Public registration always creates EMPLOYEE accounts. Only an ADMIN can create other roles.

## Ticket lifecycle
`OPEN -> ASSIGNED -> IN_PROGRESS -> RESOLVED -> CLOSED`, with limited back-steps (see `TicketStatus.allowedNext()`).
Every action writes a `ticket_history` row, which feeds the audit trail and the dashboard's recent activity.

## Key decisions you can defend in an interview
- **DTO records, never entities, in the API**: avoids lazy-loading surprises and accidental exposure of password hashes.
- **`open-in-view=false`**: mapping happens inside `@Transactional` services.
- **Flyway + `ddl-auto=validate`**: schema changes are versioned and reviewable.
- **Specifications** for search: optional filters compose without a combinatorial explosion of repository methods.
- **Stateless JWT**: simple horizontal scaling; trade-off is no server-side revocation before expiry (mitigated by the per-request `active` check).
- **JWT in localStorage (frontend)**: simple, but exposed to XSS; httpOnly cookies + CSRF protection would be the hardening step.
