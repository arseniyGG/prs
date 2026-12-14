$(function () {
    // 3.1
    const $tbody = $("#books tbody");
    $tbody.prepend($tbody.children().last());

    const $sortedRows = $tbody.children("tr").sort((a, b) =>
        $(a).children().eq(0).text().trim().localeCompare($(b).children().eq(0).text().trim(), "ru")
    );
    $tbody.append($sortedRows);

    const $tpl = $('<template><li class="tpl-item"></li></template>');
    const $myList = $("#my-list");

    $.each(["Новая книга 1", "Новая книга 2"], function (_, title) {
        const $clone = $($tpl.prop("content")).clone();
        $clone.find("li").text(title);
        $myList.append($clone);
    });

    // 3.2
    const $toggleLoginBtn = $("#auth a, #toggle-login");
    const $loginForm = $("#login");

    if ($toggleLoginBtn.length && $loginForm.length) {
        $toggleLoginBtn.on("click", function (e) {
            e.preventDefault();
            $loginForm.toggleClass("hidden");
            const isHidden = $loginForm.hasClass("hidden");
            $(this).text(isHidden ? "Войти" : "Закрыть");
        });

        $(document).on("keydown", function (e) {
            if (e.key === "Escape" && !$loginForm.hasClass("hidden")) {
                $loginForm.addClass("hidden");
                $toggleLoginBtn.text("Войти");
            }
        });
    }

    const $h1 = $("h1");
    const fn1 = () => console.log("Обработчик 1");
    const fn2 = () => console.log("Обработчик 2");
    $h1.on("click", fn1);
    $h1.on("click", fn2);
    $h1.off("click", fn1);

    $(document).on("click", function (e) {
        console.log(e.type, e.target.tagName, e.clientX, e.clientY);
    });
});