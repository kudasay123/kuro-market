async function showKuroTrust() {
    const user = tg.initDataUnsafe?.user;
    const app = document.getElementById("app");
    if (!app) return;

    app.innerHTML = `
        <main class="page kuro-trust-page">
            <header class="kuro-trust-header">
                <div><small>KURO MARKET / TRUST CENTER</small><h1>KURO <span>TRUST</span></h1><p>Прозрачная репутация на основе завершённых сделок и отзывов.</p></div>
                <button onclick="goHome()">← Назад</button>
            </header>
            <section class="kuro-trust-intro">
                <div class="kuro-trust-avatar">${user?.photo_url ? `<img src="${escapeHTML(user.photo_url)}" alt="" onerror="this.style.display='none'">` : "♛"}</div>
                <div><small>ВАША РЕПУТАЦИЯ</small><strong>${escapeHTML(user?.first_name || "Участник KURO")}</strong><span>${user?.username ? "@" + escapeHTML(user.username) : "KURO MEMBER"}</span></div>
            </section>
            <section class="kuro-trust-metrics" id="kuroTrustMetrics">
                <article><small>Рейтинг</small><strong>—</strong><span>загрузка</span></article>
                <article><small>Отзывы</small><strong>—</strong><span>загрузка</span></article>
                <article><small>Сделки</small><strong>—</strong><span>загрузка</span></article>
                <article><small>Объявления</small><strong>—</strong><span>загрузка</span></article>
            </section>
            <section class="kuro-trust-section">
                <div class="kuro-trust-section-title"><small>COMMUNITY FEEDBACK</small><h2>Последние отзывы</h2></div>
                <div id="kuroTrustReviews" class="kuro-trust-reviews"><p>Загружаем отзывы...</p></div>
            </section>
            <section class="kuro-trust-section">
                <div class="kuro-trust-section-title"><small>SAFETY FIRST</small><h2>Как читать репутацию</h2></div>
                <div class="kuro-trust-guides">
                    <article><b>★</b><span><strong>Рейтинг</strong><small>Средняя оценка по опубликованным отзывам.</small></span></article>
                    <article><b>✓</b><span><strong>Завершённые сделки</strong><small>Учитываются только сделки со статусом «Завершён».</small></span></article>
                    <article><b>⌕</b><span><strong>Проверяйте детали</strong><small>Читайте описание лота и отзывы до оформления заказа.</small></span></article>
                </div>
            </section>
            <p class="kuro-trust-note">Показатели загружаются из профиля KURO. Рейтинг и отзывы не являются гарантией сделки или официальной проверкой личности.</p>
        </main>
    `;

    const metrics = document.getElementById("kuroTrustMetrics");
    const reviewsRoot = document.getElementById("kuroTrustReviews");
    try {
        const data = await apiRequest("/seller-profile");
        if (!metrics || !reviewsRoot) return;
        const rating = data.average_rating == null ? "—" : Number(data.average_rating).toFixed(2);
        metrics.innerHTML = `
            <article><small>Рейтинг</small><strong>${escapeHTML(rating)}</strong><span>из 5.00</span></article>
            <article><small>Отзывы</small><strong>${Number(data.review_count) || 0}</strong><span>опубликовано</span></article>
            <article><small>Сделки</small><strong>${Number(data.completed_deals) || 0}</strong><span>завершено</span></article>
            <article><small>Объявления</small><strong>${Number(data.active_listings) || 0}</strong><span>активно</span></article>`;
        const reviews = Array.isArray(data.reviews) ? data.reviews : [];
        reviewsRoot.innerHTML = reviews.length ? reviews.slice(0, 12).map(review => {
            const stars = Math.max(0, Math.min(5, Number(review.rating) || 0));
            return `<article class="kuro-trust-review">
                <div class="kuro-trust-review-top"><strong>${"★".repeat(stars)}<span>${"☆".repeat(5-stars)}</span></strong><small>${escapeHTML(review.created_at || "Дата не указана")}</small></div>
                <p>${escapeHTML(review.comment || "Покупатель оставил оценку без комментария.")}</p>
            </article>`;
        }).join("") : '<div class="kuro-trust-empty">Пока нет отзывов. Они появятся после завершённых сделок.</div>';
    } catch (error) {
        if (metrics) metrics.innerHTML = '<div class="kuro-trust-empty">Не удалось загрузить показатели.</div>';
        if (reviewsRoot) reviewsRoot.innerHTML = `<div class="kuro-trust-empty">${escapeHTML(error.message || "Отзывы временно недоступны.")}<button onclick="showKuroTrust()">Повторить</button></div>`;
    }
}
