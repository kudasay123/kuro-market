function getSellCategoryLabel(value){
 const labels={
  stars:"⭐ Telegram Stars",
  nft:"💎 NFT",
  usernames:"＠ Юзернеймы",
  numbers:"📱 Номера"
 };
 return labels[value]||"Категория";
}

function selectSellCategory(value){
 document.getElementById("sellCategory").value=value;
 document.querySelectorAll(".sell-category-card").forEach(card=>{
  const active=card.dataset.category===value;
  card.classList.toggle("is-active",active);
 });
 renderSellFields(value);
}

function renderSellFields(category){
 const fields=document.getElementById("sellFields");
 if(!fields) return;

 const inputStyle="width:100%;box-sizing:border-box;padding:13px;background:#101010;color:white;border:1px solid #393939;border-radius:10px";
 const labelStyle="display:block;margin:16px 0 7px;color:#aaa;font-size:13px";

 let html="";
 if(category==="stars"){
  html=`
   <label style="${labelStyle}">Количество Stars в одном лоте</label>
   <select id="sellAmount" style="${inputStyle}">
    <option value="50">50 Stars</option>
    <option value="100">100 Stars</option>
    <option value="250">250 Stars</option>
    <option value="500">500 Stars</option>
    <option value="1000">1000 Stars</option>
    <option value="custom">Другое количество</option>
   </select>
   <input id="sellCustomAmount" type="number" min="1" placeholder="Сколько Stars" style="${inputStyle};margin-top:8px;display:none">
   <label style="${labelStyle}">Количество доступных лотов</label>
   <input id="sellQuantity" type="number" min="1" max="100000" value="1" style="${inputStyle}">
  `;
 }else if(category==="nft"){
  html=`
   <label style="${labelStyle}">Коллекция</label>
   <input id="sellCollection" maxlength="100" placeholder="Название коллекции" style="${inputStyle}">
   <label style="${labelStyle}">Название или ID NFT</label>
   <input id="sellItem" maxlength="100" placeholder="Название или номер предмета" style="${inputStyle}">
  `;
 }else if(category==="usernames"){
  html=`
   <label style="${labelStyle}">Юзернейм</label>
   <input id="sellUsername" maxlength="64" placeholder="@username" style="${inputStyle}">
  `;
 }else{
  html=`
   <label style="${labelStyle}">Номер</label>
   <input id="sellNumber" maxlength="30" placeholder="Введите номер" style="${inputStyle}">
  `;
 }

 html+=`
  <label style="${labelStyle}">Основная цена (Telegram Stars)</label>
  <input id="sellPriceStars" type="number" min="1" max="1000000000" step="1" placeholder="Например: 250" style="${inputStyle}">
  <p style="color:#888;font-size:12px;margin:6px 0">Для цифровых товаров в Telegram основная цена указывается в Stars.</p>
  <label style="${labelStyle}">Справочная цена в гривнах (не оплата)</label>
  <input id="sellPriceUah" type="number" min="0" step="0.01" placeholder="Необязательно" style="${inputStyle}">
  <label style="${labelStyle}">Справочная цена в TON (не оплата)</label>
  <input id="sellPriceTon" type="number" min="0" step="0.000001" placeholder="Необязательно" style="${inputStyle}">
 `;
 fields.innerHTML=html;

 const amount=document.getElementById("sellAmount");
 if(amount){
  amount.addEventListener("change",()=>{
   document.getElementById("sellCustomAmount").style.display=
    amount.value==="custom"?"block":"none";
  });
 }
}

