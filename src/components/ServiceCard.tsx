import ClubPhoto from './ClubPhoto';
import type { Service } from '../types';

import { getServicePhoto } from '../servicePhotos';

export default function ServiceCard({ service }: { service: Service }) {
  return (
    <article className="service-card">
      <ClubPhoto className="service-photo" photo={getServicePhoto(service.id)} alt={service.title} loading="lazy" />
      <div className="service-category">{service.category}</div>
      <h3>{service.title}</h3>
      <p>{service.description}</p>
      <div className="service-meta">
        <span>◷ {service.duration} мин.</span>
        <strong>{service.price.toLocaleString('ru-RU')} ₽</strong>
      </div>
    </article>
  );
}
