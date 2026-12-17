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
const K='#131716',D='#303a34',J='#484f43',V='#67715f',P='#596456',W='#fff9e6',Y='#958767',M='#444d456f';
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
// A loaded brush, narrowing into separate dry fibres at the tip.
function flick(x,y,X,Y,b,w,k=K,dry=true){
 const n=Math.hypot(X-x,Y-y);
 at(x,y,Math.atan2(Y-y,X-x));
 path();c.moveTo(-w*.08,0);
 c.bezierCurveTo(n*.07,b*.26-w*.93,n*.56,b*1.32-w*.11,n,0);
 c.bezierCurveTo(n*.59,b*1.32+w*.14,-w*.13,b*.26+w*.62,-w*.08,0);fill(k);
 if(dry){
 path();
 for(let j=0;j<8;j++){
  const d=rand(j+1)-.53;
  c.moveTo(rand(7+j)*w*.17,d*w*.76);
  c.bezierCurveTo(n*.12,b*.26+w*d*1.85,n*.56,b*1.32+w*d*.47,n*(.79+rand(j+2)*.32),d*w*.15)
 }
 ink(k,.53+w*.014)
 }
 done()
}
// Wet edges bleed into the paper and open into lighter pigment.
function pool(x,y,w,h,k,a=0){
 at(x,y,a,w,h);
 const g=c.createRadialGradient(0,0,.03,0,0,1);
 g.addColorStop(0,k+'de');g.addColorStop(.73,k+'81');g.addColorStop(1,k+'00');
 dot(0,0,1,1,g);done()
}
function stain(x,y,X,Y,...colors){
 const g=c.createLinearGradient(x,y,X,Y);
 colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g
}
// A pair of nearly aligned screens. Each plate changes the warp or the
// projection, never the line count. Fine relative motion carries the sound.
const oxide='#a03320';
function register(p,phase){
 const drift=.42*S(.54*t+phase)+.21*C(t*.31-.6);
 const depth=.66+.11*S(.49*r+phase)+.056*low+.016*mid;
 const split=phase*.4+.66*S(.32*r)+.10*mid+.019*hit;
 const a=[-.21,.19,-.58,.91,-1.32,.53,1.34][p];
 const moving=.34*C(q*PI+phase);
 const X=[792,743,668,852,740,810,817][p]+moving*270;
 at(X,448+60*drift,a+.062*S(r*.52+phase));
 for(let l=0;l<2;l++){
  const side=l*2-1;
  at(0,side*(1.6*mid+.66*hit),side*(.036+.019*S(.29*r+phase)));
  const n=[124,125,167,131,139,151,134][p];
  const space=[6,6.45,5.75,6.05,6.3,5.68,6.6][p];
  const start=-1580,step=22,num=145;
  const bias=side*split;
  const main=l===0?K:([D,oxide,D,'#284f52',K,'#9f321e',J][p]);
  path();
  for(let j=0;j<n;j++){
   const v=j/(n-1),z=v-.5;
   const h=z*n*space*(1+side*.012),e=C(z*PI);
   const bend=.43*drift+bias*.17;
   const w=side*(.024+.016*drift)+.006*hi;
   const ramp=z*PI;
   for(let m=0;m<num;m++){
    const x=start+step*m,u=x*.002,sv=S(u+bend+z*2.6);
    let y;
    switch(p){
     case 0: // confluence of two waves
      y=h*(.82-.38*C(1.74*u+drift+bias*.21))+depth*(202*S(1.72*u+bend+z*1.64)+68*C(2.51*u+drift))+side*25*e*sv;break;
     case 1: // two broad sheets crossing at a shallow angle
      y=h*(.58+.17*S(u*1.86+drift))+side*(165*S(u*1.71+drift+z)+53)+92*C(1.19*u+bend)+69*z*S(u*3.5);break;
     case 2: // a dune rolling into the frame
      y=h+.79*h*S(u+.17*bias+z*1.7+drift)+260*depth*C(u*2.25+z*2.3+bend)-104+side*45*e*sv;break;
     case 3: // dragged folds, viewed almost from the edge
      y=h*(.69+.14*C(2.7*u+drift))+167*depth*S(u*2.01+2.7*z+bend)+side*57*C(u*1.63-bias+4*z)+64*S(u*3+z-drift);break;
     case 4: // a sequence of bowed strings
      y=h*(1.09-.65*C(1.48*u+drift*.6))+137*S(u*2.13+bend)+side*(53+7*low)*e*C(u*2.3+7*z+drift);break;
     case 5: // an oblique breaking wave
      y=h*(.76+.23*sv)+depth*234*S(1.65*u+3*z+bend)+95*e*C(3*u-6*z+drift+bias*.37);break;
     default:
      y=h*(.91+.09*S(u*3.2+drift))+87*C(u*1.89+bend+ramp)+side*(66+7*mid)*S(1.6*u+drift+z*1.71);
    }
    y+=x*w;
    if(m===0)c.moveTo(x,y);else c.lineTo(x,y)
   }
  }
  ink(main,(skewWidth(p)+.1*low)*(l?.90:1));done()
 }
 done()
}
function skewWidth(p){return [1.84,1.64,1.92,1.81,1.89,2.07,2.08][p]}
function shoot(x,y,dir,z,col,n,phi){
 at(x,y,dir+.044*S(t+.62*phi),z);
 for(let i=0;i<n;i++){
  c.rotate(.055*S(.84*t+phi+i*.4));
  let size=1-i/(n*1.36);
  c.fillStyle=stain(-16*size,0,16*size,0,K,col,'#94957b',D);
  c.fillRect(-15*size,-166,30*size,165);
  flick(-21*size,-166,24*size,-169,4,12*size,K,false);
  if(i>0){
   let d=(i%2?1:-1);
   at(0,-165,.09*S(t+phi+i),d*size,size);
   draw('M0 0Q133-65 225 10',null,K,6);
   draw('M0 0Q133-65 225 10',null,col,3);
   for(let j=0;j<8;j++){
    at(62+j*21,-20+10*C(j*.8),.22+.38*S(j*3.27+t+phi)+j*.09,1,j%2?-1:1);
    let clr=j%4?col:V;
    draw('M0 0Q68 13 117 123Q49 96 0 0',clr);
    draw('M0 0Q66 63 117 123',null,j%3?K:D,1.6);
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
 // Pale fibres over two diffuse washes. The previous film is a faint memory.
 const fog=stain(0,-20,0,926,'#ede7d6ee','#fff9eafa','#f5efdbf6','#e4dfccec');
 c.fillStyle=fog;c.fillRect(0,-100,1600,1080);
 at(0,0);
 c.globalAlpha*=.13;
 for(let j=0;j<7;j++){
  let x=rand(42+j)*1690,y=water-116*rand(11+j);
  pool(x+56*C(.23*t+j),y,420,185*rand(j)+32,D,-.09*S(j))
 }
 path();
 for(let j=0;j<280;j++){
  let x=rand(62+j)*1600,y=rand(1281+j)*900;
  line(x,y,x+rand(641+j)*41,y+S(j)*7)
 }
 ink('#3a351f9d',.87);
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
 ink(day?D:K,2.4);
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
 c.globalAlpha*=v;
 humidity(n===20,i);c.translate(0,53*(1-v));
 if(n===9||n===16||i===0){
  register(n===9?i:n===16?i+3:6,[.14,2.64,4.51][i]);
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