function showCreateListing(){
 if(!tg.initData){
  tg.showAlert("Откройте приложение через Telegram.");
  return;
 }

 document.getElementById("app").innerHTML=`
  <header>
   <div class="logo">KURO<span>.</span>MARKET</div>
   <button class="profile" onclick="goHome()">← Назад</button>
  </header>

  <section class="kuro-sell-panel">
   <small style="color:#c94a60;font-weight:bold">KURO MARKET / SELL</small>
   <h2 style="margin-top:8px">＋ Продать товар</h2>
   <p style="color:#888;font-size:13px">Заполните информацию для публикации объявления.</p>

   <label style="display:block;margin:18px 0 10px;color:#aaa;font-size:13px">Выберите категорию</label>
   <input type="hidden" id="sellCategory" value="stars">
   <div class="kuro-sell-categories">
    <div class="sell-category-card is-active" data-category="stars" onclick="selectSellCategory('stars')">⭐<br>Telegram Stars</div>
    <div class="sell-category-card" data-category="nft" onclick="selectSellCategory('nft')">💎<br>NFT</div>
    <div class="sell-category-card" data-category="usernames" onclick="selectSellCategory('usernames')">＠<br>Юзернеймы</div>
    <div class="sell-category-card" data-category="numbers" onclick="selectSellCategory('numbers')">📱<br>Номера</div>
   </div>

   <div id="sellFields"></div>

   <div id="sellPreview" class="kuro-listing-preview" style="display:none"></div>

   <button onclick="previewListing()" style="width:100%;margin-top:20px;padding:14px;background:#292929;color:white;border:1px solid #444;border-radius:10px;font-weight:bold">Предпросмотр</button>
   <button id="publishListingBtn" onclick="publishListing()" style="width:100%;margin-top:10px;padding:14px;background:#8f1f32;color:white;border:0;border-radius:10px;font-weight:bold">Опубликовать объявление</button>
  </section>
 `;

 renderSellFields("stars");
 window.scrollTo(0,0);
}

function editMyListing(id){
 const item=(window.myListingsCache||[]).find(x=>Number(x.id)===Number(id));
 if(!item){
  tg.showAlert("Объявление не найдено.");
  return;
 }

 document.getElementById("app").innerHTML=`
  <header>
   <div class="logo">KURO<span>.</span>MARKET</div>
   <button class="profile" onclick="showMyListings()">← Назад</button>
  </header>
  <section class="kuro-sell-panel">
   <small style="color:#c94a60;font-weight:bold">KURO MARKET / EDIT</small>
   <h2 style="margin-top:8px">✎ Редактирование объявления</h2>
   <p style="color:#aaa;font-size:13px">${escapeHTML(getSellCategoryLabel(item.category))}</p>
   <input type="hidden" id="sellCategory" value="${escapeHTML(item.category)}">
   <div id="sellFields"></div>
   <div id="sellPreview" style="display:none;margin-top:20px;padding:15px;background:#101010;border:1px solid #49303a;border-radius:12px"></div>
   <button onclick="previewListing()" style="width:100%;margin-top:20px;padding:14px;background:#292929;color:white;border:1px solid #444;border-radius:10px;font-weight:bold">Предпросмотр</button>
   <button id="saveEditedListingBtn" onclick="saveEditedListing(${Number(item.id)})" style="width:100%;margin-top:10px;padding:14px;background:#8f1f32;color:white;border:0;border-radius:10px;font-weight:bold">Сохранить изменения</button>
  </section>
 `;

 renderSellFields(item.category);
 const d=item.details||{};

 if(item.category==="stars"){
  const amount=String(d.stars_amount||50);
  const presets=["50","100","250","500","1000"];
  const select=document.getElementById("sellAmount");
  select.value=presets.includes(amount)?amount:"custom";
  if(!presets.includes(amount)){
   const custom=document.getElementById("sellCustomAmount");
   custom.style.display="block";
   custom.value=amount;
  }
  document.getElementById("sellQuantity").value=item.quantity||1;
 }else if(item.category==="nft"){
  document.getElementById("sellCollection").value=d.collection||"";
  document.getElementById("sellItem").value=d.item||"";
 }else if(item.category==="usernames"){
  document.getElementById("sellUsername").value=d.username||"";
 }else if(item.category==="numbers"){
  document.getElementById("sellNumber").value=d.number||"";
 }

 const pricing=d.pricing||{};
 document.getElementById("sellPriceStars").value=pricing.stars||"";
 document.getElementById("sellPriceUah").value=pricing.uah??"";
 document.getElementById("sellPriceTon").value=pricing.ton??"";
 window.scrollTo(0,0);
}

