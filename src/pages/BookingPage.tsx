import ClubPhoto from '../components/ClubPhoto';
import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { createApplication, getServices } from '../api';
import type { Application, Service } from '../types';
import { getServicePhoto } from '../servicePhotos';

export default function BookingPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [selected, setSelected] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [created, setCreated] = useState<Application | null>(null);
  const [form, setForm] = useState({
    full_name: '', phone: '', email: '', visit_date: '', visit_time: '10:00', comment: '',
  });

  useEffect(() => {
    getServices().then(setServices).catch(() => setError('Не удалось загрузить список услуг.'));
  }, []);

  const total = useMemo(() => services.reduce((sum, service) => {
    return sum + service.price * (selected[service.id] || 0);
  }, 0), [services, selected]);

  function toggleService(id: string) {
    setSelected((current) => {
      const next = { ...current };
      if (next[id]) delete next[id];
      else next[id] = 1;
      return next;
    });
  }

  function changeQuantity(id: string, quantity: number) {
    setSelected((current) => ({ ...current, [id]: Math.max(1, Math.min(10, quantity)) }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError('');
    const items = Object.entries(selected).map(([service_id, quantity]) => ({ service_id, quantity }));
    if (items.length === 0) {
      setError('Выберите хотя бы одну услугу.');
      return;
    }
    setLoading(true);
    try {
      const application = await createApplication({ ...form, items });
      setCreated(application);
      setSelected({});
    } catch {
      setError('Не удалось отправить заявку. Проверьте подключение к серверу и попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  }

  if (created) {
    return (
      <div className="container page-section narrow-section">
        <section className="success-panel">
          <div className="success-icon">✓</div>
          <span className="eyebrow">ЗАЯВКА СОЗДАНА</span>
          <h1>Спасибо за <em>запись!</em></h1>
          <p>Ваша заявка успешно отправлена. Сохраните её номер, чтобы отслеживать статус.</p>
          <div className="created-number">{created.number}</div>
          <p className="muted-text">Итоговая стоимость: <strong>{created.total_price.toLocaleString('ru-RU')} ₽</strong></p>
          <Link to={`/track?number=${created.number}`} className="button button-dark">Отследить заявку <span>→</span></Link>
        </section>
      </div>
    );
  }

  return (
    <div className="container page-section booking-layout">
      <div className="page-heading">
        <span className="eyebrow">ОНЛАЙН-ЗАПИСЬ</span>
        <h1>Оформить <em>заявку</em></h1>
        <p>Выберите услуги, укажите удобное время и оставьте контактные данные. Администратор подтвердит запись.</p>
      </div>
      <form className="booking-form panel" onSubmit={handleSubmit}>
        <div className="form-section-title"><span>01</span><h2>Выберите услуги</h2></div>
        <div className="booking-services">
          {services.map((service) => (
            <div className={`booking-service ${selected[service.id] ? 'selected' : ''}`} key={service.id}>
              <label className="service-check">
                <input type="checkbox" checked={Boolean(selected[service.id])} onChange={() => toggleService(service.id)} />
                <span className="custom-check" />
                <ClubPhoto className="booking-service-photo" photo={getServicePhoto(service.id)} alt="" loading="lazy" />
                <span className="booking-service-copy"><strong>{service.title}</strong><small>{service.duration} мин. · {service.price.toLocaleString('ru-RU')} ₽</small></span>
              </label>
              {selected[service.id] && <div className="quantity-control"><button type="button" onClick={() => changeQuantity(service.id, selected[service.id] - 1)}>−</button><span>{selected[service.id]}</span><button type="button" onClick={() => changeQuantity(service.id, selected[service.id] + 1)}>+</button></div>}
            </div>
          ))}
        </div>

        <div className="form-section-title"><span>02</span><h2>Данные для записи</h2></div>
        <div className="form-grid">
          <label className="field"><span>ФИО *</span><input required value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Иванов Иван Иванович" /></label>
          <label className="field"><span>Телефон *</span><input required type="tel" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="+7 900 000-00-00" /></label>
          <label className="field"><span>Email</span><input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} placeholder="mail@example.com" /></label>
          <label className="field"><span>Дата посещения *</span><input required type="date" min={new Date().toISOString().slice(0, 10)} value={form.visit_date} onChange={(e) => setForm({ ...form, visit_date: e.target.value })} /></label>
          <label className="field"><span>Желаемое время *</span><select value={form.visit_time} onChange={(e) => setForm({ ...form, visit_time: e.target.value })}><option>09:00</option><option>10:00</option><option>11:00</option><option>12:00</option><option>13:00</option><option>14:00</option><option>15:00</option><option>16:00</option><option>17:00</option></select></label>
          <label className="field field-wide"><span>Комментарий</span><textarea rows={3} value={form.comment} onChange={(e) => setForm({ ...form, comment: e.target.value })} placeholder="Укажите пожелания или ваш опыт верховой езды" /></label>
        </div>
        {error && <p className="error-message">{error}</p>}
        <div className="booking-submit-row">
          <div className="booking-total"><span>Предварительная стоимость</span><strong>{total.toLocaleString('ru-RU')} ₽</strong></div>
          <button className="button button-dark" type="submit" disabled={loading || services.length === 0}>{loading ? 'Отправка...' : 'Отправить заявку'} <span>→</span></button>
        </div>
        <p className="form-note">* Обязательные поля. Отправка заявки не является подтверждением записи — дождитесь звонка администратора.</p>
      </form>
    </div>
  );
}
