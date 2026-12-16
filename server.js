const express = require("express");
const db = require("./database");
const app = express();
const PORT = 4000;

app.use(express.json());

db.run("PRAGMA foreign_keys = ON");

app.use(express.static(__dirname + "/public"));

app.get("/", function(req, res) {
    res.sendFile(__dirname + "/public/index.html");
});


app.get("/api/posts", function(req, res) {
    let page = parseInt(req.query.page) || 1;
    let limit = parseInt(req.query.limit) || 5;

    if (page < 1 || limit < 1 || limit > 50) {
        return res.status(400).json({
            error: "Некорректные параметры пагинации"
        });
    }

    const offset = (page - 1) * limit;

    db.get(
        "SELECT COUNT(*) AS total FROM posts",
        function(error, result) {
            if (error) {
                return res.status(500).json({
                    error: "Ошибка подсчёта публикаций"
                });
            }

            const total = result.total;

            db.all(
                `SELECT posts.*,
                COUNT(comments.id) AS comments_count
                FROM posts
                LEFT JOIN comments ON posts.id = comments.post_id
                GROUP BY posts.id
                ORDER BY posts.published_at DESC
                LIMIT ? OFFSET ?`,
                [limit, offset],
                function(error, rows) {
                    if (error) {
                        return res.status(500).json({
                            error: "Ошибка получения публикаций"
                        });
                    }

                    res.json({
                        posts: rows,
                        currentPage: page,
                        totalPages: Math.ceil(total / limit),
                        totalPosts: total
                    });
                }
            );
        }
    );
});




app.post("/api/posts", function(req, res) {
    const title = req.body.title;
    const content = req.body.content;

    if (!title || !content || !title.trim() || !content.trim()) {
        return res.status(400).json({
            error: "Заголовок и содержание публикации обязательны"
        });
    }

    db.run(
        "INSERT INTO posts (title, content) VALUES (?, ?)",
        [title.trim(), content.trim()],
        function(error) {
            if (error) {
                return res.status(500).json({
                    error: "Ошибка добавления публикации"
                });
            }

            res.status(201).json({
                message: "Публикация успешно добавлена",
                id: this.lastID
            });
        }
    );
});


app.patch("/api/posts/:id", function(req, res) {
    const id = req.params.id;
    const title = req.body.title;
    const content = req.body.content;

    if (!title || !content || !title.trim() || !content.trim()) {
        return res.status(400).json({
            error: "Заголовок и содержание публикации обязательны"
        });
    }

    db.run(
        "UPDATE posts SET title = ?, content = ? WHERE id = ?",
        [title.trim(), content.trim(), id],
        function(error) {
            if (error) {
                return res.status(500).json({
                    error: "Ошибка редактирования публикации"
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: "Публикация не найдена"
                });
            }

            res.json({
                message: "Публикация успешно обновлена"
            });
        }
    );
});


app.delete("/api/posts/:id", function(req, res) {
    const id = req.params.id;

    db.run(
        "DELETE FROM posts WHERE id = ?",
        [id],
        function(error) {
            if (error) {
                return res.status(500).json({
                    error: "Ошибка удаления публикации"
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: "Публикация не найдена"
                });
            }

            res.json({
                message: "Публикация успешно удалена"
            });
        }
    );
});


app.get("/api/posts/:id/comments", function(req, res) {
    const postId = req.params.id;

    db.get(
        "SELECT id FROM posts WHERE id = ?",
        [postId],
        function(error, post) {
            if (error) {
                return res.status(500).json({
                    error: "Ошибка проверки публикации"
                });
            }

            if (!post) {
                return res.status(404).json({
                    error: "Публикация не найдена"
                });
            }

            db.all(
                "SELECT * FROM comments WHERE post_id = ? ORDER BY created_at ASC",
                [postId],
                function(error, rows) {
                    if (error) {
                        return res.status(500).json({
                            error: "Ошибка получения комментариев"
                        });
                    }

                    res.json(rows);
                }
            );
        }
    );
});


app.post("/api/posts/:id/comments", function(req, res) {
    const postId = req.params.id;
    const author = req.body.author;
    const text = req.body.text;

    if (!author || !text || !author.trim() || !text.trim()) {
        return res.status(400).json({
            error: "Имя автора и текст комментария обязательны"
        });
    }

    db.get(
        "SELECT id FROM posts WHERE id = ?",
        [postId],
        function(error, post) {
            if (error) {
                return res.status(500).json({
                    error: "Ошибка проверки публикации"
                });
            }

            if (!post) {
                return res.status(404).json({
                    error: "Публикация не найдена"
                });
            }

            db.run(
                "INSERT INTO comments (post_id, author, text) VALUES (?, ?, ?)",
                [postId, author.trim(), text.trim()],
                function(error) {
                    if (error) {
                        return res.status(500).json({
                            error: "Ошибка добавления комментария"
                        });
                    }

                    res.status(201).json({
                        message: "Комментарий успешно добавлен",
                        id: this.lastID
                    });
                }
            );
        }
    );
});

app.delete("/api/comments/:id", function(req, res) {
    const commentId = req.params.id;

    db.run(
        "DELETE FROM comments WHERE id = ?",
        [commentId],
        function(error) {
            if (error) {
                return res.status(500).json({
                    error: "Ошибка удаления комментария"
                });
            }

            if (this.changes === 0) {
                return res.status(404).json({
                    error: "Комментарий не найден"
                });
            }

            res.json({
                message: "Комментарий успешно удалён"
            });
        }
    );
});

app.listen(PORT, function() {
    console.log("Сервер запущен: http://localhost:" + PORT);
});
