CREATE TABLE story_pair_rooms (
 code TEXT PRIMARY KEY NOT NULL,
 tv_hash TEXT NOT NULL,
 ipad_hash TEXT,
 revision INTEGER NOT NULL DEFAULT 0,
 state TEXT,
 tv_seen INTEGER NOT NULL,
 ipad_seen INTEGER NOT NULL DEFAULT 0,
 expires_at INTEGER NOT NULL,
 sound TEXT NOT NULL DEFAULT '{"id":"","status":"ready"}'
);
--> statement-breakpoint
CREATE INDEX story_pair_expiry ON story_pair_rooms(expires_at);
--> statement-breakpoint
CREATE TABLE story_pair_rates (
 key TEXT PRIMARY KEY NOT NULL,
 start INTEGER NOT NULL,
 count INTEGER NOT NULL
);
