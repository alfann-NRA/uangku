import { useEffect, useState } from 'react';
import { User, Bell, MessageCircle, Save, LogOut, Check, Lock } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../lib/auth';
import { useUserSettings } from '../../hooks/useData';

export function Settings() {
  const { signOut, changePin } = useAuth();
  const { settings, reload } = useUserSettings();
  const [whatsapp, setWhatsapp] = useState('');
  const [telegramBotToken, setTelegramBotToken] = useState('');
  const [telegramChatId, setTelegramChatId] = useState('');
  const [notifEnabled, setNotifEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [newPinInput, setNewPinInput] = useState('');
  const [pinSaved, setPinSaved] = useState(false);

  const handleSavePin = () => {
    if (newPinInput.length === 6) {
      changePin(newPinInput);
      setPinSaved(true);
      setNewPinInput('');
      setTimeout(() => setPinSaved(false), 2500);
    }
  };

  useEffect(() => {
    if (settings) {
      setWhatsapp(settings.whatsapp_number ?? '');
      setTelegramBotToken(settings.telegram_bot_token ?? '');
      setTelegramChatId(settings.telegram_chat_id ?? '');
      setNotifEnabled(settings.notification_enabled);
    }
  }, [settings]);

  const handleSave = async () => {
    setSaving(true);
    setSaved(false);
    if (settings) {
      await supabase
        .from('user_settings')
        .update({ 
          whatsapp_number: whatsapp.trim() || null, 
          telegram_bot_token: telegramBotToken.trim() || null,
          telegram_chat_id: telegramChatId.trim() || null,
          notification_enabled: notifEnabled, 
          updated_at: new Date().toISOString() 
        })
        .eq('id', settings.id);
    } else {
      await supabase
        .from('user_settings')
        .insert({ 
          whatsapp_number: whatsapp.trim() || null, 
          telegram_bot_token: telegramBotToken.trim() || null,
          telegram_chat_id: telegramChatId.trim() || null,
          notification_enabled: notifEnabled 
        });
    }
    setSaving(false);
    setSaved(true);
    reload();
    setTimeout(() => setSaved(false), 2500);
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      <div>
        <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">Pengaturan</h1>
        <p className="text-slate-500 text-sm mt-0.5">Kelola profil dan preferensi notifikasi</p>
      </div>

      {/* Profile */}
      <div className="card p-6">
        <h2 className="font-bold text-slate-900 mb-4">Profil</h2>
        <div className="flex items-center gap-4 mb-5">
          <div className="w-16 h-16 bg-gradient-to-br from-sky-400 to-cyan-500 rounded-2xl flex items-center justify-center text-white">
            <User className="w-8 h-8" />
          </div>
          <div className="min-w-0">
            <p className="font-semibold text-slate-900">Pengguna UangKita</p>
            <p className="text-sm text-slate-500">Masuk dengan PIN</p>
          </div>
        </div>
        <div className="p-4 border border-slate-100 bg-slate-50 rounded-xl space-y-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-200 rounded-xl flex items-center justify-center">
              <Lock className="w-5 h-5 text-slate-700" />
            </div>
            <div>
              <p className="font-semibold text-slate-900 text-sm">Ganti PIN Akses</p>
              <p className="text-xs text-slate-500">Ubah 6 digit PIN untuk masuk aplikasi</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <input
              type="text"
              maxLength={6}
              value={newPinInput}
              onChange={(e) => setNewPinInput(e.target.value.replace(/\D/g, ''))}
              placeholder="Masukkan 6 digit PIN baru"
              className="input flex-1"
            />
            <button 
              onClick={handleSavePin} 
              disabled={newPinInput.length !== 6}
              className="btn-secondary"
            >
              {pinSaved ? <Check className="w-4 h-4 text-emerald-600" /> : 'Ubah PIN'}
            </button>
          </div>
        </div>
      </div>

      {/* Notifications */}
      <div className="card p-6">
        <h2 className="font-bold text-slate-900 mb-1">Notifikasi Bot (Telegram / WhatsApp)</h2>
        <p className="text-sm text-slate-500 mb-5">Terima ringkasan dan notif transaksi baru</p>

        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-emerald-50 rounded-xl flex items-center justify-center">
                <Bell className="w-5 h-5 text-emerald-600" />
              </div>
              <div>
                <p className="font-semibold text-slate-900 text-sm">Aktifkan Notifikasi</p>
                <p className="text-xs text-slate-500">Kirim peringatan transaksi baru</p>
              </div>
            </div>
              <button
                onClick={() => setNotifEnabled(!notifEnabled)}
                className={`relative w-12 h-7 rounded-full transition-colors ${notifEnabled ? 'bg-slate-900' : 'bg-slate-300'}`}
              >
              <span className={`absolute top-1 left-1 w-5 h-5 bg-white rounded-full shadow-sm transition-transform ${notifEnabled ? 'translate-x-5' : ''}`} />
            </button>
          </div>

          <div className="p-4 border border-slate-100 bg-slate-50 rounded-xl space-y-4">
            <h3 className="text-sm font-semibold text-slate-700">Pengaturan Telegram</h3>
            <div>
              <label className="label">Bot Token</label>
              <div className="relative">
                <MessageCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  value={telegramBotToken}
                  onChange={(e) => setTelegramBotToken(e.target.value)}
                  placeholder="123456:ABC-DEF1234ghIkl-zyx57W2v1u123ew11"
                  className="input pl-11"
                  disabled={!notifEnabled}
                />
              </div>
              <p className="text-xs text-slate-400 mt-1.5">Didapat dari @BotFather.</p>
            </div>
            <div>
              <label className="label">Chat ID</label>
              <div className="relative">
                <MessageCircle className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  value={telegramChatId}
                  onChange={(e) => setTelegramChatId(e.target.value)}
                  placeholder="123456789"
                  className="input pl-11"
                  disabled={!notifEnabled}
                />
              </div>
              <p className="text-xs text-slate-400 mt-1.5">ID Chat akun Anda.</p>
            </div>
          </div>
        </div>

        <button onClick={handleSave} disabled={saving} className="btn-primary mt-6">
          {saving ? 'Menyimpan...' : saved ? (
            <><Check className="w-4 h-4" /> Tersimpan</>
          ) : (
            <><Save className="w-4 h-4" /> Simpan Perubahan</>
          )}
        </button>
      </div>

      {/* Danger zone */}
      <div className="card p-6 border-rose-200">
        <h2 className="font-bold text-slate-900 mb-1">Akun</h2>
        <p className="text-sm text-slate-500 mb-4">Kelola sesi akun kamu</p>
        <button onClick={signOut} className="btn-danger">
          <LogOut className="w-4 h-4" />
          Keluar dari Akun
        </button>
      </div>

      <p className="text-center text-xs text-slate-400 pt-4">UangKita v1.0 · Pencatat Keuangan Pribadi</p>
    </div>
  );
}
