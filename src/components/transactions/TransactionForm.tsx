import { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useCategories, useWallets, useUserSettings, useTransactions } from '../../hooks/useData';
import { formatRupiahInput, parseRupiahInput } from '../../lib/format';
import { getIcon } from '../../lib/icons';
import { sendTransactionNotif, sendDashboardReportNotif } from '../../lib/telegram';
import { calculateStats } from '../../lib/stats';
import { Modal } from '../ui/Modal';
import type { Transaction, TransactionType } from '../../lib/types';

interface TransactionFormProps {
  open: boolean;
  onClose: () => void;
  onSaved: () => void;
  editing?: Transaction | null;
}

export function TransactionForm({ open, onClose, onSaved, editing }: TransactionFormProps) {
  const { categories } = useCategories();
  const { wallets } = useWallets();
  const { transactions } = useTransactions();
  const { settings } = useUserSettings();
  const [type, setType] = useState<TransactionType>('expense');
  const [amount, setAmount] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [walletId, setWalletId] = useState('');
  const [note, setNote] = useState('');
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (editing) {
        setType(editing.type);
        setAmount(formatRupiahInput(String(editing.amount)));
        setCategoryId(editing.category_id ?? '');
        setWalletId(editing.wallet_id ?? '');
        setNote(editing.note ?? '');
        setDate(editing.created_at.slice(0, 10));
      } else {
        setType('expense');
        setAmount('');
        setCategoryId('');
        setWalletId(wallets.find((w) => w.is_default)?.id ?? '');
        setNote('');
        setDate(new Date().toISOString().slice(0, 10));
      }
      setError(null);
    }
  }, [open, editing, wallets]);

  const filteredCategories = categories.filter((c) => c.type === type);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const amt = parseRupiahInput(amount);
    if (!amt || amt <= 0) {
      setError('Masukkan jumlah yang valid.');
      return;
    }
    setSaving(true);

    const payload = {
      amount: amt,
      type,
      category_id: categoryId || null,
      wallet_id: walletId || null,
      note: note.trim() || null,
      created_at: new Date(date + 'T' + new Date().toTimeString().slice(0, 8)).toISOString(),
    };

    let result;
    if (editing) {
      result = await supabase.from('transactions').update(payload).eq('id', editing.id);
    } else {
      result = await supabase.from('transactions').insert(payload);
    }

    if (result.error) {
      setError('Gagal menyimpan transaksi. Coba lagi.');
      setSaving(false);
      return;
    }

    // Update wallet balance (fetch fresh balance to avoid stale local state)
    if (walletId) {
      const { data: freshWallet } = await supabase
        .from('wallets')
        .select('balance')
        .eq('id', walletId)
        .single();
      if (freshWallet) {
        const currentBalance = Number(freshWallet.balance);
        const signedAmt = type === 'income' ? amt : -amt;
        if (editing) {
          const oldSigned = editing.type === 'income' ? Number(editing.amount) : -Number(editing.amount);
          if (editing.wallet_id && editing.wallet_id !== walletId) {
            // Wallet changed: reverse old effect on previous wallet
            const { data: oldFresh } = await supabase
              .from('wallets')
              .select('balance')
              .eq('id', editing.wallet_id)
              .single();
            if (oldFresh) {
              await supabase
                .from('wallets')
                .update({ balance: Number(oldFresh.balance) - oldSigned })
                .eq('id', editing.wallet_id);
            }
            // New wallet gets the new signed amount
            await supabase
              .from('wallets')
              .update({ balance: currentBalance + signedAmt })
              .eq('id', walletId);
          } else {
            // Same wallet: replace old effect with new
            await supabase
              .from('wallets')
              .update({ balance: currentBalance - oldSigned + signedAmt })
              .eq('id', walletId);
          }
        } else {
          // New transaction: add signed amount
          await supabase
            .from('wallets')
            .update({ balance: currentBalance + signedAmt })
            .eq('id', walletId);
        }
      }
    }

    setSaving(false);
    onSaved();
    onClose();

    // Send Telegram Notification for new transaction (if not editing)
    if (!editing) {
      // Find category and wallet to pass manually
      const cat = categories.find(c => c.id === categoryId) ?? null;
      const wal = wallets.find(w => w.id === walletId) ?? null;
      const mockTx = {
        amount: amt,
        type,
        note: note.trim() || null,
        categories: cat,
        wallets: wal,
        created_at: new Date().toISOString(),
      } as any;
      
      // Hitung simulasi summary baru
      const newTransactions = [mockTx, ...transactions];
      const newWallets = wallets.map(w => 
        w.id === walletId 
          ? { ...w, balance: Number(w.balance) + (type === 'income' ? amt : -amt) } 
          : w
      );
      
      const stats = calculateStats(newTransactions, newWallets);
      
      // Kirim notif transaksi dan juga summary
      sendTransactionNotif(settings, mockTx)
        .then(() => sendDashboardReportNotif(settings, stats))
        .catch(console.error);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Transaksi' : 'Tambah Transaksi'}>
      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Type toggle */}
        <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
          <button
            type="button"
            onClick={() => { setType('expense'); setCategoryId(''); }}
            className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
              type === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            Pengeluaran
          </button>
          <button
            type="button"
            onClick={() => { setType('income'); setCategoryId(''); }}
            className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${
              type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'
            }`}
          >
            Pemasukan
          </button>
        </div>

        {/* Amount */}
        <div>
          <label className="label">Jumlah</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">Rp</span>
            <input
              type="text"
              inputMode="numeric"
              required
              value={amount}
              onChange={(e) => setAmount(formatRupiahInput(e.target.value))}
              placeholder="0"
              className="input pl-10 text-lg font-semibold"
            />
          </div>
        </div>

        {/* Category */}
        <div>
          <label className="label">Kategori</label>
          <div className="grid grid-cols-4 sm:grid-cols-5 gap-2">
            {filteredCategories.map((cat) => {
              const Icon = getIcon(cat.icon);
              const active = categoryId === cat.id;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setCategoryId(cat.id)}
                  className={`flex flex-col items-center gap-1.5 p-2.5 rounded-xl border transition-all ${
                    active
                      ? 'border-sky-400 bg-sky-50 ring-2 ring-sky-100'
                      : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  <div className={`w-9 h-9 rounded-lg flex items-center justify-center ${active ? 'bg-sky-100' : 'bg-slate-100'}`}>
                    <Icon className={`w-4.5 h-4.5 ${active ? 'text-sky-600' : 'text-slate-600'}`} />
                  </div>
                  <span className={`text-[11px] font-medium text-center leading-tight truncate w-full ${active ? 'text-sky-700' : 'text-slate-600'}`}>
                    {cat.name}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Wallet */}
        <div>
          <label className="label">Dompet</label>
          <select value={walletId} onChange={(e) => setWalletId(e.target.value)} className="input">
            <option value="">Pilih dompet</option>
            {wallets.map((w) => (
              <option key={w.id} value={w.id}>{w.name}</option>
            ))}
          </select>
        </div>

        {/* Date */}
        <div>
          <label className="label">Tanggal</label>
          <input type="date" value={date} onChange={(e) => setDate(e.target.value)} className="input" required />
        </div>

        {/* Note */}
        <div>
          <label className="label">Catatan (opsional)</label>
          <textarea
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Tambah catatan..."
            rows={2}
            className="input resize-none"
          />
        </div>

        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl px-4 py-3">
            {error}
          </div>
        )}

        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Batal</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">
            {saving ? 'Menyimpan...' : 'Simpan'}
          </button>
        </div>
      </form>
    </Modal>
  );
}
