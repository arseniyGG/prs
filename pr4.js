{
    // 4.1
    document.body.addEventListener("click", () => console.log("BODY"));
    document.querySelector("table#books").addEventListener("click", () => console.log("books"));
    document.querySelector("#books tbody").addEventListener("click", () => console.log("TBODY"));

    const catalog = document.getElementById("catalog");
    catalog.addEventListener("click", () => console.log("catalog"));
    catalog.addEventListener("click", () => console.log("catalog capture"), true);
}
