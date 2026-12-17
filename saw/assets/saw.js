/* saw official — カート・Stripe Checkout・問い合わせ。商品・価格は catalog.js（商品マスターから生成）だけを参照する。 */
(function(){
"use strict";
var C=window.SAW_CATALOG;if(!C)return;
var KEY="saw-cart-v1",yen=function(n){return "¥"+n.toLocaleString("ja-JP")};
var bySku={};C.products.forEach(function(p){bySku[p.id]=p});
function load(){try{var c=JSON.parse(localStorage.getItem(KEY)||"{}");Object.keys(c).forEach(function(k){if(!bySku[k]||!(c[k]>0))delete c[k]});return c}catch(e){return{}}}
function save(c){try{localStorage.setItem(KEY,JSON.stringify(c))}catch(e){}paintCount(c)}
function count(c){return Object.keys(c).reduce(function(a,k){return a+c[k]},0)}
function paintCount(c){var n=count(c||load());document.querySelectorAll("[data-cart-count]").forEach(function(el){el.textContent=n;el.hidden=!n})}
const trio=C.yadomSet;
function totals(c){
 let sub=0, bottles=0;
 for(const [id,qty] of Object.entries(c)){
  sub+=bySku[id].price*qty;
  if(id.startsWith('yadom-')) bottles+=qty;
 }
 const sets=trio?Math.floor(bottles/trio.quantity):0;
 const unit=sets?C.products.find(p=>p.id.startsWith('yadom-')).price:0;
 const discount=sets?(unit*trio.quantity-trio.price)*sets:0;
 const ship=sub>0?C.shippingFee:0;
 return {sub,sets,discount,ship,total:sub-discount+ship};
}
const picker=document.querySelector('[data-trio]');
if(picker && trio){
 const rows=Array.from(picker.querySelectorAll('[data-trio-id]'));
 const status=picker.querySelector('[role=status]');
 const submit=picker.querySelector('.trio-action button');
 picker.hidden=false;
 picker.addEventListener('click',event=>{
  const button=event.target.closest('button');
  if(!button)return;
  if(button===submit){
   const cart=load();
   for(const row of rows){
    const id=row.dataset.trioId,qty=+row.querySelector('output').value;
    if(!qty) continue;
    if((cart[id]||0)+qty>20){status.textContent='同じ香りは計20本まで';return}
    cart[id]=(cart[id]||0)+qty;
   }
   save(cart);
   location.assign(C.base+'cart/');
   return;
  }
  const output=button.closest('.qty').querySelector('output');
  output.value=+output.value+Number(button.value);
  const left=trio.quantity-rows.reduce((n,r)=>n+Number(r.querySelector('output').value),0);
  for(const row of rows){
   row.querySelector('[value="-1"]').disabled=Number(row.querySelector('output').value)===0;
   row.querySelector('[value="1"]').disabled=left===0;
  }
  status.textContent=left?'あと'+left+'本':'3本 '+yen(trio.price);
  submit.disabled=left!==0;
 });
}
function toast(html){var t=document.querySelector(".toast");if(!t){t=document.createElement("div");t.className="toast";t.setAttribute("role","status");document.body.appendChild(t)}t.innerHTML=html;t.classList.add("on");clearTimeout(t._h);t._h=setTimeout(function(){t.classList.remove("on")},3200)}
// 数量
document.querySelectorAll("[data-qty]").forEach(function(q){var o=q.querySelector("output"),v=1;q.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;v=Math.max(1,Math.min(20,v+(b.value==="+"?1:-1)));o.textContent=v;q.dataset.v=v})});
// カートに入れる
document.addEventListener("click",function(e){var b=e.target.closest("[data-add]");if(!b)return;var id=b.getAttribute("data-add");if(!bySku[id])return;var q=document.querySelector("[data-qty]"),n=q&&q.dataset.v?+q.dataset.v:1;var c=load();c[id]=Math.min(20,(c[id]||0)+n);save(c);toast(bySku[id].label+" をカートに入れました。<a href=\""+C.base+"cart/\">カートを見る</a>")});
paintCount();
// カートページ
var box=document.querySelector("[data-cart]");
if(box){
 var checkout=document.querySelector("[data-checkout]");
 var render=function(){var c=load(),ids=Object.keys(c).sort(function(a,b){return bySku[a].sort-bySku[b].sort});
  if(!ids.length){box.innerHTML='<p>カートは空です。</p>';if(checkout)checkout.hidden=true;return}
  var h="";ids.forEach(function(id){var p=bySku[id];h+='<div class="cart-row"><a class="sw" href="'+p.url+'" style="background:'+p.color+'" aria-hidden="true" tabindex="-1">'+(p.img?'<img src="'+p.img+'" alt="" loading="lazy">':p.sku)+'</a><div><a href="'+p.url+'"><b>'+p.label+'</b></a><div class="note">'+yen(p.price)+' × <span class="qty"><button type="button" data-d="-1" data-id="'+id+'" aria-label="1つ減らす">−</button><output>'+c[id]+'</output><button type="button" data-d="1" data-id="'+id+'" aria-label="1つ増やす">+</button></span></div><button type="button" class="rm" data-rm="'+id+'">削除</button></div><div class="en">'+yen(p.price*c[id])+'</div></div>'});
  var t=totals(c);h+='<dl class="totals"><dt>商品小計（'+count(c)+'点）</dt><dd>'+yen(t.sub)+'</dd>'+(t.sets?'<dt>ヤードム3本セット割引 × '+t.sets+'</dt><dd>−'+yen(t.discount)+'</dd>':'')+'<dt>送料</dt><dd>'+yen(t.ship)+'</dd><dt class="sum">'+(C.preview?"合計（試算）":"合計（税込）")+'</dt><dd>'+yen(t.total)+'</dd></dl>';
  box.innerHTML=h;if(checkout)checkout.hidden=checkout.hasAttribute("data-awaiting-payment")};
 box.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;var c=load();if(b.dataset.rm){delete c[b.dataset.rm]}else if(b.dataset.d){var id=b.dataset.id;c[id]=Math.max(0,Math.min(20,(c[id]||0)+(+b.dataset.d)));if(!c[id])delete c[id]}save(c);render()});
 render();
 if(checkout && C.checkout) {
  const status = document.querySelector("[data-checkout-status]");
  const endpoint = new URL(C.checkout);
  const pendingKey = "saw-checkout-order";
  const params = new URLSearchParams(location.search);
  const returnedOrder = params.get("order");
  const cancelled = params.has("cancelled");
  let busy = false;
  let order;
  try { order = JSON.parse(sessionStorage.getItem(pendingKey) || "null"); } catch {}
  const currentItems = () => Object.entries(load()).sort(([a], [b]) => a.localeCompare(b));
  function remember(value) {
   order = value;
   try { sessionStorage.setItem(pendingKey, JSON.stringify(value)); } catch {}
  }

  checkout.addEventListener("click", async () => {
   if(busy) return;
   const rows = currentItems();
   if(!rows.length) return;
   const snapshot = JSON.stringify(rows);
   if(order?.snapshot !== snapshot) remember({id: crypto.randomUUID(), snapshot});
   busy = true;
   checkout.disabled = true;
   status.textContent = "Stripeの決済ページを開いています。";
   let redirecting = false;
   try {
    const response = await fetch(endpoint, {
     method:"POST", headers:{"content-type":"application/json"},
     body:JSON.stringify({id:order.id, items:rows.map(([id,qty]) => ({id,qty}))}),
    });
    const result = await response.json();
    if(result.error === "order_closed") {
     remember(null);
     if(result.status === "paid") {
      save({});
      render();
      status.textContent = "この注文のお支払いは確認済みです。";
     } else {
      status.textContent = "前回の決済セッションは終了しました。もう一度お試しください。";
     }
     return;
    }
    const destination = response.ok && result.url && new URL(result.url);
    if(!destination || destination.origin !== "https://checkout.stripe.com") throw new Error("checkout unavailable");
    location.assign(destination.href);
    redirecting = true;
   } catch {
    status.textContent = "決済ページを開けませんでした。時間をおいてもう一度お試しください。";
   } finally {
    if(!redirecting) {
     busy = false;
     checkout.disabled = false;
    }
   }
  });
  window.addEventListener("pageshow", event => {
   if(event.persisted && checkout.disabled) {
    busy = false;
    checkout.disabled = false;
   }
  });

  if(returnedOrder && !cancelled) {
   checkout.hidden = true;
   checkout.setAttribute("data-awaiting-payment", "");
   busy = true;
   const statusUrl = new URL("/status", endpoint);
   statusUrl.searchParams.set("order", returnedOrder);
   status.textContent = "Stripeからのお支払い結果を確認しています。";
   async function confirm() {
    for(let attempt=0; attempt<8; attempt++) {
     try {
      const response = await fetch(statusUrl);
      const result = await response.json();
      if(response.ok && result.status === "paid") {
       if(order?.id === returnedOrder) {
        if(order.snapshot === JSON.stringify(currentItems())) save({});
        remember(null);
       }
       render();
       checkout.hidden = true;
       status.textContent = "お支払いを確認しました。ご注文ありがとうございます。";
       return;
      }
      if(response.ok && (result.status === "failed" || result.status === "expired")) {
       if(order?.id === returnedOrder) remember(null);
       busy = false;
       checkout.removeAttribute("data-awaiting-payment");
       render();
       status.textContent = "お支払いは完了しませんでした。カートからもう一度お試しください。";
       return;
      }
     } catch {}
     await new Promise(resolve => setTimeout(resolve, 2000));
    }
    status.textContent = "お支払い結果を確認できていません。時間をおいてこのページを再読み込みしてください。";
   }
   confirm();
  } else if(cancelled) {
   status.textContent = "決済ページから戻りました。カートの内容は保持されています。";
  }
 }
}
// 問い合わせフォーム（メールアプリで送る）
var cf=document.querySelector("[data-contact]");
if(cf){
 const sel=cf.querySelector("select[name=type]");
 const qt=new URLSearchParams(location.search).get("type");
 if(qt){
   const aliases=new Map([["stockist","WHOLESALE"],["product","PRODUCT / OEM"]]);
   const choice=aliases.get(qt)||qt.toUpperCase();
   if([...sel.options].some(o=>o.value===choice)) sel.value=choice;
 }
 const types={
   YOGA:["ヨガの受講を相談する","ご希望の曜日や時間帯、ヨガの経験をお書きください。"],
   FOOD:["野菜BOXについて聞く","季節の野菜BOXについて気になることをお書きください。"],
   DESIGN:["デザインを相談する","Webサイト・ロゴなどの制作内容、用途、ご希望の時期やご予算をお書きください。"]
 };
 const title=cf.querySelector("h2"), defaultTitle=title.textContent;
 const early=cf.querySelector("fieldset");
 function syncInquiry(){
   const type=types[sel.value];
   early.hidden=early.disabled=!!type;
   title.textContent=type?type[0]:defaultTitle;
   cf.elements.message.placeholder=type?type[1]:"";
 }
 sel.addEventListener("change",syncInquiry);
 window.addEventListener("pageshow",syncInquiry);
 syncInquiry();
 cf.addEventListener("submit",function(e){e.preventDefault();var f=new FormData(cf);var body=["お名前: "+f.get("name"),"メール: "+f.get("email"),"ご依頼種別: "+f.get("type"),...(f.has("early")?["EARLY PARTNER: "+f.get("early")]:[]),"","内容:",f.get("message")].join("\n");location.href="mailto:"+C.email+"?subject="+encodeURIComponent("【お問い合わせ】"+f.get("type"))+"&body="+encodeURIComponent(body)})}
})();

