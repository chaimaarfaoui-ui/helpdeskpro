import type { ReactNode } from 'react';
import { AlertCircle, Inbox, Loader2, X } from 'lucide-react';
import type { Priority, TicketStatus } from '../types';

const statusStyle: Record<TicketStatus, string> = {
  OPEN: 'bg-sky-100 text-sky-700 ring-sky-200',
  ASSIGNED: 'bg-indigo-100 text-indigo-700 ring-indigo-200',
  IN_PROGRESS: 'bg-amber-100 text-amber-700 ring-amber-200',
  RESOLVED: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
  CLOSED: 'bg-slate-100 text-slate-600 ring-slate-200',
};
const priorityStyle: Record<Priority, string> = {
  LOW: 'bg-slate-100 text-slate-600 ring-slate-200',
  MEDIUM: 'bg-blue-100 text-blue-700 ring-blue-200',
  HIGH: 'bg-orange-100 text-orange-700 ring-orange-200',
  CRITICAL: 'bg-red-100 text-red-700 ring-red-200',
};

const pill = 'inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset';
export const label = (s: string) => s.replace('_', ' ').toLowerCase().replace(/^\w/, (c) => c.toUpperCase());

export const StatusBadge = ({ status }: { status: TicketStatus }) => (
  <span className={`${pill} ${statusStyle[status]}`}>{label(status)}</span>
);
export const PriorityBadge = ({ priority }: { priority: Priority }) => (
  <span className={`${pill} ${priorityStyle[priority]}`}>{label(priority)}</span>
);
export const Badge = ({ children, tone = 'slate' }: { children: ReactNode; tone?: 'slate' | 'green' | 'red' | 'blue' }) => {
  const tones = {
    slate: 'bg-slate-100 text-slate-700 ring-slate-200',
    green: 'bg-emerald-100 text-emerald-700 ring-emerald-200',
    red: 'bg-red-100 text-red-700 ring-red-200',
    blue: 'bg-blue-100 text-blue-700 ring-blue-200',
  };
  return <span className={`${pill} ${tones[tone]}`}>{children}</span>;
};

export function Spinner({ text = 'Loading…' }: { text?: string }) {
  return (
    <div className="flex items-center justify-center gap-2 py-16 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin" /> {text}
    </div>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <Inbox className="mb-3 h-10 w-10 text-slate-300" />
      <p className="font-medium text-slate-700">{title}</p>
      {hint && <p className="mt-1 text-sm text-slate-500">{hint}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}

export function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" /> <span>{message}</span>
    </div>
  );
}

export function PageHeader({ title, subtitle, actions }: { title: string; subtitle?: string; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">{title}</h1>
        {subtitle && <p className="text-sm text-slate-500">{subtitle}</p>}
      </div>
      {actions && <div className="flex gap-2">{actions}</div>}
    </div>
  );
}

export function Modal({ open, title, onClose, children }: { open: boolean; title: string; onClose: () => void; children: ReactNode }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4" onClick={onClose}>
      <div className="card w-full max-w-md p-6" onClick={(e) => e.stopPropagation()}>
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-900">{title}</h2>
          <button onClick={onClose} className="rounded p-1 text-slate-400 hover:bg-slate-100" aria-label="Close">
            <X className="h-5 w-5" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

export function ConfirmDialog(props: {
  open: boolean; title: string; message: string; confirmLabel?: string; danger?: boolean;
  busy?: boolean; onConfirm: () => void; onCancel: () => void;
}) {
  return (
    <Modal open={props.open} title={props.title} onClose={props.onCancel}>
      <p className="mb-6 text-sm text-slate-600">{props.message}</p>
      <div className="flex justify-end gap-2">
        <button className="btn-secondary" onClick={props.onCancel}>Cancel</button>
        <button className={props.danger ? 'btn-danger' : 'btn-primary'} disabled={props.busy} onClick={props.onConfirm}>
          {props.confirmLabel ?? 'Confirm'}
        </button>
      </div>
    </Modal>
  );
}

export const fmtDate = (iso: string) =>
  new Date(iso).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' });
