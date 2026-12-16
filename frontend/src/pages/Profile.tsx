import { useState } from 'react';
import type { FormEvent } from 'react';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import type { User } from '../types';
import { Badge, ErrorAlert, PageHeader, label } from '../components/ui';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [fullName, setFullName] = useState(user?.fullName ?? '');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [profileMsg, setProfileMsg] = useState<string | null>(null);
  const [pwMsg, setPwMsg] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function saveProfile(e: FormEvent) {
    e.preventDefault();
    setError(null); setProfileMsg(null);
    try {
      const { data } = await api.put<User>('/users/me', { fullName });
      updateUser(data);
      setProfileMsg('Profile updated.');
    } catch (err) { setError(errorMessage(err)); }
  }

  async function changePassword(e: FormEvent) {
    e.preventDefault();
    setError(null); setPwMsg(null);
    try {
      await api.put('/users/me/password', { currentPassword, newPassword });
      setCurrentPassword(''); setNewPassword('');
      setPwMsg('Password changed.');
    } catch (err) { setError(errorMessage(err)); }
  }

  if (!user) return null;
  return (
    <>
      <PageHeader title="Profile" subtitle="Your account details" />
      <ErrorAlert message={error} />
      <div className="mt-4 grid max-w-4xl gap-6 md:grid-cols-2">
        <form onSubmit={saveProfile} className="card space-y-4 p-6">
          <h2 className="font-semibold text-slate-900">Account</h2>
          <div><p className="text-sm text-slate-500">Email</p><p className="font-medium">{user.email}</p></div>
          <div><p className="text-sm text-slate-500">Role</p><Badge tone="blue">{label(user.role)}</Badge></div>
          <div>
            <label className="label" htmlFor="fn">Full name</label>
            <input id="fn" className="input" required maxLength={120} value={fullName} onChange={(e) => setFullName(e.target.value)} />
          </div>
          {profileMsg && <p className="text-sm text-emerald-600">{profileMsg}</p>}
          <button className="btn-primary">Save</button>
        </form>
        <form onSubmit={changePassword} className="card space-y-4 p-6">
          <h2 className="font-semibold text-slate-900">Change password</h2>
          <div>
            <label className="label" htmlFor="cp">Current password</label>
            <input id="cp" type="password" className="input" required value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} />
          </div>
          <div>
            <label className="label" htmlFor="np">New password (min. 8)</label>
            <input id="np" type="password" className="input" required minLength={8} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} />
          </div>
          {pwMsg && <p className="text-sm text-emerald-600">{pwMsg}</p>}
          <button className="btn-primary">Update password</button>
        </form>
      </div>
    </>
  );
}
