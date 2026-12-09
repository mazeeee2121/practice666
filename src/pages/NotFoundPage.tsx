import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return <div className="container page-section narrow-section empty-state"><span className="eyebrow">404</span><h1>Страница не найдена</h1><Link to="/" className="button button-dark">На главную</Link></div>;
}
