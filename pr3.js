{
    // 3.1
    const tbody = document.querySelector("#books tbody");
    tbody.prepend(tbody.lastElementChild);

    const sortedRows = [...tbody.rows].sort((a, b) =>
        a.cells[0].textContent.trim().localeCompare(b.cells[0].textContent.trim(), "ru")
    );
    tbody.append(...sortedRows);

    const tpl = document.createElement("template");
    tpl.innerHTML = `<li class="tpl-item"></li>`;
    const myList = document.getElementById("my-list");

    ["Новая книга 1", "Новая книга 2"].forEach(title => {
        const clone = tpl.content.cloneNode(true);
        clone.querySelector("li").textContent = title;
        myList.append(clone);
    });

    // 3.2
    const toggleLoginBtn = document.querySelector('#auth a, #toggle-login');
    const loginForm = document.getElementById("login");

    if (toggleLoginBtn && loginForm) {
        toggleLoginBtn.addEventListener("click", (e) => {
            e.preventDefault();
            const isHidden = loginForm.classList.toggle("hidden");
            toggleLoginBtn.textContent = isHidden ? "Войти" : "Закрыть";
        });

        document.addEventListener("keydown", (e) => {
            if (e.key === "Escape" && !loginForm.classList.contains("hidden")) {
                loginForm.classList.add("hidden");
                toggleLoginBtn.textContent = "Войти";
            }
        });
    }

    const h1 = document.querySelector("h1");
    const fn1 = () => console.log("Обработчик 1");
    const fn2 = () => console.log("Обработчик 2");
    h1.addEventListener("click", fn1);
    h1.addEventListener("click", fn2);
    h1.removeEventListener("click", fn1);

    document.addEventListener("click", (e) => {
        console.log(e.type, e.target.tagName, e.clientX, e.clientY);
    });
}