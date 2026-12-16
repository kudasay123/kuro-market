async function showProfile() {
    const user = tg.initDataUnsafe?.user;
    const name = user?.first_name || "Пользователь";
    const username = user?.username ? "@" + user.username : "Не указан";
    const id = user?.id || "Недоступен";

    document.getElementById("app").innerHTML = `
        <header class="page-header">
            <div class="logo">KURO<span>.</span>MARKET</div>
            <button class="profile" onclick="goHome()">← Назад</button>
        </header>

        <main class="page profile-page">
            <section class="profile-hero">
                <div class="profile-avatar">
                    ${user?.photo_url
                        ? `<img src="${escapeHTML(user.photo_url)}" alt="Аватар" onerror="this.style.display='none';this.parentElement.innerHTML='♛'">`
                        : "♛"
                    }
                </div>
                <h1>${escapeHTML(name)}</h1>
                <p class="profile-username">${escapeHTML(username)}</p>
                <span class="profile-id">ID: ${id}</span>
            </section>

            <div class="profile-section-heading">
                <h2>Репутация продавца</h2>
                <span>KURO RATING</span>
            </div>

            <section id="sellerStats" class="profile-stats">
                <div class="category">Загрузка...</div>
            </section>

            <div class="profile-section-heading">
                <h2>Последние отзывы</h2>
            </div>

            <section id="sellerReviews" class="profile-reviews">
                <p class="muted">Загрузка отзывов...</p>
            </section>

            <div class="profile-section-heading">
                <h2>Мой аккаунт</h2>
            </div>

            <section class="profile-menu">
                <div class="profile-menu-item" onclick="showMyListings()">
                    <span>▣</span><div>Мои объявления</div><b>→</b>
                </div>
                <div class="profile-menu-item" onclick="showMyOrders()">
                    <span>◈</span><div>Мои заказы</div><b>→</b>
                </div>
                <div class="profile-menu-item" onclick="showFavorites()">
                    <span>♡</span><div>Избранное</div><b>→</b>
                </div>
            </section>

            <p class="product-footer">KURO MARKET <span>•</span> PREMIUM MARKETPLACE</p>
        </main>

        <div class="bottom">
            <div onclick="goHome()">⌂<br>Главная</div>
            <div onclick="goHome()">▦<br>Каталог</div>
            <div onclick="showCreateListing()" class="sell-nav-item">＋<br>Продать</div>
            <div onclick="showFavorites()">♡<br>Избранное</div>
            <div onclick="showProfile()">♙<br>Профиль</div>
        </div>
    `;

    try {
        const data = await apiRequest("/seller-profile");
        const stats = document.getElementById("sellerStats");
        const reviews = document.getElementById("sellerReviews");

        if (!stats || !reviews) return;

        stats.innerHTML = `
            <div class="stat">
                <strong>${Number(data.completed_deals) || 0}</strong>
                <span>Успешных сделок</span>
            </div>
            <div class="stat">
                <strong>${escapeHTML(data.average_rating ?? "—")}</strong>
                <span>Средний рейтинг</span>
            </div>
            <div class="stat">
                <strong>${Number(data.review_count) || 0}</strong>
                <span>Отзывов</span>
            </div>
            <div class="stat">
                <strong>${Number(data.active_listings) || 0}</strong>
                <span>Активных объявлений</span>
            </div>
        `;

        reviews.innerHTML = data.reviews?.length
            ? data.reviews.map(review => `
                <div class="profile-review">
                    <div class="profile-review-stars">${"⭐".repeat(Math.max(0, Math.min(5, Number(review.rating) || 0)))}</div>
                    <p>${escapeHTML(review.comment || "Без комментария")}</p>
                    <small>${escapeHTML(review.created_at || "")}</small>
                </div>
            `).join("")
            : '<p class="muted">Пока нет отзывов.</p>';

    } catch (error) {
        const stats = document.getElementById("sellerStats");
        const reviews = document.getElementById("sellerReviews");

        if (stats) stats.innerHTML = '<p class="muted">Не удалось загрузить статистику.</p>';
        if (reviews) reviews.innerHTML = '<p class="muted">Отзывы пока недоступны.</p>';
    }
}
