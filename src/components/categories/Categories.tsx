import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Tags, Lock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useCategories } from '../../hooks/useData';
import { getIcon, categoryIcons } from '../../lib/icons';
import { Modal } from '../ui/Modal';
import type { Category, TransactionType } from '../../lib/types';

export function Categories() {
  const { categories, loading, reload } = useCategories();
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Category | null>(null);
  const [tab, setTab] = useState<TransactionType>('expense');

  const filtered = categories.filter((c) => c.type === tab);
  const defaults = filtered.filter((c) => c.is_default);
  const customs = filtered.filter((c) => !c.is_default);

  const handleDelete = async (cat: Category) => {
    await supabase.from('transactions').update({ category_id: null }).eq('category_id', cat.id);
    await supabase.from('categories').delete().eq('id', cat.id);
    setConfirmDelete(null);
    reload();
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Kategori</h1>
          <p className="text-slate-500 text-sm mt-0.5">Atur kategori pemasukan dan pengeluaran</p>
        </div>
        <button onClick={() => { setEditing(null); setFormOpen(true); }} className="btn-primary">
          <Plus className="w-4 h-4" />
          Tambah Kategori
        </button>
      </div>

      {/* Tabs */}
      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl max-w-xs">
        <button
          onClick={() => setTab('expense')}
          className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}
        >
          Pengeluaran
        </button>
        <button
          onClick={() => setTab('income')}
          className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${tab === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}
        >
          Pemasukan
        </button>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 animate-pulse">
          {[...Array(8)].map((_, i) => <div key={i} className="h-24 bg-slate-200 rounded-2xl" />)}
        </div>
      ) : (
        <div className="space-y-6">
          {/* Defaults */}
          {defaults.length > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">Kategori Bawaan</h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {defaults.map((cat) => {
                  const Icon = getIcon(cat.icon);
                  return (
                    <div key={cat.id} className="card p-4 flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tab === 'income' ? 'bg-emerald-50' : 'bg-rose-50'}`}>
                        <Icon className={`w-5 h-5 ${tab === 'income' ? 'text-emerald-600' : 'text-rose-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 text-sm truncate">{cat.name}</p>
                        <p className="text-xs text-slate-400 flex items-center gap-1"><Lock className="w-3 h-3" /> Bawaan</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Customs */}
          <div>
            <h3 className="text-sm font-semibold text-slate-500 mb-3 px-1">Kategori Saya</h3>
            {customs.length === 0 ? (
              <div className="card p-10 flex flex-col items-center justify-center text-center">
                <div className="w-12 h-12 bg-slate-100 rounded-2xl flex items-center justify-center mb-3">
                  <Tags className="w-6 h-6 text-slate-400" />
                </div>
                <p className="text-sm text-slate-500">Belum ada kategori custom. Buat untuk mengelompokkan transaksimu.</p>
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                {customs.map((cat) => {
                  const Icon = getIcon(cat.icon);
                  return (
                    <div key={cat.id} className="card p-4 flex items-center gap-3 group">
                      <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${tab === 'income' ? 'bg-emerald-50' : 'bg-rose-50'}`}>
                        <Icon className={`w-5 h-5 ${tab === 'income' ? 'text-emerald-600' : 'text-rose-600'}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-slate-900 text-sm truncate">{cat.name}</p>
                        <p className="text-xs text-slate-400">Custom</p>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => { setEditing(cat); setFormOpen(true); }}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-slate-100 hover:text-slate-600 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => setConfirmDelete(cat)}
                          className="p-1.5 rounded-lg text-slate-400 hover:bg-rose-50 hover:text-rose-600 opacity-0 group-hover:opacity-100 transition-all"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <CategoryForm
        open={formOpen}
        onClose={() => setFormOpen(false)}
        onSaved={() => { reload(); setFormOpen(false); }}
        editing={editing}
        defaultType={tab}
      />

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm animate-fade-in" onClick={() => setConfirmDelete(null)} />
          <div className="relative bg-white rounded-2xl shadow-xl p-6 max-w-sm w-full animate-scale-in">
            <div className="w-12 h-12 bg-rose-50 rounded-xl flex items-center justify-center mb-4">
              <Trash2 className="w-6 h-6 text-rose-600" />
            </div>
            <h3 className="text-lg font-bold text-slate-900">Hapus kategori?</h3>
            <p className="text-sm text-slate-500 mt-1">
              Kategori <span className="font-semibold">{confirmDelete.name}</span> akan dihapus. Transaksi terkait akan tetap ada tanpa kategori.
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

function CategoryForm({ open, onClose, onSaved, editing, defaultType }: { open: boolean; onClose: () => void; onSaved: () => void; editing: Category | null; defaultType: TransactionType }) {
  const [name, setName] = useState('');
  const [type, setType] = useState<TransactionType>('expense');
  const [icon, setIcon] = useState('MoreHorizontal');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      if (editing) {
        setName(editing.name);
        setType(editing.type);
        setIcon(editing.icon ?? 'MoreHorizontal');
      } else {
        setName('');
        setType(defaultType);
        setIcon('MoreHorizontal');
      }
      setError(null);
    }
  }, [open, editing, defaultType]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!name.trim()) {
      setError('Nama kategori wajib diisi.');
      return;
    }
    setSaving(true);
    const payload = { name: name.trim(), type, icon, is_default: false };
    const result = editing
      ? await supabase.from('categories').update(payload).eq('id', editing.id)
      : await supabase.from('categories').insert(payload);
    if (result.error) {
      setError('Gagal menyimpan kategori.');
      setSaving(false);
      return;
    }
    setSaving(false);
    onSaved();
  };

  return (
    <Modal open={open} onClose={onClose} title={editing ? 'Edit Kategori' : 'Tambah Kategori'}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div>
          <label className="label">Tipe</label>
          <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
            <button
              type="button"
              onClick={() => setType('expense')}
              className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${type === 'expense' ? 'bg-white text-rose-600 shadow-sm' : 'text-slate-500'}`}
            >
              Pengeluaran
            </button>
            <button
              type="button"
              onClick={() => setType('income')}
              className={`py-2.5 rounded-lg text-sm font-semibold transition-all ${type === 'income' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500'}`}
            >
              Pemasukan
            </button>
          </div>
        </div>
        <div>
          <label className="label">Nama Kategori</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="cth. Kopi, Hewan Peliharaan" className="input" required />
        </div>
        <div>
          <label className="label">Ikon</label>
          <div className="grid grid-cols-6 sm:grid-cols-7 gap-2 max-h-40 overflow-y-auto scrollbar-thin p-1">
            {categoryIcons.map((ic) => {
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
        {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 text-sm rounded-xl px-4 py-3">{error}</div>}
        <div className="flex gap-3 pt-2">
          <button type="button" onClick={onClose} className="btn-secondary flex-1">Batal</button>
          <button type="submit" disabled={saving} className="btn-primary flex-1">{saving ? 'Menyimpan...' : 'Simpan'}</button>
        </div>
      </form>
    </Modal>
  );
}
