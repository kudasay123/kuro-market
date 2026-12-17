/* KURO WALLET — honest balance UI, pending a server-side ledger */
function showKuroWallet(){
 const app=document.getElementById("app");if(!app)return;
 app.innerHTML=`
 <main class="page kuro-wallet-page">
  <header class="kuro-wallet-header"><div class="logo">KURO<span>.</span>MARKET</div><button type="button" onclick="goHome()">← Назад</button></header>
  <section class="kuro-wallet-hero">
   <small>KURO WALLET · ЛИЧНЫЙ СЧЁТ</small>
   <h1>Мой баланс</h1>
   <div class="kuro-wallet-amount">— <span>⭐</span></div>
   <b class="kuro-wallet-status">Внутренний кошелёк пока не подключён</b>
   <p>Мы пока не ведём отдельный денежный счёт пользователей, поэтому здесь не показывается выдуманная сумма.</p>
  </section>
  <section class="kuro-wallet-panel">
   <small>ВОЗМОЖНОСТИ КОШЕЛЬКА</small>
   <h2>Что появится после подключения</h2>
   <div class="kuro-wallet-feature"><span>＋</span><div><b>Пополнение</b><p>Зачисление средств с подтверждением сервера.</p></div><em>Скоро</em></div>
   <div class="kuro-wallet-feature"><span>↗</span><div><b>Поступления</b><p>История подтверждённых начислений за сделки.</p></div><em>Скоро</em></div>
   <div class="kuro-wallet-feature"><span>↘</span><div><b>Списания и возвраты</b><p>Отдельный журнал покупок, возвратов и корректировок.</p></div><em>Скоро</em></div>
   <div class="kuro-wallet-feature"><span>⇧</span><div><b>Вывод средств</b><p>Только после настройки проверенной платёжной системы.</p></div><em>Скоро</em></div>
  </section>
  <section class="kuro-wallet-panel">
   <small>ВАЖНО</small><h2>Платежи KURO</h2>
   <p>Сейчас внутренний баланс, пополнение и вывод не активны. Telegram Stars — отдельный способ оплаты в Telegram; приложение не может прочитать баланс Stars пользователя.</p>
   <p class="kuro-wallet-note">Оплата в KURO остаётся выключенной, пока оператор не завершит настройку и проверку платёжной системы.</p>
  </section>
 </main>`;
}