// 香りのガイド。JavaScript が使えない場合はすべての商品を順番に表示する。
(() => {
  const explorer = document.querySelector("[data-scent-explorer]");
  if (!explorer) return;

  const tablist = explorer.querySelector('[role="tablist"]');
  const tabs = [...tablist.querySelectorAll('[role="tab"]')];
  const panels = tabs.map(tab => document.getElementById(tab.getAttribute("aria-controls")));
  let selected = 0;

  function select(index, focus = false, updateUrl = true) {
    selected = index;
    tabs.forEach((tab, position) => {
      const active = index === position;
      tab.setAttribute("aria-selected", String(active));
      tab.tabIndex = active ? 0 : -1;
      panels[position].hidden = !active;
    });
    const tab = tabs[index];
    if (focus) tab.focus({preventScroll: true});
    if (!updateUrl) return;
    const url = new URL(window.location.href);
    url.searchParams.set("scent", panels[index].id.slice("scent-".length));
    url.hash = "explore";
    history.replaceState(history.state, "", url);
  }

  const requested = new URLSearchParams(window.location.search).get("scent");
  const initial = panels.findIndex(panel => panel.id === "scent-" + requested);
  panels.forEach((panel, index) => {
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tabs[index].id);
    panel.tabIndex = 0;
    tabs[index].addEventListener("click", () => select(index));
  });
  tablist.hidden = false;
  select(Math.max(initial, 0), false, false);

  tablist.addEventListener("keydown", event => {
    const destinations = {
      ArrowDown: (selected + 1) % tabs.length,
      ArrowUp: (selected + tabs.length - 1) % tabs.length,
      ArrowRight: (selected + 1) % tabs.length,
      ArrowLeft: (selected + tabs.length - 1) % tabs.length,
      Home: 0,
      End: tabs.length - 1,
    };
    const next = destinations[event.key];
    if (typeof next !== "number") return;
    event.preventDefault();
    select(next, true);
  });
})();

