import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { Lock, Mail, UserPlus } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function AuthPage({ mode }: { mode: 'login' | 'register' }) {
  const { user, loading, login, register } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  if (loading) return <div className="min-h-screen grid place-items-center text-cyan">Initializing system...</div>;
  if (user) return <Navigate to="/" replace />;

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError('');
    try {
      if (mode === 'login') await login(form.email, form.password);
      else await register(form.username, form.email, form.password);
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    }
  }

  return (
    <main className="grid min-h-screen place-items-center px-4 py-10">
      <form onSubmit={submit} className="glass scanline w-full max-w-md rounded-md p-6 shadow-violet">
        <p className="text-xs uppercase tracking-[.35em] text-cyan">Awakening Protocol</p>
        <h1 className="mt-3 text-4xl font-black">Solo Leveling</h1>
        <p className="mt-2 text-sm text-slate-300">Become the main character of your own growth system.</p>
        <div className="mt-8 space-y-4">
          {mode === 'register' && (
            <label className="block">
              <span className="mb-2 block text-sm text-slate-300">Username</span>
              <div className="flex items-center gap-3 rounded-md border border-white/10 bg-black/25 px-3">
                <UserPlus className="h-5 w-5 text-cyan" />
                <input className="w-full bg-transparent py-3 outline-none" value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} />
              </div>
            </label>
          )}
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Email</span>
            <div className="flex items-center gap-3 rounded-md border border-white/10 bg-black/25 px-3">
              <Mail className="h-5 w-5 text-cyan" />
              <input className="w-full bg-transparent py-3 outline-none" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
            </div>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm text-slate-300">Password</span>
            <div className="flex items-center gap-3 rounded-md border border-white/10 bg-black/25 px-3">
              <Lock className="h-5 w-5 text-cyan" />
              <input className="w-full bg-transparent py-3 outline-none" type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} />
            </div>
          </label>
        </div>
        {error && <p className="mt-4 rounded-md border border-red-400/30 bg-red-500/10 p-3 text-sm text-red-200">{error}</p>}
        <button className="mt-6 w-full rounded-md bg-cyan px-4 py-3 font-black text-void transition hover:shadow-neon">
          {mode === 'login' ? 'Enter System' : 'Create Hunter'}
        </button>
        <button type="button" onClick={() => navigate(mode === 'login' ? '/register' : '/login')} className="mt-4 w-full text-sm text-slate-300 hover:text-cyan">
          {mode === 'login' ? 'Need an account?' : 'Already awakened?'}
        </button>
      </form>
    </main>
  );
}
