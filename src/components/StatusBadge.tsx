import type { ApplicationStatus } from '../types';

const statusClass: Record<ApplicationStatus, string> = {
  Новая: 'status-new',
  Подтверждена: 'status-confirmed',
  'В работе': 'status-progress',
  Выполнена: 'status-done',
  Отменена: 'status-cancelled',
};

export default function StatusBadge({ status }: { status: ApplicationStatus }) {
  return <span className={`status-badge ${statusClass[status]}`}>{status}</span>;
}
