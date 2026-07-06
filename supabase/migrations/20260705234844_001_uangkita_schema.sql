/*
# UangKita Finance Tracker - Initial Schema

This migration creates the core database structure for UangKita, a multi-user
personal finance tracking application.

## 1. New Tables

### `categories`
Stores transaction categories including predefined defaults and user-created custom categories.
- `id` (uuid, primary key) - Auto-generated unique identifier
- `name` (text, not null) - Category name (e.g., "Makanan", "Gaji")
- `type` (text, not null) - Either 'income' or 'expense'
- `icon` (text) - Lucide icon name for display
- `is_default` (boolean, default false) - True for predefined system categories
- `user_id` (uuid, nullable) - NULL = global default, non-null = custom per user
- `created_at` (timestamptz) - Creation timestamp

### `transactions`
Stores all financial transactions.
- `id` (uuid, primary key) - Auto-generated unique identifier
- `amount` (decimal, not null) - Transaction amount in Indonesian Rupiah
- `type` (text, not null) - Either 'income' or 'expense'
- `category_id` (uuid, foreign key) - Reference to categories table
- `wallet_id` (uuid, foreign key) - Reference to wallets table
- `note` (text) - Optional user note for the transaction
- `user_id` (uuid, not null, default auth.uid()) - Owner
- `created_at` (timestamptz) - Transaction timestamp

### `wallets`
Stores user's financial accounts/wallets.
- `id` (uuid, primary key) - Auto-generated unique identifier
- `name` (text, not null) - Wallet name (e.g., "Cash", "BCA", "GoPay")
- `balance` (decimal, default 0) - Current balance
- `icon` (text) - Lucide icon name for display
- `color` (text) - Color theme for the wallet
- `is_default` (boolean, default false) - Whether this is the default wallet
- `user_id` (uuid, not null, default auth.uid()) - Owner
- `created_at` (timestamptz) - Creation timestamp

### `user_settings`
Stores application settings including WhatsApp notification configuration.
- `id` (uuid, primary key) - Auto-generated unique identifier
- `whatsapp_number` (text) - Destination WhatsApp number for reports
- `notification_enabled` (boolean, default true) - Toggle for WhatsApp notifications
- `user_id` (uuid, not null, unique, default auth.uid()) - Owner (1 user = 1 settings)
- `created_at` (timestamptz) - Creation timestamp
- `updated_at` (timestamptz) - Last update timestamp

## 2. Security (Row Level Security)
- RLS enabled on all tables.
- Multi-tenant app with auth: each user can only access their own data.
- Categories: users can read global defaults (user_id IS NULL) + their own custom categories.
- Owner columns default to auth.uid() so inserts omitting user_id still satisfy policies.

## 3. Indexes
- Index on transactions.created_at for efficient date sorting
- Index on transactions.type for filtering by income/expense
- Index on user_id columns for all tables

## 4. Triggers
- Auto-set user_id on insert for wallets, transactions, user_settings.
- Auto-set user_id on custom categories (is_default = false).
- Auto-create default wallet + settings for new auth users.

## 5. Seed Data
Predefined global categories inserted (user_id IS NULL):
- Income: Gaji, Bonus, Investasi, Hadiah, Lainnya
- Expense: Makanan, Transportasi, Belanja, Tagihan, Hiburan, Kesehatan, Pendidikan, Lainnya
*/

