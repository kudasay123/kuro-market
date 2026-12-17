const tg = window.Telegram.WebApp;
tg.ready();
tg.expand();

let listings = [];
let selectedCategory = "all";
let favorites = JSON.parse(localStorage.getItem("kuro_favorites") || "[]");

async function loadListings() {
    const container = document.getElementById("products");
    if (!container) return;

    container.innerHTML = '<p class="muted">Подключаемся к каталогу...</p>';

    try {
        const data = await apiRequest("/listings", {
            telegramAuth: "none"
        });

        if (!Array.isArray(data)) {
            throw new Error(data?.error || "Сервер вернул неожиданный формат каталога.");
        }

        listings = data;
        renderProducts();
    } catch (error) {
        const message = error?.message || "Неизвестная ошибка";
        container.innerHTML = `
            <div class="catalog-load-error">
                <p class="muted">Не удалось загрузить каталог.</p>
                <p class="muted catalog-load-error-detail">${escapeHTML(message)}</p>
                <button type="button" onclick="loadListings()">Повторить загрузку</button>
            </div>
        `;
    }
}

function goHome() {
    selectedCategory = "all";
    AppRouter.home();
    renderProducts();
    window.scrollTo({ top: 0, behavior: "smooth" });
}

document.addEventListener("DOMContentLoaded", loadListings);
