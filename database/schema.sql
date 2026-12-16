CREATE TABLE users (
    id         BIGSERIAL PRIMARY KEY,
    full_name  VARCHAR(120) NOT NULL,
    email      VARCHAR(190) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    role       VARCHAR(20)  NOT NULL CHECK (role IN ('ADMIN', 'TECHNICIAN', 'EMPLOYEE')),
    active     BOOLEAN      NOT NULL DEFAULT TRUE,
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);

CREATE TABLE categories (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(80) NOT NULL UNIQUE,
    description VARCHAR(255)
);

CREATE TABLE tickets (
    id             BIGSERIAL PRIMARY KEY,
    title          VARCHAR(150) NOT NULL,
    description    TEXT         NOT NULL,
    status         VARCHAR(20)  NOT NULL CHECK (status IN ('OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED')),
    priority       VARCHAR(20)  NOT NULL CHECK (priority IN ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL')),
    category_id    BIGINT       NOT NULL REFERENCES categories (id),
    created_by_id  BIGINT       NOT NULL REFERENCES users (id),
    assigned_to_id BIGINT       REFERENCES users (id),
    created_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW(),
    updated_at     TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_tickets_status     ON tickets (status);
CREATE INDEX idx_tickets_priority   ON tickets (priority);
CREATE INDEX idx_tickets_category   ON tickets (category_id);
CREATE INDEX idx_tickets_assigned   ON tickets (assigned_to_id);
CREATE INDEX idx_tickets_created_by ON tickets (created_by_id);
CREATE INDEX idx_tickets_created_at ON tickets (created_at DESC);

CREATE TABLE ticket_comments (
    id         BIGSERIAL PRIMARY KEY,
    ticket_id  BIGINT        NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
    author_id  BIGINT        NOT NULL REFERENCES users (id),
    content    VARCHAR(2000) NOT NULL,
    created_at TIMESTAMPTZ   NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_comments_ticket ON ticket_comments (ticket_id);

CREATE TABLE ticket_history (
    id         BIGSERIAL PRIMARY KEY,
    ticket_id  BIGINT       NOT NULL REFERENCES tickets (id) ON DELETE CASCADE,
    actor_id   BIGINT       NOT NULL REFERENCES users (id),
    action     VARCHAR(30)  NOT NULL,
    details    VARCHAR(500),
    created_at TIMESTAMPTZ  NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_history_ticket  ON ticket_history (ticket_id);
CREATE INDEX idx_history_created ON ticket_history (created_at DESC);
INSERT INTO categories (name, description) VALUES
 ('Hardware', 'Laptops, desktops, monitors and peripherals'),
 ('Software', 'Application installs, licences and bugs'),
 ('Network', 'Wi-Fi, VPN and connectivity'),
 ('Account & Access', 'Passwords, permissions and onboarding'),
 ('Email', 'Mailbox, calendar and sync issues'),
 ('Printing', 'Printers and scanners'),
 ('Other', 'Anything else');
