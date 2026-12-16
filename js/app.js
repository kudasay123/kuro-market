const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();


let listings = [];
let selectedCategory = "all";
let favorites = JSON.parse(localStorage.getItem("kuro_favorites") || "[]");

async function loadListings() {
    const container = document.getElementById("products");

    try {
        listings = await apiRequest("/listings", {
            telegramAuth: "none"
        });
        renderProducts();
    } catch (error) {
        container.innerHTML = '<p class="muted">Не удалось загрузить каталог. Попробуйте позже.</p>';
    }
}

function goHome() {
    selectedCategory = "all";
    AppRouter.home();
    renderProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
}


document.addEventListener("DOMContentLoaded", loadListings);