const navigationMenu = document.querySelector(".menu");
if (navigationMenu) {
  const menuSummary = navigationMenu.querySelector("summary");
  navigationMenu.addEventListener("keydown", event => {
    if (event.key !== "Escape" || !navigationMenu.open) return;
    navigationMenu.open = false;
    menuSummary.focus();
  });
  document.addEventListener("click", event => {
    if (navigationMenu.open && !navigationMenu.contains(event.target)) {
      navigationMenu.open = false;
    }
  });
}

(() => {
  const rail = document.querySelector("[data-instagram-rail]");
  if (!rail) return;
  const track = rail.querySelector(".instagram-track");
  const controls = rail.querySelector("[data-rail-buttons]");
  const previous = rail.querySelector("[data-rail-prev]");
  const next = rail.querySelector("[data-rail-next]");
  const [firstCard, secondCard] = track.children;
  if (!secondCard) return;

  function update() {
    const max = track.scrollWidth - track.clientWidth;
    controls.hidden = max < 2;
    previous.disabled = track.scrollLeft < 2;
    next.disabled = track.scrollLeft >= max - 2;
  }
  function move(direction) {
    const step = secondCard.offsetLeft - firstCard.offsetLeft;
    const behavior = matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    track.scrollBy({left: direction * step, behavior});
  }
  previous.addEventListener("click", () => move(-1));
  next.addEventListener("click", () => move(1));
  track.addEventListener("scroll", update, {passive: true});
  window.addEventListener("resize", update, {passive: true});
  update();
})();

