let currentPage = 1;
let currentPostId = null;

const postsPerPage = 5;

const postsContainer = document.getElementById("postsContainer");
const pagination = document.getElementById("pagination");

const postFormSection = document.getElementById("postFormSection");
const postForm = document.getElementById("postForm");
const postId = document.getElementById("postId");
const postTitle = document.getElementById("postTitle");
const postContent = document.getElementById("postContent");
const formTitle = document.getElementById("formTitle");

const addPostButton = document.getElementById("addPostButton");
const cancelPostButton = document.getElementById("cancelPostButton");

const commentsSection = document.getElementById("commentsSection");
const commentsTitle = document.getElementById("commentsTitle");
const commentsContainer = document.getElementById("commentsContainer");

const commentModal = document.getElementById("commentModal");
const commentForm = document.getElementById("commentForm");
const commentAuthor = document.getElementById("commentAuthor");
const commentText = document.getElementById("commentText");

const addCommentButton = document.getElementById("addCommentButton");
const closeCommentModal = document.getElementById("closeCommentModal");

addCommentButton.addEventListener("click", function() {
    commentForm.reset();
    commentModal.hidden = false;
    commentAuthor.focus();
});

closeCommentModal.addEventListener("click", function() {
    commentModal.hidden = true;
    commentForm.reset();
});

commentForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const author = commentAuthor.value.trim();
    const text = commentText.value.trim();

    if (!author || !text) {
        alert("Заполните имя и текст комментария");
        return;
    }

    const postId = currentPostId;

    fetch("/api/posts/" + postId + "/comments", {
        method: "POST",
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            author: author,
            text: text
        })
    })
        .then(function(response) {
            if (!response.ok) {
                throw new Error("Не удалось добавить комментарий");
            }

            return response.json();
        })
        .then(function(data) {
            alert(data.message);

            commentModal.hidden = true;
            commentForm.reset();

            loadComments(currentPostId);

            loadPosts(currentPage);
        })
        .catch(function(error) {
            alert(error.message);
        });
});


postForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = postTitle.value.trim();
    const content = postContent.value.trim();

    if (!title || !content) {
        alert("Заполните заголовок и содержание публикации");
        return;
    }

    const id = postId.value;

    let url = "/api/posts";
    let method = "POST";

    if (id) {
        url = "/api/posts/" + id;
        method = "PATCH";
    }

    fetch(url, {
        method: method,
        headers: {
            "Content-Type": "application/json"
        },
        body: JSON.stringify({
            title: title,
            content: content
        })
    })
        .then(function(response) {
            if (!response.ok) {
                throw new Error("Не удалось сохранить публикацию");
            }

            return response.json();
        })
        .then(function(data) {
            alert(data.message);

            postForm.reset();
            postId.value = "";
            postFormSection.hidden = true;
            formTitle.textContent = "Новая публикация";

            loadPosts(currentPage);
        })
        .catch(function(error) {
            alert(error.message);
        });
});

addPostButton.addEventListener("click", function() {
    postForm.reset();
    postId.value = "";
    formTitle.textContent = "Новая публикация";
    postFormSection.hidden = false;
    postTitle.focus();
});

cancelPostButton.addEventListener("click", function() {
    postForm.reset();
    postId.value = "";
    formTitle.textContent = "Новая публикация";
    postFormSection.hidden = true;
});


function loadPosts(page) {
    currentPage = page;

    fetch("/api/posts?page=" + currentPage + "&limit=" + postsPerPage)
        .then(function(response) {
            if (!response.ok) {
                throw new Error("Не удалось загрузить публикации");
            }

            return response.json();
        })
        .then(function(data) {
            renderPosts(data.posts);
            renderPagination(data.currentPage, data.totalPages);
        })
        .catch(function(error) {
            postsContainer.textContent = error.message;
        });
}

