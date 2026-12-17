/* Kashiwa — field engraving over the four listening passages.
   The field credit identifies an insect chorus, not a particular species. */
(()=>{
'use strict';
const windows=window.chorusWindows={7:[[6,24],[50,68],[106,126],[162,180]]};
const {sin:S,cos:C,PI,atan2,hypot,abs,min,max,floor}=Math,TAU=PI*2;
const ease=x=>(x=max(0,min(1,x)),x*x*(3-2*x));
const noise=i=>{let k=1264.732*S(1.1278*i+86.013);return k-floor(k)};
const ink='#061312',cream='#fffce2',amber='#ffe29e';
const dyes=[
 ['#102f30','#1c7563','#50d6af','#c3ffd5'],
 ['#26142e','#883020','#df7b36','#ffedac'],
 ['#1d153a','#4e48a1','#64d3d1','#d6f1fa'],
 ['#0a201e','#285941','#9ccc48','#faffb4']
];
let c,f,t,pal,osc,rasp,chirp;
function save(x=0,y=0,r=0,w=1,h=w){
 c.save();c.translate(x,y);if(r)c.rotate(r);if(w!==1||h!==1)c.scale(w,h)
}
function pop(){c.restore()}
function begin(){c.beginPath()}
function m(x,y){c.moveTo(x,y)}
function l(x,y){c.lineTo(x,y)}
function arc(...v){c.bezierCurveTo(...v)}
function dye(k){c.fillStyle=k;c.fill()}
function edge(k,w=1){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function coat(k,r=pal[3],w=1){dye(k);edge(r,w)}
function tint(x,y,X,Y,cs){
 let g=c.createLinearGradient(x,y,X,Y);
 cs.forEach((v,i)=>g.addColorStop(i/(cs.length-1),v));return g
}
function oval(x,y,a,b,k,r=0){
 begin();c.ellipse(x,y,a,b,r,0,TAU);dye(k)
}
function blade(x,y,a,s,k,hatch){
 save(x,y,a,s);
 begin();m(0,0);arc(59,-300,-34,-538,113,-831);arc(32,-606,112,-263,27,0);dye(k);
 if(hatch){
  begin();m(14,0);arc(74,-293,-9,-513,113,-831);edge(pal[2]+'92',1.6);
  begin();m(4,-17);arc(58,-294,-13,-576,104,-809);edge(pal[3]+'80',.8)
 }
 pop()
}
function meadow(layer,n,v){
 let phase=t*.41+v*1.8;
 c.save();c.globalAlpha*=layer?.91:.69;
 for(let j=0;j<n;j++){
  let h=noise(j*8+layer*9),x=-175+2020*noise(j+layer*71)+92*(v-.5)*layer;
  if(layer&&x>271&&x<1307)continue;
  let s=layer?.48+h*.43:.35+.78*h;
  blade(x,1059,.68*(noise(31*j)-.47)+.066*S(phase+3*h+j),s,layer?ink:(j%3?pal[0]:pal[1]),j%3!==1)
 }
 pop()
}
// Ground contacts are solved on the same curved blade as the feet.
const ground=x=>102+.000119*x*x;
function perch(){
 begin();m(-1550,ground(-1550));c.quadraticCurveTo(0,102-.000119*1550*1550,1550,ground(1550));
 arc(555,173,-538,11,-1550,ground(-1550)+48);c.closePath();
 coat(tint(0,102,0,147,[pal[2],pal[1],pal[0],ink]),pal[3],1.4);
 for(let j=1;j<5;j++){
  let a=6*j;begin();m(-900,ground(-900)+a);c.quadraticCurveTo(0,102-.000119*900*900+a,900,ground(900)+a);
  edge(j===1?pal[3]:pal[1],.61)
 }
 begin();for(let i=-97;i<=97;i++){
  let x=i*6.8; m(x,ground(x)); l(x-1.3,ground(x)-noise(i)*3.5)
 }edge(pal[3],.55)
}
function limb(x,y,X,Y,r,back,thigh=false,spur=false){
 let len=hypot(X-x,Y-y);save(x,y,atan2(Y-y,X-x));
 let rim=back?pal[2]:pal[3];
 begin();m(-1,0);arc(len*.08,-r*1.4,len*.51,-r,len,-r*.23);
 l(len,r*.25);arc(len*.59,r*.63,len*.07,r*1.54,-1,0);
 coat(back?pal[0]:tint(0,-r,0,r,[pal[2],pal[0],ink,pal[1]]),rim,back?.65:1.05);
 if(thigh){
  begin();m(9,0);l(len-7,-r*.13);
  for(let j=1;j<21;j++){
   let u=j/24,h=r*(.9-.5*u)*min(1,u*13);
   m(len*u,-h);l(len*u+7,-1);l(len*u,h*.68)
  }
  edge(rim+'bc',.68)
 }
 if(spur){
  begin();for(let j=1;j<17;j++){
   let u=j/18;
   m(u*len,-r*(.76-.45*u));l(u*len+7,-r-3.5-2*noise(j))
  }edge(rim,.94)
 }
 oval(len,0,r*.29+1,r*.3+1,ink);edge(rim,.93);pop()
}
function legs(rear){
 let s=rear?1:-1;
 let motion=1.6*S(osc*1.61);
 for(let j=0;j<3;j++){
  let hind=j===2;
  const x=[-103,-61,-16][j],y=[21,28,24][j];
  let X=[-152,-40,115][j]+[15,29,11][j]*s+(hind?motion:0);
  let Y=[39,10,-127][j]+(hind?22*s:9*s)+(hind?3*chirp:motion);
  let foot=[-190,-94,209][j]+s*[21,28,31][j],fy=ground(foot)-3;
  limb(x,y,X,Y,hind?19:8,rear,hind);
  limb(X,Y,foot,fy,hind?5.5:4,rear,false,hind);
  let d=hind?-1:j===0?-1:1;
  begin();m(foot,fy);l(foot+d*9,ground(foot+d*9)-1);l(foot+d*20,ground(foot+d*20)-1);l(foot+d*23,ground(foot+d*23)+3);
  edge(ink,3.8);edge(pal[3],1)
 }
}
function feeler(i){
 let yy=S(osc*.83+i*3),sweep=22*C(osc*.66+i);
 begin();m(-184,-28);
 arc(-211,-56,-232,-117+i*34,-308,-144+yy*20+i*60);
 arc(-386,-173+i*71,-487,-169+yy*48+i*130,-623+sweep,-74+yy*104+i*120);
 edge(ink,2.64);edge(pal[3],1.28);
 c.setLineDash([.7,6]);edge(cream,2.03);c.setLineDash([]);
 oval(-185,-29,4,5,amber)
}
function carapace(){
 // Abdominal plates and paired short cerci.
 save(-42,11,.026*S(osc*1.75)+.035*rasp);
 begin();m(-44,-21);arc(20,-56,183,-41,225,6);
 arc(184,40,39,42,-11,24);arc(-42,15,-51,-7,-44,-21);
 coat(tint(0,-48,0,36,[ink,pal[1],ink,pal[0]]));
 c.save();c.clip();begin();
 for(let j=0;j<15;j++){let X=-36+j*18;m(X,-32);arc(X+7,-16,X+10,17,X+1,38)}
 edge(pal[2],1.21);pop();
 for(let j=0;j<10;j++)oval(14+19*j,22-j*.48,2.6,1.1,pal[3],-.13);
 for(let side of [-1,1]){
  begin();m(218,7);arc(241,5+side*4,269,side*9,285,side*17);edge(pal[2],1.4)
 }
 pop()
}
function head(){
 save(-160,-4,.076*S(osc*.64));
 begin();m(29,25);arc(19,53,-24,49,-32,18);arc(-43,4,-40,-36,-10,-40);
 arc(25,-48,47,4,29,25);
 coat(tint(-25,-48,9,40,[pal[2],pal[0],ink,pal[1]]));
 begin();m(-28,18);l(-24,40);l(-8,51);l(-1,26);l(-19,9);
 coat(pal[0],pal[2],.72);
 begin();for(let j=0;j<9;j++){m(j*2-22,21+j*.69);l(-22+j*1.7,34+j*1.01)}edge(amber,.62);
 for(let j=0;j<2;j++){
  const a=-39-7*j+3*S(.83*osc+j);
  begin();m(-18,35);l(a,46);l(a-3,58);l(a-16,59+4*S(osc*2+j));edge(pal[2],1.73)
 }
 oval(-12,-12,16.9,21.3,ink,-.21);edge(amber,1.05);
 begin();for(let j=-5;j<=5;j++)for(let i=-4;i<=4;i++)if(i*i/18+j*j/31<1){
  let a=i*3.12-12+(j%2)*1.12,b=j*3.45-12;m(a-1,b);l(a+1,b-1)
 }edge(pal[2],.77);
 oval(-18,-21,4,2.4,cream,-.72);oval(-9,-26,1.7,1.18,ivory);
 pop()
}
const ivory='#fffff1';
function shield(){
 begin();m(-136,-34);arc(-128,-49,-75,-54,-55,-36);l(-49,9);
 arc(-72,28,-112,24,-123,12);l(-136,-34);
 coat(tint(-111,-46,-109,15,[pal[3],pal[1],pal[0],ink]));
 begin();for(let j=0;j<16;j++){
  let a=-130+j*4.4;m(a,-31-.16*j);l(a+13,10+5*S(j*.15))
 }edge(pal[3]+'86',.55);
 begin();m(-99,-33);arc(-90,-23,-111,-8,-86,9);edge(ink,1.4)
}
// Lift the paired tegmina at their thoracic hinges. The two plates rub in
// opposed phases. Longitudinal ribs meet oblique, branching cross veins.
function tegmen(far){
 save(-69,-26,-.037-(far?.16:0)-chirp*.34+(far?-1:1)*rasp*.049,far?.95:1,far?.83:1);
 begin();m(-5,-8);arc(56,-32,193,-22,310,49);
 arc(255,64,167,55,52,29);arc(21,23,1,14,-5,-8);
 coat(tint(77,-18,68,57,far?[pal[0],ink]:[pal[3],pal[1],pal[0],ink,pal[1]]),pal[3],1.07);
 c.save();c.clip();
 begin();for(let j=0;j<7;j++){
  m(1,j*2-8);arc(46,6*j-27,149,j*10-31,310,49)
 }
 edge(pal[3]+'d1',.85);
 begin();for(let j=0;j<33;j++){
  let a=10+j*8.3,b=-14+a*a*.00075;
  m(a,b-11);l(a+14,b+12);l(a+10,b+26);l(a+45,b+57);
  m(a+10,b+26);l(a-3,b+48)
 }edge(pal[2],.74);
 begin();m(27,5);arc(58,-15,95,-7,103,14);arc(86,34,55,28,27,5);coat(pal[0],amber,.84);
 begin();for(let j=0;j<17;j++){m(42+3*j,1+S(j*.33)*-4);l(51+3*j,24-abs(8-j)*1.94)}edge(pal[3],.65);
 pop();pop()
}
function caller(a,b,ang,r,dir,shift){
 save(a,b,ang,r*dir,r);
 osc=t+shift;
 let env=.5+.5*S(osc*4.5+1.4*S(osc*1.3));
 chirp=min(1,.065+env*env*(.41+.64*f.high)+f.hit*.32);
 rasp=S(t*24.1+shift)*chirp;
 perch();legs(true);feeler(1);carapace();
 tegmen(true);tegmen(false);head();shield();feeler(0);legs(false);
 pop()
}
window.chorus=(ctx,F)=>{
 if(F.id!==7)return;
 let i=windows[7].findIndex(([a,b])=>F.t>=a&&F.t<b);
 if(i<0)return;
 c=ctx;f=F;t=F.t;pal=dyes[i];
 const [a,b]=windows[7][i],s=t-a,u=s/(b-a),v=ease(u),w=S(.51*t),fade=ease(s/1.35)*ease((b-t)/1.86);
 c.save();c.lineJoin='round';c.lineCap='round';c.globalAlpha*=fade;
 meadow(0,i===2?6:18,v);
 if(i===0){
  caller(1054-201*v,583-79*v+17*w,-.22+.08*v,1.06+1.12*v,1,0)
 }else if(i===1){
  // Reverse angle. Rack from the antenna bases to the compound eye.
  let r=2.13+2.74*v;
  caller(1067-157*r-127*v,463+47*w,.12-.21*v,r,-1,3)
 }else if(i===2){
  // One continuous move from etched mirror cells to a full side elevation.
  let r=2.18+2.3*(1-v);
  caller(800-99*r+192*v,456+69*S(t*.45),.088-.28*v,r,1,6)
 }else{
  // Delayed answers on three receding stems.
  c.save();c.globalAlpha*=.75;
  caller(315-95*v,218+51*w,-.34,.59,-1,9);
  caller(1225+161*v,321-127*v,.17,.74,1,1.8);pop();
  caller(635+221*v,588-49*w,.14-.21*v,1.77-.29*v,-1,3.55)
 }
 meadow(1,12,v);c.restore()
};
})();
