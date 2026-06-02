# Agency Tetips

Производственная SaaS-платформа для агентства автоматизации: задачи, отчёты, выплаты в рублях и внутренний чат.

## Стек

- **Next.js 15** (App Router)
- **TypeScript**
- **Tailwind CSS**
- **Supabase** (Auth, PostgreSQL, Realtime)
- **TanStack React Query**
- **Zustand**

## Быстрый старт

### 1. Установка

```bash
npm install
```

### 2. Supabase

1. Создайте проект на [supabase.com](https://supabase.com).
2. В **SQL Editor** выполните файл `supabase/migrations/001_initial_schema.sql`.
3. В **Authentication → Providers** включите Email.
4. В **Database → Replication** убедитесь, что `chat_messages` в публикации `supabase_realtime` (миграция добавляет таблицу).

### 3. Переменные окружения

Скопируйте `.env.local.example` в `.env.local`:

```bash
cp .env.local.example .env.local
```

Заполните:

```
NEXT_PUBLIC_SUPABASE_URL=https://xxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
NEXT_PUBLIC_AGENCY_WEBSITE_URL=https://agency-tetips.ru
```

### 4. Первый владелец

1. Зарегистрируйтесь через `/register`.
2. В Supabase SQL Editor выполните:

```sql
UPDATE public.profiles SET role = 'owner' WHERE email = 'ваш@email.com';
```

Для администратора: `role = 'admin'`.

### 5. Запуск

```bash
npm run dev
```

Откройте [http://localhost:3000](http://localhost:3000).

## Роли

| Роль | Доступ |
|------|--------|
| **owner** | Полный доступ |
| **admin** | Управление задачами, сотрудниками, отчётами, выплатами, аналитика, чат |
| **employee** | Свои задачи, отчёты, выплаты, чат, профиль |

## Структура

```
src/
├── app/
│   ├── (auth)/          # Вход и регистрация
│   └── (dashboard)/     # admin/*, employee/*, profile
├── components/          # UI, sidebar, chat, footer
├── hooks/
├── lib/                 # Supabase, utils, constants
├── providers/
├── stores/              # auth, theme, notifications
└── types/
supabase/migrations/     # SQL + RLS + Realtime
```

## Функции

- Email/пароль авторизация с постоянными сессиями
- RBAC и защита маршрутов (middleware)
- Задачи с назначением, статусами, дедлайнами и ссылками Make.com
- Отчёты с одобрением/отклонением
- Выплаты в **₽ (RUB)**
- Realtime групповой чат
- Тёмная тема
- Полностью русский интерфейс
- Футер со ссылкой на сайт агентства

## Лицензия

Proprietary — Agency Tetips.
