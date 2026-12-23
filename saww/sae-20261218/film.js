// The audio element owns the clock. Do not infer scene boundaries from redraw counts.
(()=>{
 let envelope;
 window.filmReady=fetch('analysis.bin?v=432-47').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(buf=>{envelope=new Uint8Array(buf)});
 window.paintFilm=(canvas,album,T)=>{
  let song,local=T;
  for(const track of album.tracks){
   song=track;
   if(local<track.duration)break;
   local-=track.duration;
  }
  if(window.paintSurfacing(canvas,T))return;
  const u=Math.max(0,Math.min(T*30,envelope.length/4-1)), a=Math.floor(u),b=a*4,h=Math.min(b+4,envelope.length-4),w=u-a;
  const band=k=>(envelope[b+k]*(1-w)+envelope[h+k]*w)/255;
  const F={id:song.id,t:local,T,d:song.duration,u:local/song.duration,low:band(0),mid:band(1),high:band(2),hit:band(3),beat:local*song.bpm/60};
  if(song.id===17 && local>205){
   const r=Math.min(1,(local-205)/10);
   F.beat+=(10*(r**3-.5*r**4)+Math.max(0,local-215))*8/60;
  }
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.save();ctx.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
  const paint=window[{21:'botanical',17:'botanical',28:'botanical',9:'immersion',16:'immersion',20:'immersion',3:'night',19:'night',24:'night',18:'objects',2:'objects',10:'objects',22:'emulsion',13:'emulsion',7:'emulsion'}[song.id]];
  ctx.save();paint(ctx,F);ctx.restore();
  const living=window[{21:'aviary',9:'ricefield',16:'ricefield',20:'ricefield',28:'garden',3:'garden',19:'garden',7:'chorus',24:'garden',2:'shore',10:'shore',17:'plateau',22:'plateau',13:'plateau'}[song.id]];
  if(living)living(ctx,F);
  const print=window[{21:'waterprint',16:'waterprint',20:'waterprint',28:'weave',19:'weave',18:'weave'}[song.id]];
  if(print)print(ctx,F);
  if(window.passage)window.passage(ctx,F);
  ctx.restore();
 };
})();
