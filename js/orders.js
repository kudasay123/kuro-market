async function showMyOrders() {
    if (!tg.initData) {
        tg.showAlert("Откройте приложение через Telegram.");
        return;
    }

    document.getElementById("app").innerHTML = `
        <div class="page orders-page">
            <header>
                <div class="logo">KURO<span>.</span>MARKET</div>
                <button class="profile" onclick="goHome()">← Назад</button>
            </header>
            <div class="page-heading">
                <span class="page-eyebrow">ВАША АКТИВНОСТЬ</span>
                <h2>Мои заказы</h2>
                <p class="muted">История заказов и подтверждение завершённых сделок</p>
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
                    <span>◈</span><h3>Заказов пока нет</h3>
                    <p>Ваши сделки будут отображаться здесь.</p>
                    <button onclick="goHome()">Перейти в каталог</button>
                </div>`;
            return;
        }

        const statuses = {
            pending_payment: ["Ожидает оплаты Stars", "pending"],
            checkout_pending: ["Открыто окно оплаты", "pending"],
            paid: ["Оплачен · ожидает продавца", "success"],
            refund_pending: ["Возврат Stars обрабатывается", "pending"],
            refunded: ["Stars возвращены", "neutral"],
            refund_failed: ["Нужна помощь с возвратом", "danger"],
            payment_failed: ["Не удалось создать счёт", "danger"],
            demo: ["Старый заказ без оплаты", "neutral"],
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
                    day: "2-digit", month: "2-digit", year: "numeric",
                    hour: "2-digit", minute: "2-digit"
                })
                : "Дата не указана";

            let action = "";
            if (order.status === "pending_payment" && order.payments_enabled) {
                action = `<button class="product-open" onclick="payForOrder(${Number(order.id)})">Оплатить ${Number(order.amount_stars) || ""} ⭐</button>`;
            } else if (order.status === "checkout_pending") {
                action = `<button class="product-open" onclick="cancelCheckoutAttempt(${Number(order.id)})">Отменить попытку оплаты</button>`;
            } else if (order.status === "pending_payment") {
                action = '<p class="order-date">Оплата временно отключена администратором.</p>';
            } else if (order.status === "awaiting_confirmation") {
                action = `<button class="product-open" onclick="confirmBuyerOrder(${Number(order.id)})">Подтвердить завершение</button>`;
            } else if (order.status === "completed" && !order.has_review) {
                action = `
                    <div class="order-review-form">
                        <label for="reviewRating${Number(order.id)}">Оценка продавца</label>
                        <select id="reviewRating${Number(order.id)}">
                            <option value="5">★★★★★ — Отлично</option>
                            <option value="4">★★★★ — Хорошо</option>
                            <option value="3">★★★ — Нормально</option>
                            <option value="2">★★ — Плохо</option>
                            <option value="1">★ — Очень плохо</option>
                        </select>
                        <textarea id="reviewComment${Number(order.id)}" maxlength="500" placeholder="Комментарий (необязательно)"></textarea>
                        <button class="product-open" onclick="submitOrderReview(${Number(order.id)})">Оставить отзыв</button>
                    </div>`;
            } else if (order.status === "completed" && order.has_review) {
                action = '<p class="order-date">✓ Вы уже оставили отзыв.</p>';
            }

            return `
                <article class="order-card">
                    <div class="order-top">
                        <span class="order-number">ЗАКАЗ №${Number(order.id)}</span>
                        <span class="order-status ${type}">${label}</span>
                    </div>
                    <h3>${escapeHTML(order.item || "Товар")}</h3>
                    <p class="order-date">${escapeHTML(dateLabel)}</p>
                    <p class="order-date">${order.status === "pending_payment" ? "Ожидается оплата в Telegram Stars." :
                        ["paid", "accepted", "awaiting_confirmation", "completed"].includes(order.status) ? "Оплата Telegram Stars подтверждена сервером." :
                        order.status === "refunded" ? "Возврат Stars подтверждён." : ""}</p>
                    ${action}
                </article>`;
        }).join("");
    } catch (error) {
        const container = document.getElementById("ordersList");
        if (container) {
            container.innerHTML = `
                <div class="empty-state">
                    <h3>Не удалось загрузить заказы</h3>
                    <p>${escapeHTML(error.message || "Проверьте соединение и попробуйте позже.")}</p>
                    <button onclick="showMyOrders()">Повторить</button>
                </div>`;
        }
    }
}

