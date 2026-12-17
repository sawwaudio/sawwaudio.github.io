// The audio element owns the clock. Do not infer scene boundaries from redraw counts.
(()=>{
 let envelope;
 window.filmReady=fetch('analysis.bin').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(buf=>{envelope=new Uint8Array(buf)});
 const grain=document.createElement('canvas');grain.width=grain.height=256;
 const g=grain.getContext('2d'),pix=g.createImageData(256,256);
 let seed=824;
 for(let i=0;i<pix.data.length;i+=4){
  seed=(Math.imul(1664525,seed)+1013904223)>>>0;
  pix.data[i]=pix.data[i+1]=pix.data[i+2]=seed>2147483648?255:0;
  pix.data[i+3]=seed&9;
 }
 g.putImageData(pix,0,0);
 let pat;
 window.paintFilm=(canvas,album,T)=>{
  let song,local=T;
  for(const track of album.tracks){
   song=track;
   if(local<track.duration)break;
   local-=track.duration;
  }
  const u=T*30, a=Math.floor(u),b=a*4,h=Math.min(b+4,envelope.length-4),w=u-a;
  const band=k=>(envelope[b+k]*(1-w)+envelope[h+k]*w)/255;
  const F={id:song.id,t:local,T,d:song.duration,u:local/song.duration,low:band(0),mid:band(1),high:band(2),hit:band(3),beat:local*song.bpm/60};
  if(song.id===17 && local>205){
   const r=Math.min(1,(local-205)/10);
   F.beat+=(10*(r**3-.5*r**4)+Math.max(0,local-215))*8/60;
  }
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.save();ctx.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
  const paint=[9,16,20].includes(song.id)?window.water:[21,13,22,2,17,28].includes(song.id)?window.wood:window.dusk;
  paint(ctx,F);ctx.restore();
  if(!pat)pat=ctx.createPattern(grain,'repeat');
  ctx.save();ctx.translate(-((a*73)%256),-((a*41)%256));
  ctx.fillStyle=pat;ctx.fillRect(0,0,canvas.width+256,canvas.height+256);ctx.restore();
 };
})();
