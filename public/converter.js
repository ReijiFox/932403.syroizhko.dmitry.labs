
const form = document.getElementById("converter-form");
const resultBlock = document.getElementById("converter-result");

form.addEventListener("submit", function(event) {
    event.preventDefault();

    const amount = Number(document.getElementById("amount").value);
    const from = document.getElementById("from").value;
    const to = document.getElementById("to").value;

    if (!Number.isFinite(amount) || amount <= 0) {
        resultBlock.textContent = "Введите положительную сумму";
        return;
    }

    const params = new URLSearchParams({
        from: from,
        to: to,
        amount: amount
    });

    const rates = {
        "USD-EUR": 0.92,
        "EUR-RUB": 105,
        "USD-RUB": 92
    };

    const rate = rates[from + "-" + to];

    if (!rate) {
        resultBlock.textContent =
            "Эта валютная пара не поддерживается";
        return;
    }

    fetch("/api/convert?" + params.toString())
        .catch(function() {
            return null;
        })
        .then(function(response) {
            if (response === null) {
                return null;
            }

            return response.json().then(function(data) {
                if (!response.ok) {
                    resultBlock.textContent =
                        data.error || "Ошибка конвертации";
                    return false;
                }

                resultBlock.textContent =
                    Number(data.amount).toLocaleString("ru-RU") + " " +
                    data.from + " = " +
                    Number(data.result).toLocaleString("ru-RU") + " " +
                    data.to;

                return true;
            });
        })
        .then(function(serverResult) {
            if (serverResult === null) {
                const result = amount * rate;

                resultBlock.textContent =
                    Number(amount).toLocaleString("ru-RU") + " " +
                    from + " = " +
                    Number(result).toLocaleString("ru-RU") + " " +
                    to + " (офлайн)";
            }
        })
        .catch(function() {
            resultBlock.textContent =
                "Не удалось выполнить конвертацию";
        });
});
