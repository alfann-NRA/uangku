import { useMemo, useState } from 'react';
import {
  TrendingUp, TrendingDown, Wallet as WalletIcon, ArrowUpRight, ArrowDownRight,
  Plus, MoreHorizontal, Send, Check
} from 'lucide-react';
import { BarChart as RechartsBarChart, Bar, XAxis, Tooltip as RechartsTooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useTransactions, useWallets, useUserSettings } from '../../hooks/useData';
import { formatRupiah, formatShortDate, shortMonthName } from '../../lib/format';
import { getIcon, getColorClasses } from '../../lib/icons';
import { sendDashboardReportNotif } from '../../lib/telegram';
import { calculateStats } from '../../lib/stats';
import type { Page } from '../layout/AppLayout';
import type { TransactionWithRelations } from '../../lib/types';

interface DashboardProps {
  onNavigate: (page: Page) => void;
  onAddTransaction: () => void;
}

const COLORS = ['#38bdf8', '#fb7185', '#34d399', '#fbbf24', '#c084fc'];

export function Dashboard({ onNavigate, onAddTransaction }: DashboardProps) {
  const { transactions, loading: txLoading } = useTransactions();
  const { wallets, loading: wLoading } = useWallets();
  const { settings } = useUserSettings();
  const [sendingReport, setSendingReport] = useState(false);
  const [reportSent, setReportSent] = useState(false);

  const stats = useMemo(() => {
    return calculateStats(transactions, wallets);
  }, [transactions, wallets]);

  const handleSendReport = async () => {
    setSendingReport(true);
    const success = await sendDashboardReportNotif(settings, stats);
    setSendingReport(false);
    if (success) {
      setReportSent(true);
      setTimeout(() => setReportSent(false), 3000);
    } else {
      alert("Gagal mengirim laporan. Pastikan Token & Chat ID Telegram sudah diatur di Pengaturan.");
    }
  };

  const recentTransactions = transactions.slice(0, 8);
  const loading = txLoading || wLoading;

  if (loading) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-slate-200 rounded-2xl" />
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="h-28 bg-slate-200 rounded-2xl" />
          <div className="h-28 bg-slate-200 rounded-2xl" />
          <div className="h-28 bg-slate-200 rounded-2xl" />
        </div>
        <div className="h-80 bg-slate-200 rounded-2xl" />
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in pb-8">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Dashboard</h1>
          <p className="text-slate-500 text-sm mt-0.5">Ringkasan keuangan kamu</p>
        </div>
        <div className="flex gap-2">
          <button onClick={handleSendReport} disabled={sendingReport || reportSent} className="btn-secondary bg-white shadow-sm border-slate-200 hover:bg-slate-50">
            {sendingReport ? <div className="w-4 h-4 border-2 border-slate-400 border-t-slate-600 rounded-full animate-spin" /> : 
             reportSent ? <Check className="w-4 h-4 text-emerald-500" /> : <Send className="w-4 h-4" />}
            <span className="hidden sm:inline">{reportSent ? 'Terkirim' : 'Kirim Laporan'}</span>
          </button>
          <button onClick={onAddTransaction} className="btn-primary shadow-lg shadow-slate-900/20">
            <Plus className="w-4 h-4" />
            Tambah Transaksi
          </button>
        </div>
      </div>

      {/* Balance hero card */}
      <div className="relative overflow-hidden rounded-[32px] bg-slate-900 p-6 sm:p-10 text-white shadow-2xl shadow-slate-900/20 ring-1 ring-white/10">
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-gradient-to-br from-slate-700/30 to-slate-600/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/3" />
        <div className="absolute bottom-0 left-0 w-[300px] h-[300px] bg-gradient-to-tr from-slate-600/30 to-slate-500/30 rounded-full blur-3xl translate-y-1/3 -translate-x-1/4" />
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <p className="text-slate-400 text-sm font-semibold uppercase tracking-wider">Total Saldo</p>
            <p className="text-4xl sm:text-6xl font-black tracking-tight mt-1 mb-2 text-white drop-shadow-sm">
              {formatRupiah(stats.totalBalance)}
            </p>
            <div className="flex items-center gap-2 mt-4">
              <span className="flex items-center gap-1.5 text-xs font-medium text-emerald-300 bg-emerald-500/10 border border-emerald-500/20 px-2.5 py-1 rounded-full backdrop-blur-md">
                <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
                Realtime Terhubung
              </span>
            </div>
          </div>
          
          <div className="flex items-center gap-3 flex-wrap">
            <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl">
              <div className="w-10 h-10 rounded-full bg-emerald-500/20 flex items-center justify-center">
                <ArrowUpRight className="w-5 h-5 text-emerald-400" />
              </div>
              <div>
                <p className="text-xs text-slate-300">Pemasukan bulan ini</p>
                <p className="font-bold text-white">{formatRupiah(stats.monthIncome)}</p>
              </div>
            </div>
            <div className="flex items-center gap-3 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 shadow-xl">
              <div className="w-10 h-10 rounded-full bg-rose-500/20 flex items-center justify-center">
                <ArrowDownRight className="w-5 h-5 text-rose-400" />
              </div>
              <div>
                <p className="text-xs text-slate-300">Pengeluaran bulan ini</p>
                <p className="font-bold text-white">{formatRupiah(stats.monthExpense)}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <StatCard
          label="Pemasukan Total"
          value={formatRupiah(stats.totalIncome)}
          icon={<TrendingUp className="w-6 h-6" />}
          tone="emerald"
        />
        <StatCard
          label="Pengeluaran Total"
          value={formatRupiah(stats.totalExpense)}
          icon={<TrendingDown className="w-6 h-6" />}
          tone="rose"
        />
        <StatCard
          label={stats.monthNet >= 0 ? 'Surplus Bulan Ini' : 'Defisit Bulan Ini'}
          value={formatRupiah(Math.abs(stats.monthNet))}
          icon={<WalletIcon className="w-6 h-6" />}
          tone={stats.monthNet >= 0 ? 'sky' : 'amber'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart */}
        <div className="card p-6 lg:col-span-2 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-bold text-slate-900 text-lg">Arus Kas 6 Bulan</h2>
              <p className="text-sm text-slate-500">Tren pemasukan vs pengeluaran</p>
            </div>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RechartsBarChart data={stats.chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <XAxis dataKey="label" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: '#64748b' }} dy={10} />
                <RechartsTooltip 
                  cursor={{ fill: '#f1f5f9' }}
                  contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                  formatter={(value: any) => [formatRupiah(Number(value)), undefined]}
                />
                <Bar dataKey="Pemasukan" fill="#34d399" radius={[4, 4, 0, 0]} maxBarSize={40} />
                <Bar dataKey="Pengeluaran" fill="#fb7185" radius={[4, 4, 0, 0]} maxBarSize={40} />
              </RechartsBarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Category breakdown (Pie Chart) */}
        <div className="card p-6 shadow-sm border border-slate-100 flex flex-col">
          <h2 className="font-bold text-slate-900 text-lg mb-1">Pengeluaran</h2>
          <p className="text-sm text-slate-500 mb-2">Berdasarkan Kategori</p>
          
          {stats.categoryBreakdown.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-10 text-center">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                <MoreHorizontal className="w-6 h-6 text-slate-400" />
              </div>
              <p className="text-sm text-slate-500">Belum ada pengeluaran</p>
            </div>
          ) : (
            <div className="flex-1 flex flex-col justify-between">
              <div className="h-40 w-full relative -mt-4">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={stats.categoryBreakdown}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={70}
                      paddingAngle={5}
                      dataKey="amount"
                      stroke="none"
                    >
                      {stats.categoryBreakdown.map((_entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <RechartsTooltip formatter={(value: any) => [formatRupiah(Number(value)), 'Total']} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              
              <div className="space-y-3 mt-2">
                {stats.categoryBreakdown.map((cat, index) => {
                  const Icon = getIcon(cat.icon);
                  const pct = stats.totalCatExpense > 0 ? ((cat.amount / stats.totalCatExpense) * 100).toFixed(0) : 0;
                  return (
                    <div key={cat.name} className="flex items-center justify-between group">
                      <div className="flex items-center gap-3">
                        <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                        <div className="flex items-center gap-2">
                          <Icon className="w-4 h-4 text-slate-400 group-hover:text-slate-600 transition-colors" />
                          <span className="text-sm font-medium text-slate-700">{cat.name}</span>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-sm font-semibold text-slate-900">{formatRupiah(cat.amount)}</p>
                        <p className="text-[10px] text-slate-400 font-medium">{pct}% dari total</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Recent transactions & Wallets row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card p-6 shadow-sm border border-slate-100">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-slate-900 text-lg">Transaksi Terbaru</h2>
            <button onClick={() => onNavigate('transactions')} className="text-sm font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 px-4 py-2 rounded-xl transition-colors">
              Lihat semua
            </button>
          </div>
          {recentTransactions.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-10 text-center">
              <div className="w-12 h-12 bg-slate-100 rounded-full flex items-center justify-center mb-3">
                <ArrowUpRight className="w-6 h-6 text-slate-400" />
              </div>
              <p className="text-sm text-slate-500">Belum ada transaksi. Mulai catat keuanganmu!</p>
              <button onClick={onAddTransaction} className="btn-primary mt-4">
                <Plus className="w-4 h-4" />
                Tambah Transaksi
              </button>
            </div>
          ) : (
            <div className="space-y-1">
              {recentTransactions.map((tx) => (
                <TransactionRow key={tx.id} tx={tx} />
              ))}
            </div>
          )}
        </div>

        <div className="card p-6 shadow-sm border border-slate-100 h-fit">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="font-bold text-slate-900 text-lg flex items-center gap-2">
                Saldo Dompet
              </h2>
            </div>
            <button onClick={() => onNavigate('wallets')} className="text-sm font-semibold text-slate-600 hover:text-slate-900 bg-slate-100 px-4 py-2 rounded-xl transition-colors">
              Kelola
            </button>
          </div>
          {wallets.length === 0 ? (
            <p className="text-sm text-slate-500 py-6 text-center">Belum ada dompet.</p>
          ) : (
            <div className="space-y-3">
              {wallets.map((w) => {
                const Icon = getIcon(w.icon);
                const color = getColorClasses(w.color);
                return (
                  <button
                    key={w.id}
                    onClick={() => onNavigate('wallets')}
                    className="w-full text-left p-4 rounded-2xl border border-slate-100 bg-slate-50 hover:bg-white hover:border-sky-200 hover:shadow-md transition-all group flex items-center justify-between"
                  >
                    <div className="flex items-center gap-4">
                      <div className={`w-12 h-12 ${color.bg} rounded-xl flex items-center justify-center shadow-sm group-hover:scale-110 transition-transform`}>
                        <Icon className={`w-6 h-6 ${color.text}`} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-base flex items-center gap-2">
                          {w.name}
                          {w.is_default && <span className="px-2 py-0.5 rounded-full bg-slate-800 text-white text-[10px] font-bold uppercase tracking-wider">Default</span>}
                        </p>
                        <p className="text-sm text-slate-500 font-medium mt-0.5">Updated realtime</p>
                      </div>
                    </div>
                    <p className="text-lg font-black text-slate-900 tabular-nums">{formatRupiah(Number(w.balance))}</p>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon, tone }: { label: string; value: string; icon: React.ReactNode; tone: 'emerald' | 'rose' | 'sky' | 'amber' }) {
  const tones = {
    emerald: 'bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 text-emerald-600',
    rose: 'bg-gradient-to-br from-rose-50 to-rose-100 border-rose-200 text-rose-600',
    sky: 'bg-gradient-to-br from-sky-50 to-sky-100 border-sky-200 text-sky-600',
    amber: 'bg-gradient-to-br from-amber-50 to-amber-100 border-amber-200 text-amber-600',
  };
  return (
    <div className={`rounded-3xl p-6 border shadow-sm ${tones[tone]} relative overflow-hidden group hover:shadow-md transition-shadow`}>
      <div className="absolute -right-4 -top-4 w-24 h-24 bg-white/40 rounded-full blur-2xl group-hover:bg-white/60 transition-colors" />
      <div className="flex items-center gap-3 mb-4 relative z-10">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center bg-white/50 backdrop-blur-sm shadow-sm`}>
          {icon}
        </div>
        <p className="text-sm font-semibold tracking-wide uppercase opacity-80">{label}</p>
      </div>
      <p className="text-3xl font-black tracking-tight relative z-10">{value}</p>
    </div>
  );
}

function TransactionRow({ tx }: { tx: TransactionWithRelations }) {
  const Icon = getIcon(tx.categories?.icon);
  const isIncome = tx.type === 'income';
  return (
    <div className="flex items-center gap-4 py-3 px-3 -mx-3 rounded-2xl hover:bg-slate-50 transition-colors cursor-pointer group">
      <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-transform group-hover:scale-105 ${isIncome ? 'bg-emerald-100/50' : 'bg-rose-100/50'}`}>
        <Icon className={`w-6 h-6 ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="font-bold text-slate-900 text-sm truncate">{tx.categories?.name ?? 'Tanpa kategori'}</p>
        <p className="text-xs text-slate-500 font-medium truncate mt-0.5">
          {tx.note ? tx.note : '—'} • {formatShortDate(tx.created_at)}
        </p>
      </div>
      <p className={`font-black text-sm tabular-nums ${isIncome ? 'text-emerald-600' : 'text-rose-600'}`}>
        {isIncome ? '+' : '−'}{formatRupiah(Number(tx.amount))}
      </p>
    </div>
  );
}
