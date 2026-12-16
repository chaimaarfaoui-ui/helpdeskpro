# API reference

Base URL: `http://localhost:8080/api`. Interactive docs: `http://localhost:8080/swagger-ui.html`
(click **Authorize** and paste the token returned by `/auth/login`).

Errors share one shape: `{ timestamp, status, error, message, fieldErrors, path }`.
Codes used: 200, 201, 204, 400 (validation / invalid transition), 401, 403, 404, 409 (duplicate).

## Auth
| Method | Path | Body | Notes |
|---|---|---|---|
| POST | `/auth/register` | `{fullName, email, password}` | Creates an EMPLOYEE, returns `{token, user}` (201) |
| POST | `/auth/login` | `{email, password}` | Returns `{token, user}` |

## Tickets (authenticated)
| Method | Path | Who | Notes |
|---|---|---|---|
| GET | `/tickets` | all (employees: own only) | Query: `q, status, priority, categoryId, assignedToId, page, size, sort=field,dir` |
| POST | `/tickets` | all | `{title, description, priority, categoryId}` (201) |
| GET | `/tickets/{id}` | owner / staff | |
| PUT | `/tickets/{id}` | admin; owner while OPEN; assigned technician | |
| DELETE | `/tickets/{id}` | admin; owner while OPEN | 204 |
| PATCH | `/tickets/{id}/assignee` | admin (any tech); technician (self) | `{technicianId}` |
| PATCH | `/tickets/{id}/status` | admin; assigned technician; owner may close RESOLVED | `{status}` |
| GET/POST | `/tickets/{id}/comments` | owner / staff | `{content}` |
| GET | `/tickets/{id}/history` | owner / staff | |

## Users
| Method | Path | Who |
|---|---|---|
| GET / PUT | `/users/me` | all |
| PUT | `/users/me/password` | all: `{currentPassword, newPassword}` |
| GET | `/users/technicians` | admin, technician |
| GET | `/users?role=&q=` | admin |
| GET / POST | `/users`, `/users/{id}` | admin |
| PUT | `/users/{id}` | admin: `{fullName, role, active}` |
| PATCH | `/users/{id}/active` | admin: `{active}` |

## Other
| Method | Path | Notes |
|---|---|---|
| GET | `/categories` | all |
| POST | `/categories` | admin |
| GET | `/dashboard` | totals, by status/priority, technician workload, recent activity (employees see own data) |
| GET | `/actuator/health` | public health check |
