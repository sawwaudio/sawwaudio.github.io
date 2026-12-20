'use strict'
// Pairs share the audio clock. Only the kick changes between the two mixes.
window.dowwKick = (takeOver,context,tr) => {
 const deck=document.getElementById('kickDeck')
 if(!deck)return
 const one=s=>deck.querySelector(s),all=s=>[...deck.querySelectorAll(s)]
 const pads=all('[data-kick]'),modes=all('[data-kick-loop]'),dots=all('#kickLights i')
 const status=one('#kickState'),idle=status.textContent,needle=one('#kickNeedle')
 const fallback=one('#kickFallback'),audio=one('audio'),gain=one('#kickGain')
 const beat=60/128,bank=new Map(),reduce=matchMedia('(prefers-reduced-motion:reduce)')
 let ctx,bus,active,pending,mode='',ticket=0,frame,limit
 const key=(kind,side=deck.dataset.side)=>kind+side
 const pressed=(b,on)=>b.setAttribute('aria-pressed',String(on))
 const level=()=>gain.valueAsNumber/100
 const route=name=>+(name===key(mode))
 function display(kind){
  mode=kind
  for(const b of modes)pressed(b,b.dataset.kickLoop===kind)
  const label=modes.find(b=>b.dataset.kickLoop===kind)
  status.textContent=label ? label.textContent+'　 /　'+tr('4小節','4 bars') : idle
 }
 function mark(n){
  for(const [i,d] of dots.entries())d.classList.toggle('lit',i===n)
 }
 function hideClock(){
  cancelAnimationFrame(frame)
  needle.hidden=true;mark(-1)
 }
 function tick(group){
  if(group!==active)return
  const elapsed=ctx.currentTime-group.start
  if(elapsed>=0){
   const pos=elapsed%beat
   if(!reduce.matches){
    mark(Math.floor(elapsed/beat)%4)
    needle.hidden=pos>=.25
    if(!needle.hidden)needle.style.left=(pos*400)+'%'
   }
  }
  if(!reduce.matches)frame=requestAnimationFrame(()=>tick(group))
 }
 function release(){
  hideClock()
  const group=active
  active=null
  if(!group)return
  const at=ctx.currentTime
  group.out.gain.setValueAtTime(1,at)
  group.out.gain.linearRampToValueAtTime(0,at+.005)
  for(const {src} of group.tracks)src.stop(at+.005)
 }
 function stop(){
  ticket++;pending='';clearTimeout(limit)
  release()
  audio.pause()
  if(audio.currentTime)audio.currentTime=0
  display('')
 }
 function useNative(kind){
  stop()
  fallback.hidden=false
  one('#kickVolume').hidden=true
  display(kind)
  audio.dataset.kind=kind
  audio.loop=kind!=='hit'
  audio.src=deck.dataset[key(kind)]
  try{audio.volume=level()}catch{}
 }
 audio.onplay=()=>{
  takeOver()
  display(audio.loop?audio.dataset.kind:'hit')
 }
 audio.onended=()=>display('')
 audio.onerror=()=>{status.textContent=tr('FLACを再生できません','Could not play FLAC')}
 function update(){
  if(!active)return
  const at=ctx.currentTime
  for(const {amp,name} of active.tracks)amp.gain.setTargetAtTime(route(name),at,.005)
 }
 function load(name){
  if(!bank.has(name))bank.set(name,fetch(deck.dataset[name]).then(async res=>{
   if(!res.ok)throw Error('FLAC unavailable')
   const bytes=await res.arrayBuffer()
   const decoded=await new Promise((ok,no)=>ctx.decodeAudioData(bytes,ok,no))
   const duration=name.startsWith('hit')?beat:beat*16
   if(Math.abs(decoded.duration-duration)>.0001)throw Error('Unexpected FLAC duration')
   // Some 44.1 kHz decoders drop the last frame. Keep the 16-beat clock exact.
   const frames=Math.round(duration*ctx.sampleRate)
   if(duration>beat&&decoded.length!==frames){
    const fixed=ctx.createBuffer(1,frames,ctx.sampleRate)
    fixed.getChannelData(0).set(decoded.getChannelData(0).subarray(0,frames))
    return {name,decoded:fixed}
   }
   return {name,decoded}
  }))
  return bank.get(name)
 }
 function start(parts,hit){
  const retrigger=!!active
  release()
  const out=ctx.createGain()
  out.connect(bus)
  const group={out,tracks:[]}
  for(const {name,decoded} of parts){
   const src=ctx.createBufferSource(),amp=ctx.createGain()
   src.buffer=decoded
   src.loop=!hit
   amp.gain.value=route(name)
   src.connect(amp).connect(out)
   group.tracks.push({src,amp,name})
  }
  active=group
  group.start=ctx.currentTime+(retrigger ? .008 : .004)
  if(hit)group.tracks[0].src.onended=()=>{
   if(group===active){active=null;hideClock();display('')}
  }
  for(const {src} of group.tracks)src.start(group.start)
  tick(group)
 }
 async function play(kind){
  takeOver()
  if(!fallback.hidden){
   useNative(kind)
   audio.play().catch(e=>{if(e.name!=='AbortError')status.textContent=tr('下の ▶ で再生','Press play below')})
   return
  }
  if(active&&mode!=='hit'&&kind!=='hit'){
   display(kind);update();return
  }
  const id=++ticket,hit=kind==='hit'
  clearTimeout(limit)
  pending=kind
  const fail=()=>{if(id===ticket)useNative(kind)}
  limit=setTimeout(fail,6500)
  status.textContent=tr('音声を準備中…','Loading audio…')
  try{
   if(!ctx){
    ctx=context()
    bus=ctx.createGain()
    bus.gain.value=level()
    bus.connect(ctx.destination)
   }
   const keys=hit?['hitA','hitB']:['soloA','soloB','mixA','mixB']
   const [,parts]=await Promise.all([ctx.resume(),Promise.all(keys.map(load))])
   if(id!==ticket)return
   clearTimeout(limit);pending=''
   display(kind);start(parts,hit)
  }catch{fail()}
 }
 for(const b of pads)b.onclick=()=>{
  deck.dataset.side=b.dataset.kick
  for(const pad of pads)pressed(pad,b===pad)
  if(pending==='solo'||pending==='mix')return
  if(mode&&mode!=='hit'&&!pending){
   if(active)update()
   else play(mode)
  }else play('hit')
 }
 for(const b of modes)b.onclick=()=>play(b.dataset.kickLoop)
 gain.oninput=()=>{
  one('output').textContent=gain.value+'%'
  if(bus)bus.gain.setTargetAtTime(level(),ctx.currentTime,.006)
 }
 one('#kickStop').onclick=stop
 deck.addEventListener('keydown',e=>{if(e.key==='Escape')stop()})
 deck.hidden=false
 return {stop}
}