function collectListingData(){
 const category=document.getElementById("sellCategory").value;
 const starsRaw=document.getElementById("sellPriceStars")?.value.trim();
 const uahRaw=document.getElementById("sellPriceUah")?.value.trim();
 const tonRaw=document.getElementById("sellPriceTon")?.value.trim();
 const priceStars=Number(starsRaw);
 const priceUah=uahRaw===""?null:Number(uahRaw);
 const priceTon=tonRaw===""?null:Number(tonRaw);

 if(!/^\d+$/.test(starsRaw)||!Number.isSafeInteger(priceStars)||priceStars<1||priceStars>1000000000){
  tg.showAlert("Укажите целую цену в Stars от 1 до 1 000 000 000.");
  return null;
 }
 if((priceUah!==null&&(!Number.isFinite(priceUah)||priceUah<0))||
    (priceTon!==null&&(!Number.isFinite(priceTon)||priceTon<0))){
  tg.showAlert("Проверьте справочные цены UAH и TON.");
  return null;
 }
 const price=priceStars+" ⭐";


 let title="", description="", quantity=1, details={};

 if(category==="stars"){
  const selected=document.getElementById("sellAmount").value;
  const amount=selected==="custom"
   ? Number(document.getElementById("sellCustomAmount").value)
   : Number(selected);
  quantity=Number(document.getElementById("sellQuantity").value);

  if(!Number.isInteger(amount)||amount<1||
     !Number.isInteger(quantity)||quantity<1||quantity>100000){
   tg.showAlert("Проверьте количество Stars и лотов.");
   return null;
  }

  title=amount+" Telegram Stars";
  description="Цифровой товар Telegram Stars.";
  details={stars_amount:amount};

 }else if(category==="nft"){
  const collection=document.getElementById("sellCollection").value.trim();
  const item=document.getElementById("sellItem").value.trim();

  if(!collection||!item){
   tg.showAlert("Укажите коллекцию и название или ID NFT.");
   return null;
  }

  title=item+" — "+collection;
  description="Цифровой коллекционный предмет.";
  details={collection,item};

 }else if(category==="usernames"){
  const username=document.getElementById("sellUsername").value.trim().replace(/^@/,"");

  if(!/^[a-zA-Z0-9_]{5,32}$/.test(username)){
   tg.showAlert("Проверьте юзернейм.");
   return null;
  }

  title="Юзернейм @"+username;
  description="Юзернейм для законной передачи.";
  details={username:"@"+username};

 }else if(category==="numbers"){
  const number=document.getElementById("sellNumber").value.trim();

  if(!number){
   tg.showAlert("Укажите номер.");
   return null;
  }

  title="Номер "+number;
  description="Номер для законной передачи. Без кодов подтверждения.";
  details={number};

 }else{
  tg.showAlert("Выберите категорию.");
  return null;
 }

 details.pricing={stars:priceStars,uah:priceUah,ton:priceTon};
 return {category,title,description,price,quantity,details};
}

function previewListing(){
 const data=collectListingData();
 if(!data) return;

 const preview=document.getElementById("sellPreview");
 preview.style.display="block";
 preview.innerHTML=`
  <small style="color:#c94a60">ПРЕДПРОСМОТР · ${escapeHTML(getSellCategoryLabel(data.category))}</small>
  ${getListingArtworkHTML(data)}
  <h3 style="color:white">${escapeHTML(data.title)}</h3>
  <p style="color:#aaa">${escapeHTML(data.description)}</p>
  <strong style="color:#e34b60">${escapeHTML(data.price)}</strong>
  <p style="color:#aaa">UAH: ${data.details.pricing.uah===null?"не указана":escapeHTML(String(data.details.pricing.uah)+" ₴")} · TON: ${data.details.pricing.ton===null?"не указана":escapeHTML(String(data.details.pricing.ton)+" TON")}</p>
  <small style="color:#888">UAH и TON — справочные значения, оплата ими не подключена.</small>
  <p style="color:#aaa">Количество лотов: ${data.quantity}</p>
 `;
}

async function saveEditedListing(id){
 const btn=document.getElementById("saveEditedListingBtn");
 const data=collectListingData();
 if(!data) return;

 btn.disabled=true;
 btn.textContent="Сохранение...";

 try{
  await apiRequest(`/my-listings/${Number(id)}`, {
   method:"PUT",
   headers:{"Content-Type":"application/json"},
   body:JSON.stringify(data)
  });

  tg.showAlert("Объявление обновлено!");
  await showMyListings();
 }catch(error){
  tg.showAlert(error.message || "Ошибка соединения с сервером.");
  btn.disabled=false;
  btn.textContent="Сохранить изменения";
 }
}

