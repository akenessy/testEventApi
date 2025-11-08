# Event Booking API

Простое API для бронирования мест на мероприятия. Один пользователь не может забронировать одно и то же событие дважды.  

Backend: **Node.js + Express + PostgreSQL**

---

## Установка и запуск

1. Клонируем репозиторий и устанавливаем зависимости:

```bash
git clone <url_репозитория>
cd <папка_проекта>
npm install
Настройка базы PostgreSQL (db.js):
```
```js
const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "eventdb",
  password: "ваш_пароль",
  port: 5432
});
Создание таблиц:
```
```sql
CREATE TABLE events (
  id SERIAL PRIMARY KEY,
  name VARCHAR NOT NULL,
  total_seats INT NOT NULL
);

CREATE TABLE bookings (
  id SERIAL PRIMARY KEY,
  event_id INT REFERENCES events(id),
  user_id VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  CONSTRAINT user_event_unique UNIQUE(event_id, user_id)
);
```
## Запуск сервера:

```bash
node app.js

```
## Эндпоинты

### Создание события
POST /api/events
Body:

```json
{
  "name": "Концерт",
  "total_seats": 50
}
```
### Ответ:

```json
{
  "id": 1,
  "name": "Концерт",
  "total_seats": 50
}
```
### Бронирование места:

POST /api/bookings/reserve
Body:

```json
{
  "event_id": 1,
  "user_id": "user123"
}
```
### Успех:

```json
{
  "id": 1,
  "event_id": 1,
  "user_id": "user123",
  "created_at": "2025-11-08T22:54:26.801Z"
}
```

### Ошибки:

Уже забронировано:

```json
{ "error": "Пользователь уже забронировал это событие" }
```

Нет мест:

```json
{ "error": "Свободных мест нет" }
```

Событие не найдено:

```json
{ "error": "Событие не найдено" }
```
## Тестирование через Postman

POST /api/events → создать событие

POST /api/bookings/reserve → бронировать место

Просто вставь JSON в Body → raw → JSON и нажми Send.
