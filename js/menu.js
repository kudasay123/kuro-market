function toggleMenu() {
    const menu = document.getElementById("sideMenu");
    const overlay = document.getElementById("menuOverlay");
    const trigger = document.querySelector(".menu-trigger");
    if (!menu || !overlay) return;
    const open = !menu.classList.contains("open");
    menu.classList.toggle("open", open);
    overlay.classList.toggle("open", open);
    trigger?.setAttribute("aria-expanded", String(open));
}
function closeMenu() {
    document.getElementById("sideMenu")?.classList.remove("open");
    document.getElementById("menuOverlay")?.classList.remove("open");
    document.querySelector(".menu-trigger")?.setAttribute("aria-expanded", "false");
}
function kuroMenuEscape(value) {
    return typeof escapeHTML === "function" ? escapeHTML(String(value ?? "")) : String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function filterKuroMenu(query) {
    const q = String(query || "").trim().toLocaleLowerCase("ru");
    document.querySelectorAll("#sideMenu [data-menu-section]").forEach(section => {
        const items = [...section.querySelectorAll(".kuro-menu-link")];
        let visible = 0;
        items.forEach(item => {
            const show = !q || item.textContent.toLocaleLowerCase("ru").includes(q);
            item.hidden = !show;
            if (show) visible++;
        });
        section.hidden = visible === 0;
    });
    const empty = document.getElementById("kuroMenuNoResults");
    if (empty) empty.hidden = !q || [...document.querySelectorAll("#sideMenu .kuro-menu-link")].some(x => !x.hidden);
}
function initKuroMenu() {
    const menu = document.getElementById("sideMenu");
    if (!menu || menu.dataset.enhanced === "true") return;
    menu.dataset.enhanced = "true";
    const user = window.Telegram?.WebApp?.initDataUnsafe?.user || {};
    const displayName = user.first_name || "Мой аккаунт";
    const subtitle = user.username ? "@" + user.username : "Профиль и репутация";
    const avatar = user.photo_url
        ? '<img src="' + kuroMenuEscape(user.photo_url) + '" alt="" onerror="this.style.display=\'none\'">'
        : kuroMenuEscape((displayName.trim()[0] || "K").toUpperCase());
    menu.innerHTML = `
      <div class="kuro-menu-head">
        <div class="logo">KURO<span>.</span>MARKET <small>22.0</small></div>
        <button class="kuro-menu-close" type="button" aria-label="Закрыть меню" onclick="closeMenu()">×</button>
      </div>
      <button class="kuro-menu-account" type="button" onclick="closeMenu();showProfile()">
        <span class="kuro-menu-avatar">${avatar}</span>
        <span class="kuro-menu-account-copy"><b>${kuroMenuEscape(displayName)}</b><small>${kuroMenuEscape(subtitle)}</small></span>
        <span class="kuro-menu-arrow">›</span>
      </button>
      <button class="kuro-menu-wallet" type="button" onclick="closeMenu();showKuroWallet()"><span>⭐</span><span><small>KURO WALLET</small><b>Мой баланс</b><em>Открыть кошелёк и операции</em></span><strong>—</strong></button>
      <button class="kuro-menu-referral" type="button" onclick="closeMenu();showKuroReferral()"><span>🎁</span><span><small>INVITE & EARN</small><b>KURO REFERRAL</b><em>Приглашай друзей и получай бонусы</em></span><strong>ОТКРЫТЬ →</strong></button>
      <button class="kuro-menu-points" type="button" onclick="closeMenu();showKuroPointsStore()"><span>✦</span><span><small>REWARDS SHOP</small><b>KURO POINTS STORE</b><em>Трать баллы на награды</em></span><strong>ОТКРЫТЬ →</strong></button>
      <button class="kuro-menu-15" type="button" onclick="closeMenu();showKuro15()"> <span class="kuro-menu-15-mark">15</span><span><small>ULTIMATE EVOLUTION</small><b>KURO MARKET 15.0</b><em>Новый центр управления маркетом</em></span><strong>ОТКРЫТЬ →</strong></button>
      <button class="kuro-menu-ultra" type="button" onclick="closeMenu();showKuroUltra()">
        <span class="kuro-menu-ultra-mark">♛</span>
        <span><small>MEGA CONTROL CENTER</small><b>KURO ULTRA 10.0</b><em>Все инструменты аккаунта в одном месте</em></span>
        <strong>ОТКРЫТЬ →</strong>
      </button>
      <label class="kuro-menu-search"><span>⌕</span><input type="search" placeholder="Найти раздел..." oninput="filterKuroMenu(this.value)" autocomplete="off"></label>
      <p id="kuroMenuNoResults" class="kuro-menu-no-results" hidden>Ничего не найдено. Попробуй другое название.</p>
      <div class="kuro-menu-section" data-menu-section>
        <div class="kuro-menu-label">СТАРТ</div>
        <button class="kuro-menu-link kuro-menu-link-featured" onclick="closeMenu();showKuroLaunchCenter()"><span class="kuro-menu-icon">✧</span><span><b>KURO LAUNCH CENTER</b><small>Как пользоваться, правила и безопасность</small></span><i>›</i></button>
      </div>
      <div class="kuro-menu-section" data-menu-section>
        <div class="kuro-menu-label">ГЛАВНОЕ</div>
        <button class="kuro-menu-link" onclick="closeMenu();goHome()"><span class="kuro-menu-icon">⌂</span><span><b>Главная</b><small>Витрина маркетплейса</small></span><i>›</i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showKuroHub()"><span class="kuro-menu-icon">✦</span><span><b>KURO HUB</b><small>Обзор аккаунта и достижения</small></span><i>›</i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showProfile()"><span class="kuro-menu-icon">♙</span><span><b>Мой профиль</b><small>Личные данные и рейтинг</small></span><i>›</i></button>
      </div>
      <div class="kuro-menu-section" data-menu-section>
        <div class="kuro-menu-label">ПОКУПКИ</div>
        <button class="kuro-menu-link kuro-menu-link-featured" onclick="closeMenu();showKuroBuyerCenter()"><span class="kuro-menu-icon">▤</span><span><b>KURO BUYER CENTER</b><small>Поиск и фильтры истории покупок</small></span><i>›</i></button>
        <button class="kuro-menu-link kuro-menu-link-featured" onclick="closeMenu();showKuroReferral()"><span class="kuro-menu-icon">🎁</span><span><b>KURO REFERRAL</b><small>Приглашения и бонусные баллы</small></span><i>›</i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showFavorites()"><span class="kuro-menu-icon">♡</span><span><b>Избранное</b><small>Сохранённые товары</small></span><i>›</i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showMyOrders()"><span class="kuro-menu-icon">▤</span><span><b>Мои заказы</b><small>История покупок</small></span><i>›</i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showKuroSearches()"><span class="kuro-menu-icon">⌕</span><span><b>KURO SEARCH</b><small>Сохранённые поиски</small></span><i>›</i></button>
      </div>
      <div class="kuro-menu-section" data-menu-section>
        <div class="kuro-menu-label">ПРОДАЖИ</div>
        <button class="kuro-menu-link kuro-menu-link-featured" onclick="closeMenu();showMyListings()"><span class="kuro-menu-icon">▣</span><span><b>KURO LISTING CENTER</b><small>Поиск, фильтры и управление лотами</small></span><i>›</i></button>
        <button class="kuro-menu-link kuro-menu-link-featured" onclick="closeMenu();showCreateListing()"><span class="kuro-menu-icon">＋</span><span><b>Создать объявление</b><small>Выставить цифровой товар</small></span><i>›</i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showMyListings()"><span class="kuro-menu-icon">▣</span><span><b>Мои объявления</b><small>Управление товарами</small></span><i>›</i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showSellerDashboard()"><span class="kuro-menu-icon">♛</span><span><b>Кабинет продавца</b><small>Статистика и инструменты</small></span><i>›</i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showSellerOrders()"><span class="kuro-menu-icon">↗</span><span><b>Мои продажи</b><small>Заказы покупателей</small></span><i>›</i></button>
      </div>
      <div class="kuro-menu-section" data-menu-section>
        <div class="kuro-menu-label">АКТИВНОСТЬ И СВЯЗЬ</div>
        <button class="kuro-menu-link" onclick="closeMenu();showKuroNotifications()"><span class="kuro-menu-icon">♧</span><span><b>Уведомления</b><small>Заказы, отзывы и события</small></span><i id="kuroMenuNotificationBadge"></i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showKuroActivity()"><span class="kuro-menu-icon">◷</span><span><b>KURO ACTIVITY</b><small>История действий и сделок</small></span><i>›</i></button>
        <button class="kuro-menu-link" onclick="closeMenu();showKuroTrust()"><span class="kuro-menu-icon">★</span><span><b>KURO TRUST</b><small>Рейтинг и отзывы</small></span><i>›</i></button>
      </div>
      <div class="kuro-menu-footer"><span>KURO MARKET</span><b>PRE-LAUNCH EXPERIENCE 22.0</b><small>ЦИФРОВОЙ МАРКЕТПЛЕЙС</small></div>
    `;
    document.querySelector(".menu-trigger")?.setAttribute("aria-label", "Открыть меню");
    document.querySelector(".menu-trigger")?.setAttribute("aria-controls", "sideMenu");
    document.querySelector(".menu-trigger")?.setAttribute("aria-expanded", "false");
}
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", initKuroMenu, { once: true });
else initKuroMenu();
