import { FormEvent, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ApplicationDetails from '../components/ApplicationDetails';
import { findApplication } from '../api';
import type { Application } from '../types';

export default function TrackPage() {
  const [searchParams] = useSearchParams();
  const [number, setNumber] = useState(searchParams.get('number') || '');
  const [application, setApplication] = useState<Application | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const initialNumber = searchParams.get('number');
    if (initialNumber) search(initialNumber);
    // Search once when opened from the success screen.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function search(value: string) {
    if (!value.trim()) {
      setError('Введите номер заявки.');
      return;
    }
    setLoading(true);
    setError('');
    setApplication(null);
    try {
      const result = await findApplication(value.trim());
      setApplication(result);
    } catch {
      setError('Заявка не найдена. Проверьте номер и попробуйте ещё раз.');
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void search(number);
  }

  return (
    <div className="container page-section narrow-section">
      <div className="page-heading">
        <span className="eyebrow">ЛИЧНЫЙ КАБИНЕТ</span>
        <h1>Моя <em>заявка</em></h1>
        <p>Введите номер заявки, который вы получили после оформления записи.</p>
      </div>
      <form className="track-form panel" onSubmit={handleSubmit}>
        <label className="field"><span>Номер заявки</span><input value={number} onChange={(e) => setNumber(e.target.value)} placeholder="Например, HC-20261208-0001" /></label>
        <button className="button button-dark" type="submit" disabled={loading}>{loading ? 'Поиск...' : 'Найти заявку'} <span>→</span></button>
      </form>
      {error && <p className="error-message">{error}</p>}
      {application && <ApplicationDetails application={application} />}
    </div>
  );
}
