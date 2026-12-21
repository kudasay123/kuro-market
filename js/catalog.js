let catalogFeed = "all";
function getRecentListingIds() {
    try {
        const value = JSON.parse(localStorage.getItem("kuro_recently_viewed") || "[]");
        return Array.isArray(value)
            ? value.map(Number).filter(id => Number.isSafeInteger(id) && id > 0).slice(0, 30)
            : [];
    } catch (_) {
        return [];
    }
}
function addViewedListing(id) {
    const numericId = Number(id);
    if (!Number.isSafeInteger(numericId) || numericId < 1) return;
    const next = [numericId, ...getRecentListingIds().filter(value => value !== numericId)].slice(0, 30);
    try { localStorage.setItem("kuro_recently_viewed", JSON.stringify(next)); } catch (_) {}
}
function setCatalogFeed(feed){catalogFeed=["all","favorites","recent"].includes(feed)?feed:"all";document.querySelectorAll(".kuro-discover-tools [data-feed]").forEach(el=>el.classList.toggle("is-active",el.dataset.feed===catalogFeed));const title=document.getElementById("catalogFeedTitle");if(title)title.textContent=catalogFeed==="favorites"?"Избранные объявления":catalogFeed==="recent"?"Недавно просмотренные":"Свежие объявления";renderProducts()}
function clearCatalogFilters(){const s=document.getElementById("search"),a=document.getElementById("minPrice"),b=document.getElementById("maxPrice"),o=document.getElementById("sortProducts");if(s)s.value="";if(a)a.value="";if(b)b.value="";if(o)o.value="newest";selectedCategory="all";document.querySelectorAll(".category").forEach(el=>el.classList.toggle("active",el.dataset.category==="all"));setCatalogFeed("all")}
function updateCategoryCounts(){const counts={all:listings.length,stars:0,nft:0,usernames:0,numbers:0};listings.forEach(item=>{if(Object.prototype.hasOwnProperty.call(counts,item.category))counts[item.category]++});document.querySelectorAll(".category[data-category]").forEach(el=>{let badge=el.querySelector(".category-count");if(!badge){badge=document.createElement("span");badge.className="category-count";el.appendChild(badge)}badge.textContent=String(counts[el.dataset.category]??0)});const total=document.getElementById("catalogTotal");if(total)total.textContent=listings.length+" товаров"}