async function publishListing(){
 const btn=document.getElementById("publishListingBtn");
 const data=collectListingData();
 if(!data) return;

 btn.disabled=true;
 btn.textContent="Публикация...";

 try{
  await apiRequest("/my-listings", {
   method:"POST",
   telegramAuth:"body",
   body:JSON.stringify(data)
  });

  tg.showAlert("Объявление опубликовано!");
  await showMyListings();

 }catch(error){
  tg.showAlert(error.message || "Не удалось опубликовать объявление.");
  btn.disabled=false;
  btn.textContent="Опубликовать объявление";
 }
}

async function showMyListings(){
 if(!tg.initData){
  tg.showAlert("Откройте приложение через Telegram.");
  return;
 }

 document.getElementById("app").innerHTML=`
  <main class="page kuro-listing-center">
   <header class="kuro-listing-header">
    <div><small>KURO MARKET / SELLER WORKSPACE</small><h1>KURO <span>LISTING CENTER</span></h1><p>Управляй своими объявлениями в одном месте.</p></div>
    <button type="button" onclick="goHome()">← Назад</button>
   </header>
   <section class="kuro-listing-summary" id="kuroListingSummary">
    <article><small>Всего лотов</small><strong>—</strong></article>
    <article><small>Активные</small><strong>—</strong></article>
    <article><small>Скрытые</small><strong>—</strong></article>
   </section>
   <div class="kuro-listing-toolbar">
    <label class="kuro-listing-search"><span>⌕</span><input id="kuroListingQuery" type="search" placeholder="Найти объявление..." autocomplete="off"></label>
    <button type="button" class="kuro-listing-refresh" onclick="showMyListings()">↻ Обновить</button>
   </div>
   <div class="kuro-listing-filters" role="group" aria-label="Фильтр объявлений">
    <button type="button" class="is-active" data-listing-filter="all">Все</button>
    <button type="button" data-listing-filter="active">Активные</button>
    <button type="button" data-listing-filter="hidden">Скрытые</button>
    <button type="button" data-listing-filter="other">Другие</button>
   </div>
   <div class="kuro-listing-sort"><label for="kuroListingSort">Сортировка</label><select id="kuroListingSort"><option value="newest">Сначала новые</option><option value="oldest">Сначала старые</option><option value="price-low">Цена: ниже</option><option value="price-high">Цена: выше</option><option value="title">По названию</option></select></div>
   <div id="myListingsList" class="kuro-my-listings"><div class="kuro-listing-state">Загружаем объявления...</div></div>
   <button type="button" class="kuro-listing-create" onclick="showCreateListing()">＋ Создать объявление</button>
   <p class="kuro-listing-note">Фильтры и сортировка работают по загруженным объявлениям. Изменения статуса и удаление отправляются на сервер только после твоего нажатия.</p>
  </main>
 `;

 try{
  const result=await apiRequest("/my-listings");
  window.myListingsCache=Array.isArray(result)?result:[];
  const summary=document.getElementById("kuroListingSummary");
  if(summary){
   const active=window.myListingsCache.filter(x=>x.status==="active").length;
   const hidden=window.myListingsCache.filter(x=>x.status==="hidden").length;
   summary.innerHTML='<article><small>Всего лотов</small><strong>'+window.myListingsCache.length+'</strong></article><article><small>Активные</small><strong>'+active+'</strong></article><article><small>Скрытые</small><strong>'+hidden+'</strong></article>';
  }
  const container=document.getElementById("myListingsList");
  if(!container)return;
  let filter="all";
  const statusLabel=value=>({active:"Активно",hidden:"Скрыто",pending:"На проверке",sold:"Продано",rejected:"Отклонено"}[value]||String(value||"Статус не указан"));
  const priceValue=item=>{const n=String(item.price||"").replace(",",".").match(/[0-9]+(?:\\.[0-9]+)?/);return n?Number(n[0]):0;};
  function render(){
   const query=(document.getElementById("kuroListingQuery")?.value||"").trim().toLocaleLowerCase("ru");
   const sort=document.getElementById("kuroListingSort")?.value||"newest";
   let items=window.myListingsCache.filter(item=>{
    const text=[item.title,item.description,item.category,item.id,item.status].join(" ").toLocaleLowerCase("ru");
    const statusMatch=filter==="all"||(filter==="other"?!["active","hidden"].includes(item.status):item.status===filter);
    return statusMatch&&text.includes(query);
   });
   items.sort((a,b)=>{
    if(sort==="oldest")return Number(a.id)-Number(b.id);
    if(sort==="price-low")return priceValue(a)-priceValue(b);
    if(sort==="price-high")return priceValue(b)-priceValue(a);
    if(sort==="title")return String(a.title||"").localeCompare(String(b.title||""),"ru");
    return Number(b.id)-Number(a.id);
   });
   if(!items.length){
    container.innerHTML='<div class="kuro-listing-state"><b>Ничего не найдено</b><span>'+(window.myListingsCache.length?'Измени запрос или фильтр.':'У тебя пока нет объявлений.')+'</span>'+(window.myListingsCache.length?'<button type="button" onclick="document.getElementById(\'kuroListingQuery\').value=\'\';document.querySelector(\'[data-listing-filter=all]\').click()">Сбросить фильтры</button>':'<button type="button" onclick="showCreateListing()">Создать первый лот</button>')+'</div>';
    return;
   }
   container.innerHTML=items.map(item=>`
    <section class="kuro-owned-listing">
     <div class="kuro-owned-top"><small>ЛОТ #${Number(item.id)}</small><span class="kuro-owned-status" data-status="${escapeHTML(item.status)}">${escapeHTML(statusLabel(item.status))}</span></div>
     <h3>${escapeHTML(item.title)}</h3>
     <p class="kuro-owned-category">${escapeHTML(item.category)}</p>
     <p class="kuro-owned-description">${escapeHTML(item.description)}</p>
     <p class="kuro-owned-price">${escapeHTML(item.price)}</p>
     <div class="kuro-owned-actions">
      ${["active","hidden"].includes(item.status)?`<button onclick="toggleListingVisibility(${Number(item.id)}, '${item.status==="active"?"hidden":"active"}')" class="kuro-owned-action secondary">${item.status==="active"?"Скрыть объявление":"Опубликовать"}</button>`:""}
      <button onclick="editMyListing(${Number(item.id)})" class="kuro-owned-action secondary">Редактировать</button>
      <button onclick="deleteMyListing(${Number(item.id)})" class="kuro-owned-action danger">Удалить объявление</button>
     </div>
    </section>
   `).join("");
  }
  document.getElementById("kuroListingQuery")?.addEventListener("input",render);
  document.getElementById("kuroListingSort")?.addEventListener("change",render);
  document.querySelectorAll("[data-listing-filter]").forEach(button=>button.addEventListener("click",()=>{
   filter=button.dataset.listingFilter;
   document.querySelectorAll("[data-listing-filter]").forEach(x=>x.classList.toggle("is-active",x===button));
   render();
  }));
  render();
 }catch(error){
  const container=document.getElementById("myListingsList");
  if(container)container.innerHTML='<div class="kuro-listing-state"><b>Не удалось загрузить объявления</b><span>'+escapeHTML(error.message||"Ошибка соединения с сервером.")+'</span><button type="button" onclick="showMyListings()">Повторить</button></div>';
 }
}


async function toggleListingVisibility(id, status){
  try{
    await apiRequest(`/my-listings/${Number(id)}/visibility`, {
      method:"PATCH",
      headers:{"Content-Type":"application/json"},
      body:JSON.stringify({status})
    });

    tg.showAlert(status === "hidden" ? "Объявление скрыто." : "Объявление опубликовано!");
    await showMyListings();
  }catch(error){
    tg.showAlert(error.message || "Ошибка соединения с сервером.");
  }
}

async function deleteMyListing(id){
  tg.showConfirm("Удалить это объявление?", async confirmed => {
    if(!confirmed) return;

    try{
      await apiRequest(`/my-listings/${Number(id)}`, {
        method:"DELETE"
      });

      tg.showAlert("Объявление удалено.");
      showMyListings();
    }catch(error){
      tg.showAlert(error.message || "Ошибка соединения с сервером.");
    }
  });
}
