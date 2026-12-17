/* KURO MARKET 18.0 — Seller Sales Center. Read-only view over the authenticated seller-orders API. */
let kuroSalesOrders = [];
let kuroSalesFilter = "all";

function setKuroSalesFilter(filter) {
    kuroSalesFilter = ["all", "action", "paid", "done", "other"].includes(filter) ? filter : "all";
    renderKuroSalesOrders();
}

function renderKuroSalesOrders() {
    const root = document.querySelector(".kuro-sales-results");
    if (!root) return;
    const query = (document.getElementById("kuroSalesSearch")?.value || "").trim().toLocaleLowerCase();
    const groups = {
        action: ["paid", "accepted", "awaiting_confirmation"],
        paid: ["paid", "accepted"],
        done: ["completed"],
        other: ["pending_payment", "checkout_pending", "refund_pending", "refunded", "refund_failed", "payment_failed", "rejected", "demo"]
    };
    const filtered = kuroSalesOrders.filter(order => {
        const status = String(order.status || "");
        const matchStatus = kuroSalesFilter === "all" || (groups[kuroSalesFilter] || []).includes(status);
        const haystack = [order.item, order.id, order.buyer_id, status].join(" ").toLocaleLowerCase();
        return matchStatus && (!query || haystack.includes(query));
    });
    const labels = {
        pending_payment:["Ожидает оплаты Stars","pending"], checkout_pending:["Окно оплаты открыто","pending"],
        paid:["Оплачен · нужен ответ","success"], refund_pending:["Возврат обрабатывается","pending"],
        refunded:["Stars возвращены","neutral"], refund_failed:["Нужна проверка возврата","danger"],
        payment_failed:["Ошибка оплаты","danger"], demo:["Старый заказ без оплаты","neutral"],
        accepted:["Принят вами","success"], rejected:["Отклонён","danger"],
        awaiting_confirmation:["Ждёт подтверждения покупателя","pending"], completed:["Завершён","success"]
    };
    const cards = filtered.map(order => {
        const [label,tone] = labels[order.status] || ["Неизвестный статус","neutral"];
        const date = order.created_at ? new Date(order.created_at) : null;
        const dateText = date && !Number.isNaN(date.getTime())
            ? date.toLocaleString("ru-RU",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"})
            : "Дата не указана";
        const paid = ["paid","accepted","awaiting_confirmation","completed"].includes(order.status);
        const note = paid ? "Оплата Telegram Stars подтверждена сервером."
            : ["pending_payment","checkout_pending"].includes(order.status) ? "Оплата ещё не подтверждена — не передавай товар."
            : order.status === "refunded" ? "Возврат Stars подтверждён." : "Статус показан по данным сервера.";
        return `<article class="order-card kuro-sales-card">
            <div class="order-top"><span class="order-number">ЗАКАЗ №${Number(order.id)||"—"}</span><span class="order-status ${tone}">${label}</span></div>
            <h3>${escapeHTML(order.item||"Цифровой товар")}</h3>
            <p class="order-date">${escapeHTML(dateText)}</p>
            <div class="kuro-sales-meta"><span>Покупатель ID</span><b>${Number(order.buyer_id)||"—"}</b></div>
            <p class="order-date">${note}</p>
        </article>`;
    }).join("");
    root.innerHTML = cards || '<div class="empty-state"><h3>Ничего не найдено</h3><p>Измени запрос или фильтр.</p></div>';
    document.querySelectorAll("[data-sales-filter]").forEach(button => {
        const active = button.dataset.salesFilter === kuroSalesFilter;
        button.classList.toggle("is-active",active);
        button.setAttribute("aria-pressed",String(active));
    });
    const count = document.getElementById("kuroSalesResultCount");
    if (count) count.textContent = `Показано: ${filtered.length} из ${kuroSalesOrders.length}`;
}

async function showSellerOrders() {
    if (!tg.initData) { tg.showAlert("Откройте приложение через Telegram."); return; }
    document.getElementById("app").innerHTML = `
        <div class="page orders-page kuro-sales-page">
            <header><div class="logo">KURO<span>.</span>MARKET</div><button class="profile" onclick="showSellerDashboard()">← Назад</button></header>
            <div class="page-heading"><span class="page-eyebrow">KURO MARKET 18.0 · SELLER SPACE</span><h2>Центр продаж</h2><p class="muted">Все заказы по твоим объявлениям — с быстрым поиском и фильтрами.</p></div>
            <section class="kuro-sales-summary"><article><small>Всего</small><b id="kuroSalesTotal">—</b></article><article><small>В работе</small><b id="kuroSalesActive">—</b></article><article><small>Завершено</small><b id="kuroSalesDone">—</b></article></section>
            <label class="kuro-sales-search-label" for="kuroSalesSearch">Найти заказ</label>
            <input id="kuroSalesSearch" class="kuro-sales-search" type="search" placeholder="Название, номер заказа или ID покупателя">
            <div class="kuro-sales-filters" role="group" aria-label="Фильтр заказов">
                <button type="button" data-sales-filter="all" class="is-active" aria-pressed="true">Все</button>
                <button type="button" data-sales-filter="action" aria-pressed="false">В работе</button>
                <button type="button" data-sales-filter="paid" aria-pressed="false">Оплачено</button>
                <button type="button" data-sales-filter="done" aria-pressed="false">Готово</button>
                <button type="button" data-sales-filter="other" aria-pressed="false">Прочее</button>
            </div>
            <p id="kuroSalesResultCount" class="kuro-sales-count"></p>
            <div class="orders-list kuro-sales-results"><p class="muted">Загрузка продаж...</p></div>
            <p class="kuro-sales-disclaimer">Показаны только данные сервера. Центр не подтверждает выплаты и не меняет статусы заказов.</p>
        </div>`;
    kuroSalesFilter = "all";
    document.querySelectorAll("[data-sales-filter]").forEach(button => button.addEventListener("click",() => setKuroSalesFilter(button.dataset.salesFilter)));
    document.getElementById("kuroSalesSearch").addEventListener("input",renderKuroSalesOrders);
    const root = document.querySelector(".kuro-sales-results");
    try {
        const result = await apiRequest("/seller-orders");
        if (!root || !document.querySelector(".kuro-sales-page")) return;
        if (!Array.isArray(result)) throw new Error("Сервер вернул неожиданный формат заказов.");
        kuroSalesOrders = result;
        document.getElementById("kuroSalesTotal").textContent = result.length;
        document.getElementById("kuroSalesActive").textContent = result.filter(o=>["paid","accepted","awaiting_confirmation"].includes(o.status)).length;
        document.getElementById("kuroSalesDone").textContent = result.filter(o=>o.status==="completed").length;
        renderKuroSalesOrders();
    } catch(error) {
        if (root) root.innerHTML = `<div class="empty-state"><h3>Не удалось загрузить продажи</h3><p>${escapeHTML(error.message||"Проверь соединение и попробуй снова.")}</p><button onclick="showSellerOrders()">Повторить</button></div>`;
    }
}
