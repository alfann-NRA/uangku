export type TransactionType = 'income' | 'expense';

export interface Category {
  id: string;
  name: string;
  type: TransactionType;
  icon: string | null;
  is_default: boolean;
  user_id: string | null;
  created_at: string;
}

export interface Wallet {
  id: string;
  name: string;
  balance: number;
  icon: string | null;
  color: string | null;
  is_default: boolean;
  user_id: string;
  created_at: string;
}

export interface Transaction {
  id: string;
  amount: number;
  type: TransactionType;
  category_id: string | null;
  wallet_id: string | null;
  note: string | null;
  user_id: string;
  created_at: string;
  categories?: Category | null;
  wallets?: Wallet | null;
}

export interface UserSettings {
  id: string;
  whatsapp_number: string | null;
  notification_enabled: boolean;
  telegram_bot_token: string | null;
  telegram_chat_id: string | null;
  user_id: string;
  created_at: string;
  updated_at: string;
}

export interface TransactionWithRelations extends Transaction {
  categories: Category | null;
  wallets: Wallet | null;
}
