Создайте файл `.env` в корне проекта:
```env
DATABASE_URL=postgresql://postgres:ваш_пароль@db.xxxxx.supabase.co:5432/postgres
PORT=3000
NODE_ENV=development
```

Выполните миграцию:
```bash
npm run migrate
```

Запустите приложение:
```bash
npm run dev
```

Приложение будет доступно на http://localhost:3000

## Настройка Supabase

1. Создайте проект на https://supabase.com
2. В Settings → Database скопируйте Connection String
3. Замените `[YOUR-PASSWORD]` на ваш пароль
4. Добавьте Connection String в `.env` как `DATABASE_URL`

## Команды

- `npm run dev` - запуск в режиме разработки
- `npm run build` - сборка проекта
- `npm start` - запуск в продакшене
- `npm run migrate` - создание таблиц в БД
- `npm run migrate:undo` - удаление таблиц


