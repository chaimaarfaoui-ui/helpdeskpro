# Database

PostgreSQL 16. The schema is owned by **Flyway** (`backend/src/main/resources/db/migration`):

- `V1__schema.sql`: tables, constraints and indexes
- `V2__seed_categories.sql`: default ticket categories

`schema.sql` in this folder is a convenience copy of V1 + V2 (for reading or manual use).
Hibernate runs with `ddl-auto=validate`, so it only checks that entities match the schema.
Demo users and tickets are not in SQL: they are created by `DataSeeder` (BCrypt-hashed passwords)
when `SEED_DEMO=true`. See `docs/ERD.md` for the diagram.
