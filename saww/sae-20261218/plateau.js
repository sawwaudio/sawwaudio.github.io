// A tide shelf, two acoustic chambers in ice, and a river opening toward daylight.
(()=>{
const win=window.plateauWindows={17:[[12,30],[66,90],[152,172]],22:[[20,38],[72,88],[150,174]],13:[[12,30],[84,102],[146,182]]};
const pi=Math.PI,tau=2*pi,{sin,cos,pow,abs,exp}=Math,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*cos(pi*cl(x)),frac=x=>x-Math.floor(x);
const R=x=>frac(37313.39*sin(x*75.79+.754));
let c,t,p,k,lo,mi,hi,hit,art={};
function wash(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,y,1600,h)}
function disc(x,y,r,q){c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function stroke(q,w){c.lineWidth=w;c.strokeStyle=q;c.stroke()}
function contour(fn,col,b=1000,step=6){
 c.beginPath();c.moveTo(-10,b);
 for(let x=-10;x<=1610;x+=step)c.lineTo(x,fn(x));
 c.lineTo(1610,b);c.closePath();c.fillStyle=col;c.fill()
}
function plate(name,w,h,fn){
 if(art[name])return art[name];
 let original=c,cv=document.createElement('canvas');cv.width=w;cv.height=h;c=cv.getContext('2d');fn();c=original;
 art={};art[name]=cv;return cv
}
function grain(seed,n){
 for(let j=0;j<n;j++){
  const q=j+seed;c.fillStyle=j%3?'#150f0b11':'#ffffe737';c.fillRect(R(q)*1600,R(q+.7)*900,.3+4*R(q+1.5),.3+1.2*R(q+4.9))
 }
}
function cedar(x,y,h,color,i){
 c.fillStyle=color;c.fillRect(x,y-h,1+h/66,h);
 c.beginPath();
 for(let j=1;j<11;j++){
  const w=h*(.034+.008*j)*(1+.61*R(j+i)),cy=y-h+h*j*.084;
  c.moveTo(x,cy-h*.113);c.lineTo(x-w,cy+h*.051);c.lineTo(x-.25*w,cy);c.lineTo(x+w,cy+h*.023);c.lineTo(x,cy-h*.113)
 }
 c.fill()
}
function lake(){
 if(k===2){
  // The sun gets its shape from the empty, unpainted half of the sheet.
  const sheet=plate('horizon',1600,900,()=>{
   wash(0,660,'#d9c9ad','#fff8df');grain(9,21000);
   for(let j=0;j<138;j++){
    let x=R(j)*1600,y=R(4.7*j)*545;c.fillStyle='#8c6a4410';c.fillRect(x,y,2+126*R(j+2),R(j+5)*2.6)
   }
  });
  c.drawImage(sheet,0,0);
  let sx=914,sy=492-231*ease(p*1.35);
  disc(sx,sy,137,'#ca3122');disc(sx-2,sy-3,135,'#d73925');
  // Pine paths at three distances are drawn on the same paper, in different washes.
  for(let j=0;j<4;j++){
   let r=(x)=>445+57*j-137*pow(abs((x-845)/860),1.2)-42*sin(.006*x+j*6+9)-13*sin(.021*x+j)-6*cos(.052*x+j)+7*R(Math.floor(x/5)+j);
   let q=['#9e9e8d','#737e77','#374f53','#162e37'][j];
   let move=15*p*(j+1);
   contour(x=>r(x+move),q,675,4);
   for(let m=0;m<126;m++){
    let x=R(m+.4*j)*1770-move;
    if(j===3&&x>600&&x<1190)continue;
    cedar(x,r(x+move)+9,(6+R(95+m)*21)*(1+j*.47),q,m)
   }
   if(j<3){let y=358+j*53+13*sin(.4*t+j);wash(y,100,'#fff7db00','#faf3d8be')}
  }
  wash(634,266,'#b0bab0','#234556');
  for(let j=0;j<198;j++){
   let z=frac(j*.395474+t*.012),y=635+z*267,x=sx+sin(2*t+j*.32)*z*65+sin(.6*t+j)*14;
   c.fillStyle=j%5===0?'#fff1ce':'#d8442a';
   let w=8+R(j)*154*(1-z*.77);c.fillRect(x-w/2,y,w,1.2+3*z);
   c.fillStyle='#fffad374';c.fillRect(1600*frac(R(j)+t*.027*z),y,12+R(j+.5)*86,1+z)
  }
  for(let j=0;j<9;j++){let x=61*j-13;cedar(x,900,150+(1-j*.104)*(175+361*R(j)),j%2?'#10282e':'#13262b',j)}
  for(let j=0;j<6;j++)cedar(1620-j*32,943,126+22*(6-j)+112*R(j+.1),'#0f252b',j);
  return
 }
 if(!k){
  wash(0,900,'#fff9e9ee','#96aca4bf');
  const ridge=plate('sumi',1600,900,()=>{
   for(let j=0;j<6;j++){
    let r=x=>160+128*j+124*sin(x*.0036+j*4.2)+37*cos(x*.014+j*6.4)+11*sin(x*.076)+19*R(x);
    let q=['#666e732e','#51595b5a','#424b4d83','#2e3c3d9e','#17242ad0','#152229'][j];
    contour(r,q,980,3);
    for(let i=0;i<155;i++){
     const x=1600*R(3.55*i+j),y=r(x);
     cedar(x,y+6,14+R(i*.7)*12*(j+1),q,i+3*j)
    }
    wash(175+j*128,131,'#f8f4dc00','#efe9d4c0')
   }
   grain(831,16828)
  });
  c.save();c.translate(800,490);c.scale(1+p*.18,1+p*.18);c.drawImage(ridge,-800,-490);c.restore();
  for(let j=0;j<7;j++){
   let y=144+96*j+14*sin(j+t*.59);wash(y,66,'#fef8de00','#fff9e945');wash(y+66,50,'#fff9e945','#fef8de00')
  }
  return
 }
 // Looking straight down. Silver seams of current divide into fast and slack water.
 wash(0,900,'#081c27c5','#276970bb');
 for(let j=0;j<4;j++){
  let x=235+j*370,y=240+135*(j%2);
  c.beginPath();c.ellipse(x,y,74+j*4,94,.44,0,tau);c.fillStyle='#102229';c.fill()
 }
 for(let i=0;i<107;i++){
  let x=i*15.4,y0=frac(R(i)+t*(.16+.18*R(i+.43)))*1210-310;c.beginPath();
  for(let y=y0;y<y0+265;y+=6){
   let d=x-(235+370*Math.round((x-235)/370)),u=y-240-135*(Math.abs(Math.round((x-235)/370))%2);
   c.lineTo(x+111*Math.sign(d)*exp(-d*d/13550-u*u/32200)+12*sin(y/49+i*.201)+6*sin(3*t+y*.08),y)
  }
  stroke(i%5?'#c8e5c299':'#fff9df',1+R(i)*4)
 }
}
function moire(ice){
 wash(0,900,ice?'#b7cbcfde':'#ebe4cfeb',ice?'#dfe8dfd0':'#e0dbccc4');
 for(let side=0;side<2;side++){
  c.save();c.translate(755+side*120*sin(t*.33),450+side*74*cos(t*.38));c.rotate((ice?.71:-.23)+side*.084*sin(t*.43));
  c.beginPath();
  for(let j=1;j<135;j++){
   let z=j*(9.4+side*.19);
   if(ice){
    c.moveTo(z,0);c.ellipse(0,0,z,z*.72,0,0,tau)
   }else{
    let y=z*1.56-999;
    c.moveTo(-1230,y);c.bezierCurveTo(-340,y-330+90*sin(.019*y+t*.47),306,y+557-83*sin(t*.46),1230,y-210)
   }
  }
  stroke(side?(ice?'#244658ae':'#193a40cb'):'#0d1f28c2',3.7+mi*.32);
  c.restore()
 }
}
function under(){
 if(k===1){moire(false);return}
 const j=k===0;
 let shelf=plate('shelf'+k,1600,900,()=>{
  for(let n=0;n<5;n++){
   const r=x=>(j?655:261)+n*(j?54:-53)+119*sin(.004*x+.3*n)+27*sin(.03*x)+8*R(x)-66*cos(x*.014);
   contour(r,['#648286','#405b68','#213d4a','#112935','#071824'][n],j?960:-45,3)
  }
  grain(9,10444)
 });
 c.drawImage(shelf,0,0);
 for(let a=0;a<30;a++){
  c.beginPath();
  for(let x=-5;x<1610;x+=9){
   let z=t*.9+a*.04;let y=(j?663:263)+(j?-1:1)*(a*5.2+72*sin(x*.004+z*.44)+23*sin(.016*x+z)+5*sin(.16*x+z));
   c.lineTo(x,y)
  }
  stroke(a%6===0?'#fff9dbe8':'#aeddd66a',a%6?1:2.8)
 }
}
function ice(){
 if(k===1){moire(true);return}
 if(!k){
  wash(0,900,'#142736bd','#0e1e3782');
  for(let j=0;j<57;j++){
   let r=3+49*R(j+.6)**3,x=1640*R(j)+sin(t*.32+j)*18,y=990-frac(R(j+.4)+t*(.012+.014*R(j)))*1120;
   c.beginPath();c.ellipse(x,y,r,r*.73,.2,0,tau);stroke('#cffafeab',1.2);disc(x-r*.47,y-r*.35,.12*r,'#f0ffffef')
  }
  return
 }
 wash(0,900,'#a2b7bf5e','#1677779a');
 for(let j=0;j<29;j++){
  let u=frac(R(j)+t*.28),x=90+R(j+.4)*1420,y=450+R(j+.7)*455;
  c.beginPath();c.ellipse(x,y,161*u,46*u,0,0,tau);stroke('rgba(236,255,243,'+(1-u)+')',1.2);
  c.beginPath();c.moveTo(x,y);
  for(let a=0;a<65;a++)c.lineTo(x+sin(a*.108+.54*t+j)*a*.87+1.7*a,y-a*9);
  stroke('#f3fff31a',8+R(j+.31)*45)
 }
}
window.plateau=(ctx,f)=>{
 const range=win[f.id];k=range.findIndex(([a,b])=>f.t>=a&&f.t<b);if(k<0)return;
 const [a,b]=range[k];t=f.t-a;p=t/(b-a);lo=f.low;mi=f.mid;hi=f.high;hit=f.hit;
 c=ctx;c.save();c.globalAlpha=ease(t/1.25)*ease((b-f.t)/1.45);
 if(f.id===17)under();else if(f.id===22)ice();else lake();c.restore()
}
})();
