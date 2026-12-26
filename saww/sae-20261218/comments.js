window.albumNotes=function({audio,starts,songs,go,at,total,clock,pad}){
 const get=id=>document.getElementById(id),player=audio,cv=get('screen');
 const input=get('commentText'),form=get('commentForm'),list=get('commentList'),notice=get('commentNotice');
 const key='sae-20261218.public.notes.v1',pref='sae-20261218.public.overlay';
 const slider=get('seek'),layer=get('captions'),wrap=get('frame'),toggle=get('showNotes');
 let items=[],draft=null,enabled=true,drag=null,visible='',raf=0;
 function allowed(text){
  if(typeof text!=='string'||!text.trim()||text.length>240)return false;
  const clean=text.normalize('NFKC').toLowerCase().replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96)).replace(/[\p{P}\p{S}\p{Z}\p{C}\p{M}\sー]/gu,'');
  return clean.length>0&&!/死ね|しねよ|しね$|市ね|氏ね|消えろ|きえろ|殺す|ころす|ばか|馬鹿|あほ|阿呆|くず|屑|かす野郎|どかす|^かす$|^ごみ$|^ごみ曲$|^きも$|^しね|死んでしまえ|生きる価値|豚野郎|無能|能無し|くたばれ|きえ失せろ|消え失せろ|雑魚|ざこ|idi0t|mor0n|assh0le|fukyou|dumbass|ugly|trashartist|きもい|きめえ|糞|くそ|ぶす|へたくそ|下手糞|ごみ野郎|fuck|asshole|bitch|idiot|killyourself|moron|loser|stupid|shit/.test(clean)
 }
 function read(){
  const values=JSON.parse(localStorage.getItem(key)||'[]');
  return values.filter(n=>n&&allowed(n.text)&&Number.isInteger(n.at)&&n.at>=0&&n.at<total*1000&&typeof n.id==='string')
 }
 function time(){return Math.min(total*1000-1,Math.round(at()*1000))}
 function label(ms){
  const t=ms/1000,i=starts.filter(s=>s<=t).length-1;
  return pad(i+1)+' '+songs[i].title+' · '+clock(t-starts[i])
 }
 function stamp(){get('commentTime').textContent=label(draft?.at??time())}
 function begin(){if(!draft)draft={id:crypto.randomUUID(),at:time()};stamp()}
 input.addEventListener('beforeinput',begin);
 input.oninput=()=>{begin();if(!input.value&&!draft.saved)draft=null;stamp()};
 function reset(){input.value='';draft=null;stamp()}
 get('clearNote').onclick=()=>{reset();notice.textContent=''};
 form.onsubmit=e=>{
  e.preventDefault();
  if(!input.value.trim()){notice.textContent="コメントを入力してください。";return}
  if(!allowed(input.value)){notice.textContent='相手を傷つける表現を避け、感想を書いてください。';return}
  begin();sync({...draft,text:input.value.trim()})
 };
 function btn(text,fn){
  const b=document.createElement('button');b.type='button';b.textContent=text;b.onclick=fn;return b
 }
 function draw(){
  renderNotes(true);list.replaceChildren();
  get('commentCount').textContent='コメント一覧（'+items.length+'件）';
  for(const n of items){
   const a=document.createElement('article'),p=document.createElement('p');p.textContent=n.text;
   a.append(btn('▶ '+label(n.at),()=>{go(n.at/1000);wrap.scrollIntoView({block:'center'})}),p,
    btn('編集',()=>{if(input.value&&!confirm('入力中の文章を破棄して編集しますか？'))return;
     draft={...n,saved:true};input.value=n.text;stamp();input.focus()}),
    btn('削除',()=>{if(confirm('このコメントを削除しますか？'))sync({...n,remove:true})}));
   list.append(a)
  }
 }
 function sync(n){
  try{
   let rows=read();
   const old=rows.find(r=>r.id===n.id);
   if(n.move&&old){old.x=n.x;old.y=n.y}
   else if(n.remove)rows=rows.filter(r=>r.id!==n.id);
   else if(!n.move){
    if(old)old.text=n.text;
    else rows.push({id:n.id,text:n.text,at:n.at,x:null,y:null})
   }
   rows.sort((a,b)=>a.at-b.at);localStorage.setItem(key,JSON.stringify(rows));
   items=rows;
   if(!n.move&&(!n.remove||draft?.id===n.id))reset();
   notice.textContent=n.move?'位置を保存しました':n.remove?'削除しました':'このブラウザに保存しました';
   draw()
  }catch{notice.textContent='保存できません。ブラウザの保存設定を確認してください。';renderNotes(true)}
 }
 try{enabled=localStorage.getItem(pref)!=='off';items=read()}catch{}
