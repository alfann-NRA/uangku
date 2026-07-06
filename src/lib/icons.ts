import {
  Wallet, Gift, TrendingUp, Sparkles, MoreHorizontal,
  UtensilsCrossed, Car, ShoppingBag, Receipt, Gamepad2,
  Heart, GraduationCap, Banknote, CreditCard, PiggyBank,
  Smartphone, Building2, Briefcase, Coins, Landmark,
  type LucideIcon,
} from 'lucide-react';

const iconMap: Record<string, LucideIcon> = {
  Wallet,
  Gift,
  TrendingUp,
  Sparkles,
  MoreHorizontal,
  UtensilsCrossed,
  Car,
  ShoppingBag,
  Receipt,
  Gamepad2,
  Heart,
  GraduationCap,
  Banknote,
  CreditCard,
  PiggyBank,
  Smartphone,
  Building2,
  Briefcase,
  Coins,
  Landmark,
};

export function getIcon(name: string | null | undefined): LucideIcon {
  if (!name) return MoreHorizontal;
  return iconMap[name] ?? MoreHorizontal;
}

export const walletIcons = [
  'Banknote', 'CreditCard', 'PiggyBank', 'Smartphone',
  'Building2', 'Briefcase', 'Coins', 'Landmark', 'Wallet',
];

export const categoryIcons = [
  'Wallet', 'Gift', 'TrendingUp', 'Sparkles', 'MoreHorizontal',
  'UtensilsCrossed', 'Car', 'ShoppingBag', 'Receipt', 'Gamepad2',
  'Heart', 'GraduationCap', 'CreditCard', 'PiggyBank', 'Smartphone',
  'Building2', 'Briefcase', 'Coins', 'Landmark',
];

export const walletColors = [
  { name: 'blue', bg: 'bg-blue-50', text: 'text-blue-600', ring: 'ring-blue-200', solid: 'bg-blue-500' },
  { name: 'green', bg: 'bg-emerald-50', text: 'text-emerald-600', ring: 'ring-emerald-200', solid: 'bg-emerald-500' },
  { name: 'amber', bg: 'bg-amber-50', text: 'text-amber-600', ring: 'ring-amber-200', solid: 'bg-amber-500' },
  { name: 'rose', bg: 'bg-rose-50', text: 'text-rose-600', ring: 'ring-rose-200', solid: 'bg-rose-500' },
  { name: 'violet', bg: 'bg-violet-50', text: 'text-violet-600', ring: 'ring-violet-200', solid: 'bg-violet-500' },
  { name: 'cyan', bg: 'bg-cyan-50', text: 'text-cyan-600', ring: 'ring-cyan-200', solid: 'bg-cyan-500' },
  { name: 'slate', bg: 'bg-slate-100', text: 'text-slate-600', ring: 'ring-slate-200', solid: 'bg-slate-500' },
];

export function getColorClasses(colorName: string | null | undefined) {
  const found = walletColors.find((c) => c.name === colorName);
  if (found) return found;
  // Try to match legacy "bg-blue-100" style
  if (colorName?.startsWith('bg-blue')) return walletColors[0];
  if (colorName?.startsWith('bg-emerald') || colorName?.startsWith('bg-green')) return walletColors[1];
  if (colorName?.startsWith('bg-amber') || colorName?.startsWith('bg-yellow')) return walletColors[2];
  if (colorName?.startsWith('bg-rose') || colorName?.startsWith('bg-red')) return walletColors[3];
  if (colorName?.startsWith('bg-violet') || colorName?.startsWith('bg-purple')) return walletColors[4];
  if (colorName?.startsWith('bg-cyan')) return walletColors[5];
  return walletColors[6];
}
