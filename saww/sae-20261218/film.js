// The audio element owns the clock. Do not infer scene boundaries from redraw counts.
(()=>{
 let envelope;
 window.filmReady=fetch('analysis.bin').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(buf=>{envelope=new Uint8Array(buf)});
 window.paintFilm=(canvas,album,T)=>{
  let song,local=T;
  for(const track of album.tracks){
   song=track;
   if(local<track.duration)break;
   local-=track.duration;
  }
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
  paint(ctx,F);
  ctx.restore();
 };
})();
