// Silk-screen interference. Two real line fields at each exposure; no pixel filters.
(()=>{
'use strict';
const windows=window.weaveWindows={28:[[140,160]],19:[[94,114]],18:[[124,144]]};
const {sin:S,cos:C,min,max,PI,floor,pow}=Math, tau=PI*2;
const wrap=x=>x-floor(x),rand=i=>wrap(S(i*173+1.175)*43687.3517);
const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
const ink='#131e24',wash='#45585b',rust='#ac3623',cream='#f6efdd';
let c,t,b,u,p,alpha;
function pen(z,w){c.strokeStyle=z;c.lineWidth=w;c.stroke()}
function paper(z){c.fillStyle=z;c.fill()}
function at(x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
function back(){c.restore()}
function bar(x,y,X,Y,z,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);pen(z,w)}
function ramp(x,y,X,Y,...zs){let g=c.createLinearGradient(x,y,X,Y);zs.forEach((z,i)=>g.addColorStop(i/(zs.length-1),z));return g}
// Pooling fern-like edges. Pressure falls towards the dry end of the brush.
function drag(x,y,len,w,a,curve,z,seed){
 at(x,y,a);
 const v=S(.47*t+seed);
 c.beginPath();c.moveTo(-9,-w*.15);
 c.bezierCurveTo(len*.12,-w*.87,len*.54,curve-w*.5,len,-w*.016);
 c.bezierCurveTo(len*.82,curve*.88,len*.33,w*.43+curve*.27,0,w*.33);
 c.closePath();paper(z);
 c.beginPath();
 for(let i=0;i<38;i++){
   const y=(rand(747*i+seed)-.56)*w,l=len*(.77+.28*rand(i+seed*232)),Y=.03*w*C(i+v*.33);
   c.moveTo(-8+rand(70*i)*47,y*.75);
   c.bezierCurveTo(.16*l,y*1.37,.57*l,y*.87+curve*(.71+.19*rand(i)),l,Y);
 }
 pen(z,1.1);back()
}
function bloom(x,y,X,Y,r,z){
 at(x,y,r);
 const g=c.createRadialGradient(0,0,0,0,0,X);g.addColorStop(0,z+'94');g.addColorStop(.65,z+'41');g.addColorStop(1,z+'09');
 c.scale(1,Y/X);
 for(let d=0;d<3;d++){
  c.beginPath();
  for(let j=0;j<=64;j++){
   let a=j*tau/64,q=X*(.91+.045*S(a*5+t*.24)+.07*C(a*3+.33*t)+.084*rand(j%64+93*d)-.11*d);
   c.lineTo(q*C(a),q*S(a))
  }c.closePath();paper(g)
 }back()
}
function seal(x,y){
 at(x,y,.047);
 c.fillStyle=rust;c.fillRect(-24,-28,44,51);
 c.fillStyle=cream;c.fillRect(-17,-21,31,3);c.fillRect(10,-19,4,34);c.fillRect(-18,11,30,4);
 c.fillRect(-6,-17,4,14);c.fillRect(-17,-6,15,3);c.fillRect(-17,-16,3,13);c.fillRect(-7,3,24,3);
 for(let i=0;i<19;i++)c.fillRect(43*rand(23+i)-24,51*rand(i+47)-28,2,.84);
 back()
}
function flags(){
 // 11 and 8 pulses. Both banners pivot at the same halyard. The independent
 // clock origins follow the reed and harp pickups, not the scene boundary.
 let v=t-140,A=tau*(b-.43*76/60)/11,D=tau*(b-.63*76/60)/8;
 let x=218+131*p,y=529+24*S(.35*v);
 bloom(152,712,562,254,-.52,'#7a9184');
 drag(-216,1020,1593,245,-.36,-217,'#1d384327',51);
 drag(1368,-122,873,86,2.91,180,'#48626942',11);
 at(x,y,-.245+.046*S(.41*v));
 bar(0,-385,0,1000,ink,14);bar(-15,-392,-15,990,wash,2.5);
 for(let j=0;j<2;j++){
  const a=(j?-.045:.022)+(j?.029*S(D):.026*C(A)),phase=j?D:A;
  const H=107+41*S(phase+.7),W=99+28*C(phase-.18);
  const n=j?41:53;
  at(0,j?62:-59,a);
  c.beginPath();
  for(let i=0;i<n;i++){
    const k=i/(n-1)-.5, y=k*(n-1)*(j?11.36:11.75);
    const end=j?1088-489*k:1330-410*Math.abs(k);
    const s=.5+k;
    c.moveTo(0,y);
    c.bezierCurveTo(365,y-1.84*W+k*63,460,y+121+(j?11:-6)*k,682,y+19+k*26);
    c.bezierCurveTo(891,y-H-25+k*46,end-218,y-H,end,y+38*C(phase)+k*36);
  }
  pen(j?'#18212bf4':'#163d43e8',j?4.65:4.4);
  for(let i=0;i<=2;i++)bar(-18,(i-1)*211,18,(i-1)*211,rust,7);
  back()
 }
 back();
 for(let j=0;j<3;j++)drag(1590,708+j*27,479-j*77,13,2.77,-26,'#061d276c',j)
}
function rain(){
 // Layered tilted blinds, lifted by the reversed string line. The drifting
 // moiré follows the difference in the two sets of rain angles.
 const f=.24*t, rising=S(u*PI);
 bloom(1127,509,532,392,.3,'#284c73');
 bloom(205,3,488,150,.75,'#39576d');
 drag(17,908,873,191,-.13,-176,'#18243a38',12);
 at(803,454,-.25+.085*S(f));
 for(let j=0;j<2;j++){
  const v=j?1:-1, drift=56*S(.29*t+1.38*j)+v*56*p;
  at(drift,0,j?.035+.054*rising:-.02);
  c.beginPath();
  for(let i=-45;i<=45;i++){
    const x=i*(j?11.7:11.18),y=-730+307*ease((i+38)/76)*j;
    // The outer strands stop short of the puddle.
    const end=693-.17*v*x-28*S(i*.18+f)-54*rand(32*i+11*j);
    c.moveTo(x,y);
    c.bezierCurveTo(x-176*S(f+v*.24)-x*.12,-134,x+137*C(.84*f+.27*j)+x*.09,208,x,end)
  }
  pen(j?'#122c47ec':'#223943d1',4.3);back()
 }
 back();
 // Glassy pools on the pavement, cut into the wet structure with dry paper.
 for(let i=0;i<11;i++){
  const x=271+928*rand(i+73),y=635+251*rand(i+42);
  let w=96+167*(1+C(f+i*3.45));
  drag(x-.4*w,y,w,i%2?19:7,-.045,11,cream,i)
 }
 drag(1211,-74,915,87,1.06,116,'#112836ef',314);
 drag(1369,86,608,21,1.134,84,'#061b29ce',11);
 seal(182,680)
}
window.weave=(ctx,F)=>{
 const item=windows[F.id];if(!item)return;
 const [lo,hi]=item[0];if(F.t<lo||F.t>=hi)return;
 t=F.t;b=F.beat;u=(t-lo)/(hi-lo);p=ease(u);
 alpha=ease((t-lo)/2.05)*ease((hi-t)/2.25);if(alpha<=0)return;
 c=ctx;c.save();
 c.globalAlpha*=alpha;
 c.fillStyle=ramp(0,0,0,905,cream,'#eee9d9',F.id===19?'#c7d4d8':'#f4ebd6');c.fillRect(0,0,1600,900);
 if(+F.id===28)flags();else if(+F.id===19)rain();else window.saeWater(c,'wake',t-lo,F.low,F.mid,F.high);
 c.restore()
};
})();
