function showProduct(id) {
    const item = listings.find(x => Number(x.id) === Number(id));

    if (!item) {
        tg.showAlert("Товар не найден.");
        return;
    }

    document.getElementById("app").innerHTML = `
        <header class="page-header">
            <div class="logo">KURO<span>.</span>MARKET</div>
            <button class="profile" onclick="goHome()">← Назад</button>
        </header>

        <main class="page product-page">
            <div class="product-topline">
                <span class="product-lot">ЛОТ #${Number(item.id)}</span>
                <span class="status">● Активное объявление</span>
            </div>

            <section class="product-view">
                ${getListingArtworkHTML(item, true)}
                <div class="product-category">
                    ${escapeHTML(getSellCategoryLabel(item.category))}
                </div>

                <h1 class="product-view-title">${escapeHTML(item.title)}</h1>

                <div class="product-description">
                    <span class="section-caption">ОПИСАНИЕ ТОВАРА</span>
                    ${item.category !== "stars"
                        ? `<p>${escapeHTML(item.description || "Описание отсутствует.")}</p>`
                        : `<p>Цифровой товар Telegram Stars.</p>`
                    }
                </div>

                <div class="product-extra">
                    ${getListingDetailsHTML(item)}
                </div>

                <div class="product-price-panel">
                    <span class="section-caption">СТОИМОСТЬ</span>
                    <div class="product-view-price">${escapeHTML(item.price)}</div>
                    ${item.details?.pricing ? `
                        <p style="color:#aaa;font-size:13px;margin-top:8px">
                            Справочно: ${item.details.pricing.uah==null?"—":escapeHTML(String(item.details.pricing.uah)+" ₴")}
                            · ${item.details.pricing.ton==null?"—":escapeHTML(String(item.details.pricing.ton)+" TON")}
                        </p>
                        <small style="color:#888">UAH и TON указаны для сравнения и не являются способами оплаты.</small>
                    ` : ""}
                </div>

                <button id="productOrderButton" class="product-order-button" onclick="createOrder(${Number(item.id)})">
                    Оформить заказ <span>→</span>
                </button>
                <div id="orderFeedback" aria-live="polite"></div>

                <p class="product-safe-note">Создание заказа не означает оплату. Условия сделки согласуются с продавцом.</p>
            </section>

            <p class="product-footer">KURO MARKET <span>•</span> PREMIUM MARKETPLACE</p>
        </main>
    `;
}

async function createOrder(id) {
    if (!tg.initData) {
        tg.showAlert("Откройте приложение через Telegram.");
        return;
    }

    const button = document.getElementById("productOrderButton");
    const feedback = document.getElementById("orderFeedback");

    if (button?.disabled) return;

    if (button) {
        button.disabled = true;
        button.dataset.originalText = button.textContent;
        button.textContent = "Создаём заказ...";
    }

    try {
        const result = await apiRequest("/orders", {
            method: "POST",
            telegramAuth: "body",
            body: JSON.stringify({
                listing_id: Number(id)
            })
        });

        if (button) {
            button.textContent = "Заказ №" + result.order_id + " создан";
        }

        if (feedback) {
            feedback.innerHTML = `
                <div class="order-created-notice" role="status" style="margin-top:14px;padding:14px;border:1px solid rgba(120,190,150,.35);border-radius:12px">
                    <strong>✓ Заказ №${Number(result.order_id)} создан</strong>
                    <p style="margin:7px 0">${result.seller_notified
                        ? "Продавец получил уведомление. Ожидайте ответа."
                        : "Заказ сохранён, но уведомление продавцу не доставлено. Попробуйте позже связаться с ним через доступные контакты."
                    }</p>
                    <p style="font-size:12px;opacity:.75;margin:0">Оплата не производилась.</p>
                    <button type="button" onclick="showMyOrders()" style="margin-top:12px">Перейти к моим заказам →</button>
                </div>
            `;
        }
    } catch (error) {
        if (button) {
            button.disabled = false;
            button.textContent = button.dataset.originalText || "Оформить заказ →";
        }
        if (feedback) {
            feedback.textContent = error.message || "Не удалось создать заказ.";
        } else {
            tg.showAlert(error.message || "Ошибка соединения с сервером.");
        }
    }
}
