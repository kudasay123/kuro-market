async function showSellerDashboard() {
    if (!tg.initData) {
        tg.showAlert("Откройте приложение через Telegram.");
        return;
    }

    document.getElementById("app").innerHTML = `
        <main class="page kuro-seller-dashboard">
            <header class="kuro-dashboard-header">
                <div>
                    <small>KURO MARKET / SELLER SPACE</small>
                    <h1>Кабинет продавца</h1>
                    <p>Управляйте объявлениями и следите за заказами.</p>
                </div>
                <button class="kuro-dashboard-back" onclick="goHome()">← Назад</button>
            </header>
            <div id="sellerDashboardContent">
                <div class="kuro-dashboard-loading">Загружаем вашу панель...</div>
            </div>
        </main>
    `;

    await refreshSellerDashboard();
}

async function refreshSellerDashboard() {
    const root = document.getElementById("sellerDashboardContent");
    if (!root) return;

    root.innerHTML = '<div class="kuro-dashboard-loading">Обновляем данные...</div>';

    const [listingsResult, ordersResult] = await Promise.allSettled([
        apiRequest("/my-listings"),
        apiRequest("/seller-orders")
    ]);

    const listingsOk = listingsResult.status === "fulfilled" && Array.isArray(listingsResult.value);
    const ordersOk = ordersResult.status === "fulfilled" && Array.isArray(ordersResult.value);

    if (!listingsOk && !ordersOk) {
        const error = listingsResult.reason?.message || ordersResult.reason?.message || "Не удалось загрузить данные.";
        root.innerHTML = `
            <div class="kuro-dashboard-error">
                <h3>Не удалось открыть кабинет</h3>
                <p>${escapeHTML(error)}</p>
                <button onclick="refreshSellerDashboard()">Повторить загрузку</button>
            </div>`;
        return;
    }

    const listings = listingsOk ? listingsResult.value : [];
    const orders = ordersOk ? ordersResult.value : [];
    const count = status => listings.filter(item => item.status === status).length;
    const orderCount = status => orders.filter(order => order.status === status).length;
    const active = count("active");
    const hidden = count("hidden");
    const pending = orderCount("paid") + orderCount("accepted") + orderCount("awaiting_confirmation");
    const completed = orderCount("completed");

    const statusLabels = {
        active: "Активно",
        hidden: "Скрыто",
        pending: "На проверке",
        rejected: "Отклонено",
        paid: "Оплачен",
        accepted: "Принят",
        awaiting_confirmation: "Ждёт подтверждения",
        completed: "Завершён",
        refunded: "Возврат"
    };

    const recentOrders = orders.slice(0, 5);
    const listingCards = listings.slice(0, 8).map(item => {
        const status = statusLabels[item.status] || item.status || "Неизвестно";
        const canToggle = ["active", "hidden"].includes(item.status);
        return `
            <article class="kuro-dashboard-listing">
                <div class="kuro-dashboard-listing-top">
                    <span>ЛОТ #${Number(item.id)}</span>
                    <b class="kuro-dashboard-pill ${item.status === "active" ? "is-active" : ""}">${escapeHTML(status)}</b>
                </div>
                <h3>${escapeHTML(item.title || "Без названия")}</h3>
                <p>${escapeHTML(item.category || "Цифровой товар")} · ${escapeHTML(item.price || "Цена не указана")}</p>
                <div class="kuro-dashboard-actions">
                    <button onclick="editMyListing(${Number(item.id)})">Изменить</button>
                    ${canToggle ? `<button onclick="toggleListingVisibility(${Number(item.id)}, '${item.status === "active" ? "hidden" : "active"}')">${item.status === "active" ? "Скрыть" : "Опубликовать"}</button>` : ""}
                </div>
            </article>`;
    }).join("");

    const orderCards = recentOrders.map(order => {
        const label = statusLabels[order.status] || order.status || "Неизвестно";
        const date = order.created_at ? new Date(order.created_at) : null;
        const dateText = date && !Number.isNaN(date.getTime())
            ? date.toLocaleDateString("ru-RU", {day:"2-digit", month:"short", year:"numeric"})
            : "Дата не указана";
        return `
            <article class="kuro-dashboard-order">
                <div><b>Заказ #${Number(order.id)}</b><small>${escapeHTML(dateText)}</small></div>
                <span>${escapeHTML(label)}</span>
                <p>${escapeHTML(order.item || "Цифровой товар")}</p>
            </article>`;
    }).join("");

    root.innerHTML = `
        <div class="kuro-dashboard-toolbar">
            <span>Данные аккаунта</span>
            <button onclick="refreshSellerDashboard()">↻ Обновить</button>
        </div>
        ${!listingsOk || !ordersOk ? '<p class="kuro-dashboard-warning">Часть данных временно недоступна. Остальная информация показана ниже.</p>' : ""}
        <section class="kuro-dashboard-stats">
            <article><small>Всего объявлений</small><strong>${listings.length}</strong><span>в вашем каталоге</span></article>
            <article><small>Активные</small><strong>${active}</strong><span>видны покупателям</span></article>
            <article><small>Скрытые</small><strong>${hidden}</strong><span>не отображаются</span></article>
            <article><small>Заказы в работе</small><strong>${pending}</strong><span>оплаченные / ожидают действий</span></article>
            <article><small>Завершённые</small><strong>${completed}</strong><span>по истории заказов</span></article>
            <article><small>Все заказы</small><strong>${orders.length}</strong><span>последние 50</span></article>
        </section>
        <div class="kuro-dashboard-shortcuts">
            <button onclick="showCreateListing()"><b>＋</b><span>Новое объявление</span></button>
            <button onclick="showMyListings()"><b>▣</b><span>Все объявления</span></button>
            <button onclick="showSellerOrders()"><b>↗</b><span>Все продажи</span></button>
        </div>
        <section class="kuro-dashboard-section">
            <div class="kuro-dashboard-section-head"><div><small>INVENTORY</small><h2>Последние объявления</h2></div><button onclick="showMyListings()">Все →</button></div>
            ${listingCards || '<div class="kuro-dashboard-empty">Пока нет объявлений. Создайте первое предложение.</div>'}
        </section>
        <section class="kuro-dashboard-section">
            <div class="kuro-dashboard-section-head"><div><small>ORDERS</small><h2>Последние заказы</h2></div><button onclick="showSellerOrders()">Все →</button></div>
            ${orderCards || '<div class="kuro-dashboard-empty">Пока нет заказов от покупателей.</div>'}
        </section>
        <p class="kuro-dashboard-note">Статистика показывает статусы объявлений и заказов. Это не баланс и не подтверждение выплат.</p>
    `;
}
