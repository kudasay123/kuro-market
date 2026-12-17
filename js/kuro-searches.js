function getKuroSavedSearches(){
 try{const value=JSON.parse(localStorage.getItem("kuro_saved_searches")||"[]");return Array.isArray(value)?value.filter(x=>x&&typeof x==="object").slice(0,20):[]}catch(_){return[]}
}
function toggleKuroSaveSearch(){
 const panel=document.getElementById("kuroSaveSearchPanel");
 if(!panel)return;
 panel.hidden=!panel.hidden;
 if(!panel.hidden)document.getElementById("kuroSearchName")?.focus();
}
function saveCurrentKuroSearch(){
 const name=(document.getElementById("kuroSearchName")?.value||"").trim();
 if(!name){tg?.showAlert?.("Введи название поиска.");return;}
 const saved=getKuroSavedSearches();
 if(saved.length>=20){tg?.showAlert?.("Можно сохранить до 20 поисков. Удали один старый.");return;}
 const search={id:Date.now(),name:name.slice(0,40),query:document.getElementById("search")?.value||"",min:document.getElementById("minPrice")?.value||"",max:document.getElementById("maxPrice")?.value||"",sort:document.getElementById("sortProducts")?.value||"newest",category:typeof selectedCategory==="string"?selectedCategory:"all",feed:typeof catalogFeed==="string"?catalogFeed:"all"};
 saved.unshift(search);localStorage.setItem("kuro_saved_searches",JSON.stringify(saved));
 const panel=document.getElementById("kuroSaveSearchPanel");if(panel)panel.hidden=true;
 const input=document.getElementById("kuroSearchName");if(input)input.value="";
 tg?.showAlert?.("Поиск сохранён на этом устройстве.");
}
function applyKuroSavedSearch(id){
 const item=getKuroSavedSearches().find(x=>Number(x.id)===Number(id));if(!item)return;
 goHome();
 const set=(key,value)=>{const el=document.getElementById(key);if(el)el.value=value??"";};
 set("search",item.query);set("minPrice",item.min);set("maxPrice",item.max);set("sortProducts",item.sort||"newest");
 if(typeof selectedCategory!=="undefined")selectedCategory=item.category||"all";
 if(typeof catalogFeed!=="undefined")catalogFeed=item.feed||"all";
 document.querySelectorAll(".category[data-category]").forEach(el=>el.classList.toggle("active",el.dataset.category===(item.category||"all")));
 document.querySelectorAll(".kuro-discover-tools [data-feed]").forEach(el=>el.classList.toggle("is-active",el.dataset.feed===(item.feed||"all")));
 const title=document.getElementById("catalogFeedTitle");if(title)title.textContent=(item.feed==="favorites"?"Избранные объявления":item.feed==="recent"?"Недавно просмотренные":"Свежие объявления");
 renderProducts();document.getElementById("products")?.scrollIntoView({behavior:"smooth"});
}
function deleteKuroSavedSearch(id){
 const next=getKuroSavedSearches().filter(x=>Number(x.id)!==Number(id));localStorage.setItem("kuro_saved_searches",JSON.stringify(next));showKuroSearches();
}
function showKuroSearches(){
 const items=getKuroSavedSearches();
 const esc=value=>typeof escapeHTML==="function"?escapeHTML(value):String(value??"");
 const categoryNames={all:"Все категории",stars:"Telegram Stars",nft:"NFT",usernames:"Юзернеймы",numbers:"Номера"};
 document.getElementById("app").innerHTML=`
 <main class="page kuro-search-page">
  <header class="kuro-search-header"><div><small>KURO MARKET / SMART DISCOVER</small><h1>KURO <span>SEARCH</span></h1><p>Сохраняй настройки каталога и возвращайся к ним одним нажатием.</p></div><button type="button" onclick="goHome()">← Назад</button></header>
  <section class="kuro-search-intro"><b>⌕</b><div><strong>Твои сохранённые поиски</strong><small>Хранятся локально на этом устройстве. Максимум — 20.</small></div></section>
  <div class="kuro-search-list">${items.length?items.map(item=>`
   <article class="kuro-search-card"><div><small>${esc(categoryNames[item.category]||"Все категории")} · ${esc(item.sort==="cheap"?"Сначала дешевле":item.sort==="expensive"?"Сначала дороже":item.sort==="rating"?"По рейтингу":"Сначала новые")}</small><h3>${esc(item.name)}</h3><p>${item.query?"Запрос: "+esc(item.query):"Без текстового запроса"} · Цена: ${item.min?esc(item.min):"от 0"} — ${item.max?esc(item.max):"без лимита"}</p></div><div class="kuro-search-actions"><button type="button" onclick="applyKuroSavedSearch(${Number(item.id)})">Применить →</button><button type="button" class="kuro-search-delete" onclick="deleteKuroSavedSearch(${Number(item.id)})">Удалить</button></div></article>`).join(""):'<div class="kuro-search-empty"><b>Пока нет сохранённых поисков</b><span>Открой каталог, настрой фильтры и нажми «Сохранить поиск».</span><button type="button" onclick="goHome()">Перейти в каталог</button></div>'}</div>
  <p class="kuro-search-note">Сохранённые поиски доступны только в этом браузере/Telegram WebView и не синхронизируются между устройствами.</p>
 </main>`;
}
