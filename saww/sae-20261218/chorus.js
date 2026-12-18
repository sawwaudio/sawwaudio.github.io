/* Kashiwa / score for a folding spring. The recordings name no species. */
(()=>{
'use strict';
const windows=window.chorusWindows={7:[[6,24],[50,68],[106,126],[162,180]]};
const {sin,cos,PI,min,max}=Math;
const clamp=x=>max(0,min(1,x));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const ink='#030d16',paper='#fffde5';
const pigments=[
 ['#baff98','#51e2ca','#103c44'],
 ['#ffd79d','#ff7281','#371c4a'],
 ['#f2ffad','#a9baff','#173552'],
 ['#eaffbc','#75ffcb','#07474d']
];
let c,t,F,light,foil,dark,voice;
function enter(x=0,y=0,r=0,z=1,h=z){
 c.save();c.translate(x,y);c.rotate(r);c.scale(z,h)
}
function exit(){c.restore()}
function B(...q){c.bezierCurveTo(...q)}
function stroke(k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function wash(x,y,X,Y,...keys){
 const g=c.createLinearGradient(x,y,X,Y);
 keys.forEach((k,i)=>g.addColorStop(i/(keys.length-1),k));return g
}
function leap(s){
 const divide=ease((s-7.8)/3.8)-ease((s-13.4)/4.4);
 const phase=.76*s, air=.45+.37*sin(phase)+.17*voice;
 c.fillStyle='#09091c';c.fillRect(0,0,1600,900);
 enter(800+50*sin(phase*.6),450+31*cos(phase*.5),.15*sin(s*.42));
 c.globalCompositeOperation='lighter';
 // One membrane divides along its seam. Both halves keep the same pulse.
 for(const d of [-1,1]){
  enter(d*(18+302*divide),d*105*sin(phase*.7)*divide,d*divide*(.38+.26*sin(phase)),1-.34*divide);
  c.scale(d,d);
  for(let k=0;k<2;k++){
   const g=wash(-210,-320,530,265,...(k?['#112340','#5dc8b4','#b7da60','#064d56']:['#421549','#e64459','#852980','#160d59']));
   c.beginPath();
   for(let j=0;j<91;j++){
    const f=(j+.5)/91,v=f*PI, b=sin(v*2+phase+k*.23);
    const w=sin(v)*(634+70*F.low+102*b), tip=cos(v)*(403+66*air);
    const twist=k*94*sin(phase*1.38+v*2)+52*air;
    const base=38*sin(v*4+phase)+twist*.36;
    c.moveTo(base,tip*.16);
    c.bezierCurveTo(-258+b*150,tip*1.68+twist,w*.98,tip*1.61-twist,w,tip*.62);
    c.bezierCurveTo(w*1.24,-tip*.58+twist,w*.15,twist-435*b,base,tip*.16);
   }
   stroke(g,k?2.05:2.38);
  }
  exit();
 }
 exit();
}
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
 c.save();c.lineJoin='bevel';c.lineCap='butt';
 if(!i){
  c.globalAlpha*=ease(s/1.52)*ease((b-t)/2.34);
  leap(s)
 }else pull(i,u,s);
 c.restore()
};
})();
