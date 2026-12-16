# Progress log and TODO

## Done (source written)
- [x] Backend: entities, Flyway migrations, repositories, services, controllers, JWT security, exception handling, OpenAPI, demo seeder
- [x] Backend unit tests: ticket service (creation, assignment, status, authorization), JWT, validation
- [x] Frontend: auth, layout, dashboard + charts, ticket list/detail/form, users, technicians, profile
- [x] Docker (backend, frontend/nginx, compose), .env.example, .gitignore, docs

## NOT yet verified (no network in the authoring environment)
- [ ] `mvn test` and `mvn package` have never been run
- [ ] `npm install` / `npm run build` have never been run
- [ ] `docker compose up` has never been run
- [ ] Hibernate `validate` against the real PostgreSQL schema

## Known gaps / ideas
- [ ] Maven Wrapper (`mvnw`) is not included: run `mvn -N wrapper:wrapper` once
- [ ] No integration tests against a real database (Testcontainers would be the next step)
- [ ] No controller-level security tests (`@WebMvcTest` + spring-security-test) yet
- [ ] No screenshots yet
- [ ] No refresh tokens; JWT lives 24h
