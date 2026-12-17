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
  const n=[100,101,132,105,112,122,107][p];
  const space=[6,6.45,5.75,6.05,6.3,5.68,6.6][p]*1.24;
  const start=-1270,step=30,num=86;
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
   if(j%7===6||j===n-1){ink(main,(skewWidth(p)+.1*low)*(l?.90:1)*1.21);path()}
  }
  done()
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
 const chirp=sat(.1+.74*hi+.25*hit+.18*S(t*16+phase))*ease(.61+.68*S(t*2.37+phase));
 const dark='#182624',sea='#829d8a',deep='#3c5750',cream='#f1ecd8',flame='#b73c22',gold='#ba8a51';
 at(x,y,.014*S(1.65*t+phase),z*side,z);
 for(const j of [-1,1]){
  at(j*28,0,0,1);
  draw('M-14 -43L-4 -35L3 -9L25 -6Q36 -4 30 5L25 -2L4 -3L-7 6L-26 5L-13 1L-3 -7Z',gold,dark,2.5);
  done()
 }
 at(-83,-77,.12*S(t*2+phase)+.09*chirp);
 draw('M9 -28L-226 58L-206 61L-230 81L-190 75L-205 91L21 11Z',dark,cream,3);
 draw('M-208 58L-36 -10L-92 20ZM-180 72L-15 -5L-73 37Z',sea);
 draw('M-78 12L-151 54L-20 8Z',gold);
 done();
 c.rotate(-.049*S(.72*t+phase));
 draw('M-147 -62Q-112 -130 -21 -162L59 -196L120 -150Q105 -66 49 -37Q-18 -4 -147 -62Z',dark,cream,4);
 draw('M-101 -54Q-6 -58 32 -132L70 -143L100 -131Q85 -42 3 -37Z',cream);
 draw('M27 -101L100 -151Q84 -87 46 -69L63 -94L32 -70Z',flame);
 for(let j=0;j<11;j++){
  path();line(12+j*4,-71-2*j,4+j*4,-53-1.4*j);ink(deep,1.35)
 }
 at(-25,-103,-.044*C(t*1.55));
 draw('M48 -36Q-32 -81 -151 62Q-49 48 7 14Q51 -6 48 -36Z',deep,dark,4);
 for(let j=0;j<8;j++){
  at(12-j*7,-40+j*5,.024*j,.97-.041*j);
  draw('M-6 0Q-46 -7 -128 91Q-47 20 1 14Z',j%2?sea:cream,dark,1.8);
  for(let k=0;k<4;k++)dot(-17-k*10,6+.47*k*k+3*k,2.9,1.12,dark,-.46);
  done()
 }
 draw('M43 -34L-17 -25L-63 9L-42 7L-89 44L-12 14L33 -15Z',dark);
 draw('M30 -26L-7 -20L-36 -1L-15 -3Z',gold);
 done();
 at(57,-137,.118*S(.92*t+phase)-.18*chirp);
 draw('M-82 2Q-51 -73 19 -65L80 -33L53 6L47 20L17 47L-13 19L-63 41Z',dark,cream,3.6);
 draw('M-56 -25L-16 -59L24 -58L-2 -42Z',deep);
 draw('M-65 0Q-17 -33 51 -38L75 -33L44 -24L-4 -14ZM-34 13L10 -10L51 -6L17 18L-9 6L-40 30Z',cream);
 draw('M1 -4L33 -7L18 7Z',flame);
 for(let j=0;j<10;j++){path();line(-55+j*3,1,-62+j*3,13);ink(sea,1.2)}
 draw('M52 -29L147 -34L76 -19L51 -9Z',dark,cream,2);
 draw('M63 -27L134 -33L69 -24Z',gold);
 at(52,-13,.34*chirp);
 draw('M0 0L89 -18L26 3L-5 6Z',gold,dark,2.7);done();
 dot(24,-23,9.5,9,dark);dot(24,-23,6.2,6.2,gold);dot(25,-23,4,4,dark);dot(26,-25,1.55,1.5,cream);
 done();done()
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
 shoot(-34+d,924,.19,1.28,D,6,1);
 shoot(1510,965,-.43,.98,P,7,3);
 shoot(1417+e,984,-.11,1.48,K,6,6);
}
// The waterline crosses both the ink and the paper.
function surface(strength){
 c.save();c.globalAlpha*=strength;
 const fog=stain(0,120,0,900,'#d7d7ba11','#84958106','#41645c22','#193630ac');
 c.fillStyle=fog;c.fillRect(0,0,1600,900);
 path();
 for(let j=0;j<9;j++){
  const y=665+35*j+39*S(.51*t+.57*j),offset=88*S(.49*t+j);
  c.moveTo(0,y);
  c.bezierCurveTo(480+offset,y-175,1180-offset,y+128,1600,y-162);
  c.bezierCurveTo(1180-offset,y+127,480+offset,y-175+2+j*1.2,0,y);
 }
 fill('#b1c4a25c');
 path();
 for(let j=0;j<130;j++){
  const u=j/130,x=1600*frac(rand(j+37)+.022*t),y=674+225*u+24*S(x*.005+.34*t);
  line(x,y,x+rand(j+2)*113,y-2+S(t+u*22)*3)
 }
 ink('#f3ebc671',1.55);
 // Fibres retained across pigments, including the figures.
 c.globalAlpha*=.28;
 path();
 for(let j=0;j<860;j++){
  const x=1600*rand(j+56),y=900*rand(j+2);
  line(x,y,x+32*rand(j+619),y+4*rand(j+73))
 }
 ink('#c3c6ab',1.52);
 c.restore()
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
  if(n===9&&i===2)surface(.96);
 }else if(i===1){
  const y=584+13*S(t*.71);
  path();c.moveTo(-63,892);c.quadraticCurveTo(688,y-135,1578,803);ink(K,34);ink(D,22);
  songbird(810,648+6.5*S(t*.71),2.38,1,2);
  shoot(53,982,.14,1.31,P,7,1);
  surface(.81)
 }else if(i===2){
  for(let j=0;j<4;j++)shoot(56+j*544,1090,.17*S(3*j+t*.5),1.48+.25*j,j%2?D:K,5,j)
 }else{

  path();c.moveTo(-75,501);c.quadraticCurveTo(835,878,1626,486);ink(K,41);ink(J,23);
  songbird(492,657,1.27,1,1.5);songbird(1083,662,1.49,-1,4);
  canopy();surface(.84)
 }
 done()
};
})();
