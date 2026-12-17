/* KURO REFERRAL — verified invitation points */
function kuroReferralEscape(value){
 return typeof escapeHTML==="function"?escapeHTML(String(value??"")):String(value??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
}
function showKuroReferral(){
 const app=document.getElementById("app");if(!app)return;
 app.innerHTML=`
 <main class="page kuro-referral-page">
  <header class="kuro-referral-header"><div class="logo">KURO<span>.</span>MARKET</div><button type="button" onclick="goHome()">← Назад</button></header>
  <section class="kuro-referral-hero">
   <div class="kuro-referral-orb">🎁</div>
   <small>KURO COMMUNITY · INVITE PROGRAM</small>
   <h1>Приглашай.<br><span>Получай бонусы.</span></h1>
   <p>Поделись своей ссылкой. Когда приглашённый пользователь завершит первую сделку, бонусные баллы получат оба.</p>
   <div class="kuro-referral-reward"><b>+100</b><span>KURO POINTS<br>каждому участнику</span></div>
  </section>
  <section class="kuro-referral-panel">
   <small>ТВОЯ ПРИГЛАСИТЕЛЬНАЯ ССЫЛКА</small>
   <div id="kuroReferralLink" class="kuro-referral-link">Загружаем ссылку…</div>
   <div class="kuro-referral-actions"><button type="button" id="kuroReferralCopy" onclick="copyKuroReferralLink()" disabled>Скопировать ссылку</button><button type="button" id="kuroReferralShare" onclick="shareKuroReferralLink()" disabled>Поделиться</button></div>
   <p id="kuroReferralMessage" class="kuro-referral-message">Ссылка закрепляется за твоим аккаунтом.</p>
  </section>
  <section class="kuro-referral-stats">
   <article><small>Приглашено</small><b id="kuroReferralInvited">—</b></article>
   <article><small>Успешных</small><b id="kuroReferralRewarded">—</b></article>
   <article><small>Мои баллы</small><b id="kuroReferralPoints">—</b></article>
  </section>
  <section class="kuro-referral-panel">
   <small>КАК ЭТО РАБОТАЕТ</small><h2>Честные бонусы за реальные сделки</h2>
   <div class="kuro-referral-step"><span>01</span><div><b>Отправь приглашение</b><p>Друг открывает твою ссылку и запускает официального KURO-бота.</p></div></div>
   <div class="kuro-referral-step"><span>02</span><div><b>Друг совершает первую сделку</b><p>Бонус не начисляется за простой переход или регистрацию.</p></div></div>
   <div class="kuro-referral-step"><span>03</span><div><b>Оба получают по 100 баллов</b><p>Начисление происходит после подтверждения завершённого заказа.</p></div></div>
   <p class="kuro-referral-note">KURO Points — внутренние бонусные баллы программы. Сейчас они не являются деньгами или Telegram Stars, не переводятся и не выводятся. Возможности обмена на привилегии будут объявлены отдельно.</p>
  </section>
  <section class="kuro-referral-panel"><small>МОИ ПРИГЛАШЕНИЯ</small><h2>История</h2><div id="kuroReferralHistory" class="kuro-referral-history">Загружаем данные…</div></section>
 </main>`;
 loadKuroReferralData();
}
async function loadKuroReferralData(){
 const link=document.getElementById("kuroReferralLink");if(!link)return;
 try{
  const data=await apiRequest("/referrals");
  window.kuroReferralData=data;
  link.textContent=data.invite_url||"Ссылка пока недоступна";
  const copy=document.getElementById("kuroReferralCopy"),share=document.getElementById("kuroReferralShare");
  if(copy)copy.disabled=!data.invite_url;if(share)share.disabled=!data.invite_url;
  const set=(id,value)=>{const el=document.getElementById(id);if(el)el.textContent=String(value??0)};
  set("kuroReferralInvited",data.invited_count);set("kuroReferralRewarded",data.rewarded_count);set("kuroReferralPoints",data.points);
  const history=document.getElementById("kuroReferralHistory");
  if(history){
   const items=Array.isArray(data.history)?data.history:[];
   history.innerHTML=items.length?items.map(item=>`<article><span>${item.status==="rewarded"?"✓":"◷"}</span><div><b>${item.status==="rewarded"?"Бонус начислен":"Ожидает первой завершённой сделки"}</b><small>${kuroReferralEscape(item.created_at?new Date(item.created_at).toLocaleDateString("ru-RU"):"Дата не указана")}</small></div><strong>${item.status==="rewarded"?"+100":"В процессе"}</strong></article>`).join(""):'<p class="kuro-referral-empty">Пока нет приглашений. Поделись ссылкой, чтобы начать!</p>';
  }
 }catch(error){
  link.textContent="Не удалось загрузить ссылку.";
  const history=document.getElementById("kuroReferralHistory");
  if(history)history.innerHTML='<p class="kuro-referral-empty">Сервис пока недоступен. Проверь, что обновление backend подключено, и попробуй снова.</p><button class="kuro-referral-retry" onclick="loadKuroReferralData()">Повторить</button>';
  const message=document.getElementById("kuroReferralMessage");
  if(message)message.textContent=error?.message||"Ошибка загрузки";
 }
}
async function copyKuroReferralLink(){
 const url=window.kuroReferralData?.invite_url;if(!url)return;
 try{
  if(navigator.clipboard?.writeText)await navigator.clipboard.writeText(url);
  else{
   const field=document.createElement("textarea");field.value=url;field.style.position="fixed";field.style.opacity="0";document.body.appendChild(field);field.select();
   const ok=document.execCommand("copy");field.remove();if(!ok)throw new Error("Не удалось скопировать ссылку");
  }
  const msg=document.getElementById("kuroReferralMessage");if(msg)msg.textContent="Ссылка скопирована. Отправь её другу!";
 }catch(_){const msg=document.getElementById("kuroReferralMessage");if(msg)msg.textContent="Не удалось скопировать автоматически. Выдели ссылку и скопируй вручную.";}
}
function shareKuroReferralLink(){
 const url=window.kuroReferralData?.invite_url;if(!url)return;
 const shareUrl="https://t.me/share/url?url="+encodeURIComponent(url)+"&text="+encodeURIComponent("Присоединяйся к KURO MARKET — получи бонусные баллы после первой завершённой сделки!");
 const tg=window.Telegram?.WebApp;
 if(tg?.openTelegramLink)tg.openTelegramLink(shareUrl);else window.open(shareUrl,"_blank","noopener");
}
