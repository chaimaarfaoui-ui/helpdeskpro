import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronLeft, ChevronRight, Plus, Search } from 'lucide-react';
import api, { errorMessage } from '../api/client';
import { useAuth } from '../auth/AuthContext';
import { PRIORITIES, STATUSES } from '../types';
import type { Category, PageResponse, Ticket, User } from '../types';
import { EmptyState, ErrorAlert, PageHeader, PriorityBadge, Spinner, StatusBadge, fmtDate, label } from '../components/ui';

const SORTS = [
  { value: 'createdAt,desc', label: 'Newest first' },
  { value: 'createdAt,asc', label: 'Oldest first' },
  { value: 'priority,asc', label: 'Priority (A–Z)' },
  { value: 'status,asc', label: 'Status (A–Z)' },
  { value: 'title,asc', label: 'Title (A–Z)' },
];

export default function TicketList() {
  const { hasRole } = useAuth();
  const staff = hasRole('ADMIN', 'TECHNICIAN');
  const [data, setData] = useState<PageResponse<Ticket> | null>(null);
  const [categories, setCategories] = useState<Category[]>([]);
  const [technicians, setTechnicians] = useState<User[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('');
  const [priority, setPriority] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [sort, setSort] = useState(SORTS[0].value);
  const [page, setPage] = useState(0);

  useEffect(() => {
    api.get<Category[]>('/categories').then((r) => setCategories(r.data)).catch(() => undefined);
    if (staff) api.get<User[]>('/users/technicians').then((r) => setTechnicians(r.data)).catch(() => undefined);
  }, [staff]);

  // debounce the search box
  useEffect(() => {
    const t = setTimeout(() => { setQ(search); setPage(0); }, 350);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    const params: Record<string, string | number> = { page, size: 10, sort };
    if (q) params.q = q;
    if (status) params.status = status;
    if (priority) params.priority = priority;
    if (categoryId) params.categoryId = categoryId;
    if (assignedToId) params.assignedToId = assignedToId;
    try {
      const res = await api.get<PageResponse<Ticket>>('/tickets', { params });
      setData(res.data);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setLoading(false);
    }
  }, [page, sort, q, status, priority, categoryId, assignedToId]);

  useEffect(() => { void load(); }, [load]);

  const filter = (setter: (v: string) => void) => (e: { target: { value: string } }) => { setter(e.target.value); setPage(0); };

  return (
    <>
      <PageHeader
        title="Tickets"
        subtitle={hasRole('EMPLOYEE') ? 'Your support requests' : 'All support requests'}
        actions={<Link to="/tickets/new" className="btn-primary"><Plus className="h-4 w-4" /> New ticket</Link>}
      />

      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-6">
        <div className="relative sm:col-span-2">
          <Search className="absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
          <input className="input pl-9" placeholder="Search title or description…" value={search} onChange={(e) => setSearch(e.target.value)} />
        </div>
        <select className="input" value={status} onChange={filter(setStatus)} aria-label="Status">
          <option value="">All statuses</option>
          {STATUSES.map((s) => <option key={s} value={s}>{label(s)}</option>)}
        </select>
        <select className="input" value={priority} onChange={filter(setPriority)} aria-label="Priority">
          <option value="">All priorities</option>
          {PRIORITIES.map((p) => <option key={p} value={p}>{label(p)}</option>)}
        </select>
        <select className="input" value={categoryId} onChange={filter(setCategoryId)} aria-label="Category">
          <option value="">All categories</option>
          {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        {staff ? (
          <select className="input" value={assignedToId} onChange={filter(setAssignedToId)} aria-label="Technician">
            <option value="">All technicians</option>
            {technicians.map((t) => <option key={t.id} value={t.id}>{t.fullName}</option>)}
          </select>
        ) : (
          <select className="input" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        )}
        {staff && (
          <select className="input sm:col-span-2 lg:col-span-1" value={sort} onChange={(e) => setSort(e.target.value)} aria-label="Sort">
            {SORTS.map((s) => <option key={s.value} value={s.value}>{s.label}</option>)}
          </select>
        )}
      </div>

      <ErrorAlert message={error} />

      <div className="card overflow-x-auto">
        {loading && !data ? <Spinner /> : data && data.content.length === 0 ? (
          <EmptyState title="No tickets found" hint="Try changing the filters or create a new ticket."
            action={<Link to="/tickets/new" className="btn-primary">Create ticket</Link>} />
        ) : (
          <table className="w-full min-w-[800px]">
            <thead className="border-b border-slate-200 bg-slate-50">
              <tr><th className="th">#</th><th className="th">Title</th><th className="th">Category</th><th className="th">Priority</th>
                <th className="th">Status</th><th className="th">Assignee</th><th className="th">Created</th></tr>
            </thead>
            <tbody className={`divide-y divide-slate-100 ${loading ? 'opacity-60' : ''}`}>
              {data?.content.map((t) => (
                <tr key={t.id} className="hover:bg-slate-50">
                  <td className="td text-slate-500">{t.id}</td>
                  <td className="td font-medium"><Link to={`/tickets/${t.id}`} className="text-blue-700 hover:underline">{t.title}</Link></td>
                  <td className="td">{t.categoryName}</td>
                  <td className="td"><PriorityBadge priority={t.priority} /></td>
                  <td className="td"><StatusBadge status={t.status} /></td>
                  <td className="td">{t.assignedTo?.fullName ?? <span className="text-slate-400">Unassigned</span>}</td>
                  <td className="td whitespace-nowrap text-slate-500">{fmtDate(t.createdAt)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {data && data.totalPages > 1 && (
        <div className="mt-4 flex items-center justify-between text-sm text-slate-600">
          <span>{data.totalElements} tickets · page {data.page + 1} of {data.totalPages}</span>
          <div className="flex gap-2">
            <button className="btn-secondary" disabled={page === 0} onClick={() => setPage((p) => p - 1)}><ChevronLeft className="h-4 w-4" /> Prev</button>
            <button className="btn-secondary" disabled={page + 1 >= data.totalPages} onClick={() => setPage((p) => p + 1)}>Next <ChevronRight className="h-4 w-4" /></button>
          </div>
        </div>
      )}
    </>
  );
}
