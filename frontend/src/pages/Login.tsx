import { useState } from 'react';
import type { FormEvent } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { LifeBuoy, Loader2 } from 'lucide-react';
import { useAuth } from '../auth/AuthContext';
import { errorMessage } from '../api/client';
import { ErrorAlert } from '../components/ui';

const DEMO = [
  { role: 'Admin', email: 'admin@helpdesk.local', password: 'Admin@123' },
  { role: 'Technician', email: 'tech@helpdesk.local', password: 'Tech@1234' },
  { role: 'Employee', email: 'employee@helpdesk.local', password: 'Employee@123' },
];

export default function Login() {
  const { user, login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  if (user) return <Navigate to="/dashboard" replace />;

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      await login(email, password);
      navigate('/dashboard');
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-gradient-to-br from-navy-950 via-navy-900 to-navy-700 p-4">
      <div className="w-full max-w-md">
        <div className="mb-6 flex items-center justify-center gap-2 text-2xl font-semibold text-white">
          <LifeBuoy className="h-8 w-8 text-blue-400" /> HelpDesk Pro
        </div>
        <form onSubmit={submit} className="card space-y-4 p-6">
          <h1 className="text-xl font-semibold text-slate-900">Sign in</h1>
          <ErrorAlert message={error} />
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input id="email" type="email" required className="input" value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="password">Password</label>
            <input id="password" type="password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <button className="btn-primary w-full" disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} Sign in
          </button>
          <p className="text-center text-sm text-slate-500">
            No account? <Link to="/register" className="font-medium text-blue-600 hover:underline">Register</Link>
          </p>
        </form>
        <div className="mt-4 rounded-xl bg-white/10 p-4 text-sm text-slate-200">
          <p className="mb-2 font-medium">Demo accounts (click to fill)</p>
          <div className="flex flex-wrap gap-2">
            {DEMO.map((d) => (
              <button key={d.role} type="button" className="rounded-lg bg-white/15 px-3 py-1 hover:bg-white/25"
                onClick={() => { setEmail(d.email); setPassword(d.password); }}>
                {d.role}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
