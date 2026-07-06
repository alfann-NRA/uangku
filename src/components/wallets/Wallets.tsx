import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Star, Wallet as WalletIcon } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useWallets } from '../../hooks/useData';
import { formatRupiah } from '../../lib/format';
import { formatRupiahInput, parseRupiahInput } from '../../lib/format';
import { getIcon, getColorClasses, walletIcons, walletColors } from '../../lib/icons';
import { Modal } from '../ui/Modal';
import type { Wallet } from '../../lib/types';

export function Wallets() {
  const { wallets, loading, reload } = useWallets();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Wallet | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Wallet | null>(null);

  const totalBalance = wallets.reduce((s, w) => s + Number(w.balance), 0);

  const handleSetDefault = async (w: Wallet) => {
    await supabase.from('wallets').update({ is_default: false }).neq('id', w.id);
    await supabase.from('wallets').update({ is_default: true }).eq('id', w.id);
    reload();
  };

  const handleDelete = async (w: Wallet) => {
    await supabase.from('transactions').update({ wallet_id: null }).eq('wallet_id', w.id);
    await supabase.from('wallets').delete().eq('id', w.id);
    setConfirmDelete(null);
    reload();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Dompet</h1>
          <p className="text-slate-500 text-sm mt-0.5">Kelola sumber danau kamu</p>
        </div>
        <button onClick={() => { setEditing(null); setFormOpen(true); }} className="btn-primary">
          <Plus className="w-4 h-4" />
          Tambah Dompet
        </button>
      </div>

      {/* Total */}
      <div className="card p-6 bg-gradient-to-br from-slate-900 to-slate-800 text-white border-0">
        <p className="text-slate-400 text-sm font-medium">Total Saldo Semua Dompet</p>
        <p className="text-3xl font-extrabold tracking-tight mt-1">{formatRupiah(totalBalance)}</p>
        <p className="text-slate-400 text-sm mt-2">{wallets.length} dompet aktif</p>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 animate-pulse">
          {[...Array(3)].map((_, i) => <div key={i} className="h-32 bg-slate-200 rounded-2xl" />)}
        </div>
      ) : wallets.length === 0 ? (
        <div className="card p-12 flex flex-col items-center justify-center text-center">
          <div className="w-14 h-14 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
            <WalletIcon className="w-7 h-7 text-slate-400" />
          </div>
          <p className="font-semibold text-slate-700">Belum ada dompet</p>
          <p className="text-sm text-slate-500 mt-1">Tambahkan dompet untuk mulai mencatat transaksi.</p>
          <button onClick={() => { setEditing(null); setFormOpen(true); }} className="btn-primary mt-5">
            <Plus className="w-4 h-4" />
            Tambah Dompet
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {wallets.map((w) => {
            const Icon = getIcon(w.icon);
            const color = getColorClasses(w.color);
            return (
              <div key={w.id} className="card p-5 group hover:shadow-md transition-shadow">
                <div className="flex items-start justify-between mb-4">
                  <div className={`w-12 h-12 ${color.bg} rounded-xl flex items-center justify-center`}>
                    <Icon className={`w-6 h-6 ${color.text}`} />
                  </div>
                  <div className="flex items-center gap-1">
                    {w.is_default ? (
                      <span className="flex items-center gap-1 text-xs font-semibold text-sky-600 bg-sky-50 px-2 py-1 rounded-md">
                        <Star className="w-3 h-3 fill-sky-500 text-sky-500" />
                        Default
                      </span>
                    ) : (
                      <button
                        onClick={() => handleSetDefault(w)}
                        title="Jadikan default"
                        className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Star className="w-4 h-4" />
                      </button>
                    )}
                    <button
                      onClick={() => { setEditing(w); setFormOpen(true); }}
                      className="p-2 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setConfirmDelete(w)}
                      className="p-2 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="font-semibold text-slate-900">{w.name}</p>
                <p className="text-2xl font-extrabold text-slate-900 tracking-tight mt-1">{formatRupiah(Number(w.balance))}</p>
              </div>
            );
          })}
        </div>
      )}

      <WalletForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={() => { reload(); setFormOpen(false); }}
        editing={editing}
      />

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setConfirmDelete(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full animate-scale-in">
            <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 text-rose-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Hapus dompet?</h3>
            <p className="text-sm text-slate-500 mt-1">
              Dompet <span className="font-semibold">{confirmDelete.name}</span> akan dihapus. Transaksi terkait akan tetap ada tanpa dompet.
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

function WalletForm({ open, onClose, onSaved, editing }: { open: boolean; onClose: () => void; onSaved: () => void; editing: Wallet | null }) {
  const [name, setName] = useState('');
  const [balance, setBalance] = useState('');
  const [icon, setIcon] = useState('Banknote');
  const [color, setColor] = useState('blue');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (editing) {
        setName(editing.name);
        setBalance(formatRupiahInput(String(editing.balance)));
        setIcon(editing.icon ?? 'Banknote');
        setColor(getColorClasses(editing.color).name);
      } else {
        setName('');
        setBalance('');
        setIcon('Banknote');
        setColor('blue');
      }
      setError(null);
    }
  }, [open, editing]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Nama dompet wajib diisi.');
      return;
    }
    setSaving(true);
    const payload = {
      name: name.trim(),
      balance: parseRupiahInput(balance),
      icon,
      color,
    };
    const result = editing
      ? await supabase.from('wallets').update(payload).eq('id', editing.id)
      : await supabase.from('wallets').insert(payload);
    if (result.error) {
      setError('Gagal menyimpan dompet.');
      setSaving(false);
      return;
    }
    setSaving(false);
    onSaved();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Dompet' : 'Tambah Dompet'}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="label">Nama Dompet</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="cth. Tunai, BCA, GoPay" className="input" required />
        </div>
        <div>
          <label className="label">Saldo Awal</label>
          <div className="relative">
            <span className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 font-medium text-sm">Rp</span>
            <input type="text" inputMode="numeric" value={balance} onChange={(e) => setBalance(formatRupiahInput(e.target.value))} placeholder="0" className="input pl-10" />
          </div>
        </div>
        <div>
          <label className="label">Ikon</label>
          <div className="grid grid-cols-6 sm:grid-cols-9 gap-2">
            {walletIcons.map((ic) => {
              const Icon = getIcon(ic);
              const active = icon === ic;
              return (
                <button
                  key={ic}
                  type="button"
                  onClick={() => setIcon(ic)}
                  className={`aspect-square rounded-xl flex items-center justify-center border transition-all ${
                    active ? 'border-sky-400 bg-sky-50 text-sky-600 ring-2 ring-sky-100' : 'border-slate-200 text-slate-500 hover:bg-slate-50'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                </button>
              );
            })}
          </div>
        </div>
        <div>
          <label className="label">Warna</label>
          <div className="flex gap-2 flex-wrap">
            {walletColors.map((c) => (
              <button
                key={c.name}
                type="button"
                onClick={() => setColor(c.name)}
                className={`w-10 h-10 rounded-xl ${c.solid} flex items-center justify-center transition-all ${
                  color === c.name ? 'ring-2 ring-offset-2 ring-slate-400 scale-110' : 'hover:scale-105'
                }`}
              >
                {color === c.name && <Star className="w-4 h-4 text-white fill-white" />}
              </button>
            ))}
          </div>
        </div>
        {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl px-4 py-3">{error}</div>}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Batal</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Menyimpan...' : 'Simpan'}</button>
        </div>
      </form>
    </Modal>
  );
}
