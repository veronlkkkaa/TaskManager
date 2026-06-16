# TaskManager

Fullstack-приложение для управления задачами. Бэкенд на Kotlin + Spring Boot, фронтенд на React + Vite, база данных PostgreSQL.

---

## Стек технологий

**Бэкенд**
- Kotlin, Spring Boot
- Spring Data JPA / Hibernate
- Flyway (миграции БД)
- PostgreSQL

**Фронтенд** (`task-ui/`)
- React 19, Vite
- Tailwind CSS v4
- Framer Motion

---

## Структура проекта

```
TaskManager/
├── src/main/kotlin/org/example/taskmanager/
│   ├── Controller/          # UserController
│   ├── Repository/          # UserRepository
│   ├── Service/             # UserService
│   ├── config/              # CorsConfig, SecurityConfig
│   ├── task/
│   │   ├── Controller/      # TaskController
│   │   ├── Repository/      # TaskRepository
│   │   ├── TaskEntity.kt
│   │   └── TaskStatus.kt
│   └── user/
│       ├── UserEntity.kt
│       └── UserResponse.kt
├── src/main/resources/
│   ├── application.properties
│   └── db/migration/        # Flyway-скрипты
├── task-ui/                 # React-фронтенд
└── docker-compose.yml
```

---

## Запуск

### 1. База данных

Запустить PostgreSQL через Docker Compose:

```bash
docker-compose up -d
```

Контейнер поднимет PostgreSQL 16 на порту `5433` (маппинг `5433:5432`).

Перед запуском заполни переменные окружения в `docker-compose.yml`:

```yaml
environment:
  POSTGRES_DB: taskmanager
  POSTGRES_USER: <your_user>
  POSTGRES_PASSWORD: <your_password>
```

И пропиши те же значения в `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://127.0.0.1:5432/taskmanager
spring.datasource.username=<your_user>
spring.datasource.password=<your_password>
```

> Обрати внимание: приложение подключается на порт `5432`, а Docker пробрасывает `5433 -> 5432`. Если подключаешься напрямую с хоста (не из контейнера), используй `5433`.

### 2. Бэкенд

```bash
./gradlew bootRun
```

Сервер запустится на `http://localhost:8080`. Flyway-миграции применятся автоматически при старте.

### 3. Фронтенд

```bash
cd task-ui
npm install
npm run dev
```

Дев-сервер доступен на `http://localhost:5173`.

---

## API

### Users

| Метод | Путь     | Тело запроса                         | Описание               |
|-------|----------|--------------------------------------|------------------------|
| POST  | /users   | `{ "username": "", "password": "" }` | Создать пользователя   |
| GET   | /users   | —                                    | Список пользователей   |

### Tasks

| Метод  | Путь         | Тело запроса / Query                        | Описание                      |
|--------|--------------|---------------------------------------------|-------------------------------|
| POST   | /tasks       | `{ "title": "", "description": "", "userId": 1 }` | Создать задачу          |
| GET    | /tasks       | `?userId=1` (опционально)                   | Список задач (с фильтром)     |
| GET    | /tasks/{id}  | —                                           | Получить задачу по ID         |
| PATCH  | /tasks/{id}  | `{ "title": "", "description": "", "status": "" }` | Обновить задачу (частично) |
| DELETE | /tasks/{id}  | —                                           | Удалить задачу                |

### Статусы задачи

| Значение           | Описание             |
|--------------------|----------------------|
| `TODO`             | В очереди            |
| `IN_PROGRESS`      | В работе             |
| `SENT_FOR_REVISION`| На доработке         |
| `DEFERRED`         | Отложена             |
| `COMPLETED`        | Завершена            |
| `CANCELED`         | Отменена             |

---

## Что реализовано

### Бэкенд
- Полный CRUD для задач: создание, чтение (все / по ID / с фильтром по userId), обновление через PATCH, удаление
- Управление пользователями: создание и получение списка
- Связь задач с пользователями через внешний ключ (`user_id`)
- 6 статусов задачи: `TODO`, `IN_PROGRESS`, `SENT_FOR_REVISION`, `DEFERRED`, `COMPLETED`, `CANCELED`
- Версионирование схемы БД через Flyway (3 миграции)
- CORS настроен для работы с фронтом
- Spring Security подключён (CSRF отключён, все запросы разрешены — заготовка под авторизацию)

---

## Что в планах

### Безопасность
- Хэширование паролей (сейчас пароли хранятся в открытом виде)
- JWT-аутентификация: выдача токена при логине, защита эндпоинтов
- Разграничение прав: пользователь видит только свои задачи

### Бэкенд
- Валидация входящих данных (`@Valid`, `@NotBlank` и т.д.) и единый обработчик ошибок (`@ControllerAdvice`)
- Пагинация для списков задач и пользователей
- Эндпоинт `DELETE /users/{id}` и `PATCH /users/{id}`
- Приоритет задачи (LOW / MEDIUM / HIGH)
- Дедлайн задачи (`due_date`)
- Логирование запросов
- Swagger / OpenAPI документация
- Нормальное покрытие тестами (сейчас только smoke-тест на загрузку контекста)

---

## Миграции БД

Flyway применяет скрипты из `src/main/resources/db/migration/` в порядке версий:

| Версия | Файл                       | Что делает                            |
|--------|----------------------------|---------------------------------------|
| V1     | `V1__init.sql`             | Создаёт таблицу `users`               |
| V2     | `V2__create_tasks.sql`     | Создаёт таблицу `tasks`               |
| V3     | `V3__tasks_add_user_id.sql`| Добавляет `user_id` (FK) в `tasks`    |

---

## Схема БД

```sql
users (
  id          bigserial PRIMARY KEY,
  username    varchar(255) NOT NULL UNIQUE,
  password    varchar(255) NOT NULL,
  created_at  timestamptz  NOT NULL DEFAULT now()
)

tasks (
  id          bigserial PRIMARY KEY,
  title       varchar(255) NOT NULL,
  description text,
  status      varchar(255) NOT NULL,
  created_at  timestamptz  NOT NULL,
  user_id     bigint       NOT NULL REFERENCES users(id)
)
```