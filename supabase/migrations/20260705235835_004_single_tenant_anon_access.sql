/*
# Switch to single-tenant (PIN-only auth, no Supabase Auth)

The app now uses a simple local PIN (555666) instead of Supabase email/password auth.
The frontend talks to Supabase with the anon key only — no authenticated session.

## Changes
- Replace owner-scoped RLS policies with anon-accessible policies on all tables.
- Drop the auto-set user_id triggers (no longer needed).
- Drop the on_auth_user_created trigger (no new auth users).
- Seed a default wallet and user_settings row if none exist.

## Security note
Intentionally single-tenant personal app guarded by a local PIN. The anon key
is public by design; RLS allows anon CRUD, which is correct for this model.
*/

-- Drop old owner-scoped policies
DROP POLICY IF EXISTS "user_select_wallets" ON wallets;
DROP POLICY IF EXISTS "user_insert_wallets" ON wallets;
DROP POLICY IF EXISTS "user_update_wallets" ON wallets;
DROP POLICY IF EXISTS "user_delete_wallets" ON wallets;
DROP POLICY IF EXISTS "anon_select_wallets" ON wallets;
DROP POLICY IF EXISTS "anon_insert_wallets" ON wallets;
DROP POLICY IF EXISTS "anon_update_wallets" ON wallets;
DROP POLICY IF EXISTS "anon_delete_wallets" ON wallets;

DROP POLICY IF EXISTS "user_select_transactions" ON transactions;
DROP POLICY IF EXISTS "user_insert_transactions" ON transactions;
DROP POLICY IF EXISTS "user_update_transactions" ON transactions;
DROP POLICY IF EXISTS "user_delete_transactions" ON transactions;
DROP POLICY IF EXISTS "anon_select_transactions" ON transactions;
DROP POLICY IF EXISTS "anon_insert_transactions" ON transactions;
DROP POLICY IF EXISTS "anon_update_transactions" ON transactions;
DROP POLICY IF EXISTS "anon_delete_transactions" ON transactions;

DROP POLICY IF EXISTS "user_select_user_settings" ON user_settings;
DROP POLICY IF EXISTS "user_insert_user_settings" ON user_settings;
DROP POLICY IF EXISTS "user_update_user_settings" ON user_settings;
DROP POLICY IF EXISTS "anon_select_user_settings" ON user_settings;
DROP POLICY IF EXISTS "anon_insert_user_settings" ON user_settings;
DROP POLICY IF EXISTS "anon_update_user_settings" ON user_settings;

DROP POLICY IF EXISTS "user_select_categories" ON categories;
DROP POLICY IF EXISTS "user_insert_categories" ON categories;
DROP POLICY IF EXISTS "user_update_categories" ON categories;
DROP POLICY IF EXISTS "user_delete_categories" ON categories;
DROP POLICY IF EXISTS "anon_select_categories" ON categories;
DROP POLICY IF EXISTS "anon_insert_categories" ON categories;
DROP POLICY IF EXISTS "anon_update_categories" ON categories;
DROP POLICY IF EXISTS "anon_delete_categories" ON categories;

-- New anon-accessible policies (single-tenant)
CREATE POLICY "anon_select_wallets" ON wallets FOR SELECT
  TO anon, authenticated USING (true);
CREATE POLICY "anon_insert_wallets" ON wallets FOR INSERT
  TO anon, authenticated WITH CHECK (true);
CREATE POLICY "anon_update_wallets" ON wallets FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "anon_delete_wallets" ON wallets FOR DELETE
  TO anon, authenticated USING (true);

CREATE POLICY "anon_select_transactions" ON transactions FOR SELECT
  TO anon, authenticated USING (true);
CREATE POLICY "anon_insert_transactions" ON transactions FOR INSERT
  TO anon, authenticated WITH CHECK (true);
CREATE POLICY "anon_update_transactions" ON transactions FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "anon_delete_transactions" ON transactions FOR DELETE
  TO anon, authenticated USING (true);

CREATE POLICY "anon_select_user_settings" ON user_settings FOR SELECT
  TO anon, authenticated USING (true);
CREATE POLICY "anon_insert_user_settings" ON user_settings FOR INSERT
  TO anon, authenticated WITH CHECK (true);
CREATE POLICY "anon_update_user_settings" ON user_settings FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);

CREATE POLICY "anon_select_categories" ON categories FOR SELECT
  TO anon, authenticated USING (true);
CREATE POLICY "anon_insert_categories" ON categories FOR INSERT
  TO anon, authenticated WITH CHECK (true);
CREATE POLICY "anon_update_categories" ON categories FOR UPDATE
  TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "anon_delete_categories" ON categories FOR DELETE
  TO anon, authenticated USING (true);

-- Drop triggers that auto-set user_id
DROP TRIGGER IF EXISTS set_wallets_user_id ON wallets;
DROP TRIGGER IF EXISTS set_transactions_user_id ON transactions;
DROP TRIGGER IF EXISTS set_user_settings_user_id ON user_settings;
DROP TRIGGER IF EXISTS set_categories_user_id ON categories;
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;

-- Seed default wallet
INSERT INTO wallets (name, balance, icon, color, is_default)
SELECT 'Tunai', 0, 'Banknote', 'blue', true
WHERE NOT EXISTS (SELECT 1 FROM wallets LIMIT 1);

-- Seed default user_settings
INSERT INTO user_settings (whatsapp_number, notification_enabled)
SELECT NULL, true
WHERE NOT EXISTS (SELECT 1 FROM user_settings LIMIT 1);
