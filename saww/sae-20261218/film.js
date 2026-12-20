// The audio element owns the clock. Do not infer scene boundaries from redraw counts.
(()=>{
 let envelope;
 window.filmReady=fetch('analysis.bin?v=19').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(buf=>{envelope=new Uint8Array(buf)});
 // Match the time added to the sustained notes, with 2 s and 10 s ramps.
 // The existing shots and their beat cues run on the original score clock.
 function scoreTime(t){
  if(t<=2)return t;
  if(t>=323)return t-10;
  let source=t;
  for(let i=0;i<6;i++){
   const a=Math.min(2,source-2),b=Math.min(10,Math.max(0,source-303));
   const span=a/2-Math.sin(Math.PI*a/2)/Math.PI+Math.max(0,Math.min(299,source-4))
      +b/2+5*Math.sin(Math.PI*b/10)/Math.PI;
   source=t-span*4/122;
  }
  return source;
 }
 window.paintFilm=(canvas,album,T)=>{
  let song,local=T;
  for(const track of album.tracks){
   song=track;
   if(local<track.duration)break;
   local-=track.duration;
  }
  const skipping=song.id===18;
  const elapsed=skipping?scoreTime(local):local;
  const sceneTime=T>=2121?T-10:T-local+elapsed;
  if(window.paintSurfacing(canvas,sceneTime))return;
  local=elapsed;
  const u=Math.max(0,Math.min(T*30,envelope.length/4-1)), a=Math.floor(u),b=a*4,h=Math.min(b+4,envelope.length-4),w=u-a;
  const band=k=>(envelope[b+k]*(1-w)+envelope[h+k]*w)/255;
  // The inserted 63 bars have their own shot. Resume the original scene's clock afterwards.
  const duration=song.id===18?195:song.duration;
  if(song.id===18 && local>=216)local-=120;
  const F={id:song.id,t:local,T:sceneTime>=2012?sceneTime-120:sceneTime,d:duration,u:local/duration,low:band(0),mid:band(1),high:band(2),hit:band(3),beat:local*(skipping?126:song.bpm)/60};
  if(song.id===17 && local>205){
   const r=Math.min(1,(local-205)/10);
   F.beat+=(10*(r**3-.5*r**4)+Math.max(0,local-215))*8/60;
  }
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.save();ctx.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
  const paint=window[{21:'botanical',17:'botanical',28:'botanical',9:'immersion',16:'immersion',20:'immersion',3:'night',19:'night',24:'night',18:'objects',2:'objects',10:'objects',22:'emulsion',13:'emulsion',7:'emulsion'}[song.id]];
  ctx.save();paint(ctx,F);ctx.restore();
  const living=window[{21:'aviary',9:'ricefield',16:'ricefield',20:'ricefield',28:'garden',3:'garden',19:'garden',7:'chorus',24:'garden',18:'shore',2:'shore',10:'shore',17:'plateau',22:'plateau',13:'plateau'}[song.id]];
  if(living)living(ctx,F);
  const print=window[{21:'waterprint',16:'waterprint',20:'waterprint',28:'weave',19:'weave',18:'weave'}[song.id]];
  if(print)print(ctx,F);
  if(window.passage)window.passage(ctx,F);
  ctx.restore();
 };
})();
