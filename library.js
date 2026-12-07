class Library {
    constructor({ books = [], users = [], loans = [] } = {}) {
        this.books = books;
        this.users = users;
        this.loans = loans;
        this.currentUser = null;
    }

    async load() {
        const saved = localStorage.getItem("library");
        let data;

        if (saved) {
            data = JSON.parse(saved);
        } else {
            const res = await fetch("seed.json");
            if (!res.ok) {
                throw new Error(`HTTP ${res.status}`);
            }
            data = await res.json();
        }

        this.books = data.books || [];
        this.users = data.users || [];
        this.loans = data.loans || [];
        this.currentUser = data.currentUserId
            ? this.users.find(u => u.id === data.currentUserId) || null
            : null;
    }

    save() {
        localStorage.setItem("library", JSON.stringify({
            books: this.books,
            users: this.users,
            loans: this.loans,
            currentUserId: this.currentUser ? this.currentUser.id : null
        }));
    }

    find({ query = "", genre = "", sortKey = "", sortDir = 1 } = {}) {
        const q = query.trim().toLowerCase();

        let result = this.books.filter(book => {
            const matchesQuery =
                !q ||
                book.title.toLowerCase().includes(q) ||
                book.author.toLowerCase().includes(q);
            const matchesGenre = !genre || book.genre === genre;
            return matchesQuery && matchesGenre;
        });

        if (sortKey) {
            result = [...result].sort((a, b) => {
                const valA = a[sortKey];
                const valB = b[sortKey];
                if (typeof valA === "string") {
                    return valA.localeCompare(valB, "ru") * sortDir;
                }
                return (valA - valB) * sortDir;
            });
        }

        return result;
    }

    login(loginStr, passwordStr) {
        const user = this.users.find(
            u => u.login === loginStr.trim() && u.password === passwordStr
        );
        if (!user) {
            throw new Error("Неверный логин или пароль");
        }
        this.currentUser = user;
        this.save();
        return user;
    }

    logout() {
        this.currentUser = null;
        this.save();
    }

    takeBook(bookId) {
        if (!this.currentUser) {
            throw new Error("Войдите, чтобы взять книгу");
        }
        const book = this.books.find(b => b.id === Number(bookId));
        if (!book) {
            throw new Error("Книга не найдена");
        }
        if (!book.available) {
            throw new Error("Книга уже выдана");
        }

        const maxId = this.loans.length ? Math.max(...this.loans.map(l => l.id)) : 0;
        const today = new Date().toISOString().slice(0, 10);

        const newLoan = {
            id: maxId + 1,
            userId: this.currentUser.id,
            bookId: book.id,
            takenAt: today,
            returnedAt: null,
            rating: null
        };

        this.loans.push(newLoan);
        book.available = false;
        this.save();
        return newLoan;
    }

    getActiveLoans(userId) {
        return this.loans
            .filter(l => l.userId === userId && l.returnedAt === null)
            .map(loan => ({
                ...loan,
                book: this.books.find(b => b.id === loan.bookId)
            }));
    }

    getHistory(userId) {
        return this.loans
            .filter(l => l.userId === userId && l.returnedAt !== null)
            .map(loan => ({
                ...loan,
                book: this.books.find(b => b.id === loan.bookId)
            }));
    }

    returnBook(loanId) {
        const loan = this.loans.find(l => l.id === Number(loanId));
        if (!loan || loan.returnedAt !== null) {
            throw new Error("Активная выдача не найдена");
        }
        loan.returnedAt = new Date().toISOString().slice(0, 10);
        const book = this.books.find(b => b.id === loan.bookId);
        if (book) {
            book.available = true;
        }
        this.save();
        return loan;
    }

    rateLoan(loanId, rating) {
        const loan = this.loans.find(l => l.id === Number(loanId));
        const numRating = Number(rating);
        if (!loan || loan.returnedAt === null) {
            throw new Error("Оценить можно только возвращённую книгу");
        }
        if (!Number.isInteger(numRating) || numRating < 1 || numRating > 5) {
            throw new Error("Оценка должна быть от 1 до 5");
        }
        loan.rating = numRating;

        const bookLoans = this.loans.filter(l => l.bookId === loan.bookId && l.rating !== null);
        const book = this.books.find(b => b.id === loan.bookId);
        if (book && bookLoans.length > 0) {
            const avg = bookLoans.reduce((sum, l) => sum + l.rating, 0) / bookLoans.length;
            book.rating = Number(avg.toFixed(1));
        }
        this.save();
        return loan;
    }

    addBook(data) {
        const allowedGenres = ["Роман", "Фантастика", "Повесть"];
        const title = String(data.title || "").trim();
        const author = String(data.author || "").trim();
        const year = Number(data.year);
        const genre = String(data.genre || "").trim();

        if (title.length < 2) {
            throw new Error("Название должно содержать минимум 2 символа");
        }
        if (!author) {
            throw new Error("Укажите автора книги");
        }
        if (!Number.isInteger(year) || year < 1450 || year > 2026) {
            throw new Error("Год должен быть целым числом от 1450 до 2026");
        }
        if (!allowedGenres.includes(genre)) {
            throw new Error("Выберите корректный жанр из списка");
        }

        const maxId = this.books.length ? Math.max(...this.books.map(b => b.id)) : 0;
        const newBook = {
            id: maxId + 1,
            title,
            author,
            year,
            genre,
            available: Boolean(data.available),
            rating: 0
        };

        this.books.push(newBook);
        this.save();
        return newBook;
    }
}