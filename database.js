
const sqlite3 = require("sqlite3").verbose();
const path = require("path");

const db = new sqlite3.Database(
    path.join(__dirname, "orders.db"),
    function(error) {
        if (error) {
            console.log("Ошибка подключения к базе данных:", error.message);
        } else {
            console.log("Подключение к SQLite выполнено");
        }
    }
);

// Создание таблицы заказов
db.run(
    `CREATE TABLE IF NOT EXISTS orders (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        customer_name TEXT NOT NULL,
        total_amount REAL NOT NULL CHECK(total_amount >= 0),
        status TEXT NOT NULL DEFAULT 'new'
    )`,
    function(error) {
        if (error) {
            console.log("Ошибка создания таблицы:", error.message);
        }
    }
);

// Получение всех заказов или фильтрация по статусу
function getOrders(status, callback) {
    if (status) {
        db.all(
            "SELECT * FROM orders WHERE status = ? ORDER BY id",
            [status],
            callback
        );
    } else {
        db.all(
            "SELECT * FROM orders ORDER BY id",
            callback
        );
    }
}

// Создание заказа
function createOrder(customerName, totalAmount, callback) {
    db.run(
        `INSERT INTO orders (customer_name, total_amount)
         VALUES (?, ?)`,
        [customerName, totalAmount],
        function(error) {
            callback(error, this ? this.lastID : null);
        }
    );
}

// Изменение статуса заказа
function updateOrderStatus(id, status, callback) {
    db.run(
        "UPDATE orders SET status = ? WHERE id = ?",
        [status, id],
        function(error) {
            callback(error, this ? this.changes : 0);
        }
    );
}

// Удаление заказа
function deleteOrder(id, callback) {
    db.run(
        "DELETE FROM orders WHERE id = ?",
        [id],
        function(error) {
            callback(error, this ? this.changes : 0);
        }
    );
}

module.exports = {
    getOrders: getOrders,
    createOrder: createOrder,
    updateOrderStatus: updateOrderStatus,
    deleteOrder: deleteOrder
};
