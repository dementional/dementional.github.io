CREATE TABLE IF NOT EXISTS codes (
	code TEXT PRIMARY KEY,
	note TEXT NOT NULL DEFAULT '',
	created_at INTEGER NOT NULL,
	used_at INTEGER
);

CREATE TABLE IF NOT EXISTS vouches (
	id INTEGER PRIMARY KEY AUTOINCREMENT,
	code TEXT NOT NULL,
	user_id INTEGER NOT NULL,
	username TEXT NOT NULL,
	display_name TEXT NOT NULL,
	rating INTEGER NOT NULL,
	text TEXT NOT NULL,
	is_approved INTEGER NOT NULL DEFAULT 0,
	created_at INTEGER NOT NULL
);

CREATE INDEX IF NOT EXISTS vouches_approved ON vouches (is_approved, created_at);
