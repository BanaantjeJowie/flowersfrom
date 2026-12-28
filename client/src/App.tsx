import { useEffect, useState, createContext, useContext, type ReactElement } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import { api } from './lib/api';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { StudioPage } from './pages/StudioPage';
import { GiftPage } from './pages/GiftPage';

interface AuthState {
  username: string | null;
  checked: boolean;
  refresh: () => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthState>({ username: null, checked: false, refresh: async () => {}, signOut: async () => {} });
export const useAuth = () => useContext(AuthContext);

export default function App(): ReactElement {
  const [username, setUsername] = useState<string | null>(null);
  const [checked, setChecked] = useState(false);

  const refresh = async () => {
    try {
      const me = await api.me();
      setUsername(me.authenticated ? me.username ?? null : null);
    } catch {
      setUsername(null);
    } finally {
      setChecked(true);
    }
  };

  const signOut = async () => {
    try { await api.logout(); } catch { /* ignore */ }
    setUsername(null);
  };

  useEffect(() => { refresh(); }, []);

  return (
    <AuthContext.Provider value={{ username, checked, refresh, signOut }}>
      <Routes>
        <Route path="/gift/:token" element={<GiftPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route
          path="/studio"
          element={checked ? (username ? <StudioPage /> : <Navigate to="/login" replace />) : <Splash />}
        />
        <Route
          path="/"
          element={checked ? (username ? <DashboardPage /> : <Navigate to="/login" replace />) : <Splash />}
        />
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
