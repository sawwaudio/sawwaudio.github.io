// Three impressions from two slightly misregistered engraved plates.
(()=>{
'use strict';
const windows=window.waterprintWindows={21:[[108,128]],16:[[32,52]],20:[[124,144]]};
const {PI,sin:S,cos:C,abs,floor,min,max,exp}=Math;
const TAU=2*PI,frac=x=>x-floor(x),hash=i=>frac(S(i*78.927+37)*61072.63);
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
const soot='#0c1516',iron='#184048',red='#bd331d',rice='#fff3cd',snow='#fffbe9';
let c,r,p,lo,mid,hi,hit,beat;
function at(x=0,y=0,a=0,z=1,b=z){c.save();c.translate(x,y);if(a)c.rotate(a);if(z!==1||b!==1)c.scale(z,b)}
function back(){c.restore()}
function path(){c.beginPath()}
function fill(k){c.fillStyle=k;c.fill()}
function ink(k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function seg(x,y,u,v){c.moveTo(x,y);c.lineTo(u,v)}
function dot(x,y,w,h,k,a=0){path();c.ellipse(x,y,w,h,a,0,TAU);fill(k)}
function wash(y,h){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#e4dbbcdf');g.addColorStop(.44,'#fffbeae4');g.addColorStop(1,'#dadbbeda');return g}
// Dry brush. A saturated belly and dry fibres that separate along the edges.
function drag(x,y,X,Y,bow,w,k=soot){
 const u=X-x,v=Y-y,n=Math.hypot(u,v);
 at(x,y,Math.atan2(v,u));
 path();c.moveTo(0,0);
 c.bezierCurveTo(n*.2,bow-.92*w,n*.63,bow+.13*w,n,0);
 c.bezierCurveTo(n*.69,bow+.31*w,n*.12,bow+.62*w,0,0);
 fill(k);path();
 for(let i=0;i<12;i++){
  let a=hash(47+i)-.5,e=.84+hash(35+i)*.21;
  c.moveTo(hash(i)*8,w*a*.51);
  c.bezierCurveTo(n*.2,bow+w*a*1.9,n*.63,bow+w*(.5*a+hash(24+i)*.24),n*e,w*a*.43)
 }
 ink(k,max(.83,.025*w));back()
}
function fleck(x,y,d,z,k=soot){
 at(x,y,d,z);
 path();
 for(let i=0;i<69;i++){
  let u=hash(34+i),X=46+u*223,Y=(.5-hash(i))*u*239,w=(1.2+hash(i+91)*5)*(1.1-u);
  c.moveTo(X,Y);c.lineTo(X-2*w,Y+w);c.lineTo(X+4*w,Y-w);c.closePath()
 }
 fill(k);back()
}
// Sliced timber with two slowly shifting centres and a woodpecker's wedge.
function wood(){
 let x=547+498*ease(p),d=1-ease((r-14)/6);
 at(x,452+54*S(.26*r),-.32+.55*p);
 let appear=ease(r/2.4)*ease((20-r)/2.35);
 let radius=416*appear+28,ys=.895;
 // The bark is built from several broken crescents, open at the knot.
 for(let i=0;i<10;i++){
  let a=hash(i+4)*TAU+S(i)*.22,rim=radius+18+hash(i)*29;
  path();c.ellipse(0,0,rim,rim*ys,.02,a,a+.37+hash(i+2)*3.15);
  ink(i%3===1?rice:soot,i===3?19:3+hash(i+5)*6)
 }
 c.save();path();
 for(let j=0;j<79;j++){
  let a=j*TAU/79,R=radius+16*S(5*a)+8*S(11*a)+hash(j)*9;
  c.lineTo(C(a)*R,S(a)*R*ys)
 }
 c.closePath();fill(wash(-455,910));ink(soot,7);c.clip('nonzero');
 for(let j=0;j<2;j++){
  at(j?33+49*C(.38*r):-35,j?42*S(.33*r):-26,j?.088+.054*S(.26*r):0);
  path();
  for(let i=0;i<45;i++){
   let R=9+i*(j?11.41:11.91);
   c.moveTo(R,0);c.ellipse(0,0,R,R*.89,0,0,TAU)
  }
  ink(j?'#18181cec':'#242023e6',j?4.26:4.57);
  back()
 }
 back();
 drag(-165,-1,108,56,-38,109);dot(-54,4,63,54,soot);
 dot(-59,-2,12,11,rice);
 path();seg(-60,-1,5,29);ink(red,4);
 drag(-64,-76,-157,-360,65,21);drag(-101,-146,-59,-281,-16,9);
 fleck(-45,-42,-1.22,.75);
 // The knock is local to the beak, not a vibration of the entire plate.
 at(628+56*d-47*hit,139-226*p,-.19+.17*S(.62*r)+hit*.034);
 path();seg(435,-176,89,-139);c.lineTo(-264,15);c.lineTo(416,64);c.closePath();fill(soot);
 drag(235,-197,-243,12,41,38,rice);
 drag(184,-23,-266,12,7,23,red);
 path();seg(-187,13,253,-50);ink(rice,2.7);
 fleck(-233,14,2.92,.69+.26*mid,red);
 dot(-259,15,7+2*hit,6,rice);
 back();back()
}
// Piano stave. Moving, sliced borders preserve windows into the original
// ivory architecture. Two skewed combs interfere inside the staircase.
function stave(){
 const x=57*S(.27*r),a=.11*S(.23*r);
 at(800+x,445,a);
 c.save();path();
 for(let i=0;i<8;i++){
  let u=ease((r-.087*i)*.91)*ease((20-r-.091*(7-i))*.98),h=(444+42*S(i*.52+r*.39))*u;
  let y=213-65*i;
  if(h>0)c.rect(-845+i*217,y-h*.5,207,h)
 }
 fill(wash(-430,880));ink(soot,6);c.clip();
 for(let j=0;j<2;j++){
  at(0,0,j?.11+.048*S(.4*r):0);
  path();
  for(let i=-89;i<=89;i++){
   let X=i*(j?11.77:12.28)+(j?11*S(.25*r):0);
   c.moveTo(X,-672);
   c.bezierCurveTo(X-19*j,-428,X+127*j*C(.28*r),224,X,661)
  }
  ink(j?'#0c2438ef':'#070f16da',4.54)
  back()
 }
 back();
 // Clef painted as a single swelling gesture over the interference plate.
 at(-122-224*C(r*.28),-4,.04*S(.53*r),.88+.09*S(.43*r));
 path();c.moveTo(-180,-116);
 c.bezierCurveTo(-194,-287,69,-422,146,-219);
 c.bezierCurveTo(225,33,-67,276,-365,370);
 c.bezierCurveTo(-134,226,56,114,51,-152);
 c.bezierCurveTo(51,-323,-112,-277,-158,-157);
 c.bezierCurveTo(-45,-216,-42,-60,-114,-52);c.quadraticCurveTo(-184,-46,-180,-116);
 fill(soot);ink(rice,3);
 for(let j=0;j<13;j++){
  path();c.moveTo(145-6*j,-193);c.bezierCurveTo(156+hash(j)*51-5*j,10,-43-9*j,265-8*j,-349-49*hash(j+93),365-3*j);ink(soot,1.8)
 }
 drag(59,-260,-132,229,-32,16,rice);
 for(let j=0;j<2;j++){
  let v=175*j-207;
  dot(243,v,38,31,soot,-.52);dot(246,v,21+8*hit,19,red,-.52)
 }
 fleck(-295,333,-3,.49);back();
 for(let i=0;i<4;i++){
  let j=[0,3,7,5][i],u=r-[0,.75,1.875,2.25][i];
  let pulse=exp(-5*frac(u*.33));
  let X=i*117+273,Y=321-j*47-54*pulse;
  drag(X-36,Y+19,X+42,Y-27,1,54,red);
  drag(X+27,Y-22,X+24,Y-244,-1,8)
 }
 back()
}
function brook(){
 const a=.46*r, split=ease((r-4)/4)-ease((r-12)/6);
 c.fillStyle='#f1edd7';c.fillRect(0,0,1600,900);
 c.save();c.translate(790+101*S(a*.86),442+57*C(a*.79));c.rotate(-.34+.17*S(a));
 // Refracted ripples run edge to edge. Two neighbouring vortices
 // carry the same lines into tapered fins as they pass one another.
 for(let side of [-1,1]){
  c.save();c.scale(side,side);
  const x=73+271*split+42*C(a*1.2),y=-86-84*S(a*.86)-74*split;
  for(let k=0;k<2;k++){
   const phase=a+.24*k, flow=119*S(.83*r+side)+k*46*C(a*2);
   c.beginPath();
   for(let j=0;j<66;j++){
    const v=j/66,w=v*PI,bend=130*S(2*w+phase),rad=1+.38*mid;
    const dy=685*v+61*S(w+phase)+k*38*S(4*w-r*.82);
    c.moveTo(-1550,-dy+flow);
    c.bezierCurveTo(-823,401-dy+flow,-662,-dy-285+bend,x-195,y-dy*.91);
    c.bezierCurveTo(x+351+v*393,y-dy*.83-92,x+356+v*217,y+dy*.3+bend+204,x-68,y+23+dy*.22);
    c.bezierCurveTo(x-494+350*v,y-102-81*rad*S(w),x-78,y-195*v-64,x+17,y-48*v);
   }
   c.strokeStyle=k?'#0c716d':'#071d27';c.lineWidth=k?2.08:3.21;c.stroke();
  }
  c.beginPath();c.arc(x+64,y-38,13+7*hi,0,TAU);c.fillStyle='#ff3920';c.fill();
  c.restore();
 }
 c.restore();
}
window.waterprint=(ctx,F)=>{
 const id=Number(F.id),a=windows[id]?.[0];
 if(!a||F.t<a[0]||F.t>=a[1])return;
 c=ctx;r=F.t-a[0];p=r/(a[1]-a[0]);lo=F.low;mid=F.mid;hi=F.high;hit=F.hit;beat=F.beat;
 const show=ease(r/1.8)*ease((20-r)/1.91);
 c.save();c.globalAlpha*=show;c.lineCap='round';c.lineJoin='round';
 if(id===21)wood();else if(id===16)stave();else brook();
 c.restore()
};
})();
