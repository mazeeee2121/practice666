import { useEffect, useState } from 'react';
import ServiceCard from '../components/ServiceCard';
import { getServices } from '../api';
import type { Service } from '../types';

export default function ServicesPage() {
  const [services, setServices] = useState<Service[]>([]);
  const [category, setCategory] = useState('Все');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getServices()
      .then(setServices)
      .catch(() => setError('Не удалось загрузить услуги. Проверьте, запущен ли сервер.'))
      .finally(() => setLoading(false));
  }, []);

  const categories = ['Все', ...Array.from(new Set(services.map((service) => service.category)))];
  const filtered = category === 'Все' ? services : services.filter((service) => service.category === category);

  return (
    <div className="page-section container">
      <div className="page-heading">
        <span className="eyebrow">КАТАЛОГ КЛУБА</span>
        <h1>Наши <em>услуги</em></h1>
        <p>Выберите занятие, которое подходит именно вам. Стоимость указана за одного участника.</p>
      </div>
      <div className="filter-row">
        {categories.map((item) => (
          <button key={item} className={`filter-button ${category === item ? 'active' : ''}`} onClick={() => setCategory(item)}>{item}</button>
        ))}
      </div>
      {loading && <p className="notice">Загружаем каталог...</p>}
      {error && <p className="error-message">{error}</p>}
      {!loading && !error && <div className="service-grid">{filtered.map((service) => <ServiceCard key={service.id} service={service} />)}</div>}
    </div>
  );
}
