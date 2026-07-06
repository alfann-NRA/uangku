import { useState, useEffect } from 'react';
import { Wallet, Delete } from 'lucide-react';
import { useAuth } from '../../lib/auth';

export function AuthScreen() {
  const { signIn } = useAuth();
  const [pin, setPin] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [shake, setShake] = useState(false);

  const handleDigit = (d: string) => {
    if (pin.length >= 6) return;
    setError(null);
    setPin((p) => p + d);
  };

  const handleDelete = () => {
    setError(null);
    setPin((p) => p.slice(0, -1));
  };

  useEffect(() => {
    if (pin.length === 6) {
      const result = signIn(pin);
      if (result.error) {
        setError(result.error);
        setShake(true);
        setTimeout(() => setShake(false), 500);
        setPin('');
      }
    }
  }, [pin, signIn]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-slate-50 p-4">
      <div className="w-full max-w-sm">
        {/* Brand */}
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 bg-slate-900 rounded-[24px] flex items-center justify-center text-white shadow-xl shadow-slate-900/10 mb-5">
            <Wallet className="w-8 h-8" />
          </div>
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">UangKita</h1>
          <p className="text-slate-500 text-sm mt-2">Masukkan PIN untuk masuk</p>
        </div>

        {/* PIN dots */}
        <div className={`flex items-center justify-center gap-3 mb-8 ${shake ? 'animate-shake' : ''}`}>
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div
              key={i}
              className={`w-4 h-4 rounded-full transition-all duration-300 ${
                i < pin.length
                  ? 'bg-slate-900 scale-110'
                  : 'bg-slate-200'
              }`}
            />
          ))}
        </div>

        {/* Error */}
        {error && (
          <p className="text-center text-rose-600 text-sm font-medium mb-6 animate-scale-in">
            {error}
          </p>
        )}

        {/* Keypad */}
        <div className="grid grid-cols-3 gap-3 sm:gap-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((d) => (
            <button
              key={d}
              onClick={() => handleDigit(d)}
              className="aspect-square max-h-20 mx-auto w-full rounded-2xl bg-white border border-slate-200 text-2xl font-bold text-slate-800 shadow-sm hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all"
            >
              {d}
            </button>
          ))}
          <div className="aspect-square max-h-20" />
          <button
            onClick={() => handleDigit('0')}
            className="aspect-square max-h-20 mx-auto w-full rounded-2xl bg-white border border-slate-200 text-2xl font-bold text-slate-800 shadow-sm hover:bg-slate-50 hover:border-slate-300 active:scale-95 transition-all"
          >
            0
          </button>
          <button
            onClick={handleDelete}
            className="aspect-square max-h-20 mx-auto w-full rounded-2xl bg-transparent text-slate-500 hover:bg-slate-100 active:scale-95 transition-all flex items-center justify-center"
          >
            <Delete className="w-7 h-7" />
          </button>
        </div>
      </div>
    </div>
  );
}
