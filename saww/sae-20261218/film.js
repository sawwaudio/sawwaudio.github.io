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
// Reflections seen at different depths. All phase comes from local time so
// seeking to a frame produces the same capillary waves and broken highlights.
window.saeWater=function(c,scene,t,low,mid,high){
 const opacity=c.globalAlpha;const {sin,cos,PI,exp,abs}=Math,TAU=PI*2;
 const rand=i=>{const x=43758.5453*sin(12.987*i+1.35);return x-Math.floor(x)};
 const palettes={
  grain:['#102127','#663621','#170f19','#e56d3c','#ffe3a6'],
  below:['#0c5771','#082238','#020d21','#3199a3','#c5fff5'],
  steps:['#041534','#123d64','#030e2b','#56bcca','#fff5c9'],
  silk:['#ded6b5','#f5edcf','#829c90','#427e71','#b33822'],
  gate:['#070c16','#18302f','#0b151d','#b06d32','#faf2c0'],
  wake:['#e3d7bd','#efdfbf','#ae9f82','#343633','#a94229'],
  skip:['#101527','#194148','#042128','#53bfa8','#ffdf99'],
  springs:['#06191f','#183f46','#07121d','#73c6b7','#fbebc4'],
  mirror:['#eac7a4','#889e98','#122c36','#e4452a','#fff2c3']
 };
 const [top,body,deep,ink,light]=palettes[scene];
 const wash=c.createLinearGradient(0,0,0,900);
 wash.addColorStop(0,top);wash.addColorStop(.42,body);wash.addColorStop(1,deep);
 c.save();c.fillStyle=wash;c.fillRect(0,0,1600,900);
 c.lineCap='round';
 // Short strokes lengthen in the foreground. Two wave trains modulate
 // the same reflection; the light breaks into islands as the wind shifts.
 function glints(x0,spread,tilt){
  for(let i=0;i<580;i++){
   const a=rand(i+1241),y=a*907;
   const phase=t*(1.2+.4*a)+y*.092;
   const drift=sin(phase)+.52*sin(y*.22-1.6*t)+.34*sin(phase*2.9);
   const w=(.38+a)*spread;
   const dx=rand(i+847)-.5;
   const x=x0+tilt*(a-.5)+w*(dx+.19*drift)+9*sin(t*.65+17*a);
   const v=.5+.5*cos(phase+i*8);
   c.globalAlpha=opacity*(.24+.63*v)*(1-.83*abs(dx));
   c.fillStyle=v>.84-.09*high?light:ink;
   c.fillRect(x,y,(5+54*v)*(.32+a),1.65+3*a)
  }
 }
 function ripples(cx,cy,age,size,squash){
  for(let j=0;j<8;j++){
   const u=age-j*.028;if(u<=0||u>=1)continue;
   const r=12+size*Math.pow(u,.74);
   c.lineWidth=2.8+4*(1-u);
   for(let k=0;k<7;k++){
    const a=k*TAU/7+.3*sin(j*.31+t*.54);
    c.globalAlpha=opacity*sin(PI*u)*(.61+.33*cos(k+t*.84))*(1-j*.083);
    c.beginPath();c.ellipse(cx,cy,r,r*squash,-.05,a,a+.46+.41*sin(k+j*.2+t));
    c.strokeStyle=(j+k)%4?ink:light;c.stroke()
   }
  }
 }
 for(let i=0;i<610;i++){
  const a=rand(i+522),x=rand(i)*1700-65,y=a*900;
  const v=sin(t*1.2+i*.37+y*.036);
  c.globalAlpha=opacity*(.035+.14*v*v);
  c.fillStyle=i%3?light:deep;
  c.fillRect(x+12*v,y,(13+82*rand(i+70))*(.35+a),1+2*a);
 }
 if(scene==='wake'){
  for(let i=0;i<8;i++){
   const a=(t*.15+i/8)%1;
   ripples(270+1020*a,300+264*a,1.24*a,667,.49)
  }
 }else if(scene==='grain'||scene==='steps'||scene==='skip'){
  const wood=scene==='grain',jump=scene==='skip';
  if(wood)glints(1186,149,-310);
  const cycle=jump?4.4:wood?8:6;
  for(let i=0;i<6;i++){
   const age=1.24*((t/cycle+i/6)%1);
   const x=jump?230+i*224:wood?515:400+(i%2)*770;
   const y=jump?605-62*i:wood?454:195+117*i;
   ripples(x,y,age,(wood?1040:jump?430:705)*(1+.025*low),wood ? .48 : jump ? .23 : .34)
  }
 }else if(scene==='mirror'||scene==='gate'){
  if(scene==='mirror'){
   glints(1060-146*(1-cos(t*.31)),265,-125);
   ripples(857,527,1.24*((t/9)%1),860,.24);
   ripples(491,364,1.24*((t/9+.54)%1),645,.23)
  }else{
   const gap=68+283*(1-cos(.27*t));
   if(t>20)ripples(790,366,(t-20)/9,846,.36);
   for(let k of [-1,1])glints(799+k*gap,122+68*mid,k*193)
  }
 }else{
  const source=scene==='springs',paper=scene==='silk';
  // Pairs of close contours refract through one another. The headwaters
  // braid into a single channel. Under the surface the perspective inverts.
  if(source||paper)c.translate(800,450);
  if(source)c.rotate(-.34);
  if(paper)c.rotate(.42);
  for(let j=0;j<(source?3:2);j++){
   for(let n=0;n<68;n++){
    const u=n/67,phase=j*2.37+t*.39+u*.61;
    c.beginPath();
    for(let k=0;k<=100;k++){
     const x=k*21-1050;
     const a=x*.006+phase+.57*sin(x*.003-t*.48);
     const swell=sin(a)+.29*sin(1.89*a+t*.7);
     const comb=sin(x*.028+t*.8+u*4);
     const breadth=1+.51*cos(a+phase)+.22*mid;
     const y=source?(j-1)*337*(.5-x/2100)+swell*120+(u-.5)*155*breadth:
       paper?swell*166+(u-.5)*361*breadth+83*(j-.5):
       337+165*swell+u*u*503*breadth+6*comb;
     if(source||paper)c.lineTo(.73*y,x);
     else c.lineTo(x+800,y)
    }
    c.globalAlpha=opacity*(.17+.56*exp(-u*4))*(.83+.17*sin(n+t));
    c.strokeStyle=n%13===0||(!paper&&u<.06)?light:ink;
    c.lineWidth=1.8+1.9*(1-u);c.stroke()
   }
  }
 }
 c.restore()
};
