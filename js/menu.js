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

function initKuroMenu() {
    const menu = document.getElementById("sideMenu");
    if (!menu || menu.dataset.enhanced === "true") return;
    menu.dataset.enhanced = "true";

    menu.innerHTML = `
        <div class="kuro-menu-head">
            <div class="logo">KURO<span>.</span>MARKET</div>
            <button class="kuro-menu-close" type="button" aria-label="Закрыть меню" onclick="closeMenu()">×</button>
        </div>

        <button class="kuro-menu-account" type="button" onclick="closeMenu();showProfile()">
            <span class="kuro-menu-avatar">K</span>
            <span class="kuro-menu-account-copy"><b>Мой аккаунт</b><small>Профиль и репутация</small></span>
            <span class="kuro-menu-arrow">›</span>
        </button>

        <div class="kuro-menu-section">
            <div class="kuro-menu-label">ПОКУПКИ</div>
            <button class="kuro-menu-link" type="button" onclick="closeMenu();goHome()"><span class="kuro-menu-icon">⌂</span><span><b>Главная</b><small>Главная витрина</small></span><i>›</i></button>
            <button class="kuro-menu-link" type="button" onclick="closeMenu();showFavorites()"><span class="kuro-menu-icon">♡</span><span><b>Избранное</b><small>Сохранённые товары</small></span><i>›</i></button>
            <button class="kuro-menu-link" type="button" onclick="closeMenu();showMyOrders()"><span class="kuro-menu-icon">▤</span><span><b>Мои заказы</b><small>История покупок</small></span><i>›</i></button>
        </div>

        <div class="kuro-menu-section">
            <div class="kuro-menu-label">ПРОДАЖИ</div>
            <button class="kuro-menu-link kuro-menu-link-featured" type="button" onclick="closeMenu();showCreateListing()"><span class="kuro-menu-icon">＋</span><span><b>Создать объявление</b><small>Выставить новый товар</small></span><i>›</i></button>
            <button class="kuro-menu-link" type="button" onclick="closeMenu();showMyListings()"><span class="kuro-menu-icon">▣</span><span><b>Мои объявления</b><small>Управление товарами</small></span><i>›</i></button>
            <button class="kuro-menu-link" type="button" onclick="closeMenu();showSellerOrders()"><span class="kuro-menu-icon">↗</span><span><b>Мои продажи</b><small>Заказы покупателей</small></span><i>›</i></button>
        </div>

        <div class="kuro-menu-section"><div class="kuro-menu-label">УВЕДОМЛЕНИЯ</div><button class="kuro-menu-link kuro-menu-link-featured" type="button" onclick="closeMenu();showKuroNotifications()"><span class="kuro-menu-icon">♧</span><span><b>KURO NOTIFICATIONS</b><small>Заказы, отзывы и события</small></span><i id="kuroMenuNotificationBadge"></i></button></div>

        <div class="kuro-menu-section"><div class="kuro-menu-label">ПОИСК</div><button class="kuro-menu-link kuro-menu-link-featured" type="button" onclick="closeMenu();showKuroSearches()"><span class="kuro-menu-icon">⌕</span><span><b>KURO SEARCH</b><small>Сохранённые фильтры каталога</small></span><i>›</i></button></div>

        <div class="kuro-menu-section"><div class="kuro-menu-label">АКТИВНОСТЬ</div><button class="kuro-menu-link kuro-menu-link-featured" type="button" onclick="closeMenu();showKuroActivity()"><span class="kuro-menu-icon">◷</span><span><b>KURO ACTIVITY</b><small>История заказов, продаж и отзывов</small></span><i>›</i></button></div>

        <div class="kuro-menu-section">
            <div class="kuro-menu-label">KURO ULTRA</div>
            <button class="kuro-menu-link kuro-menu-link-featured" type="button" onclick="closeMenu();showKuroUltra()"><span class="kuro-menu-icon">♛</span><span><b>KURO ULTRA 9.0</b><small>Расширенный центр управления</small></span><i>›</i></button>
        </div>

        <div class="kuro-menu-section">
            <div class="kuro-menu-label">KURO EXPERIENCE</div>
            <button class="kuro-menu-link kuro-menu-link-featured" type="button" onclick="closeMenu();showKuroHub()"><span class="kuro-menu-icon">✦</span><span><b>KURO HUB</b><small>Обзор аккаунта и достижения</small></span><i>›</i></button>
        </div>

        <div class="kuro-menu-section">
            <div class="kuro-menu-label">РЕПУТАЦИЯ</div>
            <button class="kuro-menu-link kuro-menu-link-featured" type="button" onclick="closeMenu();showKuroTrust()"><span class="kuro-menu-icon">★</span><span><b>KURO TRUST</b><small>Рейтинг и отзывы по сделкам</small></span><i>›</i></button>
        </div>

        <div class="kuro-menu-section kuro-menu-section-last">
            <div class="kuro-menu-label">АККАУНТ</div>
            <button class="kuro-menu-link" type="button" onclick="closeMenu();showProfile()"><span class="kuro-menu-icon">♙</span><span><b>Профиль и рейтинг</b><small>Отзывы и статистика</small></span><i>›</i></button>
        </div>

        <div class="kuro-menu-footer"><span>KURO MARKET</span><b>5.0</b><small>ЦИФРОВОЙ МАРКЕТПЛЕЙС</small></div>
    `;

    document.querySelector(".menu-trigger")?.setAttribute("aria-label", "Открыть меню");
    document.querySelector(".menu-trigger")?.setAttribute("aria-controls", "sideMenu");
    document.querySelector(".menu-trigger")?.setAttribute("aria-expanded", "false");
}

if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initKuroMenu, { once: true });
} else {
    initKuroMenu();
}
