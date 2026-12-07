{
    // 1.1
    console.log("URL:", location.href);
    console.log("Файл:", location.pathname.split("/").pop());
    console.log("Язык:", navigator.language);
    console.log("Размер окна:", window.innerWidth, "x", window.innerHeight);
    console.log("Онлайн:", navigator.onLine);

    const userName = prompt("Введите ваше имя:");
    console.log(userName === null ? "Аноним" : userName);

    setTimeout(() => {
        location.hash = "#my";
        setTimeout(() => {
            location.hash = "#catalog";
        }, 3000);
    }, 3000);

    let seconds = 0;
    const timerId = setInterval(() => {
        seconds++;
        console.log(`Вы на странице ${seconds} с`);
        if (seconds === 10) {
            clearInterval(timerId);
        }
    }, 1000);

    // 1.2
    const nav = document.querySelector("nav");
    console.log("nav childNodes:", nav.childNodes.length, "children:", nav.children.length);

    const myList = document.getElementById("my-list");
    const mySection = document.getElementById("my");
    const main = document.querySelector("main");

    console.log("#my-list -> childNodes:", myList.childNodes.length, "children:", myList.children.length);
    console.log("#my -> childNodes:", mySection.childNodes.length, "children:", mySection.children.length);
    console.log("main -> childNodes:", main.childNodes.length, "children:", main.children.length);
    console.log("Первый узел #my-list nodeType:", myList.firstChild?.nodeType);
    console.log("Последний узел #my-list nodeType:", myList.lastChild?.nodeType);

    function countNodes(node) {
        const counts = {};
        function traverse(n) {
            counts[n.nodeType] = (counts[n.nodeType] || 0) + 1;
            n.childNodes.forEach(traverse);
        }
        traverse(node);
        return counts;
    }
    console.log("Подсчёт узлов в main:", countNodes(main));

    // 1.3
    const table = document.getElementById("books");

    const headers = Array.from(table.tHead.rows[0].cells).map(th => th.textContent.trim());
    console.log("Колонки:", headers);

    const tbody = table.tBodies[0];
    console.log("Автор 3-й книги:", tbody.rows[2].cells[1].textContent.trim());

    for (const row of tbody.rows) {
        const title = row.cells[0].textContent.trim();
        const year = row.cells[2].textContent.trim();
        console.log(`${title} — ${year}`);
    }

    console.log("Последняя книга:", tbody.lastElementChild.firstElementChild.textContent.trim());

    let currentRow = tbody.firstElementChild;
    while (currentRow) {
        console.log("data-id:", currentRow.dataset.id);
        currentRow = currentRow.nextElementSibling;
    }

    let minYear = Infinity;
    let oldestTitle = "";
    for (const row of tbody.rows) {
        const year = Number(row.cells[2].textContent.trim());
        if (year < minYear) {
            minYear = year;
            oldestTitle = row.cells[0].textContent.trim();
        }
    }
    console.log(`Самая старая книга: ${oldestTitle} (${minYear})`);

    // 1.4
    const allTitles = [...document.querySelectorAll("#books tbody tr td:first-child")].map(td => td.textContent.trim());
    const availableCount = document.querySelectorAll('#books tbody tr[data-available="true"]').length;
    const issuedTitles = [...document.querySelectorAll('#books tbody tr[data-available="false"] td:first-child')].map(td => td.textContent.trim());
    const sciFiBooks = document.querySelectorAll('#books tbody tr[data-genre="Фантастика"]');
    const bulgakovBooks = [...document.querySelectorAll("#books tbody tr")].filter(tr =>
        tr.cells[1].textContent.includes("Булгаков")
    );
    const lastBookRow = document.querySelector("#books tbody tr:last-child");
    const evenRows = document.querySelectorAll("#books tbody tr:nth-child(even)");
    const sortableHeaders = document.querySelectorAll("#books th[data-sort]");
    const anchorLinks = document.querySelectorAll('a[href^="#"]');
    const requiredFields = document.querySelectorAll("#add-form [required]");

    console.log({ allTitles, availableCount, issuedTitles, sciFiBooks, bulgakovBooks, lastBookRow, evenRows, sortableHeaders, anchorLinks, requiredFields });

    function titlesByGenre(genre) {
        return [...document.querySelectorAll(`#books tbody tr[data-genre="${genre}"] td:first-child`)]
            .map(td => td.textContent.trim());
    }
    console.log("Роман:", titlesByGenre("Роман"));
    console.log("Фантастика:", titlesByGenre("Фантастика"));
    console.log("Повесть:", titlesByGenre("Повесть"));

    // 1.5.
    document.querySelector("#books tbody").innerHTML = "";
    console.log("После способа 1:", document.getElementsByClassName("book").length);
}
