/*
 * Submerged Steps — three panels of a moving print.
 * The red seed passes from a throat to a lens to the sun. Geometry and
 * small variations are sampled from time so cuts survive scrubbing.
 */
(()=>{
'use strict';
const {sin:S,cos:C,PI,abs,sqrt,pow,max,min,floor}=Math,T=PI*2;
const clamp=x=>max(0,min(1,x)), ease=x=>(x=clamp(x),x*x*(3-2*x));
const fract=x=>x-floor(x),hash=x=>fract(S(x*94.273+4.563)*47263.748);
const mix=(a,b,q)=>a+(b-a)*q, lerp=(a,b,q)=>mix(a,b,ease(q));
const INK='#030f21', INK2='#08182a', INDA='#172851',BLUE='#12457a',WAVE='#1099b3',MINT='#81f3ea',FOAM='#fbf1cc',ICE='#cbfff4',CORAL='#fd5334',RED='#e82226',FLARE='#ff942b',PLUM='#581644',MAUVE='#bf6db6';
let c,F,t,b,h,L,M,H,q,r,du,part;
function gradient(y1,y2,...a){let g=c.createLinearGradient(0,y1,0,y2);a.forEach((v,i)=>g.addColorStop(i/(a.length-1),v));return g}
function bg(...colors){c.fillStyle=colors.length==1?colors[0]:gradient(0,900,...colors);c.fillRect(-40,-40,1680,980)}
function path(){c.beginPath()}
function at(x,y,a=0,s=1,z=s){c.save();c.translate(x,y);if(a)c.rotate(a);if(s!==1||z!==1)c.scale(s,z)}
function end(){c.restore()}
function fill(k,a=1){let v=c.globalAlpha;c.globalAlpha=v*a;c.fillStyle=k;c.fill();c.globalAlpha=v}
function stroke(k,w=1,a=1){let v=c.globalAlpha;c.globalAlpha=v*a;c.strokeStyle=k;c.lineWidth=w;c.stroke();c.globalAlpha=v}
function line(x,y,u,v){c.moveTo(x,y);c.lineTo(u,v)}
function quad(k,a,b,d,e,f,g,h,j,op=1){path();line(a,b,d,e);c.lineTo(f,g);c.lineTo(h,j);c.closePath();fill(k,op)}
function oval(x,y,w,h,k,a=1,ang=0){path();c.ellipse(x,y,w,h,ang,0,T);fill(k,a)}
function ring(x,y,w,h,k,l,a=1,ang=0){path();c.ellipse(x,y,w,h,ang,0,T);stroke(k,l,a)}
function glow(x,y,r,k,a){const g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,k);g.addColorStop(.45,k+'66');g.addColorStop(1,k+'00');c.save();c.globalAlpha*=a;c.fillStyle=g;c.fillRect(x-r,y-r,2*r,2*r);end()}
function seed(x,y,R=27,color=CORAL,a=1){
 let z=R*(1+.07*h+.03*L);
 if(a>0)glow(x,y,z*3.1,color,.25*a);
 oval(x,y,z,z,gradient(y-z,y+z,color===RED?CORAL:color===FOAM?ICE:'#ffb240',color,color===FOAM?'#fba855':RED));
 if(z>7&&z<220)oval(x-z*.31,y-z*.49,.19*z,.055*z,FOAM,.84,-.52);
}
function dust(k,n=140,speed=10,dir=0){
 path();
 for(let j=0;j<n;j++){
  let z=hash(99+j),x=fract(hash(j+76)+t*speed*dir*(1+z)/1700)*1700-50+17*S(t*.3+j*4),y=fract(hash(815+j)-t*speed*z/1000)*1000-60;
  c.rect(x,y,(.7+z*z*2)*(1+H),.8+z*1.8)
 }
 fill(k,.48+.2*H)
}
function reeds(x0,y0,ht,n,k,wind){
 at(x0,y0,0,ht);
 path();
 for(let j=0;j<n;j++){
  let x=(hash(j+13)-.5)*276, dx=(hash(j+32)-.48)*370+wind*(.74+.2*S(j+t)),dy=-155-hash(j+5)*390,w=3+hash(j+78)*14;
  c.moveTo(x,y0>900?80:12);c.quadraticCurveTo(x+dx*.16,dy*.82,x+dx,dy);
  c.quadraticCurveTo(x+dx*.26+w,dy*.75,x+w,28);
 }
 fill(k);
 end()
}
// Denser strokes in the path of the light. The reflection fragments before it sets.
function landscape(morning=false){
 let sky=morning?['#298b9e','#ffd583','#fc5722']:['#020c24','#145799','#53ded2'];
 let y=495+42*S(t*.16), x=morning?lerp(1050,705,q):mix(380,1180,q), ry=y+(morning?lerp(167,-210,q):lerp(-236,173,q)),R=102+88*q+8*L;
 bg(...sky);
 if(!morning)dust(FOAM,160,1.5,.65);
 glow(x,ry,492,morning?FOAM:CORAL,.27);
 seed(x,ry,R,morning?FOAM:CORAL);
 for(let i=0;i<3;i++){
  path();c.moveTo(-20,900);
  for(let j=-10;j<335;j++){
   let a=j*5,z=a+t*(4+i*6)+i*721;
   c.lineTo(a,y-(53-21*i)*(1.22+.64*S(.006*z)+.41*C(.0145*z)+.13*S(.045*z)+.09*hash(j+41*i)));
  }
  c.lineTo(1660,900);fill([morning?PLUM:BLUE,morning?'#542641':INDA,INK][i],i===2?1:.62)
 }
 c.fillStyle=gradient(y,925,...(morning?['#ff883e','#803756','#102748']:['#1889a2','#072c58',INK]));c.fillRect(0,y,1600,930-y);
 for(let i=0;i<3;i++){
  path();for(let j=0;j<225;j++){
   let u=hash(j+500*i),a=t*(.65+u)+5*j,dy=435*u*u;
   let z=i===2?x+(hash(j+79)-.5)*(85+u*332):1600*hash(j*2+i);
   let X=z+S(a)*u*24,Y=y+dy+2*u*S(a*.82),W=(3+43*u)*(.94+.66*C(j*8+t*.8));
   c.rect(X-W,Y,W*2,1+u*u*4)
  }
  fill(i===2?(morning?FOAM:'#ff703e'):i?MINT:INK,i===2?.72:.32)
 }
 for(let j=0;j<12;j++){
  let u=fract(hash(j+84)+t*.26);
  ring(hash(j+89)*1600,y+65+hash(j+104)*346,2+u*163,1+u*24,FOAM,1.6, .54*(1-u))
 }
 if(!morning || q<.76){
  for(let j=0;j<7;j++){
   let X=100+160*j,Y=y+58+j*14;
   oval(X,Y,110,17,INK,.95,.02*S(j))
  }
 }
 reeds(22-183*q,986,1.42,35,INK,S(t*.62)*28+47);
 reeds(1518+224*q,960,1.17,31,INK,S(t*.62)*30-75);
 reeds(1334+180*q,923,.73,18,INK2,-57+27*S(t*.62-.54))
}
function frog(){
 bg('#07203b','#087d83','#111d3c');dust(ICE);
 let x=720+130*S(t*.3),y=600+65*S(t*.4),z=lerp(.85,1.84,q);
 for(const [a,s] of [[0,1],[200,1.8],[580,.5],[1215,2]]){
  oval(a,715+99*S(a+t*.14),300*s,114*s,INK,.55,-.13)
 }
 at(x,y,-.09+.035*S(t*.42),z);
 const cyc=fract(b/4),swell=2*ease(cyc<.67?cyc/.67:(1-cyc)/.33);
 for(let j=0;j<6;j++){
  let u=fract((r+j)/6);
  ring(203,-53,82+u*698,82+u*698,MINT,1+3*H,(1-u)*.59)
 }
 path();c.moveTo(-245,27);c.bezierCurveTo(-202,-51,-94,-202,54,-191);c.bezierCurveTo(162,-225,285,-172,320,-112);c.quadraticCurveTo(285,-20,116,6);c.quadraticCurveTo(-47,73,-245,27);
 fill(gradient(-193,43,'#6df2ae','#159f83','#083351'));
 oval(188,-43,69+36*swell,58+39*swell,gradient(-170,52,MINT,'#f3f0a3','#bf5633'));
 path();c.moveTo(65,-108);c.bezierCurveTo(160,-91,267,-82,316,-112);stroke(INK,6);
 path();c.moveTo(-228,16);c.bezierCurveTo(-300,-157,-42,-164,8,2);c.lineTo(-172,35);fill('#084854');
 ring(-142,-39,95,51,MINT,2,.52,-.31);
 for(let j=0;j<25;j++)oval(-165+hash(j+3)*216,-82-55*hash(j+34)+(1-j/25)*44,3+hash(j+4)*12,4,INK,.54,-.55);
 for(let j=0;j<2;j++){
  path();c.moveTo(50-210*j,-76+j*56);c.lineTo(119-327*j,39);c.lineTo(191-358*j,35);stroke(INK,19);
  for(let d=0;d<3;d++){
   path();line(184-350*j,32,231-368*j+d*7,18+d*13);stroke(INK,5);
   oval(231-368*j+d*7,18+d*13,8,6,INK)
  }
 }
 oval(119,-173,75,71,INK);seed(119,-173,53,CORAL,.25);
 oval(121,-171,41,max(3,17-14*pow(clamp(C(t*1.31)),76)),INK);oval(139,-192,7,6,ICE);
 oval(284,-132,5,4,INK);
 end();
 reeds(122,995,1.35,24,INK,152+25*C(t*.31))
}
function lily(warm=false){
 bg(...(warm?['#f9e4ba','#ff972e','#be3242']:['#061532','#154264','#197982']));
 dust(FOAM,87,17,-1);
 const X=800+405*S(.29*t),Y=471+254*C(t*.54);
 for(let j=0;j<16;j++){
  let u=fract((j+t)/16);
  ring(X-u*209*C(.29*t),Y+160*u*S(t*.54),u*1033+.01,u*1033+.01,warm?INK:MINT,1+3*u,(1-u)*.55)
 }
 for(let j=0;j<21;j++){
  let z=35+121*hash(117+j),x=fract(hash(541+j)+t*z/357000)*2150-200,y=hash(j+875)*1190-118+33*S(t*.31+j);
  at(x,y,t*.021+j*7.8,z/100);
  path();c.moveTo(4,0);c.arc(0,0,100,.18,T-.14);c.closePath();fill(warm?INK:j%3?'#073450':'#10826f');
  path();for(let i=1;i<22;i++)line(0,0,98*C(i*T/22),98*S(i*T/22));stroke(warm?CORAL:MINT,1,.33);
  ring(0,0,5,5,FOAM,1.2,.73);
  end()
 }
 seed(X,Y,29+52*ease(q))
}
// Koi bend in a travelling wave that propagates from gill to trailing fin.
function koi(x,y,dir,z,body,spot,phase,detail=false){
 at(x,y,dir,z);
 let fl=27*S(phase),fl2=17*S(phase+1.2);
 path();c.moveTo(-113,fl2);
 c.bezierCurveTo(-165,fl,-186,fl+28,-236,fl+34);
 c.lineTo(-196,fl);c.lineTo(-241,fl-43);c.quadraticCurveTo(-161,fl-24,-113,fl2-9);
 fill(body,.82);
 for(let k of [-1,1]){
  path();c.moveTo(63,18*k);c.quadraticCurveTo(26,76*k,-24,63*k+fl2*.4);
  c.lineTo(8,21*k);fill(body,.82);
 }
 path();c.moveTo(143,0);c.bezierCurveTo(118,-68,19,-51,-104,fl2-12);c.quadraticCurveTo(-151,fl2,-104,fl2+12);c.bezierCurveTo(32,62,123,67,143,0);
 fill(body);c.save();c.clip();
 for(let j=0;j<4;j++){
  let X=72-52*j,Y=29*C(j*7.83+phase*.11)+fl2*.15;
  oval(X,Y,19+16*hash(j),17+16*hash(j+8),spot,.99,1.57*j)
 }
 if(detail){
  path();
  for(let j=0;j<12;j++)for(let i=-4;i<=4;i++){
   c.moveTo(76-j*17,15*i+7*(j%2)-8);
   c.quadraticCurveTo(64-j*17,15*i+7*(j%2),76-j*17,15*i+7*(j%2)+8)
  }
  stroke(INK,1.04,.37)
 }
 end();
 for(let k of [-1,1]){
  oval(112,k*20,7,5,INK);oval(114,k*20,2,2,FOAM);
  path();c.moveTo(139,k*5);c.quadraticCurveTo(116,k*30,105,k*39);stroke(INK,1.5,.65);
  path();c.moveTo(121,k*13);c.quadraticCurveTo(162,k*41,184,k*18);stroke(body,1.65)
 }
 end()
}
function school(warm=false){
 bg(...(warm?[FLARE,'#ef4526','#691834']:['#037fa4','#052842','#031225']));
 dust(ICE,207,29,-1);
 let turn=lerp(-.41,.38,q);
 for(let j=0;j<79;j++){
  let z=.044+hash(75+j)*.42,x=fract(hash(j+712)+t*(z+.12)/8.1)*2320-360;
  let y=hash(j+171)*1280-170+turn*(x-810)+60*S(r*.6+j);
  koi(x,y,turn+.17*C(r*.6+j),z,j%7?INK:warm?FOAM:MINT,j%7?INK:RED,j+t*4)
 }
 // Track the leading koi until the shoal has overtaken the camera.
 let z=1.3+ease(q)*2.63,ctr=180+646*q+lerp(0,927,(q-.75)*4);
 if(part===2&&!warm){
  at(1600,0,0,-1,1);
  koi(705+435*q,304+79*S(.81*t),-.17+.31*C(.72*t),1.35,INK,FLARE,3.3*t,true);
  end()
 }
 koi(ctr,465+135*S(.63*t),-.25+.22*C(.63*t),z,FOAM,CORAL,3*t,true)
}
function iris(warm=false){
 bg(warm?CORAL:INK);
 at(815-157*C(.44*t),457+66*S(.86*t),t*.22,1+q*.64);
 for(let j=0;j<45;j++){
  let m=fract(j/45+r*.053),v=133+643*m*m;
  ring(0,0,v,v,warm?INK:WAVE,1+m*6,.7+.3*S(j+.61*r))
 }
 for(let j=0;j<3;j++){
  path();
  for(let i=0;i<167;i++){
   let a=i*T/167+j*2.2,u=134+94*hash(i+29*j),v=u+148*hash(i+281*j)+24*S(a*12+t*3)+15*L;
   line(u*C(a),u*S(a),v*C(a+.021),v*S(a+.021))
  }
  stroke(j===1?CORAL:FOAM,j+1,.75)
 }
 seed(0,0,138,warm?FOAM:CORAL);
 oval(0,0,96,72+22*C(t),INK);
 oval(48,-31,18,12,ICE,.98,-.5);oval(28,-14,5,5,ICE);
 end()
}
function bells(){
 bg('#193263','#091130','#01071a');
 dust(ICE,160,21,.24);
 for(let j=0;j<10;j++){
  let X=hash(j+7)*1980-160,Y=fract(hash(j+37)-r*(j+3)*.0034)*1790-370,z=.16+.068*j;
  if(j===9){X=710+180*S(.34*t);Y=lerp(660,304,q)+37*S(t*1.7);z=1.33}
  let a=t*1.8+j*4.71, u=1+.18*S(a)+H*.13;
  at(X,Y,.22*C(j+r*.47),z);
  path();
  for(let i=-13;i<=13;i++){
   let x=i*9*u,y=0;c.moveTo(x,y);
   for(let k=1;k<=38;k++){
    let p=k/38;y=p*(213+222*hash(i+714));
    c.lineTo(x+31*p*S(i*.33+.051*y-a)+78*p*S(.017*y-a*.33),y)
   }
  }
  stroke(j%3?MINT:'#e9a3dd',1.25,.59);
  path();c.moveTo(-159*u,4);c.bezierCurveTo(-159*u,-215/u,159*u,-215/u,159*u,4);
  for(let k=10;k>=-10;k--)c.lineTo(k*15.9*u,11*S(k*2+a));
  fill(gradient(-173,3,ICE,MAUVE,'#061544'),.82);stroke(FOAM,2,.83);
  for(let k=-3;k<=3;k++)ring(0,-47,(k+4)*17*u,73/u,ICE,1,.42);
  if(j===9)seed(0,-63,34);
  end()
 }
}
// City below the water. Separate planes slide past at different depths.
function towers(warm=false,flip=false){
 let X=lerp(405,1150,q),Y=451+103*C(t*.25);
 bg(...(warm?['#eb282b','#f6672a','#fac054']:['#010f34','#0d4d80','#07abbb']));
 seed(X,Y-119,220+q*166,warm?FOAM:CORAL);
 at(800,450,(flip?Math.PI:0)+lerp(-.12,.16,q),1.34);
 for(let j=0;j<4;j++){
  let depth=(j+1)/4,w=32+depth*77,drift=r*depth*depth*148;
  let k=[warm?'#ed602d':'#0b6581',warm?'#97173b':'#093667',warm?'#471631':INDA,INK][j];
  for(let i=-1;i<2+1600/w;i++){
   let I=i+floor(drift/w)+j*65;
   let x=-800+i*w-drift%w,y=-255+hash(I+41)*416+133*j;
   let side=depth*12+13;
   if(I%11===0&&j>1)y-=370;
   quad(k,x,y,x+w*.83,y+15,x+w*.83,540,x,540);
   quad(INK,x+w*.83,y+15,x+w*.83+side,y,x+w*.83+side,540,x+w*.83,540,.79);
   quad(j===3?CORAL:WAVE,x,y,x+side,y-13,x+w*.83+side,y,x+w*.83,y+15);
   path();
   let step=5+depth*13;
   if(j>0)for(let h=1;h*step<485-y;h++){
    if(hash(h*37+I*21)<.52)continue;
    c.rect(x+w*.14,y+15+step*h,w*.37,1+depth*3)
   }
   fill(I%7?FOAM:CORAL,.26+.53*hash(I+79))
  }
 }
 end();dust(ICE,140,38,.2)
}
function stair(warm=false,up=false){
 bg(...(warm?['#f6cf89','#fc5330','#e92433']:['#020922','#082953','#108aa0']));
 let shift=fract(b*.5),dir=up?-1:1;
 let ink=warm?INK:FOAM;
 for(let j=0;j<4;j++){
  let z=[.45,.71,1.19,1.96][j];
  at(635+j*151-200*q,48+j*228+87*S(t*.23+j),.12*C(.52*t+j),z*(j%2?-1:1),z*dir);
  c.globalAlpha=[.27,.72,1,.86][j];
  let x=shift*83,y=-shift*47;
  let k=(j===2?ink:j===1?WAVE:INK);
  path();
  for(let i=-23;i<23;i++){
   let a=x+i*83,v=y-i*47;
   c.lineTo(a,v);c.lineTo(a+83,v)
  }
  c.lineTo(x+23*83,y-22*47+147);
  for(let i=22;i>=-23;i--){
   let a=x+i*83,v=y-i*47+147;
   c.lineTo(a+83,v);c.lineTo(a,v)
  }
  c.closePath();fill(INK);
  for(let i=-22;i<=22;i++){
   let a=x+i*83,v=y-i*47;
   quad(k,a,v,a+83,v,a+83-86,v-42,a-86,v-42);
   quad(warm?PLUM:BLUE,a,v,a-86,v-42,a-86,v+5,a,v+47);
   path();line(a,v,a+83,v);c.lineTo(a+83,v+100);stroke(warm?FLARE:MINT,1.8,.89)
  }
  if(j===2){
   oval(15,-18,18+13*(1-S(Math.PI*shift)),6,warm?CORAL:INK,.71);
   seed(15,-55-106*S(Math.PI*shift),37,warm?MINT:CORAL)
  }
  end();
 }
 dust(warm?INK:ICE,193,17,-1)
}
function fall(neg=false){
 let x=800+230*C(.34*t),y=423+165*S(t*.46);
 bg(neg?FOAM:INK);
 at(x,y,r*.17+S(t*.28));
 for(let j=0;j<35;j++){
  let u=fract((j+.4*t*4)/35),z=16+1510*u*u*u;
  at(0,0,u*1.83,z);
  path();c.rect(-1,-1,2,2);stroke(j%7===1?CORAL:neg?INK:j%2?MINT:WAVE,.007+2/z,.9);
  path();
  for(let i=-8;i<=8;i++)line(i*.115,-1,i*.115,-1.1);
  stroke(neg?INK:FOAM,.012,.78);
  end()
 }
 seed(0,0,12+54*(1-S(q*Math.PI)),neg?CORAL:FOAM);
 end()
}
function interlude(){
 bg('#020616','#030f23');
 const k=ease((q-.67)*3);
 let x=800,y=420,z=70+5*S(t*2)-48*k;
 for(let j=0;j<4;j++){
  ring(x,y,z+j*5+14*C(q*5+j),z+j*4,MINT,.88,.41);
 }
 seed(x,y,lerp(13,5,q),CORAL,.61);
 glow(x,y,z+110,WAVE,.27);
 for(let j=0;j<155;j++){
  let a=hash(j)*T,d=lerp(1040*hash(j+400)+90,20,k);
  path();line(x+d*C(a),y+d*S(a),x+(d+1+107*k)*C(a),y+(d+1+107*k)*S(a));stroke(FOAM,1.6,.54)
 }
}
function flare(){
 bg('#ed2425','#ff7924','#ffba73');
 let x=lerp(800,648,q), y=lerp(420,655,q),z=part===1?lerp(3.5,.53,q):lerp(.51,5,q);
 // A short pressure wave travels out from the hole on every accented downbeat.
 for(let i=0;i<4;i++){
   let wave=fract((b*.5+i)/4);
   ring(x,y,10+wave*1257,10+wave*1257,FOAM,2+7*wave,.55*(1-wave))
 }
 at(x,y,r*.25,z);
 for(let j=0;j<182;j++){
  let a=T*hash(j+87),d=fract(hash(j+5)+r*.17),len=147+1270*d*d,sw=.35+1.2*hash(75+j);
  at(0,0,a+.18*d);
  quad(j%5===0?MINT:j%3===0?INK:FOAM,len,-2*sw,len*(1.08+sw*.22),-8*sw,len*(1.06+sw*.21),2*sw,len,0,.72+.26*hash(j));
  end()
 }
 oval(0,0,127,127,INK);ring(0,0,118,118,FOAM,2);
 seed(0,0,77+12*L,FOAM);
 end()
}
function lattice(warm=false){
 bg(...(warm?['#20183c',PLUM,'#f34825']:['#063750',INK,'#295688']));
 let x=800+496*S(.46*t),y=435+169*C(.64*t);
 seed(x,y,118-q*60,warm?FOAM:CORAL);
 for(let j=0;j<3;j++){
  let col=warm?[FLARE,FOAM,'#4f82ae'][j]:[WAVE,ICE,WAVE][j];
  path();
  for(let i=-8;i<77;i++){
   let u=i/68,xx=u*1600,yy=sin1(i,t)*87+338+148*j;
   let d=xx-x,w=(96+80*H)*Math.exp(-d*d/45294)*S(d*.031+r*14);
   c.moveTo(xx+220*C(t*.31+j*1.71),-100);
   c.bezierCurveTo(xx-w*2,yy-120,xx+w*1.8,yy+120,xx+163*S(t*.24+4*j),1050)
  }
  stroke(col,1.9+.4*L,(j===1?.82:.4))
 }
 dust(ICE,164,19)
}
function sin1(i,t){return S(t*.73+i*.081)}
function streams(warm=false){
 bg(...(warm?[FOAM,'#fab668','#d5362d']:['#bdf4db','#168ba1','#17204f']));
 let x=855+355*S(.19*t),y=295+85*S(.21*t);
 seed(x,y,179+41*q,warm?RED:CORAL);
 for(let j=0;j<6;j++){
  let k=j+2,amp=49+17*k,level=384+j*97;
  function wave(a,i){
   return level+amp*S(a*.004+i*.015+j*2+r*.21)+31*C(a*.013+i*.035-t*.74)+i*5
  }
  path();c.moveTo(-40,1010);
  for(let w=-40;w<=1640;w+=15)c.lineTo(w,wave(w,0));
  c.lineTo(1640,1010);
  fill(warm?[PLUM,FLARE,PLUM,RED,BLUE,INK][j]:[WAVE,BLUE,INK2,INDA,WAVE,INK][j]);
  path();
  for(let i=1;i<19;i++){
   let z=hash(i*63+j*23);
   for(let w=-40;w<=1640;w+=15){
    let a=w+51*i-r*z*51;
    if(w===-40||S(a*.016)<-.58)c.moveTo(w,wave(w,i));
    else c.lineTo(w,wave(w,i))
   }
  }
  stroke(warm?FOAM:MINT,j%2?1.36:2.2,.6)
 }
}
function birds(){
 bg('#583976','#ef5b54','#ffb45f');
 seed(800+110*C(t*.43),lerp(605,241,q),218,FOAM);
 for(let j=0;j<7;j++){
  path(); c.moveTo(0,901);
  for(let a=0;a<1630;a+=10)c.lineTo(a,504+j*66+(78-j*8)*S(a*.007+j*2.3-r*.48)+34*S(a*.021+j-r*.6));
  c.lineTo(1630,905);fill(j%3?INK:PLUM,.26+j*.12)
 }
 for(let i=0;i<63;i++){
  let v=i===62?2.15:.14+.59*hash(i);
  let x=i===62?lerp(-250,1890,q):fract(hash(i+156)+r*v*.175)*1820-100;
  let y=i===62?344+39*S(t*.8):65+431*hash(i+93)+99*S(x*.003+t*.26);
  let flap=66*S((i===62?2.43:3.7)*t+i*.47);
  at(x,y,-.16,v);
  path();line(-5,7,-122,15);line(-5,8,-105,18);stroke(INK,1.69);
  function wing(off,k){
    let a=-flap*.76+off;
    path();c.moveTo(-27,1);c.quadraticCurveTo(-22,a*.77,-51,a*.72);
    c.lineTo(-86,a);
    for(let n=1;n<8;n++){c.lineTo(-78+5*n,a*(.95+n*.031));c.lineTo(-71+5*n,a*(.86+n*.025))}
    c.bezierCurveTo(-19,a*1.22,8,a*.8,20,1);fill(k)
  }
  wing(-12,PLUM);
  path();c.moveTo(-59,8);c.bezierCurveTo(-21,-7,-10,-5,12,0);
  c.bezierCurveTo(23,4,46,-15,58,-9);c.quadraticCurveTo(69,-10,72,-5);
  c.lineTo(97,-2);c.lineTo(65,-2);c.bezierCurveTo(46,-5,34,12,2,13);
  c.lineTo(-33,11);c.lineTo(-64,14);fill(INK);
  wing(4,INK);oval(64,-6,1.5,1.5,CORAL);
  end()
  end()
 }
}
const cuts=[
 [[16,landscape],[32,frog],[48,lily],[60,iris],[80,school],[96,bells],[112,frog],[120,iris,true],[140,school,true],[156,streams],[176,bells],[192,lily],[200,fall],[208,stair]],
 [[16,stair],[32,towers],[48,fall],[64,towers,false,true],[72,stair,true],[80,fall,true],[88,interlude],[96,flare],[112,towers,true],[128,stair,false,true],[144,lattice],[160,school],[176,fall],[192,towers]],
 [[16,lattice,true],[32,streams],[48,school],[64,lily,true],[80,iris],[96,birds],[116,streams,true],[132,lattice],[148,stair,true,true],[160,fall,true],[172,flare],[192,school,true],[204,lily],[220,landscape,true]]
];
window.water=(ctx,frame)=>{
 c=ctx;F=frame;t=+F.t;b=t*2;h=clamp(F.hit||0);L=clamp(F.low||0);M=clamp(F.mid||0);H=clamp(F.high||0);
 part=+F.id===9?0:+F.id===16?1:2;
 let shots=cuts[part],i=0;
 while(i<shots.length-1&&shots[i][0]<=t)i++;
 let [finish,fn,p1,p2]=shots[i],start=i?shots[i-1][0]:0;
 du=finish-start;r=t-start;q=clamp(r/du);
 let quiet=fn===interlude;
 // Beat cuts to a macro, then an elastic pull back to the entire composition.
 const pulse=Math.exp(-9*fract(b));
 let edit=du>=12?ease((r-du*.5+.33)*3)*ease((du-r-1.6)*.88):0;
 let zoom=quiet?1:1+.041*S(Math.PI*q)+(.009+.016*L)*(pulse+h*.58)+edit*(.25+.47*hash(i+7*part));
 if(fn===frog)zoom=1.02+q*.24;
 if(fn===school)edit=-edit*.58;
 if(fn===lily)edit=edit*.72;
 if(fn===stair&&(part===0||part===1&&i===0)){
    // The same moving tread physically crosses from I into II.
    if(part===1)t+=208;
    q=(t-200)/24;r=t-200; edit=ease((r-12)*3)*ease((24-r-1.6)*.82);
    zoom=1+.041*S(Math.PI*q)+(.009+.016*L)*(pulse+h*.58)+edit*.52;
 }
 if(fn===stair)edit*=.35;
 at(800,450,0,zoom);
 c.translate(-800+edit*(151*C(t*.41)), -450+edit*(73*S(t*.33)));
 fn(p1,p2);
 end()
};
})();
