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

        if (!result.length) {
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

            return `
                <article class="order-card">
                    <div class="order-top">
                        <span class="order-number">ЗАКАЗ №${Number(order.id)}</span>
                        <span class="order-status ${type}">${label}</span>
                    </div>
                    <h3>${escapeHTML(order.item)}</h3>
                    <p class="order-date">${escapeHTML(order.created_at)}</p>
                </article>
            `;
        }).join("");

    } catch (error) {
        const container = document.getElementById("ordersList");
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Не удалось загрузить заказы</h3>
                    <p>Проверьте соединение и попробуйте позже.</p>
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
                    <article class="product">
                        <small class="muted">ЛОТ #${Number(item.id)}</small>
                        <h3>${escapeHTML(item.title)}</h3>
                        <p>${escapeHTML(item.description)}</p>
                        <div class="price">${escapeHTML(item.price)}</div>
                        <button onclick="showProduct(${Number(item.id)})">
                            Подробнее
                        </button>
                        <button class="favorite-remove"
                            onclick="toggleFavorite(${Number(item.id)});showFavorites()">
                            Убрать из избранного
                        </button>
                    </article>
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
