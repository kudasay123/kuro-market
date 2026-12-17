const KURO_ULTRA_KEY = "kuro_ultra_preferences_v1";
function getKuroUltraPrefs(){try{return JSON.parse(localStorage.getItem(KURO_ULTRA_KEY)||"{}")}catch(_){return{}}}
function saveKuroUltraPrefs(prefs){localStorage.setItem(KURO_ULTRA_KEY,JSON.stringify(prefs))}
function showKuroUltra(){
 const user=window.Telegram?.WebApp?.initDataUnsafe?.user||{};
 const prefs=getKuroUltraPrefs();
 document.body.classList.toggle("kuro-ultra-compact",!!prefs.compact);
 document.body.classList.toggle("kuro-ultra-no-motion",prefs.motion===false);
 const app=document.getElementById("app");
 if(!app)return;
 app.innerHTML=`
 <main class="page kuro-ultra-page">
  <header class="kuro-ultra-hero"><div><small>KURO MARKET / MEGA EXPERIENCE</small><h1>KURO <span>ULTRA</span></h1><p>Твоя расширенная панель управления маркетплейсом.</p></div><button type="button" onclick="goHome()">← Назад</button></header>
  <section class="kuro-ultra-command"><div><small>KURO MEGA UPDATE 10.0</small><h2>Твой цифровой штаб</h2><p>Покупки, продажи, репутация и инструменты — в одном центре.</p></div><div class="kuro-ultra-command-actions"><button onclick="showKuroUltraSection('buyer')">ПОКУПКИ</button><button onclick="showKuroUltraSection('seller')">ПРОДАЖИ</button><button onclick="showKuroUltraSection('tools')">ВСЕ ИНСТРУМЕНТЫ</button></div></section>
  <section class="kuro-ultra-member"><div class="kuro-ultra-avatar">${user.photo_url?`<img src="${escapeHTML(user.photo_url)}" alt="" onerror="this.style.display='none'">`:"♛"}</div><div><small>KURO MEMBER</small><strong>${escapeHTML(user.first_name||"Участник KURO")}</strong><span>${user.username?"@"+escapeHTML(user.username):"Личный кабинет"}</span></div><b>ULTRA</b></section>
  <section class="kuro-ultra-grid">
   <button onclick="showKuroUltraSection('overview')"><b>⌂</b><strong>Обзор</strong><small>Сводка аккаунта</small></button>
   <button onclick="showKuroUltraSection('analytics')"><b>▥</b><strong>Аналитика</strong><small>Твои показатели</small></button>
   <button onclick="showKuroUltraSection('buyer')"><b>♡</b><strong>Покупки</strong><small>Заказы и избранное</small></button>
   <button onclick="showKuroUltraSection('seller')"><b>♛</b><strong>Продажи</strong><small>Объявления и заказы</small></button>
   <button onclick="showKuroUltraSection('tools')"><b>✦</b><strong>Все инструменты</strong><small>Центры KURO</small></button>
   <button onclick="showKuroUltraSection('collections')"><b>◇</b><strong>Коллекции</strong><small>Избранное и просмотры</small></button>
   <button onclick="showKuroUltraSection('boost')"><b>↗</b><strong>BOOST CENTER</strong><small>Рост объявлений</small></button>
   <button onclick="showKuroUltraSection('wallet')"><b>◈</b><strong>История операций</strong><small>Статусы заказов</small></button>
   <button onclick="showKuroUltraSection('settings')"><b>⚙</b><strong>Настройки</strong><small>Персонализация</small></button>
   <button onclick="showKuroUltraSection('security')"><b>♢</b><strong>Безопасность</strong><small>Полезные проверки</small></button>
  </section>
  <div id="kuroUltraContent" class="kuro-ultra-content"><div class="kuro-ultra-panel"><small>WELCOME TO ULTRA</small><h2>Всё важное — в одном месте</h2><p>Выбери раздел выше. Настройки и подборки сохраняются на этом устройстве.</p><div class="kuro-ultra-shortcuts"><button onclick="showKuroHub()">KURO HUB →</button><button onclick="showKuroTrust()">KURO TRUST →</button><button onclick="showKuroNotifications()">Уведомления →</button><button onclick="showKuroActivity()">Активность →</button></div></div></div>
  <p class="kuro-ultra-note">Показатели рассчитываются по доступным данным аккаунта. Баланс и платежи не имитируются: реальные финансовые операции здесь пока не подключены.</p>
 </main>`;
}
async function showKuroUltraSection(section){
 const root=document.getElementById("kuroUltraContent");if(!root)return;
 const prefs=getKuroUltraPrefs();
 if(section==="overview"){
  const fav=typeof favorites!=="undefined"&&Array.isArray(favorites)?favorites.length:0;
  const recent=typeof getRecentListingIds==="function"?getRecentListingIds().length:0;
  root.innerHTML=`<section class="kuro-ultra-panel"><small>MEGA CONTROL CENTER</small><h2>Обзор аккаунта</h2><p>Быстрый доступ к главным действиям и разделам KURO.</p><div class="kuro-ultra-metrics"><article><small>Избранное</small><b>${fav}</b></article><article><small>Недавно просмотрено</small><b>${recent}</b></article></div><div class="kuro-ultra-shortcuts"><button onclick="showKuroUltraSection('buyer')">Покупательский центр →</button><button onclick="showKuroUltraSection('seller')">Центр продавца →</button><button onclick="showKuroUltraSection('tools')">Открыть все инструменты →</button><button onclick="showKuroUltraSection('analytics')">Моя аналитика →</button></div></section>`;return;
 }
 if(section==="buyer"){
  root.innerHTML=`<section class="kuro-ultra-panel"><small>BUYER WORKSPACE</small><h2>Центр покупателя</h2><p>Всё для поиска и контроля покупок.</p><div class="kuro-ultra-tools-grid"><button onclick="goHome()">⌂<b>Открыть каталог</b><small>Найти цифровые товары</small></button><button onclick="showFavorites()">♡<b>Избранное</b><small>Сохранённые объявления</small></button><button onclick="showMyOrders()">▤<b>Мои заказы</b><small>Проверить статусы</small></button><button onclick="showKuroSearches()">⌕<b>Сохранённые поиски</b><small>Быстрые фильтры</small></button><button onclick="showKuroActivity()">◷<b>История активности</b><small>События аккаунта</small></button><button onclick="showKuroNotifications()">♧<b>Уведомления</b><small>Новые события</small></button></div></section>`;return;
 }
 if(section==="seller"){
  root.innerHTML=`<section class="kuro-ultra-panel"><small>SELLER WORKSPACE</small><h2>Центр продавца</h2><p>Инструменты для управления цифровыми объявлениями и заказами.</p><div class="kuro-ultra-tools-grid"><button onclick="showSellerDashboard()">♛<b>Кабинет продавца</b><small>Показатели и управление</small></button><button onclick="showCreateListing()">＋<b>Создать объявление</b><small>Добавить новый лот</small></button><button onclick="showMyListings()">▣<b>Мои объявления</b><small>Изменить или скрыть лот</small></button><button onclick="showSellerOrders()">↗<b>Мои продажи</b><small>Заказы покупателей</small></button><button onclick="showKuroTrust()">★<b>KURO TRUST</b><small>Репутация и отзывы</small></button><button onclick="showKuroUltraSection('boost')">⚡<b>BOOST CENTER</b><small>Чек-лист качества лотов</small></button></div></section>`;return;
 }
 if(section==="tools"){
  root.innerHTML=`<section class="kuro-ultra-panel"><small>KURO TOOLBOX</small><h2>Все инструменты</h2><p>Открой нужный центр KURO в одно касание.</p><div class="kuro-ultra-tools-grid"><button onclick="showKuroHub()">✦<b>KURO HUB</b><small>Профиль и достижения</small></button><button onclick="showKuroTrust()">★<b>KURO TRUST</b><small>Рейтинг и отзывы</small></button><button onclick="showKuroNotifications()">♧<b>NOTIFICATIONS</b><small>Центр уведомлений</small></button><button onclick="showKuroActivity()">◷<b>ACTIVITY</b><small>Лента событий</small></button><button onclick="showKuroSearches()">⌕<b>KURO SEARCH</b><small>Сохранённые поиски</small></button><button onclick="showKuroUltraSection('analytics')">▥<b>Аналитика</b><small>Статистика аккаунта</small></button><button onclick="showKuroUltraSection('settings')">⚙<b>Настройки</b><small>Персонализация</small></button><button onclick="showKuroUltraSection('security')">♢<b>Безопасность</b><small>Защита аккаунта</small></button></div></section>`;return;
 }
 if(section==="settings"){
  root.innerHTML=`<section class="kuro-ultra-panel"><small>PERSONAL CONTROL</small><h2>Настройки KURO</h2><p>Предпочтения сохраняются только на этом устройстве.</p>
   <label class="kuro-ultra-setting"><span><b>Компактный интерфейс</b><small>Уменьшить визуальные отступы</small></span><input type="checkbox" ${prefs.compact?"checked":""} onchange="setKuroUltraPref('compact',this.checked)"></label>
   <label class="kuro-ultra-setting"><span><b>Анимации интерфейса</b><small>Включить плавные эффекты</small></span><input type="checkbox" ${prefs.motion!==false?"checked":""} onchange="setKuroUltraPref('motion',this.checked)"></label>
   <label class="kuro-ultra-setting"><span><b>Подтверждение действий</b><small>Показывать дополнительное подтверждение перед локальной очисткой</small></span><input type="checkbox" ${prefs.confirm!==false?"checked":""} onchange="setKuroUltraPref('confirm',this.checked)"></label>
   <button class="kuro-ultra-action" onclick="showKuroUltra()">Сохранить и вернуться</button></section>`;
  return;
 }
 if(section==="collections"){
  const fav=typeof favorites!=="undefined"&&Array.isArray(favorites)?favorites:[];
  const recent=typeof getRecentListingIds==="function"?getRecentListingIds():[];
  const favItems=(typeof listings!=="undefined"?listings:[]).filter(x=>fav.includes(Number(x.id)));
  const recentItems=(typeof listings!=="undefined"?listings:[]).filter(x=>recent.includes(Number(x.id)));
  const render=(items)=>items.length?items.map(x=>`<button class="kuro-ultra-listing" onclick="showProduct(${Number(x.id)})"><span>${escapeHTML(x.title||"Объявление")}</span><b>${escapeHTML(x.price||"Цена не указана")} →</b></button>`).join(""):'<p class="kuro-ultra-muted">Пока здесь пусто.</p>';
  root.innerHTML=`<section class="kuro-ultra-panel"><small>YOUR COLLECTIONS</small><h2>Мои подборки</h2><h3>Избранное · ${fav.length}</h3>${render(favItems)}<h3>Недавно просмотренные · ${recent.length}</h3>${render(recentItems)}<p class="kuro-ultra-muted">Список строится из объявлений, доступных в текущем каталоге.</p></section>`;return;
 }
 if(section==="boost"){
  const tasks=[["Добавь понятное название","Название должно точно описывать цифровой товар."],["Заполни описание","Укажи важные характеристики и условия передачи."],["Проверь цену и категорию","Проверь, что категория и цена соответствуют лоту."],["Поддерживай актуальность","Скрывай или обновляй уже недоступные объявления."],["Работай над репутацией","Отвечай по сделкам и проси честный отзыв после завершения."]];
  const done=Array.isArray(prefs.boostDone)?prefs.boostDone:[];
  root.innerHTML=`<section class="kuro-ultra-panel"><small>LISTING GROWTH</small><h2>KURO BOOST CENTER</h2><p>Практический чек-лист качества объявлений. Это не платное продвижение и не обещание просмотров.</p>${tasks.map((t,i)=>`<label class="kuro-ultra-check"><input type="checkbox" ${done.includes(i)?"checked":""} onchange="toggleKuroBoostTask(${i},this.checked)"><span><b>${t[0]}</b><small>${t[1]}</small></span></label>`).join("")}<div class="kuro-ultra-progress"><span style="width:${done.length/tasks.length*100}%"></span></div><small>${done.length} из ${tasks.length} пунктов выполнено</small></section>`;return;
 }
 if(section==="security"){
  root.innerHTML=`<section class="kuro-ultra-panel"><small>ACCOUNT SAFETY</small><h2>KURO SECURITY</h2><div class="kuro-ultra-info"><b>Проверяй адрес Mini App</b><p>Открывай маркет только из официального бота и проверяй домен перед вводом данных.</p></div><div class="kuro-ultra-info"><b>Никому не передавай коды</b><p>Не отправляй коды входа, пароли и личные данные продавцам или покупателям.</p></div><div class="kuro-ultra-info"><b>Проверяй условия сделки</b><p>До подтверждения внимательно сверяй товар, продавца и условия передачи.</p></div><div class="kuro-ultra-info"><b>Защита аккаунта Telegram</b><p>Используй двухэтапную проверку Telegram и не входи по подозрительным ссылкам.</p></div></section>`;return;
 }
 if(section==="wallet"){
  root.innerHTML=`<section class="kuro-ultra-panel"><small>ORDER LEDGER</small><h2>История заказов</h2><p>Здесь пока доступен переход к истории заказов и событий. Баланс, вывод средств и денежные операции не подключены.</p><div class="kuro-ultra-shortcuts"><button onclick="showKuroActivity()">Открыть KURO ACTIVITY →</button><button onclick="showMyOrders()">Мои покупки →</button><button onclick="showSellerOrders()">Мои продажи →</button></div></section>`;return;
 }
 if(section==="analytics"){
  root.innerHTML='<section class="kuro-ultra-panel"><small>ACCOUNT INSIGHTS</small><h2>Загружаем аналитику...</h2></section>';
  const results=await Promise.allSettled([apiRequest("/my-listings"),apiRequest("/seller-orders"),apiRequest("/orders")]);
  const data=results.map(r=>r.status==="fulfilled"?(Array.isArray(r.value)?r.value:(r.value?.items||r.value?.orders||[])):[]);
  const listingCount=data[0].length, salesCount=data[1].length, purchaseCount=data[2].length;
  const errors=results.filter(r=>r.status==="rejected").length;
  root.innerHTML=`<section class="kuro-ultra-panel"><small>ACCOUNT INSIGHTS</small><h2>Твоя аналитика</h2><div class="kuro-ultra-metrics"><article><small>Мои объявления</small><b>${listingCount}</b></article><article><small>Продажи</small><b>${salesCount}</b></article><article><small>Покупки</small><b>${purchaseCount}</b></article><article><small>Избранное</small><b>${(typeof favorites!=="undefined"&&Array.isArray(favorites)?favorites.length:0)}</b></article></div>${errors?`<p class="kuro-ultra-muted">Часть данных недоступна (${errors}/3 запросов). Обнови раздел позже.</p>`:""}<button class="kuro-ultra-action" onclick="showKuroUltraSection('analytics')">Обновить данные</button></section>`;
 }
}
function setKuroUltraPref(key,value){const p=getKuroUltraPrefs();p[key]=value;saveKuroUltraPrefs(p);document.body.classList.toggle("kuro-ultra-compact",!!p.compact);document.body.classList.toggle("kuro-ultra-no-motion",p.motion===false)}
function toggleKuroBoostTask(index,checked){const p=getKuroUltraPrefs();const done=Array.isArray(p.boostDone)?p.boostDone:[];p.boostDone=checked?[...new Set([...done,index])]:done.filter(x=>x!==index);saveKuroUltraPrefs(p);showKuroUltraSection("boost")}