/* 目次バー：いま見ている場所を光らせ、バー自体も横に追従させる */
(function(){
  var nav = document.querySelector("[data-toc]");
  if (!nav) return;
  var row = nav.querySelector(".wrap");
  var links = Array.prototype.slice.call(nav.querySelectorAll("a[href^='#']"));
  var map = {};
  links.forEach(function(a){ var t = document.getElementById(a.getAttribute("href").slice(1)); if (t) map[t.id] = a; });
  var current = null;
  function set(id){
    if (id === current) return; current = id;
    links.forEach(function(a){ a.removeAttribute("aria-current"); });
    var a = map[id]; if (!a) return;
    a.setAttribute("aria-current", "true");
    var x = a.offsetLeft - (row.clientWidth - a.offsetWidth) / 2;
    row.scrollTo({ left: Math.max(0, x), behavior: "smooth" });
  }
  var ids = links.map(function(a){ return a.getAttribute("href").slice(1); }).filter(function(id){ return map[id]; });
  var tick = false;
  function spy(){
    tick = false;
    var line = 150, hit = null;
    ids.forEach(function(id){ if (document.getElementById(id).getBoundingClientRect().top <= line) hit = id; });
    if (hit) set(hit); else { current = null; links.forEach(function(a){ a.removeAttribute("aria-current"); }); }
  }
  window.addEventListener("scroll", function(){ if (!tick) { tick = true; requestAnimationFrame(spy); } }, { passive: true });
  spy();
})();
