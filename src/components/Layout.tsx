import { NavLink, Outlet } from 'react-router-dom';

export default function Layout() {
  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <NavLink to="/" className="brand" aria-label="Конный клуб — главная">
            <span className="brand-mark">КК</span>
            <span className="brand-copy">
              <strong>КОННЫЙ КЛУБ</strong>
              <small>место силы и свободы</small>
            </span>
          </NavLink>
          <nav className="main-nav">
            <NavLink to="/services">Услуги</NavLink>
            <NavLink to="/booking">Оформить заявку</NavLink>
            <NavLink to="/track">Моя заявка</NavLink>
            <NavLink to="/admin" className="nav-admin">Администратор</NavLink>
          </nav>
        </div>
      </header>
      <main>
        <Outlet />
      </main>
      <footer className="site-footer">
        <div className="container footer-inner">
          <div>
            <strong>КОННЫЙ КЛУБ</strong>
            <p>Откройте для себя мир верховой езды.</p>
          </div>
          <span>Учебный проект · Вариант 028</span>
        </div>
      </footer>
    </div>
  );
}
