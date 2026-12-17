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

## Получение списка публикаций

Invoke-RestMethod -Uri "http://localhost:4000/api/posts"

## Получение публикаций с пагинацией

Invoke-RestMethod -Uri "http://localhost:4000/api/posts?page=1&limit=5"

## Создание публикации
$body = @{
    title = "Post 1"
    content = "New post"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/api/posts" -Method Post -ContentType "application/json" -Body $body

## Редактирование публикации
Вместо 1 укажите ID существующей публикации.

$body = @{
    title = "Post 1 (update)"
    content = "Updated post"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/api/posts/1" -Method Patch -ContentType "application/json" -Body $body

## Получение комментариев

Invoke-RestMethod -Uri "http://localhost:4000/api/posts/1/comments"

## Добавление комментария

Вместо 1 укажите ID существующей публикации.

$body = @{
    author = "Alex"
    text = "Cool dude"
} | ConvertTo-Json

Invoke-RestMethod -Uri "http://localhost:4000/api/posts/1/comments" -Method Post -ContentType "application/json" -Body $body

## Удаление комментария

Вместо 1 укажите ID существующего комментария.

Invoke-RestMethod -Method Delete -Uri "http://localhost:4000/api/comments/1" 

## Удаление публикации

Вместо 1 укажите ID существующей публикации.

Invoke-RestMethod -Method Delete -Uri "http://localhost:4000/api/posts/1" 


## Скриншоты демонстрации страницы
<img width="1917" height="916" alt="image" src="https://github.com/user-attachments/assets/dddc2fe6-ec3a-4d61-b526-dff85c2d546e" />
<img width="1860" height="915" alt="image" src="https://github.com/user-attachments/assets/eeb97fd1-b5fc-47a1-8c86-587f30f430cd" />

## ER диаграмма
<img width="888" height="400" alt="image" src="https://github.com/user-attachments/assets/89dc3b2e-f12f-42da-80c2-274295ca8fb2" />



