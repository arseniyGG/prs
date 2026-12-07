const library = new Library();

const state = {
    query: "",
    genre: "",
    sortKey: "",
    sortDir: 1
};

window.addEventListener("resize", () => {
    console.log(window.innerWidth);
});

const originalTitle = document.title;
document.addEventListener("visibilitychange", () => {
    document.title = document.hidden ? "Вернись" : originalTitle;
});

function showMessage(text, isError = false) {
    let msgEl = document.getElementById("message");
    if (!msgEl) {
        msgEl = document.createElement("div");
        msgEl.id = "message";
        msgEl.style.cssText = "padding: 8px 12px; margin: 10px 0; border-radius: 4px;";
        document.querySelector("main").prepend(msgEl);
    }
    msgEl.textContent = text;
    msgEl.style.background = isError ? "#ffe6e6" : "#e6ffed";
    msgEl.style.color = isError ? "#a00" : "#060";
    setTimeout(() => {
        if (msgEl.textContent === text) msgEl.textContent = "";
    }, 4000);
}

function act(fn) {
    try {
        fn();
        refresh();
    } catch (e) {
        showMessage(e.message, true);
    }
}

function renderAuth() {
    const authEl = document.getElementById("auth");
    const loginSection = document.getElementById("login");
    if (!authEl) return;

    if (library.currentUser) {
        authEl.innerHTML = `Привет, <b>${library.currentUser.name}</b>! <a href="#" id="logout-link">Выйти</a>`;
        if (loginSection) loginSection.classList.add("hidden");
    } else {
        authEl.innerHTML = `Гость. <a href="#" id="login-link">Войти</a>`;
    }
}

function createRow(book) {
    const tr = document.createElement("tr");
    tr.className = "book";
    tr.dataset.id = book.id;
    tr.dataset.genre = book.genre;
    tr.dataset.available = book.available;

    tr.innerHTML = `
    <td></td>
    <td></td>
    <td></td>
    <td></td>
    <td>${book.rating ? book.rating.toFixed(1) : "—"}</td>
    <td>
      <button class="take" type="button" ${book.available ? "" : "disabled"}>
        ${book.available ? "Взять" : "Выдана"}
      </button>
    </td>
  `;
    tr.cells[0].textContent = book.title;
    tr.cells[1].textContent = book.author;
    tr.cells[2].textContent = book.year;
    tr.cells[3].textContent = book.genre;

    return tr;
}

function renderCatalog(list) {
    const tbody = document.querySelector("#books tbody");
    tbody.replaceChildren(...list.map(createRow));
}

function renderMyBooks() {
    const myList = document.getElementById("my-list");
    if (!myList) return;

    let historyList = document.getElementById("history");
    if (!historyList) {
        const h3 = document.createElement("h3");
        h3.textContent = "История прочитанного";
        historyList = document.createElement("ul");
        historyList.id = "history";
        myList.after(h3, historyList);
    }

    if (!library.currentUser) {
        myList.innerHTML = "<li>Войдите в систему, чтобы видеть свои книги</li>";
        historyList.innerHTML = "";
        return;
    }

    const active = library.getActiveLoans(library.currentUser.id);
    if (active.length === 0) {
        myList.innerHTML = "<li>Нет книг на руках</li>";
    } else {
        myList.replaceChildren(
            ...active.map(loan => {
                const li = document.createElement("li");
                li.textContent = `${loan.book?.title || "Книга"} (взята ${loan.takenAt}) `;
                const btn = document.createElement("button");
                btn.type = "button";
                btn.className = "return-btn";
                btn.dataset.loanId = loan.id;
                btn.textContent = "Вернуть";
                li.append(btn);
                return li;
            })
        );
    }

    const history = library.getHistory(library.currentUser.id);
    if (history.length === 0) {
        historyList.innerHTML = "<li>История пуста</li>";
    } else {
        historyList.replaceChildren(
            ...history.map(loan => {
                const li = document.createElement("li");
                const title = loan.book?.title || "Книга";
                if (loan.rating) {
                    li.textContent = `${title} — ${"★".repeat(loan.rating)}${"☆".repeat(5 - loan.rating)}`;
                } else {
                    li.innerHTML = `${title} — Оценить: 
            <select class="rate-select" data-loan-id="${loan.id}">
              <option value="">—</option>
              <option value="5">5 ★</option>
              <option value="4">4 ★</option>
              <option value="3">3 ★</option>
              <option value="2">2 ★</option>
              <option value="1">1 ★</option>
            </select>`;
                }
                return li;
            })
        );
    }
}

