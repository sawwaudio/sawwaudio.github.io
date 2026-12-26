const all=s=>[...document.querySelectorAll(s)],one=s=>document.querySelector(s)
function lang(code){
 document.documentElement.lang=code
 all('.lang button').forEach(b=>b.setAttribute('aria-pressed',String(b.textContent.toLowerCase()===code)))
 try{localStorage.lang=code}catch{}
}
all('.lang button').forEach(b=>b.onclick=()=>lang(b.textContent.toLowerCase()))
try{lang(localStorage.lang==='en'?'en':'ja')}catch{}
if(one('.round')){
 // 全曲をフルで聴ける：アルバムの音源（../album.m4a、先頭に索引あり）を曲の位置へ移動して再生する。
 const audio=new Audio(),rows=all('.row'),big=one('.round'),play=big.innerHTML,pause='<svg width="19" height="19" viewBox="0 0 20 20"><path stroke="currentColor" stroke-width="4" d="M6 2v16M14 2v16"/></svg>',wave=one('.wave')
 const SRC='../album.m4a?v=432-47-native',at=r=>Number(r.dataset.start),len=r=>Number(r.dataset.dur)
 window.saePlays?.(one('.by'),rows.map(r=>r.querySelector('.name')),audio,rows.map(at))
 const clock=t=>{t=Math.max(0,Math.floor(t));return Math.floor(t/60)+':'+String(t%60).padStart(2,'0')}
 let index=-1,seek,bars,pending=null
 function jump(t){if(audio.readyState>=1){audio.currentTime=t;pending=null}else pending=t}
 audio.onloadedmetadata=()=>{if(pending!==null)jump(pending)}
 function state(){
 const on=!audio.paused
 document.body.classList.toggle('playing',on)
 big.innerHTML=on?pause:play
 big.setAttribute('aria-label',on?'一時停止 / Pause':'再生 / Play')
 rows.forEach((r,i)=>{r.classList.toggle('active',i===index);r.querySelector('i').innerHTML=on&&i===index?pause:play;r.querySelector('button').setAttribute('aria-pressed',String(on&&i===index))})
 }
 function local(){return(pending!==null?pending:audio.currentTime||0)-at(rows[index])}
 function progress(){
 const row=rows[index],d=len(row)
 // 曲の終わりを越えたら、アルバムの流れのまま次の曲の表示へ移る（最後の曲は音源の終わりで止まる）
 if(!audio.paused&&local()>=d&&index<rows.length-1){show(index+1);return}
 const s=Math.min(Math.max(local(),0),d);seek.value=s
 one('.time').textContent=clock(s)+' / '+clock(d)
 bars.forEach((b,i)=>b.style.background=i/bars.length<s/d?'var(--gold)':'')
 }
 function toggle(){
 if(!audio.paused)return audio.pause()
 if(!audio.src){audio.preload='auto';audio.src=SRC}
 one('#warning').hidden=true
 if(local()<0||local()>=len(rows[index]))jump(at(rows[index]))
 try { if(navigator.audioSession) navigator.audioSession.type='playback' } catch {}
 audio.play().catch(e=>{if(e.name!=='AbortError')one('#warning').hidden=false})
 }
 function show(i){
 index=i;const row=rows[i],num=row.dataset.id
 all('[data-film]').forEach(a=>a.href='../?track='+num)
 all('[data-credits]').forEach(a=>a.href='../credits.html#track'+num)
 one('.read b').textContent=row.querySelector('.name span').textContent
 wave.innerHTML=row.dataset.bars.split(',').map(v=>'<span style="height:'+v*2.25+'%"></span>').join('')+'<input aria-label="再生位置 / Seek" type="range" min="0" max="'+len(row)+'" step=".1" value="0">'
 seek=one('.wave input');bars=all('.wave span');seek.oninput=()=>{jump(at(rows[index])+Number(seek.value));progress()}
 state();progress()
 }
 function select(i,start=true){
 i=(i+rows.length)%rows.length
 if(i===index)return toggle()
 if(start)try{history.replaceState(history.state,'','#track'+rows[i].dataset.id)}catch{}
 audio.pause();show(i);jump(at(rows[i]))
 if(start)toggle()
 }
 audio.ontimeupdate=progress;audio.onpause=audio.onplay=state
 audio.onended=()=>{show(rows.length-1);jump(at(rows[rows.length-1]));state();progress()}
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
