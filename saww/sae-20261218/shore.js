// Short exposures from the sound library. All clocks local to the recording.
(()=>{
'use strict';
const W=window.shoreWindows={
 18:[[0,14],[74,92],[174,194]],
 2:[[40,56],[98,114],[180,196]],
 10:[[2,16],[100,118],[222,242]]
};
const {sin:S,cos:C,abs:A,floor,PI,sqrt,max,min}=Math, tau=2*PI;
const frac=x=>x-floor(x),R=n=>frac(S(n*49.612+4.821)*49128.256);
function ink(c,color,w=1){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function dab(c,color){c.fillStyle=color;c.fill()}
function grad(c,x,y,X,Y,colors){let g=c.createLinearGradient(x,y,X,Y);colors.forEach((v,k)=>g.addColorStop(k/(colors.length-1),v));return g}
function canvas(w,h){
 const a=document.createElement('canvas');a.width=w;a.height=h;return a
}
function ripple(c,x,y,width,height,rotation,col){
 c.beginPath();c.ellipse(x,y,width,height,rotation,0,tau);dab(c,col)
}
let bed,herb,old,mask;
function stone(c,x,y,r,z,coast){
 c.save();c.translate(x,y);c.rotate((R(z)-.5)*1.16);c.scale(1,.54+R(z+33)*.37);
 let g=coast?['#768d8c','#32374a','#071926']:['#819769','#537360','#072c31'];
 if(R(z+44)<.41)g=coast?['#c49863','#745040','#2c2621']:['#c4ba84','#738268','#284746'];
 function mass(scale,dx,dy){
   c.beginPath();
   for(let i=0;i<17;i++){
     let a=i*tau/17,m=r*(.83+.18*R(i+z*2))*scale;
     c.lineTo(dx+m*C(a),dy+m*S(a))
   }
   c.closePath()
 }
 mass(1.2,r*.08,r*.21);dab(c,'#031e2879');
 mass(1,0,0);dab(c,grad(c,-r,-r,.2*r,r,g));ink(c,'#081c235c',1.5);
 if(r>16){
   c.clip();
   for(let i=0;i<(coast?17:6);i++){
     let a=(R(i+z)-.5)*r*2;
     c.beginPath();c.moveTo(-r,a);
     c.quadraticCurveTo(-r*.33,a-.28*r,.15*r,a-.2*r);
     c.lineTo(.64*r,a-.13*r);c.lineTo(r,a+r*.12);
     ink(c,i%3?'#eff0cc40':'#0e202c69',.6+R(i*z)*r*.065)
   }
   for(let i=1;i<r*2;i++){
     let d=R(i*65+z)*3;
     c.fillStyle=i%3?'#191b276d':'#fff7d087';
     c.fillRect((R(z-i)-.5)*r*2,(R(z+i*.4)-.5)*r*2,d,d*.69)
   }
 }
 c.restore()
}
function riverbed(coast,j){
 const a=canvas(1176,700),k=a.getContext('2d');
 k.scale(.65,.65);let seed=321+j*1703+(coast?208:0);
 k.fillStyle=grad(k,0,0,1350,1120,coast?['#061f3a','#067979','#369c91','#002b42']:['#102b26','#388879','#366959','#052830']);
 k.fillRect(0,0,1810,1080);
 for(let i=0;i<2000;i++){
   const x=R(seed+i*27)*1800,y=R(seed+i*34)*1080;
   k.fillStyle=i%5?'#0614284b':'#cacc9577';k.fillRect(x,y,R(i)*8,2+R(i+4)*3)
 }
 for(let i=0;i<470;i++){
   let x=R(seed+i*34)*1800,y=R(i*14+seed)*1080;
   const edge=[A(y-490+.4*(x-900)+194*S(x*.005)),A(x-977+260*C(.006*y)),sqrt((x-712)**2+(y-425)**2)][j];
   const large=edge>[334,502,562][j];
   if(!large&&R(i)<(coast?.8:.17))continue;
   let r=8+R(i+199)**3*(large?(coast?220:135):64);
   stone(k,x,y,r,i+seed,coast)
 }
 k.fillStyle=grad(k,640,0,1000,1000,coast?['#031c4059','#07adad4b','#02354d96']:['#122e27c0','#7fbd841a','#0e4637a4']);k.fillRect(0,0,1810,1080);
 return a
}
// Wood fern — curved rachis, alternately placed tapered pinnae and cut pinnules.
function fern(){
 const a=canvas(965,660),k=a.getContext('2d');
 k.translate(12,420);
 const bend=u=>-152*S(2.7*u);
 for(let i=0;i<30;i++)for(let side of [-1,1]){
   let u=(i+.32*(side+1))/31,n=u*929,d=(185+33*S(6*u))*(1-u**2.4);
   k.save();k.translate(n,bend(u));k.rotate(-.4*C(2.7*u)+side*(1.1-.44*u));k.scale(1,side);
   for(let m=0;m<16;m++){
     const f=m/16,y=-24*f*f,h=(24+R(i+m)*7)*(1-f*.72)*(1-u*.71),x=f*d;
     for(let v of [-1,1]){
       k.beginPath();k.moveTo(x-6,y);
       k.quadraticCurveTo(x+3,y+v*h,x+h*.88,y+v*h);
       k.quadraticCurveTo(x+h*.47,y+v*h*.5,x+d/16+2,y);
       dab(k,v===1?(i%3?'#80ab48':'#92b74a'):(m%4?'#396739':'#52873d'));
       ink(k,'#1d472d',.63)
     }
   }
   k.beginPath();k.moveTo(-3,0);k.quadraticCurveTo(d*.5,0,d,-24);ink(k,'#b2cb6c',1.8);k.restore()
 }
 k.beginPath();
 for(let i=0;i<100;i++)k.lineTo(i*9.4,bend(i/99));
 ink(k,'#21422a',7);ink(k,'#bfca64',3);return a
}
function leaves(c,t,j,p,hi){
 const ranges=[[[40,1020,-1.05,1.32],[1620,-70,2.46,1.01],[-100,380,.39,.74]],
 [[-245,680,-.32,1.57],[1610,950,-2.22,1.22]],
 [[1590,-150,1.94,1.46],[10,-240,1.13,1.17],[65,1095,-.68,1.3]]];
 if(!herb)herb=fern();
 for(const [x,y,a,s] of ranges[j]){
   c.save();c.translate(x+55*(p-.5),y);c.rotate(a+.035*S(.81*t+x)+.014*C(t*1.72+y)+.008*hi);
   c.scale(s,s);c.drawImage(herb,-10,-420);c.restore()
 }
}
function seaweed(c,t,j,p,m){
 let rootx=[1410,370,820][j],rooty=[876,894,-36][j];
 c.save();c.translate(rootx,rooty);c.rotate([-.83,.51,3.28][j]);
 for(let i=0;i<22;i++){
   let n=i*.8+j,l=338+555*R(i+7*j);
   c.save();c.rotate((R(i+j)-.5)*1.97);c.beginPath();
   let drift=u=>105*u*S(t*1.06+n+u*5.3)+147*u*u*C(t*.37+j)+35*u*S(t*1.55+u*11+i);
   for(let side of [-1,1])for(let k=0;k<=39;k++){
     let u=side===-1?k/39:1-k/39,w=(16+6*S(n+u*26+t))*(1+.47*m)*S(PI*u);
     c.lineTo(drift(u)+side*w,-l*u)
   }
   dab(c,grad(c,0,0,0,-l,i%4?['#04291f','#27603b','#9c9d35']:['#222819','#935620','#e2ac40']));
   ink(c,'#b4d57669',1.4);c.beginPath();
   for(let k=0;k<30;k++)c.lineTo(drift(k/30),-l*k/30);
   ink(c,'#ede5857e',1.45);
   for(let k=0;k<4;k++){
     let u=.16+k*.08;ripple(c,drift(u)+9,-l*u,6,10,.24,'#e8bd57cd')
   }
   c.restore()
 }
 c.restore()
}
function water(c,f,j,p,coast){
 const {t,high:hi,low:l,mid:m}=f;
 if(!bed)bed=riverbed(coast,j);
 let speed=coast?.79:2.64;
 let w=1660-134*p;
 for(let y=0;y<900;y+=9){
   const dx=7*S(y*.025+t*speed)+2.7*S(y*.129+t*speed*1.77);
   c.drawImage(bed,.65*(57+89*p+dx),.65*(93+15*S(t*.31)+y*w/1600),.65*w,.65*w*9/1600,0,y,1600,9)
 }
 if(coast)seaweed(c,t,j,p,m);
 const angle=j===1?.51:j===2?-.38:0;
 c.save();c.translate(800,450);c.rotate(angle);
 // Travelling bands of broken refracted light with small mirrored glints.
 for(let i=0;i<160;i++){
   const seed=i+584*j;
   let q=frac(R(seed)+t*(coast?.02:.14)*(.84+.6*R(i*.27)));
   let x=2260*q-1130,y=1550*(R(seed+221)-.5)+52*S(q*7+seed)+12*C(i+t*speed);
   let a=t*speed+i,w=(37+109*R(i+8))*(.85+.3*l),d=7+13*S(a*.73);
   c.beginPath();c.moveTo(x-w,y+d);
   c.bezierCurveTo(x-.38*w,y-38,x+.2*w,y+49*S(a),x+w,y-d);
   ink(c,i%3?'#bcfae747':'#e6ffe99b',1+R(seed)*3);
   let q2=S(a*1.46);
   if(q2>.08)ripple(c,x+w,y-d,4+(7+11*hi)*q2,1+1.81*q2,-.15,'#fffcebeb')
 }
 c.restore();
 if(!coast)leaves(c,t,j,p,hi)
}
// Sample the same height contours as the visible sandbars. The advancing water
// stains the sand. Its trailing edge breaks up around individual sand grains.
function bank(j){
 const a=canvas(700,463),k=a.getContext('2d'),pic=k.createImageData(700,463);
 const z=new Uint8Array(700*463),spray=new Uint8Array(z.length),tone=new Uint32Array(pic.data.buffer);
 let seed=453;
 for(let i=0;i<z.length;i++){
   let x=(i%700*1.6-560)/350,y=(floor(i/700)*1.6-370)/350;
   let u=x+.132*S(y*4+j)+.048*S(x*7+y*5+j),v=y+.12*C(5*x-j)+.03*S(9*y+6*x);
   let m=.5*S(10*x+5*y)+.25*C(18*y-7*x)+.12*S(25*x+28*y)+.06*C(62*x-46*y);
   let h=j===2?.27+C(12*sqrt(u*u*.43+v*v)+m)*.69:j===5?.61-2.3*A(v+.43*u*u-.3*C(u*4)):.32+.52*S(3*v+5*u)+.22*C(7*v-u*11);
   h+=.128*m+.004*S(x*230+y*140);
   z[i]=max(0,min(255,floor(128+(h-.36)*310)));
   seed=(Math.imul(seed,1664525)+1013904223)|0;
   spray[i]=((seed>>>25)+60+22*S(x*103+y*139+5*S(y*72))+27*C(123*y+6*m)+14*S(57*y+10*x))|0
 }
 return {a,k,pic,z,spray,tone}
}
function surf(c,f,index,p){
 let j=[2,5,9][index],start=[64,160,296][index],len=[32,32,36][index],u=(f.beat-start)/len;
 if(!mask)mask=bank(j);
 const {a,k,pic,z,spray,tone}=mask;
 let {t,low:l,high:r}=f;
 let crest=124+48*S(.7*t)+18*C(.36*t)+5*l;
 let wet=165+15*C(.36*t);
 for(let i=0;i<z.length;i++){
   let h=z[i],s=spray[i],d=crest-h+(s-120)*.083;
   let v=0;
   if(h<wet&&h>79)v=(max(0,min(89,(wet-h)*1.83))<<24)|0x48391c;
   if(d>0)v=0x686e4914;
   if(d>54)v=0x35997136;
   if(d>-1&&d<4)v=((139+(s>>1))<<24)|0xf1fffa;
   else if(d>2&&d<44&&(s>122+d*2.2||s<81-d*1.52))v=((188-floor(d*3))<<24)|0xfaffef;
   else if(d>34&&d<41&&s>114)v=0xabf4fff1;
   tone[i]=v
 }
 k.putImageData(pic,0,0);
 const w=860-180*(j%2?u:1-u)-12*l;
 const x=560-w/2+(u-.5)*214,y=370-w*.28125+62*S(t*.17);
 for(let i=0;i<900;i+=10){
   let wave=13*S(t*.47+i*.006+j)+5*C(.67*t-i*.024)+.9*S(2*t+i*.07);
   c.drawImage(a,(x+wave)/1.6,(y+i*w/1600)/1.6,w/1.6,10*w/2560,0,i,1600,10)
 }
}
window.shore=(c,f)=>{
 const windows=W[f.id];if(!windows)return;
 const index=windows.findIndex(([a,b])=>f.t>=a&&f.t<b);
 if(index<0)return;
 const [a,b]=windows[index],p=(f.t-a)/(b-a),s=min(1,(f.t-a)/1.8,(b-f.t)/2.2);
 if(!s)return;
 let key=f.id*10+index;
 if(key!==old){mask=bed=null;old=key}
 c.save();
 const alpha=s*s*(3-2*s);
 if(f.id===2){
   c.globalAlpha*=alpha;surf(c,f,index,p)
 }else if(alpha===1){
   water(c,f,index,p,f.id===10)
 }else{
   const layer=fade||(fade=canvas(1120,630)),g=layer.getContext('2d');
   g.setTransform(.7,0,0,.7,0,0);water(g,f,index,p,f.id===10);
   c.globalAlpha*=alpha;c.drawImage(layer,0,0,1600,900)
 }
 c.restore()
};
let fade;
})();
