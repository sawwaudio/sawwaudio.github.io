/* Plates XIII–XV. The negative is rebuilt at each cut; particles and exposure
   are evaluated directly at score time, including after an arbitrary seek. */
(()=>{
'use strict';
const {sin:S,cos:C,sqrt,PI,abs,pow,floor,max,min,exp}=Math;
const clamp=x=>max(0,min(x,1)), ease=x=>(x=clamp(x),x*x*(3-2*x)), fract=x=>x-floor(x);
const tau=PI*2, hash=n=>fract(S(n*104.612+34.15)*6341.1417);
const ink='#05060a',iv='#f6f6e4', blue='#054afc',mint='#cdffe7',gold='#fbda79';
const foil=['#182832','#849aa4','#e8fffb','#52666a','#172127','#060d16','#777978','#fcf8e5','#556875','#112129'];
const opal=['#064065','#65ffff','#d1fff6','#ffbafb','#7063cc','#44bfde','#e6ffcd','#fcb06f'];
const brass=['#281b13','#c78138','#fff7be','#c2a364','#45321c','#231510','#ffdca1','#fffdcf','#684930'];
const print=['#0c2a24','#254790','#1be396','#c5f366','#ffffcb','#edef82'];
let c,F,n,t,x,p,v,z,lo,mi,hi,at,seed;
function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}
function move(a,b,r=0,s=1,h=s){c.save();c.translate(a,b);if(r)c.rotate(r);if(s!==1||h!==1)c.scale(s,h)}
function back(){c.restore()}
function grad(a,b,d,e,cs){let g=c.createLinearGradient(a,b,d,e);cs.forEach((k,j)=>g.addColorStop(j/(cs.length-1),k));return g}
function rect(a,b,w,h,k){c.fillStyle=k;c.fillRect(a,b,w,h)}
function base(...cs){rect(0,0,1600,900,cs.length===1?cs[0]:grad(44,-70,1307,981,cs))}
function path(){c.beginPath()}
function M(a,b){c.moveTo(a,b)}
function L(a,b){c.lineTo(a,b)}
function B(...d){c.bezierCurveTo(...d)}
function fill(k){c.fillStyle=k;c.fill()}
function pen(k,w=1){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function spot(a,b,w,h,k,r=0){path();c.ellipse(a,b,max(.01,w),max(.01,h),r,0,tau);fill(k)}
function wire(a,b,d,e,k,w=1){path();M(a,b);L(d,e);pen(k,w)}
function spray(count,col,r=2){path();for(let i=0;i<count;i++){let a=rand()*1600,b=rand()*900,h=.5+rand()**5*r;c.rect(a,b,h,h*.8)}fill(col)}
function surface(w,h){let a=document.createElement('canvas');a.width=w;a.height=h;return a}
let master,key,grain,flare={};
function glow(a,b,w,h,k,q=1){
 if(!flare[k]){
  let tile=surface(128,128),g=tile.getContext('2d'),m=g.createRadialGradient(64,64,0,64,64,64);
  for(const [d,y] of [[0,'ee'],[.06,'a3'],[.18,'5c'],[.48,'1c'],[1,'00']])m.addColorStop(d,k+y);
  g.fillStyle=m;g.fillRect(0,0,128,128);flare[k]=tile;
 }
 let alpha=c.globalAlpha;c.globalAlpha=alpha*clamp(q);c.drawImage(flare[k],a-w,b-h,w*2,h*2);c.globalAlpha=alpha
}
function silvergrain(){
 if(!grain){
  grain=surface(257,191);let g=grain.getContext('2d'),a=g.createImageData(257,191),s=3178;
  for(let i=0;i<a.data.length;i+=4){s=(Math.imul(s,1664525)+1013904223)>>>0;
   a.data[i]=a.data[i+1]=a.data[i+2]=s>>>24;
   a.data[i+3]=s>>>27}
  g.putImageData(a,0,0)
 }
 c.fillStyle=c.createPattern(grain,'repeat');c.globalAlpha=.64;c.fillRect(0,0,1600,900);c.globalAlpha=1
}
/* XIII. Branching stress fields and split chromatic edges. */
function breakline(a,b,ang,len,w,k,level){
 let m=level===2?43:level?21:9,old=ang,vein=new Path2D();vein.moveTo(a,b);
 for(let j=0;j<m;j++){
  old=.82*old+.18*ang+(rand()-.5)*.57;
  let step=len/m*(.54+rand()),d=old+.42*(rand()-.5);
  a+=step*C(d);b+=step*S(d);
  if(level&&rand()<.21)breakline(a,b,old+(rand()>.5?1:-1)*(.32+rand()),len*(.04+.19*rand()),w*.37,k,level-1);
  vein.lineTo(a,b)
 }
 if(level>0){
  c.save();c.translate(-w*.65,w*.3);c.strokeStyle='#020718ae';c.lineWidth=w*2;c.stroke(vein);
  c.translate(1.55*w,-w*.75);c.strokeStyle='#7bdcd9a1';c.lineWidth=w;c.stroke(vein);back()
 }
 c.strokeStyle=k;c.lineWidth=max(.61,w);c.stroke(vein)
}
function seams(a,b,count,col,w=3){
 for(let j=0;j<count;j++)breakline(a,b,(j+.42*rand())*tau/count,750+rand()*670,w*(.2+rand()),col,2)
}
function facet(a,b,r,angle,palette){
 move(a,b,angle,r);
 const outline=[[-.31,-.85],[.05,-1.1],[.23,-.78],[.34,.14],[.07,1.27],[-.22,.45]];
 for(let j=0;j<outline.length;j++){
  let A=outline[j],D=outline[(j+1)%outline.length];
  path();M(-.12,.23);L(...A);L(...D);c.closePath();
  fill(grad(...A,...D,[palette[(j+1)%palette.length],palette[(j+4)%palette.length],palette[j]]));
  pen('#fbf7d7a0',.005);
 }
 back()
}
function vein(a,b,w,h,ang,pal,phase){
 move(a,b,ang);
 function edge(y,side){
  return w*(.6*S(y/h*5+phase)+.32*S(y*.016)+.11*C(y*.046+phase)+.05*S(y*.127)+.034*C(y*.31)+side*(.11+.09*C(y*.01)))
 }
 path();for(let j=0;j<=220;j++){let y=h*(j/220-.5);L(edge(y,1),y)}
 for(let j=220;j>=0;j--){let y=h*(j/220-.5);L(edge(y,-1),y)}
 c.closePath();fill(grad(0,-h*.32,w*.9,h*.38,pal));pen('#cfedffaa',1.2);
 back()
}
function icePlate(){
 switch(n){
 case 0:
  base('#031216','#124549','#060d24');spray(3100,'#6dd9eb3b');
  for(let j=0;j<7;j++)breakline(675+j*19,940,-1.22,1236,1.1,opal[j],2);
  break;
 case 1:
  base('#ccebec','#678c9d','#001332');seams(1372,302,8,iv,1.7);
  for(let i=0;i<410;i++){
   let y=rand()*980,a=960-.72*y+265*(rand()+rand()-1)+88*S(y*.009),r=1+rand()**6*53;
   spot(a,y,r,r*.78,'#123a5378',-.44);spot(a-r*.2,y-r*.16,r*.86,r*.59,'#c5edf2b4',-.44);
   spot(a+r*.31,y-r*.47,r*.51,r*.06,'#fbffffec',-.58)
  }break;
 case 2:
  base('#00101b','#0a294a','#66358c');
  for(let i=0;i<44;i++){let a=rand()*1660,b=rand()*970;facet(a,b,36+rand()**3*476,-.55+rand()*.76,opal)}
  seams(409,586,7,ink,2);break;
 case 3:
  base('#08080b','#29130b','#0b101e');
  for(let i=0;i<14;i++)vein(120+i*98,451,65+rand()*250,1590,.84,brass,i*.5);
  spray(750,'#ffe09855');break;
 case 4:
  base('#baeefa','#fffddd','#95ded9');
  for(let i=0;i<38;i++){
   let d=rand()*1730;
   breakline(d,-25,1.7+rand()*.24,1060,rand()**2*9,rand()>.5?'#1e445b':'#6cefc8',1)
  }
  breakline(-20,281,.2,1960,9,ink,2);break;
 case 5:
  base('#0a0e1d','#293e4b','#081e23');
  for(let j=0;j<118;j++){
   let a=1640*rand(),b=905*rand(),r=4+rand()**3*211;
   facet(a,b,r,rand()*tau,j%11===0?brass:foil)
  }break;
 case 6:
  base('#030918','#0e2890','#297089');
  for(let j=0;j<75;j++){
   let a=j*29-260;path();
   for(let k=0;k<=100;k++){let y=k*10;L(a+171*S(y*.006+a*.001)+101*C(y*.011-a*.003),y)}
   pen(j%6===0?'#fff9ba':'#6ff3ffac',j%6===0?3:1.1)
  }seams(808,413,9,iv,3);break;
 case 7:
  base('#d2e8de','#5892ac','#193146');
  for(let i=0;i<80;i++){
   let a=rand()*1790-100,b=rand()*1090-85;
   breakline(a,b,rand()*tau,160+rand()*360,.58,iv,1)
  }
  vein(918,358,375,2010,-.74,foil,1);break;
 case 8:
  base('#14151b','#12233b','#01070c');
  for(let j=0;j<10;j++){move(834,383,j*tau/10);facet(0,-429,286+rand()*214,rand()*.36,opal);back()}
  seams(835,383,13,gold,2.3);break;
 case 9:
  base('#06140f','#024342','#040c12');seams(897,553,18,grad(247,321,1352,678,brass),5.4);
  spray(1750,'#faf5b449',5);break;
 default:
  base('#dadbcc','#a2b3bc','#4f6175');
  for(let j=0;j<5;j++)vein(860,440,395+j*18,2240,.85,foil,j*.11);
  breakline(-10,730,-.37,1860,2,iv,2)
 }
}
function iceMotion(){
 let q=fract(F.beat*.25),pulse=(1-q)**7;
 if(n===5||n===2||n===8){
  for(let i=0;i<7;i++){
   let w=fract(hash(i)+v*(.4+hash(i*7))),r=10+165*w*w;
   facet(808+(hash(3*i)-.5)*1920*w,451+(hash(i*8)-.5)*1490*w,r*(1+at*.14),x*.096+.9*i,n===5?foil:opal)
  }
 }else{
  let a=825+492*S(v*5.1+n),b=440+279*C(v*3.3+n);
  move(a,b,.47*S(v*3)+n*1.07);
  let leg=480+550*lo,q=grad(-leg*.5,0,leg*.5,0,n===3?brass:opal);
  path();for(let j=0;j<66;j++){let u=j/65-.5;L(u*leg,15*S(17*u+x*.24)+4*C(58*u)+7*(hash(j)-.5))}
  pen(n===4?ink:q,1.3+at*4);glow(32,4,278,24,mint,.33+.6*pulse);back()
 }
 for(let i=0;i<14;i++){let u=fract(i*.87+x*.091),r=1+hash(13*i)*3+hi;spot(1650*hash(i+14),938*(1-u),r,r*.61,'#ffffff8a')}
}
/* XIV. Surface tension / elastic return. */
function drop(a,b,r,u,h=1){
 move(a,b,u,r,r*h);
 path();M(.02,-1.1);B(.29,-.92,.92,-.59,.93,.13);B(.94,.82,.45,1.04,-.25,.98);
 B(-1.47,.84,-1.06,-.39,-.5,-.72);B(-.28,-.89,-.17,-.89,.02,-1.1);
 fill(grad(-.61,-1,.3,.99,foil));pen('#eaffef',.011);
 path();M(-.79,.24);B(-.78,-.59,-.03,-.68,.48,-.44);B(-.23,-.38,-.3,-.13,-.79,.24);fill('#fbffffdb');
 path();M(-.73,.61);B(-.57,.76,.42,.74,.67,.03);B(.71,.64,-.23,1.1,-.73,.61);fill('#11171b');
 spot(.6,.31,.109,.034,'#adeafe',-1.04);
 back()
}
function rivulet(a,b,ang,d,w,k){
 let x=a+S(ang)*d,y=b-C(ang)*d,r=rand()-.5;
 path();M(a,b);B(a+S(ang)*d*.58,b-C(ang)*d*.2,x+r*d*.55,y+d*.3,x,y);
 pen(ink,w+2);pen(grad(a,b,x,y,foil),w);
 if(k>0)for(let i of [-1,1])rivulet(x,y,ang+i*(.25+rand()*.63),d*(.6+.36*rand()),w*(.42+.36*rand()),k-1);
 else drop(x,y,rand()*15+2,ang,1.32)
}
function springsPlate(){
 switch(n){
 case 0:
  base('#050708','#11212c','#0d1014');spray(770,'#d6f6ff53');
  for(let i=0;i<68;i++){let y=rand()*1070;drop(912+102*S(y*.008)+rand()*760-380,y,3+rand()**4*32,.2,1.5)}break;
 case 1:
  base('#001133','#037afb','#032185');
  for(let j=0;j<195;j++){
   let a=rand()*1120+175;
   path();M(a,1100);B(1600-a*.8,697,a+111,622,1484-a*.76,-220);
   pen(j%7===1?mint:'#dcf5ff66',1+rand()**3*4)
  }break;
 case 2:
  base('#031018','#1c3236','#050607');
  for(let i=0;i<9;i++){
   let k=rand()*910+350;move(k,450,-.35);
   rect(-17,-890,34,1780,grad(-17,0,17,0,foil));back()
  }break;
 case 3:
  base('#feffe9','#e7e4d6','#acbcbe');
  for(let j=0;j<5;j++)rivulet(1000,1050,(j-2)*.31,468,22+rand()*31,4);break;
 case 4:
  base('#380d33','#09122a','#001355');
  for(let i=0;i<10;i++){
   let y=i*89;
   path();M(-140,y);B(361,y+535,1276,y-446,1740,y+32);
   pen(grad(0,0,1660,200,foil),61+rand()*48);pen('#d9edf761',2.1)
  }break;
 case 5:
  base('#ddddce','#8897a2','#3e4453');
  for(let j=0;j<30;j++){let y=544+j*j*.47;wire(0,y,1600,y+23,iv,j*.08)}
  break;
 case 6:
  base('#01100e','#061935','#161e27');rivulet(-151,276,1.91,604,76,5);
  for(let i=0;i<61;i++)drop(990+672*rand(),979*rand(),rand()**3*39+3,-.29,1.17);
  break;
 case 7:
  base('#241711','#060a10','#412814');
  for(let j=0;j<36;j++){
   let a=j*60-490;
   for(let k=0;k<3;k++)wire(a+7*k,920,a*.5+770+4*k,-50,k===1?gold:'#796e58',2.6)
  }
  for(let j=0;j<22;j++){let a=j*82;spot(a,186+a*.047,30,36,grad(a-25,178,a+23,205,brass));wire(a,186+a*.047,a-143,950,iv,1.4)}
  break;
 case 8:
  base('#002173',blue,'#000826');
  for(let j=0;j<74;j++){let a=rand()*1600;wire(a,-10,a-64,920,'#f7f4e595',rand()*1.32+.7)}
  break;
 case 9:
  base('#030604','#16262e','#06080c');
  for(let j=0;j<13;j++){let a=j*128;rect(a,152,83,1010,grad(a,0,a+83,0,foil));
   wire(a,165,a+75,920,'#020910',7)}
  break;
 default:
  base('#100d0d','#081213','#030507');spray(570,'#cdeeff43');
  for(let j=0;j<41;j++)drop(rand()*1700,rand()*920,1+rand()**7*19,-.2);
 }
}
function hammer(a,b,r,u,pal){
 move(a,b,u,r);
 rect(-6,-406,12,465,grad(-6,0,6,0,brass));
 spot(0,22,27,27,grad(-27,0,22,1,foil));spot(0,22,9,9,ink);
 path();M(-42,-396);B(-87,-504,33,-548,67,-480);B(106,-396,-15,-333,-42,-396);
 fill(grad(-56,-479,56,-386,pal));pen(ink,2);
 path();M(-34,-413);B(-35,-468,13,-487,54,-467);B(60,-432,10,-392,-34,-413);
 fill('#17222b');pen('#faebce',2);
 back()
}
function heads(){
 let q=fract(F.beat),hit=max(at,(1-q)**8*.52),bend=.15*S(t*.8);
 switch(n){
 case 0:
  drop(701+124*S(v*4),751-561*v,130+137*p+.11*mi,t*.16,1.1+lo*.23);
  for(let j=0;j<11;j++)drop(642+223*S(j*2.1+x*.43),900*fract(j*.623-v*2),4+hash(j)*22,.2,1.3);break;
 case 1:
  for(let i=0;i<17;i++){
   let s=fract(x*.19+i*.618);drop(900+379*S(i*7.81+s*6),1017-1120*s,8+s*s*25,.16*C(8*s+i),1.38+mi*.48)
  }break;
 case 2:{
  move(826,432,-.53+.19*v,1+p*.72);
  let d=85+26*(1-lo)+35*hit;
  for(let side=0;side<2;side++)for(let j=-11;j<=11;j++){
   let y=(j+fract(x*.36))*d+(side?d*.5:0),r=274+26*S(j*.65+x*.35);
   if(abs(y)>965)continue;
   path();M(side?r:-r,y);B(side?r:-r,y+76,side?-r:r,y+d*.5+74,side?-r:r,y+d*.5);
   pen(ink,58);pen(grad(-r,y,r,y+67,side?foil:brass),53);pen('#d7edff76',2.2)
  }
  back();break}
 case 3:
  for(let i=0;i<9;i++)drop(854+440*S(i+x*.23),1067-1260*fract(i*.34+x*.081),11+hash(i)*58,-.3,1+hi*.3);break;
 case 4:
  for(let i=0;i<5;i++){
   let r=fract(i*.2+v*.82),a=-248+r*2140;
   drop(a,436+178*S(r*7.2),45+108*hash(i+6),1.1+C(r*7.2)*.37,.7+1.8*mi)
  }break;
 case 5:{
  let u=fract(F.beat/4),D=clamp((u-.38)/.62);
  if(u<.38)drop(795,39+493*(u/.38)**2,68,0,1.19+u*.64);
  else{
   for(let i=0;i<4;i++){path();c.ellipse(800,545,15+760*D+i*14,8+169*D+i*9,0,0,tau);pen(i%2?iv:'#212730',2+7*(1-D))}
   for(let j=0;j<19;j++){
    let ang=tau*j/19,d=72+496*D*(.41+hash(j)*.56),up=sinus(D)*(.4+.8*hash(j+53));
    drop(800+d*S(ang),532+d*.21*C(ang)-336*up,4+max(1,1-D)*hash(j+3)*17,S(ang)*D,.55+1.87*up)
   }
  }break}
 case 6:
  for(let j=0;j<8;j++){let u=fract(x*.12+j*.29),a=297+u*1038;
   path();M(a,-40);B(a+209,212,a-329,723,a+65,913);
   pen(grad(a,0,a+64,730,foil),(6+j*2)*(1-u));drop(a-18,458+203*S(j+x*.38),10+j*5,u,.91)}
  break;
 case 7:case 8:case 9:{
  let count=n===7?4:n===8?11:7,span=1690/count;
  move(795,576,n===8?.29:n===9?-.48:-.07,1+.17*v);
  for(let j=0;j<count;j++){
   let a=span*(j-count*.5)+26,s=fract((F.beat+j*3)/(count*.5));
   let attack=(1-s)**20*(.52+.48*lo)+hit*(hash(j+9)>.66?.74:.08);
   const y=-263+37*S(j);
   path();M(a-88,-914);B(a-45,y,a+attack*128,y+15,a+24,947);
   pen(mint,1.6+mi*2);
   hammer(a,373-attack*95,(n===8?.99:1.37)+.23*hash(j),-.16+.49*attack+bend,n===7?brass:n===9?foil:[iv,'#ede9de','#2e2b2c']);
   if(attack>.32)glow(a-58,y,168,38,n===8?mint:gold,attack)
  }
  back();break}
 default:
  drop(800+93*S(.48*x),455,27+240*(1-v)**2,1-v,.7+mi*.41);
  for(let i=0;i<6;i++){let u=fract(.22*x+i/6);wire(0,410+u*95,1600,419+u*95,'#d3fff962',.88)}
 }
}
const sinus=f=>S(clamp(f)*PI);
/* XV. Alternating five and seven shutters, then a fixed contact print. */
function leaf(a,b,r,k,ang){
 move(a,b,ang,r);
 function outline(){
  path();M(0,8);B(-306,-136,-241,-391,5,-659);
  B(38,-543,418,-272,0,8);c.closePath()
 }
 outline();fill(k);pen('#eeffd4c6',2);
 c.clip();path();M(0,31);B(55,-316,-66,-356,5,-668);pen('#cefbd3d0',4);
 for(let j=1;j<23;j++){
  let y=-27*j,d=16*S(j*.26),s=j%2?1:-1;
  path();M(d,y);B(d+89*s,y-20,163*s,y-98,224*s,y-218);pen('#e1ffadca',2);
  path();for(let i=0;i<15;i++){
   let u=i/15,x=d+162*s*u,Y=y-u*(41+82*u);
   M(x,Y);L(x+s*(5+15*rand()),Y-27-rand()*14)
  }pen('#cbf59d67',1.1)
 }
 back()
}
function trail(k,r){
 for(let [w,a] of [[22,.033],[9,.068],[4,.18],[1.4,.85]]){c.globalAlpha=a;pen(k,r*w)}
 c.globalAlpha=1
}
function longtake(){
 base('#000510','#0b1217','#050605');spray(1204,'#fff5c87c',2);
 switch(n){
 case 0:
  for(let i=0;i<18;i++){let a=871+72*rand();wire(a,450,a+rand()*183,450+rand()*25,'#fffbe470')};break;
 case 1:case 5:
  for(let i=0;i<23;i++){
   let a=rand()*113-64,b=rand()*60;
   path();M(-45,810+a);B(693,a,922,1084+b,1670,-116+b+a);
   trail(i%3===0?gold:mint,rand()*.63+.13)
  }
  if(n===5)leaf(1576,1231,2.46,'#0c331ebd',-1.08);
  break;
 case 2:
  base('#0033ad','#008da2','#003278');
  leaf(1171,1088,2.4,'#021650cb',-.61);leaf(1479,1223,1.4,'#7cffee73',.05);
  spray(2325,'#c3fff67a');break;
 case 3:
  for(let i=0;i<67;i++){let a=1600*rand();wire(a,0,a+34,921,'#e4e7b32a',1.3)}
  for(let j=0;j<11;j++)rect(143+122*j,435,1,35,iv);break;
 case 4:
  base('#0e0720','#3f1a61','#120212');
  for(let i=0;i<46;i++){
   let b=260*rand();path();M(0,b+200);B(372+rand()*75,1240,851,-710+b,1700,657+b/4);
   trail(i%3?mint:'#d484ff',.42)
  }break;
 case 6:
  base('#d7eb97','#effec0','#edfeef');
  leaf(806,905,1.48,'#1a392c',.094);
  for(let i=0;i<450;i++)spot(rand()*1600,rand()*900,1+rand()*8,1.7,'#15221675',.45);break;
 case 7:
  for(let i=0;i<135;i++){
   let a=460+305*rand()+317*rand(),d=1012*rand();wire(a,d,a+25,d-335*rand(),i%4?'#a999ff63':'#59ffdf7c',rand()*4)
  }break;
 case 8:
  base('#0d010d','#0f3541','#11250b');
  for(let i=0;i<51;i++){
   let a=1600*rand(),b=900*rand();
   glow(a,b,53,47,i%2?mint:gold,.39);spot(a,b,2+rand()*5,2,iv)
  }
  for(let i=0;i<9;i++)leaf(2100*rand()-297,1015+170*rand(),1.1+rand()*.82,rand()>.6?'#1e587095':'#040d09ac',rand()*1.5-.8);
  break;
 case 9:
  for(let i=0;i<275;i++){
   let a=rand()*tau,d=217+788*rand(),e=d+3+191*rand()**4;
   wire(839+C(a)*d,436+S(a)*d,839+C(a)*e,436+S(a)*e,'#caffb266',rand()*2)
  }break;
 default:
  base('#f4fd96','#e7ffcd','#8be17c');spray(2800,'#efffec',3.2);
  for(let layer=0;layer<3;layer++)for(let j=0;j<18;j++){
   let a=rand()*tau,d=550+layer*199+rand()*196;
   let A=800+1.46*C(a)*d,B=437+S(a)*d;
   leaf(A,B,.68+rand()*.37,['#5b819f65','#22597df1','#121b45'][layer],a-1.51+.52*(rand()-.5))
  }
  leaf(621,1093,1.27,'#0b172e',.42);
  spray(2523,'#ffffff46',1)
 }
}
function writing(){
 const beat=(t-1)/.79;
 if(n===10){
  if(t<205){
   c.globalAlpha=clamp((205-t)/6);
   let w=200*ease((205-t)/9);
   rect(0,0,1600,900,'#091112');
   for(let j=0;j<12;j++){
    let q=fract(j*.37+v*.7);
    glow(876+w*C(j)*q,450+w*S(j)*q,82,51,mint,1-v)
   }
   c.globalAlpha=1
  }
  return
 }
 if(n===6){
  let a=594+v*390;
  rect(a,0,3,900,iv);
  glow(a,355,86,600,mint,.6);return
 }
 for(let k=0;k<2;k++){
  let len=k?7:5,phase=beat/len,hue=k?gold:n===4?'#b392ff':'#7dfff2';
  let wave=fract(phase),fire=(1-wave)**5,power=.13+fire*.5+(k?hi:mi)*.23+.27*at;
  for(let i=0;i<len;i++){
   let amp=power*(i===floor(fract(phase)*len)?1:.44);
   let a,b,d=phase*.65+i*1.8;
   if(n===0){
    a=820+v*347*C(d);b=450+v*323*S(d);path();M(763,444);L(a,b)
   }else if(n===3||n===7){
    a=193+i*1217/(len-1)+(k?36:-36);b=452+(k?1:-1)*(29+300*amp);
    if(n===7)a=812+(a-800)*.51;
    path();M(a-14,450+(n===7?(k?-418:418):0));L(a,b)
   }else if(n===9){
    a=839+(1-v)*710*C(d);b=436+(1-v)*433*S(d);path();M(839,436);L(a,b)
   }else{
    path();for(let j=0;j<=26;j++){
     let g=phase*.29+j*.006+i*.015+k*.18;
     a=800+744*S(g*2.07+k);b=450+(187+151*S(g*1.31))*C(4.5*g+k*2)+i*7;
     if(j)L(a,b);else M(a,b)
    }
   }
   if(n!==2&&n!==8){pen(hue+'3f',3+amp*4);pen(hue,.72+amp)}
   glow(a,b,28+115*amp,13+42*amp,hue,amp+.16);spot(a,b,1+4*amp,1+amp,iv)
  }
 }
}
const cuts={22:[0,18.6,32.4,50.3,70.5,90.5,105.3,122.1,147.2,175.9,202.2],
 13:[0,11.7,30.9,45.3,65.7,83.7,104.1,126.9,141.3,165.3,181.5],
 7:[0,12.9,28.7,40.6,57.9,72.4,87.2,103.7,123.5,163,190.7]};
window.emulsion=(ctx,f)=>{
 F=f;t=f.t;lo=f.low;mi=f.mid;hi=f.high;at=f.hit;
 let q=cuts[f.id];n=0;while(n<q.length-1&&q[n+1]<=t)n++;
 x=t-q[n];p=x/((q[n+1]||f.d)-q[n]);v=ease(p);
 let id=f.id*100+n;
 if(key!==id){
  if(!master)master=surface(1600,900);
  c=master.getContext('2d',{alpha:false});seed=id*16543;c.save();
  (f.id===22?icePlate:f.id===13?springsPlate:longtake)();
  silvergrain();back();key=id
 }
 c=ctx;
 let final=f.id===7&&n===10,drift=n%2?v:1-v;
 z=final?1+1.93*(1-ease(p*1.4))**2:1.07+.39*drift+.051*lo+.021*at+((n===4||n===7)?.7*ease((p-.49)*32):0);
 let dx=(z-1)*196*S(n+v*5),dy=(z-1)*147*C(n*31+v*4);
 c.drawImage(master,800-800*z+dx,450-450*z+dy,1600*z,900*z);
 c.save();
 (f.id===22?iceMotion:f.id===13?heads:writing)();
 c.restore()
};
})();
