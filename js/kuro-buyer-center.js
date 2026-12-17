/* KURO MARKET 19.0 — BUYER CENTER */
const KURO_BUYER_STATUSES = {
  pending_payment: ["Ожидает оплаты", "pending"],
  checkout_pending: ["Открыта оплата", "pending"],
  paid: ["Оплачен · ждёт продавца", "success"],
  accepted: ["Принят продавцом", "success"],
  awaiting_confirmation: ["Нужно подтверждение", "pending"],
  completed: ["Завершён", "success"],
  refund_pending: ["Возврат обрабатывается", "pending"],
  refunded: ["Возвращён", "neutral"],
  refund_failed: ["Нужна помощь", "danger"],
  payment_failed: ["Ошибка оплаты", "danger"],
  rejected: ["Отклонён", "danger"],
  demo: ["Старая запись", "neutral"]
};
let kuroBuyerOrders = [];
let kuroBuyerFilter = "all";
let kuroBuyerQuery = "";

function kuroBuyerText(value) {
  return typeof escapeHTML === "function"
    ? escapeHTML(String(value ?? ""))
    : String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function kuroBuyerDate(value) {
  if (!value) return "Дата не указана";
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? "Дата не указана" :
    date.toLocaleString("ru-RU", {day:"2-digit",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"});
}
function kuroBuyerBucket(status) {
  if (["completed","refunded"].includes(status)) return "done";
  if (["rejected","refund_failed","payment_failed"].includes(status)) return "attention";
  return "active";
}
function showKuroBuyerCenter() {
  if (!window.Telegram?.WebApp?.initData) {
    window.Telegram?.WebApp?.showAlert?.("Откройте приложение через Telegram.");
    return;
  }
  kuroBuyerFilter = "all";
  kuroBuyerQuery = "";
  document.getElementById("app").innerHTML = `
    <div class="page kuro-buyer-page">
      <header><div class="logo">KURO<span>.</span>MARKET</div><button class="profile" onclick="goHome()">← Назад</button></header>
      <div class="kuro-buyer-heading"><small>KURO MARKET 19.0 · BUYER SPACE</small><h1>Центр покупателя</h1><p>Все покупки и их текущие статусы — в одном месте.</p></div>
      <section id="kuroBuyerStats" class="kuro-buyer-stats"><article><small>Всего заказов</small><b>—</b></article><article><small>В процессе</small><b>—</b></article><article><small>Завершено</small><b>—</b></article></section>
      <label class="kuro-buyer-search"><span>⌕</span><input id="kuroBuyerSearch" type="search" placeholder="Найти по товару или номеру заказа..." oninput="kuroBuyerQuery=this.value;renderKuroBuyerOrders()" autocomplete="off"></label>
      <div class="kuro-buyer-filters" role="group" aria-label="Фильтр заказов">
        <button class="is-active" data-filter="all" onclick="setKuroBuyerFilter('all')">Все</button>
        <button data-filter="active" onclick="setKuroBuyerFilter('active')">В процессе</button>
        <button data-filter="done" onclick="setKuroBuyerFilter('done')">Завершённые</button>
        <button data-filter="attention" onclick="setKuroBuyerFilter('attention')">Требуют внимания</button>
      </div>
      <div class="kuro-buyer-list-head"><b>История покупок</b><span id="kuroBuyerCount">Загрузка...</span></div>
      <div id="kuroBuyerOrders" class="kuro-buyer-orders"><p class="muted">Загружаем ваши заказы...</p></div>
      <button class="kuro-buyer-manage" onclick="showMyOrders()">Открыть управление заказами →</button>
      <p class="kuro-buyer-note">Информация отображается по данным сервера. Центр не меняет статусы заказов и не подтверждает оплату.</p>
    </div>`;
  loadKuroBuyerOrders();
}
async function loadKuroBuyerOrders() {
  const root = document.getElementById("kuroBuyerOrders");
  if (!root) return;
  root.innerHTML = '<p class="muted">Загружаем ваши заказы...</p>';
  try {
    const data = await apiRequest("/orders");
    if (!Array.isArray(data)) throw new Error("Сервер вернул неожиданный формат заказов.");
    kuroBuyerOrders = data;
    renderKuroBuyerStats();
    renderKuroBuyerOrders();
  } catch (error) {
    root.innerHTML = `<div class="kuro-buyer-empty"><b>Не удалось загрузить покупки</b><p>${kuroBuyerText(error.message || "Проверьте соединение.")}</p><button onclick="loadKuroBuyerOrders()">Повторить</button></div>`;
    const count = document.getElementById("kuroBuyerCount");
    if (count) count.textContent = "Ошибка загрузки";
  }
}
function renderKuroBuyerStats() {
  const stats = document.getElementById("kuroBuyerStats");
  if (!stats) return;
  const active = kuroBuyerOrders.filter(x => kuroBuyerBucket(x.status) === "active").length;
  const done = kuroBuyerOrders.filter(x => kuroBuyerBucket(x.status) === "done").length;
  stats.innerHTML = `<article><small>Всего заказов</small><b>${kuroBuyerOrders.length}</b></article><article><small>В процессе</small><b>${active}</b></article><article><small>Завершено</small><b>${done}</b></article>`;
}
function setKuroBuyerFilter(filter) {
  kuroBuyerFilter = ["all","active","done","attention"].includes(filter) ? filter : "all";
  document.querySelectorAll(".kuro-buyer-filters button").forEach(button => button.classList.toggle("is-active", button.dataset.filter === kuroBuyerFilter));
  renderKuroBuyerOrders();
}
function renderKuroBuyerOrders() {
  const root = document.getElementById("kuroBuyerOrders");
  if (!root) return;
  const query = String(kuroBuyerQuery || "").trim().toLocaleLowerCase("ru");
  const filtered = kuroBuyerOrders.filter(order => {
    const matchesFilter = kuroBuyerFilter === "all" || kuroBuyerBucket(order.status) === kuroBuyerFilter;
    const searchable = [order.id,order.item,order.status].join(" ").toLocaleLowerCase("ru");
    return matchesFilter && (!query || searchable.includes(query));
  });
  const count = document.getElementById("kuroBuyerCount");
  if (count) count.textContent = `${filtered.length} из ${kuroBuyerOrders.length}`;
  if (!filtered.length) {
    root.innerHTML = '<div class="kuro-buyer-empty"><b>Ничего не найдено</b><p>Попробуйте изменить запрос или фильтр.</p></div>';
    return;
  }
  root.innerHTML = filtered.map(order => {
    const status = KURO_BUYER_STATUSES[order.status] || ["Статус уточняется","neutral"];
    const id = Number(order.id) || 0;
    return `<article class="kuro-buyer-order">
      <div class="kuro-buyer-order-top"><span>ЗАКАЗ №${id}</span><i class="${status[1]}">${status[0]}</i></div>
      <h3>${kuroBuyerText(order.item || "Цифровой товар")}</h3>
      <p>${kuroBuyerDate(order.created_at)}</p>
      <div class="kuro-buyer-order-bottom"><span>${kuroBuyerBucket(order.status) === "done" ? "История сделки" : kuroBuyerBucket(order.status) === "attention" ? "Проверьте детали заказа" : "Сделка в процессе"}</span><b>#${id}</b></div>
    </article>`;
  }).join("");
}
