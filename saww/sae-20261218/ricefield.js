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
// One plate, two registrations. Each contour runs from the bill, round
// the flight feathers and forked tail, and back over the crown. Inside the
// cut the same lines close about the eye, outside they open out into waves.
function murmuration(long){
 const step=(a,b)=>ease((r-a)/(b-a));
 const bell=(a,b,d,e)=>step(a,b)*(1-step(d,e));
 const part=long?step(7.2,11.9):step(4.1,7.2);
 const surge=long?bell(4.8,8.6,9,12.4):bell(3.1,5.32,5.48,7.24);
 const rise=long?step(0,3.8):step(.15,2.32);
 const fade=long?step(18.9,23.4):step(9.04,11.7);

 const alpha=c.globalAlpha;
 const mix=(a,b,k)=>a+(b-a)*k;
 for(let side=0;side<2;side++){
  const dir=side?1:-1, phase=side*part*PI, beat=r*TAU/1.875;
  const reply=S(beat*.5+phase), nod=part*reply;
  const pull=part*(long?54:35)*reply;
  const spread=(long?369:375)+24*C(r*1.37);
  const cx=800+80*S(.76*r)*(1-part)+dir*(spread*part+36*surge)+pull;
  const cy=441+(long?37:25)*S(.79*r)+dir*part*(long?84*C(r*.67):65)+28*nod;
  const theta=(long?.11:-.13)+.13*S(1.37*r+phase)+.09*nod;
  const sx=C(theta),sy=S(theta);
  const size=mix(long?1.06:1.02,long?.642:.676,part)*(1+.043*low+.016*hit+.06*nod);
  const turn=side?1-2*part:1;
  const flap=.76+.23*C(beat*.63+phase)+.045*mid+.035*hit;
  const call=.5+.5*S(beat+phase);
  const ripple=long?bell(11,13,19,22):bell(6,7,9,11);
  const pulse=long?bell(13.3,14.82,15.13,16.7)*(side?0:1)+bell(15.37,16.88,17.2,18.73)*side:0;
  const energy=1-(1-surge)*(1-fade)*rise*(1-.51*pulse);
  for(let j=0;j<103;j++){
   const u=(j+.5)/49, h=min(1,u), outer=max(0,u-1);
   const drift=.11*C(4.4*h+beat*.33+phase)+.025*hi;
   const melt=ease(energy*1.32-.27*h+.11*drift)+.012;
   const fluid=mix(min(1,melt),1,ease(outer*1.8));
   const edge=1-fluid, bend=dir*(1.32+4.72*h)*(.61+.39*C(.86*r+h));
   // Only the registration changes between screens. Relative motion of
   // the two cuts makes the moire, including the tiny rings of the iris.
   const k=h*h, chest=1-pow(1-h,1.52), toe=pow(h,1.4);
   const fe=flap+.024*S(j*.75+phase+r);
   const top=-80-290*fe;
   const eye=201-23*h, ey=-49+6*h;
   const X=(x,a=h)=>mix(eye,x,a),Y=(y,a=h)=>mix(ey,y,a);
   const iris=1-ease(h*5.5);
   const bill=376+38*call*part+15*hi;
   const outline=[
    X(bill,k),Y(-60), // bill tip
    X(290,k),Y(-44),X(269,chest),Y(-29),X(248,chest),Y(-25),
    X(207),Y(31),X(153),Y(58),X(69),Y(65),
    X(-60),Y(102),X(-121),Y(252*fe,toe),X(-332),Y(284*fe,toe),
    X(-210),Y(218*fe,toe),X(-156),Y(96),X(-86),Y(45),
    X(-161),Y(48),X(-269,chest),Y(106),X(-480,chest),Y(145),
    X(-417,chest),Y(103),X(-301),Y(30),X(-233),Y(13),
    X(-320),Y(4),X(-401,chest),Y(-51),X(-496,chest),Y(-91),
    X(-329,chest),Y(-65),X(-182),Y(-40),X(-107),Y(-37),
    X(-146),Y(-131),X(-232),Y(top*.89,toe),X(-337),Y(top,toe),
    X(-146),Y(top+24,toe),X(6),Y(-153),X(86),Y(-86),
    X(137),Y(-60),X(164),Y(-132),X(217),Y(-97),
    X(240),Y(-90),X(250),Y(-78),X(256),Y(-69),
    X(299,k),Y(-67),X(349,k),Y(-63),X(bill,k),Y(-60)
   ];
   const radius=34+u*(long?568:514)+80*surge;
   const shift=(long?-.82:.37)+.26*r+dir*.35+u*.48+S(r*.83+phase)*.37;
   const offset=.13*C(11*u);
   const N=(outline.length-2)/2;
   // Keep the tangent continuous as the cut becomes a wave.
   path();
   for(let m=0;m<N;m++){
    const a=m*TAU/N, wave=r*2.1-4.4*u+phase;
    const rot=shift+a+.18*S(3*a+wave)+.39*surge*C(2*a+u*2+phase);
    const rho=radius*(.91+.18*S(3*a+1.44*u+wave*.27)+.12*C(5*a+wave*.68+u)+dir*.028);
    const wx=1.24*rho*C(rot)+75*S(a*2+wave)+dir*44*S(r+u);
    const wy=.74*rho*S(rot)+62*S(3*a+wave+.56)+dir*21*S(u*3+r);
    const x=mix(outline[m*2],eye+(2+h*98)*C(a),iris);
    const y=mix(outline[m*2+1],ey+(2+h*83)*S(a),iris);
    const wind=S(x*.012-2.74*r+phase+h*2.2);
    const expand=outer*outer*1730;
    const ax=(x*sx-y*sy)*size*turn+expand*C(a)+bend*S(a*2);
    const ay=(x*sy+y*sx)*size+expand*S(a)+bend*C(3*a)+h*(4+8*mid)*wind;
    const w=ripple*edge*(outer+.22*h);
    const px=cx+mix(ax,wx,fluid)+w*47*C(4*a-4*r);
    const py=cy+mix(ay,wy,fluid)+w*47*S(4*a-4*r);
    outline[2*m]=px;outline[2*m+1]=py
   }
   const smooth=fluid*.94;
   for(let k=0;k<2*N;k+=6){
    for(let p=k;p<=k+1;p++){
     const before=(p-2+2*N)%(2*N),after=p+2;
     const tangent=.5*(outline[after]-outline[before]);
     outline[before]=mix(outline[before],outline[p]-tangent,smooth);
     outline[after]=mix(outline[after],outline[p]+tangent,smooth)
    }
   }
   c.moveTo(outline[0],outline[1]);
   outline[2*N]=outline[0];outline[2*N+1]=outline[1];
   for(let k=2;k<2*N;k+=6)c.bezierCurveTo(outline[k],outline[k+1],outline[k+2],outline[k+3],outline[k+4],outline[k+5]);
   c.closePath();
   const rust=j>0&&j<6||j===31||j===32||j===49||j>53&&j%13<2;
   const color=rust?(side?'#ad3520':'#d15b2e'):(side?'#174448':K);
   c.globalAlpha=alpha*(.91-.34*fluid)*(1-.29*ease(outer*3));
   ink(color,mix(rust?1.81:1.07,rust?2.67:1.84,fluid)+.23*low+offset)
  }
 }
 c.globalAlpha=alpha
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
  murmuration(false);surface(.81)
 }else if(i===2){
  for(let j=0;j<4;j++)shoot(56+j*544,1090,.17*S(3*j+t*.5),1.48+.25*j,j%2?D:K,5,j)
 }else{

  murmuration(true);surface(.84)
 }
 done()
};
})();
