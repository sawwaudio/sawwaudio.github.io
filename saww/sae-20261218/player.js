(async function(){
'use strict';
const $=s=>document.querySelector(s), stage=$('#stage'), canvas=$('#screen'), audio=$('audio'), seek=$('#seek');
const pad=n=>String(n).padStart(2,'0'), clock=t=>Math.floor(t/60)+':'+pad(Math.floor(t%60));
const show=s=>{$('#msg').textContent=s};
let data;
const ready=Promise.resolve(window.filmReady).then(()=>typeof window.paintFilm==='function',()=>false);
try{
  const r=await fetch('album.json?v=20',{cache:'no-store'});
  if(!r.ok) throw Error('Album unavailable');
  data=await r.json();

}catch(err){
  $('#flash').textContent='曲目を読み込めませんでした。ページを再読み込みしてください。';
  return;
}
const songs=data.tracks,starts=[];
let total=0;
for(const t of songs){starts.push(total);total+=Number(t.duration)}
const first=songs.findIndex(t=>t.title.startsWith('Submerged Steps'));
const buttons=[];
const panel=$('#nowWave'),active=panel.cloneNode(true);
active.id='activeWave';
const waves=[panel,active].map(el=>({
  root:el,
  range:el.querySelector('input'),
  meter:el.querySelector('.waveform'),
  elapsed:el.querySelector('time'),
  length:el.querySelector('time:last-child')
}));
let levels;
let selectedBars=-1;
const waveCache=new Map();
function paintBars(i){
  if(!levels || i<0 || i===selectedBars)return;
  selectedBars=i;
  if(!waveCache.has(i)){
    const image=document.createElement('canvas');
    const count=168;
    image.width=count*5;image.height=68;
    const ctx=image.getContext('2d');
    const step=songs[i].duration*30/count;
    for(let n=0;n<count;n++){
      const offset=starts[i]*30;
      const a=offset+Math.floor(step*n),end=offset+Math.floor(step*(n+1));
      let peak=0,rms=0;
      for(let k=a;k<end;k++){
        const v=levels[4*k]*.36+levels[4*k+1]*.42+levels[4*k+2]*.12+levels[4*k+3]*.10;
        rms+=v*v;peak=Math.max(peak,v);
      }
      const height=Math.max(5,Math.min(68,(peak*.35+Math.sqrt(rms/(end-a))*.65)*.37));
      ctx.fillRect(n*5,(68-height)/2,3.6,height);
    }
    waveCache.set(i,'url("'+image.toDataURL()+'")');
  }
  waves[0].meter.style.setProperty('--bars',waveCache.get(i));
  waves[0].meter.style.setProperty('--size','80%');
}
function indicators(){
  buttons.forEach((button,i)=>{
    const playing=i===current&&!audio.paused&&!audio.ended;
    button.classList.toggle('running',playing);
    button.setAttribute('aria-label',(playing?'一時停止 ':'再生 ')+pad(i+1)+' '+songs[i].title+(songs[i].ja?' '+songs[i].ja:''));
  });
}
function updateTrack(t){
  const sec=t-starts[current];
  const duration=songs[current].duration;
  for(const w of waves){
    w.range.value=sec;
    w.meter.style.setProperty('--at',(100*sec/duration)+'%');
    if(Math.floor(t)!==Math.floor(last)){
      w.elapsed.textContent=clock(sec);
      w.range.setAttribute('aria-valuetext',clock(sec)+' / '+clock(duration));
    }
  }
}
let opening=true;
let motion=!matchMedia("(prefers-reduced-motion: reduce)").matches,loaded=false;
let current=-1, pending=null, last=-1, token=0, raf=0, timer=0, drag=false, failed=false;
seek.max=total;
$('#total').textContent=clock(total);
const at=()=>pending??audio.currentTime;
function display(){
  const on=motion&&!failed;
  $('#still').hidden=on&&loaded&&!opening;
  $('#motion').setAttribute('aria-pressed',String(on));
  $('#motion').disabled=failed;
  $('#motion').textContent=failed?'音声のみ':on?'映像 ON':'映像 OFF';
}
$('#motion').onclick=()=>{motion=!motion;display();last=-1;draw(at());wake()};
function expose(i){
  if(i===current)return;
  current=i;
  const t=songs[i];
  buttons[i].parentElement.append(active);
  for(const w of waves){
    w.range.max=t.duration;
    w.range.setAttribute('aria-label',t.title+' の再生位置');
    w.length.textContent=clock(t.duration);
  }
  paintBars(i);
  indicators();
  $('#name').textContent=t.title;
  $('#no').textContent=pad(i+1)+' / '+pad(songs.length);
  const num=pad(i+1);
  $('#track-num').textContent=num;
  document.querySelectorAll('[data-credits]').forEach(a=>a.href='credits.html#track'+num);
  document.querySelectorAll('[data-preview]').forEach(a=>a.href='store/#track'+num);
  $('#prev').disabled=i===0;
  $('#next').disabled=i===songs.length-1;
  buttons.forEach((b,j)=>b.setAttribute('aria-current',j===i));
  if('mediaSession' in navigator && 'MediaMetadata' in window){
    navigator.mediaSession.metadata=new MediaMetadata({title:t.title,artist:data.artist,album:data.title,artwork:[{src:'cover.jpg',type:'image/jpeg'}]});
  }
}
function draw(now){
  const t=Math.min(total,Math.max(0,now));
  if(opening && (t>0 || !audio.paused)){
    opening=false;
    display();
  }
  let i=songs.length-1;
  while(i>0&&t<starts[i])i--;
  expose(i);
  updateTrack(t);
  if(!drag)seek.value=t;
  if(Math.floor(t)!==Math.floor(last)){
    $('#elapsed').textContent=clock(t);
    seek.setAttribute('aria-valuetext',clock(t)+' / '+clock(total));
  }
  $('.scrub').style.setProperty('--pct',100*t/total+'%');
  if(motion&&loaded&&!failed&&t!==last){
    try{
      window.paintFilm(canvas,data,Math.min(t,total-.001));
    }catch(err){
      failed=true;
      display();
      console.error(err);
    }
  }
  last=t;
}
function tick(){
  raf=0;
  const t=at();
  if(!drag&&Math.abs(t-last)>=(motion&&loaded&&!failed?1/31:.1))draw(t);
  if(!audio.paused&&!document.hidden)raf=requestAnimationFrame(tick);
}
function loop(){
  if(!raf&&!audio.paused&&!document.hidden)raf=requestAnimationFrame(tick);
}
function resize(){
  const full=document.body.classList.contains('theatre');
  const width=full?Math.min(canvas.clientWidth,canvas.clientHeight*16/9):canvas.clientWidth;
  const w=Math.max(960,Math.min(full?1920:1440,Math.round(width*(devicePixelRatio||1)/16)*16));
  if(canvas.width===w)return;
  canvas.width=w;canvas.height=w*9/16;
  last=-1;
  draw(at());
}
function cue(t){
  pending=Math.min(total-.01,Math.max(0,t));
  draw(pending);
  if(audio.readyState>0){audio.currentTime=pending;pending=null}
}
function problem(){
  show('音源を読み込めません。接続を確認して、もう一度再生してください。');
  wake();
}
function start(){
  const seq=++token;
  show('');
  if(audio.error){pending=Math.min(total-.01,at());audio.load()}
  try { if(navigator.audioSession) navigator.audioSession.type='playback' } catch {}
  audio.play().catch(e=>{if(token===seq&&e.name!=='AbortError')problem()});
}
function go(t){
  cue(t);start();wake();
}
function toggle(){
  if(!audio.paused)audio.pause();
  else{if(audio.ended)cue(0);start()}
  wake();
}
function focusPlayer(){
  if(stage.getBoundingClientRect().top<-3) stage.scrollIntoView({block:'start'});
}
for(const [i,t] of songs.entries()){
  const li=document.createElement('li'),button=document.createElement('button');
  button.className='track';button.dataset.track=pad(i+1);
  button.innerHTML='<span class="num"></span><span class="disc"></span><b></b><time></time>';
  button.querySelector('.disc').append($('#toggle svg').cloneNode(true));
  button.querySelector('.num').textContent=pad(i+1);
  const label=button.querySelector('b');
  label.textContent=t.title;
  label.lang='en';
  if(t.ja){
    const small=document.createElement('small');
    small.lang='ja';
    small.textContent=t.ja;
    label.append(small);
  }
  button.querySelector('time').textContent=clock(t.duration);
  button.onclick=()=>{
    if(i!==current||audio.ended){
      go(starts[i]);
      requestAnimationFrame(()=>{
        const rect=li.getBoundingClientRect();
        const top=getComputedStyle(stage).position==='sticky'?stage.getBoundingClientRect().bottom:0;
        if(rect.top<top)window.scrollBy(0,rect.top-top-4);
        else if(rect.bottom>innerHeight)window.scrollBy(0,rect.bottom-innerHeight+8);
      });
    }
    else toggle();
  };
  $('#list').append(li);li.append(button);buttons.push(button);
  if(i){
    const mark=document.createElement('b');
    mark.style.left=100*starts[i]/total+'%';$('#ticks').append(mark);
  }
}
window.saePlays?.($('.names'),buttons.map(b=>b.querySelector('b')),audio,starts);
window.albumNotes?.({audio,starts,songs,go,at,total,clock,pad});
function wake(){
  document.body.classList.remove('quiet');
  clearTimeout(timer);
  if(!audio.paused&&!drag&&document.body.classList.contains('theatre')){
    timer=setTimeout(()=>document.body.classList.add('quiet'),2450);
  }
}
const body=document.body, full=$('#full'),turn=$('#turn');
const nativeStage=()=>document.fullscreenElement||document.webkitFullscreenElement;
const portrait=matchMedia('(orientation:portrait)');
function rotate(on){
  body.classList.toggle('turned',on);
  turn.setAttribute('aria-pressed',String(on));
  turn.querySelector('span').textContent=on?'縦向き':'横向き';
  wake();requestAnimationFrame(resize);
}
turn.onclick=()=>rotate(!body.classList.contains('turned'));
window.addEventListener('resize',()=>{
  if(!portrait.matches&&body.classList.contains('turned'))rotate(false);
});
function theatre(on){
  body.classList.toggle('theatre',on);
  for(const area of [$('header'),$('.below')])area.inert=on;
  full.setAttribute('aria-label',on?'全画面を終了':'全画面にする');
  full.setAttribute('aria-pressed',String(on));
  full.querySelector('span').textContent=on?'終了':'全画面';
  if(!on)rotate(false);
  wake();
  requestAnimationFrame(resize);
}
// Embedded browsers may expose the API and still refuse the request.
// Keep the same player and clock in our viewport-sized layout in that case.
function nativeView(){
  const request=stage.requestFullscreen||stage.webkitRequestFullscreen;
  if(!request||nativeStage())return;
  try{Promise.resolve(request.call(stage)).catch(()=>{})}catch{}
}
function fullscreen(){
  if(body.classList.contains('theatre')){
    if(nativeStage()===stage){
      const leave=document.exitFullscreen||document.webkitExitFullscreen;
      try{Promise.resolve(leave.call(document)).catch(()=>{})}catch{}
    }
    theatre(false);
  }else{
    theatre(true);
    nativeView();
  }
}
function syncView(){theatre(nativeStage()===stage)}
document.addEventListener('fullscreenchange',syncView);
document.addEventListener('webkitfullscreenchange',syncView);
stage.addEventListener('pointermove',e=>{if(e.pointerType==='mouse')wake()});
stage.addEventListener('focusin',wake);
$('#still').onclick=canvas.onclick=()=>{
  if(document.body.classList.contains('theatre')&&document.body.classList.contains('quiet'))wake();
  else toggle();
};
$('#full').onclick=fullscreen;
$('#toggle').onclick=toggle;
$('#prev').onclick=()=>{if(current>0)go(starts[current-1])};
$('#next').onclick=()=>{if(current<songs.length-1)go(starts[current+1])};
$('#top').onclick=()=>{go(0);focusPlayer()};
const currentSuite=$('#current-suite');
currentSuite.hidden=false;
currentSuite.onclick=()=>{go(starts[7]);focusPlayer()};
$('#trilogy').onclick=()=>{go(starts[first]);focusPlayer()};
for(const w of waves){
  w.range.onpointerdown=()=>{drag=true;wake()};
  w.range.oninput=()=>{
    const target=Math.min(songs[current].duration-.05,Number(w.range.value));
    cue(starts[current]+target);wake();
  };
  w.range.onpointercancel=w.range.onpointerup=w.range.onlostpointercapture=()=>{drag=false;wake()};
}
$('#highlight').addEventListener('click',e=>{
  e.preventDefault();
  go(424);
  focusPlayer();
});
seek.onpointerdown=()=>{drag=true;wake()};
seek.oninput=()=>{cue(Number(seek.value));wake()};
seek.onpointercancel=seek.onpointerup=seek.onlostpointercapture=()=>{drag=false;wake()};
audio.onloadedmetadata=()=>{if(pending!==null)cue(pending)};
audio.ontimeupdate=()=>{
  if(document.hidden&&!drag){
    let i=songs.length-1;
    while(i>0&&at()<starts[i])i--;
    expose(i);
  }
};
audio.onplay=()=>{indicators();stage.classList.add('playing');$('#toggle').setAttribute('aria-label','一時停止');loop();wake()};
audio.onpause=()=>{indicators();stage.classList.remove('playing');$('#toggle').setAttribute('aria-label','再生');draw(at());wake()};
audio.onseeked=()=>draw(at());
audio.onended=()=>{draw(total);wake()};
audio.onwaiting=()=>{if(!audio.paused&&!audio.error)show('読み込み中…')};
audio.onplaying=()=>{show('');draw(at());loop()};
audio.onerror=problem;
window.addEventListener('resize',resize);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){draw(at());loop()}});
document.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return;
  if(e.key==='Escape'&&body.classList.contains('theatre')){fullscreen();return}
  if(e.target.closest('input,textarea,select,summary'))return;
  if(e.key==='f')fullscreen();
  if(e.code==='Space'&&!e.target.closest('button,a')){e.preventDefault();toggle()}
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
    e.preventDefault();cue(at()+(e.key==='ArrowRight'?10:-10));wake();
  }
});
if('mediaSession'in navigator){
  for(const [key,id] of [['nexttrack','#next'],['previoustrack','#prev']]){
    try{navigator.mediaSession.setActionHandler(key,()=>$(id).click())}catch{}
  }
}
$('.inner').hidden=$('#trilogy').hidden=$('.trackhead').hidden=false;
$('#flash').textContent='';
const q=new URLSearchParams(location.search);
const ix=Number(q.get('track'))-1;
let initial=starts[ix]??0;
if(q.has('trilogy'))initial=starts[first];
if(q.has('at')&&Number.isFinite(Number(q.get('at'))))initial=Number(q.get('at'));
display();
cue(initial);
if(q.get('full')==='1'){
  theatre(true);
  stage.addEventListener('click',e=>{
    if(e.isTrusted&&body.classList.contains('theatre')&&!e.target.closest('#full'))nativeView();
  },{once:true});
}
resize();
loaded=await ready;
fetch('analysis.bin?v=432-47',{cache:'force-cache'}).then(r=>{
  if(!r.ok)throw Error();
  return r.arrayBuffer();
}).then(buffer=>{
  levels=new Uint8Array(buffer);
  if(levels.length>=120*total)paintBars(current);
}).catch(()=>{});
failed=!loaded;
display();last=-1;draw(at());
})();
