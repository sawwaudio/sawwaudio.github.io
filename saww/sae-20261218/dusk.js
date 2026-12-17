// Dusk • the red seed across six movements. Each take can be entered at any sample.
(() => {
'use strict';
const {PI, cos, sin, min, max, floor, pow, abs}=Math, TAU=2*PI;
const ink='#071425', vermilion='#ff4823', rice='#ffefc1', aqua='#78ffe2';
const rand=n=>{let v=sin(n*1245.237+3.258)*16879.536;return v-floor(v)};
const mod=(v,n)=>v-n*floor(v/n);
const clamp=x=>max(0,min(x,1)), smooth=x=>{x=clamp(x);return x*x*(3-2*x)};
const paths={};
let c,t,u,b,p,h,l,m,f,s,shot;
const color=a=>c.fillStyle=a;
function rect(x,y,w,d,z){color(z);c.fillRect(x,y,w,d)}
function ellipse(x,y,w,d,z,a=0){c.beginPath();c.ellipse(x,y,w,d,a,0,TAU);color(z);c.fill()}
function ring(x,y,w,d,z,k=1){c.beginPath();c.ellipse(x,y,w,d,0,0,TAU);stroke(z,k)}
function stroke(z,w){c.strokeStyle=z;c.lineWidth=w;c.stroke()}
function line(x,y,X,Y,z,w=1){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);stroke(z,w)}
function draw(d,z){color(z);c.fill(paths[d]||(paths[d]=new Path2D(d)))}
function poly(z,...a){c.beginPath();c.moveTo(a[0],a[1]);for(let i=2;i<a.length;i+=2)c.lineTo(a[i],a[i+1]);color(z);c.fill()}
function ramp(x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g}
function sky(...z){rect(-1200,-960,4000,2700,ramp(0,0,0,900,z))}
function glow(x,y,r,z,k=0.35){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,z);g.addColorStop(1,z+'00');c.save();c.globalAlpha*=k;rect(x-r,y-r,r*2,r*2,g);c.restore()}
function transform(x,y,k=1,a=0){c.save();c.translate(x,y);c.rotate(a);c.scale(k,k)}
function end(){c.restore()}
function seed(x,y,r,lux=1) {
 r*=1+.04*l+.015*h;
 glow(x,y,r*2.3,'#ff6b24',.35*lux);
 ellipse(x,y,r,r,ramp(0,y-r,0,y+r,['#ff702b',vermilion,'#ef3021']));
}
function camera(k,X=800,Y=450,a=0){transform(800,450,k,a);c.translate(-X,-Y)}
function ripples(x,y,r,z,factor=1) {
 for(let i=0;i<8;i++){
   let a=mod(i/8+t*.061,1);c.globalAlpha=(1-a)*.67*factor;
   ring(x,y,r*a,r*a*.24,z,2.8-a*2);
 }c.globalAlpha=1;
}
function bird(x,y,k,a,white=false) {
 transform(x,y,k,a);
 const z=white?rice:ink, q=t*3.78+x*.0003+y*.007;
 function wing(far) {
  let flap=sin(q-(far?.34:0)), dy=-20-98*flap, dx=far?32:-58;
  c.beginPath();c.moveTo(12,-3);c.bezierCurveTo(23,dy*.59,dx+50,dy*.76,dx+23,dy*.85);
  c.lineTo(dx-53,dy-11);
  for(let i=0;i<6;i++){
    c.lineTo(dx-22+i*5,dy-3+3*i);c.lineTo(dx-54+i*4,dy-8+i*5);
  }
  c.bezierCurveTo(dx+7,dy+30,-46,dy*.56,-23,4);color(far?(white?'#eeb889':'#374255'):z);c.fill();
 }
 wing(true);
 draw('M-54 6Q-14 -17 18 -5C36 -1 49 -16 62 -16L76 -13L59 -9C48 -10 32 9 12 7Q-31 11 -54 6Z',z);
 poly('#ea662f',63,-16,96,-12,64,-10);ellipse(62,-14,1.8,1.8,'#0a1625');
 line(-28,3,-98,12,z,2);line(-28,5,-87,16,z,1.5);
 wing(false);end();
}
function flock(x,y,k,n,white){
 for(let i=0;i<n;i++){
  const a=i%2?-1:1;
  bird(x-(i*42+rand(i*8)*42)*k,y+(i*21*a+sin(.74*t+4*i)*13)*k,k*(.41+.32*rand(i+18)),.1*sin(i+t*.43),white)
 }
}
function wave(hh,X,rx,level,z){
 for(let i=0;i<212;i++){
  const a=rand(i+5),v=mod(rand(i*7+9)+t*(.012+.012*rand(i)),1);
  const y=hh+level*v*v,w=(6+135*a)*(v*.83+.23);
  const x=mod(rand(i*3+2)*2600+sin(i+t*.53)*23,2600)-470;
  const bright=abs(x-X)<rx*(.38+v+rand(i)*.55);
  ellipse(x,y,w,.5+v*2+.65*h,bright?(i%3?rice:'#ff9564'):z,.01*sin(t+i))
 }
}
function hills(y,off,j,z){
 c.beginPath();c.moveTo(-500,1520);
 for(let i=-500;i<=2200;i+=12){
   const a=i+off*.2+t*4;
   let Y=y-abs(sin(a*.0021+j*2))**4*(76+26*cos(a*.012+j))-11*cos(.032*a)+rand(floor(i+j*14))*9;
   c.lineTo(i,Y)
 }c.lineTo(2200,1520);color(z);c.fill();
}
function strand(X,Y,dir,n,scale,col){
 transform(X,Y,scale);c.scale(dir,1);
 for(let i=0;i<n;i++){
   let r=rand(27+i),x=i*17+20*r,dx=43*sin(i*2.6)+16*sin(t*1.4+i*.12),height=70+r*190;
   c.beginPath();c.moveTo(x,0);c.quadraticCurveTo(x+dx*.1,-height*.82,x+dx*2,-height);c.quadraticCurveTo(x+dx*.2,-height*.66,x+4,0);color(col);c.fill();
   if(i%4===0)ellipse(x+dx*2,-height,3,27,col,dx*.014);
 }end()
}
function coast(v,night=false){
 const X=800+375*sin(v*2+.6)+100*(p-.5),y=470-79*sin(v+p),r=[115,199,282,135,90,143][v%6];
 const hor=580+48*cos(v*3.2);
 camera([1.08,1.55,1.16,2.06,1.15,1.04][v%6]+.12*p,800+(p-.5)*116,443+50*sin(v+p),.024*sin(v+u));
 if(night)sky('#0c1533','#4c5485','#f89b75','#e0ab88');else sky('#237a8f','#86c3bd','#ffcf92','#fedba1');
 seed(X,y,r);
 for(let i=0;i<21;i++){
  let x=mod((i+12)*373-t*11,2950)-700,q=38+rand(i)*460;
  ellipse(x,q,46+235*rand(i+12),rand(i)*3+.5,i%3?'#ffe5ac55':'#ffdd9566');
 }
 hills(hor-26,p*120,4,night?'#544268':'#71a3a1');
 hills(hor+23,p*440,6,night?'#1c314b':'#336c78');
 rect(-800,hor,3200,1100,ramp(0,hor,0,990,night?['#db846d','#695372','#0a203b']:['#ffda9a','#427984','#183a4a']));
 wave(hor,X,r,530,'#e8c1a675');
 if(v%3===1) {
  for(let j=0;j<23;j++){
   const w=2+j*.29,x=147+j*52+sin(j*2)*29,y0=hor+44+sin(.3*j)*18;
   rect(x,y0-w*10,w,12*w,ink);line(x,y0,x+5,y0+w*6,'#14234777',w*.66)
  }
 }
 if(v%3===2||night){
  let x=312+705*mod((v+2)*.38,1)+73*p;
  poly(ink,x-51,hor+34,x+70,hor+34,x+53,hor+42,x-34,hor+42);
  poly(rice,x,hor+28,x-4,hor-77,x-44,hor+28);
  poly('#dfa351',x+4,hor+27,x+4,hor-68,x+47,hor+27);
  line(x-2,hor+37,x-4,hor-83,ink,2)
 }
 if(v!==3)flock(39+1816*u,286+70*cos(t*.21),v%2?.56:.89,7,night);
 else bird(453+620*p,438+42*sin(t*.56),1.41,-.06,true);
 if(v===4||v===0||night)strand(-20,1060,1,35,1.6,ink);
 if(v===5)wire(1290-400*u,1.65,ink);
 end()
}
function wire(x,k,z){
 transform(x,939,k,.042);rect(-10,-790,20,820,z);
 for(let n=0;n<3;n++){
   let y=-737+n*43;rect(-97,y,195,5,z);
   for(let a of [-1,1]){
    rect(76*a-6,y-14,12,16,z);c.beginPath();c.moveTo(a*76,y-10);c.quadraticCurveTo(a*575,y+101,a*2100,y-421);stroke(z,1.9);
   }
 }
 line(-12,-737,79,-648,z,3);line(9,-737,-81,-645,z,3);end();
}
function drizzle(dir,amount,tilt=0){
 for(let i=0;i<3;i++){
   c.beginPath();
   for(let j=0;j<amount;j++){
    let seed=j*41+i*813;
    const x=mod(2160*rand(seed+1)-t*dir*(75+i*30),2160)-280;
    const y=mod(1400*rand(seed)+t*dir*(540+i*209+117*rand(seed+3)),1400)-240;
    c.moveTo(x,y);c.lineTo(x+tilt-5-i*3,y+15+i*25+19*l)
   }
   stroke(['#a8fffd3f','#ecd8da33','#c6fdf94d'][i],.9+i*.7);
 }
}
function towers(level,k,X,Y,z,lamp,night){
 const vel=level*1.4,step=116*k;
 transform(X,Y,k);
 for(let j=-3;j<ceil(2200/step)+3;j++){
  let x=-460+j*116;
  const key=j*525+level*926, height=floor(85+393*rand(key+23)), y=-height;
  const w=88+rand(key)*84;
  rect(x,y,w,height+420,z);
  rect(x+8,y-14,w*.53,17,z);rect(x+35,y-37,1.7,40,z);
  if(j%2)rect(x+34,y-38,4,3,vermilion);
  if(!night)rect(x+w-12,y,12,height,'#ffffcd12');
  if(level>1){
   color(lamp);
   c.beginPath();
   for(let r=0;r<height-25;r+=19)for(let n=0;n<4;n++){
    if(rand(key+n*7+r)>.76)c.rect(x+9+n*18,y+18+r,10,4);
   }c.fill();
   if(j%3===0){
    rect(x+75,y+17,7,66,j%2?vermilion:aqua);
    for(let r=0;r<61;r+=8)rect(x+75,y+21+r,7,2,z);
   }
  }
 }
 end();
}
const ceil=Math.ceil;
function train(y,k,direction,wall=false){
 transform(800,y,k);
 c.scale(direction,1);
 rect(-2800,48,5700,26,ink);
 for(let j=-8;j<=8;j++){
  let x=j*348+mod(379*t,348);
  rect(x,-70,344,112,'#122035');
  rect(x,-66,344,3,aqua);rect(x,16,344,12,vermilion);
  for(let n=0;n<6;n++){
    let x0=x+10+n*55;
    rect(x0,-51,44,44,n%3===1?'#b0e8d2':'#ffeaba');
    if((n+489-j+floor(379*t/348))%3){ellipse(x0+25,-23,6.8,8,ink);ellipse(x0+25,-9,12,7,ink)}
  }
  rect(x+107,-56,3,94,ink);rect(x+217,-56,3,94,ink);
 }
 rect(-2800,70,5700,7,'#005667');
 if(wall)for(let j=-4;j<8;j++)rect(j*486,68,37,420,ink);
 end()
}
function city(v,red=false) {
 const dr=v%3===1?-1:1;
 const palette=red?['#140e32','#961449','#e94e2d','#f4ae7c']:['#04142e','#164258','#288b91','#f1a273'];
 camera([1.22,1.07,1.57,1.21,1.12][v%5],800,441+67*sin(p*2.8+v),.025*cos(v+u));
 sky(...palette);
 let X=(v%2?520:1120)-dr*p*149,Y=314+58*sin(v+u);
 seed(X,Y,v===2?206:135);
 for(let i=0;i<3;i++)towers(i+1,.46+.25*i,-dr*(p-.5)*65*(i+1),627+80*i,[red?'#9e3251':'#266c7f',red?'#552241':'#163952','#0d2439'][i],i===1?'#f8ffdea5':'#7ffce1ac',true);
 rect(-600,724,2800,460,ramp(0,724,0,926,['#08404d','#071224']));
 if(v%3!==0)train(533+32*cos(v),v%2?.81:1.26,dr,true);
 if(v%3===2)train(688,1.9,-dr,true);
 if(v%3===0){
  wave(724,X,110,300,'#71deb05a');
  wire(1420-p*265,1.12,ink);
 }
 if(v===1||v===4){
  // Suburban express, seen through the window of another train.
  rect(-500,-400,2600,493,ink);rect(-500,803,2600,250,ink);
  for(let i=0;i<3;i++){
   let x=911*i-224-p*259;
   rect(x,62,55,784,ink);poly('#a1ffe914',x+54,93,x+351,93,x+114,803,x+54,803);
  }
  for(let j=0;j<7;j++)rect(j*309,134,247,7,'#fcfbcf55');
 }
 if(v===3||v===5)wire(430+dr*900*p,1.7,ink);
 end();
 drizzle(red?1:v===2?-1:1,88);
}
function parasol(x,y,k,a,col) {
 transform(x,y,k,a);
 ellipse(19,17,91,91,'#00112277');
 let n=18,rx=95;
 for(let i=0;i<n;i++){
  let j=i*TAU/n,r=(i+1)*TAU/n;
  c.beginPath();c.moveTo(0,0);c.lineTo(rx*cos(j),rx*sin(j));c.quadraticCurveTo(86*cos((j+r)/2),86*sin((j+r)/2),rx*cos(r),rx*sin(r));c.closePath();
  color(col);c.fill();stroke('#001b284b',1.1);
  if(i%2) {color('#02163223');c.fill()}
 }
 ring(0,0,70,70,'#06213170',2);ring(0,0,66,66,'#fff5ca88');ring(0,0,25,25,'#f0e0ca65');ellipse(0,0,8,8,ink);
 end();
}
function crossing(v) {
 sky('#0a2738','#18485a','#092437');
 camera(v===2?1.8+.84*p:1.13+.12*p,800,450,.11*cos(v+u));
 for(let i=0;i<17;i++)rect(i*141-480,-450,76,2100,'#92edf034');
 for(let i=0;i<26;i++)ripples(rand(i)*2020-230,rand(i+100)*1240-160,90*rand(i+16)+5,'#a4e3f2',.48);
 for(let j=-1;j<=6;j++)for(let k=0;k<6;k++){
   const r=j*7+k,dir=j%2?1:-1;
   const x=mod(k*426+rand(r+130)*147+(46+j*9)*dir*t,2556)-481,y=j*216-92+rand(r+1)*60;
   if(abs(y-450)<143)continue;
   parasol(x,y,.75+.4*rand(r+6),rand(r)*8+sin(t*.66+r)*.25,[ink,'#408b8b','#24657f','#fcdeb4'][floor(rand(r+24)*4)])
 }
 parasol(743+117*p,455+sin(t*1.18)*17,1.24+.06*l,t*.17,vermilion);
 end();drizzle(1,48);
}
function tunnel(v){
 const red=v===1||v===4, day=v===2, sun=day?rice:vermilion;
 let dark=day?'#301636':ink, lamp=red?'#ff5129':day?'#7d1e2b':'#35ebdf',accent=day?rice:red?'#ffdd91':'#ff5f38';
 sky(...(day?['#ff9950','#eb683b','#b53d32']:['#030a20',red?'#5e1438':'#10334a','#030717']));
 const x=800+sin(v+p*3)*262,y=420+sin(t*.28)*96;
 transform(x,y,1,(v===3?PI*p:v===4?.6*sin(p*6):.07*sin(.6*t)));
 if(!day)glow(0,0,437,lamp,.35);
 seed(0,0,65+18*m);
 for(let j=-7;j<=7;j++){
  let q=j/7;
  line(100*q,55,2300*q,1410,lamp+'76',1.5);
  if(j%2)line(100*q,-55,2250*q,-1380,lamp+'55',2);
 }
 for(let a of [-1,1]){
  for(let off of [.29,.4]){
   poly(dark,a*21,51,a*32,51,a*(780+off*900),1500,a*(610+off*900),1500);
   line(a*24,51,a*(745+off*900),1500,accent,3)
  }
  for(let j=-4;j<4;j++)line(a*95,9*j,a*2800,j*386,lamp+'77',2.6);
 }
 const fast=b*.67+t*.74;
 for(let i=0;i<20;i++){
  let s=pow(1.189,i+mod(fast,1)),w=85*s,H=54*s,gg=floor(fast)-i;
  if(w>2050)continue;
  let f=v===3?.14*sin(t-.3*i):0;
  c.save();c.rotate(f);
  let z=gg%4===0?accent:lamp;
  c.beginPath();c.moveTo(-w,H);c.lineTo(-w,-H*.62);c.lineTo(-w*.79,-H);c.lineTo(w*.79,-H);c.lineTo(w,-.62*H);c.lineTo(w,H);c.closePath();
  stroke(dark,s*5);stroke(z,s*(gg%4===0?1.34:.43));
  for(let k of [-1,1]){
   if(gg%3)rect(k*w-4*s,-.42*H,s*8,H*.6,z);
   rect(k*.54*w-11*s,-H,22*s,s*2.5,gg%2?accent:dark);
   if(v===2)rect(k*.83*w-3*s,-H*.84,6*s,H*1.84,dark);
  }
  c.restore()
 }
 end()
}
function koi(X,Y,k,a,reverse){
 transform(X,Y,k,a);
 if(reverse)c.scale(-1,1);
 const q=sin(t*3+Y*.002);
 // Split silk tail, gently lagging the trunk.
 transform(-107,q*23,.93,-q*.59);
 draw('M19 0 C-14 -17 -37 -46 -84 -47 Q-44 -23 -38 0 Q-44 23 -86 45 C-33 47 -8 14 19 0Z',rice);end();
 c.beginPath();c.moveTo(111,0);c.bezierCurveTo(101,-72,-18,-52,-122,q*25-8);c.lineTo(-123,q*25+8);c.bezierCurveTo(-14,50,104,73,111,0);color(rice);c.fill();
 draw('M100 -13Q66 -52 42 -28Q23 -2 60 16Q90 24 100 -13 M5 36Q-22 18 -55 16Q-53 -25 -20 -25Q21 -9 5 36Z',vermilion);
 draw('M-28 -22Q-7 -60 18 -25Q2 -14 -28 -22 M43 35Q10 56 20 29L38 17Z',ink);
 for(let a of [-1,1]){
   transform(30,a*29,1,-a*q*.14);c.scale(1,a);
   draw('M13 1Q14 38 -39 52Q-26 5 -10 -1Z',rice);
   for(let i=0;i<5;i++)line(6-i*3,4,-10-6*i,28+i*5,'#976144',.9);
   end();ellipse(81,a*23,4.4,4.4,ink)
 }
 for(let j=0;j<7;j++)for(let k=0;k<4;k++){
  c.beginPath();c.arc(36-j*15,-15+k*10+4*(j%2),7,1.85,4.4);stroke('#40292449',1.1)
 }
 end()
}
function pond(v) {
 const sunlit=v%2===1;
 sky(...(sunlit?['#fbeac0','#ddb474','#d1785a']:['#01222e','#006775','#033f54']));
 camera(v===2?1.8:1.16,800,450,.18*sin(t*.4));
 for(let i=0;i<43;i++){
  c.beginPath();
  for(let j=-3;j<=20;j++){
   const x=120*j,y=30*i-172+77*sin(.003*x+t*.57+i*.082)+41*sin(.005*x-t*.47+i*.21);
   c.lineTo(x,y);
  }
  stroke(sunlit?'#b562395f':'#6deddb66',i%7===0?4:1.42)
 }
 for(let i=0;i<7;i++){
  let x=mod(i*611+t*(106+i*15),2650)-540;
  const rev=i%2===0;
  if(rev)x=1600-x;
  let Y=154*i+57*sin(.9*t+i);
  ripples(x+(rev?100:-100),Y,160,sunlit?'#934b2e':aqua,.38);
  koi(x,Y,.48+rand(i+3)*.44,.16*sin(.9*t+i),rev);
 }
 koi(385+912*u,441+82*sin(.52*t),v===2?1.85:1.28,-.11+.25*cos(.52*t),false);
 end()
}
function bars(v) {
 const cream=v===0, deep=v===2;
 let face=cream?'#f5dc9b':'#5be6cb', side=cream?'#087579':'#3064a1',base=cream?'#152539':'#090e2a';
 sky(...(cream?['#d2b481','#ffeba3','#feb778']:deep?['#031334','#194e64','#061433']:['#221531','#522777','#d15052']));
 const root=v===1?floor(b/2):floor(b),a=v===1?mod(b/2,1):mod(b,1);
 let sx=800+154*cos(.46*t),sy=380+sin(.51*t)*100,fall=sin(a*PI);
 transform(sx,sy,1,v===2?.35:-.26);
 for(let i=-11;i<=11;i++){
  const idx=i+root;
  let x=(i-a)*127,y=80+22*cos(idx*1.6)-25*m;
  let dy=i<=0?70*h*Math.exp(-a*6+i*1.3):0;
  y+=dy;
  const k=38+80*rand(idx+56),u=idx%5===0;
  rect(x-51,y,102,1120,base);
  poly(side,x+51,y,x+94,y-k,x+94,y-k+1120,x+51,y+1120);
  poly(u?vermilion:face,x-51,y,x+51,y,x+94,y-k,x-8,y-k);
  rect(x-50,y+7,100,4,u?rice:face);
  for(let j=0;j<8;j++)rect(x-46,y+25+j*18,91,1.7,'#9af3d194');
  if(i<=0&&i>-6){
   const r=((a-i)*117+1);
   ring(x,y-k*.25,r,r*.35,cream?'#34071b68':'#ffe8aea0',1.7)
  }
 }
 let range=175+64*l;
 for(let i=17;i>0;i--){
  let q=a-.032*i;
  ellipse(-i*11,-range*abs(sin(q*PI)),13-i*.6,13-i*.6,cream?ink:rice)
 }
 seed(0,8+22*cos((root+smooth(a))*1.6)-25*m-range*fall,48+11*max(0,1-fall),1.35);
 end();
}
function bell(x,y,k,turn) {
 transform(x,y,k,turn);
 for(let j=0;j<8;j++)ring(0,-61-j*51,12,29,ink,7);
 draw('M-8 -66C-45 -78 -48 -18 -82 -18Q-147 -6 -147 49L-166 223L-185 247L-185 264Q0 286 185 264L185 247L166 223L147 49Q147 -6 82 -18C48 -18 45 -78 8 -66Z',ink);
 for(let i of [44,59,174,187,219,252])line(-151,i,151,i,'#c07946',i===59?4:1.6);
 for(let j=-4;j<=4;j++)for(let i=0;i<4;i++)ellipse(j*32,78+24*i,6,6,'#94653a');
 ellipse(0,261,171,9,'#f96c34');ellipse(0,262,155,6,'#4e3032');
 line(0,263,0,392,ink,5);seed(0,385,17);end();
}
function tide(v) {
 const reverse=v%2===1;
 coast(v%6,true);
 if(v===3||v===5)return;
 let x=reverse?420:1140,y=v===2?12:64;
 let k=[1.1,.69,1.71,1.3,1.12,1.53][v%6];
 let a=sin(.91*t)*.047+.012*p;
 if(v===4){
  for(let i=0;i<5;i++)bell(130+228*i,25-i*10,.42+i*.093,a*sin(t*.36+i))
 }else{
  bell(x,y,k,a);
  let cx=x-385*k*sin(a),cy=y+385*k;
  for(let i=0;i<8;i++){
   const r=mod(t*.065+i/8,1);
   c.globalAlpha=(1-r)*.66;ring(cx,cy,993*r+20,993*r+20,'#ffde85',1+2*l)
  }
  c.globalAlpha=1;seed(cx,cy,18*k);
 }
 rect(-10,-15,1620,52,ink);rect(-10,42,1620,7,ink);
 if(reverse){rect(114,0,54,1000,ink);poly(ink,114,0,371,12,134,190)}
 else{rect(1460,0,64,1000,ink);poly(ink,1470,0,1250,12,1492,220)}
}
function wing(side,j,scale,z) {
 c.save();
 c.scale(side*scale,j===1?-1:1);c.rotate(j===1?-.46:-.17);
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(85,-56,248,-81,311,-36);c.bezierCurveTo(344,6,136,42,0,0);
 color(z);c.fill();stroke('#f9e79e',1.9);c.clip();
 c.beginPath();
 for(let i=-5;i<=5;i++){
   c.moveTo(-7,0);c.quadraticCurveTo(128,i*16-14,331,i*12-41)
 }
 for(let i=0;i<31;i++){
  c.moveTo(i*10,-81);c.bezierCurveTo(i*10-10,-36,i*10+18,-33,i*10+41,43);
 }
 stroke('#ffe599aa',.95);line(211,-56,246,-55,'#f34c23',10);end();
}
function dragon(x,y,k,a,w=1) {
 transform(x,y,k,a);
 for(let q of [1,-1]){
  const r=w*(.92+.07*cos(t*7));
  wing(q,1,r*.94,'#6dfdfb42');wing(q,0,r,'#6deacf50')
 }
 for(let i=0;i<14;i++){
  ellipse(0,20+i*12,7-.18*i,10,ink);
  ellipse(0,18+i*12,6-.2*i,7,i%2?'#f66b31':'#c12c1d');
 }
 ellipse(0,0,14,35,ink);
 for(let q of [-1,1]){
  ellipse(q*9,-26,10,12,vermilion);ellipse(q*11,-30,4,4,rice);
  for(let i=0;i<3;i++){
   line(q*9,-13+i*8,q*(33-i*8),-28+i*23,ink,2.3);
   line(q*(33-i*8),-28+i*23,q*(40+i*5),-16+i*25,ink,2.3)
  }
 }
 end()
}
function grove(v) {
 let evening=v===3||v===5,final=v===6;
 if(evening)sky('#381839','#d5503f','#eead68','#133848');
 else sky('#031729','#105768','#258676','#092338');
 const x=1020+355*sin(v),y=336+41*cos(t*.16);
 const sunset=final?smooth((s-.05)/.68):0;
 if(!final)seed(x,y,116+sin(v)*55);
 for(let i=0;i<4;i++){
  const fast=t*(6+14*i),width=156+i*175;
  const z=(evening?['#6c344277','#2b2441a0','#112237da','#06162a']:['#0a354350','#0c314585','#082836c0','#021422'])[i];
  for(let j=-1;j<ceil(1900/width)+1;j++){
   const world=j+floor(fast/width);
   const xx=width*j-mod(fast,width)+53*sin(world*44+i);
   const a=sin(i*26)*.07;
   let R=24+28*i;
   transform(xx,921,1,a);
   poly(z,-R,64,-R*.55,-1270,R*.58,-1270,R,61);
   for(let n=0;n<7;n++){
    rect(-R,-134*n-21,R*1.8,4,'#8fa98d29');
    if((n+i)%3!==0)continue;
    let d=n%2===0?-1:1;
    transform(0,-145*n-119);c.scale(d,1);
    for(let q=0;q<5;q++)ellipse(q*37,-26*q+sin(t+q)*5,60,8,z,-.7+cos(q*6.6+t*.4)*.48);end()
   }
   end()
  }
 }
 for(let i=0;i<8;i++){
  const xx=213*i+117*sin(t*.071+i);
  poly(ramp(0,0,0,912,['#eaffcc18','#fbec8d00']),xx,-10,xx+62,-10,xx-312,911,xx-518,911)
 }
 for(let i=0;i<98;i++){
  let x=mod(rand(i+8)*1723+sin(i*3+t*.71)*28-t*13,1750)-70;
  let y=mod(rand(i+9)*1000-t*18+21*sin(t*.9+i),1010)-52;
  const r=(2.5+1.8*sin(i+t*1.32))*(1-.6*sunset);
  if(i%4===0)glow(x,y,14,'#eafa70',.5);
  ellipse(x,y,r,r,rice);
 }
 if(!final) {
  if(v===3)for(let i=0;i<6;i++)dragon(mod(305*i+62*t,2131)-170,135+133*i+sin(t+i)*28,.42+.13*sin(i),1.6+.22*sin(t+i));
  else dragon(800+305*cos(.21*t),459+121*sin(.3*t),v===2?2.7:1.05+.43*sin(.41*t),.4*cos(t*.4)+v*.63);
 }
 strand(-60,1000,1,51,2,ink);
 if(final) {
  const x=793+(1-sunset)*181*sin(t*.53),y=114+442*sunset;
  c.beginPath();c.moveTo(-13,781);c.quadraticCurveTo(554,407,1645,804);stroke(ink,22);
  glow(x,y,278,'#ff7244',.67);seed(x,y,41-.4*sunset,1.4);
  for(let j=0;j<3;j++){
   let r=mod(t*.22+j/3,1);c.globalAlpha=.67*(1-r);
   ring(x,y,50+r*216,50+r*216,rice,1.6)
  }
  c.globalAlpha=1;
 }
}
const sequence={
 3:'a0 a1 a2 a3 a4 a5',
 19:'n0 n1 p0 n2 p2 n4 n3 p1 n5 j0',
 24:'j3 g0 j0 g1 g3 j1 g2 g4 j2 g3 g1',
 18:'r0 k0 r1 k2 r2 k1 r0 k0 r1 k2',
 10:'a4 e1 e0 e3 e2 a1 e4 e5 e1 e0',
 7:'f0 f1 f2 f3 f4 f2 f5 f6'
};
const handlers={
 a:coast,n:city,p:crossing,j:v=>city(v,true),g:tunnel,r:bars,k:pond,e:tide,f:grove
};
window.dusk=(ctx,F)=>{
 c=ctx;t=F.t;b=Number.isFinite(F.beat)?F.beat:t*2;l=F.low||0;h=F.hit||0;m=F.mid||0;f=F.high||0;
 let q=(sequence[Number(F.id)]||sequence[3]).split(' ');
 const ub=clamp(t/F.d);
 shot=min(q.length-1,floor(ub*q.length));s=ub*q.length-shot;
 u=s;p=smooth(s);
 const [code,v]=q[shot];
 c.save();c.globalAlpha=1;handlers[code](+v);c.restore();
};
})();
