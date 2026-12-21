'use strict'
;(()=>{
 const one=(s,el=document)=>el.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const ja=document.documentElement.lang==='ja',tr=(a,b)=>ja?a:b
 const data=window.dowwAudio,main=one('#maintrack'),seek=one('#seek'),art=one('#art')
 const render=window.dowwVision(art),motion=one('#motion'),err=one('#err')
 const time=t=>Math.floor(t/60)+':'+String(Math.floor(t%60)).padStart(2,'0')
 const state=(b,on,label)=>{b.classList.toggle('playing',on);b.setAttribute('aria-label',label)
  if(one('span',b))one('span',b).textContent=label}
 let visible=true,animate=!matchMedia('(prefers-reduced-motion:reduce)').matches
 let ctx,buffers,started=0,looping=false,nodes=[],generation=0,frame=0,last=-1000
 const chapters=all('.tide-cues [data-jump]')
 const loop=one('#loopplay'),status=one('#mixstatus'),lanes=all('.lane')
 const cuts=all('.cut').map(el=>({el,a:one('audio',el),btn:one('button',el),canvas:one('canvas',el)}))
 const media=[main,...cuts.map(c=>c.a)]
 const comparison=cuts.find(c=>c.btn.dataset.clip==='low-extraction-ab').a
 const six=cuts.find(c=>c.btn.dataset.clip==='six-lines').a
 const movie=one('#movie'),watch=one('#watch'),picture=one('.filmimage'),movieStatus=one('#movieStatus')
 const narrow=matchMedia('(max-width:620px)')
 // FLAC owns the clock. The inline edits contain no audio stream.
 let following=false,playID=0
 function alignMovie(force=false){
  if(!movie.readyState||movie.seeking)return
  const d=six.currentTime-movie.currentTime
  if(force||Math.abs(d)>.14)movie.currentTime=six.currentTime
  else if(following)movie.playbackRate=1+Math.max(-.04,Math.min(.04,d*.7))
 }
 function followMovie(){
  const src=narrow.matches?movie.dataset.tall:movie.dataset.wide
  if(movie.getAttribute('src')!==src||movie.error){
   picture.classList.remove('ready')
   movie.src=src
  }
  const id=++playID
  following=true
  movie.muted=true
  movieStatus.textContent=''
  movie.play().catch(e=>{
   if(id!==playID||e.name==='AbortError')return
   following=false
   picture.classList.remove('ready')
   movieStatus.textContent=tr('動画を読み込めません。音声だけで再生します。','Video unavailable. Playing the audio only.')
  })
 }
 movie.onplaying=()=>{
  if(!following){movie.pause();return}
  alignMovie()
  picture.classList.add('ready')
 }
 six.onseeking=()=>alignMovie(true)
 six.onplaying=()=>{if(movie.paused&&following)followMovie();else alignMovie()}
 six.onwaiting=()=>{if(following&&movie.readyState>=2)movie.pause()}
 six.addEventListener('pause',()=>{
  following=false;playID++;movie.pause()
  movieStatus.textContent=''
  if(!six.currentTime||six.ended)picture.classList.remove('ready')
 })
 narrow.addEventListener('change',()=>{
  if(!six.paused)followMovie()
  else picture.classList.remove('ready')
 })
 watch.onclick=()=>play(six)
 const steps=all('[data-six]'),sixNow=one('#sixNow'),intro=sixNow.textContent
 let currentStep=-2
 function showStep(){
  if(following)alignMovie()
  const n=six.paused&&six.currentTime===0?-1:Math.min(steps.length-1,Math.floor(six.currentTime/4))
  if(currentStep===n)return
  currentStep=n
  steps.forEach((b,i)=>b.setAttribute('aria-current',String(i===n)))
  sixNow.textContent=n<0?intro:(n?'＋ '+steps[n].lastChild.textContent+'　':'')+steps[n].dataset.title
 }
 const cues=all('[data-cue]'),ab=one('#abNow'),initial=ab.textContent
 let previous=-2
 function indicate(){
  const n=comparison.paused&&comparison.currentTime===0?-1:Math.min(7,Math.floor(comparison.currentTime/2))
  if(n===previous)return
  previous=n
  const pick=Math.floor(n/2)
  cues.forEach((b,i)=>b.setAttribute('aria-current',String(i===pick)))
  ab.textContent=n<0?initial:cues[pick].lastChild.textContent+'　/　'+(n%2?'B　ON':'A　OFF')
 }
 const normal=status.textContent
 const waves=new WeakMap()
 function wave(canvas,name,f,color='#ff8656',off=false){
  const dpr=Math.min(devicePixelRatio||1,2),w=Math.round(canvas.clientWidth*dpr),h=Math.round(canvas.clientHeight*dpr)
  if(!w||!h)return
  let stored=waves.get(canvas)
  if(!stored||stored.w!==w||stored.h!==h){
   canvas.width=w;canvas.height=h
   const points=data[name],step=(name==='tidal-seam'?3:3.6)*dpr, bars=Math.floor(w/step)
   const path=new Path2D()
   for(let i=0;i<bars;i++){
    const a=Math.floor(i*points.length/bars),b=Math.ceil((i+1)*points.length/bars)
    const v=Math.max(...points.slice(a,b))/100
    const height=Math.max(2*dpr,h*v)
    path.rect(i*w/bars,(h-height)/2,step*.63,height)
   }
   stored={w,h,path};waves.set(canvas,stored)
  }
  const g=canvas.getContext('2d')
  g.clearRect(0,0,w,h);g.fillStyle=off?'#44454a':'#858487';g.fill(stored.path)
  if(off)return
  g.save();g.beginPath();g.rect(0,0,w*f,h);g.clip();g.fillStyle=color;g.fill(stored.path);g.restore()
  if(f>0&&f<1)g.fillRect(Math.floor(w*f),0,1.4*dpr,h)
 }
 function drawKnot(t){
  const pos=Math.min(data.signal.length-3,Math.floor(30*t)*3)
  render(t,...data.signal.slice(pos,pos+3).map(v=>v/255))
 }
 function update(){
  const t=main.currentTime
  const duration=Number.isFinite(main.duration)&&main.duration>0?main.duration:+seek.max
  seek.value=t;one('#clock').textContent=time(t)+' / '+time(duration)
  wave(one('#master'),'tidal-seam',Math.min(1,t/duration))
  for(const [i,b] of chapters.entries()){
   const next=chapters[i+1]
   const active=t>=+b.dataset.jump&&t<(next?+next.dataset.jump:duration)
   if(active!==b.hasAttribute('aria-current')){
    if(active)b.setAttribute('aria-current','time')
    else b.removeAttribute('aria-current')
   }
  }
  if(visible&&animate&&!main.paused)drawKnot(t)
  indicate()
  showStep()
  for(const c of cuts){
   const duration=Number(c.btn.dataset.seconds)
   wave(c.canvas,c.btn.dataset.clip,c.a.currentTime/duration)
   one('time',c.el).textContent=time(Math.max(0,Math.ceil(duration-c.a.currentTime)))
  }
  const period=buffers?.[0]?.duration
  const pos=looping&&nodes.length&&period?Math.max(0,ctx.currentTime-started)%period/period:1
  for(const l of lanes)wave(one('canvas',l),l.dataset.part,pos,getComputedStyle(l).getPropertyValue('--signal').trim(),l.getAttribute('aria-pressed')!=='true')
 }
 function tick(now){
  frame=0
  if(now-last>=33){update();last=now}
  if(looping||media.some(a=>!a.paused))frame=requestAnimationFrame(tick)
 }
 function refresh(){cancelAnimationFrame(frame);last=-1000;frame=requestAnimationFrame(tick)}
 function toggleMotion(){
  motion.setAttribute('aria-pressed',String(animate))
  if(animate)drawKnot(main.currentTime)
  else render(0,0,0,0)
 }
 motion.onclick=()=>{animate=!animate;toggleMotion()}
 toggleMotion()
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{visible=entries[0].isIntersecting}).observe(art)
 function stopLoop(){
  generation++;looping=false
  for(const {src,amp} of nodes){
   amp.gain.setTargetAtTime(0,ctx.currentTime,.004);src.stop(ctx.currentTime+.025)
  }
  nodes=[];state(loop,false,tr('ループ再生','Play loop'));status.textContent=normal
  refresh()
 }
 function context(){
  if(!ctx){
   const Context=window.AudioContext||window.webkitAudioContext
   try{ctx=new Context({sampleRate:48000})}catch{ctx=new Context()}
  }
  return ctx
 }
 const kick=window.dowwKick?.(()=>silence(kick),context,tr)
 function silence(except){
  if(except!==kick)kick?.stop()
  if(looping)stopLoop()
  for(const a of media)if(a!==except){a.pause();if(a!==main&&a.currentTime)a.currentTime=0}
  err.textContent=''
 }
 function showError(e,a){
  if(e.name==='AbortError')return
  const msg=tr('再生できません。通信環境とブラウザーのFLAC対応を確認してください。','Cannot play. Check your connection and FLAC support.')
  if(a===main)err.textContent=msg
  else if(a)a.closest('.cut').querySelector('time').textContent=tr('エラー','Error')
  else status.textContent=msg
 }
 function play(a,at){
  if(!a.paused&&at==null){a.pause();return}
  silence(a)
  if(at!=null){
   if(a.readyState>0)a.currentTime=at
   else a.onloadedmetadata=()=>{a.currentTime=at;a.onloadedmetadata=null}
  }
  if(a===six)followMovie()
  a.play().catch(e=>{
   if(a===six&&e.name!=='AbortError'){following=false;movie.pause();movieStatus.textContent=tr('音声を再生できません。','Audio playback failed.')}
   showError(e,a)
  })
 }
 for(const a of media){
  const sync=()=>{
   const on=!a.paused
   if(a===six){
    state(watch,on,on?tr('一時停止','Pause'):tr('動画を再生','Play film'))
    one('time',watch).textContent=time(Math.ceil(16-six.currentTime))
   }
   if(a===main)for(const b of all('[data-main]'))state(b,on,on?tr('一時停止','Pause'):tr('曲を聴く','Play track'))
   else{const c=cuts.find(c=>c.a===a);state(c.btn,on,one('h3',c.el).textContent+' '+(on?tr('一時停止','Pause'):tr('再生','Play')))}
   refresh()
  }
  a.addEventListener('play',sync);a.addEventListener('pause',sync)
  a.addEventListener('ended',()=>{a.currentTime=0;sync()})
 }
 for(const b of all('[data-main]'))b.onclick=()=>play(main)
 for(const b of all('[data-jump]'))b.onclick=()=>{
  play(main,+b.dataset.jump)
  if(!chapters.includes(b))one('#tidal-seam').scrollIntoView({block:'center'})
 }
 for(const c of cuts)c.btn.onclick=()=>play(c.a)
 for(const b of cues)b.onclick=()=>play(comparison,+b.dataset.cue)
 for(const b of steps)b.onclick=()=>play(six,+b.dataset.six)
 seek.oninput=()=>{const t=+seek.value
  if(main.readyState){main.currentTime=t;if(animate)drawKnot(t);refresh()}
  else play(main,t)
 }
 for(const [i,l] of lanes.entries())l.onclick=()=>{
  const on=l.getAttribute('aria-pressed')!=='true'
  l.setAttribute('aria-pressed',String(on));one('i',l).textContent=on?'ON':'OFF'
  if(nodes[i])nodes[i].amp.gain.setTargetAtTime(on?1:0,ctx.currentTime,.009)
  status.textContent=lanes.every(el=>el.getAttribute('aria-pressed')==='false')?tr('全パートがオフです。','All parts muted.'):normal
  refresh()
 }
 loop.onclick=async()=>{
  if(looping){stopLoop();return}
  silence();looping=true
  const ticket=++generation
  state(loop,true,tr('停止','Stop'))
  status.textContent=tr('3つのFLACを準備中…','Loading three FLAC parts…')
  try{
   await context().resume()
   if(!buffers)buffers=await Promise.all(lanes.map(async l=>{
    const r=await fetch(l.dataset.src)
    if(!r.ok)throw Error('unavailable')
    return ctx.decodeAudioData(await r.arrayBuffer())
   }))
   if(generation!==ticket)return
   started=ctx.currentTime+.055
   for(const [i,buf] of buffers.entries()){
    const src=ctx.createBufferSource(),amp=ctx.createGain()
    src.buffer=buf;src.loop=true;src.loopEnd=buf.duration
    amp.gain.value=lanes[i].getAttribute('aria-pressed')==='true'?1:0
    src.connect(amp).connect(ctx.destination);src.start(started)
    nodes.push({src,amp})
   }
   status.textContent=lanes.some(l=>l.getAttribute('aria-pressed')==='true')?normal:tr('全パートがオフです。','All parts muted.')
   refresh()
  }catch(e){if(ticket===generation){stopLoop();showError(e)}}
 }
 for(const item of all('.touritem'))item.ontoggle=()=>{
  if(!item.open)return
  const img=one('#panelpic')
  img.src=img.dataset[item.dataset.view]||'/assets/apps/doww/'+item.dataset.view+'.webp'
  img.alt='DOWW '+one('summary',item).innerText
  for(const sibling of all('.touritem'))if(sibling!==item)sibling.open=false
 }
 const about=one('#dowwInfo>details')
 if(about)about.ontoggle=()=>{if(!about.open)one('details',about).open=false}
 window.addEventListener('pagehide',()=>silence())
 document.addEventListener('visibilitychange',()=>{if(document.hidden)silence()})
 window.addEventListener('resize',refresh);refresh()
})()
