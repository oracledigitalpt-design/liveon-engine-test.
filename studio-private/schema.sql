CREATE TABLE IF NOT EXISTS stores (slug TEXT PRIMARY KEY, owner_email TEXT NOT NULL, config TEXT NOT NULL CHECK(json_valid(config)), catalog TEXT NOT NULL CHECK(json_valid(catalog)), public_config TEXT CHECK(public_config IS NULL OR json_valid(public_config)), public_catalog TEXT CHECK(public_catalog IS NULL OR json_valid(public_catalog)), verified INTEGER NOT NULL DEFAULT 0 CHECK(verified IN (0,1)), published INTEGER NOT NULL DEFAULT 0 CHECK(published IN (0,1)), revision INTEGER NOT NULL DEFAULT 0, updated_at TEXT DEFAULT CURRENT_TIMESTAMP);
CREATE INDEX IF NOT EXISTS stores_owner ON stores(owner_email);
CREATE TABLE IF NOT EXISTS store_versions (slug TEXT NOT NULL, revision INTEGER NOT NULL, config TEXT NOT NULL, created_at TEXT DEFAULT CURRENT_TIMESTAMP, PRIMARY KEY(slug,revision));
CREATE TRIGGER IF NOT EXISTS archive_store_config BEFORE UPDATE OF config ON stores BEGIN INSERT INTO store_versions(slug,revision,config) VALUES(OLD.slug,OLD.revision,OLD.config); END;
CREATE TABLE IF NOT EXISTS studio_accounts (
 email TEXT PRIMARY KEY, password_hash TEXT NOT NULL, active INTEGER NOT NULL DEFAULT 1 CHECK(active IN (0,1))
);
CREATE TABLE IF NOT EXISTS studio_sessions (
 token_hash TEXT PRIMARY KEY, email TEXT NOT NULL REFERENCES studio_accounts(email), expires_at INTEGER NOT NULL
);
CREATE TABLE IF NOT EXISTS studio_limits (
 key TEXT PRIMARY KEY, window INTEGER NOT NULL, hits INTEGER NOT NULL
);
CREATE INDEX IF NOT EXISTS studio_sessions_expiry ON studio_sessions(expires_at);
