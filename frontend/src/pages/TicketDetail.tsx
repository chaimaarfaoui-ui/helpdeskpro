import { useCallback, useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { Pencil, Send, Trash2 } from 'lucide-react';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { NEXT_STATUS } from '../types';
import type { HistoryEntry, Ticket, TicketComment, TicketStatus, User } from '../types';
import { ConfirmDialog, EmptyState, ErrorAlert, PageHeader, PriorityBadge, Spinner, StatusBadge, fmtDate, label } from '../components/ui';

export default function TicketDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, hasRole } = useAuth();
  const [ticket, setTicket] = useState<Ticket | null>(null);
  const [comments, setComments] = useState<TicketComment[]>([]);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [tab, setTab] = useState<'comments' | 'history'>('comments');
  const [newComment, setNewComment] = useState('');
  const [assignee, setAssignee] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    try {
      const [t, c, h] = await Promise.all([
        api.get<Ticket>(`/tickets/${id}`),
        api.get<TicketComment[]>(`/tickets/${id}/comments`),
        api.get<HistoryEntry[]>(`/tickets/${id}/history`),
      ]);
      setTicket(t.data); setComments(c.data); setHistory(h.data);
    } catch (e) {
      setError(errorMessage(e));
    }
  }, [id]);

  useEffect(() => { void load(); }, [load]);
  useEffect(() => {
    if (hasRole('ADMIN', 'TECHNICIAN')) api.get<User[]>('/users/technicians').then((r) => setTechnicians(r.data)).catch(() => undefined);
  }, [hasRole]);

  async function run(action: () => Promise<unknown>) {
    setBusy(true);
    setError(null);
    try { await action(); await load(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  }

  if (!ticket) return error ? <ErrorAlert message={error} /> : <Spinner />;

  const isAdmin = user?.role === 'ADMIN';
  const isOwner = ticket.createdBy.id === user?.id;
  const isAssignee = ticket.assignedTo?.id === user?.id;
  const canEdit = isAdmin || (user?.role === 'EMPLOYEE' && isOwner && ticket.status === 'OPEN') || (user?.role === 'TECHNICIAN' && isAssignee);
  const canDelete = isAdmin || (user?.role === 'EMPLOYEE' && isOwner && ticket.status === 'OPEN');
  const canAssign = isAdmin || user?.role === 'TECHNICIAN';
  const assignOptions = isAdmin ? technicians : technicians.filter((t) => t.id === user?.id);
  const statusOptions: TicketStatus[] = isAdmin || isAssignee
    ? NEXT_STATUS[ticket.status]
    : user?.role === 'EMPLOYEE' && isOwner && ticket.status === 'RESOLVED' ? ['CLOSED'] : [];

  async function addComment(e: FormEvent) {
    e.preventDefault();
    if (!newComment.trim()) return;
    await run(async () => { await api.post(`/tickets/${id}/comments`, { content: newComment }); setNewComment(''); });
  }

  return (
    <>
      <PageHeader
        title={`#${ticket.id} ${ticket.title}`}
        subtitle={`Created by ${ticket.createdBy.fullName} on ${fmtDate(ticket.createdAt)}`}
        actions={<>
          {canEdit && <Link to={`/tickets/${ticket.id}/edit`} className="btn-secondary"><Pencil className="h-4 w-4" /> Edit</Link>}
          {canDelete && <button className="btn-danger" onClick={() => setConfirmDelete(true)}><Trash2 className="h-4 w-4" /> Delete</button>}
        </>}
      />
      <ErrorAlert message={error} />

      <div className="mt-4 grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          <div className="card p-5">
            <h2 className="mb-2 font-semibold text-slate-900">Description</h2>
            <p className="whitespace-pre-wrap text-sm text-slate-700">{ticket.description}</p>
          </div>

          <div className="card">
            <div className="flex border-b border-slate-200">
              {(['comments', 'history'] as const).map((t) => (
                <button key={t} onClick={() => setTab(t)}
                  className={`px-5 py-3 text-sm font-medium ${tab === t ? 'border-b-2 border-blue-600 text-blue-700' : 'text-slate-500'}`}>
                  {label(t)} ({t === 'comments' ? comments.length : history.length})
                </button>
              ))}
            </div>
            <div className="p-5">
              {tab === 'comments' ? (
                <>
                  {comments.length === 0 ? <EmptyState title="No comments yet" /> : (
                    <ul className="mb-4 space-y-4">
                      {comments.map((c) => (
                        <li key={c.id} className="rounded-lg bg-slate-50 p-3 text-sm">
                          <p className="mb-1 font-medium text-slate-800">{c.author.fullName} <span className="font-normal text-slate-400">· {fmtDate(c.createdAt)}</span></p>
                          <p className="whitespace-pre-wrap text-slate-700">{c.content}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                  <form onSubmit={addComment} className="flex gap-2">
                    <input className="input" placeholder="Write a comment…" maxLength={2000} value={newComment} onChange={(e) => setNewComment(e.target.value)} />
                    <button className="btn-primary" disabled={busy || !newComment.trim()}><Send className="h-4 w-4" /></button>
                  </form>
                </>
              ) : history.length === 0 ? <EmptyState title="No history" /> : (
                <ol className="space-y-3">
                  {history.map((h) => (
                    <li key={h.id} className="border-l-2 border-blue-200 pl-4 text-sm">
                      <p className="font-medium text-slate-800">{h.details}</p>
                      <p className="text-xs text-slate-500">{h.actor.fullName} · {fmtDate(h.createdAt)}</p>
                    </li>
                  ))}
                </ol>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          <div className="card space-y-4 p-5 text-sm">
            <div><p className="text-slate-500">Status</p><StatusBadge status={ticket.status} /></div>
            <div><p className="text-slate-500">Priority</p><PriorityBadge priority={ticket.priority} /></div>
            <div><p className="text-slate-500">Category</p><p className="font-medium">{ticket.categoryName}</p></div>
            <div><p className="text-slate-500">Assigned to</p><p className="font-medium">{ticket.assignedTo?.fullName ?? 'Unassigned'}</p></div>
            <div><p className="text-slate-500">Last updated</p><p className="font-medium">{fmtDate(ticket.updatedAt)}</p></div>
          </div>

          {statusOptions.length > 0 && (
            <div className="card p-5">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Change status</h3>
              <div className="flex flex-wrap gap-2">
                {statusOptions.map((s) => (
                  <button key={s} className="btn-secondary" disabled={busy}
                    onClick={() => run(() => api.patch(`/tickets/${id}/status`, { status: s }))}>
                    {label(s)}
                  </button>
                ))}
              </div>
            </div>
          )}

          {canAssign && ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' && (
            <div className="card p-5">
              <h3 className="mb-3 text-sm font-semibold text-slate-900">Assign technician</h3>
              <select className="input mb-2" value={assignee} onChange={(e) => setAssignee(e.target.value)}>
                <option value="">Select…</option>
                {assignOptions.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
              </select>
              <button className="btn-primary w-full" disabled={!assignee || busy}
                onClick={() => run(() => api.patch(`/tickets/${id}/assignee`, { technicianId: Number(assignee) }))}>
                Assign
              </button>
            </div>
          )}
        </div>
      </div>

      <ConfirmDialog
        open={confirmDelete} danger busy={busy} title="Delete ticket?" confirmLabel="Delete"
        message="This permanently removes the ticket, its comments and its history."
        onCancel={() => setConfirmDelete(false)}
        onConfirm={() => run(async () => { await api.delete(`/tickets/${id}`); navigate('/tickets'); })}
      />
    </>
  );
}
