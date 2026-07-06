import { useState } from 'react';
import { AuthProvider, useAuth } from './lib/auth';
import { AuthScreen } from './components/auth/AuthScreen';
import { AppLayout, type Page } from './components/layout/AppLayout';
import { Dashboard } from './components/dashboard/Dashboard';
import { Transactions } from './components/transactions/Transactions';
import { TransactionForm } from './components/transactions/TransactionForm';
import { Wallets } from './components/wallets/Wallets';
import { Categories } from './components/categories/Categories';
import { Settings } from './components/settings/Settings';
import { useTransactions, useWallets, useCategories } from './hooks/useData';

function AppContent() {
  const { isAuthed, loading } = useAuth();
  const [page, setPage] = useState<Page>('dashboard');
  const [txFormOpen, setTxFormOpen] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-sky-200 border-t-sky-500 rounded-full animate-spin" />
          <p className="text-sm text-slate-500 font-medium">Memuat UangKita...</p>
        </div>
      </div>
    );
  }

  if (!isAuthed) {
    return <AuthScreen />;
  }

  return (
    <>
      <AppLayout current={page} onNavigate={setPage}>
        {page === 'dashboard' && <Dashboard onNavigate={setPage} onAddTransaction={() => setTxFormOpen(true)} />}
        {page === 'transactions' && <Transactions />}
        {page === 'wallets' && <Wallets />}
        {page === 'categories' && <Categories />}
        {page === 'settings' && <Settings />}
      </AppLayout>
      <GlobalTransactionForm open={txFormOpen} onClose={() => setTxFormOpen(false)} />
    </>
  );
}

function GlobalTransactionForm({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { reload: reloadTx } = useTransactions();
  const { reload: reloadWallets } = useWallets();
  const { reload: reloadCat } = useCategories();
  return (
    <TransactionForm
      open={open}
      onClose={onClose}
      onSaved={() => { reloadTx(); reloadWallets(); reloadCat(); }}
    />
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
