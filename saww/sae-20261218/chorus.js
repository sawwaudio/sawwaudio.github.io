/* Kashiwa / score for a folding spring. The recordings name no species. */
(()=>{
'use strict';
const windows=window.chorusWindows={7:[[6,24],[50,68],[106,126],[162,180]]};
const {sin,cos,PI,hypot,sqrt,min,max}=Math;
const clamp=x=>max(0,min(1,x));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const ink='#030d16',paper='#fffde5';
const pigments=[
 ['#baff98','#51e2ca','#103c44'],
 ['#ffd79d','#ff7281','#371c4a'],
 ['#f2ffad','#a9baff','#173552'],
 ['#eaffbc','#75ffcb','#07474d']
];
let c,t,F,light,foil,dark,voice,trem;
function enter(x=0,y=0,r=0,z=1,h=z){
 c.save();c.translate(x,y);c.rotate(r);c.scale(z,h)
}
function exit(){c.restore()}
function path(x,y){c.beginPath();c.moveTo(x,y)}
function B(...q){c.bezierCurveTo(...q)}
function line(x,y){c.lineTo(x,y)}
function stroke(k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function fill(k){c.fillStyle=k;c.fill()}
function wash(x,y,X,Y,...keys){
 const g=c.createLinearGradient(x,y,X,Y);
 keys.forEach((k,i)=>g.addColorStop(i/(keys.length-1),k));return g
}
// A dry, loaded edge and a second, barely connected hairline.
function cut(x,y,X,Y,w,k,tail=false){
 let u=X-x,v=Y-y,h=w/hypot(u,v),a=-v*h,b=u*h;
 path(x,y);line(x+.26*u+a,y+.26*v+b);line(X,Y);
 line(x+.64*u-.41*a,y+.64*v-.41*b);fill(k);
 if(tail){
  path(x-.67*a,y-.67*b);line(X-.24*a,Y-.24*b);stroke(paper,.81)
 }
}
// Two offset ruled membranes. Their difference in pitch moves the fringes
// along the span, rather than blinking individual strokes on and off.
function silk(angle,depth,phase,scale=1){
 enter(0,0,angle,scale,depth);
 path(0,0);B(-73,-44,-216,-91,-359,-58);
 B(-249,8,-119,24,0,0);
 fill(wash(-349,-63,2,0,foil+'92',dark+'e8',ink+'f5',light+'88'));
 stroke(light,1.06);
 const N=25;
 for(let layer=0;layer<2;layer++){
  c.beginPath();
  for(let i=1;i<N;i++){
   let a=i/N;
   let f=layer?a+.16*sin(a*PI)*sin(phase+a*3.1):a;
   c.moveTo(0,0);
   B(-73-46*f,-44+68*f,-216-33*a,-91+99*a,-359,-58)
  }
  stroke(layer?paper+'d8':foil+'e7',layer?.77:1.06)
 }
 path(-8,-1);B(-121,-3,-217,-11,-350,-57);stroke(ink,1.85);
 path(-8,-2);B(-121,-4,-217,-12,-350,-58);stroke(light,.86);
 exit()
}
// Antennae are two plucked wires. The displacement vanishes at the root.
function wires(x,y,phase,voices=1){
 enter(x,y);
 for(let j=0;j<2;j++){
  let reach=363+68*j+20*cos(.65*t+phase);
  let tip=-206+106*j+25*sin(t*.68+phase+j*2)+12*trem;
  for(let i=voices-1;i>=0;i--){
   let q=i/(voices||1),v=q*(61+63*voice)*sin(.86*t+j+phase);
   path(0,0);
   B(72,-71+v,122,-196+j*78-v,201,-193+j*91+v*.19);
   B(271,-197+j*100+v,reach-34,tip-43+v,reach,tip+v);
   if(i)stroke(foil+'91',.69);
   else{stroke(ink,2.7);stroke(j?foil:paper,1.17)}
  }
 }
 exit()
}
// Two-link inverse kinematics keeps both edges of the fold rigid as it opens.
function fold(x,y,X,Y,r,s,back){
 let u=X-x,v=Y-y,d=hypot(u,v),a=(r*r-s*s+d*d)/(2*d),b=sqrt(max(0,r*r-a*a));
 let i=x+(a*u-b*v)/d,j=y+(a*v+b*u)/d;
 cut(i,j,X,Y,back?3.9:5.4,back?foil:paper);
 cut(x,y,i,j,back?9.2:16,back?dark:wash(x,y,i,j,foil,light,light,paper),true);
 path(x,y);line(i,j);line(X,Y);stroke(back?foil:ink,back?.95:1.32);
 cut(X-29,Y+1,X+36,Y-1,2.4,light)
}
function glyph(open,push,lift,phase,strings=1){
 let y=13*push-9*lift;
 fold(-88,y,-250+52*push-115*lift,94-87*lift,143,173,true);
 cut(-307,29,140,y-36,25,wash(-292,21,115,y,ink,foil,dark,light));
 cut(-152,18,142,y-37,5.5,ink,true);
 // The unprinted gap between the two tips takes the place of a face.
 wires(130,y-33,phase,strings);
 cut(81,y-11,146,y-43,10,light);
 path(76,y+1);line(139,37-35*lift);line(196,94-83*lift);stroke(light,2.3);
 cut(92,y+1,141,38-35*lift,4.5,foil);
 path(48,y+2);line(66,61);line(29,94-18*lift);stroke(foil,1.57);
 enter(67,y-11);
 let gap=.052+.74*open;
 silk(.016+gap+.029*trem,.86,phase+t*.62,.9);
 silk(-.084+.51*gap-.024*trem,1,phase-t*.58);
 exit();
 fold(-26,y+9,-205+31*push-122*lift,94-30*lift,155,179,false)
}
function grass(x,y,r,z){
 enter(x,y,r,z);
 path(-1180,120);B(-673,27,-335,-6,-80,0);B(337,7,558,6,891,-92);
 B(562,13,352,43,-59,17);B(-298,0,-685,34,-1180,120);
 fill(wash(-800,20,811,-89,ink,dark,foil,ink));stroke(light,1);
 path(-680,41);B(-244,-19,302,55,745,-46);stroke(paper,.88);
 exit()
}
function leap(s){
 // Each compression precedes a ballistic arc. Leave the landing silent.
 let x=355,lift=0,rise=0,angle=0,push=0;
 for(let [at,len,dx,height] of [[4.15,1.25,399,246],[10.48,1.57,426,334]]){
  let q=clamp((s-at)/len),a=4*q*(1-q);
  x+=dx*q;lift+=a;rise+=height*a;angle+=a*(2*q-1)*.65;
  push+=ease((s-at+.81)/.74)*(1-ease(q*8))+sin(PI*clamp((s-at-len)/.58));
 }
 enter(0,720,-.105);
 grass(802,0,0,1.45);
 let z=1.14+.22*ease(s/14);
 enter(x,-94*z-rise,angle,z);
 glyph(.14+.12*voice+.77*lift,push,lift,.47);
 exit();exit()
}
function interference(u){
 // Extreme crop: a hinge crosses the edge of the picture. No body outline.
 let v=ease(u),b=.18+.67*v+.05*sin(t*.58);
 enter(1577-930*v,907-729*v,-.34+.45*v,4.77-2.12*v);
 cut(-565,56,180,-22,18,dark,true);
 silk(.18+b*.91+.016*trem,1.21,t*.59,.92);
 silk(.06+b*.49-.021*trem,1.19,1.08-t*.53);
 cut(-39,7,149,-44,11,wash(-40,7,155,-36,ink,foil,paper));
 wires(139,-40,0,13);
 fold(-67,14,-300,76,151,213,false);
 exit()
}
function answer(s,u){
 // High and low calls pass across a single long diagonal.
 let v=ease(u),q=.52+.48*sin(1.04*s);
 enter(864,521,-.33+.072*sin(s*.31));
 grass(0,0,0,1.2);
 for(let j=0;j<2;j++){
  const z=j?.67+.32*v:1.43-.51*v,h=j?1-q:q;
  enter(j?424-63*v:-391+42*v,-94*z+3,0,j?-z:z,z);
  glyph(.06+.51*h+.15*voice,.17*h,0,j*3.47,6);
  exit()
 }
 exit()
}
function vanish(s,u){
 // Resolve at the optical centre of the existing radial exposure.
 let v=ease(u),release=ease((s-8)/8),z=1.64-1.38*release;
 enter(839,436,-.65+.84*v,z);
 enter(0,0,0,1,1-.93*release);
 c.globalAlpha*=1-release;
 glyph(.19+.62*(1-v)+.12*voice,0,0,.3,4);
 exit();
 let span=386+286*release;
 cut(-span,5,span,-6,3.7+voice*1.9,wash(-span,0,span,0,foil+'00',light,paper,foil+'00'));
 exit()
}
window.chorus=(ctx,frame)=>{
 if(frame.id!==7)return;
 const i=windows[7].findIndex(([a,b])=>frame.t>=a&&frame.t<b);
 if(i<0)return;
 c=ctx;F=frame;t=F.t;
 [light,foil,dark]=pigments[i];
 let [a,b]=windows[7][i],s=t-a,u=s/(b-a);
 voice=clamp(.7*F.high+.3*F.hit+.18*sin(t*4.1)**2);
 trem=voice*sin(t*18.9);
 c.save();c.lineJoin='bevel';c.lineCap='butt';
 c.globalAlpha*=ease(s/1.52)*ease((b-t)/2.34);
 if(!i)leap(s);
 else if(i===1)interference(u);
 else if(i===2)answer(s,u);
 else vanish(s,u);
 c.restore()
};
})();
