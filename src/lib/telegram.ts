import { formatRupiah } from './format';
import type { TransactionWithRelations, UserSettings } from './types';

export async function sendTelegramMessage(token: string, chatId: string, text: string) {
  const url = `https://api.telegram.org/bot${token}/sendMessage`;
  try {
    const response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ chat_id: chatId, text, parse_mode: 'HTML' }),
    });
    return response.ok;
  } catch (error) {
    console.error('Failed to send Telegram message:', error);
    return false;
  }
}

export async function sendTransactionNotif(settings: UserSettings | null, tx: TransactionWithRelations) {
  if (!settings?.notification_enabled || !settings.telegram_bot_token || !settings.telegram_chat_id) return;

  const typeLabel = tx.type === 'income' ? '🟢 Pemasukan Baru' : '🔴 Pengeluaran Baru';
  const amountStr = formatRupiah(Number(tx.amount));
  const categoryStr = tx.categories?.name ?? 'Tanpa kategori';
  const walletStr = tx.wallets?.name ?? 'Tanpa dompet';
  const noteStr = tx.note ? `\n📝 Catatan: ${tx.note}` : '';
  
  const text = `<b>${typeLabel}</b>\n\n💰 Jumlah: <b>${amountStr}</b>\n📂 Kategori: ${categoryStr}\n💳 Dompet: ${walletStr}${noteStr}`;
  
  await sendTelegramMessage(settings.telegram_bot_token, settings.telegram_chat_id, text);
}

export async function sendDashboardReportNotif(
  settings: UserSettings | null,
  stats: { totalBalance: number; monthIncome: number; monthExpense: number; monthNet: number }
) {
  if (!settings?.notification_enabled || !settings.telegram_bot_token || !settings.telegram_chat_id) return false;

  const balanceStr = formatRupiah(stats.totalBalance);
  const incomeStr = formatRupiah(stats.monthIncome);
  const expenseStr = formatRupiah(stats.monthExpense);
  const netStr = formatRupiah(Math.abs(stats.monthNet));
  const netLabel = stats.monthNet >= 0 ? '📈 Surplus' : '📉 Defisit';
  
  const text = `<b>📊 Laporan Keuangan UangKita</b>\n\n💳 Total Saldo Saat Ini: <b>${balanceStr}</b>\n\n📅 <b>Bulan Ini:</b>\n🟢 Pemasukan: ${incomeStr}\n🔴 Pengeluaran: ${expenseStr}\n${netLabel}: <b>${netStr}</b>`;
  
  return await sendTelegramMessage(settings.telegram_bot_token, settings.telegram_chat_id, text);
}
