# Блог с публикациями и комментариями

## 1. Постановка задачи

Разработать веб-приложение «Блог с публикациями и комментариями», позволяющее пользователям создавать, просматривать, редактировать и удалять публикации, а также добавлять и просматривать комментарии к ним.

Приложение должно обеспечивать хранение данных в базе SQLite, предоставлять REST API для работы с публикациями и комментариями, поддерживать пагинацию и отображать количество комментариев у каждой публикации.

## 2. Используемые технологии

- **HTML5** — структура веб-страниц.
- **CSS3** — оформление пользовательского интерфейса.
- **JavaScript** — клиентская логика и взаимодействие с API.
- **Node.js** — серверная среда выполнения JavaScript.
- **Express.js** — создание сервера и обработка HTTP-запросов.
- **SQLite** — хранение публикаций и комментариев.
- **sqlite3** — взаимодействие с базой данных SQLite.

## 3. Функциональные возможности

- Создание новых публикаций.
- Просмотр списка публикаций.
- Редактирование публикаций.
- Удаление публикаций.
- Добавление комментариев к публикациям.
- Просмотр комментариев выбранной публикации.
- Удаление комментариев.
- Отображение количества комментариев у каждой публикации.
- Пагинация списка публикаций.
- Сортировка публикаций по дате создания.
- Проверка заполнения обязательных полей.
- Сохранение данных в базе SQLite.

## 4. Запуск
Запуск сервера (Windows Powershell или cmd): node server.js
После запуска сервер будет доступен по адресу: http://localhost:4000

База данных SQLite и необходимые таблицы создаются автоматически при запуске приложения.

### 5. Тестирование API

Для тестирования API можно использовать Windows PowerShell.
Перед выполнением запросов необходимо запустить сервер командой: node server.js

Команды ниже выполняются в отдельном окне PowerShell.

# Получение списка публикаций

Invoke-RestMethod -Uri "http://localhost:4000/api/posts"

# Получение публикаций с пагинацией

Invoke-RestMethod -Uri "http://localhost:4000/api/posts?page=1&limit=5"

# Создание публикации

[Console]::InputEncoding = [System.Text.Encoding]::UTF8
[Console]::OutputEncoding = [System.Text.Encoding]::UTF8
$OutputEncoding = [System.Text.Encoding]::UTF8

$body = @{
    title = "Тестовая публикация"
    content = "Проверка создания публикации."
} | ConvertTo-Json

$bytes = [System.Text.Encoding]::UTF8.GetBytes($body)

Invoke-RestMethod -Uri "http://localhost:4000/api/posts" -Method Post -ContentType "application/json; charset=utf-8" -Body $bytes

# Редактирование публикации
Вместо 1 укажите ID существующей публикации.

$body = @{
    title = "Обновлённая публикация"
    content = "Проверка редактирования публикации."
} | ConvertTo-Json

$bytes = [System.Text.Encoding]::UTF8.GetBytes($body)

Invoke-RestMethod -Uri "http://localhost:4000/api/posts/1" -Method Patch -ContentType "application/json; charset=utf-8" -Body $bytes

# Получение комментариев

Invoke-RestMethod -Uri "http://localhost:4000/api/posts/1/comments"

# Добавление комментария

Вместо 1 укажите ID существующей публикации.

$body = @{
    author = "Александр"
    text = "Тестовый комментарий."
} | ConvertTo-Json

$bytes = [System.Text.Encoding]::UTF8.GetBytes($body)

Invoke-RestMethod -Uri "http://localhost:4000/api/posts/1/comments" -Method Post -ContentType "application/json; charset=utf-8" -Body $bytes

# Удаление комментария

Вместо 1 укажите ID существующего комментария.

Invoke-RestMethod -Uri "http://localhost:4000/api/comments/1" -Method Delete

# Удаление публикации

Вместо 1 укажите ID существующей публикации.

Invoke-RestMethod -Uri "http://localhost:4000/api/posts/1" -Method Delete
