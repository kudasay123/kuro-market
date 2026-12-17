async function showKuroHub() {
    const user = tg.initDataUnsafe?.user;
    const name = user?.first_name || "Участник KURO";
    const favoritesCount = Array.isArray(favorites) ? favorites.length : 0;
    const recentCount = typeof getRecentListingIds === "function" ? getRecentListingIds().length : 0;

    document.getElementById("app").innerHTML = `
        <main class="page kuro-hub-page">
            <header class="kuro-hub-header">
                <div><small>KURO MARKET / MEMBER SPACE</small><h1>KURO <span>HUB</span></h1><p>Твой центр управления маркетплейсом.</p></div>
                <button onclick="goHome()">← Назад</button>
            </header>
            <section class="kuro-hub-welcome">
                <div class="kuro-hub-avatar">${user?.photo_url ? `<img src="${escapeHTML(user.photo_url)}" alt="" onerror="this.style.display='none'">` : "♛"}</div>
                <div><small>ДОБРО ПОЖАЛОВАТЬ</small><h2>${escapeHTML(name)}</h2><p>${user?.username ? "@"+escapeHTML(user.username) : "KURO MEMBER"}</p></div>
                <span class="kuro-hub-member">MEMBER</span>
            </section>
            <button class="kuro-trust-hub-cta kuro-activity-hub-cta" type="button" onclick="showKuroActivity()">
                <span class="kuro-trust-hub-icon">◷</span>
                <span><small>ЗАКАЗЫ И СОБЫТИЯ</small><strong>Открыть KURO ACTIVITY</strong><em>Вся активность аккаунта →</em></span>
            </button>
            <button class="kuro-trust-hub-cta" type="button" onclick="showKuroTrust()">
                <span class="kuro-trust-hub-icon">★</span>
                <span><small>РЕПУТАЦИЯ И ОТЗЫВЫ</small><strong>Открыть KURO TRUST</strong><em>Посмотреть рейтинг и отзывы →</em></span>
            </button>
            <section class="kuro-hub-stats" id="kuroHubStats">
                <article><small>Избранное</small><strong>${favoritesCount}</strong><span>сохранённых лотов</span></article>
                <article><small>Недавно смотрели</small><strong>${recentCount}</strong><span>на этом устройстве</span></article>
                <article><small>Объявления</small><strong>—</strong><span>загрузка...</span></article>
                <article><small>Успешные сделки</small><strong>—</strong><span>загрузка...</span></article>
            </section>
            <section class="kuro-hub-section">
                <div class="kuro-hub-section-title"><small>YOUR SPACE</small><h2>Быстрый доступ</h2></div>
                <div class="kuro-hub-actions">
                    <button onclick="showProfile()"><b>♙</b><span>Профиль и отзывы</span><i>→</i></button>
                    <button onclick="showKuroTrust()"><b>★</b><span>KURO TRUST</span><i>→</i></button>
                    <button onclick="showSellerDashboard()"><b>♛</b><span>Кабинет продавца</span><i>→</i></button>
                    <button onclick="showMyOrders()"><b>▤</b><span>Мои заказы</span><i>→</i></button>
                    <button onclick="showSellerOrders()"><b>↗</b><span>Мои продажи</span><i>→</i></button>
                    <button onclick="showMyListings()"><b>▣</b><span>Мои объявления</span><i>→</i></button>
                    <button onclick="showFavorites()"><b>♡</b><span>Избранное</span><i>→</i></button>
                    <button onclick="showCreateListing()"><b>＋</b><span>Создать объявление</span><i>→</i></button>
                    <button onclick="goHome();setCatalogFeed('recent');document.getElementById('products')?.scrollIntoView({behavior:'smooth'})"><b>◷</b><span>Недавно смотрели</span><i>→</i></button>
                </div>
            </section>
            <section class="kuro-hub-section">
                <div class="kuro-hub-section-title"><small>KURO STATUS</small><h2>Твои достижения</h2></div>
                <div class="kuro-hub-achievements" id="kuroHubAchievements">
                    <article><b>✦</b><span><strong>Первый шаг</strong><small>Ты в KURO MARKET</small></span><em>ОТКРЫТО</em></article>
                    <article><b>♡</b><span><strong>Коллекционер</strong><small>Добавь 3 товара в избранное</small></span><em>В ПРОЦЕССЕ</em></article>
                    <article><b>♛</b><span><strong>Продавец</strong><small>Опубликуй первое объявление</small></span><em>В ПРОЦЕССЕ</em></article>
                </div>
            </section>
            <p class="kuro-hub-note">Локальные счётчики и история просмотров относятся к этому устройству. Достижения — информационные, они не дают денежные бонусы.</p>
        </main>
    `;

    const statsRoot = document.getElementById("kuroHubStats");
    try {
        const [profileResult, listingsResult] = await Promise.allSettled([
            apiRequest("/seller-profile"),
            apiRequest("/my-listings")
        ]);
        const profile = profileResult.status === "fulfilled" ? profileResult.value : {};
        const ownListings = listingsResult.status === "fulfilled" && Array.isArray(listingsResult.value) ? listingsResult.value : [];
        const completed = Number(profile.completed_deals) || 0;
        if (statsRoot) {
            statsRoot.innerHTML = `
                <article><small>Избранное</small><strong>${favoritesCount}</strong><span>сохранённых лотов</span></article>
                <article><small>Недавно смотрели</small><strong>${recentCount}</strong><span>на этом устройстве</span></article>
                <article><small>Объявления</small><strong>${ownListings.length}</strong><span>всего в аккаунте</span></article>
                <article><small>Успешные сделки</small><strong>${completed}</strong><span>по данным профиля</span></article>`;
        }
        const badges = document.getElementById("kuroHubAchievements");
        if (badges) {
            const favoriteDone = favoritesCount >= 3;
            const sellerDone = ownListings.some(item => item.status === "active");
            badges.innerHTML = `
                <article><b>✦</b><span><strong>Первый шаг</strong><small>Ты в KURO MARKET</small></span><em>ОТКРЫТО</em></article>
                <article><b>♡</b><span><strong>Коллекционер</strong><small>${Math.min(favoritesCount,3)} из 3 товаров в избранном</small></span><em>${favoriteDone ? "ОТКРЫТО" : "В ПРОЦЕССЕ"}</em></article>
                <article><b>♛</b><span><strong>Продавец</strong><small>Активное объявление</small></span><em>${sellerDone ? "ОТКРЫТО" : "В ПРОЦЕССЕ"}</em></article>
                <article><b>★</b><span><strong>Опытный участник</strong><small>Первая завершённая сделка</small></span><em>${completed > 0 ? "ОТКРЫТО" : "В ПРОЦЕССЕ"}</em></article>`;
        }
    } catch (_) {
        if (statsRoot) statsRoot.insertAdjacentHTML("beforeend", '<p class="kuro-hub-warning">Часть статистики временно недоступна. Остальные разделы работают.</p>');
    }
}