const clamp=v=>Math.min(1,Math.max(0,v));
function place(node,x,y){
 node.style.left=6+x*Math.max(0,layer.clientWidth-node.offsetWidth-12)+'px';
 node.style.top=6+y*Math.max(0,layer.clientHeight-node.offsetHeight-12)+'px'
}
function bubble(row,others){
 const node=document.createElement('div');
 node.className='bubble';node.textContent=row.text;
 layer.append(node);
 let x=row.x??.5,y=row.y??1;
 if(row.x===null||row.x===undefined){
  for(const slot of [1,0,.5,.75,.25]){
   y=slot;place(node,x,y);
   if(others.every(n=>node.offsetTop>=n.offsetTop+n.offsetHeight+3||n.offsetTop>=node.offsetTop+node.offsetHeight+3))break
  }
 }
 place(node,x,y);
 node.onpointerdown=e=>{
  if(drag||e.button!==0)return;
  node.setPointerCapture(e.pointerId);
  drag={id:e.pointerId,dx:e.clientX-node.offsetLeft,dy:e.clientY-node.offsetTop};
  node.classList.add('moving')
 };
 node.onpointermove=e=>{
  if(drag?.id!==e.pointerId)return;
  x=clamp((e.clientX-drag.dx-6)/Math.max(1,layer.clientWidth-node.offsetWidth-12));
  y=clamp((e.clientY-drag.dy-6)/Math.max(1,layer.clientHeight-node.offsetHeight-12));
  drag.moved=true;place(node,x,y)
 };
 node.onpointerup=node.onpointercancel=node.onlostpointercapture=e=>{
  if(drag?.id!==e.pointerId)return;
  const moved=drag.moved&&e.type==='pointerup';
  drag=null;node.classList.remove('moving');
  if(moved)sync({...row,x,y,move:true});
  else renderNotes(true)
 };
 return node
}
function renderNotes(force=false){
 if(!enabled||drag)return;
 const t=time();
 const active=items.filter(r=>r.at<=t&&t-r.at<Math.min(14000,6000+Math.max(0,r.text.length-32)*90));
 const ids=active.map(r=>r.id).join(',');
 if(!force&&visible===ids)return;
 visible=ids;layer.replaceChildren();
 const others=[];
 active.sort((a,b)=>Number(b.x!=null)-Number(a.x!=null)).forEach(r=>others.push(bubble(r,others)))
}
function refreshToggle(){
 toggle.setAttribute('aria-pressed',String(enabled));
 toggle.textContent='コメント '+(enabled?'ON':'OFF');
 layer.hidden=!enabled;
 if(enabled)renderNotes(true)
}
toggle.onclick=()=>{
 enabled=!enabled;
 try{localStorage.setItem(pref,enabled?'on':'off')}catch{}
 refreshToggle()
};
function follow(){
 cancelAnimationFrame(raf);renderNotes();
 if(enabled&&!player.paused&&!document.hidden)raf=requestAnimationFrame(follow)
}
for(const e of ['play','playing','pause','seeking','seeked','timeupdate'])player.addEventListener(e,follow);
document.addEventListener('visibilitychange',follow);
slider.addEventListener('input',()=>renderNotes());
toggle.addEventListener('click',follow);
new ResizeObserver(()=>renderNotes(true)).observe(wrap);
refreshToggle();

 player.addEventListener('timeupdate',stamp);
 window.addEventListener('storage',e=>{if(e.key===key||e.key===null){items=read();draw()}});
 stamp();draw();
};
