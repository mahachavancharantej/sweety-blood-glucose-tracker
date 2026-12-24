import { useEffect, useState } from 'react';
import { api, tokenStore } from './api.js';
import AuthForm from './components/AuthForm.jsx';
import Dashboard from './components/Dashboard.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(!!tokenStore.get());

  useEffect(() => {
    if (!tokenStore.get()) return;
    api.me().then((r) => setUser(r.user)).catch(() => tokenStore.clear()).finally(() => setChecking(false));
  }, []);

  const logout = () => { tokenStore.clear(); setUser(null); };

  if (checking) return <p className="center muted">Loading…</p>;
  return user ? <Dashboard user={user} onLogout={logout} /> : <AuthForm onAuth={setUser} />;
}
