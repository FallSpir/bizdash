# BizDash — Полная справка по курсовому проекту

> Курсовой проект, дисциплина «Интернет-технологии и веб-программирование»  
> БГУИР, группа 320604, Романов А.И., 2026

---

## Быстрый старт

```bash
# Терминал 1 — Backend
cd C:\ЛАБЫ\Курсач(ITIVP)\server
npm run dev
# → http://localhost:3001

# Терминал 2 — Frontend
cd C:\ЛАБЫ\Курсач(ITIVP)\client
npm run dev
# → http://localhost:5173  (открыть в браузере)
```

**Первый запуск (пустая БД):**
```bash
cd server
npx prisma migrate deploy
npx prisma db seed
```

---

## Тестовые аккаунты

| Email | Пароль | Роль | Возможности |
|---|---|---|---|
| admin@dashboard.com | admin123 | admin | Всё, включая удаление |
| analyst@dashboard.com | analyst123 | analyst | Создание, редактирование, импорт |
| viewer@dashboard.com | viewer123 | viewer | Только просмотр |

---

## Технологический стек

### Frontend (`client/`)

| Пакет | Версия | Роль |
|---|---|---|
| react | 19 | UI-фреймворк |
| typescript | 6 | Типизация |
| vite | 8 | Сборщик + dev-сервер |
| tailwindcss | v4 | Стили (utility-first) |
| recharts | 3 | Графики (Line, Area, Bar, Pie) |
| zustand | 5 | Глобальное состояние |
| react-grid-layout | 2 | Drag-and-drop дашборд |
| socket.io-client | 4 | WebSocket |
| axios | 1 | HTTP-запросы |
| html2canvas + jsPDF | — | Экспорт PDF |
| xlsx (SheetJS) | 0.18 | Экспорт Excel |
| react-datepicker | 9 | Выбор дат в фильтрах |
| react-router-dom | 7 | Маршрутизация SPA |

### Backend (`server/`)

| Пакет | Версия | Роль |
|---|---|---|
| express | 4 | HTTP-сервер |
| typescript | 5 | Типизация |
| tsx | 4 | Dev-запуск без сборки |
| prisma | 5 | ORM + миграции |
| @prisma/client | 5 | Клиент БД |
| postgresql | — | СУБД (нативный, не Docker) |
| bcryptjs | 2 | Хэширование паролей |
| jsonwebtoken | 9 | JWT |
| socket.io | 4 | WebSocket |
| multer | 1 | Загрузка файлов (CSV) |
| csv-parse | 5 | Парсинг CSV |
| zod | 3 | Валидация |
| cors | 2 | CORS-заголовки |

---

## Переменные окружения (`server/.env`)

```env
DATABASE_URL="postgresql://postgres:wqw12153218@localhost:5432/dashboard_db"
JWT_SECRET="super_secret_jwt_key_change_in_production_32chars"
JWT_EXPIRES_IN="7d"
PORT=3001
CLIENT_URL="http://localhost:5173"
```

---

## Схема базы данных

```
users
  id UUID PK, email UNIQUE, password, name, role(admin/analyst/viewer), createdAt

products
  id UUID PK, name, category, price DECIMAL(10,2), createdAt

sales
  id UUID PK, productId FK→products, userId FK→users,
  amount DECIMAL(10,2), quantity INT, region, saleDate, createdAt

reports
  id UUID PK, userId FK→users, name, filters JSON, createdAt

alerts
  id UUID PK, userId FK→users, name, metric, operator(gt/lt/eq),
  threshold DECIMAL(10,2), active BOOL, createdAt

alert_events
  id UUID PK, alertId FK→alerts (cascade), value DECIMAL(10,2), triggeredAt

dashboard_layouts
  id UUID PK, userId FK→users UNIQUE, layout JSON, updatedAt
```

---

## REST API

Базовый URL: `http://localhost:3001/api`  
Прокси Vite: клиент обращается к `/api/...` → Vite проксирует на `3001`

### Auth
| Метод | Путь | Доступ |
|---|---|---|
| POST | /auth/register | Публичный |
| POST | /auth/login | Публичный |
| GET | /auth/me | Любая роль |
| PATCH | /auth/profile | Любая роль |

### Sales
| Метод | Путь | Роль |
|---|---|---|
| GET | /sales | Все |
| POST | /sales | admin, analyst |
| PUT | /sales/:id | admin, analyst |
| DELETE | /sales/:id | admin |
| POST | /sales/import | admin, analyst |

### Products
| Метод | Путь | Роль |
|---|---|---|
| GET | /products | Все |
| POST | /products | admin, analyst |
| PUT | /products/:id | admin, analyst |
| DELETE | /products/:id | admin |