function renderPosts(posts) {
    postsContainer.replaceChildren();

    if (posts.length === 0) {
        const message = document.createElement("p");
        message.textContent = "Публикаций пока нет. Создайте первую!";
        postsContainer.appendChild(message);
        return;
    }

    posts.forEach(function(post) {
        const card = document.createElement("article");
        card.className = "post-card";

        const title = document.createElement("h3");
        title.textContent = post.title;

        const content = document.createElement("p");
        content.className = "post-content";

        if (post.content.length > 180) {
            content.textContent = post.content.slice(0, 180) + "...";
        } else {
            content.textContent = post.content;
        }

        const date = document.createElement("p");
        date.className = "post-meta";
        date.textContent = "Дата публикации: " + post.published_at;

        const comments = document.createElement("p");
        comments.className = "comments-info";
        comments.textContent = "Комментарии: " + post.comments_count;

        const actions = document.createElement("div");
        actions.className = "post-actions";

        const editButton = document.createElement("button");
        editButton.className = "button button-secondary";
        editButton.textContent = "Редактировать";

        const deleteButton = document.createElement("button");
        deleteButton.className = "button button-danger";
        deleteButton.textContent = "Удалить";

        const commentsButton = document.createElement("button");
        commentsButton.className = "button button-secondary";
        commentsButton.textContent = "Комментарии (" + post.comments_count + ")";


        commentsButton.addEventListener("click", function() {
            currentPostId = post.id;
            fetch("/api/posts/" + post.id + "/comments")
                .then(function(response) {
                    if (!response.ok) {
                        throw new Error("Не удалось загрузить комментарии");
                    }

                    return response.json();
                })
                .then(function(comments) {
                    renderComments(comments, post);
                })
                .catch(function(error) {
                    alert(error.message);
                });
        });

        editButton.addEventListener("click", function() {

            const postFormSection = document.getElementById("postFormSection");
            const postForm = document.getElementById("postForm");

            document.getElementById("postId").value = post.id;
            document.getElementById("postTitle").value = post.title;
            document.getElementById("postContent").value = post.content;

            document.getElementById("formTitle").textContent = "Редактирование публикации";

            postFormSection.hidden = false;

            document.getElementById("postTitle").focus();
        });

        deleteButton.addEventListener("click", function() {
            const confirmed = confirm("Вы действительно хотите удалить эту публикацию?");

            if (!confirmed) {
                return;
            }

            fetch("/api/posts/" + post.id, {
                method: "DELETE"
            })
                .then(function(response) {
                    if (!response.ok) {
                        throw new Error("Не удалось удалить публикацию");
                    }

                    return response.json();
                })
                .then(function(data) {
                    alert(data.message);

                    loadPosts(currentPage);
                })
                .catch(function(error) {
                    alert(error.message);
                });
        });

        actions.appendChild(editButton);
        actions.appendChild(deleteButton);
        actions.appendChild(commentsButton);

        card.appendChild(title);
        card.appendChild(content);
        card.appendChild(date);
        card.appendChild(comments);
        card.appendChild(actions);

        postsContainer.appendChild(card);
    });
}

function renderComments(comments, post) {
    commentsSection.hidden = false;

    commentsTitle.textContent = "Комментарии к публикации: " + post.title;

    commentsContainer.replaceChildren();

    if (comments.length === 0) {
        const message = document.createElement("p");
        message.textContent = "У этой публикации пока нет комментариев.";
        commentsContainer.appendChild(message);
        return;
    }

    comments.forEach(function(comment) {
        const card = document.createElement("article");
        card.className = "comment-card";

        const author = document.createElement("h3");
        author.textContent = comment.author;

        const text = document.createElement("p");
        text.className = "comment-text";
        text.textContent = comment.text;

        const date = document.createElement("p");
        date.className = "comment-date";
        date.textContent = "Дата: " + comment.created_at;

        const deleteButton = document.createElement("button");
        deleteButton.className = "button button-danger";
        deleteButton.textContent = "Удалить";


        deleteButton.addEventListener("click", function() {
            const confirmed = confirm("Вы действительно хотите удалить этот комментарий?");

            if (!confirmed) {
                return;
            }

            fetch("/api/comments/" + comment.id, {
                method: "DELETE"
            })
                .then(function(response) {
                    if (!response.ok) {
                        throw new Error("Не удалось удалить комментарий");
                    }

                    return response.json();
                })
                .then(function(data) {
                    alert(data.message);

                    loadComments(currentPostId);

                    loadPosts(currentPage);
                })
                .catch(function(error) {
                    alert(error.message);
                });
        });

        card.appendChild(author);
        card.appendChild(text);
        card.appendChild(date);
        card.appendChild(deleteButton);

        commentsContainer.appendChild(card);

    });
}

function loadComments(postId) {
            fetch("/api/posts/" + postId + "/comments")
                .then(function(response) {
                    if (!response.ok) {
                        throw new Error("Не удалось загрузить комментарии");
                    }

                    return response.json();
                })
                .then(function(comments) {
                    const post = {
                        id: postId,
                        title: commentsTitle.textContent.replace(
                            "Комментарии к публикации: ",
                            ""
                        )
                    };

                    renderComments(comments, post);
                })
                .catch(function(error) {
                    alert(error.message);
                });
        }

function renderPagination(page, totalPages) {
    pagination.replaceChildren();

    if (totalPages <= 1) {
        return;
    }

    const previousButton = document.createElement("button");
    previousButton.textContent = "Назад";
    previousButton.disabled = page === 1;

    previousButton.addEventListener("click", function() {
        loadPosts(page - 1);
    });

    pagination.appendChild(previousButton);

    for (let i = 1; i <= totalPages; i++) {
        const pageButton = document.createElement("button");

        pageButton.textContent = i;

        if (i === page) {
            pageButton.className = "active";
        }

        pageButton.addEventListener("click", function() {
            loadPosts(i);
        });

        pagination.appendChild(pageButton);
    }

    const nextButton = document.createElement("button");
    nextButton.textContent = "Вперёд";
    nextButton.disabled = page === totalPages;

    nextButton.addEventListener("click", function() {
        loadPosts(page + 1);
    });

    pagination.appendChild(nextButton);
}

loadPosts(1);
