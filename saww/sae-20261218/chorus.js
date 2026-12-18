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
// Each membrane is printed twice. Pull its alternating veins into two
// silk plates: even at maximum separation every stroke has a parent.
const join=(x,y,u)=>x+u*(y-x);
function reed(j,v,phase,opening){
 const u=v-.5,h=sin(PI*v),a=sin(phase+.48*v),q=cos(phase*.64);
 const fold=106+opening*176+23*q;
 switch(j){
 case 0:case 1:{
  let f=j?fold*.51:fold,w=77+f*.24;
  return [52,-17,-41,-64-u*w,-139,-f-u*w,-318+29*j,-f*.91,
   -365+31*j,-f*.92,-429+12*j,-f*.85,-462+12*j,-f*.93]
 }
 case 2: // loaded brush along the spine
  return [-437,39,-315,21+27*u,-129,-27+87*u,-14,-15+24*u,
   87,-10+27*u,96,-24+17*u,169,-48]
 case 3:case 4:{
  let y=-218+123*(j-3)+70*a+56*q*u;
  return [154,-42,235,-112+47*u,239,y+86*u,338,y-5+16*u,
   414,y-6+8*u,424,y+72*u,505-63*(j-3),y+71+29*u]
 }
 case 5:case 6:{
  let d=(j-5)*48,b=-198+d+64*a;
  return [-49+d,0,-80+d,9,-157+d,45+60*u,b,175-d*.85+47*u,
   b-20,168-d*.85+44*u,b-98,49+18*u,b-173,61]
 }
 default:return [105,-16,161,9+28*u,181,64+22*u,184,95,
  198,94+5*h,239,111+17*u,288,71]
 }
}
// A changing cubic, not an opacity animation. Its six handles become
// the crease and counter-crease of a single folded sheet as the note opens.
function prism(j,v,i,phase){
 let h=(j+.55*v)/8, theta=h*PI*2,p=sin(phase+h*5);
 const bend=(v-.5)*234,ray=523+44*p+76*F.mid;
 if(i===1){
  let y=-355+710*h+48*p;
  return [-635,y, -344+69*p,y-246*sin(theta+phase),-116,317*cos(theta+phase)+bend,
   0,73*p+54*(v-.5),145,-417*cos(theta+phase)+bend,379,-y+238*sin(theta+phase),653,-y]
 }
 let u=theta+phase*.29,a=cos(u),b=sin(u);
 if(i===2){
  return [8*b,16*a,-574,b*557+bend,-735*a-52,369+p*105,
   5,-90*a,727*b,-379+116*p,546,481*a+bend,4*b,-29*a]
 }
 let r=ray*(.72+.26*sin(3*theta+phase));
 return [0,0,213*a-327*b,213*b+327*a,
   r*a-178*b,r*b+178*a,r*a,r*b, r*a+138*b,r*b-138*a,
   262*a-183*b,262*b+183*a,0,0]
}
function pull(i,u,s){
 const ramp=(a,b)=>ease((u-a)/(b-a));
 const split=ramp(.345,.583)-ramp(.702,.918);
 const liquid=ramp(.17,.405)-ramp(.438,.602)+ramp(.681,.817)-ramp(.86,.994);
 const phase=s*.853+i*.85,open=.46+.31*sin(phase*1.5)+.17*F.mid;
 // The image grows through an incision in the preceding plate. It drains
 // into the existing fibres over exactly the original edge lengths.
 const span=ease(s/1.52)*ease((windows[7][i][1]-t)/2.34);
 if(span<=0)return;
 const cx=i===3?839:800,cy=i===3?436:450;
 enter(cx,cy);
 c.save();c.rotate(i===1?-.61:i===2?-.18:-.38);
 c.beginPath();c.ellipse(0,0,1480,1150*span,0,0,2*PI);c.clip();
 c.rotate(i===1?.61:i===2?.18:.38);
 const top=['','#0d071e','#060d19','#020e14'][i];
 c.fillStyle=wash(-380,-510,220,490,top,dark,ink);
 c.fillRect(-930,-540,1860,1080);
 const paperScale=(.55+.45*span);
 // The split follows a diagonal, a counter-rotating pair and a radial orbit.
 const ang=i===1?-.26+.18*sin(s*.61):i===2?.41*cos(s*.91):.63*sin(s*.71);
 const bend=i===1?-.06+.33*sin(phase*.33):i===2?-.06+.215*cos(phase*.63):-.19+u*.45;
 const spread=split*(i===3?377:365);
 for(let k=0;k<2;k++){
  const d=k?1:-1;
  const rot=bend*(1-split)+d*.16*split+.19*liquid*sin(phase);
  const x=d*spread*cos(ang)+(1-split)*54*sin(phase*.59);
  const y=d*spread*sin(ang)+(1-split)*(63+28*cos(phase*.57));
  let size=(1.19-.54*split-.11*liquid+.02*F.low)*paperScale;
  enter(x,y,rot,size);
  const inkA=k?foil:light;
  const inkB=k?light:paper;
  const pool=wash(-476,-208,477,50,inkA,inkB,inkA,inkB);
  for(let j=0;j<8;j++){
   const n=[23,18,13,9,8,8,6,6][j];
   c.beginPath();
   for(let l=0;l<n;l++){
    let v=(l*2+k+.5)/(2*n);
    // Reflect just one comb. Its continuously changing pitch is the moiré.
    if(k)v+=.123*sin(v*PI)*sin(phase+j+v*3.67);
    let A=reed(j,v,phase,open);
    let w=clamp(liquid+.14*sin(j*1.3+phase)*sin(PI*liquid));
    let H=prism(j,v,i,phase+.128*d);
    for(let m=0;m<14;m++)A[m]=join(A[m],H[m],w);
    c.moveTo(A[0],A[1]);B(A[2],A[3],A[4],A[5],A[6],A[7]);
    B(A[8],A[9],A[10],A[11],A[12],A[13])
   }
   stroke(j<2?pool:j%2?inkA:inkB,
    (j<2?1.23:j===2?1.79:1.34)+.29*split+.38*voice)
  }
  exit()
 }
 c.restore();exit()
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
 if(!i){
  c.globalAlpha*=ease(s/1.52)*ease((b-t)/2.34);
  leap(s)
 }else pull(i,u,s);
 c.restore()
};
})();
