const KURO15_KEY = "kuro_market_15_preferences_v1";
function kuro15Escape(value){return typeof escapeHTML==="function"?escapeHTML(String(value??"")):String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function kuro15Array(value){if(Array.isArray(value))return value;if(Array.isArray(value?.items))return value.items;if(Array.isArray(value?.orders))return value.orders;if(Array.isArray(value?.listings))return value.listings;return [];}
function kuro15GetLocal(key,fallback){try{const v=JSON.parse(localStorage.getItem(key)||"null");return v??fallback}catch(_){return fallback}}
function showKuro15(){
 const user=window.Telegram?.WebApp?.initDataUnsafe?.user||{};
 const app=document.getElementById("app");if(!app)return;
 app.innerHTML=`
 <main class="page kuro15-page">
  <header class="kuro15-hero"><div><small>KURO MARKET · ULTIMATE EVOLUTION</small><h1>KURO <span>15.0</span></h1><p>Твой единый центр управления покупками, продажами и аккаунтом.</p></div><button type="button" onclick="goHome()">← На главную</button></header>
  <section class="kuro15-welcome"><div class="kuro15-avatar">${user.photo_url?`<img src="${kuro15Escape(user.photo_url)}" alt="" onerror="this.style.display='none'">`:"♛"}</div><div><small>KURO MEMBER</small><b>${kuro15Escape(user.first_name||"Участник KURO")}</b><span>${user.username?"@"+kuro15Escape(user.username):"Личный кабинет"}</span></div><strong>15.0</strong></section>
  <nav class="kuro15-tabs" aria-label="Разделы KURO 15">
   <button class="active" data-tab="overview" onclick="showKuro15Tab('overview',this)">Обзор</button>
   <button data-tab="analytics" onclick="showKuro15Tab('analytics',this)">Аналитика</button>
   <button data-tab="collections" onclick="showKuro15Tab('collections',this)">Коллекции</button>
   <button data-tab="levels" onclick="showKuro15Tab('levels',this)">Уровни</button>
   <button data-tab="security" onclick="showKuro15Tab('security',this)">Защита</button>
  </nav>
  <div id="kuro15-content"><div class="kuro15-loading">Загружаем реальные данные аккаунта…</div></div>
  <p class="kuro15-disclaimer">Статистика отображает только данные, которые доступны через текущий API и каталог. Баланс, сообщения и платное продвижение не имитируются.</p>
 </main>`;
 showKuro15Tab("overview",document.querySelector(".kuro15-tabs [data-tab='overview']"));
}
async function showKuro15Tab(tab,button){
 const root=document.getElementById("kuro15-content");if(!root)return;
 document.querySelectorAll(".kuro15-tabs button").forEach(x=>x.classList.toggle("active",x.dataset.tab===tab));
 if(button)button.classList.add("active");
 const cached=window.kuro15Data||null;
 if(tab==="security"){
  root.innerHTML=`<section class="kuro15-panel"><small>ACCOUNT PROTECTION</small><h2>KURO SECURITY</h2><div class="kuro15-security-item"><b>Открывай только официальный Mini App</b><p>Запускай KURO MARKET из проверенного Telegram-бота и сверяй адрес приложения.</p></div><div class="kuro15-security-item"><b>Не передавай коды и пароли</b><p>Сотрудникам, продавцам и покупателям не нужны коды входа или пароль от Telegram.</p></div><div class="kuro15-security-item"><b>Проверяй сделку до подтверждения</b><p>Сверяй название цифрового товара, условия передачи и профиль второй стороны.</p></div><div class="kuro15-security-item"><b>Включи защиту Telegram</b><p>Используй двухэтапную аутентификацию и не переходи по подозрительным ссылкам.</p></div><p class="kuro15-note">Этот раздел содержит рекомендации и не означает, что KURO получил доступ к настройкам безопасности Telegram.</p></section>`;return;
 }
 if(tab==="collections"){
  const fav=typeof favorites!=="undefined"&&Array.isArray(favorites)?favorites:[];
  const recent=typeof getRecentListingIds==="function"?getRecentListingIds():[];
  const all=typeof listings!=="undefined"&&Array.isArray(listings)?listings:[];
  const favItems=all.filter(x=>fav.map(Number).includes(Number(x.id)));
  const recentItems=all.filter(x=>recent.map(Number).includes(Number(x.id)));
  const render=(items)=>items.length?items.map(x=>`<button class="kuro15-listing" onclick="showProduct(${Number(x.id)})"><span><b>${kuro15Escape(x.title||"Цифровой товар")}</b><small>${kuro15Escape(x.category||"Объявление")}</small></span><strong>${kuro15Escape(x.price??"Цена не указана")} →</strong></button>`).join(""):'<p class="kuro15-empty">Пока нет доступных объявлений в этой подборке.</p>';
  root.innerHTML=`<section class="kuro15-panel"><small>YOUR PERSONAL COLLECTIONS</small><h2>Мои коллекции</h2><div class="kuro15-collection-head"><b>♡ Избранное</b><span>${fav.length}</span></div>${render(favItems)}<div class="kuro15-collection-head"><b>◷ Недавно просмотренные</b><span>${recent.length}</span></div>${render(recentItems)}<p class="kuro15-note">Подборки используют сохранённые на этом устройстве ID и объявления, доступные в текущем каталоге.</p></section>`;return;
 }
 if(tab==="levels"){
  root.innerHTML='<section class="kuro15-panel"><small>KURO MEMBER PROGRESSION</small><h2>Загружаем достижения…</h2></section>';
  const data=await kuro15LoadData();
  const profile=data.profile||{};
  const fav=typeof favorites!=="undefined"&&Array.isArray(favorites)?favorites.length:0;
  const listingsCount=data.listings.length;
  const deals=Number(profile.completed_deals??profile.completedDeals??0)||0;
  const reviews=Number(profile.review_count??profile.reviews_count??0)||0;
  const milestones=[["Первое объявление","Опубликуй своё первое объявление",listingsCount>0],["Коллекционер","Добавь минимум 3 товара в избранное",fav>=3],["Первая завершённая сделка","Заверши первую сделку",deals>=1],["Надёжный участник","Получи первый отзыв",reviews>=1]];
  root.innerHTML=`<section class="kuro15-panel"><small>KURO MEMBER PROGRESSION</small><h2>Твой прогресс</h2><p>Достижения открываются по фактическим действиям. Фиктивных XP, рейтингов и платных уровней нет.</p><div class="kuro15-milestones">${milestones.map((m,i)=>`<article class="${m[2]?"is-done":""}"><span>${m[2]?"✓":"◇"}</span><div><b>${m[0]}</b><small>${m[1]}</small></div><strong>${m[2]?"Выполнено":"В процессе"}</strong></article>`).join("")}</div><p class="kuro15-note">Часть достижений зависит от того, какие поля возвращает серверный профиль.</p></section>`;return;
 }
 if(tab==="analytics"||tab==="overview"){
  root.innerHTML='<section class="kuro15-panel"><small>LIVE ACCOUNT OVERVIEW</small><h2>Получаем данные…</h2></section>';
  const data=await kuro15LoadData();
  const fav=typeof favorites!=="undefined"&&Array.isArray(favorites)?favorites.length:0;
  const recent=typeof getRecentListingIds==="function"?getRecentListingIds().length:0;
  const profile=data.profile||{};
  const completed=Number(profile.completed_deals??profile.completedDeals??0)||0;
  const rating=profile.average_rating??profile.rating;
  const errors=data.errors;
  const stats=[["Объявления",data.listings.length],["Продажи",data.sales.length],["Покупки",data.orders.length],["Избранное",fav],["Просмотры",recent],["Завершено сделок",completed]];
  root.innerHTML=`<section class="kuro15-panel"><small>${tab==="analytics"?"KURO ANALYTICS":"COMMAND CENTER"}</small><h2>${tab==="analytics"?"Статистика аккаунта":"Всё под контролем"}</h2><div class="kuro15-stats">${stats.map(s=>`<article><small>${s[0]}</small><b>${s[1]}</b></article>`).join("")}</div>${rating!==undefined?`<div class="kuro15-rating"><span>Средний рейтинг продавца</span><b>★ ${kuro15Escape(rating)}</b></div>`:""}${errors.length?`<p class="kuro15-warning">Не все данные удалось загрузить (${errors.length} запрос(а)). Показаны только успешно полученные данные.</p>`:""}<button class="kuro15-refresh" onclick="showKuro15Tab('${tab}')">↻ Обновить данные</button></section>
  <section class="kuro15-panel"><small>QUICK ACTIONS</small><h2>Быстрый доступ</h2><div class="kuro15-actions"><button onclick="showCreateListing()">＋ Создать объявление</button><button onclick="showMyOrders()">▤ Мои покупки</button><button onclick="showSellerOrders()">↗ Мои продажи</button><button onclick="showKuroTrust()">★ Репутация</button><button onclick="showKuroNotifications()">♧ Уведомления</button><button onclick="showKuroActivity()">◷ История действий</button></div></section>`;
 }
}
async function kuro15LoadData(){
 if(window.kuro15Data)return window.kuro15Data;
 const tasks=[apiRequest("/my-listings"),apiRequest("/seller-orders"),apiRequest("/orders"),apiRequest("/seller-profile")];
 const results=await Promise.allSettled(tasks);
 const errors=results.filter(x=>x.status==="rejected");
 const val=i=>results[i].status==="fulfilled"?results[i].value:null;
 const data={listings:kuro15Array(val(0)),sales:kuro15Array(val(1)),orders:kuro15Array(val(2)),profile:val(3)||{},errors};
 window.kuro15Data=data;return data;
}
