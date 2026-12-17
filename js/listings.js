function showProduct(id) {
    const item = listings.find(x => Number(x.id) === Number(id));

    if (!item) {
        tg.showAlert("Товар не найден.");
        return;
    }

    if (typeof addViewedListing === "function") addViewedListing(item.id);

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

                <p class="product-safe-note">Оплата цифровых товаров внутри Telegram проводится только в Stars. Перед оплатой ознакомьтесь с правилами через команду /terms.</p>
                <button id="productOrderButton" class="product-order-button" onclick="createOrder(${Number(item.id)})">
                    Оформить и оплатить Stars <span>→</span>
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
            body: JSON.stringify({ listing_id: Number(id) })
        });

        if (button) button.textContent = "Заказ №" + result.order_id + " создан";
        if (feedback) {
            feedback.innerHTML = `
                <div class="order-created-notice" role="status" style="margin-top:14px;padding:14px;border:1px solid rgba(120,190,150,.35);border-radius:12px">
                    <strong>✓ Заказ №${Number(result.order_id)} создан</strong>
                    <p style="margin:7px 0">${result.payments_enabled
                        ? "Сейчас откроется защищённое окно оплаты Telegram Stars."
                        : "Платёжный режим пока отключён. Заказ сохранён, но продавец не получит его до подтверждения оплаты."
                    }</p>
                    <button type="button" onclick="showMyOrders()" style="margin-top:12px">Мои заказы →</button>
                </div>
            `;
        }
        if (result.payments_enabled) {
            await payForOrder(result.order_id);
        }
    } catch (error) {
        if (button) {
            button.disabled = false;
            button.textContent = button.dataset.originalText || "Оформить заказ →";
        }
        if (feedback) feedback.textContent = error.message || "Не удалось создать заказ.";
        else tg.showAlert(error.message || "Ошибка соединения с сервером.");
    }
}

async function payForOrder(orderId) {
    const id = Number(orderId);
    if (!Number.isInteger(id) || id < 1) return;

    const openPayment = async () => {
        try {
            const result = await apiRequest(`/orders/${id}/invoice`, {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({})
            });

            if (!result.invoice_url) throw new Error("Telegram не вернул ссылку на счёт.");

            if (typeof tg.openInvoice === "function") {
                tg.openInvoice(result.invoice_url, async status => {
                    if (status === "paid") {
                        tg.showAlert("Telegram сообщил об оплате. Ожидаем серверное подтверждение.");
                        await showMyOrders();
                    } else if (status === "cancelled" || status === "failed") {
                        try {
                            await apiRequest(`/orders/${id}/cancel-checkout`, {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({})
                            });
                        } catch (_) {}
                        tg.showAlert(status === "cancelled"
                            ? "Оплата отменена. Заказ остался в ожидании оплаты."
                            : "Платёж не прошёл. Попробуйте ещё раз.");
                    }
                });
            } else if (typeof tg.openLink === "function") {
                tg.openLink(result.invoice_url);
            } else {
                throw new Error("В этой версии Telegram недоступно окно оплаты.");
            }
        } catch (error) {
            tg.showAlert(error.message || "Не удалось открыть оплату Stars.");
        }
    };

    if (typeof tg.showConfirm !== "function") {
        tg.showAlert("Для подтверждения правил откройте KURO MARKET в актуальной версии Telegram.");
        return;
    }

    tg.showConfirm(
        "Подтверждаете, что ознакомились с правилами /terms, проверили описание товара и понимаете, что передача цифрового актива подтверждается отдельно?",
        confirmed => {
            if (confirmed) openPayment();
        }
    );
}