async function cancelCheckoutAttempt(orderId) {
    const id = Number(orderId);
    if (!Number.isInteger(id) || id < 1) return;
    try {
        await apiRequest(`/orders/${id}/cancel-checkout`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({})
        });
        tg.showAlert("Попытка оплаты отменена. Теперь можно создать новый счёт.");
        await showMyOrders();
    } catch (error) {
        tg.showAlert(error.message || "Не удалось отменить попытку оплаты.");
    }
}

async function confirmBuyerOrder(orderId) {
    if (!Number.isInteger(Number(orderId)) || Number(orderId) < 1) return;
    try {
        await apiRequest(`/orders/${Number(orderId)}/confirm`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({})
        });
        tg.showAlert("Сделка подтверждена. Теперь можно оценить продавца.");
        await showMyOrders();
    } catch (error) {
        tg.showAlert(error.message || "Не удалось подтвердить заказ.");
    }
}

async function submitOrderReview(orderId) {
    const rating = Number(document.getElementById(`reviewRating${Number(orderId)}`)?.value);
    const comment = document.getElementById(`reviewComment${Number(orderId)}`)?.value || "";
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
        tg.showAlert("Выберите оценку от 1 до 5.");
        return;
    }
    try {
        await apiRequest(`/orders/${Number(orderId)}/review`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ rating, comment })
        });
        tg.showAlert("Спасибо! Отзыв опубликован.");
        await showMyOrders();
    } catch (error) {
        tg.showAlert(error.message || "Не удалось отправить отзыв.");
    }
}

async function showFavorites() {
    if (!listings.length) {
        await loadListings();
    }

    const saved = listings.filter(item =>
        favorites.includes(Number(item.id))
    );

    const categoryIcons = {
        stars: "✦",
        nft: "◇",
        numbers: "▣",
        usernames: "＠"
    };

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
                ${saved.length ? saved.map(item => {
                    const itemId = Number(item.id);
                    const icon = categoryIcons[item.category] || "♛";
                    const title = escapeHTML(item.title || "Товар без названия");
                    const description = escapeHTML(item.description || "Описание не указано");
                    const price = escapeHTML(item.price ?? "Цена не указана");

                    return `
                        <article class="product kuro-product favorites-product">
                            <div class="product-art" aria-hidden="true">
                                <span>${icon}</span>
                                <small>ЛОТ #${itemId}</small>
                            </div>
                            <div class="favorites-product-content">
                                <h3>${title}</h3>
                                <p>${description}</p>
                                <div class="price">${price}</div>
                            </div>
                            <div class="product-card-actions">
                                <button class="product-open" onclick="showProduct(${itemId})">Подробнее <span>→</span></button>
                                <button class="product-favorite is-favorite" aria-label="Убрать из избранного"
                                    onclick="toggleFavorite(${itemId});showFavorites()">♥</button>
                            </div>
                        </article>
                    `;
                }).join("") : `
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
                <button class="profile" onclick="goHome()">← Назад</button>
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
            pending_payment: ["Ожидает оплаты Stars", "pending"],
            checkout_pending: ["Открыто окно оплаты", "pending"],
            paid: ["Оплачен · ожидает обработки", "success"],
            refund_pending: ["Возврат Stars обрабатывается", "pending"],
            refunded: ["Stars возвращены", "neutral"],
            refund_failed: ["Нужна помощь с возвратом", "danger"],
            payment_failed: ["Ожидает повторной оплаты", "pending"],
            demo: ["Старый заказ без оплаты", "neutral"],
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
                    <p class="order-date">${["paid", "accepted", "awaiting_confirmation", "completed"].includes(order.status) ? "Оплата Telegram Stars подтверждена сервером." : order.status === "refunded" ? "Stars возвращены покупателю." : ["pending_payment", "checkout_pending"].includes(order.status) ? "Ожидается оплата покупателя." : ""}</p>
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

