function setCategory(category, element) {
    selectedCategory = category;

    document.querySelectorAll(".category").forEach(x => {
        x.classList.remove("active");
    });

    if (element) element.classList.add("active");

    renderProducts();
}

function toggleFavorite(id) {
    id = Number(id);

    if (favorites.includes(id)) {
        favorites = favorites.filter(x => x !== id);
    } else {
        favorites.push(id);
    }

    localStorage.setItem("kuro_favorites", JSON.stringify(favorites));
    renderProducts();
}

function getListingDetailsHTML(item) {
    const d = item.details || {};
    let rows = [];

    if (item.category === "stars") {
        if (d.stars_amount) rows.push(["Stars в лоте", d.stars_amount]);
        rows.push(["Доступно лотов", item.quantity ?? 1]);
    } else if (item.category === "nft") {
        if (d.collection) rows.push(["Коллекция", d.collection]);
        if (d.item) rows.push(["NFT", d.item]);
    } else if (item.category === "usernames") {
        if (d.username) rows.push(["Юзернейм", d.username]);
    } else if (item.category === "numbers") {
        if (d.number) rows.push(["Номер", d.number]);
    }

    if (!rows.length) return "";

    return `<div style="display:grid;gap:7px;margin:12px 0">
        ${rows.map(([label, value]) => `
            <div style="display:flex;justify-content:space-between;gap:12px;background:#101010;padding:10px;border-radius:8px">
                <span style="color:#888;font-size:12px">${escapeHTML(label)}</span>
                <strong style="color:#eee;font-size:13px;text-align:right;overflow-wrap:anywhere">${escapeHTML(value)}</strong>
            </div>
        `).join("")}
    </div>`;
}

function renderProducts() {
    const query = document.getElementById("search").value.toLowerCase();

    const filtered = listings.filter(item => {
        const categoryMatch = selectedCategory === "all" || item.category === selectedCategory;
        const searchMatch = (item.title + " " + item.description).toLowerCase().includes(query);

        const priceValue = Number(
            String(item.price || "").replace(",", ".").match(/[0-9]+(?:\.[0-9]+)?/)?.[0] || 0
        );

        const min = Number(document.getElementById("minPrice")?.value || 0);
        const maxInput = document.getElementById("maxPrice")?.value;
        const priceMatch = priceValue >= min && (!maxInput || priceValue <= Number(maxInput));

        return categoryMatch && searchMatch && priceMatch;
    });

    const sort = document.getElementById("sortProducts")?.value || "newest";

    const getPrice = item => {
        const value = String(item.price || "").replace(",", ".").match(/[0-9]+(?:\.[0-9]+)?/);
        return value ? Number(value[0]) : 0;
    };

    filtered.sort((a, b) => {
        if (sort === "cheap") return getPrice(a) - getPrice(b);
        if (sort === "expensive") return getPrice(b) - getPrice(a);
        if (sort === "rating") {
            return (Number(b.seller_rating ?? -1) - Number(a.seller_rating ?? -1))
                || Number(b.id) - Number(a.id);
        }
        return Number(b.id) - Number(a.id);
    });

    const container = document.getElementById("products");

    if (!filtered.length) {
        container.innerHTML = '<p class="muted">В этой категории пока нет объявлений.</p>';
        return;
    }

    container.innerHTML = filtered.map(item => `
        <article class="product kuro-product">
            <div class="product-art product-art-${escapeHTML(item.category || "default")}">
                <span>${item.category === "stars" ? "✦" : item.category === "nft" ? "◇" : item.category === "numbers" ? "▣" : item.category === "usernames" ? "＠" : "♛"}</span>
                <small>ЛОТ #${Number(item.id)}</small>
            </div>
            <h3>${escapeHTML(item.title)}</h3>

            <div style="color:#f0bd55;font-size:13px;margin:6px 0">
                ${item.seller_rating !== null && item.seller_rating !== undefined
                    ? `⭐ ${Number(item.seller_rating).toFixed(2)} · ${item.seller_review_count} отзывов`
                    : "☆ Пока без отзывов"}
            </div>

            <div style="font-size:12px;margin:5px 0;color:#d5b56a">
                ${Number(item.seller_rating) >= 4.5 ? "🏅 Высокий рейтинг" : ""}
                ${Number(item.seller_completed_deals) >= 5 ? " ✓ Опытный продавец" : ""}
            </div>

            ${item.category !== "stars" ? `<p>${escapeHTML(item.description)}</p>` : ""}
            ${getListingDetailsHTML(item)}

            <div class="price">${escapeHTML(item.price)}</div>

            <div class="product-card-actions">
                <button class="product-favorite" onclick="toggleFavorite(${item.id})">${favorites.includes(Number(item.id)) ? "♥" : "♡"}</button>
                <button class="product-open" onclick="showProduct(${item.id})">Подробнее <span>→</span></button>
            </div>
        </article>
    `).join("");
}

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }[c]));
}
