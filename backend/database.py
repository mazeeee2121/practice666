import sqlite3
from contextlib import closing
from pathlib import Path

DB_PATH = Path(__file__).with_name('horse_club.db')

SERVICES = [
    ('lesson-basic', 'Индивидуальное занятие', 'Персональное занятие с инструктором для знакомства с верховой ездой и развития навыков.', 'Обучение', 60, 2500),
    ('horse-walk', 'Прогулка верхом', 'Спокойная прогулка верхом по территории клуба в сопровождении инструктора.', 'Прогулки', 60, 1800),
    ('kids-lesson', 'Детское занятие', 'Мягкое знакомство ребёнка с лошадью и основы безопасного общения.', 'Обучение', 45, 2000),
    ('training', 'Тренировка для всадников', 'Практическая тренировка для тех, кто уже уверенно держится в седле.', 'Тренировки', 60, 2200),
    ('photo-session', 'Фотосессия с лошадью', 'Время с лошадью и памятные фотографии на территории клуба.', 'Дополнительно', 60, 3000),
    ('horse-intro', 'Знакомство с лошадьми', 'Небольшая экскурсия: знакомство с лошадьми, правила ухода и безопасности.', 'Экскурсии', 30, 1200),
]


def connect() -> sqlite3.Connection:
    connection = sqlite3.connect(DB_PATH)
    connection.row_factory = sqlite3.Row
    connection.execute('PRAGMA foreign_keys = ON')
    return connection


def init_db() -> None:
    with closing(connect()) as connection:
        connection.executescript('''
            CREATE TABLE IF NOT EXISTS clients (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                full_name TEXT NOT NULL,
                phone TEXT NOT NULL,
                email TEXT NOT NULL DEFAULT ''
            );

            CREATE TABLE IF NOT EXISTS services (
                id TEXT PRIMARY KEY,
                title TEXT NOT NULL,
                description TEXT NOT NULL,
                category TEXT NOT NULL,
                duration INTEGER NOT NULL,
                price INTEGER NOT NULL
            );

            CREATE TABLE IF NOT EXISTS applications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                number TEXT NOT NULL UNIQUE,
                client_id INTEGER NOT NULL,
                visit_date TEXT NOT NULL,
                visit_time TEXT NOT NULL,
                comment TEXT NOT NULL DEFAULT '',
                total_price INTEGER NOT NULL,
                status TEXT NOT NULL,
                created_at TEXT NOT NULL,
                FOREIGN KEY (client_id) REFERENCES clients(id)
            );

            CREATE TABLE IF NOT EXISTS application_items (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                application_id INTEGER NOT NULL,
                service_id TEXT NOT NULL,
                service_title TEXT NOT NULL,
                price INTEGER NOT NULL,
                quantity INTEGER NOT NULL,
                FOREIGN KEY (application_id) REFERENCES applications(id),
                FOREIGN KEY (service_id) REFERENCES services(id)
            );

            CREATE TABLE IF NOT EXISTS status_history (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                application_id INTEGER NOT NULL,
                status TEXT NOT NULL,
                changed_at TEXT NOT NULL,
                note TEXT NOT NULL DEFAULT '',
                FOREIGN KEY (application_id) REFERENCES applications(id)
            );
        ''')

        service_count = connection.execute('SELECT COUNT(*) AS count FROM services').fetchone()['count']
        if service_count == 0:
            connection.executemany(
                'INSERT INTO services (id, title, description, category, duration, price) VALUES (?, ?, ?, ?, ?, ?)',
                SERVICES,
            )
        connection.commit()
