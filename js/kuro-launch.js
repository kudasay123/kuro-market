function showKuroLaunchCenter() {
    const app = document.getElementById("app");
    if (!app) return;
    app.innerHTML = `
      <main class="page kuro-launch-page">
        <header class="kuro-launch-header">
          <div><small>KURO MARKET / PRE-LAUNCH 23.0</small><h1>LAUNCH <span>CENTER</span></h1><p>Короткий гид перед первой покупкой или продажей.</p></div>
          <button type="button" onclick="goHome()">← Назад</button>
        </header>
        <section class="kuro-launch-status">
          <span class="kuro-launch-status-icon">✦</span>
          <div><small>ТЕКУЩИЙ ЭТАП</small><strong>Предзапуск · версия 23.0</strong><p>Мы готовим финальную проверку перед открытием общего доступа. Не считай тестовые функции полноценными платёжными сервисами.</p></div>
        </section>
        <section class="kuro-launch-section">
          <div class="kuro-launch-kicker">01 / ПОКУПАТЕЛЮ</div><h2>Как покупать</h2>
          <div class="kuro-launch-steps">
            <article><b>1</b><span><strong>Выбери объявление</strong><small>Проверь категорию, описание, цену и количество.</small></span></article>
            <article><b>2</b><span><strong>Изучи продавца</strong><small>Открой KURO TRUST, посмотри отзывы и завершённые сделки.</small></span></article>
            <article><b>3</b><span><strong>Следуй официальному процессу</strong><small>Оформляй заказ только внутри Mini App и только если приложение показывает доступный официальный способ оплаты.</small></span></article>
            <article><b>4</b><span><strong>Проверь результат</strong><small>Не подтверждай завершение, пока не получил то, о чём договорились.</small></span></article>
          </div>
          <button class="kuro-launch-action" type="button" onclick="showKuroBuyerCenter()">Открыть центр покупателя →</button>
        </section>
        <section class="kuro-launch-section">
          <div class="kuro-launch-kicker">02 / ПРОДАВЦУ</div><h2>Как продавать</h2>
          <div class="kuro-launch-steps">
            <article><b>1</b><span><strong>Подай заявку продавца</strong><small>Если требуется, дождись одобрения аккаунта.</small></span></article>
            <article><b>2</b><span><strong>Создай точное объявление</strong><small>Укажи реальный товар, корректную категорию, цену в Stars и понятные условия передачи.</small></span></article>
            <article><b>3</b><span><strong>Следи за заказами</strong><small>Обрабатывай новые заказы и обновляй статус только по факту.</small></span></article>
          </div>
          <button class="kuro-launch-action" type="button" onclick="showCreateListing()">Создать объявление →</button>
        </section>
        <section class="kuro-launch-section kuro-launch-warning">
          <div class="kuro-launch-kicker">03 / ПЛАТЕЖИ И БАЛАНС</div><h2>Важная информация</h2>
          <ul>
            <li>Telegram Stars — основной планируемый способ оплаты цифровых товаров. Доступность покупки зависит от включённого сервером checkout.</li>
            <li>Оплата банковской картой/UAH и TON не должна считаться доступной, пока официальный платёжный процесс не подключён и не проверен.</li>
            <li>Цифра «—» в кошельке означает, что денежный баланс не предоставляется этим экраном. Не отправляй деньги на личные реквизиты продавцов от имени KURO.</li>
            <li>KURO Points — бонусные баллы программы, не деньги: они не имеют денежной стоимости, не выводятся и не переводятся.</li>
          </ul>
        </section>
        <section class="kuro-launch-section">
          <div class="kuro-launch-kicker">04 / БЕЗОПАСНОСТЬ</div><h2>Защити аккаунт и сделку</h2>
          <ul>
            <li>Никому не передавай пароль, коды входа, Telegram-коды или коды подтверждения.</li>
            <li>Не покупай и не продавай доступ к чужим аккаунтам. Для SIM/eSIM никогда не передавай коды подтверждения.</li>
            <li>Не переходи по подозрительным ссылкам и не соглашайся на оплату вне официального интерфейса.</li>
            <li>Рейтинг и отзывы помогают оценить продавца, но не являются гарантией сделки или проверкой личности.</li>
            <li>Если что-то выглядит подозрительно, останови сделку и сохрани сведения о заказе.</li>
          </ul>
          <button class="kuro-launch-action secondary" type="button" onclick="showKuroTrust()">Проверить репутацию →</button>
          <button class="kuro-launch-action secondary" type="button" onclick="showKuroSafeDeal()">Открыть SAFE DEAL →</button>
        </section>
        <p class="kuro-launch-footnote">KURO MARKET — цифровая площадка. Наличие раздела или кнопки не означает, что соответствующая услуга, оплата или защита сделки уже активирована. Проверяй фактический статус внутри приложения.</p>
      </main>`;
    window.scrollTo(0, 0);
}
