{
    // 2.1
    document.querySelector("h1").textContent = "Библиотека колледжа";

    const footer = document.querySelector("footer");
    footer.textContent = footer.textContent.replace("2020", new Date().getFullYear());

    const authBlock = document.getElementById("auth");
    authBlock.textContent = "Здравствуйте, Анна! ";
    authBlock.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>');
    authBlock.innerHTML = "Здравствуйте, <b>Анна</b>! ";
    authBlock.insertAdjacentHTML("beforeend", '<a href="#">Выйти</a>');

    // 2.2
    const sortHeaders = document.querySelectorAll("th[data-sort]");
    console.log("Значения data-sort:", [...sortHeaders].map(th => th.dataset.sort));

    document.querySelectorAll(".take").forEach(btn => {
        btn.setAttribute("title", btn.disabled ? "Книга выдана" : "Взять книгу");
    });

    const row6 = document.querySelector('tr.book[data-id="6"]');
    if (row6) {
        row6.dataset.available = "true";
        const btn6 = row6.querySelector(".take");
        btn6.disabled = false;
        btn6.textContent = "Взять";
        btn6.setAttribute("title", "Взять книгу");
    }

    function parseDataset(row) {
        const raw = { ...row.dataset };
        const parsed = {};
        for (const [key, val] of Object.entries(raw)) {
            if (val === "true") parsed[key] = true;
            else if (val === "false") parsed[key] = false;
            else if (!isNaN(Number(val)) && val.trim() !== "") parsed[key] = Number(val);
            else parsed[key] = val;
        }
        return parsed;
    }
    const firstRow = document.querySelector("tr.book");
    if (firstRow) console.log("Типизированный dataset:", parseDataset(firstRow));

    // 2.3
    const bookRows = document.querySelectorAll("tr.book");
    bookRows.forEach(row => {
        const rating = Number(row.cells[4].textContent.trim());
        if (rating >= 4.5) {
            row.classList.add("highlight");
        }
    });

    const loginForm = document.getElementById("login");
    loginForm.classList.remove("hidden");
    loginForm.classList.add("hidden");

    if (bookRows[0]) {
        console.log("Есть highlight у 1-й строки:", bookRows[0].classList.contains("highlight"));
        console.log("className 1-й строки:", bookRows[0].className);
    }

    bookRows.forEach(row => {
        if (row.dataset.available === "false") {
            row.style.opacity = "0.5";
            row.style.removeProperty("opacity");
        }
    });

    const styleEl = document.createElement("style");
    styleEl.textContent = ".odd { background: #f4f4f4; }";
    document.head.append(styleEl);

    bookRows.forEach((row, index) => {
        if (index % 2 === 0) row.classList.add("odd");
    });

    // 2.4
    const myList = document.getElementById("my-list");

    const liHyperion = document.createElement("li");
    liHyperion.textContent = "Гиперион";
    myList.append(liHyperion);

    const liWar = document.createElement("li");
    liWar.textContent = "Война и мир";
    myList.prepend(liWar);

    const liHeart = document.createElement("li");
    liHeart.textContent = "Собачье сердце";
    myList.firstElementChild.after(liHeart);

    myList.lastElementChild.remove();

    const liSolaris = document.createElement("li");
    liSolaris.textContent = "Солярис";
    myList.children[1].replaceWith(liSolaris);

    const tbody = document.querySelector("#books tbody");
    if (tbody.firstElementChild) {
        const clonedRow = tbody.firstElementChild.cloneNode(true);
        clonedRow.dataset.id = "7";
        clonedRow.cells[0].textContent = "Копия";
        tbody.append(clonedRow);
    }

    myList.insertAdjacentHTML("beforebegin", "<!-- beforebegin -->");
    myList.insertAdjacentHTML("afterbegin", "<li>Элемент afterbegin</li>");
    myList.insertAdjacentHTML("beforeend", "<li>Элемент beforeend</li>");
    myList.insertAdjacentHTML("afterend", "<!-- afterend -->");

    // 2.5
    function renderStars(rating) {
        const full = Math.round(rating);
        return "★".repeat(full) + "☆".repeat(5 - full);
    }

    function createRow(book) {
        const tr = document.createElement("tr");
        tr.className = "book";
        tr.dataset.id = book.id;
        tr.dataset.genre = book.genre;
        tr.dataset.available = book.available;

        const tdTitle = document.createElement("td");
        tdTitle.textContent = book.title;

        const tdAuthor = document.createElement("td");
        tdAuthor.textContent = book.author;

        const tdYear = document.createElement("td");
        tdYear.textContent = book.year;

        const tdGenre = document.createElement("td");
        tdGenre.textContent = book.genre;

        const tdRating = document.createElement("td");
        tdRating.dataset.value = book.rating;
        tdRating.textContent = renderStars(book.rating);
        if (book.rating >= 4.7) {
            tdRating.classList.add("top");
        }

        const tdAction = document.createElement("td");
        const btn = document.createElement("button");
        btn.className = "take";
        btn.disabled = !book.available;
        btn.textContent = book.available ? "Взять" : "Выдана";
        tdAction.append(btn);

        tr.append(tdTitle, tdAuthor, tdYear, tdGenre, tdRating, tdAction);
        return tr;
    }

    function renderCatalog(list) {
        const tbody = document.querySelector("#books tbody");
        const rows = list.map(createRow);
        tbody.replaceChildren(...rows);
    }

    renderCatalog(books.filter(b => b.available));
    renderCatalog(books.filter(b => b.genre === "Роман"));
    renderCatalog([...books].sort((a, b) => b.year - a.year));
    renderCatalog([]);
    renderCatalog([{ id: 99, title: "<i>Тест</i>", author: "Автор", year: 2024, genre: "Роман", available: true, rating: 4.9 }]);
    renderCatalog(books);

    // 2.6
    function renderMyBooks(userId) {
        const listEl = document.getElementById("my-list");
        const activeLoans = loans.filter(l => l.userId === userId && l.returnedAt === null);

        if (activeLoans.length === 0) {
            listEl.innerHTML = "<li>Нет книг на руках</li>";
        } else {
            const items = activeLoans.map(loan => {
                const book = books.find(b => b.id === loan.bookId);
                const li = document.createElement("li");
                li.dataset.bookId = loan.bookId;
                li.textContent = `${book ? book.title : "Неизвестно"} — взята ${loan.takenAt}`;
                return li;
            });
            listEl.replaceChildren(...items);
        }

        let historyTitle = document.getElementById("history-title");
        let historyList = document.getElementById("history");
        if (!historyTitle) {
            historyTitle = document.createElement("h3");
            historyTitle.id = "history-title";
            historyTitle.textContent = "История";
            historyList = document.createElement("ul");
            historyList.id = "history";
            listEl.after(historyTitle, historyList);
        }

        const returnedLoans = loans.filter(l => l.userId === userId && l.returnedAt !== null);
        const historyItems = returnedLoans.map(loan => {
            const book = books.find(b => b.id === loan.bookId);
            const li = document.createElement("li");
            li.textContent = `${book ? book.title : "Неизвестно"} — ${renderStars(loan.rating || 0)}`;
            return li;
        });
        historyList.replaceChildren(...historyItems);
    }

    renderMyBooks(2);
    renderMyBooks(99);
    renderMyBooks(1);
}