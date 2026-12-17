function showKuroSafeDeal() {
    const app = document.getElementById("app");
    if (!app) return;

    app.innerHTML = `
        <main class="page kuro-safe-page">
            <header class="kuro-safe-header">
                <button type="button" onclick="goHome()">← Назад</button>
                <div class="logo">KURO<span>.</span>MARKET</div>
            </header>

            <section class="kuro-safe-hero">
                <span class="kuro-safe-eyebrow">KURO MARKET 17.0 · BUYER PROTECTION</span>
                <div class="kuro-safe-emblem" aria-hidden="true">盾</div>
                <h1>SAFE <span>DEAL</span></h1>
                <p>Короткий чек-лист перед покупкой и продажей цифровых товаров.</p>
                <div class="kuro-safe-status"><i></i> Памятка по безопасным сделкам</div>
            </section>

            <section class="kuro-safe-section">
                <div class="kuro-safe-section-title"><small>ПЕРЕД ПОКУПКОЙ</small><h2>Проверь предложение</h2></div>
                <article class="kuro-safe-card"><b>01</b><div><h3>Изучи описание</h3><p>Уточни, что именно передаётся, в каком состоянии товар и какие условия указал продавец.</p></div></article>
                <article class="kuro-safe-card"><b>02</b><div><h3>Проверь продавца</h3><p>Посмотри доступные отзывы и историю сделок. Отзывы помогают сориентироваться, но не дают абсолютной гарантии.</p></div></article>
                <article class="kuro-safe-card"><b>03</b><div><h3>Не торопись</h3><p>Не соглашайся на давление, подозрительные ссылки или просьбы продолжить сделку вне официального интерфейса.</p></div></article>
            </section>

            <section class="kuro-safe-section">
                <div class="kuro-safe-section-title"><small>ЗАЩИТА АККАУНТА</small><h2>Никому не передавай</h2></div>
                <div class="kuro-safe-warning"><span>!</span><div><h3>Коды и пароли — только твои</h3><p>Никогда не отправляй коды входа Telegram, пароли, резервные коды или QR-коды авторизации. Даже если собеседник представляется поддержкой.</p></div></div>
                <div class="kuro-safe-warning"><span>!</span><div><h3>Не переходи по случайным ссылкам</h3><p>Открывай Telegram и его платёжные окна самостоятельно. Не устанавливай неизвестные приложения и файлы ради сделки.</p></div></div>
            </section>

            <section class="kuro-safe-section">
                <div class="kuro-safe-section-title"><small>ОПЛАТА И ПЕРЕДАЧА</small><h2>Фиксируй условия</h2></div>
                <article class="kuro-safe-card"><b>04</b><div><h3>Платёж — только штатным способом</h3><p>Если оплата Telegram Stars доступна, используй только официальный счёт внутри Telegram. Не отправляй деньги на личные карты или кошельки по просьбе незнакомцев.</p></div></article>
                <article class="kuro-safe-card"><b>05</b><div><h3>Проверь передачу товара</h3><p>До подтверждения заказа убедись, что цифровой товар действительно передан и соответствует описанию. Для NFT и имён проверь правила официальной платформы.</p></div></article>
            </section>

            <section class="kuro-safe-footer">
                <strong>KURO SAFE DEAL</strong>
                <p>Эта памятка помогает заметить риски, но не является гарантией сделки или подтверждением подлинности товара.</p>
                <button type="button" onclick="goHome()">Вернуться в KURO MARKET <span>→</span></button>
            </section>
        </main>
    `;
    window.scrollTo({ top: 0, behavior: "smooth" });
}