### Analytics
| Метод | Путь | Описание |
|---|---|---|
| GET | /analytics/kpi | KPI-метрики + дельта vs прошлый период |
| GET | /analytics/trend | Динамика выручки (day/week/month) |
| GET | /analytics/by-category | По категориям |
| GET | /analytics/by-region | По регионам |

**Параметры фильтров:** `?dateFrom=&dateTo=&category=&region=`

### Reports, Alerts, Dashboard
| Метод | Путь | Роль |
|---|---|---|
| GET/POST | /reports | Все / admin+analyst |
| DELETE | /reports/:id | admin+analyst |
| GET/POST/PUT | /alerts | Все / admin+analyst |
| DELETE | /alerts/:id | admin |
| GET/POST | /dashboard/layout | Все |

---

## WebSocket (Socket.io)

**Сервер:** Клиент эмитит `dashboard:join` → входит в комнату `"dashboard"`.

**События сервера → клиент:**

| Событие | Когда |
|---|---|
| sales:created | Создана продажа |
| sales:updated | Изменена продажа |
| sales:deleted | Удалена продажа |
| sales:bulk_created | Импорт CSV завершён |
| alert:triggered | Превышен порог алерта |

**Клиентский хук:**
```ts
useSocket('sales:created', (data) => { /* обновить state */ });
// Внутри: getSocket() — singleton io({ path: '/socket.io', transports: ['websocket'] })
```

---

## Структура файлов проекта

```
C:\ЛАБЫ\Курсач(ITIVP)\
├── README.md
├── .gitignore
├── docker-compose.yml          (не используется — PostgreSQL нативный)
│
├── client/
│   ├── index.html
│   ├── vite.config.ts          proxy /api и /socket.io → localhost:3001
│   ├── package.json
│   └── src/
│       ├── main.tsx            инит темы из localStorage
│       ├── App.tsx             роутер + ProtectedRoute + NotFound
│       ├── index.css           CSS-переменные (Midnight Teal + light theme)
│       ├── types/index.ts      все TS-типы
│       ├── api/
│       │   ├── client.ts       axios instance + interceptors
│       │   ├── auth.ts
│       │   ├── sales.ts
│       │   ├── products.ts
│       │   ├── analytics.ts
│       │   ├── reports.ts
│       │   ├── alerts.ts
│       │   └── dashboard.ts
│       ├── store/
│       │   ├── authStore.ts    user, token(localStorage), login/logout/loadMe
│       │   ├── dashboardStore.ts  layout, editMode, savedLayout (snapshot)
│       │   └── filtersStore.ts    dateFrom, dateTo, category, region
│       ├── hooks/
│       │   ├── useSocket.ts    WebSocket хук + getSocket() singleton
│       │   └── useExport.ts    exportPdf (html2canvas+jsPDF), exportExcel (SheetJS)
│       ├── pages/
│       │   ├── Login.tsx
│       │   ├── Dashboard.tsx   react-grid-layout, Edit Mode, SalesTicker
│       │   ├── Sales.tsx       таблица + пагинация + CSV импорт
│       │   ├── Products.tsx    карточки + CRUD
│       │   ├── Analytics.tsx   LineChart + BarChart
│       │   ├── Reports.tsx     сохранённые фильтры + экспорт
│       │   ├── Alerts.tsx      алерты + история
│       │   └── Profile.tsx     смена имени/пароля
│       └── components/
│           ├── layout/         Sidebar, Header, FiltersBar
│           ├── widgets/        KpiCard (sparkline), AlertBell, SalesTicker
│           ├── charts/         TrendChart (forecast), CategoryChart, RegionChart
│           └── ui/             Button, Card, Input, Modal, Select, ThemeToggle
│
└── server/
    ├── package.json
    ├── tsconfig.json
    ├── .env
    ├── prisma/
    │   ├── schema.prisma
    │   └── seed.ts             3 юзера + 10 продуктов + 500 продаж
    └── src/
        ├── index.ts            Express + Socket.io server
        ├── socket/index.ts     initSocket, комната dashboard
        ├── middleware/
        │   └── auth.middleware.ts  authenticate + requireRole
        ├── utils/
        │   ├── jwt.ts
        │   └── prisma.ts
        ├── controllers/
        │   ├── auth.controller.ts
        │   ├── sales.controller.ts
        │   ├── products.controller.ts
        │   ├── analytics.controller.ts
        │   ├── reports.controller.ts
        │   ├── alerts.controller.ts
        │   └── dashboard.controller.ts
        ├── routes/             (по файлу на контроллер)
        └── services/
            └── alerts.service.ts   checkAlerts(io) после каждой продажи
```

---

## Цветовая палитра — Midnight Teal

