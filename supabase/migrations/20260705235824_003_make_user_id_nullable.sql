/*
# Make user_id columns nullable for single-tenant (PIN-only) mode

The app now uses a local PIN instead of Supabase Auth, so inserts come from
the anon role with no user_id. The previous migration made user_id NOT NULL
with a DEFAULT auth.uid() and a FK to auth.users — both must be relaxed so
anon inserts (user_id = NULL) succeed.

## Changes
- wallets.user_id: drop NOT NULL, drop FK to auth.users, drop DEFAULT auth.uid()
- transactions.user_id: same
- user_settings.user_id: same (also drop UNIQUE constraint)
- categories.user_id: already nullable, just drop FK + default

No data is lost — existing rows keep their user_id values (or NULL).
*/

-- Drop FK constraints first (names are auto-generated; drop by searching)
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN (
    SELECT conname, conrelid::regclass AS tbl
    FROM pg_constraint
    WHERE contype = 'f'
      AND conrelid IN ('wallets'::regclass, 'transactions'::regclass, 'user_settings'::regclass, 'categories'::regclass)
  ) LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT IF EXISTS %I', r.tbl, r.conname);
  END LOOP;
END $$;

-- Drop UNIQUE on user_settings.user_id
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN (
    SELECT conname, conrelid::regclass AS tbl
    FROM pg_constraint
    WHERE contype = 'u'
      AND conrelid = 'user_settings'::regclass
  ) LOOP
    EXECUTE format('ALTER TABLE %s DROP CONSTRAINT IF EXISTS %I', r.tbl, r.conname);
  END LOOP;
END $$;

-- Make user_id nullable and remove DEFAULT auth.uid()
ALTER TABLE wallets ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE wallets ALTER COLUMN user_id DROP DEFAULT;
ALTER TABLE transactions ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE transactions ALTER COLUMN user_id DROP DEFAULT;
ALTER TABLE user_settings ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE user_settings ALTER COLUMN user_id DROP DEFAULT;
ALTER TABLE categories ALTER COLUMN user_id DROP NOT NULL;
ALTER TABLE categories ALTER COLUMN user_id DROP DEFAULT;
