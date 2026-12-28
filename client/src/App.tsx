import { useEffect, useState, createContext, useContext, type ReactElement, type ReactNode } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { api } from './lib/api';
import type { AccountRole } from './lib/types';
import { LoginPage } from './pages/LoginPage';
import { RegisterPage } from './pages/RegisterPage';
import { AccountPage } from './pages/AccountPage';
import { DashboardPage } from './pages/DashboardPage';
import { StudioPage } from './pages/StudioPage';
import { GiftPage } from './pages/GiftPage';

interface AuthState {
  username: string | null;
  role: AccountRole | null;
  checked: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({ username: null, role: null, checked: false, refresh: async () => {}, signOut: async () => {} });
export const useAuth = () => useContext(AuthContext);

export default function App(): ReactElement {
  const [username, setUsername] = useState<string | null>(null);
  const [role, setRole] = useState<AccountRole | null>(null);
  const [checked, setChecked] = useState(false);

  const refresh = async () => {
    try {
      const me = await api.me();
      setUsername(me.authenticated ? me.username ?? null : null);
      setRole(me.authenticated ? (me.role ?? 'member') : null);
    } catch {
      setUsername(null);
      setRole(null);
    } finally {
      setChecked(true);
    }
  };

  const signOut = async () => {
    try { await api.logout(); } catch { /* ignore */ }
    setUsername(null);
    setRole(null);
  };

  useEffect(() => { refresh(); }, []);

  const guard = (node: ReactNode) => (checked ? (username ? <>{node}</> : <Navigate to="/login" replace />) : <Splash />);

  return (
    <AuthContext.Provider value={{ username, role, checked, refresh, signOut }}>
      <Routes>
        <Route path="/gift/:token" element={<GiftPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/account" element={guard(<AccountPage />)} />
        <Route path="/studio" element={guard(<StudioPage />)} />
        <Route path="/" element={guard(<DashboardPage />)} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthContext.Provider>
  );
}

function Splash(): ReactElement {
  return (
    <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', color: 'var(--ink-soft)' }}>
      <span className="ff-font-hand" style={{ fontSize: 22 }}>growing your bouquet…</span>
    </div>
  );
}
