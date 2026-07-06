import { createContext, useContext, useState, type ReactNode } from 'react';

const DEFAULT_PIN = '555666';
const STORAGE_KEY = 'uangkita_pin_auth';
const PIN_KEY = 'uangkita_custom_pin';

interface AuthContextValue {
  isAuthed: boolean;
  loading: boolean;
  signIn: (pin: string) => { error: string | null };
  signOut: () => void;
  changePin: (newPin: string) => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [isAuthed, setIsAuthed] = useState<boolean>(() => {
    return localStorage.getItem(STORAGE_KEY) === 'true';
  });
  const [loading] = useState(false);
  const [validPin, setValidPin] = useState(() => {
    return localStorage.getItem(PIN_KEY) || DEFAULT_PIN;
  });

  const signIn = (pin: string) => {
    if (pin === validPin) {
      localStorage.setItem(STORAGE_KEY, 'true');
      setIsAuthed(true);
      return { error: null };
    }
    return { error: 'PIN salah. Coba lagi.' };
  };

  const signOut = () => {
    localStorage.removeItem(STORAGE_KEY);
    setIsAuthed(false);
  };

  const changePin = (newPin: string) => {
    localStorage.setItem(PIN_KEY, newPin);
    setValidPin(newPin);
  };

  return (
    <AuthContext.Provider value={{ isAuthed, loading, signIn, signOut, changePin }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
