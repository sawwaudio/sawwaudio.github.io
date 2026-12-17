// Three visual scores, wholly clock derived. 1600 × 900.
(()=>{
'use strict';
const {sin,cos,PI,min,max,abs,floor,pow}=Math;
const wrap=(x,n)=>x-floor(x/n)*n;
const random=i=>wrap(sin(i*128.9+7)*7352.78,1);
const sat=x=>max(0,min(1,x));
const ease=x=>{x=sat(x);return x*x*(3-2*x)};
let c,t,u,a,b,h,l,m,k;
function at(x,y,r=0,s=1){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1)c.scale(s,s)}
function pop(){c.restore()}
function box(z,x,y,w,d){c.fillStyle=z;c.fillRect(x,y,w,d)}
function clear(z){box(z,-8,-8,1616,916)}
function P(z,...ps){c.beginPath();c.moveTo(ps[0],ps[1]);for(let i=2;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);c.fillStyle=z;c.fill()}
function L(z,width,...ps){c.beginPath();c.moveTo(ps[0],ps[1]);for(let i=2;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);S(z,width)}
function S(z,width){c.strokeStyle=z;c.lineWidth=width;c.stroke()}
function grad(x,y,X,Y,...colors){const g=c.createLinearGradient(x,y,X,Y);colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g}
function ellipse(z,x,y,w,d){c.beginPath();c.ellipse(x,y,w,d,0,0,2*PI);c.fillStyle=z;c.fill()}
function cut(cues){let i=0;while(i<cues.length-2&&t>=cues[i+1])i++;u=sat((t-cues[i])/(cues[i+1]-cues[i]));a=ease(u);return i}
// 07. Three sail pins, a bowed mast and a shifting train of pleats.
const slate='#122330',flake='#fffbec',mist='#9cb3bc',oat='#e6c184';
function sail(x,y,wide,H,bend,v,flipped=false){
 at(x,y);if(flipped)c.scale(-1,1);
 const q=t*.71+v*3;
 const wind=bend*(.87+.10*sin(q)+.095*l+.05*h);
 const bow=wind*.73,free=wind*.46+wide*.078*sin(q*1.7);
 function seam(i){
  let w=i*wide,drift=wind*(1-i)*.52,yy=H*(1-.32*i)+18*sin(.008*w+q)*i;
  const w1=w*.54+drift+bow*sin(.6+2.2*i),w2=w*1.13+free+60*sin(q+i*6);
  return [w1,H*.22,w2,H*.68,w,yy]
 }
 // Longer helical creases converge toward the halyard.
 const n=34;
 let p=seam(0);
 for(let i=1;i<=n;i++){
  let J=i/n,Q=seam(J);
  const v=sin(J*21-q*1.2+1.2*sin(J*8+.72*q))+.33*sin(J*52+q*.7);
  const br=floor(132+114*sat(.61+v*.43-.23*J));
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(...p);
  c.lineTo(Q[4]+.95,Q[5]);c.bezierCurveTo(Q[2]+1,Q[3],Q[0]+1,Q[1],0,0);
  c.fillStyle='rgb('+(br-floor((245-br)*.27))+','+(br+3)+','+(245-(245-br)*.66)+')';c.fill();
  if(i%6===0){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(...Q);S('#23364363',1.7)}
  p=Q;
 }
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(...p);S(flake,5);
 L(slate,1.2,-13,4,-12,H+56,wide+165,H*.68-30);
 L(oat,4,wide,H*.68,wide+810,H*.45+26*sin(q));pop()
}
function ribbon(x,y,A,B,W,phase,z){
 const q=t*.63+phase,Y=y+sin(q)*A*.18;
 c.beginPath();c.moveTo(x,Y);
 c.bezierCurveTo(x+B*.23,Y-A,x+B*.73,Y+A*(1.5+.45*sin(q)),x+B,Y-W*.16);
 c.lineTo(x+B,Y+W*.21);c.bezierCurveTo(x+B*.65,Y+A*(1.4+.67*cos(q))+W,x+B*.28,Y-A+W,x,Y+W);
 c.closePath();c.fillStyle=z;c.fill()
}
function silk(){
 const n=cut([0,12,24,34.5,45,55.5,66,76.5,87,96,104]);
 clear([2,4,7,9].includes(n)?slate:grad(0,0,1460,955,'#627d89','#aec6c8','#f1e5cd'));
 const q=t*.75;
 switch(n){
 case 0:
  at(692,635-a*302,.31-.14*a);
  box(slate,-18,-2014,15,4000);L(flake,2,-40,-1400,-35,2030);
  sail(0,-570,130+764*a,1310,81+150*a,4);
  L(slate,1.4,-230,-1370,-428,1330);pop();break;
 case 1:
  at(800,383,-.29+.1*a,1.36+a*.64);
  sail(-398,-437,831,1327,124,2);
  sail(-484,-246,644,986,194,5,true);
  for(let j=0;j<4;j++)L(j%2?flake:slate,2,872-30*j,-900,-1102+j*20,752);pop();break;
 case 2:
  at(900-130*a,500,1.16+.31*a);
  for(let j=0;j<19;j++){
   let y=j*87-875;
   ribbon(-1170,y,361+110*cos(q+j*.32),2410,135,j*.15,grad(0,y-60,0,y+148,'#425665','#fcf8e6','#9daeb6','#132d40'))
  }pop();break;
 case 3:
  at(616+437*a,128,-.56+.71*a,1.5);
  for(let j=0;j<27;j++){let A=(j+.55)/26*PI;L(j%5?slate:flake,j%5?1.3:5,0,0,1590*cos(A+.05*sin(q+j)),1580*sin(A))}
  P(slate,-46,-1500,28,-1500,8,1400,-29,1446);
  sail(14,0,984,1061,100,2);pop();break;
 case 4:
  // Keys split into windblown slivers; their motion reverses with the echo.
  at(800,444,-.22+.32*a);
  for(let j=-32;j<=32;j++){
   const k=sin(j*.36+5*cos(PI*u)),r=cos(q+j*.18);
   let X=j*33+96*k,D=510+186*r+83*k+68*h*r;
   P(j%7?flake:oat,X-215,-800,X-185,-800,X+23,D-316,X,D-329);
   P('#568698',X,D-326,X+23,D-316,X+131,863,X+110,863);
  }pop();break;
 case 5:
  at(616+610*a,424,.08+.45*a);
  for(let i of [-1,1]){c.save();c.scale(i,1);sail(18+165*sin(PI*u),-871,1432,2250,158*sin(q),1);pop()}
  for(let j=0;j<19;j++){
   let Y=j*76-660;
   c.beginPath();c.moveTo(-442,Y);c.bezierCurveTo(-104,Y+92*cos(q+j),113,Y-111*sin(q+j*.6),463,Y-115);S(j%3?slate:oat,j%3?1.4:5);
  }pop();break;
 case 6:
  for(let j=0;j<6;j++){
   at(-341+427*j-441*a,150+146*cos(q*.5+j),-.39,.76);
   sail(-114,-200,458,1280,85,j);pop()
  }break;
 case 7:
  at(772,459,-.54+.46*a);
  for(let i=0;i<14;i++){
   const y=-350+i*48;
   ribbon(-1356,y,430*sin(.21*i+q),2750,82,i,grad(-900,0,820,0,'#a6b8b6','#fbf7e7','#416277','#fdeccf'))
  }pop();break;
 case 8:
  // Macro splice of separated fibres.
  at(750,440,.47+.11*sin(q));
  for(let j=-13;j<13;j++){
   let d=j*57;
   ribbon(-1310,d,455*cos(.4*j+q),2740,39+18*cos(.4*j+q),j,j%5?slate:flake)
  }pop();break;
 default:
  at(466+1797*a,728,-.37+.7*a);
  sail(-510,-1318,1112,1717,316,1);
  for(let j=0;j<7;j++)L(mist,1,-425,-1447,-590-j*55,1103);pop();
 }
}
// 08. A vertical city pours into its own negative.
const violet='#090e59',night='#080827',blue='#213ef5',flame='#ff3388',ice='#84e6ff';
function rain(dir,tilt,n=80){
 for(let j=0;j<2;j++){
   c.beginPath();
   for(let i=0;i<n;i++){
    const p=i*93+117*j,y=wrap(random(p)*1310+dir*t*(468+386*random(i)+264*j),1310)-290;
    const x=wrap(random(p+41)*1890+tilt*y,1890)-144,d=24+9*l+j*74;
    c.moveTo(x,y);c.lineTo(x+d*tilt,y+d);
   }
   S(j?'#afe6ff6a':'#eed6ff95',j?1.3:.92)
 }
}
function block(x,y,w,H,j,front){
 const z=front?night:violet;
 box(z,x,y-H,w,H);box(z,x+w*.12,y-H-21,w*.68,23);
 if(j%3===0)box(z,x+w*.2,y-H-88,3,88);
 let neon=j%3?flame:ice;
 box(neon,x+5,y-H+6,3,j%2?H*.61:54);
 if(j%2===0){
  box(neon,x+w-16,y-H-2,22,H*.58);
  for(let i=0;i<9;i++)box(z,x+w-16,y-H+14+i*H*.051,15,3.6);
 }
 c.beginPath();
 for(let i=0;i<13;i++)if(random(j*199+i)>.21)c.rect(x+15+4*(i%2),y-H+15+i*.07*H,w*(.18+random(j*i+5)*.3),3.8);
 c.fillStyle=front?'#566adc':'#b2c5ff';c.fill();
}
function ward(x,Y,r,k){
 at(x,Y,r,k);
 for(let d=0;d<2;d++){
  let W=138+d*36,dx=t*(32+54*d);
  for(let j=-9;j<=9;j++){
    const q=j+floor(dx/W)+441*d;
    block(j*W-wrap(dx,W),110*d,W+11,(210+318*random(q))*(1-d*.16),q,d)
  }
 }
 box(night,-1492,104,3190,980);
 pop()
}
function roof(x,y,w,H,sign){
 at(x,y);c.scale(sign,1);
 P(night,0,-860,w,-600,w,H,0,H);
 P('#1529ac',0,-297,w+68,-148,w+32,-93,0,-180);
 L(flame,5,0,-181,w+30,-93);
 for(let i=0;i<16;i++)box(i%3?'#63215b':flame,w*.063*i,-108,4,289);
 box(night,0,131,w,12);
 pop()
}
function wet(X,Y,z){
 for(let j=0;j<65;j++){
  const r=random(j+23),x=X+340*cos(7*j)*r+28*sin(j+t*3),y=Y+r*r*406;
  box(z,x,y,12+112*random(j),.75+9*r*random(j+3))
 }
}
function alley(){
 const n=cut([0,16.55,33.1,49.65,66.2,82.76,99.31,115.86,132.41,148.96,165.52,182.07,198.62,212]);
 clear(grad(0,69,43,899,n%4===3?flame:violet,blue,n%2?night:'#280842'));
 switch(n){
 case 0:ward(800,742+72*a,.04*sin(t*.4),1);break;
 case 1:
  for(let j=0;j<5;j++){roof(-54,620-j*69,804-j*128,301,1);roof(1666,600-j*51,813-j*104,311,-1)}
  P(night,750,473,863,473,1630,913,-30,913);wet(796,498,'#3248fa');wet(872,518,'#ec258174');
  for(let i=0;i<9;i++){let y=wrap(1.31*t+i,9),r=.069*pow(1.46,y);L(flame,3*r,800-82*r,423+39*r,800-186*r,441+39*r)}
  break;
 case 2:
  at(488+612*a,513,-.24);
  for(let j=0;j<19;j++){
   let k=wrap(t*.23+j,19)/19;
   P(j%3?night:flame,-1587,540-1450*k,-1654,538-1580*k,1347,586-1035*k,1312,586-937*k);
  }
  pop();break;
 case 3:
  ward(800,712,0,.81);
  for(let j=0;j<6;j++) {
   let y=75+j*58,x=-20;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(910,y+433,1664,y-74);S(night,j%3?3:8)
  }
  at(1101-680*a,729,.1);
  box(night,-32,-696,63,1227);
  for(let j=0;j<3;j++){box(night,-190,j*99-619,418,17);box(ice,-190,j*99-619,273,3)}
  box(flame,34,-388,151,342);
  for(let j=0;j<6;j++)box(night,55,-351+j*52,112-random(j)*73,22);pop();break;
 case 4:
  at(800,450,PI*a);
  for(let i=0;i<22;i++){const d=i*.966,r=221+sin(i*5)*81;
   at(0,0,d);P(i%4?night:violet,-53,r,103,r,405,991,-396,1021);
   L(i%3===0?flame:blue,7,41,r+10,178,817);
   for(let j=0;j<11;j++)box('#97c9ff8f',-38-j*6,r+23+25*j,44+j*6,5);
   pop()}pop();break;
 case 5:ward(800,217+42*sin(u*4),PI+.16*sin(t*.22),.86);break;
 case 6:
  ward(800,399+104*a,0,.69);box(grad(0,505,0,900,night,blue,night),0,472,1600,473);
  for(let j=0;j<25;j++){
   const x=70*j-50;box(j%3?blue:flame,x,475,8+random(j)*21,402*random(j+82))
  }wet(802,477,'#fa227f');wet(112,497,'#526ffe');wet(1339,504,'#1e2f9c');break;
 case 7:
  // Drying sheets over a lane; a slash of negative space inverts the rainfall.
  for(let j=0;j<13;j++){
   const x=j*167-181, y=628+166*sin(t*.58+j*.28);
   P(j%5?night:flame,x,0,x+160,0,x+202,y-41,x+49,y);
   L(blue,3,x+138,0,x+182,y-46)
  }break;
 case 8:
  for(let i=0;i<21;i++){
    let nn=i+floor(t*2),x=i*112-wrap(224*t,112)-127;
    box(night,x,-62,102,1206);box(nn%4?blue:flame,x+18,46+random(nn)*322,54,280+217*random(nn+2));
    for(let j=0;j<7;j++)box(night,x+18,288+40*j,54,3);
  }break;
 case 9:
  ward(798,431,-.04,.68);box(night,-28,625,1800,382);
  for(let j=0;j<21;j++)box('#101336',j*100-wrap(125*t,100),406,27,590);
  for(let y of [400,431,522,614,780])box(night,0,y,1600,18);
  box(flame,0,397,1600,8);wet(970,620,'#f44293af');break;
 case 10:
  at(744,550,1.27+.39*a);
  for(let j=0;j<13;j++){
    let x=156*j-1129;
    block(x,932,148,450+641*random(j),j,true);
    block(x,0,148,1182,j,false)
  }pop();break;
 case 11:
  for(let i=0;i<2;i++){
   const x=918+340*sin(PI*u*1.5);
   c.save();c.beginPath();c.rect(i?0:x,0,i?x:1600-x,900);c.clip();
   ward(800,i?760:86,i?0:PI,1.32);pop()
  }break;
 default:
  for(let j=0;j<20;j++) {
   const x=wrap(202*t+j*85,1700)-60;
   box(j%4?night:flame,x,0,64,934);box(blue,x,120+347*random(j),74,67);
  }
  box(night,0,0,1600,230*a);box(night,0,900-252*a,1600,389)
 }
 rain(n>=4&&n<=7?-1:1,n===2?.72:n===10?-.64:.04*sin(t*.36))
}
// 09. Cast iron, stretched hide, hand straps. Camera travel measured in beats.
const oil='#0c1e20',steel='#517679',lime='#e2f572',bronze='#e37a25',black='#021010',pearl='#f5ebc3';
function strap(x,y,K,r){
 at(x,y,r,K);
 box(oil,-11,0,22,120);box(steel,-6,0,4,117);
 L(black,24,0,107,-47,188,47,188,0,107);
 L(lime,15,0,107,-47,188,47,188,0,107);
 pop()
}
function cabin(A,flip){
 at(753+143*sin(t*.41),437+83*cos(.47*t)+11*h,A,flip?1.15:1);
 box(steel,-137,-98,274,226);
 box(black,-93,-75,188,190);box(pearl,-91,-72,182,129);
 for(let q of [-1,1]){
  c.save();c.scale(q,1);
  P(oil,0,-77,108,-78,1832,-1090,0,-1250);
  P(flip?lime:steel,88,-67,1801,-1249,2040,867,85,47);
  P(black,93,-58,1791,-1074,1822,282,92,19);
  P(steel,0,93,98,74,1896,1158,0,1597);
  L(lime,7,47,-78,630,-1010);
  L(black,16,43,78,856,1342);
  L(black,8,81,-66,1643,-1274);
  L(bronze,8,76,8,1980,242);
  for(let r=0;r<13;r++){
   let D=pow(1.229,r+wrap(.39*b,1)),x=92*D,H=D*70,y=H*.78;
   if(flip){
    P(pearl,x,-H*.58,x+12*D,-H*.62,x+12*D,H*.15,x,H*.14)
   }
   box(oil,x,-H,5*D,H*1.86);
   L(bronze,D*2.5,x+2*D,-H,x+2*D,H);
   // Vinyl seats, grab rail and riser.
   box(black,x*.51,y*.47,x*.64,H*.57);
   box(oil,x*.526,y*.085,x*.57,H*.57);
   box(bronze,x*.526,y*.083,x*.57,H*.042);
   box(flip?steel:'#447368',x*.56,y*.16,x*.47,H*.34);
   L(pearl,1.3*D,x*.98,y*.15,x*.97,-3*D,x*.68,-3*D,x*.67,y*.15);
   strap(x*.75,-H*.83,D*.16,.16*sin(t*1.88))
  }pop()
 }
 pop()
}
function engine(W){
 const q=b*PI;
 if(W){
  // Eccentric rods, mirrored around a displaced crank shaft.
  at(800,448,.07+.15*sin(u*PI),1.26);
  for(let i=-3;i<4;i++){
   const x=226*i,y=131*cos(q+i*PI*.5),d=56*sin(q+i*PI*.5);
   box(black,x-104,-800,208,1600);
   box(steel,x-88,-800,176,1600);
   box(oil,x-65,-800,130,1600);
   box(black,x-52,-800,104,1600);
   L(steel,47,x,y-92,x+d,241-y*.31);
   L(pearl,8,x+9,y-92,x+d+7,241-y*.31);
   box(grad(x-83,0,x+83,0,steel,pearl,steel,oil),x-83,y-228,166,166);
   for(let j=0;j<5;j++)box(black,x-83,y-212+j*15,166,4);
   box(bronze,x-83,y-228,166,8+11*h);
   ellipse(oil,x+d,241-y*.31,69,69);ellipse(steel,x+d,241-y*.31,37,37);
   ellipse(black,x+d,241-y*.31,24,24);
  }pop()
 }else{
  at(561+527*a,536,.3*t,.93+.38*a);
  ellipse(black,0,0,1321,1321);
  for(let i=0;i<42;i++){
   at(0,0,PI*i/21);
   P(i%6===0?bronze:steel,-5,219,31,219,170,968,109,990);
   L(pearl,4,13,217,127,919);
   pop()
  }
  ellipse(oil,0,0,328,328);ellipse(steel,0,0,278,278);ellipse(black,0,0,258,258);
  for(let j=0;j<26;j++){
   at(0,0,j*PI/13-.22*t);
   P(lime,-13,102,8,103,92,229,62,231);pop()
  }
  ellipse(black,0,0,108,108);ellipse(steel,0,0,66,66);
  pop()
 }
}
function drum(y,k,angle,macro){
 at(800,y,angle,k);
 const H=(macro?389:222)*(1-.022*h);
 const brass=grad(-577,0,556,0,'#591b0b','#ac310b','#f26e10','#c4330c','#4c160d');
 ellipse('#602111',0,308,568,H);
 box(brass,-566,24,1132,286);
 for(let i=-11;i<=11;i++){
   const s=i/12*1.57, x=564*sin(s),Y=H*cos(s),w=41*cos(s);
   line2(x,Y,300,w)
 }
 function line2(x,Y,D,w){
   L('#612505',2.2,x,Y,x,D+Y);
   P(black,x,Y+36,x+w,Y+163,x,Y+259,x+2,Y+204,x+w*.71,Y+157);
   L(pearl,3,x,Y+44,x+w,Y+153,x,Y+279)
 }
 ellipse(black,0,0,571,H+22);
 ellipse(grad(0,-H,0,H,'#a15c28','#efd295',pearl),0,0,555,H);
 for(let j=0;j<5;j++){
   const v=wrap(b*.5+j*.2,1);c.globalAlpha=1-v;
   c.beginPath();c.ellipse(0,0,541*v,H*v,0,0,2*PI);S('#b25317',6*(1-v)+.8)
 }
 c.globalAlpha=1;
 for(let d of [1,-1]){
  const q=wrap(b*.5+(d===1?.5:0),1),x=d*113,y=-H*(.47+sin(q*PI)*1.3);
  L('#61230099',39,x+9,y+26,d*588,-721);
  L(black,31,x,y,d*588,-738);L(bronze,8,x-4,y,d*588-4,-738);
  L(oil,41,x,y,x+(d*588-x)*.14,y+(-738-y)*.14)
 }
 pop()
}
function doors(v) {
 let gap=52+552*ease(.5-.5*cos(b*PI/4))+57*l;
 at(800,455,.04*sin(t));
 for(let d of [1,-1]){
  c.save();c.scale(d,1);
  box(v?oil:steel,gap,-661,957,1413);
  box(black,gap,-651,34,1332);box(lime,gap+45,-645,7,1300);
  P(black,gap+94,-342,gap+463,-342,gap+463,62,gap+447,85,gap+79,85,gap+79,-297);
  box(v?bronze:"#a7bc61",gap+91,-322,337,378);
  for(let i=0;i<5;i++){
    const x=wrap(91*t+i*61,305);box(v?oil:steel,gap+91+x,-322,25,378);
  }
  P('#fffbd45a',gap+106,-322,gap+229,-322,gap+370,56,gap+256,56);
  box(bronze,gap+2,123,963,33);
  for(let j=0;j<9;j++)box(black,gap+93,197+j*21,306,10);
  pop()
 }pop()
}
function transit(){
 const n=cut([0,11.80,27.54,39.34,55.08,70.82,90.49,102.30,118.03,129.84,145.57,161.31,177.05,192.79,204]);
 clear(n===1?lime:n===8?"#6f9a84":oil);
 switch(n){
 case 0:
  cabin(-.045+.068*sin(4*u),false);
  if(u<.6){let x=805*(1-ease(u/.6));box(black,0,0,x,900);box(black,1600-x,0,x,900)}
  break;
 case 1:
  at(730+438*a,108,-.25+.17*a);
  for(let j=-5;j<5;j++){const x=330*j;box(black,x,-743,86,3000);box(steel,x+19,-743,8,3000)}
  box(oil,-2300,-87,5500,66);
  for(let j=-3;j<4;j++)strap(j*350,-49,2.89,.32*sin(t*2.58+.3*j));pop();break;
 case 2:engine(true);break;
 case 3:cabin(PI*a,true);break;
 case 4:engine(false);doors(false);break;
 case 5:drum(526-193*a,1.02+.36*a,-.13+.16*u,false);break;
 case 6:engine(false);break;
 case 7:drum(445,2.28,-.69+u*.4,true);break;
 case 8:
  for(let j=0;j<12;j++){
    const x=wrap(j*237+t*142,2844)-480;
    P(black,x-290,0,x-133,0,x+118,900,x-40,900)
  }
  for(let j=0;j<4;j++)box(oil,0,632+j*51,1600,34);
  at(-348-764*a,82,.09);strap(0,0,7,.15*sin(t*2));strap(1428,0,6,-.21*sin(t*2));pop();break;
 case 9:engine(true);doors(true);break;
 case 10:cabin(-.7+.58*sin(u*PI),true);break;
 case 11:
  at(677,563,PI*.26,1.37);
  for(let i=-5;i<6;i++){
   const v=wrap(.25*b+i/11,1),x=215*i;
   box(v>.7?bronze:steel,x,-1600,187,3103);box(black,x,-390+323*sin(PI*v),187,1311);
   for(let j=0;j<11;j++)box(lime,x,991*v-911+23*j,187,4)
  }pop();break;
 case 12:
  at(800,450,PI*t*.04,.92+u*.35);
  c.translate(-800,-450);drum(393,1.31,0,true);pop();break;
 default:
  cabin(.16-.16*a,false);doors(false);
  let e=ease(3*u-2);box(black,0,0,808*e,900);box(black,1600-808*e,0,808*e,900)
 }
}
window.night=(ctx,F)=>{
 c=ctx;t=F.t;b=F.beat;l=F.low;h=F.hit;m=F.mid;k=F.high;
 c.save();c.globalAlpha=1;
 if(F.id===3)silk();else if(F.id===19)alley();else transit();
 c.restore()
};
})();
