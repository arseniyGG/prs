$(function () {
    // 2.1
    $("h1").text("Библиотека колледжа");

    const $footer = $("footer");
    $footer.text($footer.text().replace("2020", new Date().getFullYear()));

    const $authBlock = $("#auth");
    $authBlock.text("Здравствуйте, Анна! ");
    $authBlock.append('<a href="#">Выйти</a>');
    $authBlock.html("Здравствуйте, <b>Анна</b>! ");
    $authBlock.append('<a href="#">Выйти</a>');

    // 2.2
    const $sortHeaders = $("th[data-sort]");
    console.log("Значения data-sort:", $sortHeaders.map((_, th) => $(th).data("sort")).get());

    $(".take").each(function () {
        const $btn = $(this);
        $btn.attr("title", $btn.prop("disabled") ? "Книга выдана" : "Взять книгу");
    });

    const $row6 = $('tr.book[data-id="6"]');
    if ($row6.length) {
        $row6.attr("data-available", "true").data("available", true);
        $row6.find(".take")
            .prop("disabled", false)
            .text("Взять")
            .attr("title", "Взять книгу");
    }

    function parseDataset($row) {
        return { ...$row.data() };
    }
    const $firstRow = $("tr.book").first();
    if ($firstRow.length) console.log("Типизированный dataset:", parseDataset($firstRow));

    // 2.3
    const $bookRows = $("tr.book");
    $bookRows.each(function () {
        const $row = $(this);
        const rating = Number($row.children().eq(4).text().trim());
        $row.toggleClass("highlight", rating >= 4.5);
    });

    const $loginForm = $("#login");
    $loginForm.removeClass("hidden").addClass("hidden");

    if ($bookRows.length) {
        console.log("Есть highlight у 1-й строки:", $bookRows.first().hasClass("highlight"));
        console.log("className 1-й строки:", $bookRows.first().attr("class"));
    }

    $bookRows.each(function () {
        const $row = $(this);
        if (String($row.attr("data-available")) === "false") {
            $row.css("opacity", "0.5").css("opacity", "");
        }
    });

    $("<style>", { text: ".odd { background: #f4f4f4; }" }).appendTo("head");
    $bookRows.filter(":even").addClass("odd");

    // 2.4
    const $myList = $("#my-list");

    $("<li>", { text: "Гиперион" }).appendTo($myList);
    $("<li>", { text: "Война и мир" }).prependTo($myList);
    $("<li>", { text: "Собачье сердце" }).insertAfter($myList.children().first());

    $myList.children().last().remove();
    $myList.children().eq(1).replaceWith($("<li>", { text: "Солярис" }));

    const $tbody = $("#books tbody");
    if ($tbody.children().length) {
        const $clonedRow = $tbody.children().first().clone(true);
        $clonedRow.attr("data-id", "7").data("id", 7);
        $clonedRow.children().first().text("Копия");
        $tbody.append($clonedRow);
    }

    $myList
        .before("<!-- beforebegin -->")
        .prepend("<li>Элемент afterbegin</li>")
        .append("<li>Элемент beforeend</li>")
        .after("<!-- afterend -->");

    // 2.5
    function renderStars(rating) {
        const full = Math.round(rating);
        return "★".repeat(full) + "☆".repeat(5 - full);
    }

    function createRow(book) {
        const $tr = $("<tr>", { class: "book" })
            .attr({
                "data-id": book.id,
                "data-genre": book.genre,
                "data-available": book.available
            })
            .data({
                id: book.id,
                genre: book.genre,
                available: book.available
            });

        const $tdRating = $("<td>", { text: renderStars(book.rating) })
            .attr("data-value", book.rating)
            .data("value", book.rating)
            .toggleClass("top", book.rating >= 4.7);

        const $btn = $("<button>", {
            class: "take",
            text: book.available ? "Взять" : "Выдана"
        }).prop("disabled", !book.available);

        $tr.append(
            $("<td>", { text: book.title }),
            $("<td>", { text: book.author }),
            $("<td>", { text: book.year }),
            $("<td>", { text: book.genre }),
            $tdRating,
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

    renderCatalog(books.filter(b => b.available));
    renderCatalog(books.filter(b => b.genre === "Роман"));
    renderCatalog([...books].sort((a, b) => b.year - a.year));
    renderCatalog([]);
    renderCatalog([{ id: 99, title: "<i>Тест</i>", author: "Автор", year: 2024, genre: "Роман", available: true, rating: 4.9 }]);
    renderCatalog(books);

    // 2.6
    function renderMyBooks(userId) {
        const $listEl = $("#my-list").empty();
        const activeLoans = loans.filter(l => l.userId === userId && l.returnedAt === null);

        if (activeLoans.length === 0) {
            $listEl.append($("<li>", { text: "Нет книг на руках" }));
        } else {
            $.each(activeLoans, function (_, loan) {
                const book = books.find(b => b.id === loan.bookId);
                $("<li>", {
                    text: `${book ? book.title : "Неизвестно"} — взята ${loan.takenAt}`
                })
                    .attr("data-book-id", loan.bookId)
                    .data("bookId", loan.bookId)
                    .appendTo($listEl);
            });
        }

        let $historyTitle = $("#history-title");
        let $historyList = $("#history");
        if (!$historyTitle.length) {
            $historyTitle = $("<h3>", { id: "history-title", text: "История" });
            $historyList = $("<ul>", { id: "history" });
            $listEl.after($historyTitle, $historyList);
        }

        const returnedLoans = loans.filter(l => l.userId === userId && l.returnedAt !== null);
        $historyList.empty();
        $.each(returnedLoans, function (_, loan) {
            const book = books.find(b => b.id === loan.bookId);
            $("<li>", {
                text: `${book ? book.title : "Неизвестно"} — ${renderStars(loan.rating || 0)}`
            }).appendTo($historyList);
        });
    }

    renderMyBooks(2);
    renderMyBooks(99);
    renderMyBooks(1);
});