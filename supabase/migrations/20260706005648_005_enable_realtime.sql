/*
# Enable Supabase Realtime on all tables

Adds the tables to the Supabase Realtime publication so the frontend
postgres_changes subscriptions receive INSERT/UPDATE/DELETE events
instantly — the Dashboard wallet balances and recent transactions
list update without a page refresh.

## Changes
- Add wallets, transactions, categories, user_settings to the
  `supabase_realtime` publication.
*/

ALTER PUBLICATION supabase_realtime ADD TABLE wallets;
ALTER PUBLICATION supabase_realtime ADD TABLE transactions;
ALTER PUBLICATION supabase_realtime ADD TABLE categories;
ALTER PUBLICATION supabase_realtime ADD TABLE user_settings;
