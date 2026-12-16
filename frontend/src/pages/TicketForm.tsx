import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import api, { errorMessage } from '../api/client';
import { PRIORITIES } from '../types';
import type { Category, Priority, Ticket } from '../types';
import { ErrorAlert, PageHeader, Spinner, label } from '../components/ui';

export default function TicketForm() {
  const { id } = useParams();
  const editing = Boolean(id);
  const navigate = useNavigate();
  const [categories, setCategories] = useState<Category[]>([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<Priority>('MEDIUM');
  const [categoryId, setCategoryId] = useState('');
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function init() {
      try {
        const cats = await api.get<Category[]>('/categories');
        setCategories(cats.data);
        if (id) {
          const { data } = await api.get<Ticket>(`/tickets/${id}`);
          setTitle(data.title);
          setDescription(data.description);
          setPriority(data.priority);
          setCategoryId(String(data.categoryId));
        } else if (cats.data.length > 0) {
          setCategoryId(String(cats.data[0].id));
        }
      } catch (e) {
        setError(errorMessage(e));
      } finally {
        setLoading(false);
      }
    }
    void init();
  }, [id]);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    const body = { title, description, priority, categoryId: Number(categoryId) };
    try {
      const res = editing ? await api.put<Ticket>(`/tickets/${id}`, body) : await api.post<Ticket>('/tickets', body);
      navigate(`/tickets/${res.data.id}`);
    } catch (err) {
      setError(errorMessage(err));
      setBusy(false);
    }
  }

  if (loading) return <Spinner />;

  return (
    <>
      <PageHeader title={editing ? `Edit ticket #${id}` : 'New ticket'} subtitle="Describe the problem so a technician can help quickly" />
      <form onSubmit={submit} className="card max-w-2xl space-y-4 p-6">
        <ErrorAlert message={error} />
        <div>
          <label className="label" htmlFor="title">Title</label>
          <input id="title" className="input" required maxLength={150} value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label" htmlFor="desc">Description</label>
          <textarea id="desc" className="input min-h-[140px]" required maxLength={5000} value={description} onChange={(e) => setDescription(e.target.value)} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className="label" htmlFor="cat">Category</label>
            <select id="cat" className="input" required value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
              {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="prio">Priority</label>
            <select id="prio" className="input" value={priority} onChange={(e) => setPriority(e.target.value as Priority)}>
              {PRIORITIES.map((p) => <option key={p} value={p}>{label(p)}</option>)}
            </select>
          </div>
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" className="btn-secondary" onClick={() => navigate(-1)}>Cancel</button>
          <button className="btn-primary" disabled={busy}>
            {busy && <Loader2 className="h-4 w-4 animate-spin" />} {editing ? 'Save changes' : 'Create ticket'}
          </button>
        </div>
      </form>
    </>
  );
}
