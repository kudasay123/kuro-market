async function showProfile() {
    const user = tg.initDataUnsafe?.user;
    const name = user?.first_name || "Пользователь";
    const username = user?.username ? "@" + user.username : "Не указан";
    const id = user?.id || "Недоступен";

    document.getElementById("app").innerHTML = `
        <div class="profile-v2">
            <header class="profile-topbar">
                <div class="logo">KURO<span>.</span>MARKET</div>
                <button onclick="goHome()">← Назад</button>
            </header>

            <div class="profile-overline">PERSONAL ACCOUNT</div>

            <section class="profile-card-v2">
                <div class="profile-card-glow"></div>
                <div class="profile-avatar-v2">
                    ${user?.photo_url
                        ? `<img src="${escapeHTML(user.photo_url)}" alt="Аватар" onerror="this.style.display='none'">`
                        : "K"}
                </div>
                <div class="profile-user-name">${escapeHTML(name)}</div>
                <div class="profile-user-tag">${escapeHTML(username)}</div>
                <div class="profile-user-id">TELEGRAM ID: ${id}</div>
                <div class="profile-member-label">KURO MEMBER</div>
            </section>

            <section class="profile-block">
                <div class="profile-heading">
                    <div><small>REPUTATION</small><h2>Репутация продавца</h2></div>
                    <span class="profile-heading-mark">KURO RATING</span>
                </div>
                <div id="sellerStats" class="profile-stats-v2">
                    <div class="profile-stat-v2">Загрузка...</div>
                </div>
            </section>

            <section class="profile-block">
                <div class="profile-heading">
                    <div><small>COMMUNITY</small><h2>Последние отзывы</h2></div>
                </div>
                <div id="sellerReviews" class="profile-reviews-v2">
                    <p class="muted">Загрузка отзывов...</p>
                </div>
            </section>

            <section class="profile-block">
                <div class="profile-heading">
                    <div><small>WORKSPACE</small><h2>Мой аккаунт</h2></div>
                </div>
                <div class="profile-actions-v2">
                    <button onclick="showMyListings()"><span>▣</span><div><b>Мои объявления</b><small>Управление товарами</small></div><i>→</i></button>
                    <button onclick="showMyOrders()"><span>▤</span><div><b>Мои заказы</b><small>История заказов</small></div><i>→</i></button>
                    <button onclick="showSellerOrders()"><span>↗</span><div><b>Мои продажи</b><small>Заказы покупателей</small></div><i>→</i></button>
                    <button onclick="showFavorites()"><span>♡</span><div><b>Избранное</b><small>Сохранённые товары</small></div><i>→</i></button>
                    <button onclick="showCreateListing()"><span>＋</span><div><b>Новое объявление</b><small>Выставить товар</small></div><i>→</i></button>
                </div>
            </section>

            <div class="profile-bottom-note">KURO MARKET <span>•</span> DIGITAL MARKETPLACE</div>
        </div>

        <nav class="bottom-nav">
            <button class="nav-item" onclick="goHome()"><span>⌂</span><small>Главная</small></button>
            <button class="nav-item" onclick="goHome()"><span>▦</span><small>Каталог</small></button>
            <button class="nav-sell" onclick="showCreateListing()">＋</button>
            <button class="nav-item" onclick="showFavorites()"><span>♡</span><small>Избранное</small></button>
            <button class="nav-item active" onclick="showProfile()"><span>♙</span><small>Профиль</small></button>
        </nav>
    `;

    try {
        const data = await apiRequest("/seller-profile");
        const stats = document.getElementById("sellerStats");
        const reviews = document.getElementById("sellerReviews");

        if (!stats || !reviews) return;

        stats.innerHTML = `
            <div class="profile-stat-v2"><strong>${Number(data.completed_deals) || 0}</strong><span>Успешных сделок</span></div>
            <div class="profile-stat-v2"><strong>${escapeHTML(data.average_rating ?? "—")}</strong><span>Средний рейтинг</span></div>
            <div class="profile-stat-v2"><strong>${Number(data.review_count) || 0}</strong><span>Отзывов</span></div>
            <div class="profile-stat-v2"><strong>${Number(data.active_listings) || 0}</strong><span>Активных объявлений</span></div>
        `;

        reviews.innerHTML = data.reviews?.length
            ? data.reviews.map(review => `
                <article class="profile-review-v2">
                    <div class="profile-review-stars">${"★".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}</div>
                    <p>${escapeHTML(review.comment || "Без комментария")}</p>
                    <small>${escapeHTML(review.created_at || "")}</small>
                </article>
            `).join("")
            : '<div class="profile-empty-v2">Пока нет отзывов.</div>';

    } catch (error) {
        const stats = document.getElementById("sellerStats");
        const reviews = document.getElementById("sellerReviews");
        if (stats) stats.innerHTML = '<div class="profile-empty-v2">Не удалось загрузить статистику.</div>';
        if (reviews) reviews.innerHTML = '<div class="profile-empty-v2">Отзывы пока недоступны.</div>';
    }
}
