async function showMyOrders() {
    if (!tg.initData) {
        tg.showAlert("Откройте приложение через Telegram.");
        return;
    }

    document.getElementById("app").innerHTML = `
        <div class="page orders-page">
            <header>
                <div class="logo">KURO<span>.</span>MARKET</div>
                <button class="profile" onclick="showProfile()">← Назад</button>
            </header>

            <div class="page-heading">
                <span class="page-eyebrow">ВАША АКТИВНОСТЬ</span>
                <h2>Мои заказы</h2>
                <p class="muted">История ваших сделок</p>
            </div>

            <div id="ordersList" class="orders-list">
                <p class="muted">Загрузка заказов...</p>
            </div>
        </div>
    `;

    try {
        const result = await apiRequest("/orders");
        const container = document.getElementById("ordersList");

        if (!container) return;

        if (!Array.isArray(result) || !result.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <span>◈</span>
                    <h3>Заказов пока нет</h3>
                    <p>Ваши сделки будут отображаться здесь.</p>
                    <button onclick="goHome()">Перейти в каталог</button>
                </div>
            `;
            return;
        }

        const statuses = {
            demo: ["Ожидает принятия", "pending"],
            accepted: ["Принят продавцом", "success"],
            rejected: ["Отклонён", "danger"],
            awaiting_confirmation: ["Ожидает подтверждения", "pending"],
            completed: ["Завершён", "success"]
        };

        container.innerHTML = result.map(order => {
            const [label, type] = statuses[order.status] || ["Неизвестен", "neutral"];
            const date = order.created_at ? new Date(order.created_at) : null;
            const dateLabel = date && !Number.isNaN(date.getTime())
                ? date.toLocaleString("ru-RU", {
                    day: "2-digit",
                    month: "2-digit",
                    year: "numeric",
                    hour: "2-digit",
                    minute: "2-digit"
                })
                : "Дата не указана";

            return `
                <article class="order-card">
                    <div class="order-top">
                        <span class="order-number">ЗАКАЗ №${Number(order.id)}</span>
                        <span class="order-status ${type}">${label}</span>
                    </div>
                    <h3>${escapeHTML(order.item || "Товар")}</h3>
                    <p class="order-date">${escapeHTML(dateLabel)}</p>
                    <p class="order-date">Оплата не производилась через KURO MARKET.</p>
                </article>
            `;
        }).join("");

    } catch (error) {
        const container = document.getElementById("ordersList");
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Не удалось загрузить заказы</h3>
                    <p>${escapeHTML(error.message || "Проверьте соединение и попробуйте позже.")}</p>
                    <button onclick="showMyOrders()">Повторить</button>
                </div>
            `;
        }
    }
}

async function showFavorites() {
    if (!listings.length) {
        await loadListings();
    }

    const saved = listings.filter(item =>
        favorites.includes(Number(item.id))
    );

    document.getElementById("app").innerHTML = `
        <div class="page favorites-page">
            <header>
                <div class="logo">KURO<span>.</span>MARKET</div>
            </header>

            <div class="page-heading">
                <span class="page-eyebrow">ВАША КОЛЛЕКЦИЯ</span>
                <h2>Избранное</h2>
                <p class="muted">Сохранённые вами предложения</p>
            </div>

            <div class="products">
                ${saved.length ? saved.map(item => `
                    <article class="product kuro-product">
                        <div class="product-art">
                            <span>\${item.category === "stars" ? "✦" : item.category === "nft" ? "◇" : item.category === "numbers" ? "▣" : item.category === "usernames" ? "＠" : "♛"}</span>
                            <small>ЛОТ #\${Number(item.id)}</small>
                        </div>
                        <h3>\${escapeHTML(item.title)}</h3>
                        <p>\${escapeHTML(item.description)}</p>
                        <div class="price">\${escapeHTML(item.price)}</div>
                        <div class="product-card-actions">
                            <button class="product-open" onclick="showProduct(\${Number(item.id)})">Подробнее <span>→</span></button>
                            <button class="product-favorite" aria-label="Убрать из избранного"
                                onclick="toggleFavorite(\${Number(item.id)});showFavorites()">♥</button>
                        </div>
                    </article>          </article>
                `).join("") : `
                    <div class="empty-state">
                        <span>♡</span>
                        <h3>Здесь пока пусто</h3>
                        <p>Добавляйте понравившиеся предложения в избранное.</p>
                        <button onclick="goHome()">Открыть каталог</button>
                    </div>
                `}
            </div>
        </div>
    `;
}

async function showSellerOrders() {
    if (!tg.initData) {
        tg.showAlert("Откройте приложение через Telegram.");
        return;
    }

    document.getElementById("app").innerHTML = `
        <div class="page orders-page">
            <header>
                <div class="logo">KURO<span>.</span>MARKET</div>
                <button class="profile" onclick="showProfile()">← Назад</button>
            </header>
            <div class="page-heading">
                <span class="page-eyebrow">SELLER WORKSPACE</span>
                <h2>Мои продажи</h2>
                <p class="muted">Заказы, оформленные на ваши объявления</p>
            </div>
            <div id="sellerOrdersList" class="orders-list">
                <p class="muted">Загрузка продаж...</p>
            </div>
        </div>
    `;

    try {
        const result = await apiRequest("/seller-orders");
        const container = document.getElementById("sellerOrdersList");
        if (!container) return;

        if (!Array.isArray(result) || !result.length) {
            container.innerHTML = `
                <div class="empty-state">
                    <span>◈</span>
                    <h3>Продаж пока нет</h3>
                    <p>Новые заказы на ваши объявления появятся здесь.</p>
                    <button onclick="showMyListings()">Мои объявления</button>
                </div>
            `;
            return;
        }

        const statuses = {
            demo: ["Ожидает принятия", "pending"],
            accepted: ["Принят вами", "success"],
            rejected: ["Отклонён", "danger"],
            awaiting_confirmation: ["Ждёт подтверждения покупателя", "pending"],
            completed: ["Завершён", "success"]
        };

        container.innerHTML = result.map(order => {
            const [label, type] = statuses[order.status] || ["Неизвестен", "neutral"];
            const date = order.created_at ? new Date(order.created_at) : null;
            const dateLabel = date && !Number.isNaN(date.getTime())
                ? date.toLocaleString("ru-RU", {
                    day: "2-digit", month: "2-digit", year: "numeric",
                    hour: "2-digit", minute: "2-digit"
                })
                : "Дата не указана";

            return `
                <article class="order-card">
                    <div class="order-top">
                        <span class="order-number">ЗАКАЗ №${Number(order.id)}</span>
                        <span class="order-status ${type}">${label}</span>
                    </div>
                    <h3>${escapeHTML(order.item || "Товар")}</h3>
                    <p class="order-date">${escapeHTML(dateLabel)}</p>
                    <p class="order-date">Покупатель ID: ${Number(order.buyer_id) || "—"}</p>
                    <p class="order-date">Оплата через KURO MARKET не проводилась.</p>
                </article>
            `;
        }).join("");
    } catch (error) {
        const container = document.getElementById("sellerOrdersList");
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Не удалось загрузить продажи</h3>
                    <p>${escapeHTML(error.message || "Проверьте соединение и попробуйте снова.")}</p>
                    <button onclick="showSellerOrders()">Повторить</button>
                </div>
            `;
        }
    }
}

