export type Role = 'ADMIN' | 'TECHNICIAN' | 'EMPLOYEE';
export type TicketStatus = 'OPEN' | 'ASSIGNED' | 'IN_PROGRESS' | 'RESOLVED' | 'CLOSED';
export type Priority = 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';

export const STATUSES: TicketStatus[] = ['OPEN', 'ASSIGNED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
export const PRIORITIES: Priority[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
export const ROLES: Role[] = ['ADMIN', 'TECHNICIAN', 'EMPLOYEE'];

export const NEXT_STATUS: Record<TicketStatus, TicketStatus[]> = {
  OPEN: ['ASSIGNED', 'CLOSED'],
  ASSIGNED: ['OPEN', 'IN_PROGRESS'],
  IN_PROGRESS: ['ASSIGNED', 'RESOLVED'],
  RESOLVED: ['IN_PROGRESS', 'CLOSED'],
  CLOSED: [],
};

export interface User { id: number; fullName: string; email: string; role: Role; active: boolean; createdAt: string }
export interface UserSummary { id: number; fullName: string }
export interface AuthResponse { token: string; user: User }
export interface Category { id: number; name: string; description?: string }

export interface Ticket {
  id: number; title: string; description: string; status: TicketStatus; priority: Priority;
  categoryId: number; categoryName: string; createdBy: UserSummary; assignedTo: UserSummary | null;
  createdAt: string; updatedAt: string;
}
export interface TicketComment { id: number; author: UserSummary; content: string; createdAt: string }
export interface HistoryEntry {
  id: number; ticketId: number; ticketTitle: string; actor: UserSummary;
  action: string; details: string; createdAt: string;
}
export interface PageResponse<T> { content: T[]; page: number; size: number; totalElements: number; totalPages: number }
export interface Dashboard {
  total: number; open: number; inProgress: number; resolved: number;
  byPriority: Record<string, number>; byStatus: Record<string, number>;
  workload: { technicianId: number; technicianName: string; activeTickets: number }[];
  recentActivity: HistoryEntry[];
}
