import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Pencil, Plus, Search, UserCheck, UserX } from 'lucide-react';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { ROLES } from '../types';
import type { Role, User } from '../types';
import { Badge, ConfirmDialog, EmptyState, ErrorAlert, Modal, PageHeader, Spinner, fmtDate, label } from '../components/ui';

interface FormState { id?: number; fullName: string; email: string; password: string; role: Role; active: boolean }
const blank = (role: Role): FormState => ({ fullName: '', email: '', password: '', role, active: true });

export default function Users({ role }: { role?: Role }) {
  const { user: me } = useAuth();
  const [users, setUsers] = useState<User[] | null>(null);
  const [q, setQ] = useState('');
  const [roleFilter, setRoleFilter] = useState<string>(role ?? '');
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState<FormState | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [toggle, setToggle] = useState<User | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const params: Record<string, string> = {};
      if (q) params.q = q;
      if (roleFilter) params.role = roleFilter;
      const { data } = await api.get<User[]>('/users', { params });
      setUsers(data);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [q, roleFilter]);

  useEffect(() => { void load(); }, [load]);

  async function save(e: FormEvent) {
    e.preventDefault();
    if (!form) return;
    setBusy(true);
    setFormError(null);
    try {
      if (form.id) await api.put(`/users/${form.id}`, { fullName: form.fullName, role: form.role, active: form.active });
      else await api.post('/users', { fullName: form.fullName, email: form.email, password: form.password, role: form.role });
      setForm(null);
      await load();
    } catch (err) {
      setFormError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function confirmToggle() {
    if (!toggle) return;
    setBusy(true);
    try {
      await api.patch(`/users/${toggle.id}/active`, { active: !toggle.active });
      setToggle(null);
      await load();
    } catch (err) {
      setError(errorMessage(err));
      setToggle(null);
    } finally {
      setBusy(false);
    }
  }

  const title = role === 'TECHNICIAN' ? 'Technicians' : 'Users';

  return (
    <>
      <PageHeader
        title={title}
        subtitle={role === 'TECHNICIAN' ? 'Manage support staff' : 'Manage accounts and roles'}
        actions={<button className="btn-primary" onClick={() => { setFormError(null); setForm(blank(role ?? 'EMPLOYEE')); }}><Plus className="h-4 w-4" /> Add {role === 'TECHNICIAN' ? 'technician' : 'user'}</button>}
      />
      <div className="card mb-4 flex flex-wrap gap-3 p-4">
        <div className="relative min-w-[220px] flex-1">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="input pl-9" placeholder="Search name or email…" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        {!role && (
          <select className="input w-48" value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} aria-label="Role">
            <option value="">All roles</option>
            {ROLES.map((r) => <option key={r} value={r}>{label(r)}</option>)}
          </select>
        )}
      </div>
      <ErrorAlert message={error} />

      <div className="card overflow-x-auto">
        {!users ? <Spinner /> : users.length === 0 ? <EmptyState title="No users found" /> : (
          <table className="w-full min-w-[700px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr><th className="th">Name</th><th className="th">Email</th><th className="th">Role</th><th className="th">Status</th><th className="th">Joined</th><th className="th" /></tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="td font-medium">{u.fullName}</td>
                  <td className="td text-slate-600">{u.email}</td>
                  <td className="td"><Badge tone="blue">{label(u.role)}</Badge></td>
                  <td className="td"><Badge tone={u.active ? 'green' : 'red'}>{u.active ? 'Active' : 'Deactivated'}</Badge></td>
                  <td className="td text-slate-500">{fmtDate(u.createdAt)}</td>
                  <td className="td">
                    <div className="flex justify-end gap-1">
                      <button className="rounded p-2 text-slate-500 hover:bg-slate-100" title="Edit" onClick={() => { setFormError(null); setForm({ ...u, password: '' }); }}><Pencil className="h-4 w-4" /></button>
                      {u.id !== me?.id && (
                        <button className="rounded p-2 text-slate-500 hover:bg-slate-100" title={u.active ? 'Deactivate' : 'Activate'} onClick={() => setToggle(u)}>
                          {u.active ? <UserX className="h-4 w-4" /> : <UserCheck className="h-4 w-4" />}
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <Modal open={form !== null} title={form?.id ? 'Edit user' : 'Add user'} onClose={() => setForm(null)}>
        {form && (
          <form onSubmit={save} className="space-y-4">
            <ErrorAlert message={formError} />
            <div>
              <label className="label">Full name</label>
              <input className="input" required maxLength={120} value={form.fullName} onChange={(e) => setForm({ ...form, fullName: e.target.value })} />
            </div>
            {!form.id && (
              <>
                <div>
                  <label className="label">Email</label>
                  <input type="email" className="input" required value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                </div>
                <div>
                  <label className="label">Temporary password (min. 8)</label>
                  <input type="password" className="input" required minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                </div>
              </>
            )}
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value as Role })}>
                {ROLES.map((r) => <option key={r} value={r}>{label(r)}</option>)}
              </select>
            </div>
            {form.id && (
              <label className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> Account active
              </label>
            )}
            <div className="flex justify-end gap-2">
              <button type="button" className="btn-secondary" onClick={() => setForm(null)}>Cancel</button>
              <button className="btn-primary" disabled={busy}>Save</button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={toggle !== null} busy={busy} danger={toggle?.active}
        title={toggle?.active ? 'Deactivate account?' : 'Activate account?'}
        message={toggle?.active ? `${toggle.fullName} will no longer be able to sign in.` : `${toggle?.fullName} will be able to sign in again.`}
        confirmLabel={toggle?.active ? 'Deactivate' : 'Activate'}
        onCancel={() => setToggle(null)} onConfirm={confirmToggle}
      />
    </>
  );
}
