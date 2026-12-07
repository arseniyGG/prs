// 1.6
function getBookRows() {
    return Array.from(document.querySelectorAll("tr.book"));
}

function getRowByBookId(id) {
    return document.querySelector(`tr.book[data-id="${id}"]`);
}

function getAvailableTitles() {
    return getBookRows()
        .filter(row => row.dataset.available === "true")
        .map(row => row.cells[0].textContent.trim());
}

function findByAuthor(text) {
    const query = text.toLowerCase();
    return getBookRows()
        .filter(row => row.cells[1].textContent.toLowerCase().includes(query))
        .map(row => row.cells[0].textContent.trim());
}

function getRowFromButton(btn) {
    return btn.closest("tr.book");
}

function readBooks() {
    return getBookRows().map(row => ({
        id: Number(row.dataset.id),
        title: row.cells[0].textContent.trim(),
        author: row.cells[1].textContent.trim(),
        year: Number(row.cells[2].textContent.trim()),
        genre: row.cells[3].textContent.trim(),
        rating: Number(row.cells[4].textContent.trim()),
        available: row.dataset.available === "true"
    }));
}

function getMyBookIds() {
    return Array.from(document.querySelectorAll("#my-list li"))
        .map(li => Number(li.dataset.bookId));
}