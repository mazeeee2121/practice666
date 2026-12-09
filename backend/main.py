from contextlib import closing
from datetime import datetime

from fastapi import FastAPI, HTTPException
from fastapi.middleware.cors import CORSMiddleware

from database import connect, init_db
from schemas import ApplicationCreate, StatusUpdate

app = FastAPI(title='API конного клуба', version='1.0.0')

app.add_middleware(
    CORSMiddleware,
    allow_origins=['http://localhost:5173', 'http://127.0.0.1:5173', 'http://localhost:3000'],
    allow_credentials=True,
    allow_methods=['*'],
    allow_headers=['*'],
)

STATUSES = ['Новая', 'Подтверждена', 'В работе', 'Выполнена', 'Отменена']


@app.on_event('startup')
def startup() -> None:
    init_db()


def build_application(connection, application_row):
    client = connection.execute(
        'SELECT id, full_name, phone, email FROM clients WHERE id = ?',
        (application_row['client_id'],),
    ).fetchone()
    item_rows = connection.execute(
        'SELECT id, service_id, service_title, price, quantity FROM application_items WHERE application_id = ? ORDER BY id',
        (application_row['id'],),
    ).fetchall()
    history_rows = connection.execute(
        'SELECT id, status, changed_at, note FROM status_history WHERE application_id = ? ORDER BY id',
        (application_row['id'],),
    ).fetchall()

    return {
        'id': application_row['id'],
        'number': application_row['number'],
        'client': dict(client),
        'items': [
            {
                'id': item['id'],
                'service_id': item['service_id'],
                'title': item['service_title'],
                'price': item['price'],
                'quantity': item['quantity'],
                'line_total': item['price'] * item['quantity'],
            }
            for item in item_rows
        ],
        'visit_date': application_row['visit_date'],
        'visit_time': application_row['visit_time'],
        'comment': application_row['comment'],
        'total_price': application_row['total_price'],
        'status': application_row['status'],
        'created_at': application_row['created_at'],
        'history': [dict(item) for item in history_rows],
    }


def find_by_number(connection, number: str):
    row = connection.execute('SELECT * FROM applications WHERE number = ?', (number,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail='Заявка не найдена')
    return build_application(connection, row)


def find_by_id(connection, application_id: int):
    row = connection.execute('SELECT * FROM applications WHERE id = ?', (application_id,)).fetchone()
    if row is None:
        raise HTTPException(status_code=404, detail='Заявка не найдена')
    return build_application(connection, row)


@app.get('/api/health')
def health():
    return {'status': 'ok', 'message': 'API конного клуба работает'}


@app.get('/api/services')
def get_services():
    with closing(connect()) as connection:
        rows = connection.execute('SELECT * FROM services ORDER BY category, title').fetchall()
        return [dict(row) for row in rows]


@app.post('/api/applications')
def create_application(payload: ApplicationCreate):
    with closing(connect()) as connection:
        selected_services = []
        total_price = 0

        for item in payload.items:
            service = connection.execute('SELECT * FROM services WHERE id = ?', (item.service_id,)).fetchone()
            if service is None:
                raise HTTPException(status_code=400, detail=f'Услуга {item.service_id} не найдена')
            selected_services.append((service, item.quantity))
            total_price += service['price'] * item.quantity

        client = connection.execute('SELECT id FROM clients WHERE phone = ?', (payload.phone,)).fetchone()
        if client:
            client_id = client['id']
            connection.execute(
                'UPDATE clients SET full_name = ?, email = ? WHERE id = ?',
                (payload.full_name, payload.email, client_id),
            )
        else:
            cursor = connection.execute(
                'INSERT INTO clients (full_name, phone, email) VALUES (?, ?, ?)',
                (payload.full_name, payload.phone, payload.email),
            )
            client_id = cursor.lastrowid

        created_at = datetime.now().astimezone().isoformat(timespec='seconds')
        cursor = connection.execute(
            '''INSERT INTO applications
               (number, client_id, visit_date, visit_time, comment, total_price, status, created_at)
               VALUES (?, ?, ?, ?, ?, ?, ?, ?)''',
            ('TEMP', client_id, payload.visit_date, payload.visit_time, payload.comment, total_price, 'Новая', created_at),
        )
        application_id = cursor.lastrowid
        number = f"HC-{datetime.now().strftime('%Y%m%d')}-{application_id:04d}"
        connection.execute('UPDATE applications SET number = ? WHERE id = ?', (number, application_id))

        for service, quantity in selected_services:
            connection.execute(
                '''INSERT INTO application_items
                   (application_id, service_id, service_title, price, quantity)
                   VALUES (?, ?, ?, ?, ?)''',
                (application_id, service['id'], service['title'], service['price'], quantity),
            )

        connection.execute(
            'INSERT INTO status_history (application_id, status, changed_at, note) VALUES (?, ?, ?, ?)',
            (application_id, 'Новая', created_at, 'Заявка создана'),
        )
        connection.commit()
        return find_by_id(connection, application_id)


@app.get('/api/applications/{number}')
def get_application(number: str):
    with closing(connect()) as connection:
        return find_by_number(connection, number)


@app.get('/api/admin/applications')
def get_all_applications():
    with closing(connect()) as connection:
        rows = connection.execute('SELECT * FROM applications ORDER BY id DESC').fetchall()
        return [build_application(connection, row) for row in rows]


@app.patch('/api/admin/applications/{application_id}/status')
def update_application_status(application_id: int, payload: StatusUpdate):
    if payload.status not in STATUSES:
        raise HTTPException(status_code=400, detail='Недопустимый статус')

    with closing(connect()) as connection:
        row = connection.execute('SELECT id FROM applications WHERE id = ?', (application_id,)).fetchone()
        if row is None:
            raise HTTPException(status_code=404, detail='Заявка не найдена')

        changed_at = datetime.now().astimezone().isoformat(timespec='seconds')
        connection.execute('UPDATE applications SET status = ? WHERE id = ?', (payload.status, application_id))
        connection.execute(
            'INSERT INTO status_history (application_id, status, changed_at, note) VALUES (?, ?, ?, ?)',
            (application_id, payload.status, changed_at, 'Статус изменён администратором'),
        )
        connection.commit()
        return find_by_id(connection, application_id)
