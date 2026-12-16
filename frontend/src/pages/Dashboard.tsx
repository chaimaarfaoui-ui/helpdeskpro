import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Bar, BarChart, CartesianGrid, Cell, Pie, PieChart, ResponsiveContainer, Tooltip, XAxis, YAxis, Legend } from 'recharts';
import { CheckCircle2, CircleDot, Loader, Ticket as TicketIcon } from 'lucide-react';
import type { ReactNode } from 'react';
import api, { errorMessage } from '../api/client';
import type { Dashboard as DashboardData } from '../types';
import { EmptyState, ErrorAlert, PageHeader, Spinner, fmtDate, label } from '../components/ui';

const STATUS_COLORS: Record<string, string> = {
  OPEN: '#0ea5e9', ASSIGNED: '#6366f1', IN_PROGRESS: '#f59e0b', RESOLVED: '#10b981', CLOSED: '#94a3b8',
};
const PRIORITY_COLORS: Record<string, string> = {
  LOW: '#94a3b8', MEDIUM: '#3b82f6', HIGH: '#f97316', CRITICAL: '#ef4444',
};

function Stat({ title, value, icon, tone }: { title: string; value: number; icon: ReactNode; tone: string }) {
  return (
    <div className="card flex items-center gap-4 p-5">
      <div className={`rounded-xl p-3 ${tone}`}>{icon}</div>
      <div>
        <p className="text-sm text-slate-500">{title}</p>
        <p className="text-2xl font-semibold text-slate-900">{value}</p>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.get<DashboardData>('/dashboard').then((r) => setData(r.data)).catch((e) => setError(errorMessage(e)));
  }, []);

  if (error) return <ErrorAlert message={error} />;
  if (!data) return <Spinner />;

  const statusData = Object.entries(data.byStatus).map(([name, value]) => ({ name, value }));
  const priorityData = Object.entries(data.byPriority).map(([name, value]) => ({ name: label(name), key: name, value }));

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Overview of helpdesk activity" />
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <Stat title="Total tickets" value={data.total} icon={<TicketIcon className="h-6 w-6" />} tone="bg-blue-100 text-blue-700" />
        <Stat title="Open" value={data.open} icon={<CircleDot className="h-6 w-6" />} tone="bg-sky-100 text-sky-700" />
        <Stat title="In progress" value={data.inProgress} icon={<Loader className="h-6 w-6" />} tone="bg-amber-100 text-amber-700" />
        <Stat title="Resolved" value={data.resolved} icon={<CheckCircle2 className="h-6 w-6" />} tone="bg-emerald-100 text-emerald-700" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Tickets by status</h2>
          {data.total === 0 ? <EmptyState title="No tickets yet" /> : (
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={55} outerRadius={90} paddingAngle={2}>
                  {statusData.map((s) => <Cell key={s.name} fill={STATUS_COLORS[s.name]} />)}
                </Pie>
                <Tooltip />
                <Legend formatter={(v: string) => label(v)} />
              </PieChart>
            </ResponsiveContainer>
          )}
        </div>
        <div className="card p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Tickets by priority</h2>
          <ResponsiveContainer width="100%" height={260}>
            <BarChart data={priorityData}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="name" />
              <YAxis allowDecimals={false} />
              <Tooltip />
              <Bar dataKey="value" radius={[6, 6, 0, 0]}>
                {priorityData.map((p) => <Cell key={p.key} fill={PRIORITY_COLORS[p.key]} />)}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        {data.workload.length > 0 && (
          <div className="card p-5">
            <h2 className="mb-4 font-semibold text-slate-900">Technician workload (active tickets)</h2>
            <ResponsiveContainer width="100%" height={Math.max(160, data.workload.length * 48)}>
              <BarChart data={data.workload} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" horizontal={false} />
                <XAxis type="number" allowDecimals={false} />
                <YAxis type="category" dataKey="technicianName" width={110} />
                <Tooltip />
                <Bar dataKey="activeTickets" name="Active tickets" fill="#2563eb" radius={[0, 6, 6, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
        <div className="card p-5">
          <h2 className="mb-4 font-semibold text-slate-900">Recent activity</h2>
          {data.recentActivity.length === 0 ? <EmptyState title="No activity yet" /> : (
            <ul className="divide-y divide-slate-100">
              {data.recentActivity.map((h) => (
                <li key={h.id} className="py-3 text-sm">
                  <Link to={`/tickets/${h.ticketId}`} className="font-medium text-blue-700 hover:underline">
                    #{h.ticketId} {h.ticketTitle}
                  </Link>
                  <p className="text-slate-600">{h.actor.fullName}: {h.details}</p>
                  <p className="text-xs text-slate-400">{fmtDate(h.createdAt)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}
