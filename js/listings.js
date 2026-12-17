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

                <button class="product-order-button" onclick="createOrder(${Number(item.id)})">
                    Оформить заказ <span>→</span>
                </button>

                <p class="product-safe-note">Перед оформлением заказа уточните условия сделки у продавца.</p>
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

    try {
        const result = await apiRequest("/orders", {
            method: "POST",
            telegramAuth: "body",
            body: JSON.stringify({
                listing_id: Number(id)
            })
        });

        tg.showAlert("Заказ №" + result.order_id + " создан! Статус: ожидает подтверждения продавца.");
    } catch (error) {
        tg.showAlert(error.message || "Ошибка соединения с сервером.");
    }
}
