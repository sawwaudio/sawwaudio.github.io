// Leaf, breath, water. Local times are also the edit list for film inserts.
(()=>{
'use strict';
const windows = window.gardenWindows={
 24:[[8,26],[122,140]],
 28:[[24,40],[84,100],[172,190]],
 3:[[4,18],[36,52],[70,86]],
 19:[[8,24],[74,90],[164,182]]
};
const {PI,sin,cos,abs,min,max,sqrt,pow,floor}=Math, TAU=PI*2;
const wrap=(x,w=1)=>x-w*floor(x/w),rand=x=>wrap(4178.267*sin(x*252.8+7.16));
const ease=x=>{x=min(1,max(x,0));return x*x*(3-2*x)};
let c,T,q,U,I,A,L,H,B;
function at(x,y,a=0,k=1,ys=k){c.save();c.translate(x,y);c.rotate(a);c.scale(k,ys)}
function up(){c.restore()}
function stroke(z,w){c.strokeStyle=z;c.lineWidth=w;c.stroke()}
function fill(z){c.fillStyle=z;c.fill()}
function start(x,y){c.beginPath();c.moveTo(x,y)}
function line(z,w,x,y,X,Y){start(x,y);c.lineTo(X,Y);stroke(z,w)}
function bow(z,w,x,y,A,D,X,Y){start(x,y);c.quadraticCurveTo(A,D,X,Y);stroke(z,w)}
function oval(z,x,y,w,d,a=0){c.beginPath();c.ellipse(x,y,w,d,a,0,0,TAU);fill(z)}
function ramp(x,y,X,Y,...z){let g=c.createLinearGradient(x,y,X,Y);z.forEach((v,i)=>g.addColorStop(i/(z.length-1),v));return g}
// Rice. Panicles bend under separated, awned grains, grass fire crosses from the left.
const indigo='#061939',pearl='#ffefb0',straw='#f7b836',black='#19122a',acid='#ceee57',reed='#066861',aqua='#61f4c6';
function panicle(x,y,a,k){
 at(x,y,a,k);
 start(0,0);c.bezierCurveTo(68,-123,188,-84,207,28);stroke(indigo,8);stroke(straw,3.3);
 for(let j=0;j<9;j++){
  let u=(j+.5)/9,x=207*u+45*u*u*(1-u),y=-325*u+351*u*u;
  let off=42+34*rand(2+j),long=51+54*rand(j*64);
  at(x,y,-.14+(j%2?.24:-.28)-u*.76);
  bow(indigo,3.8,0,0,off,17,off,long);
  for(let r=0;r<5;r++){
   let d=.32+r*.163,r0=off*d*(2-d),r1=d*d*(long-34)+34*d,angle=(r%2?.49:-.48)+d-.66;
   const w=r0+(r%2?-7:7);
   line(black,1.6,w,r1,w-30*sin(angle),r1+30*cos(angle));
   oval(black,w,r1,7.4,15.9,angle);
   oval(r%2===0?straw:pearl,w,r1,5.6,14.6,angle)
  }
  up()
 }
 up()
}
function blade(x,y,d,v,w,z,vein){
 start(x,y);c.quadraticCurveTo(x+d*.41-2*w,y-v*.78,x+d,y-v);
 c.quadraticCurveTo(x+d*.4+w,y-v*.64,x+w*.45,y);fill(z);
 if(vein)bow(vein,1.55,x,y,x+d*.41-.4*w,y-v*.69,x+d,y-v)
}
function rice(){
 const fire=I===1,last=I===2,breeze=sin(T*.69);
 const px=234+1260*ease((q-4)/10);
 const base=942+(1-A)*319;
 // Call and response. The circular ripples arrive in two offset families.
 if(last){
  for(let n=0;n<2;n++){
   let x=248+n*1038,y=645-161*n;
   for(let j=0;j<8;j++){
    let u=wrap(q*.225-j*.096+n*.27),r=18+u*1225;
    c.save();c.globalAlpha*=(1-u)*ease(u*16)*.89;
    c.beginPath();c.ellipse(x,y,r,r*.288,-.08,0,TAU);stroke(indigo,7);stroke(j%4===1?aqua:pearl,j%4===1?4:2);up()
   }
  }
 }
 for(let d=0;d<3;d++){
  const count=[17,13,7][d],offset=d*47;
  for(let i=0;i<count;i++){
   const w=i*1991+d*612+1;
   const x=i*(1860/count)-63+70*rand(w)+offset-U*40*d;
   const z=.7+.5*rand(w+21),dist=last?abs(x-276):0;
   const v=sin(.016*x-T*1.81),vw=sin(.01*x+T*.66);
   const wind=(.246+.14*v+.14*breeze+.061*vw+.095*H)+(last?.18*sin(dist*.012-T*5):0);
   const burn=fire?ease((px-x-348+120*rand(w))/195):0;
   let height=(fire?390:last?266:312)*(.55+.46*d)*z;
   if(!fire)height*=.62+.47*pow(abs(x-800)/880,.7);
   let plane=burn>.5?black:fire?[black,'#8b321d','#341927'][d]:[indigo,reed,indigo][d];
   const edge=fire?burn>.65?'#967471':straw:[reed,acid,pearl][d];
   at(x,base,wind*.49);
   const len=height*(1-.54*burn);
   bow(plane,d*2+4,0,0,-26,-.45*len,wind*84,-len);
   blade(0,-len*.2,-221*z,len*.64,15,plane,edge);
   blade(0,-len*.23,189*z+25*vw,len*.82,19,plane,edge);
   blade(0,-len*.27,wind*185+52,len*.76,13,plane,d===2?pearl:null);
   up()
  }
 }
 if(!fire){
  for(let j=0;j<3;j++){
   let post=(j===0?98:j===1?550:1334)-104*U;
   let k=[1.01,.66,.8][j];
   if(last&&j===1)continue;
   at(post,base,.06+.09*sin(T+2*j)+.04*L,k);
   bow(indigo,12,0,0,-55,-320,43,-631);
   bow(pearl,2,1,0,-50,-320,44,-630);
   blade(-7,-265,-152,427,38,reed,acid);
   blade(6,-389,255,318,31,indigo,acid);
   panicle(43,-631,.11*sin(T+2*j)-.17,1.37);
   up()
  }
 }else{
  const burn=ease((q-3.5)/2)*(1-ease((q-13)/2));
  c.save();c.globalAlpha*=burn;
  const beat=[.75+7*16*60/76-84];
  let gust=0;for(let i of [1,4,6,10])gust+=Math.exp(-6*abs(q-beat[0]-i*60/76));
  for(let i=0;i<20;i++){
   const x=px+29*i-438,y=955+48*sin(i*7),h=(162+570*sin(i*.168))*(.43+.57*rand(i)+.22*gust);
   const sway=35*sin(4.2*T+i*.28)+92;
   for(let j=0;j<3;j++){
    const r=h*(1-.25*j),W=66-16*j;
    start(x-W,y);c.bezierCurveTo(x-133,y-r*.45,x+sway+36,y-r*.66,x+sway,y-r);
    c.bezierCurveTo(x+sway+29,y-r*.4,x+W,y-r*.76,x+W,y);
    fill(['#ff310a','#ff9418','#ffee60'][j])
   }
  }
  for(let j=0;j<42;j++){
   const u=wrap(q*.62+rand(j));let x=px-379+228*u+340*rand(j+17),Y=821-u*794;
   line(j%2?pearl:'#ff521b',2+gust*3,x,Y,x+8,Y-18*rand(j+2))
  }
  up()
 }
}
// Quercus alba. The primary veins terminate inside the rounded lobes of each leaf.
const green='#153b40',teal='#166264',white='#fff2c6',honey='#c07430';
function oak(x,y,k,ang,z,shadow,vein){
 at(x,y,ang,k*(.92+.08*sin(T+x*.31)),k);
 // rounded lower lobes and a long, deeply cleft apex
 for(let d of [1,-1]){
  c.save();c.scale(d,1);
  start(-1,0);
  c.bezierCurveTo(5,-39,72,-35,57,-64);
  c.bezierCurveTo(43,-83,26,-54,21,-81);
  c.bezierCurveTo(21,-95,91,-102,83,-134);
  c.bezierCurveTo(76,-160,22,-100,26,-140);
  c.bezierCurveTo(27,-169,111,-169,92,-210);
  c.bezierCurveTo(85,-227,61,-198,35,-190);
  c.bezierCurveTo(22,-189,17,-203,34,-216);
  c.bezierCurveTo(60,-231,88,-261,64,-272);
  c.bezierCurveTo(56,-277,31,-254,25,-252);
  c.bezierCurveTo(7,-245,15,-267,24,-286);
  c.bezierCurveTo(32,-304,18,-330,-1,-331);
  c.closePath();fill(d>0?z:shadow);stroke(vein,1.53);
  for(let i=0;i<5;i++){
   let X=[48,75,84,60,17][i],Y=[-58,-128,-202,-263,-307][i];
   const y0=Y+40;
   start(0,y0);c.quadraticCurveTo(.51*X,Y+29,X,Y);
   if(i!==4){
    c.moveTo(.35*X,Y+30);c.lineTo(.46*X,Y+13);
    c.moveTo(.76*X,Y+13);c.lineTo(.67*X,Y+5);
    c.moveTo(.49*X,Y+23);c.lineTo(.84*X,Y+19)
   }
   stroke(vein,1.38)
  }up()
 }
 bow(vein,3.7,0,32,-3,-197,0,-306);
 up()
}
function branch(x,y,k,theta,idx){
 at(x,y,theta,k);
 const v=.046*sin(T*1.45+idx)+.02*L+.025*sin(T*3.18);
 at(0,0,v);
 start(-130,13);c.bezierCurveTo(244,-13,265,102,552,36);c.quadraticCurveTo(712,33,910,-125);c.quadraticCurveTo(730,43,542,55);c.bezierCurveTo(272,108,173,44,-141,69);fill(indigo);
 bow(honey,2.8,124,35,329,84,543,45);
 const limbs=[[178,36,113,-154],[347,61,438,232],[491,59,596,-116],[631,33,842,83],[777,-32,889,-132]];
 for(let j=0;j<limbs.length;j++){
   let [x0,y0,X,Y]=limbs[j],d=j%2?1:-1;
   let a=.27*sin(T*1.57-.75*j+idx)+.13*cos(T*2.31+j*.3)+.125*H;
   X+=33*a;Y+=32*a;
   bow(indigo,9,x0,y0,x0+50,Y,X,Y);
   const colours=[[green,teal,'#ffdf8e'],[honey,'#8f3722',white],['#e4ab4e','#cb6734',indigo],[indigo,green,'#93c6b3']];
   const pal=colours[(j+idx)%4];
   if(j<4)oak(X,Y,.63,1.73+d*1.08+a,...colours[(j+idx+3)%4]);
   oak(X,Y,.92,.78+d*1.24+a,...pal)
 }
 up();up()
}
function wind(){
 if(I===0){
  branch(-60-192*(1-A),-152+147*A,1.19,.247+.14*U,0);
  branch(1712,819+271*(1-A),.72,PI+.063,3);
 }else if(I===1){
  at(1303+462*(1-A)-213*U,992,.12*sin(T*1.1));
  bow(indigo,21,175,123,-52,-213,-155,-365);
  oak(-155,-365,2.22,-.79-.17*sin(T*1.25),green,indigo,'#eab956');
  oak(-165,-329,1.51,.44+.2*sin(T*1.4),honey,'#a94724',white);
  up()
 }else{
  branch(-204,797,1.04,-.4,1);
  for(let i=0;i<8;i++){
    const u=wrap(-.119*q+.142*i),Y=704-579*u+130*sin(i+q*.52);
    const z=.37+.28*rand(i+7);
    at(-223+2230*u,Y,3*u+.46*sin(q+i),z*(.29+.71*cos(q*1.9+i)),z);
    oak(0,0,1,1.1*i,white,'#c26228',indigo);up()
  }
 }
}
// Camellia sasanqua. The blade hangs at a drip tip, then rebounds as water releases.
const ink='#140938',violet='#382486',iris='#4c5cde',pink='#ff2981',blush='#ff9bb8',cyan='#6dfcff';
function drop(x,y,R,stretch,hot){
 at(x,y,0,R,R*(1+stretch));
 start(0,-1.46);c.bezierCurveTo(.27,-.76,1.22,-.12,.92,.62);c.bezierCurveTo(.54,1.51,-.65,1.51,-.94,.62);c.bezierCurveTo(-1.28,-.23,-.32,-.92,0,-1.46);
 fill(hot?pink:iris);stroke(hot?blush:cyan,.086);
 oval('#fffce8',-.41,.02,.17,.32,.4);up()
}
function camLeaf(x,y,k,r,v,shine){
 let phase=q*.32+v,cycle=floor(phase),u=wrap(phase),trail=ease((u-.18)/.53);
 const kick=u>.72?sin((u-.72)*35)*Math.exp(-12*(u-.72)):0;
 at(x,y,r+.054*sin(T*1.58+v)+.052*trail-.064*kick,k);
 start(0,0);c.bezierCurveTo(115,-148,265,-82,364,38);c.bezierCurveTo(230,47,138,122,0,0);fill(ink);stroke(shine?pink:cyan,2.4);
 start(0,0);c.bezierCurveTo(115,-148,265,-82,364,38);c.quadraticCurveTo(181,-50,0,0);fill(shine?violet:'#242467');
 bow(shine?blush:cyan,2.35,0,0,181,-50,364,38);
 c.beginPath();
 for(let j=1;j<14;j++){
   let a=j/15,x=364*a,Y=-100*a+138*a*a;
   let H=pow(sin(a*PI),.74)*(79-26*a);
   c.moveTo(x,Y);c.quadraticCurveTo(x+8,Y-H*.5,x+42,Y-H*.68);
   c.moveTo(x,Y);c.quadraticCurveTo(x+18,Y+H*.61,x+50,Y+H*.77)
 }
 stroke(shine?'#ef64aa':'#54919d',1.45);
 if(shine) {
   let dx=359*trail,dy=38*trail**2-99*trail*(1-trail);
   if(trail>.012&&trail<.99)oval(blush,dx,dy-5,11,7,.33*trail);
   let f=ease((u-.34)/.37)*(1-ease((u-.71)/.025));
   if(f>.01)drop(362,41+25*f,17*f,.27*f,true);
   for(let j=0;j<4;j++){
    let a=wrap(.385*T+v*1.52+j*.31),d=76+a*205;
    oval(j%2?pink:blush,d,-111*d/364+148*(d/364)**2-7,6.4,3.95,a*.3)
   }
 }
 up();
 if(shine&&u>.71){
   // Use only relative transforms so every film resolution gives the same motion.
   const cosA=cos(r+.054*sin(T*1.58+v)+.052*trail-.064*kick),sinA=sin(r+.054*sin(T*1.58+v)+.052*trail-.064*kick);
   const f=(u-.71)/.29;
   drop(x+k*(cosA*362-sinA*66),y+k*(sinA*362+cosA*66)+1240*f*f,k*16,.26+f,true)
 }
}
function camellia(x,y,k,r,bud){
 at(x,y,r+.054*sin(T*1.54+y),k);
 let n=bud?3:11;
 for(let i=0;i<n;i++){
   const a=i*2.4;
   at(0,0,bud?-.62+i*.65:a,.96-i*.028);
   const W=bud?54:98-i*3;
   start(-3,31);c.bezierCurveTo(-W*1.62,-72,-W,-151,-34,-151);c.bezierCurveTo(-8,-155,4,-145,22,-150);c.bezierCurveTo(W,-157,W*1.41,-72,2,30);
   fill([pink,'#f05598','#b90c72','#ff81ab'][i%4]);stroke(blush,2.1);
   for(let j=-2;j<=2;j++)bow('#7a105d92',1.86,0,3,W*.28*j,-59,W*.25*j,-122);
   up()
 }
 if(!bud)for(let j=0;j<25;j++){
    const a=2.4*j,d=23+21*rand(j+7),x=d*cos(a),y=d*sin(a);
    line('#ffe8b5',2.2,0,0,x,y);oval('#ffe368',x,y,2.7,5.3,a)
 }
 up()
}
function rain(){
 const flip=I===1,off=(1-A)*277;
 at(flip?1623+off:-56-off,I===0?713:I===1?685:797,0,flip?-1:1,1);
 start(-67,-8);c.bezierCurveTo(237,-55,583,-356,798,-441);stroke(ink,28);stroke('#ed4078',2.2);
 for(let i=0;i<5;i++){
   let x=i*163+104,y=-i*97-51;
   camLeaf(x,y,1.05-i*.06,-1.52+.21*sin(i),i,false);
   camLeaf(x,y,1.35-.117*i,.48+.23*sin(i*6),i*.36,true)
 }
 if(I!==2)camellia(780,-423,I?1.33:.91,.5,!I);
 else{
  camellia(506,-272,1.87,.7,false);
  for(let i=0;i<7;i++){
   let a=wrap(q*.203+i/7);
   at(912+366*rand(i)+162*sin(5*a+i),-1030+1350*a,a*7+i,.71);
   start(0,55);c.bezierCurveTo(-148,-87,121,-83,0,55);fill(i%2?pink:blush);up()
  }
 }
 up()
}

function passing(){
 if(I===0){
  // An oblong patch of night slips between the hand straps.
  at(81,241+.76*H*13,.021*sin(T*1.58));
  c.beginPath();c.rect(-37,6,1480,527);c.clip();
  c.fillStyle=ramp(0,0,0,532,'#111329cb','#265568dd','#101426ed');c.fillRect(-47,0,1530,545);
  for(let i=-1;i<15;i++){
    const x=i*151-wrap(q*121,151),j=i+floor(q*121/151),y=80+258*rand(j);
    c.fillStyle='#072436';c.fillRect(x,y,147,484);
    for(let ii=0;ii<8;ii++){
     let z=rand(j*24+ii);if(z<.34)continue;
     c.fillStyle=z>.73?'#ffbd69':'#63c8a8';c.fillRect(x+27,y+18+ii*21,35+z*56,5)
    }
  }
  for(let j=0;j<6;j++){
   const x=wrap(j*412-397*q,2472)-348;
   line('#021024',12,x,560,x,129,x+87,81,x+144,81);
   line('#ffce74',8,x+88,83,x+158,83);
   oval('#ffcf6137',x+105,99,81,38)
  }
  for(let j=0;j<3;j++)line('#071820',36,j*534+74,0,j*534+31,557);
  for(let j=0;j<48;j++){
   const x=wrap(j*71-q*(381+j*11),2183)-370;
   line(j%3?'#e37635ba':'#e0ff8a88',4+rand(j)*7,x,404+j*2,x+190*rand(j),404+j*2);
  }
  up()
 }else{
  const x=683+207*U,Y=463+38*sin(T*.33);
  for(let j=0;j<12;j++){
   const r=92*pow(1.278,j+wrap(q*.72));
   start(x-r,779);c.lineTo(x-r,Y);c.bezierCurveTo(x-r,Y-r,x+r,Y-r,x+r,Y);c.lineTo(x+r,779);
   stroke('#051a21',r*.057);stroke('#52a4a2',r*.011)
  }
  c.fillStyle=ramp(0,567,0,900,'#1458697a','#092330','#031425');c.fillRect(0,565,1600,350);
  for(let j=0;j<89;j++){
   let X=rand(j)*1700-100,y=576+318*rand(j+24);
   line(j%4?'#54bbb78c':'#ffcc70bb',1+rand(j)*3,X+11*sin(T*3+j),y,X+53*rand(j),y)
  }
  for(let j=0;j<5;j++){
   const f=wrap(q*.76+.2*j),X=145+j*321;
   if(f<.48)oval('#bef4ed',X,92+2382*f*f,5,21);
   else{
    c.save();c.globalAlpha*=1-(f-.48)/.52;
    c.beginPath();c.ellipse(X,644,327*(f-.48),57*(f-.48),0,0,TAU);stroke('#81fff7',2.5);up()
   }
  }
 }
}
// Each plate has two families of lines. They share a root, broaden into an
// interference field, and separate with their own halves of the original drawing.
const span=(a,b)=>ease((q-a)/(b-a));
function ground(col){
 c.save();c.globalAlpha*=ease(q/1.92)*ease((16-q)/1.83);c.fillStyle=col;c.fillRect(-8,-8,1616,916);up()
}
function venation(M,K){
 const gust=span(2.1,5.8)*(1-span(9.1,13.1)),fork=span(7.1,12.8);
 const lift=sin(q*.91)+.21*sin(q*2.46),w=.14*K+.2*L;
 ground('#092e33');
 // The entire print grows on a curled midrib. The two registers first
 // describe alternate sides of a single oak; neither is a separate grid.
 for(const d of [-1,1]){
  const fl=.45+.55*fork,turn=d*(fork*.68+.21*gust*sin(q*.89));
  const height=692+gust*(364+82*L)-123*fork;
  const wind=71*lift+24*M+gust*120*sin(.7*q+d*.2);
  const origin=x=>wind*x*x+gust*(82+w*81)*sin(x*6.3+q*1.88+d*.17);
  const width=x=>pow(max(.00001,sin(PI*x)),.76)*(138+85*x)
        *(1+.36*cos(x*9.2*PI-.8)-.088*cos(x*18.4*PI-1.6));
  const shape=(x,s)=>origin(x)+s*(width(x)+gust*(538+97*L+H*52+131*sin(x*5.7+d*q*.39)));
  at(780+138*fork*d+33*sin(q*.79),813+gust*134-88*fork,.05*lift+turn);
  // Ink on either side of the growing vein, with a reed-shaped unprinted notch.
  c.save();c.globalAlpha*=1-gust*.96;
  for(let h of [d,-d]){
   const ext=h===d?1:fork;
   if(ext<.001)continue;
   start(origin(0),0);
   for(let j=1;j<=124;j++)c.lineTo(shape(j/124,h*ext),-height*j/124);
   for(let j=124;j>=0;j--)c.lineTo(origin(j/124),-height*j/124);
   fill(h===d?(d<0?'#b64922':teal):(d>0?'#148373':'#713524'));
   stroke(h===d?'#ffbe4c':'#a7d2ac',2.9)
  }
  up();
  for(let h of [d,-d]){
   const ext=h===d?1:fork;
   if(ext<.003)continue;
   c.save();c.globalAlpha*=min(1,ext*3);
   // Nine bundles make the same arc as the lobe they feed. Neighbouring
   // veins shear in opposite directions when the two halves open out.
   for(let j=0;j<76;j++){
    const f=(j+.5)/76, z=f*.962+.012;
    const y0=f*.86-.022+.04*gust*sin(f*9+q*.6);
    const depth=h*ext*(1+.018*gust*sin(q+j*.3));
    const amp=gust*(124+76*M)*sin(f*8+q*1.05+d*.32);
    const end=shape(z,depth),top=-height*z;
    start(origin(y0),-height*y0);
    c.bezierCurveTo(shape(y0,depth*.26),-height*y0+amp,shape(z,depth*.7),top+height*.075-amp,end,top);
    const accent=j%8===1;
    stroke(accent?white:d<0?(j%2?'#f4a830':'#df6630'):(j%2?'#6bcaba':'#f6d583'),accent?4.8+2*H:1.35+1.78*gust+1.1*fl*K);
    if(accent){
     let pct=.64+.2*sin(f*27-q*2.41);
     // Drops hang from actual lobe ends as the print blows apart.
     oval(d<0?white:'#e9a036',end,top,(3.4+5.1*pct)*ext,3+8*K,d*.22)
    }
   }
   up()
  }
  start(0,215);c.quadraticCurveTo(-21,73,origin(0),0);
  for(let j=1;j<=76;j++)c.lineTo(origin(j/76),-height*j/76);
  stroke(indigo,12-7*gust);stroke(d===1?white:'#e5ab53',4.2);up()
 }
}
function rosettes(M,K){
 const bloom=span(.1,3.2),rainfall=span(2.6,6.9)*(1-span(9.3,13.1));
 const divide=span(7.4,11.9),relax=span(12.5,15.9),fold=sin(q*.66);
 ground('#150b38');
 for(const d of [-1,1]){
  // A double camellia in eleven overlapping inked lobes, pulled into
  // two five- and six-fold flowers. Petal edges turn into ring waves.
  let x=800+d*(307*divide+rainfall*104*sin(q*1.03))+49*fold;
  let y=445+d*(139*divide+rainfall*85*cos(q*.7))+32*cos(2.1+q*.83);
  at(x,y, .17*q+d*(.22+.053*q+rainfall*.28*sin(q*1.25)));
  const side=d<0?5:6;
  const R=(168+212*bloom-119*divide+30*L+15*H+rainfall*(496+130*M));
  const tone=d<0?pink:'#4757d9';
  // Lines curl all the way from stamens to the scalloped petal edge.
  const count=44;
  for(let j=count;j>0;j--){
   const u=j/count, beta=(1-u)*(.82+rainfall*(.73+.32*sin(q*.77)))+d*.2*fold;
   const spin=beta+q*.19*d;
   const width=R*u;
   const draw=(spin,r)=>{
    c.beginPath();
    for(let i=0;i<=180;i++){
     const a=TAU*i/180,angle=a+spin;
     const arch=.5+.5*cos(side*a);
     const petal=pow(arch,.42)*(.35+.12*bloom)+.44+.06*u;
     const cut=.052*pow(arch,12)*(1-relax*.7);
     const swell=.92+.096*sin(3*angle+d*q+u*4)+.053*cos(8*a-q*2.7+d*1.2);
     const ro=r*((petal-cut)*(1-rainfall)+rainfall*swell);
     const X=cos(angle)*ro,Y=sin(angle)*ro;
     if(!i)c.moveTo(X,Y);else c.lineTo(X,Y)
    }
    c.closePath()
   };
   draw(spin,width);
   if(j===count){
    c.save();c.globalAlpha*=(1-rainfall)*.93;fill(d<0?'#831145':'#381077');up()
   }
   const stripe=j%9===0;
   stroke(stripe?(d<0?blush:cyan):(j%3===0?(d<0?'#fa704a':iris):tone),stripe?4.3+H*2:1.92+rainfall*1.92+K*.68)
  }
  // Filaments follow the same unfurling spiral, then break into pollen.
  const little=sin(q*3.7+d)*.03;
  for(let j=0;j<32;j++){
   const a=j*2.4+d*q*.2, r=(21+42*rand(j+17))*(.63+bloom*.47+M*.42);
   const length=r+rainfall*(226+198*rand(21+j))*pow(.5+.5*cos(5*a-q),2);
   const pos=(a+d*(.74+little)),X=length*cos(pos),Y=length*sin(pos);
   start(0,0);c.quadraticCurveTo(.58*length*cos(a),.58*length*sin(a),X,Y);
   stroke(d>0?blush:'#ffd971',2.1);
   oval(j%3?'#ffdf62':'#ffefc5',X,Y,3.5+2*K,7.7+2*L,pos-.9)
  }
  up()
 }
}
function ears(M,K){
 // The 11:8 metre of Tidal Semaphore lives in the two arcs of grain.
 const unfurl=span(2.1,6.3)*(1-span(9.5,13.8));
 const part=span(7.45,12.6),sweep=.37*sin(q*.67)+.1*L;
 ground('#211225');
 for(let d of [-1,1]){
  const n=d<0?11:8,a=TAU*(B-(d<0?.54:.8))/n;
  const bend=sin(a)*46+42*sweep;
  const spread=part+.17*unfurl*sin(q*.8);
  const z=1.05-.19*part;
  at(520+53*sin(.88*q)+156*unfurl+d*291*spread,970,d*(.042+.098*part)+.12*sweep,z,z);
  // Panicles have a curving rachis; opposing rows of seeds peel off
  // along its normals. The long, trailing awns cross like wind-blown fire.
  const root=9+bend,tip=518+68*unfurl;
  const body=u=>root+tip*(1+.08*sin(q+d*.34))*u;
  const top=u=>-674-414*u+(684+bend)*u*u-62*L;
  start(-151,120);c.bezierCurveTo(58,-164,root-227,top(0)+174,root,top(0));
  for(let j=1;j<=55;j++)c.lineTo(body(j/55),top(j/55));
  stroke('#100d1c',18);stroke(d<0?straw:'#ff6437',6);
  for(let j=0;j<n;j++){
   const u=(j+.32)/n,X=body(u),Y=top(u);
   const far=72+56*rand(11+j),wind=sin(q*2.4+j*.62+d*.12);
   const length=(.88+.35*sin(j*2.1)+.16*M)*(181+99*sin(u*PI));
   const gust=42*wind+24*sweep+29*sin(a);
   const dx=p=>X+far*sin(p*2.42)+p*gust;
   const dy=p=>Y+length*p*p;
   const strike=pow(.5+.5*cos(a-TAU*u),12);
   start(X,Y);for(let i=1;i<=23;i++)c.lineTo(dx(i/23),dy(i/23));stroke(d>0?'#ea4a22':'#cc7724',3.7);
   for(let i=0;i<10;i++){
    const p=(i+.5)/10,sign=i%2?1:-1;
    const head=d*.11+sign*.51+gust*.004-.16*p;
    const x=dx(p),y=dy(p),bx=x+24*sin(head),by=y+24*cos(head);
    let size=1+.22*strike+.09*H,reach=54+108*strike;
    const g=unfurl*(1+.11*L+H*.037),xx=bx+reach*sin(head)-g*(1247+260*wind+222*p);
    const yy=by+reach*cos(head)+g*(760*sin(u*5.7+q*1.14+d*.19)+560*(p-.5));
    const hot=(j*3+i)%5===1;
    start(x,y);
    c.bezierCurveTo(x+sin(head)*36-g*413,y+cos(head)*69+g*416*wind,
     xx+g*515-14*sign,yy+g*501*sin(u*4-q*1.46+d*.23),xx,yy);
    stroke(hot?pearl:d===1?'#ff4e1b':straw,(hot?3:1.56)+g*2.34+strike*1.87);
    // The seed and its awn never drift apart. At maximum extension
    // each seed pulls into a sharp ochre sliver.
    const S=1-.63*unfurl;
    at(x,y,-head+(PI*.5+head)*g,size);
    start(0,-5);c.bezierCurveTo(-16*S,2,-10*S,31,0,42+g*112);
    c.bezierCurveTo(10*S,31,18*S,3,0,-5);fill(hot?pearl:d>0?'#eb3c10':'#e6a026');
    stroke(black,1.7);up()
   }
  }
  up()
 }
}
window.garden=(ctx,F)=>{
 const schedule=windows[F.id];if(!schedule)return;
 const i=schedule.findIndex(pair=>F.t>=pair[0]&&F.t<pair[1]);if(i<0)return;
 c=ctx;I=i;T=F.t;q=T-schedule[i][0];U=q/(schedule[i][1]-schedule[i][0]);
 A=ease(q/1.34)*ease((schedule[i][1]-T)/1.43);
 if(!A)return;
 B=F.beat;L=F.low||0;H=F.hit||0;
 c.save();c.globalAlpha*=A;
 if(I===1&&+F.id!==24){const scene=+F.id===3?venation:+F.id===19?rosettes:ears;scene(F.mid||0,F.high||0)}
 else if(+F.id===24)passing();else if(+F.id===28)rice();else if(+F.id===3)wind();else rain();
 up()
}
})();
