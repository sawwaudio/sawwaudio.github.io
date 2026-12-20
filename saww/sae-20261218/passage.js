// Four continuous prints across the cuts. All phase, including the pulse,
// is in album time, so neither a track change nor a seek resets the plates.
(()=>{
'use strict';
const {PI,sin:S,cos:C,abs,min,max,floor}=Math, tau=2*PI;
const sat=x=>max(0,min(x,1)), ease=x=>(x=sat(x),x*x*(3-2*x));
const mix=(a,b,k)=>a+(b-a)*k, frac=x=>x-floor(x);
const seams=[1380,1592,1796,3007];
const paper='#f4ead1', rust='#f45533', indigo='#071831', jade='#73ccc2';
let c,sheet,t,lo,hi,mid,hit;
function step(a,b){return ease((t-a)/(b-a))}
function at(x,y,a=0){c.save();c.translate(x,y);if(a)c.rotate(a)}
function end(){c.restore()}
function fill(color){c.fillStyle=color;c.fill()}
function pen(color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function path(x,y){c.beginPath();c.moveTo(x,y)}
function line(x,y,X,Y,color,w){path(x,y);c.lineTo(X,Y);pen(color,w)}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function seal(x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);fill(color)}
function wash(top,bottom){
 const g=c.createLinearGradient(-200,-450,145,450);
 g.addColorStop(0,top);g.addColorStop(1,bottom);
 box(-810,-460,1620,920,g)
}
// A narrow cut in each plate is the one invariant. From a circle or a
// square, leave only the displaced imprint and a strip of the original ink.
function plate(w,h,r){
 const x=w/2,y=h/2;
 r=min(x,y,r);
 path(-x+r,-y);c.arcTo(x,-y,x,y,r);c.arcTo(x,y,-x,y,r);
 c.arcTo(-x,y,-x,-y,r);c.arcTo(-x,-y,x,-y,r);c.closePath()
}
// Wind: bowed threads straighten and pass vertically through the same cut.
function pressure(){
 const fall=step(7,25), breathe=S(t*.54), shear=step(3,15)-step(17,30);
 const x=-275+504*step(0,32)+33*S(.37*t), y=36*C(.37*t)-64*shear;
 const radius=188+136*shear+17*breathe+5*lo;
 wash('#101e34','#080c2b');
 at(x,y,-.96+1.17*fall+.11*S(.29*t));
 seal(18*shear,-8,radius+7,'#2453ae');
 seal(0,0,radius,paper);
 // Closely spaced grain is confined to the paper. The counter-rotated
 // second impression slowly carries a dark band across the cut.
 c.save();c.clip();
 for(let j=0;j<2;j++){
  at(0,0,(j?1:-1)*(.026+.115*(1-fall)+.03*C(.6*t)));
  for(let i=-27;i<=27;i++){
   const u=i*14+S(t*.61+j*PI)*12,v=(1-fall)*110*S(.45*t+i*.082+j*.4);
   path(u,-410);c.bezierCurveTo(u-v,-134,u+v,89,u,410);
   pen(j?'#1f446899':'#174680d4',j?3.5:4.6)
  }
  end()
 }
 c.restore();
 // The gap peels away from the body. Leave a bevel at the edge.
 const a=step(9,21), cut=radius*(.56-.88*a)+24*S(.53*t);
 const width=10+85*shear+9*mid;
 box(cut-width,-1100,width*2,2200,'#0a1430');
 line(cut+width,-860,cut+width,800,'#6598d7',2);
 for(let i=-5;i<=5;i++){
  const u=cut+i*width*.165;
  const y=frac(i*.381+t*(.067+.003*i)+fall*1.48)*1900-950;
  const sway=54*(1-fall)*S(.82*t+i);
  path(u,y);c.bezierCurveTo(u+sway,y+75,u-sway,y+146,u,y+244+i*7);
  pen(i===0?paper:'#608bc5',i===0?4:1.9)
 }
 seal(cut,(-278+536*step(5,28)),11+21*shear+3*hit,rust);
 end()
}
// Rain: the circular impression is pressed into a pair of sliding planes.
// The small second plate crosses the centre in the receiving drum's metre.
function chamber(){
 const squeeze=step(6,17),release=step(15,28),turn=step(4,26);
 const phase=(t-16)*tau*122/60;
 const force=(.5+.5*C(phase))**4;
 const breath=step(4,12)-step(23,31),press=breath*(6*force+5*lo+4*hit);
 wash('#08112b','#092522');
 at(176*C(.19*t),22*S(.47*t),.34-.34*squeeze-.14*release);
 const w=493-164*squeeze+229*release;
 const h=501+86*squeeze-323*release;
 const r=(1-squeeze)*246+release*8;
 const gap=12+136*turn+63*S(.31*t)**2+press;
 for(let j=0;j<2;j++){
  const d=j?1:-1;
  at(d*(gap+w*.29),d*(87*S(.34*t)+137*release));
  const base=j?'#e6dbb8':'#2947b6';
  plate(w,h,r);fill(base);
  c.save();c.clip();
  at(d*13,7,d*(.12*S(t*.32)+release*.5));
  for(let i=-21;i<=21;i++){
   let u=i*21+d*26*S(.66*t);
   const skew=squeeze*(d*24+19*S(t*.42));
   line(u-skew,-515,u+skew,515,j?'#94775b':'#122969',9+3*C(.3*i+.82*t));
  }
  end();end();
  const offset=d*(72-138*turn);
  at(offset,-d*(125-205*squeeze));
  plate(.56*w,.63*h,r*.6);fill('#071829');
  for(let i=1;i<6;i++){
   plate(.56*w-11*i,.63*h-16*i,max(0,r*.6-i*4));
   pen(i===1?paper:'#356873',i===1?3:1.8)
  }
  end();end()
 }
 const z=-262+531*step(5,27), axle=30+49*breath;
 box(-5,-900,10,1800,'#082738');
 line(1,-750,1,z-axle,jade,2);line(1,z+axle,1,750,jade,2);
 at(0,z,(turn-.5)*PI*.5);
 plate(axle+press,axle+press,axle*.5*(1-squeeze));fill(rust);
 end();end()
}
// Two plates unbind into three offsets. Their undersides are printed
// again below the moving waterline, each one a little further out of time.
function skipping(){
 const part=step(4,20), drift=step(12,30);
 const phase=(t-16)*tau*122/180;
 const flow=S(t*.39);
 const level=38+65*C(t*.23);
 wash('#ede5cc','#d5ceb2');
 at(51*flow,level,.13-.22*part);
 for(let i=-1;i<=1;i++){
  const a=phase-i*tau/3;
  const jump=part*(.5+.5*C(a))**2;
  const x=i*(184+242*part)+51*S(.32*t+i*1.4);
  const y=65+38*flow*i+146*jump+79*(1-drift)+7*lo;
  const width=211+47*part+16*S(.49*t+i);
  const height=244-136*part+27*S(.35*t+i)+3*hi;
  const hue=i===0?rust:i===1?'#127675':indigo;
  at(x,-y,.38*i*(1-part)+.11*jump);
  plate(width,height,8+112*drift);fill(hue);
  c.save();c.clip();
  for(let j=-6;j<=6;j++){
   const v=j*17+12*S(.64*t+i);
   path(-174,v);c.bezierCurveTo(-54,v-42*part,41,v+38*part,185,v);
   pen('#f4ead1a6',j===0?8:2.8)
  }
  end();
  box(-6,-height*.5-4,12,height+8,'#e6dfc7');
  end();
  for(let j=0;j<16;j++){
   const v=j/15;
   let cx=x+(11+42*v)*S(v*9+t*1.19+i);
   let cy=14+j*(9+5*drift)+v*jump*55;
   let w=(width*.67+81*jump)*(1-.54*v);
   path(cx-w,cy);
   c.bezierCurveTo(cx-.38*w,cy+15*flow,cx+.48*w,cy-15*flow,cx+w,cy);
   pen(hue,6.3-4*v)
  }
  line(x,-y+height*.55,x,-13,indigo,1.9);
  seal(x,0,5+13*jump+3*hit,hue)
 }
 end()
}
// River to insects: paired combs exchange their five- and seven-part
// rhythms, leaving just the faint metal threads heard in the final track.
function twilight(){
 const turn=step(5,25), centre=step(2,12)-step(19,31);
 const beat=(t-16)*76/60;
 wash('#050d15','#0a211f');
 at(-85+151*turn,38*S(t*.43),-.19+.38*turn);
 for(let j=0;j<2;j++){
  const d=j?1:-1,n=j?7:5;
  at(d*(85+147*C(.21*t)),d*(67-48*centre),d*(.33+.64*turn));
  for(let i=0;i<29;i++){
   const f=i/28;
   const r=56+401*f;
   const v=.5+.5*S(t*.63+f*6+j);
   const h=(.15+.55*turn)*r*(.61+.29*v);
   c.beginPath();c.ellipse(0,0,r,h,.095*f*C(t*.44),0,tau);
   pen(i%7===0?'#e0e7bf9c':j?'#6cccbf88':'#537aa588',i%7===0?2.7:1.5)
  }
  for(let i=0;i<n;i++){
   const a=tau*(i/n+d*beat/(8*n))+j;
   const size=2+(.5+.5*C(tau*(beat-i)/n))**5*(6+5*mid+2*hi);
   const x=328*C(a),y=(40+140*turn)*S(a);
   line(x,y,x+29*C(a),y+17*S(a),j?'#a0c8c1':'#d8c690',1.7);
   seal(x,y,size,j?jade:'#f8c276')
  }
  end()
 }
 const x=311*S(.25*(t-16)),y=-48*C(.43*t);
 seal(x,y,28+72*centre+3*lo,'#0a1921');
 seal(x,y,23+67*centre,'#f5c468');
 seal(x+9+47*centre,y-8,22+67*centre,'#0a1921');
 end()
}
const draw=[pressure,chamber,skipping,twilight];
window.passage=(ctx,F)=>{
 const j=seams.findIndex(T=>F.T>=T-16&&F.T<T+16);
 if(j<0)return;
 t=F.T-seams[j]+16;
 const alpha=ease(min(t,32-t)/4.5);
 if(alpha===0)return;
 lo=F.low;hi=F.high;mid=F.mid;hit=F.hit;
 // Composite the whole print once. Its negative spaces stay opaque as
 // the adjoining scene fades, including on interactive playback and seeks.
 if(!sheet){
  sheet=document.createElement('canvas');
  sheet.width=1280;sheet.height=720;
  c=sheet.getContext('2d',{alpha:false})
 }
 c.save();c.setTransform(.8,0,0,.8,640,360);
 draw[j]();c.restore();
 ctx.save();ctx.globalAlpha=alpha;
 ctx.drawImage(sheet,0,0,1600,900);ctx.restore()
};
})();
