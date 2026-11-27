# BizDash — Дашборд для визуализации бизнес-метрик

Курсовой проект по дисциплине «Интернет-технологии и веб-программирование».  
Веб-приложение для мониторинга продаж, аналитики и управления бизнес-показателями в режиме реального времени.

---

## Стек технологий

| Слой | Технологии |
|---|---|
| Frontend | React 18, TypeScript, Vite, Tailwind CSS v4 |
| Графики | Recharts |
| Состояние | Zustand |
| Real-time | Socket.io |
| Layout | react-grid-layout |
| Экспорт | html2canvas + jsPDF, SheetJS (xlsx) |
| Backend | Node.js, Express, TypeScript |
| ORM | Prisma |
| База данных | PostgreSQL |
| Аутентификация | JWT + bcrypt |

---

## Требования

- **Node.js** >= 18
- **PostgreSQL** >= 14 (сервис должен быть запущен)
- **npm** >= 9

---

## Установка и запуск

### 1. Клонировать репозиторий

```bash
git clone <url>
cd <папка проекта>
```

### 2. Настройка Backend

```bash
cd server
npm install
```

Создать файл `server/.env`:

```env
DATABASE_URL="postgresql://postgres:YOUR_PASSWORD@localhost:5432/dashboard_db"
JWT_SECRET="your_secret_key_min_32_characters_long"
PORT=3001
CLIENT_URL="http://localhost:5173"
```

> Замените `YOUR_PASSWORD` на пароль вашего пользователя PostgreSQL.

Применить миграции и заполнить тестовыми данными:

```bash
npx prisma migrate deploy
npx prisma db seed
```

Запустить сервер:

```bash
npm run dev
```

Сервер запустится на `http://localhost:3001`

---

### 3. Настройка Frontend

```bash
cd client
npm install
npm run dev
```

Клиент запустится на `http://localhost:5173`

---

## Тестовые аккаунты

После выполнения `prisma db seed` в базе будут созданы следующие пользователи:

| Email | Пароль | Роль |
|---|---|---|
| admin@dashboard.com | admin123 | Администратор |
| analyst@dashboard.com | analyst123 | Аналитик |
| viewer@dashboard.com | viewer123 | Наблюдатель |

---

## Функциональность

### Модули

- **Аутентификация** — регистрация, вход, JWT-токены, ролевой доступ (admin / analyst / viewer)
- **Продажи** — CRUD-операции, импорт из CSV, пагинация, фильтрация
- **Продукты** — управление каталогом товаров
- **Аналитика** — KPI-метрики, динамика выручки, разбивка по категориям и регионам
- **Отчёты** — сохранение наборов фильтров, экспорт в Excel и PDF
- **Алерты** — настройка порогов метрик, история срабатываний, уведомления в реальном времени
- **Дашборд** — настраиваемый drag-and-drop макет с сохранением позиций
- **Профиль** — смена имени и пароля

### Дополнительные возможности

- Живой тикер продаж (обновление через WebSocket)
- Прогноз выручки на 3 периода (линейная регрессия)
- Мини-графики (sparklines) в KPI-карточках
- Переключатель тёмной / светлой темы
- Ролевое разграничение прав на frontend и backend

### Матрица прав доступа

| Действие | admin | analyst | viewer |
|---|:---:|:---:|:---:|
| Просмотр данных | ✅ | ✅ | ✅ |
| Создание / редактирование продаж | ✅ | ✅ | ❌ |
| Удаление продаж | ✅ | ❌ | ❌ |
| Управление продуктами | ✅ | ✅ | ❌ |
| Создание / редактирование алертов | ✅ | ✅ | ❌ |
| Удаление алертов | ✅ | ❌ | ❌ |
| Создание / удаление отчётов | ✅ | ✅ | ❌ |

---

## Структура проекта

```
├── client/                  # Frontend (React + Vite)
│   ├── src/
│   │   ├── api/             # HTTP-клиенты для каждого ресурса
│   │   ├── components/      # UI-компоненты (layout, charts, widgets)
│   │   ├── hooks/           # useSocket, useExport
│   │   ├── pages/           # Страницы приложения
│   │   ├── store/           # Zustand-хранилища
│   │   └── types/           # TypeScript-типы
│   └── vite.config.ts
│
└── server/                  # Backend (Express + Prisma)
    ├── src/
    │   ├── controllers/     # Обработчики запросов
    │   ├── middleware/       # Аутентификация, авторизация
    │   ├── routes/          # Маршруты API
    │   └── services/        # Бизнес-логика (alerts)
    └── prisma/
        ├── schema.prisma    # Схема базы данных
        └── seed.ts          # Тестовые данные
```

---

## API

Базовый URL: `http://localhost:3001/api`

| Метод | Путь | Описание |
|---|---|---|
| POST | /auth/login | Вход |
| POST | /auth/register | Регистрация |
| GET | /auth/me | Текущий пользователь |
| PATCH | /auth/profile | Обновление профиля |
| GET | /sales | Список продаж (с фильтрами и пагинацией) |
| POST | /sales | Создать продажу |
| PUT | /sales/:id | Обновить продажу |
| DELETE | /sales/:id | Удалить продажу |
| POST | /sales/import | Импорт CSV |
| GET | /products | Список продуктов |
| POST | /products | Создать продукт |
| GET | /analytics/kpi | KPI-метрики |
| GET | /analytics/trend | Динамика выручки |
| GET | /analytics/by-category | По категориям |
| GET | /analytics/by-region | По регионам |
| GET | /reports | Список отчётов |
| POST | /reports | Сохранить отчёт |
| DELETE | /reports/:id | Удалить отчёт |
| GET | /alerts | Список алертов |
| POST | /alerts | Создать алерт |
| PUT | /alerts/:id | Обновить алерт |
| DELETE | /alerts/:id | Удалить алерт |
| GET | /dashboard/layout | Получить layout дашборда |
| POST | /dashboard/layout | Сохранить layout |

---

## Переменные окружения

| Переменная | Описание | Пример |
|---|---|---|
| `DATABASE_URL` | Строка подключения PostgreSQL | `postgresql://postgres:pass@localhost:5432/db` |
| `JWT_SECRET` | Секрет для подписи токенов (мин. 32 символа) | `my_super_secret_key_32chars_long` |
| `PORT` | Порт сервера | `3001` |
| `CLIENT_URL` | URL фронтенда для CORS | `http://localhost:5173` |