-- ============================================================
-- CATEGORIES
-- ============================================================
CREATE TABLE IF NOT EXISTS categories (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  icon text,
  is_default boolean NOT NULL DEFAULT false,
  user_id uuid REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE categories ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_select_categories" ON categories;
CREATE POLICY "user_select_categories" ON categories FOR SELECT
  TO authenticated USING (user_id IS NULL OR auth.uid() = user_id);

DROP POLICY IF EXISTS "user_insert_categories" ON categories;
CREATE POLICY "user_insert_categories" ON categories FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_update_categories" ON categories;
CREATE POLICY "user_update_categories" ON categories FOR UPDATE
  TO authenticated USING (auth.uid() = user_id AND is_default = false)
  WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_delete_categories" ON categories;
CREATE POLICY "user_delete_categories" ON categories FOR DELETE
  TO authenticated USING (auth.uid() = user_id AND is_default = false);

-- ============================================================
-- WALLETS
-- ============================================================
CREATE TABLE IF NOT EXISTS wallets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  balance decimal(15,2) NOT NULL DEFAULT 0,
  icon text,
  color text DEFAULT 'bg-slate-100',
  is_default boolean NOT NULL DEFAULT false,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE wallets ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_select_wallets" ON wallets;
CREATE POLICY "user_select_wallets" ON wallets FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_insert_wallets" ON wallets;
CREATE POLICY "user_insert_wallets" ON wallets FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_update_wallets" ON wallets;
CREATE POLICY "user_update_wallets" ON wallets FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_delete_wallets" ON wallets;
CREATE POLICY "user_delete_wallets" ON wallets FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- TRANSACTIONS
-- ============================================================
CREATE TABLE IF NOT EXISTS transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  amount decimal(15,2) NOT NULL,
  type text NOT NULL CHECK (type IN ('income', 'expense')),
  category_id uuid REFERENCES categories(id) ON DELETE SET NULL,
  wallet_id uuid REFERENCES wallets(id) ON DELETE SET NULL,
  note text,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_select_transactions" ON transactions;
CREATE POLICY "user_select_transactions" ON transactions FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_insert_transactions" ON transactions;
CREATE POLICY "user_insert_transactions" ON transactions FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_update_transactions" ON transactions;
CREATE POLICY "user_update_transactions" ON transactions FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_delete_transactions" ON transactions;
CREATE POLICY "user_delete_transactions" ON transactions FOR DELETE
  TO authenticated USING (auth.uid() = user_id);

-- ============================================================
-- USER_SETTINGS
-- ============================================================
CREATE TABLE IF NOT EXISTS user_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  whatsapp_number text,
  notification_enabled boolean NOT NULL DEFAULT true,
  user_id uuid NOT NULL DEFAULT auth.uid() REFERENCES auth.users(id) ON DELETE CASCADE UNIQUE,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE user_settings ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "user_select_user_settings" ON user_settings;
CREATE POLICY "user_select_user_settings" ON user_settings FOR SELECT
  TO authenticated USING (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_insert_user_settings" ON user_settings;
CREATE POLICY "user_insert_user_settings" ON user_settings FOR INSERT
  TO authenticated WITH CHECK (auth.uid() = user_id);

DROP POLICY IF EXISTS "user_update_user_settings" ON user_settings;
CREATE POLICY "user_update_user_settings" ON user_settings FOR UPDATE
  TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- ============================================================
-- INDEXES
-- ============================================================
CREATE INDEX IF NOT EXISTS idx_transactions_created_at ON transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_transactions_type ON transactions(type);
CREATE INDEX IF NOT EXISTS idx_wallets_user_id ON wallets(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_user_settings_user_id ON user_settings(user_id);
CREATE INDEX IF NOT EXISTS idx_categories_user_id ON categories(user_id);

-- ============================================================
-- TRIGGERS: auto-set user_id on insert
-- ============================================================
CREATE OR REPLACE FUNCTION set_user_id()
RETURNS TRIGGER AS $$
BEGIN
  NEW.user_id = auth.uid();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS set_wallets_user_id ON wallets;
CREATE TRIGGER set_wallets_user_id
  BEFORE INSERT ON wallets
  FOR EACH ROW EXECUTE FUNCTION set_user_id();

DROP TRIGGER IF EXISTS set_transactions_user_id ON transactions;
CREATE TRIGGER set_transactions_user_id
  BEFORE INSERT ON transactions
  FOR EACH ROW EXECUTE FUNCTION set_user_id();

DROP TRIGGER IF EXISTS set_user_settings_user_id ON user_settings;
CREATE TRIGGER set_user_settings_user_id
  BEFORE INSERT ON user_settings
  FOR EACH ROW EXECUTE FUNCTION set_user_id();

CREATE OR REPLACE FUNCTION set_category_user_id()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.is_default = false THEN
    NEW.user_id = auth.uid();
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS set_categories_user_id ON categories;
CREATE TRIGGER set_categories_user_id
  BEFORE INSERT ON categories
  FOR EACH ROW EXECUTE FUNCTION set_category_user_id();

-- ============================================================
-- AUTO-CREATE SETUP FOR NEW USERS
-- ============================================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO wallets (name, balance, icon, color, is_default, user_id)
  VALUES ('Tunai', 0, 'Banknote', 'bg-blue-100', true, NEW.id);

  INSERT INTO user_settings (user_id, whatsapp_number, notification_enabled)
  VALUES (NEW.id, NULL, true)
  ON CONFLICT (user_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
  AFTER INSERT ON auth.users
  FOR EACH ROW EXECUTE FUNCTION handle_new_user();

-- ============================================================
-- SEED DEFAULT CATEGORIES (global, user_id IS NULL)
-- ============================================================
INSERT INTO categories (name, type, icon, is_default, user_id)
SELECT name, type, icon, true, NULL
FROM (VALUES
  ('Gaji', 'income', 'Wallet'),
  ('Bonus', 'income', 'Gift'),
  ('Investasi', 'income', 'TrendingUp'),
  ('Hadiah', 'income', 'Sparkles'),
  ('Lainnya', 'income', 'MoreHorizontal'),
  ('Makanan', 'expense', 'UtensilsCrossed'),
  ('Transportasi', 'expense', 'Car'),
  ('Belanja', 'expense', 'ShoppingBag'),
  ('Tagihan', 'expense', 'Receipt'),
  ('Hiburan', 'expense', 'Gamepad2'),
  ('Kesehatan', 'expense', 'Heart'),
  ('Pendidikan', 'expense', 'GraduationCap'),
  ('Lainnya', 'expense', 'MoreHorizontal')
) AS t(name, type, icon)
WHERE NOT EXISTS (
  SELECT 1 FROM categories WHERE name = t.name AND type = t.type AND user_id IS NULL
);