function generateListingArtwork(item, large=false) {
    const category = item.category || "default";
    const themes = {
        stars: { accent:"#f4c45e", soft:"#7b4b16", icon:"✦", label:"TELEGRAM STARS", detail:(item.details?.stars_amount || "STARS") + " PCS" },
        nft: { accent:"#b58cff", soft:"#492a7a", icon:"◇", label:"DIGITAL COLLECTIBLE", detail:item.details?.collection || "NFT COLLECTION" },
        usernames: { accent:"#ff7896", soft:"#762b45", icon:"＠", label:"TELEGRAM USERNAME", detail:item.details?.username || "UNIQUE NAME" },
        numbers: { accent:"#72d8ce", soft:"#205b59", icon:"▣", label:"DIGITAL NUMBER", detail:item.details?.number || "NUMBER" }
    };
    const category = Object.prototype.hasOwnProperty.call(themes, item.category) ? item.category : "default";
    const theme = themes[category] || { accent:"#d88aa0", soft:"#592b3b", icon:"♛", label:"KURO MARKET", detail:"PREMIUM LOT" };
    const safeId = Number.isSafeInteger(Number(item.id)) && Number(item.id) > 0 ? Number(item.id) : "new";
    const title = escapeHTML(item.title || "KURO MARKET");
    const detail = escapeHTML(String(theme.detail).slice(0, 38));
    const lot = Number(item.id) > 0 ? "LOT #" + Number(item.id) : "NEW LISTING";
    return `
      <svg class="kuro-generated-art" viewBox="0 0 640 280" role="img" aria-label="${title}" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="kuro-bg-${category}-${safeId}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stop-color="#24121f"/>
            <stop offset="1" stop-color="#09090d"/>
          </linearGradient>
          <radialGradient id="kuro-glow-${category}-${safeId}">
            <stop offset="0" stop-color="${theme.accent}" stop-opacity=".34"/>
            <stop offset="1" stop-color="${theme.accent}" stop-opacity="0"/>
          </radialGradient>
        </defs>
        <rect width="640" height="280" rx="20" fill="url(#kuro-bg-${category}-${safeId})"/>
        <circle cx="500" cy="125" r="190" fill="url(#kuro-glow-${category}-${safeId})"/>
        <path d="M0 225 L640 40" stroke="${theme.accent}" stroke-opacity=".13" stroke-width="2"/>
        <path d="M0 255 L640 70" stroke="${theme.accent}" stroke-opacity=".08" stroke-width="1"/>
        <circle cx="510" cy="140" r="91" fill="${theme.soft}" fill-opacity=".34" stroke="${theme.accent}" stroke-opacity=".55" stroke-width="2"/>
        <circle cx="510" cy="140" r="72" fill="none" stroke="${theme.accent}" stroke-opacity=".24" stroke-dasharray="3 9"/>
        <text x="510" y="166" text-anchor="middle" font-size="88" font-family="Arial,sans-serif" fill="${theme.accent}">${theme.icon}</text>
        <text x="38" y="53" font-size="15" letter-spacing="4" font-family="Arial,sans-serif" fill="${theme.accent}">KURO MARKET</text>
        <text x="38" y="105" font-size="13" letter-spacing="3" font-family="Arial,sans-serif" fill="#a99ba8">${theme.label}</text>
        <text x="38" y="157" font-size="29" font-weight="700" font-family="Arial,sans-serif" fill="#ffffff">${detail}</text>
        <text x="38" y="225" font-size="13" letter-spacing="3" font-family="Arial,sans-serif" fill="#b7a9b4">${lot}</text>
        <path d="M38 242 H190" stroke="${theme.accent}" stroke-width="3" stroke-linecap="round"/>
        <text x="602" y="254" text-anchor="end" font-size="12" letter-spacing="3" font-family="Arial,sans-serif" fill="#b7a9b4">DIGITAL GOODS</text>
      </svg>`;
}

function getListingArtworkHTML(item, large=false) {
    return `<div class="product-art product-art-${escapeHTML(item.category || "default")}${large ? " product-art-large" : ""}">${generateListingArtwork(item, large)}</div>`;
}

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

    try { localStorage.setItem("kuro_favorites", JSON.stringify(favorites)); } catch (_) {}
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
    const query = (document.getElementById("search")?.value || "").toLowerCase();
    const recentIds = getRecentListingIds();

    const filtered = listings.filter(item => {
        const categoryMatch = selectedCategory === "all" || item.category === selectedCategory;
        const searchMatch = (item.title + " " + item.description).toLowerCase().includes(query);

        const priceValue = Number(
            String(item.price || "").replace(",", ".").match(/[0-9]+(?:\.[0-9]+)?/)?.[0] || 0
        );

        const min = Number(document.getElementById("minPrice")?.value || 0);
        const maxInput = document.getElementById("maxPrice")?.value;
        const priceMatch = priceValue >= min && (!maxInput || priceValue <= Number(maxInput));

        const feedMatch = catalogFeed === "favorites" ? favorites.includes(Number(item.id)) : catalogFeed === "recent" ? recentIds.includes(Number(item.id)) : true;
        return categoryMatch && searchMatch && priceMatch && feedMatch;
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
    if (!container) return;
    updateCategoryCounts();
    if (!filtered.length) {
        const emptyText = catalogFeed === "favorites" ? "В избранном пока пусто." : catalogFeed === "recent" ? "Вы ещё не открывали объявления." : "По этим фильтрам ничего не найдено.";
        container.innerHTML = '<div class="kuro-discover-empty"><span>◇</span><b>' + emptyText + '</b><small>Попробуйте изменить поиск или сбросить фильтры.</small><button type="button" onclick="clearCatalogFilters()">Сбросить фильтры</button></div>';
        return;
    }

    container.innerHTML = filtered.map(item => `
        <article class="product kuro-product">
            ${getListingArtworkHTML(item)}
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
    updateCategoryCounts();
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
