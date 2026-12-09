import { useEffect, useState } from 'react';
import { changeApplicationStatus, getAdminApplications } from '../api';
import StatusBadge from '../components/StatusBadge';
import type { Application, ApplicationStatus } from '../types';

const statuses: ApplicationStatus[] = ['Новая', 'Подтверждена', 'В работе', 'Выполнена', 'Отменена'];

export default function AdminPage() {
  const [applications, setApplications] = useState<Application[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  async function loadApplications() {
    try {
      setApplications(await getAdminApplications());
      setError('');
    } catch {
      setError('Не удалось загрузить заявки. Проверьте, запущен ли сервер.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { void loadApplications(); }, []);

  async function updateStatus(id: number, status: ApplicationStatus) {
    setUpdatingId(id);
    try {
      const updated = await changeApplicationStatus(id, status);
      setApplications((current) => current.map((item) => item.id === id ? updated : item));
    } catch {
      setError('Не удалось изменить статус заявки.');
    } finally {
      setUpdatingId(null);
    }
  }

  const filtered = applications.filter((item) =>
    `${item.number} ${item.client.full_name} ${item.client.phone}`.toLowerCase().includes(search.toLowerCase()),
  );

  return (
    <div className="container page-section admin-section">
      <div className="page-heading admin-heading">
        <span className="eyebrow">РАБОЧЕЕ МЕСТО СОТРУДНИКА</span>
        <h1>Управление <em>заявками</em></h1>
        <p>Просматривайте обращения клиентов и обновляйте статус их обработки.</p>
      </div>
      <div className="admin-toolbar panel">
        <div><strong>{applications.length}</strong><span>всего заявок</span></div>
        <label className="search-field"><span>⌕</span><input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Поиск по номеру, имени или телефону" /></label>
        <button className="button button-outline" onClick={() => { setLoading(true); void loadApplications(); }}>Обновить ↻</button>
      </div>
      {error && <p className="error-message">{error}</p>}
      {loading && <p className="notice">Загружаем заявки...</p>}
      {!loading && !error && filtered.length === 0 && <div className="empty-state panel">Заявки не найдены.</div>}
      <div className="admin-list">
        {filtered.map((item) => (
          <article className="admin-card panel" key={item.id}>
            <div className="admin-card-top">
              <div><span className="eyebrow">{item.number}</span><h3>{item.client.full_name}</h3><p>{item.client.phone} · {item.visit_date}, {item.visit_time}</p></div>
              <StatusBadge status={item.status} />
            </div>
            <div className="admin-card-bottom">
              <div className="admin-order-items">{item.items.map((position) => <span key={position.id}>{position.title} × {position.quantity}</span>)}</div>
              <strong className="admin-total">{item.total_price.toLocaleString('ru-RU')} ₽</strong>
              <label className="status-select"><span>Изменить статус</span><select value={item.status} disabled={updatingId === item.id} onChange={(e) => void updateStatus(item.id, e.target.value as ApplicationStatus)}>{statuses.map((status) => <option key={status}>{status}</option>)}</select></label>
            </div>
            <details className="admin-history"><summary>История статусов ({item.history.length})</summary><div className="history-list compact-history">{item.history.map((history) => <div className="history-item" key={history.id}><span className="history-dot" /><div><strong>{history.status}</strong><small>{new Date(history.changed_at).toLocaleString('ru-RU')}</small>{history.note && <p>{history.note}</p>}</div></div>)}</div></details>
          </article>
        ))}
      </div>
    </div>
  );
}
