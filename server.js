const express = require("express");
const app = express();
const PORT = 3000;
const ordersDB = require("./database");

app.use(express.json());
app.use(express.static("public"))
app.get("/", function(req, res)
{
    res.sendFile(__dirname + "/public/index.html");
});

app.get("/about", function(req, res)
{
    res.sendFile(__dirname + "/public/about.html");
});

app.get("/converter", function(req, res) {
    res.sendFile(__dirname + "/public/converter.html");
});

// Конвертация валют
app.get("/api/convert", function(req, res){
    const from = req.query.from;
    const to = req.query.to;
    const amount = Number(req.query.amount);

    const currencies = ["USD", "EUR", "RUB"];

    if (currencies.indexOf(from) === -1 || currencies.indexOf(to) === -1)
    {
        return res.status(400).json({error: "Неизвестная валюта"});
    }

    if (!Number.isFinite(amount) || amount <= 0)
    {
        return res.status(400).json({error: "Сумма должна быть положительным числом"})
    }

    const rates = {
        "USD_EUR": 0.92,
        "EUR_RUB": 105,
        "USD_RUB": 92
    };

    const rate = rates[from + "_" + to];

    if (rate === undefined)
    {
        return res.status(400).json({error: "Нет поддержки конвертации между данными валютами"});
    }

    const result = Number((amount * rate).toFixed(2));

    res.json({
        from: from,
        to: to,
        amount: amount,
        result: result,
        rate: rate
    });
});

const allowedStatuses = [
    "new",
    "paid",
    "shipped",
    "delivered"
];

// Получение всех заказов или фильтрация по статусу
app.get("/api/orders", function(req, res) {
    const status = req.query.status;

    if (status && !allowedStatuses.includes(status)) {
        return res.status(400).json({
            error: "Неизвестный статус заказа"
        });
    }

    ordersDB.getOrders(status, function(error, orders) {
        if (error) {
            return res.status(500).json({
                error: "Ошибка получения заказов"
            });
        }

        res.json(orders);
    });
});

// Создание нового заказа
app.post("/api/orders", function(req, res) {
    const customerName = req.body.customer_name;
    const totalAmount = req.body.total_amount;

    if (
        typeof customerName !== "string" ||
        customerName.trim() === ""
    ) {
        return res.status(400).json({
            error: "Укажите имя покупателя"
        });
    }

    if (
        typeof totalAmount !== "number" ||
        !Number.isFinite(totalAmount) ||
        totalAmount < 0
    ) {
        return res.status(400).json({
            error: "Сумма заказа должна быть числом не меньше 0"
        });
    }

    ordersDB.createOrder(
        customerName.trim(),
        totalAmount,
        function(error, id) {
            if (error) {
                return res.status(500).json({
                    error: "Ошибка создания заказа"
                });
            }

            res.status(201).json({
                id: id,
                customer_name: customerName.trim(),
                total_amount: totalAmount,
                status: "new"
            });
        }
    );
});

// Изменение статуса заказа
app.patch("/api/orders/:id", function(req, res) {
    const id = Number(req.params.id);
    const status = req.body.status;

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Некорректный ID заказа"
        });
    }

    if (!allowedStatuses.includes(status)) {
        return res.status(400).json({
            error: "Неизвестный статус заказа"
        });
    }

    ordersDB.updateOrderStatus(
        id,
        status,
        function(error, changes) {
            if (error) {
                return res.status(500).json({
                    error: "Ошибка изменения заказа"
                });
            }

            if (changes === 0) {
                return res.status(404).json({
                    error: "Заказ не найден"
                });
            }

            res.json({
                message: "Статус заказа изменён",
                id: id,
                status: status
            });
        }
    );
});

// Удаление заказа
app.delete("/api/orders/:id", function(req, res) {
    const id = Number(req.params.id);

    if (!Number.isInteger(id) || id <= 0) {
        return res.status(400).json({
            error: "Некорректный ID заказа"
        });
    }

    ordersDB.deleteOrder(id, function(error, changes) {
        if (error) {
            return res.status(500).json({
                error: "Ошибка удаления заказа"
            });
        }

        if (changes === 0) {
            return res.status(404).json({
                error: "Заказ не найден"
            });
        }

        res.json({
            message: "Заказ удалён",
            id: id
        });
    });
});

app.listen(PORT, function()
{
    console.log("Сервер запущен: http://localhost:" + PORT);
});
