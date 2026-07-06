import { useMemo, useState } from 'react';
import { Plus, Search, Pencil, Trash2, Filter } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useTransactions, useWallets, useCategories } from '../../hooks/useData';
import { formatRupiah, formatDateTime } from '../../lib/format';
import { getIcon } from '../../lib/icons';
import { TransactionForm } from './TransactionForm';
import type { Transaction, TransactionType } from '../../lib/types';

export function Transactions() {
  const { transactions, loading, reload } = useTransactions();
  const { wallets, reload: reloadWallets } = useWallets();
  const { reload: reloadCategories } = useCategories();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Transaction | null>(null);
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState<TransactionType | 'all'>('all');
  const [filterWallet, setFilterWallet] = useState('all');
  const [confirmDelete, setConfirmDelete] = useState<Transaction | null>(null);

  const filtered = useMemo(() => {
    return transactions.filter((tx) => {
      if (filterType !== 'all' && tx.type !== filterType) return false;
      if (filterWallet !== 'all' && tx.wallet_id !== filterWallet) return false;
      if (search) {
        const q = search.toLowerCase();
        const matches =
          tx.note?.toLowerCase().includes(q) ||
          tx.categories?.name.toLowerCase().includes(q) ||
          tx.wallets?.name.toLowerCase().includes(q);
        if (!matches) return false;
      }
      return true;
    });
  }, [transactions, filterType, filterWallet, search]);

  const handleEdit = (tx: Transaction) => {
    setEditing(tx);
    setFormOpen(true);
  };

  const handleAdd = () => {
    setEditing(null);
    setFormOpen(true);
  };

  const handleDelete = async (tx: Transaction) => {
    // Reverse wallet balance using latest DB value (avoids stale local state)
    if (tx.wallet_id) {
      const { data: freshWallet } = await supabase
        .from('wallets')
        .select('balance')
        .eq('id', tx.wallet_id)
        .single();
      if (freshWallet) {
        const adjust = tx.type === 'income' ? -Number(tx.amount) : Number(tx.amount);
        await supabase
          .from('wallets')
          .update({ balance: Number(freshWallet.balance) + adjust })
          .eq('id', tx.wallet_id);
      }
    }
    await supabase.from('transactions').delete().eq('id', tx.id);
    setConfirmDelete(null);
    reload();
    reloadWallets();
    reloadCategories();
  };

  const handleSaved = () => {
    reload();
    reloadWallets();
    reloadCategories();
  };

  // Group by date
  const grouped = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    for (const tx of filtered) {
      const key = new Date(tx.created_at).toLocaleDateString('id-ID', {
        weekday: 'long', day: 'numeric', month: 'long', year: 'numeric',
      });
      if (!groups[key]) groups[key] = [];
      groups[key].push(tx);
    }
    return Object.entries(groups);
  }, [filtered]);

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Transaksi</h1>
          <p className="text-slate-500 text-sm mt-0.5">Semua catatan pemasukan dan pengeluaran</p>
        </div>
        <button onClick={handleAdd} className="btn-primary">
          <Plus className="w-4 h-4" />
          Tambah
        </button>
      </div>

      {/* Filters */}
      <div className="card p-4">
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Cari transaksi..."
              className="input pl-11"
            />
          </div>
          <div className="flex gap-3">
            <select value={filterType} onChange={(e) => setFilterType(e.target.value as TransactionType | 'all')} className="input sm:w-40">
              <option value="all">Semua tipe</option>
              <option value="income">Pemasukan</option>
              <option value="expense">Pengeluaran</option>
            </select>
            <select value={filterWallet} onChange={(e) => setFilterWallet(e.target.value)} className="input sm:w-40">
              <option value="all">Semua dompet</option>
              {wallets.map((w) => (
                <option key={w.id} value={w.id}>{w.name}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* List */}
      {loading ? (
        <div className="space-y-3 animate-pulse">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-16 bg-slate-200 rounded-2xl" />
          ))}
        </div>
      ) : grouped.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
            <Filter className="w-7 h-7 text-slate-400" />
          </div>
          <p className="font-semibold text-slate-700">Tidak ada transaksi</p>
          <p className="text-sm text-slate-500 mt-1">Coba ubah filter atau tambah transaksi baru.</p>
          <button onClick={handleAdd} className="btn-primary mt-5">
            <Plus className="w-4 h-4" />
            Tambah Transaksi
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {grouped.map(([dateLabel, items]) => {
            const dayNet = items.reduce((s, t) => s + (t.type === 'income' ? Number(t.amount) : -Number(t.amount)), 0);
            return (
              <div key={dateLabel}>
                <div className="flex items-center justify-between mb-2 px-1">
                  <h3 className="text-sm font-semibold text-slate-500">{dateLabel}</h3>
                  <span className={`text-sm font-semibold ${dayNet >= 0 ? 'text-emerald-600' : 'text-rose-600'}`}>
                    {dayNet >= 0 ? '+' : '−'}{formatRupiah(Math.abs(dayNet))}
                  </span>
                </div>
                <div className="card divide-y divide-slate-100">
                  {items.map((tx) => {
                    const Icon = getIcon(tx.categories?.icon);
                    const isIncome = tx.type === 'income';
                    return (
                      <div key={tx.id} className="flex items-center gap-3 p-4 hover:bg-slate-50/50 transition-colors group">
                        <div className={`w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0 ${isIncome ? 'bg-emerald-50' : 'bg-rose-50'}`}>
                          <Icon className={`w-5 h-5 ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-center gap-2">
                            <p className="font-semibold text-slate-900 text-sm truncate">{tx.categories?.name ?? 'Tanpa kategori'}</p>
                            {tx.wallets && (
                              <span className="text-xs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-md hidden sm:inline">
                                {tx.wallets.name}
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 truncate mt-0.5">
                            {tx.note ? tx.note : '—'} · {formatDateTime(tx.created_at)}
                          </p>
                        </div>
                        <div className="flex items-center gap-1">
                          <p className={`font-bold text-sm mr-2 ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}>
                            {isIncome ? '+' : '−'}{formatRupiah(Number(tx.amount))}
                          </p>
                          <button
                            onClick={() => handleEdit(tx)}
                            className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button
                            onClick={() => setConfirmDelete(tx)}
                            className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>
      )}

      <TransactionForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={handleSaved}
        editing={editing}
      />

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setConfirmDelete(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full animate-scale-in">
            <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 text-rose-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Hapus transaksi?</h3>
            <p className="text-sm text-slate-500 mt-1">
              Transaksi <span className="font-semibold">{confirmDelete.categories?.name ?? 'ini'}</span> sebesar{' '}
              <span className="font-semibold">{formatRupiah(Number(confirmDelete.amount))}</span> akan dihapus permanen.
            </p>
            <div className="flex gap-3 mt-6">
              <button onClick={() => setConfirmDelete(null)} className="btn-secondary flex-1">Batal</button>
              <button onClick={() => handleDelete(confirmDelete)} className="btn bg-rose-500 text-white hover:bg-rose-600 flex-1 px-4 py-2.5 text-sm font-semibold rounded-xl">
                Hapus
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
