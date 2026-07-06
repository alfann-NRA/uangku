import type { TransactionWithRelations, Wallet } from './types';
import { shortMonthName } from './format';

export function calculateStats(transactions: TransactionWithRelations[], wallets: Wallet[]) {
  const now = new Date();
  const thisMonth = now.getMonth();
  const thisYear = now.getFullYear();

  let totalIncome = 0;
  let totalExpense = 0;
  let monthIncome = 0;
  let monthExpense = 0;

  const byMonth: Record<string, { income: number; expense: number }> = {};
  const byCategory: Record<string, { name: string; icon: string; amount: number; color: string }> = {};

  for (const tx of transactions) {
    const d = new Date(tx.created_at);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (!byMonth[key]) byMonth[key] = { income: 0, expense: 0 };
    byMonth[key][tx.type] += Number(tx.amount);

    if (tx.type === 'income') totalIncome += Number(tx.amount);
    else totalExpense += Number(tx.amount);

    if (d.getMonth() === thisMonth && d.getFullYear() === thisYear) {
      if (tx.type === 'income') monthIncome += Number(tx.amount);
      else monthExpense += Number(tx.amount);
    }

    if (tx.type === 'expense' && tx.categories) {
      const catKey = tx.categories.id;
      if (!byCategory[catKey]) {
        byCategory[catKey] = {
          name: tx.categories.name,
          icon: tx.categories.icon ?? 'MoreHorizontal',
          amount: 0,
          color: tx.wallets?.color ?? 'slate',
        };
      }
      byCategory[catKey].amount += Number(tx.amount);
    }
  }

  const totalBalance = wallets.reduce((sum, w) => sum + Number(w.balance), 0);
  const monthNet = monthIncome - monthExpense;

  const chartData: { label: string; Pemasukan: number; Pengeluaran: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(thisYear, thisMonth - i, 1);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const entry = byMonth[key] ?? { income: 0, expense: 0 };
    chartData.push({
      label: shortMonthName(d.getMonth()),
      Pemasukan: entry.income,
      Pengeluaran: entry.expense,
    });
  }

  const categoryBreakdown = Object.values(byCategory)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, 5);
  const totalCatExpense = categoryBreakdown.reduce((s, c) => s + c.amount, 0);

  return {
    totalBalance,
    totalIncome,
    totalExpense,
    monthIncome,
    monthExpense,
    monthNet,
    chartData,
    categoryBreakdown,
    totalCatExpense,
  };
}
