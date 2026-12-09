import ClubPhoto from '../components/ClubPhoto';
import { Link } from 'react-router-dom';
import { heroPhoto } from '../servicePhotos';

export default function HomePage() {
  return (
    <>
      <section className="hero">
        <div className="container hero-content">
          <div className="hero-text">
            <span className="eyebrow eyebrow-light">КОННЫЙ КЛУБ · ВЕРХОВАЯ ЕЗДА</span>
            <h1>Почувствуй свободу<br /><em>в седле.</em></h1>
            <p>Откройте удивительный мир лошадей: первые занятия, прогулки на природе и тренировки для любого уровня подготовки.</p>
            <div className="hero-actions">
              <Link to="/booking" className="button button-light">Оформить заявку <span>→</span></Link>
              <Link to="/services" className="text-link text-link-light">Посмотреть услуги</Link>
            </div>
          </div>
          <div className="hero-art">
            <ClubPhoto className="hero-photo" photo={heroPhoto} alt="Лошадь на природе" fetchPriority="high" />
            <div className="hero-caption">БЛИЖЕ К ПРИРОДЕ<br />БЛИЖЕ К СЕБЕ</div>
          </div>
        </div>
        <div className="hero-bottom-line" />
      </section>

      <section className="container intro-section">
        <div className="section-kicker">01 / О КЛУБЕ</div>
        <div className="intro-copy">
          <h2>Не просто занятия.<br /><em>Новая связь с миром.</em></h2>
          <p>Наш клуб помогает познакомиться с лошадьми, научиться уверенно держаться в седле и провести время с пользой. Выберите подходящую услугу и оставьте заявку онлайн — администратор свяжется с вами для подтверждения.</p>
          <Link to="/services" className="text-link">Открыть каталог <span>↗</span></Link>
        </div>
      </section>

      <section className="feature-band">
        <div className="container feature-grid">
          <div><strong>01</strong><h3>Для начинающих</h3><p>Спокойное знакомство с лошадьми и первые шаги в верховой езде.</p></div>
          <div><strong>02</strong><h3>Для опытных</h3><p>Тренировки, развитие навыков и совершенствование техники.</p></div>
          <div><strong>03</strong><h3>Для впечатлений</h3><p>Прогулки, фотосессии и приятное время на территории клуба.</p></div>
        </div>
      </section>

      <section className="container cta-section">
        <div><span className="eyebrow">ВАШЕ ПРИКЛЮЧЕНИЕ НАЧИНАЕТСЯ ЗДЕСЬ</span><h2>Выберите услугу<br />и оставьте заявку</h2></div>
        <Link to="/booking" className="button button-dark">Записаться в клуб <span>→</span></Link>
      </section>
    </>
  );
}
