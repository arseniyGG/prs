$(function () {
    const library = new Library();

    const state = {
        query: "",
        genre: "",
        sortKey: "",
        sortDir: 1
    };

    $(window).on("resize", function () {
        console.log($(window).width());
    });

    const originalTitle = document.title;
    $(document).on("visibilitychange", function () {
        document.title = document.hidden ? "Вернись" : originalTitle;
    });

    function showMessage(text, isError = false) {
        let $msgEl = $("#message");
        if (!$msgEl.length) {
            $msgEl = $("<div>", { id: "message" }).css({
                padding: "8px 12px",
                margin: "10px 0",
                borderRadius: "4px"
            });
            $("main").prepend($msgEl);
        }

        $msgEl
            .stop(true, true)
            .text(text)
            .css({
                background: isError ? "#ffe6e6" : "#e6ffed",
                color: isError ? "#a00" : "#060"
            })
            .fadeIn(200)
            .delay(4000)
            .fadeOut(300, function () {
                $(this).text("");
            });
    }

    function act(fn) {
        try {
            fn();
            refresh();
        } catch (e) {
            showMessage(e.message, true);
        }
    }

    // 6.2

    function renderAuth() {
        const $authEl = $("#auth");
        const $loginSection = $("#login");
        if (!$authEl.length) return;

        if (library.currentUser) {
            $authEl.html(`Привет, <b>${library.currentUser.name}</b>! <a href="#" id="logout-link">Выйти</a>`);
            $loginSection.addClass("hidden");
        } else {
            $authEl.html(`Гость. <a href="#" id="login-link">Войти</a>`);
        }
    }

    function createRow(book) {
        const $tr = $("<tr>", { class: "book" })
            .data("id", book.id)
            .data("genre", book.genre)
            .data("available", book.available)
            .attr({
                "data-id": book.id,
                "data-genre": book.genre,
                "data-available": book.available
            });

        const $btn = $("<button>", {
            class: "take",
            type: "button",
            text: book.available ? "Взять" : "Выдана"
        }).prop("disabled", !book.available);

        $tr.append(
            $("<td>", { text: book.title }),
            $("<td>", { text: book.author }),
            $("<td>", { text: book.year }),
            $("<td>", { text: book.genre }),
            $("<td>", { text: book.rating ? book.rating.toFixed(1) : "—" }),
            $("<td>").append($btn)
        );

        return $tr;
    }

    function renderCatalog(list) {
        const $tbody = $("#books tbody").empty();
        $.each(list, function (_, book) {
            $tbody.append(createRow(book));
        });
    }

    function renderMyBooks() {
        const $myList = $("#my-list");
        if (!$myList.length) return;

        let $historyList = $("#history");
        if (!$historyList.length) {
            const $h3 = $("<h3>", { text: "История прочитанного" });
            $historyList = $("<ul>", { id: "history" });
            $myList.after($h3, $historyList);
        }

        if (!library.currentUser) {
            $myList.html("<li>Войдите в систему, чтобы видеть свои книги</li>");
            $historyList.empty();
            return;
        }

        const active = library.getActiveLoans(library.currentUser.id);
        $myList.empty();

        if (active.length === 0) {
            $myList.append($("<li>", { text: "Нет книг на руках" }));
        } else {
            $.each(active, function (_, loan) {
                const $btn = $("<button>", {
                    type: "button",
                    class: "return-btn",
                    text: "Вернуть"
                })
                    .data("loanId", loan.id)
                    .attr("data-loan-id", loan.id);

                const $li = $("<li>")
                    .text(`${loan.book?.title || "Книга"} (взята ${loan.takenAt}) `)
                    .append($btn);

                $myList.append($li);
            });
        }

        const history = library.getHistory(library.currentUser.id);
        $historyList.empty();

        if (history.length === 0) {
            $historyList.append($("<li>", { text: "История пуста" }));
        } else {
            $.each(history, function (_, loan) {
                const title = loan.book?.title || "Книга";
                const $li = $("<li>");

                if (loan.rating) {
                    $li.text(`${title} — ${"★".repeat(loan.rating)}${"☆".repeat(5 - loan.rating)}`);
                } else {
                    const $select = $("<select>", { class: "rate-select" })
                        .data("loanId", loan.id)
                        .attr("data-loan-id", loan.id)
                        .append(
                            $("<option>", { value: "", text: "—" }),
                            $("<option>", { value: "5", text: "5 ★" }),
                            $("<option>", { value: "4", text: "4 ★" }),
                            $("<option>", { value: "3", text: "3 ★" }),
                            $("<option>", { value: "2", text: "2 ★" }),
                            $("<option>", { value: "1", text: "1 ★" })
                        );

                    $li.text(`${title} — Оценить: `).append($select);
                }

                $historyList.append($li);
            });
        }
    }

    function refresh() {
        renderAuth();
        renderCatalog(library.find(state));
        renderMyBooks();
    }

    // 6.1

    $("#search-form, #catalog form").on("submit", function (e) {
        e.preventDefault();
    });

    $('#q, #catalog input[type="search"], #catalog input[type="text"]').on("input", function () {
        state.query = $(this).val();
        refresh();
    });

    $("#genre, #catalog select").on("change", function () {
        state.genre = $(this).val();
        refresh();
    });

    $("#books thead").on("click", "th[data-sort]", function () {
        const key = $(this).data("sort");
        if (state.sortKey === key) {
            state.sortDir *= -1;
        } else {
            state.sortKey = key;
            state.sortDir = 1;
        }
        refresh();
    });

    $("#books tbody").on("click", "button.take", function () {
        const bookId = $(this).closest("tr.book").data("id");
        act(() => {
            library.takeBook(bookId);
            showMessage("Книга успешно выдана!");
        });
    });

    $("#auth")
        .on("click", "#login-link", function (e) {
            e.preventDefault();
            $("#login").toggleClass("hidden");
        })
        .on("click", "#logout-link", function (e) {
            e.preventDefault();
            library.logout();
            showMessage("Вы вышли из системы");
            refresh();
        });

    $("#login-form, #login form").on("submit", function (e) {
        e.preventDefault();
        const $form = $(this);
        const $errEl = $("#login-error").text("");

        const loginVal = $form.find('[name="login"]').val();
        const passVal = $form.find('[name="password"]').val();

        try {
            library.login(loginVal, passVal);
            $form[0].reset();
            showMessage(`Добро пожаловать, ${library.currentUser.name}!`);
            refresh();
        } catch (err) {
            if ($errEl.length) $errEl.text(err.message);
            else showMessage(err.message, true);
        }
    });

    $("#add-form").on("submit", function (e) {
        e.preventDefault();
        const $form = $(this);
        const $errEl = $("#add-error").text("");

        const $availableCheckbox = $form.find('[name="available"]');
        const raw = {
            title: $form.find('[name="title"]').val(),
            author: $form.find('[name="author"]').val(),
            year: $form.find('[name="year"]').val(),
            genre: $form.find('[name="genre"]').val(),
            available: $availableCheckbox.length ? $availableCheckbox.prop("checked") : true
        };

        try {
            library.addBook(raw);
            $form[0].reset();
            showMessage("Книга добавлена в каталог");
            refresh();
        } catch (err) {
            if ($errEl.length) $errEl.text(err.message);
            else showMessage(err.message, true);
        }
    });

    $("#my")
        .on("click", ".return-btn", function () {
            const loanId = $(this).data("loanId");
            act(() => {
                library.returnBook(loanId);
                showMessage("Книга возвращена в библиотеку");
            });
        })
        .on("change", ".rate-select", function () {
            const val = $(this).val();
            if (!val) return;
            const loanId = $(this).data("loanId");
            act(() => {
                library.rateLoan(loanId, val);
                showMessage("Спасибо за оценку!");
            });
        });

    async function init() {
        try {
            await library.load();
            refresh();
        } catch (e) {
            showMessage(`Не удалось загрузить данные: ${e.message}`, true);
        }
    }

    init();
});