```css
/* Тёмная тема (по умолчанию) — :root в index.css */
--bg:          #0d1b2a   /* фон страницы */
--bg-card:     #162032   /* карточки, хедер */
--bg-card2:    #1e2d40   /* филтрбар, вторичный фон */
--border:      #2a3d52
--sidebar-bg:  #0a1520   /* сайдбар (всегда тёмный, даже в light теме) */
--text:        #e2eaf4
--text-muted:  #7a94af
--accent:      #14b8a6   /* бирюзовый */
--accent-hover:#0d9488
--success:     #34d399
--danger:      #f87171
--warning:     #fbbf24

/* Светлая тема — html[data-theme="light"] */
--bg:          #f0f4f8
--bg-card:     #ffffff
--bg-card2:    #e4ecf4
--border:      #c0d0e0
--text:        #0d1b2a
--text-muted:  #4a6a8a
--accent:      #0d9488
```

Переключение темы: `document.documentElement.dataset.theme = 'light' | 'dark'`.  
Хранится в `localStorage('theme')`. Инит в `main.tsx`.  
**Валюта:** везде `Br` (BYN). Никаких `₽` или `$`.

---

## Реализованный функционал

1. **Auth** — JWT 7d, bcrypt saltRounds=10, роли admin/analyst/viewer
2. **Продажи** — CRUD, пагинация, фильтры (дата/категория/регион), импорт CSV
3. **Продукты** — CRUD каталога
4. **Аналитика** — KPI (выручка/продажи/avgCheck + % vs прошлый период), тренд (day/week/month), по категориям (Pie), по регионам (Bar)
5. **Отчёты** — сохранение наборов фильтров, экспорт PDF + Excel
6. **Алерты** — пороги метрик (gt/lt/eq), история AlertEvent, Socket.io уведомления
7. **Дашборд** — react-grid-layout, Edit Mode, layout сохраняется в БД per user, snapshot для «Отмена»
8. **Real-time** — Socket.io события на создание/обновление/удаление продаж и алертов
9. **Sparklines** — Recharts LineChart 72px внутри KPI-карточек
10. **SalesTicker** — анимированная полоска ticker-scroll из последних продаж
11. **Прогноз** — линейная регрессия +3 периода пунктиром на TrendChart
12. **Профиль** — смена имени и пароля
13. **Тема** — dark/light переключатель

---

## Матрица прав доступа

| Действие | admin | analyst | viewer |
|---|:---:|:---:|:---:|
| Просмотр данных | ✅ | ✅ | ✅ |
| Создание продаж | ✅ | ✅ | ❌ |
| Редактирование продаж | ✅ | ✅ | ❌ |
| Удаление продаж | ✅ | ❌ | ❌ |
| CRUD продуктов | ✅ | ✅ | ❌ |
| Создание/изменение алертов | ✅ | ✅ | ❌ |
| Удаление алертов | ✅ | ❌ | ❌ |
| Создание/удаление отчётов | ✅ | ✅ | ❌ |

Проверка: **бэкенд** (`requireRole`) + **фронтенд** (условный рендер кнопок).

---

## Пояснительная записка (ПЗ к курсовому)

**Файл:** `C:\Users\Артем\OneDrive\Рабочий стол\BizDash_PZ.docx`  
**Генератор:** `gen_pz4.py` (python-docx, сохранять в ASCII-путь, потом cp на десктоп)

**Стандарт:** СТП БГУИР 9.101-2022
- Шрифт: Times New Roman 14pt
- Поля: Л 3 см / П 1.5 см / В 2 см / Н 2 см
- Межстрочный: Множитель 1.15
- Отступ первой строки: 1.25 см
- Выравнивание: По ширине

**Правила оформления:**
- Тире: `–` (en-dash U+2013), **не** `—`
- Латиница: курсив везде
- Нумерация страниц: снизу справа
- Источники: `[N] Автор. Название. – Город : Издатель, Год. – N с.`
- Листинги: **только** в Приложении А (TNR 12pt курсив, left_indent 1.25 см); в тексте — ссылки вида «(листинг А.1)»
- Нумерованные шаги → нарратив «Вначале… Далее… После чего…»
- Деревья каталогов → «структура представлена на рисунке X.X»
- left_indent = 0 у всех параграфов основного текста

---

## Полезные команды

```bash
# Просмотр БД через GUI
cd C:\ЛАБЫ\Курсач(ITIVP)\server
npm run db:studio       # → http://localhost:5555

# Пересоздать БД с нуля
npx prisma migrate reset

# Генерация клиента Prisma после изменения схемы
npx prisma generate

# Проверка соединения с сервером
curl http://localhost:3001/api/health

# Запуск Python-генератора ПЗ (Windows)
py -I <путь к gen_pz4.py>
```

---

*Последнее обновление: 2026-11-21*
