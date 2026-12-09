import type { Application } from '../types';
import StatusBadge from './StatusBadge';

export default function ApplicationDetails({ application }: { application: Application }) {
  return (
    <section className="panel application-details">
      <div className="details-heading">
        <div>
          <span className="eyebrow">ЗАЯВКА</span>
          <h2>{application.number}</h2>
        </div>
        <StatusBadge status={application.status} />
      </div>
      <div className="details-grid">
        <div><span>Клиент</span><strong>{application.client.full_name}</strong></div>
        <div><span>Телефон</span><strong>{application.client.phone}</strong></div>
        <div><span>Дата посещения</span><strong>{application.visit_date}</strong></div>
        <div><span>Время</span><strong>{application.visit_time}</strong></div>
      </div>
      <h3 className="subheading">Состав заявки</h3>
      <div className="item-list">
        {application.items.map((item) => (
          <div className="item-row" key={`${item.service_id}-${item.id ?? item.title}`}>
            <span>{item.title} × {item.quantity}</span>
            <strong>{item.line_total.toLocaleString('ru-RU')} ₽</strong>
          </div>
        ))}
      </div>
      <div className="total-row"><span>Итого</span><strong>{application.total_price.toLocaleString('ru-RU')} ₽</strong></div>
      {application.comment && <p className="application-comment"><strong>Комментарий:</strong> {application.comment}</p>}
      <h3 className="subheading">История статусов</h3>
      <div className="history-list">
        {application.history.map((item) => (
          <div className="history-item" key={item.id}>
            <span className="history-dot" />
            <div>
              <strong>{item.status}</strong>
              <small>{new Date(item.changed_at).toLocaleString('ru-RU')}</small>
              {item.note && <p>{item.note}</p>}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