function refresh() {
    renderAuth();
    renderCatalog(library.find(state));
    renderMyBooks();
}

const searchForm = document.getElementById("search-form") || document.querySelector("#catalog form");
if (searchForm) {
    searchForm.addEventListener("submit", e => e.preventDefault());
}

const queryInput = document.getElementById("q") || document.querySelector('#catalog input[type="search"], #catalog input[type="text"]');
if (queryInput) {
    queryInput.addEventListener("input", e => {
        state.query = e.target.value;
        refresh();
    });
}

const genreSelect = document.getElementById("genre") || document.querySelector("#catalog select");
if (genreSelect) {
    genreSelect.addEventListener("change", e => {
        state.genre = e.target.value;
        refresh();
    });
}

const thead = document.querySelector("#books thead");
if (thead) {
    thead.addEventListener("click", e => {
        const th = e.target.closest("th[data-sort]");
        if (!th) return;
        const key = th.dataset.sort;
        if (state.sortKey === key) {
            state.sortDir *= -1;
        } else {
            state.sortKey = key;
            state.sortDir = 1;
        }
        refresh();
    });
}

const tbody = document.querySelector("#books tbody");
if (tbody) {
    tbody.addEventListener("click", e => {
        const btn = e.target.closest("button.take");
        if (!btn) return;
        const row = btn.closest("tr.book");
        act(() => {
            library.takeBook(row.dataset.id);
            showMessage("Книга успешно выдана!");
        });
    });
}

const authContainer = document.getElementById("auth");
if (authContainer) {
    authContainer.addEventListener("click", e => {
        if (e.target.id === "login-link") {
            e.preventDefault();
            document.getElementById("login")?.classList.toggle("hidden");
        } else if (e.target.id === "logout-link") {
            e.preventDefault();
            library.logout();
            showMessage("Вы вышли из системы");
            refresh();
        }
    });
}

const loginForm = document.getElementById("login-form") || document.querySelector("#login form");
if (loginForm) {
    loginForm.addEventListener("submit", e => {
        e.preventDefault();
        const errEl = document.getElementById("login-error");
        if (errEl) errEl.textContent = "";

        const formData = new FormData(loginForm);
        try {
            library.login(formData.get("login"), formData.get("password"));
            loginForm.reset();
            showMessage(`Добро пожаловать, ${library.currentUser.name}!`);
            refresh();
        } catch (err) {
            if (errEl) errEl.textContent = err.message;
            else showMessage(err.message, true);
        }
    });
}

const addForm = document.getElementById("add-form");
if (addForm) {
    addForm.addEventListener("submit", e => {
        e.preventDefault();
        const errEl = document.getElementById("add-error");
        if (errEl) errEl.textContent = "";

        const raw = Object.fromEntries(new FormData(addForm));
        const availableCheckbox = addForm.querySelector('[name="available"]');
        raw.available = availableCheckbox ? availableCheckbox.checked : true;

        try {
            library.addBook(raw);
            addForm.reset();
            showMessage("Книга добавлена в каталог");
            refresh();
        } catch (err) {
            if (errEl) errEl.textContent = err.message;
            else showMessage(err.message, true);
        }
    });
}

const mySection = document.getElementById("my");
if (mySection) {
    mySection.addEventListener("click", e => {
        const returnBtn = e.target.closest(".return-btn");
        if (!returnBtn) return;
        act(() => {
            library.returnBook(returnBtn.dataset.loanId);
            showMessage("Книга возвращена в библиотеку");
        });
    });

    mySection.addEventListener("change", e => {
        if (!e.target.matches(".rate-select") || !e.target.value) return;
        act(() => {
            library.rateLoan(e.target.dataset.loanId, e.target.value);
            showMessage("Спасибо за оценку!");
        });
    });
}

async function init() {
    try {
        await library.load();
        refresh();
    } catch (e) {
        showMessage(`Не удалось загрузить данные: ${e.message}`, true);
    }
}

init();