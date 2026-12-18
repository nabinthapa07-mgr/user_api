CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    first_name VARCHAR(100) NOT NULL,
    last_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) NOT NULL,
    password_hash TEXT,
    role VARCHAR(20) NOT NULL DEFAULT 'customer',
    phone VARCHAR(30),
    date_of_birth DATE,
    address TEXT,
    github_id VARCHAR(255),
    avatar JSONB,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),

    CONSTRAINT users_role_check
        CHECK (role IN ('customer', 'admin'))
);

CREATE UNIQUE INDEX IF NOT EXISTS users_email_unique
    ON users (LOWER(email));

CREATE UNIQUE INDEX IF NOT EXISTS users_github_id_unique
    ON users (github_id)
    WHERE github_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS users_created_at_idx
    ON users (created_at);