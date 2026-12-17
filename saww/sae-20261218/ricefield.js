// Field plates. Score time 0–451s: Fuki paddy. 245–620s: bamboo brook.
// At the window edges the underlying musical illustration is left untouched.
(()=>{
'use strict';
const windows=window.ricefieldWindows={
 9:[[2,16],[48,64],[98,116]],
 16:[[0,16],[60,78],[136,154]],
 20:[[0,16],[20,32],[62,72],[160,184]]
};
const{PI,sin:S,cos:C,min,max,pow,floor}=Math,TAU=PI*2;
const K='#06191b',D='#073d39',J='#009879',V='#67df9e',P='#c5ee63',W='#fff7d4',Y='#ffc655',T='#e74528',B='#09435a',M='#7ef4e1';
let c,t,q,r,hi,mid,hit,low;
const frac=x=>x-floor(x),rand=i=>frac(38459*S(i*76.813+2.871)),sat=x=>min(1,max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x));
const paths=new Map();
function at(x,y,a=0,z=1,v=z){c.save();c.translate(x,y);if(a)c.rotate(a);if(z!==1||v!==1)c.scale(z,v)}
function done(){c.restore()}
function draw(d,f,st,w=1){
 let p=paths.get(d);if(!p){p=new Path2D(d);paths.set(d,p)}
 if(f){c.fillStyle=f;c.fill(p)}
 if(st){c.strokeStyle=st;c.lineWidth=w;c.stroke(p)}
}
function ink(f,w=1){c.strokeStyle=f;c.lineWidth=w;c.stroke()}
function path(){c.beginPath()}
function line(x,y,X,Y){c.moveTo(x,y);c.lineTo(X,Y)}
function fill(f){c.fillStyle=f;c.fill()}
function dot(x,y,w,h,f,a=0){path();c.ellipse(x,y,w,h,a,0,TAU);fill(f)}
function striate(x,y,w,h,n,col,sw=.95){
 path();for(let i=0;i<n;i++){
  let dx=i*w/n,dy=h*(.71+.4*rand(31+i))*S(PI*i/n);
  line(x+dx,y-dy*.4,x+dx-7,y+dy*.6)
 }ink(col,sw)
}
function waves(x,y,z,n,a,phase){
 at(x,y,0,z,z*.19);
 for(let k=0;k<n;k++){
  const l=frac((r*1.09+k+phase)/n);
  c.save();c.globalAlpha*=.73*(1-l);
  path();c.arc(0,0,191+l*573,a,a+5.44);ink(M,3.8);
  path();c.arc(0,0,201+l*573,a+1,a+4.36);ink(W,1.6);done()
 }
 done()
}
// Bent panicles with overlapping hulls and a few long awns.
function rice(x,y,z,side,phase,bright=false){
 at(x,y,.044*S(.64*t+phase),side*z,z);
 path();for(let i=0;i<11;i++){
  let e=(rand(i+phase)-.44)*310+16*S(.7*t+i),h=127+286*rand(i+23+phase);
  c.moveTo(0,15);c.quadraticCurveTo(.23*e,-.82*h,e,-h);c.quadraticCurveTo(.18*e+18,-.73*h,4,24)
 }
 fill(bright?P:K);
 draw('M0 0Q-11-558 153-416Q207-364 209-293',null,bright?K:V,4);
 at(118,-442,.072*S(.83*t+phase),1);
 for(let j=0;j<6;j++){
  const x=j*19,y=j*3+j*j*3.68;
  at(x,y,-.2+.18*j+.095*S(.71*t+j+phase));
  draw('M0 0Q10 53 5 92',null,bright?D:Y,1.8);
  path();
  for(let i=0;i<8;i++){
   let u=6+5*(i%2?1:-1),v=7+i*10;
   c.moveTo(6,v);c.quadraticCurveTo(u*1.18-12,v+9,u,v+21);c.quadraticCurveTo(u*1.15+7,v+9,6,v)
  }
  fill(bright?W:Y);done()
 }
 done();done()
}
function eye(x,y,z,phase){
 at(x,y,0,z);
 const lid=1-.94*pow(max(0,C(t*1.81+phase)),134);
 dot(0,0,40,39,K);dot(1,-1,34,34,Y);
 at(0,-1,0,1,lid);
 path();for(let j=0;j<48;j++){
  let a=j*TAU/48,d=18+rand(j)*10;
  line(d*C(a),d*S(a),31*C(a),31*S(a))
 }ink('#9e4f1a',1.34);
 dot(2,0,27,14,K,.04);dot(10,-8,6,5,W);dot(0,-11,1.8,1.8,W);
 done();
 if(lid<.97){dot(0,-2,35,35*(1-lid),D);draw('M-33-2Q1 7 33-1',null,K,3)}
 done()
}
function call(phi){
 let pulse=.5+.5*C(t*4.34+phi+.5*S(t*.95));
 return (.18+.82*pulse)*(.67+.28*mid+.25*hi+.08*S(t*34+phi))
}
function sideFrog(phi){
 let breath=call(phi);
 draw('M33-102 Q90 0 36-11 Q71-7 89-5 L115-30 89-105Z',D,K,4);
 at(0,0,0,1,1+.022*S(t*2+phi));
 draw('M-190-18 Q-190-75-98-123 C-25-156 51-226 126-187 Q146-163 179-151 C246-136 261-98 197-69 Q160-43 66-21 Q-29 28-190-18Z',P,K,5);
 draw('M-148-38 C-71-122 15-147 51-158 Q108-177 161-131 L227-114 Q178-89 117-99 L26-88 Q-42 26-148-38',J);
 draw('M-108-37 Q-4-176 83-150 L159-135 Q184-126 218-124 Q152-107 113-112 Q56-110 31-104 Q-34-100-108-37',K);
 draw('M8-44 Q59-101 117-97 Q197-82 237-120 Q230-64 111-46 L66-18Z',W);
 draw('M51-98 Q144-77 233-113',null,K,3);
 dot(203,-133,6,3,K,.1);
 draw('M-116-97Q-64-139-13-148 M-28-113Q13-158 58-167 M129-165Q171-143 196-140',null,W,2.4);
 for(let j=0;j<15;j++)dot(-80+j*7,-92+rand(j+31)*23-j*1.76,2+3*rand(j+24),2.2,K,-.7);
 eye(100,-157,1,phi);
 // A tree frog has one median, distending vocal sac under the jaw.
 at(148,-80,.06,43+43*breath,38+76*breath);
 draw('M-.57-.07Q.11.1.81-.16 C1.58.92 -.79 1.68-.66.17Z',Y,K,.028);
 draw('M.81-.13C1.16.64.39.89-.05.89Q.54.7.62-.03Z',W);
 path();for(let j=0;j<9;j++){c.moveTo(-.54+j*.045,0);c.quadraticCurveTo(-.69+j*.059,.39,-.33+j*.1,.78)}
 ink('#dc8241',.016);done();done();
 // Articulated rear leg, opposing ankle, wrist and toes.
 draw('M-174-11 Q-226-58-170-99 C-96-155-9-88 8-48 Q14-22-17-16 Q-103-4-174-11',J,K,5);
 draw('M-187-70 Q-105-166-6-52 Q-91-126-187-50Z',P);
 draw('M-175-44 C-120-63-105-41-67-48 Q-97-26-168-26',K);striate(-150,-77,99,25,23,D,2);
 draw('M-1-32 Q-51-28-167-29 Q-205-16-163-8 L-11-7 Q17-14-1-32',V,K,5);
 draw('M36-99Q-19-77 16-34Q51 4 108 7L121-7L49-58Q79-80 63-92',P,K,5);
 draw('M38-43 Q57-38 104-1M16-48L34-77',null,D,3);
 for(let j=0;j<4;j++){
  let x=148+21*C(j*1.3),y=7+j*5-7*S(j);
  path();line(102,-3,x,y);ink(K,9);ink(V,4);dot(x,y,6,4,P)
 }
}
// Floating stems are deliberately denser on the shaded side.
function bank(x,y,scale,side,phi){
 let X=x+8*S(t*.63+phi),Y=y+7*C(t*.87+phi);
 waves(X,Y,scale*.71,4,.4,phi);
 at(X,Y,0,scale*side,scale);
 c.save();c.globalAlpha*=.24;c.scale(1,-.49);c.transform(1,0,.14*C(t*.86),1,0,0);
 draw('M-225 0L-174-64Q-11-162 136-169L234-98 113 0Z',K);done();
 draw('M-335-9 Q-86-31 276 14 Q211 39-36 34 Q-282 40-335-9',K);
 draw('M-335-9 Q-37 21 263 14 Q132 32-221 18',M);
 sideFrog(phi);done()
}
function swimmers(x,y,z,angle,phi){
 let phase=frac(r*.53+phi),kick=ease(phase/.23)*(1-ease((phase-.33)/.59));
 at(x,y,angle+.081*S(2.1*t+phi),z);
 for(const side of [-1,1]){
  at(0,0,0,side,1);
  let knee=104-kick*73,ky=-28+kick*143,heel=72-46*kick,hy=95+kick*91;
  path();line(7,46,knee,ky);ink(K,57);ink(P,46);ink(J,17);
  path();line(knee,ky,heel,hy);ink(K,32);ink(V,24);
  at(heel,hy,1.7*(1-kick)+.45);
  path();c.moveTo(0,0);
  for(let j=0;j<5;j++){
   let a=-.46+j*.23,len=64+16*C(2*j);c.quadraticCurveTo(4,27,len*S(a),len*C(a))
  }c.closePath();fill(J);ink(K,3);
  path();for(let j=0;j<5;j++){
   let a=-.46+j*.23,len=64+16*C(2*j);line(0,0,len*S(a),len*C(a))
  }ink(P,3.5);done();
  at(14,-46,.61-kick*.96);
  path();line(0,0,74,39);c.lineTo(119,-46);ink(K,25);ink(V,16);
  path();for(let i=0;i<4;i++)line(119,-46,110+14*i,-85+10*S(i));ink(P,6);done();
  done()
 }
 draw('M0-145Q74-125 64-65Q79 63 0 97Q-79 63-64-65Q-74-125 0-145',J,K,6);
 draw('M0-144Q45-115 31-27 L19 41L0 73 L-23 31 L-32-44 Q-40-121 0-144',P);
 for(let i=-1;i<=1;i+=2){
  dot(i*50,-89,21,26,K);dot(i*54,-89,14,21,Y);dot(i*58,-89,7,15,K);
  path();c.moveTo(i*17,-114);c.quadraticCurveTo(i*39,-37,i*12,58);ink(W,3)
 }
 done()
}
function shoot(x,y,dir,z,col,n,phi){
 at(x,y,dir+.044*S(t+.62*phi),z);
 for(let i=0;i<n;i++){
  c.rotate(.055*S(.84*t+phi+i*.4));
  let size=1-i/(n*1.36);
  path();line(0,0,0,-166);ink(K,size*31);ink(col,size*26);
  path();line(-6*size,-4,-6*size,-160);ink(P,2.5*size);
  path();line(-19*size,-167,19*size,-167);ink(K,10);ink(W,2);
  if(i>0){
   let d=(i%2?1:-1);
   at(0,-165,.09*S(t+phi+i),d*size,size);
   draw('M0 0Q133-65 225 10',null,K,6);
   draw('M0 0Q133-65 225 10',null,col,3);
   for(let j=0;j<8;j++){
    at(62+j*21,-20+10*C(j*.8),.22+.38*S(j*3.27+t+phi)+j*.09,1,j%2?-1:1);
    let clr=j%4?col:V;
    draw('M0 0Q68 13 117 123Q49 96 0 0',clr,K,1.7);
    draw('M0 0Q66 63 117 123',null,j%3?W:K,1.8);
    done()
   }
   done()
  }
  c.translate(0,-166)
 }
 done()
}
function songbird(x,y,z,side,phase){
 const chirp=sat(.14+.79*hi+.35*hit+.22*S(t*21+phase))*ease(.74+.74*S(t*2.4+phase));
 at(x,y,0,z*side,z);
 for(let i=-1;i<=1;i+=2){
  path();line(-12+24*i,-43,-5+27*i,4);c.lineTo(24+27*i,0);ink(K,6);ink(Y,2);
  path();line(27*i,-4,-16+27*i,5);ink(K,5)
 }
 c.rotate(.035*S(t*2.1));
 at(-62,-65,.14*S(t*2+phase)+.11*chirp);
 draw('M18-25L-182 44L-165 63L14 3',K,W,2);
 draw('M16-13L-157 48M13-5L-152 51',null,M,2);done();
 draw('M109-120 Q129-54 52-33C-34-1-115-47-132-82Q-48-138 42-170Z',W,K,4);
 draw('M-120-53Q-37-15 11-54Q77-112 57-170 Q-47-179-120-53',J);
 striate(-12,-45,54,22,12,Y,1.6);
 at(54,-126,-.11+.18*S(.92*t+phase)-.24*chirp);
 dot(0,0,61,54,K);
 draw('M-59-10Q-40-67 8-53Q57-46 59 11Q9-42-59-10',P);
 dot(18,-13,19,18,W);dot(18,-13,14,14,K);dot(22,-17,4,4,W);
 dot(24,27,32,22+10*chirp,Y,-.27);
 draw('M51-12L108-6L53 1Z',K,W,1);
 at(50,0,.37*chirp);draw('M0 0L57-6L5 12Z',K,Y,1.8);done();done();
 at(-26,-93,-.066*C(t*1.4));
 draw('M48-13Q-6-65-136 51Q-12 47 36 20Z',D,K,4);
 path();for(let i=0;i<8;i++){
  c.moveTo(22-i*2,-24+i*6);c.quadraticCurveTo(-26,-41+i*11,-129+i*8,48)
 }ink(V,2.8);
 draw('M2-23Q-46-18-96 30Q-60 27 22-5',P);done();done()
}
// A band of mist and the interrupted shadows of stems on wet ground.
function humidity(day,i){
 const water=day?586:427+38*i;
 const fog=c.createLinearGradient(0,water-302,0,932);
 fog.addColorStop(0,'#23465700');
 fog.addColorStop(.34,day?'#ccfbb83f':'#75e9ed68');
 fog.addColorStop(.44,'#0626389a');
 fog.addColorStop(.84,'#06334daa');
 fog.addColorStop(1,'#051626ec');
 c.fillStyle=fog;c.fillRect(0,water-302,1600,1260-water);
 at(0,0);
 c.globalAlpha*=.49;
 path();
 for(let j=0;j<18;j++){
  let x=rand(j+1)*1600,y=water+285*rand(j+11);
  c.moveTo(x,y);
  c.quadraticCurveTo(x+75*S(j+1),y-225,x+133*S(j+t*.27),y-322);
  for(let k=0;k<9;k++){
   let z=x+12*S(k+1.7*t+j)*k*.26;
   line(z-4,y+5+k*12,z+6,y+10+k*12)
  }
 }
 ink(K,4.5);
 path();
 for(let j=0;j<109;j++){
  let u=rand(j+61),y=water+437*u,x=1600*frac(t*.018*u+rand(j+71));
  let dx=(3+47*u)*(.96+S(.79*t+j));
  line(x-dx,y,x+dx,y+u*C(j+1.44*t)*6)
 }
 ink(day?W:M,2.1);
 c.globalAlpha*=.38;
 path();
 for(let j=0;j<6;j++){
  let x=195+j*277,y=water+127*S(j+.19*r);
  c.moveTo(x-598,y);
  c.bezierCurveTo(x-224,y-51,x+192,y+71,x+594,y-16);
  c.quadraticCurveTo(x,y+24,x-598,y)
 }
 fill(W);done();
}
function canopy(){
 const d=16*S(t*.57),e=27*C(t*.66);
 shoot(95+d,924,.27,1.35,D,6,1);
 shoot(1510,965,-.43,.98,P,7,3);
 shoot(1417+e,984,-.11,1.48,K,6,6);
}
window.ricefield=(ctx,F)=>{
 t=F.t;
 const n=+F.id,i=windows[n]?.findIndex(([a,b])=>a<=t&&t<b);
 if(i===undefined||i<0)return;
 const [a,b]=windows[n][i];
 r=t-a;q=r/(b-a);mid=F.mid;hit=F.hit;hi=F.high;low=F.low;
 c=ctx;c.save();c.lineCap='round';c.lineJoin='round';
 const v=ease(r/1.48)*ease((b-t)/1.46);
 c.globalAlpha*=v;c.translate(0,89*(1-v));
 humidity(n===20,i);
 if(n===9){
  if(i===0){
   rice(4,913,1.7,1,15);rice(1360,948,.98,1,6);
   rice(1569,935,1.43,-1,4,true);bank(540-120*q,750,1.1+.42*q,1,.42)
  }else if(i===1){
   bank(382,644,.92,1,4.1);bank(1100+77*q,808,1.78,-1,.8);
   rice(118,955,1.39,1,6,true);rice(1465,953,1.18,1,1)
  }else{
   rice(39,1096,2,1,4);
   bank(499+544*q,791,2.54+.52*S(q*PI),-1,3.4);
   rice(1617,1266,1.73,-1,2,true)
  }
 }else if(n===16){
  if(i===0){
   for(let j=0;j<3;j++){
    let x=132+1252*q+224*S(3*q+j*3.2),y=860+173*j-970*q-117*S(5*q);
    let z=.7+.44*j;waves(x,y,z*.41,4,0,j*.76);
    swimmers(x,y,z,.84+.34*C(j+q*5),j*.34)
   }
   rice(-61,965,1.38,1,6);rice(1520,966,1.51,-1,2,true)
  }else if(i===1){
   shoot(1202,987,.12,1.3,P,6,4);
   bank(783-322*q,721,1.81,1,5.3);
   rice(93,997,1.72,1,5,true)
  }else{
   shoot(1475,936,-.5,1.32,P,5,8);
   shoot(92,916,.09,1.26,D,6,4);
   let x=829+440*C(PI*q),y=859-822*q;
   swimmers(x,y,1.45,-.51-.42*S(q*PI),.72)
  }
 }else if(i===0){
  shoot(1467,1093,-.56,1.65,P,6,3);
  shoot(153,965,.21,.97,J,8,5);
  swimmers(282+925*q,86+801*q,.94,2.36+.43*C(q*6),.82)
 }else if(i===1){
  const y=584+13*S(t*.71);
  path();c.moveTo(-63,892);c.quadraticCurveTo(688,y-135,1578,803);ink(K,34);ink(D,22);
  songbird(729,648+6.5*S(t*.71),1.96,1,2);
  shoot(53,982,.14,1.31,P,7,1);
 }else if(i===2){
  for(let j=0;j<4;j++)shoot(56+j*544,1090,.17*S(3*j+t*.5),1.48+.25*j,j%2?D:K,5,j)
 }else{

  path();c.moveTo(-75,501);c.quadraticCurveTo(835,878,1626,486);ink(K,41);ink(J,23);
  songbird(503,668,1.22,1,1.5);songbird(1062,673,1.69,-1,4);
  canopy()
 }
 done()
};
})();
