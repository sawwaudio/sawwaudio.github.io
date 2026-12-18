const all=s=>[...document.querySelectorAll(s)],one=s=>document.querySelector(s)
function lang(code){
 document.documentElement.lang=code
 all('.lang button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent.toLowerCase()===code)))
 try{localStorage.lang=code}catch{}
}
all('.lang button').forEach(b=>b.onclick=()=>lang(b.textContent.toLowerCase()))
try{lang(localStorage.lang==='en'?'en':'ja')}catch{}
if(one('.round')){
 const audio=new Audio(),rows=all('.row'),big=one('.round'),play=big.innerHTML,pause='<svg width="19" height="19" viewBox="0 0 20 20"><path stroke="currentColor" stroke-width="4" d="M6 2v16M14 2v16"/></svg>',wave=one('.wave')
 let index=-1,seek,bars
 function state(){
 const on=!audio.paused
 document.body.classList.toggle('playing',on)
 big.innerHTML=on?pause:play
 big.setAttribute('aria-label',on?'一時停止 / Pause':'試聴 / Play')
 rows.forEach((r,i)=>{r.classList.toggle('active',i===index);r.querySelector('i').innerHTML=on&&i===index?pause:play;r.querySelector('button').setAttribute('aria-pressed',String(on&&i===index))})
 }
 function progress(){
 let s=audio.currentTime||0;seek.value=s
 one('.time').textContent='0:'+String(Math.floor(s)).padStart(2,'0')+' / 0:20'
 bars.forEach((b,i)=>b.style.background=i/bars.length<s/20?'var(--gold)':'')
 }
 function toggle(){
 if(!audio.paused)return audio.pause()
 one('#warning').hidden=true
 audio.play().catch(e=>{if(e.name!=='AbortError')one('#warning').hidden=false})
 }
 function select(i,start=true){
 i=(i+rows.length)%rows.length
 if(i===index)return toggle()
 index=i;let row=rows[i]
 const num=row.dataset.id
 one('[data-track]').href='../tracks/'+num+'/'
 all('[data-film]').forEach(a=>a.href='../?track='+num)
 all('[data-credits]').forEach(a=>a.href='../credits.html#track'+num)
 if(start)try{history.replaceState(history.state,'','#track'+num)}catch{}
 audio.pause();audio.preload='metadata';audio.src='./art/'+row.dataset.id+'.mp3'
 one('.read b').textContent=row.querySelector('.name span').textContent
 wave.innerHTML=row.dataset.bars.split(',').map(v=>'<span style="height:'+v*2.25+'%"></span>').join('')+'<input aria-label="再生位置 / Seek" type="range" min="0" max="20" step=".1" value="0">'
 seek=one('.wave input');bars=all('.wave span');seek.oninput=()=>{audio.currentTime=Number(seek.value);progress()}
 state();progress();if(start)toggle()
 }
 audio.ontimeupdate=progress;audio.onpause=audio.onplay=state
 audio.onended=()=>{audio.currentTime=0;state();progress()}
 big.onclick=toggle;all('.steps button').forEach((b,i)=>b.onclick=()=>select(index+(i?1:-1)))
 rows.forEach((r,i)=>r.querySelector('button').onclick=()=>select(i))
 const dock=one('.dock')
 function sticky(){
  const bar=one('.bar')
  const below=dock.getBoundingClientRect().bottom<0
  dock.style.height=below?(dock.style.height||bar.offsetHeight+'px'):''
  bar.classList.toggle('fixed',below)
 }
 window.addEventListener('scroll',sticky,{passive:true})
 window.addEventListener('resize',sticky)
 function choose(){
  const n=rows.findIndex(r=>location.hash==='#track'+r.dataset.id)
  if(index!==Math.max(n,0))select(Math.max(n,0),false)
 }
 window.addEventListener('hashchange',choose)
 choose()
 sticky()
}
