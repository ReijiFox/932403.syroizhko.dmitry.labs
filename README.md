# Лабораторная работа №7
## Работа с базой данных SQLite и CRUD-операциями

### Цель работы
Изучить основы работы с реляционными базами данных SQLite, реализовать CRUD-операции и интегрировать их с сервером Express.

### Вариант 7 — «Заказы»
Разработано REST API для управления заказами.

Сущность orders содержит следующие поля:
id- уникальный идентификатор заказа (тип INTEGER), 
customer_name - имя покупателя (тип TEXT), 
total_amount - сумма заказа (тип REAL), 
status - cтатус заказа (тип TEXT).

Допустимые статусы:
new — новый, 
paid — оплачен, 
shipped — отправлен, 
delivered — доставлен.

При создании заказа статус автоматически устанавливается в new.

### Используемые технологии
Node.js, Express, SQLite, JavaScript

### Результат работы
Создана база данных SQLite с таблицей заказов. Реализованы операции создания, чтения, изменения и удаления записей. API интегрировано с Express, предусмотрена фильтрация заказов по статусу и проверка входных данных.

### Команды в Powershell для проверки
Создание заказа (POST): 
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/orders" -ContentType "application/json" -Body '{"customer_name":"Иван","total_amount":1500}'

Ожидаемый результат: заказ создан, его статус — new.

Получение всех заказов (GET): 
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/orders"

Ожидаемый результат: список заказов в формате JSON.

Фильтрация заказов по статусу: 
Invoke-RestMethod -Method Get -Uri "http://localhost:3000/api/orders?status=paid"

Ожидаемый результат: список заказов со статусом paid.

Изменение статуса заказа (PATCH): 
Invoke-RestMethod -Method Patch -Uri "http://localhost:3000/api/orders/1" -ContentType "application/json" -Body '{"status":"paid"}'

Ожидаемый результат: статус заказа с ID 1 изменён на paid.

Удаление заказа (DELETE): 
Invoke-RestMethod -Method Delete -Uri "http://localhost:3000/api/orders/1"

Ожидаемый результат: заказ с ID 1 удалён.

Попытка создать заказ с отрицательной суммой: 
Invoke-RestMethod -Method Post -Uri "http://localhost:3000/api/orders" -ContentType "application/json" -Body '{"customer_name":"Иван","total_amount":-100}'

Ожидаемый результат: ошибка HTTP 400.

Попытка изменить статус на неизвестный: 
Invoke-RestMethod -Method Patch -Uri "http://localhost:3000/api/orders/1" -ContentType "application/json" -Body '{"status":"cancelled"}'

Ожидаемый результат: ошибка HTTP 400.
