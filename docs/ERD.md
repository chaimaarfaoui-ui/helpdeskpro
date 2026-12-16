# Entity-Relationship Diagram

```mermaid
erDiagram
    USERS ||--o{ TICKETS : "creates (created_by_id)"
    USERS |o--o{ TICKETS : "assigned to (assigned_to_id)"
    CATEGORIES ||--o{ TICKETS : classifies
    TICKETS ||--o{ TICKET_COMMENTS : has
    TICKETS ||--o{ TICKET_HISTORY : logs
    USERS ||--o{ TICKET_COMMENTS : writes
    USERS ||--o{ TICKET_HISTORY : performs

    USERS { bigint id PK; varchar full_name; varchar email UK; varchar password; varchar role; boolean active; timestamptz created_at }
    CATEGORIES { bigint id PK; varchar name UK; varchar description }
    TICKETS { bigint id PK; varchar title; text description; varchar status; varchar priority; bigint category_id FK; bigint created_by_id FK; bigint assigned_to_id FK; timestamptz created_at; timestamptz updated_at }
    TICKET_COMMENTS { bigint id PK; bigint ticket_id FK; bigint author_id FK; varchar content; timestamptz created_at }
    TICKET_HISTORY { bigint id PK; bigint ticket_id FK; bigint actor_id FK; varchar action; varchar details; timestamptz created_at }
```

Design notes
- `role`, `status`, `priority` are VARCHAR with CHECK constraints (simple to evolve, mapped with `@Enumerated(STRING)`).
- Indexes on the columns used by filters: status, priority, category, assignee, creator, created_at.
- Comments and history cascade-delete with their ticket (`ON DELETE CASCADE`).
