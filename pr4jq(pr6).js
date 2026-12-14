$(function () {
    // 4.1
    $("body").on("click", () => console.log("BODY"));
    $("table#books").on("click", () => console.log("books"));
    $("#books tbody").on("click", () => console.log("TBODY"));

    const $catalog = $("#catalog");
    $catalog.on("click", () => console.log("catalog"));

    if ($catalog.length) {
        $catalog[0].addEventListener("click", () => console.log("catalog capture"), true);
    }
});