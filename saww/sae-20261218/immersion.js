// A standing wave pinches two moving screens into nodes. Keep the
// strand ordering on each screen, letting only their projections cross.
window.saeSilk=function(ctx,time,low,mid,light,paper){
 const {sin,cos}=Math;
 const r=time-(paper?62:16);
 const count=paper?3:4;
 ctx.save();
 ctx.translate(800,450);
 ctx.rotate((paper?-.84:.27)+.12*sin(.34*r));
 for(let j=0;j<count;j++){
  const phase=j*2.31+r*.48, period=paper?646:454+64*cos(j);
  const cx=(j-(count-1)/2)*(paper?577:457)+115*sin(phase);
  const dy=period*(j*.32+.135*sin(phase)+r*(paper ? .068 : -.088));
  const width=(paper?362:267)*(1+.19*cos(phase)+.07*low+.02*light);
  for(let layer=0;layer<2;layer++){
   const flip=layer?1:-1;
   const colors=paper?
    (j===1?['#522618','#ac512b','#2d3731']:['#193736','#294e4a','#131f1c']):
    (j===2?['#448785','#fff0bd','#83edc0']:['#237771','#81f8bc','#d3eed9']);
   const ink=ctx.createLinearGradient(0,-750,0,750);
   colors.forEach((color,i)=>ink.addColorStop(i/2,color));
   ctx.save();
   ctx.globalAlpha*=paper?(layer ? .50 : .76):(layer ? .65 : .88);
   ctx.strokeStyle=ink;ctx.lineWidth=paper?2.25:2.45;
   ctx.beginPath();
   const span=paper?31:26;
   for(let n=-span;n<=span;n++){
    const u=n/span, offset=dy+u*flip*(36+21*sin(phase));
    const wave=width*Math.sin(u*1.28);
    const curl=(74+32*mid)*sin(phase+.8*u)*flip;
    const slope=flip*.066+.06*sin(phase);
    // Half-wave cubic arcs meet tangentially. Each node has a different
    // waist, shared by the two screens at the instant of registration.
    const points=[];
    for(let k=-9;k<=9;k++){
     const y=offset+k*period*.5;
     const base=cx+slope*y+161*sin(y*.003+phase)+curl;
     const dx=slope+.483*cos(y*.003+phase);
     const v=k%2?1:.048+.039*cos(phase+u);
     points.push([base+wave*v+flip*24*cos(phase+k*1.1),y,dx]);
    }
    ctx.moveTo(points[0][0],points[0][1]);
    for(let i=1;i<points.length;i++){
     const [a,b,d]=points[i-1],[x,y,e]=points[i],h=period*.21;
     if(y< -1040 || b>1040){ctx.moveTo(x,y);continue}
     ctx.bezierCurveTo(a+d*h,b+h,x-e*h,y-h,x,y);
    }
   }
   ctx.stroke();ctx.restore();
  }
 }
 ctx.restore()
};
// Glass paddies / pressure / brush. Each setup is cut once. Four lozenges
// at the pitch intervals of D F A G carry the phrase through the edits.
(()=>{
'use strict';
const {sin:s,cos:k,abs:A,floor,PI,sqrt,min,max}=Math, tau=2*PI;
const frac=x=>x-floor(x),rnd=i=>frac(9173.571*s(i*83.427+7)),sat=x=>max(0,min(1,x)),
smooth=x=>(x=sat(x),x*x*(3-2*x)),mix=(a,b,v)=>a+(b-a)*v;
const N='#020d1b',P='#e7fbec',V='#5838dc',J='#082a58',G='#08ccbc',AQUA='#72fff3',MAG='#fc4a90',
B='#00102a',BL='#123dff',WH='#fff4c9',Y='#ffa822',KA='#0a0a0a',AC='#91ff9c',BE='#f5f1d8',SUN='#ff652b';
const notes=[0,3,7,5],when=[0,.75,1.875,2.25];
let c,t,q,r,m,h,L,M,Bt,th,Song,D;
function at(x=0,y=0,a=0,z=1,sy=z){c.save();c.translate(x,y);if(a)c.rotate(a);if(z!=1||sy!=1)c.scale(z,sy)}
function pop(){c.restore()}
function grad(a,b,d,e,...colors){
 const f=c.createLinearGradient(a,b,d,e);
 colors.forEach((x,i)=>f.addColorStop(i/(colors.length-1),x));return f
}
function rect(x,y,w,u,col){c.fillStyle=col;c.fillRect(x,y,w,u)}
function bg(...cols){rect(-805,-455,1610,910,cols.length===1?cols[0]:grad(-110,-450,110,450,...cols))}
function path(){c.beginPath()}
function fill(col){c.fillStyle=col;c.fill()}
function ink(col,w=1){c.strokeStyle=col;c.lineWidth=w;c.stroke()}
function line(x,y,u,v){c.moveTo(x,y);c.lineTo(u,v)}
function shape(col,x,y,...p){path();c.moveTo(x,y);for(let i=0;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);c.closePath();fill(col)}
function gem(x,y,w,d,col){shape(col,x-w,y,x,y-d,x+w,y,x,y+d)}
function flash(x,y,u,col){shape(col,x-u,y,x-4,y-3,x,y-u*.36,x+3,y-3,x+u,y,x+4,y+3,x,y+u*.31,x-4,y+3)}
function quartet(x,y,n,col,angle=0){
 at(x,y,angle,n);
 for(let i=0;i<4;i++){
  const z=1+.67*Math.exp(-4*frac((r-when[i])/3));
  let xx=i*30-45,yy=17-4.7*notes[i];
  shape(col,xx-10*z,yy+4,xx+4*z,yy-9*z,xx+10*z,yy-4,xx-4*z,yy+9*z);
 }
 pop()
}
function specks(count,col,speed=1){
 path();for(let i=0;i<count;i++){
  let a=rnd(i+7),x=frac(rnd(i+23)+r*speed*a*.026)*1640-820,y=frac(rnd(i+15)-speed*r*a*.022)*960-480;
  c.rect(x,y,1+a*3,1+a*speed*5)
 }fill(col)
}
// I. Aerial terraces fold upwards into a suspended instrument.
function field(){
 bg(N,J,N);let theta=.14-.36*q;
 at(0,-48,theta,1.4+.44*q);
 for(const sign of [-1,1]){
  at(0,0,0,1,sign);
  for(let j=0;j<14;j++){
   let v=frac((j+r*.7)/14),w=v+1/14;
   let a=19+610*v*v*v,b=19+610*w*w*w;
   if(a>502)continue;
   let shift=.45*s(t*.3)+rnd(floor(j+r*.7)-j+17)*.025;
   for(let i=-12;i<12;i++){
    let u=(i+shift)*.39,x=u*(a+148),y=u*(b+148);
    if(A(x)>950)continue;
    const col=[J,'#125688','#126592','#142d5a','#0d6a79',V][floor(rnd(i*103+j+481)*6)];
    shape(col,x,a,y,b-2,y+.377*(b+148),b-2,x+.377*(a+148),a);
    if((i+j)%4===0)shape(G,x,a,y,b-.3,y+3,b-.3,x+1,a)
   }
  }
  shape(grad(-645,0,653,0,J,AQUA,P,V),-750,12,750,12,676,18,-644,18);pop()
 }
 for(let i=0;i<4;i++){
  let x=(i-1.5)*188, y=48+18*notes[i]+15*s(t*.85+i);
  rect(x-2,-y,5,2*y,P);flash(x,y,74*(1+th),P);gem(x,-y,15,25,MAG)
 }
 pop()
}
function mallets(){
 bg('#062640',N,'#04142b');
 const chrome=grad(-62,0,62,0,'#084965',AQUA,'#a2fdf6',V,J);
 at(36,-67,mix(-.62,-.02,q),1+.56*s(q*PI));
 for(let i=-7;i<=7;i++){
  let j=(i+8)%4,z=frac((r-when[j])/3),bounce=Math.exp(-8*z),x=i*139,y=notes[j]*-34+181;
  at(x,y+23*bounce,.055*s(t+i));
  rect(-60,-652,120,639,chrome);
  rect(-43,-308-71*s(i),3,276,P);
  shape(MAG,-60,-14,60,-14,38,4,-51,4);
  rect(-1,106-103*bounce,3,700,G);
  gem(0,97-100*bounce,42,62,P);gem(-8,84-100*bounce,22,33,AQUA);
  if(z<.21)flash(0,0,bounce*156,WH);
  pop()
 }
 pop()
}
function refraction(){
 bg(N);
 let angle=mix(-.41,.29,q);
 at(0,0,angle);
 for(let i=4;i>=0;i--){
  let a=1-i*.154;
  at(65*i-184,22-i*8,i*.24-t*.11,a);
  shape(grad(0,-355,0,310,'#bcfeff',V,J,N),-483,320,0,-464,483,320);
  shape(N,-466,305,0,-435,463,305);
  shape(grad(-450,0,433,0,AQUA,N,G),-446,298,0,-418,-18,275);
  pop()
 }
 for(let i=0;i<31;i++){
  let y=i*1.75-28, xx=100+412*Math.sin(i*.25+t)*.19;
  path();line(-1024,y,-247,y);c.lineTo(xx,y+61*k(t*.64));c.lineTo(1044,y*17+91*s(t*.64));ink([P,MAG,AQUA,V][i%4],i%3===1?6:1.3)
 }
 flash(-247,0,133+143*h,P);pop()
}

function rake(){
 bg('#810b59',MAG,'#462587');
 for(let layer=0;layer<4;layer++){
  let z=layer+1;
  path();
  for(let i=0;i<32;i++){
   let x=frac(i/32+t*z*.022)*2600-1300,y=245-248*z*rnd(i*23+layer),j=101*s(i+t*.53+z),w=z*4;
   c.moveTo(x,548);c.quadraticCurveTo(x-84+j,y+153,x+2*j,y);
   c.quadraticCurveTo(x-66+j+w,y+196,x+w,548);
   if(i%4===1){for(let l=0;l<7;l++){
    let yy=y+23*l,xx=x+j*2-(j+80)*l*.1;
    c.moveTo(xx,yy);c.quadraticCurveTo(xx-4-w,yy-24,xx-43,yy-24);c.quadraticCurveTo(xx-10,yy-8,xx,yy+10)
   }}
  }
  fill([V,J,N,'#000b16'][layer]);
  if(layer===1)quartet(154-403*q,-61,4,P,.2)
 }specks(86,AQUA)
}
function scatter(){
 bg(J,'#133556',N);
 let contact=smooth(q*2.4),boom=smooth((q-.41)/.46);
 for(let j=0;j<5;j++){
  let col=[AQUA,G,V,MAG,P][j];
  path();
  for(let i=0;i<34;i++){
   let id=i*103+j,d=rnd(id+7),a=rnd(id)*tau+q*(j%2-.5);
   let x=(j%2?-1:1)*((1-contact)*(218+542*d))+k(a)*boom*1290*d;
   let y=(1-contact)*(rnd(id+76)-.5)*703+s(a)*boom*790*d;
   let u=27+105*d,w=6+17*L+29*rnd(id+89);
   c.moveTo(x,y);c.lineTo(x+u*k(a),y+u*s(a));c.lineTo(x-w*k(a+.72),y+w*s(a+.72));c.closePath()
  }
  fill(col)
 }
 flash(0,0,650*contact*(1-boom),P)
}
function flood(){
 bg(N);
 let rot=-.48+.82*q;
 at(0,0,rot,1.5);
 for(let j=0;j<12;j++){
  let x=-880+j*168+58*s(t*.48),y=201*s(.82*t+j*.81);
  rect(x,-621,161,1242,j%2?'#17439a':J);
  rect(x+8,y-179,146,358,grad(x,y-172,x,y+180,'#251866',AQUA,V));
  path();for(let i=0;i<19;i++){
   let a=frac(t*.18+i/19)*330-163;
   line(x+9,y+a,x+146,y+a)
  }ink(N,3.8);
  if(j%3===0)gem(x+80,y,75,172,N)
 }
 quartet(23,28,5.6,P,-rot*.6);pop()
}

function collide(){
 bg('#0a0421','#131548',N);at(0,0,s(q*PI)*.68-.4);
 for(let j=0;j<2;j++){
  at(0,0,0,1,j?-1:1);
  for(let l=0;l<3;l++){
   path();for(let i=0;i<10;i++){
    let d=i*10+l*27;
    for(let n=0;n<=51;n++){
     let x=-1110+n*44;
     let y=28+d+105*Math.cos(.008*x+t*.91+i*.23)+128*s(.006*x-t+d*.011)+98*M*s(.017*x-t*3);
     if(n)c.lineTo(x,y);else c.moveTo(x,y)
    }
   }
   ink([P,G,V][l],l+1)
  }
  pop()
 }
 for(let n=0;n<4;n++)flash(530*s(t*.65+n*2),0,31+130*h+33*s(n+t),MAG);pop()
}
function pane(){
 bg(J,V,'#32155b');
 for(let j=0;j<6;j++){
  const turn=r*.2+j*.16,scale=1.41-.19*j;
  at(10+251*s(r*.25),80*k(q*PI),turn,scale);
  shape(grad(-575,0,518,0,'#7050ec',N,J,AQUA),-511,63,-113,-413,509,-47,92,395);
  shape(grad(0,-321,0,412,AQUA,MAG,V),-511,63,-113,-413,96,-25,92,395);
  shape(grad(-90,0,438,0,J,G,N),-511,63,96,-25,509,-47,92,395);
  path();line(-511,63,96,-25);c.lineTo(-113,-413);ink('#bcfeff',2);
  pop()
 }
 quartet(10+251*s(r*.25),80*k(q*PI),1.65,P)
}
function suspension(){
 bg(AQUA,'#087aa4',J);
 path();for(let i=0;i<72;i++){let x=rnd(i)*2200-1100,y=frac(rnd(i+47)+t*.16)*1280-720;
 line(x,y,x+18,y+137)}ink(P,1.3);
 for(let j=0;j<17;j++){
  let x=frac(rnd(j+70)+r*.014)*1910-951;
  let y=391*s(j*.92+r*.52);
  at(x,y,k(j+r*.65)*.46,.71+1.12*rnd(j+88));
  shape(j%3===0?MAG:N,-15,-111,29,-74,21,56,-31,144);
  shape(j%3?V:P,-15,-111,-31,144,-48,11);
  pop()
 }
}
function waterfall(){
 bg(N);at(0,0,-.185,1.27);
 for(let i=0;i<32;i++){
  let x=-924+i*61,y=frac(r*.28+rnd(i))*1770-890;
  rect(x,-560,57,1120,i%5?J:V);
  rect(x,-560,57,560+y,i%4===0?P:G);
  rect(x,y-12,57,14,MAG);rect(x+10,y,2,783,P);
 }
 pop()
}
// II. A perspective box made from two planes and a key face.
function slab(x,y,w,u,X,Y,top,side,face){
 shape(side,x+w,y,x+w+X,y+Y,x+w+X,y+Y+u,x+w,y+u);
 shape(top,x,y,x+X,y+Y,x+w+X,y+Y,x+w,y);
 rect(x,y,w,u,face)
}
function esc(){
 bg('#020e32',BL,'#083391');at(86,0,r*.084-.6,1.35);
 for(let j=0;j<2;j++){
  at(0,0,j*PI);
  for(let i=9;i>=-10;i--){
   let x=(i-frac(Bt*.25))*112,y=-78-.52*x+78*s(x*.008+r*.92);
   slab(x,y,108,46,174,-94,(i+floor(Bt*.25))%4?WH:Y,'#123892',B);
   rect(x+3,y+12,97,3,AQUA)
  }
  pop()
 }
 pop()
}
function dive(){
 bg(B);
 let x=516*s(.37*t),y=236*k(.51*t);at(x,y,.6*s(r*.26));
 for(let j=17;j>=0;j--){
  let u=frac((j+r*2.7)/18),size=1.43/(1.56-u*1.52);
  at(0,0,u*.65,size);
  for(let a=0;a<4;a++){
   c.rotate(PI*.5);
   slab(46,-78,19,144,24,11,WH,j%3?BL:Y,j%3?J:B)
  }
  pop()
 }
 quartet(0,0,.36,WH);pop()
}
function organ(){
 bg(B,'#052889',BL);
 for(let n=0;n<3;n++){
  at(-121+n*43,223-119*n,-.26,1+n*.26);
  for(let i=-8;i<11;i++){
   let x=112*i-84*frac(t*.15),ht=70+79*s(.6*t+i)+358*pow1(i+n);
   slab(x,161-ht,98,900,66,-64,Y,n%2?BL:J,B);
   rect(x,161-ht,4,738,AQUA)
  }
  pop()
 }
}
function pow1(i){return (1+k(.8*i+t*.82))/2}
function ribs(){
 bg(Y,'#ba361b','#200c35');
 for(let i=18;i>=0;i--){
  let a=(i-8)*83,angle=s(i*.32+t*.69),w=75;
  at(a,0,angle*.5);
  slab(-35,-472,w,974,-155,123,B,J,i%3===1?WH:BL);pop()
 }
 quartet(25*s(t),0,4,KA)
}
function impact(){
 bg(Y);
 at(0,0,t*.11,1);
 let z=1+8*smooth(q*1.8);
 for(let i=0;i<94;i++){
  let x=(rnd(i+13)-.5)*284*z,y=(rnd(i+77)-.5)*255*z;
  at(x,y,rnd(37+i)*r,rnd(i+5)*1.63+.165);
  slab(-41,-66,82,131,18,-18,P,BL,i%5?KA:WH);
  pop()
 }
 quartet(0,0,1+4*smooth(q),BL)
 pop()
}

// II, bars 41–56. A pair of overlapping surfaces comes from the original
// four note heads. Let the last half beat clear before the orange downbeat.
function hold(){
 bg('#00112d');
 const open=smooth((r-4)/10),gather=smooth((r-16)/12),pull=smooth((r-26)/5.75);
 const space=1-pull,spread=space*(81+145*open-79*gather);
 const turn=.12*s(.35*r)*open+.41*gather*space;
 const xs=[],ys=[];
 for(let i=0;i<4;i++){
  xs[i]=(i-1.5)*spread;
  ys[i]=space*((notes[i]-3)*(28+17*open-31*gather)+28*s(.51*r+i)*open);
 }
 at(0,0,turn);
 c.globalAlpha=space*(1-.65*open);
 for(let i=0;i<4;i++)rect(xs[i]-1,-600,2,1200,J);
 let w=430*space;
 path();line(-w,0,w,0);ink(AQUA,1.4);
 // The first two phrases are struck by vibraphone, then by piano.
 for(let j=0;j<2;j++)for(let i=0;i<4;i++){
  let age=r-(j?7.25+.5*when[i]:1.75+1.75*when[i]);
  if(age<0||age>=9)continue;
  let radius=15+age*(j?92:63);
  c.globalAlpha=(j?.41:.63)*smooth(age*7)*(1-smooth(age/9));
  path();c.ellipse(xs[i],ys[i],radius,radius*(.38+.16*open),0,0,tau);ink(j?P:AQUA,2);
 }
 // Ripples register as two fine plates. As they approach each other the
 // changing intersection pattern supplies the motion, with no flash cuts.
 const rise=smooth((r-12)/8);
 if(rise>0){
  const travel=(r-12)*.38+3*gather+12*pull;
  for(let j=0;j<2;j++){
   let sign=j*2-1;
   at(xs[j*3]*(1-.83*gather),ys[j*3],sign*(.05+.12*gather),1,.46+.34*gather);
   for(let n=0;n<39;n++){
    let a=frac((n+travel)/39);
    let radius=(17+1180*a)*(1-.94*pull);
    c.globalAlpha=(.29+.42*gather+.1*M)*rise*space*smooth(a*15)*smooth((1-a)*4);
    path();c.arc(0,0,radius,0,tau);
    ink(j?AQUA:a<.58*pull?Y:BL,2.6+1.4*gather);
   }
   pop()
  }
 }
 c.globalAlpha=1;
 for(let i=0;i<4;i++){
  let accent=smooth((r-20)/7)*space*Math.exp(-5*frac((r-when[i])*.5));
  gem(xs[i],ys[i],9+10*m*space+11*accent,15+27*m*space+19*accent,WH)
 }
 pop()
}
function gate(){
 bg(WH);
 let e=.6+.39*s(.67*r);
 for(let j=0;j<2;j++){
  at(0,0,PI*j);
  for(let i=-9;i<10;i++){
   let y=55+(1+s(i*.32+t*.86))*168*e;
   slab(i*92,y,90,650,179,-65,B,BL,i%3?J:B);
   rect(i*92,y,5,540,Y)
  }
  pop()
 }
 quartet(0,0,2.8,B,.08*s(r))
}
function spiral(){
 bg('#2131b0',B);
 at(153*s(t*.31),0,r*.21);
 for(let i=0;i<54;i++){
  let a=i*.33+1.4*r,z=.14+i/25;
  at(k(a)*170*z,s(a)*146*z,a+.31,z);
  slab(0,-16,151,31,28,-19,i%4?WH:Y,J,BL);pop()
 }
 pop()
}
function fold(){
 bg('#01081c',J,BL);
 at(0,0,s(t*.59)*.7);
 for(let j=0;j<27;j++){
  const x=(j-13)*72,g=x*.003+r,y=194*k(g),z=186*s(g);
  shape(j%3?P:Y,x,-y,x+67,-y,x+61+z,155+y,x+z,155+y);
  shape(B,x+67,-y,x+61+z,155+y,x+66+z,184+y,x+71,22-y)
 }
 pop()
}
function trench(){
 bg(N,BL,B);
 let x=740*k(.24*r);
 for(let i=0;i<39;i++){
  let a=frac(i/39+.39*q);
  let y=-385+850*a*a,wt=a*1121+35;
  shape(i%5===0?Y:B,x*.13-wt,y,x*.13+wt,y,x*.13+wt+26,y+7+31*a,x*.13-wt-26,y+7+31*a);
  rect(x*.13-22,y,40,2+a*4,P)
 }
}
function lattice(){
 bg(B);
 for(let i=0;i<12;i++){
  at(0,0,i*.147+q*PI*.51);
  let x=172*s(i*.75+r*.62);
  rect(x-56,-950,114,1900,i%3?BL:Y);
  rect(x+36,-950,18,1900,B);pop()
 }
 quartet(0,0,3,WH)
}
// III. One fast stroke, then its split bristles. No texture buffers.
function brush(x,y,a,len,w,bow,col){
 at(x,y,a,len,w);path();c.moveTo(0,.05);
 c.bezierCurveTo(.18,-.85+bow,.52,.35+bow,1,0);
 c.bezierCurveTo(.61,-.12+bow,.21,.83+bow,0,.05);fill(col);
 path();
 for(let i=0;i<17;i++){
  const j=rnd(i)*1.36-.68,v=.72+.4*rnd(i+15);
  c.moveTo(0,.31*j);c.bezierCurveTo(.13,bow+j,.56,bow-.31*j,v,.47*j)
 }ink(col,.013);
 pop()
}
function spray(x,y,angle,w,col){
 path();
 const z=k(angle),v=s(angle);
 for(let j=0;j<119;j++){
  const u=rnd(j+97),d=(rnd(j+16)-.5)*u*w,a=u*w*1.42,X=x+a*z-d*v,Y=y+a*v+d*z,m=1+9*rnd(873+j)*(1-u);
  line(X,Y,X+z*m*4,Y+v*m*4);c.lineTo(X+m*v,Y-z*m)
 }fill(col)
}
function runoff(){
 bg(AC);
 let f=-.58+.4*s(t*.3);
 for(let j=0;j<6;j++){
  brush(-891,99*j-150,f,2080,155,.98*s(t*.56+j*.27),j%2?KA:'#006443')
 }
 spray(-231,-43,f,763,KA);quartet(-360+655*q,-43+44*k(t),2.67,BE,f)
}
function bamboo(){
 bg('#020f17','#0a2426','#030d15');
 c.translate(-800,-450);window.saeSilk(c,t,L,M,m,false)
}
function strings(){
 bg(BE);
 at(0,0,.49-.7*q);
 for(let j=0;j<3;j++){
  path();
  for(let i=0;i<27;i++){
   let x=(i-13)*63,v=k(i*.13+r*1.7),bend=(156+136*h)*v;
   c.moveTo(x+122*(j-1),-972);
   c.bezierCurveTo(x-bend*j,-126,x+bend*(2+j),125,x+42*k(i),987)
  }
  ink(['#05c689',KA,SUN][j],j===1?12:4)
 }
 pop();quartet(0,0,3,KA)
}
function kanji(){
 bg(AC);
 at(29,0,-.23+.5*s(q*PI));
 let n=2+floor(14*q);
 for(let j=0;j<n;j++){
  let x=rnd(j+.4)*867-420,y=rnd(53+j)*632-318,a=[-.12,1.65,.65,2.5][j%4];
  brush(x,y,a,381+574*rnd(j+1),50+rnd(j+5)*201,s(j+r*.32)*.73,KA)
 }
 spray(71,-93,-.43,522,KA);pop()
}
function needles(){
 bg(KA);
 at(192*k(t*.57),84*s(t*.82),t*.27);
 for(let i=0;i<95;i++){
  let a=rnd(i)*tau,dist=frac(rnd(i+55)+r*(.16+.06*rnd(i)));
  at(0,0,a);
  let x=39+1102*dist*dist;
  shape(i%7?AC:BE,x,0,x+132*dist,44*dist,x+295*dist,16*dist);
  pop()
 }
 quartet(0,0,.69,BE);pop()
}
function scroll(){
 bg(BE);
 for(let j=0;j<9;j++){
  let x=frac(q*.58+j/9)*2070-1035;
  rect(x-76,-458,154,928,j%2?KA:AC);
  path();
  for(let i=0;i<86;i++){
   let y=frac(i/86+r*.098*(j%2?1:-1))*970-489;
   let w=9+63*(.47+.49*s(i*.33+j+t));
   line(x-w,y,x+w,y)
  }
  ink(j%2?BE:KA,2.83)
 }
 brush(-612,118,-.3,1440,146,.68*s(t),SUN)
}
function whirl(){
 bg(AC);let x=s(t*.39)*365,y=s(t*.76)*112;
 for(let i=0;i<14;i++){
  let z=frac((i+r*1.4)/14),a=z*9.42-t*.72,d=54+z*z*1167;
  brush(x+d*k(a),y+d*s(a),a+2.15,65+1.23*d,52+218*z,1.27,i%5?KA:BE)
 }
 spray(x,y,t*1.53,412,KA);
}
function cuts(){
 bg(KA);
 at(0,0,-.22+s(.21*r)*.57);
 for(let i=-11;i<=11;i++){
  path();let x=i*132-60,y=s(i*.8+r*.72)*480;
  c.moveTo(x,y);c.quadraticCurveTo(x-112,y+381,x+113,835);
  c.lineTo(x+155,892);c.quadraticCurveTo(x-42,y+425,x,y);fill(i%2?AC:BE);
  rect(x-5,y-1068,4,1045,AC)
 }pop()
}
function velocity(){
 bg(SUN);
 for(let i=0;i<9;i++){
  let a=frac(t*.33+i*.145),x=-1400+a*2640,y=620*rnd(i+26)-301;
  brush(x,y,-.38,1186,95+22*i,.34*k(t+i),i%4===1?BE:KA)
 }
 spray(-250,129,-.35,744,BE);
}
function ground(){
 bg('#09493e',KA);
 for(let j=0;j<21;j++){
  const y=(j-10)*46,z=1+.12*A(j-10);
  path();
  for(let i=0;i<57;i++){
   const x=(i-28)*36,y1=y+73*s(.012*x/z+j*.69+t*.53)+86*s(x*.008+j*.14-t*.18);
   if(i)c.lineTo(x,y1);else c.moveTo(x,y1)
  }
  ink(j%3?AC:BE,j%4===1?8:2)
 }
 quartet(88*k(t),22*s(t*.66),1+.21*M,SUN)
}
function reprise(){
 bg(KA);
 for(let j=0;j<4;j++){
  let x=239*(j-1.5),xx=x+67*k(.34*r+j),yy=158-42*notes[j]+24*s(.76*t+j);
  let appear=smooth((r-when[j]*2)*.63);
  if(!appear)continue;
  let e=1-.75*smooth(q*2-1);
  shape(grad(x,yy-259,x,yy+148,KA,AC,N),xx,yy-313*e,xx+78*e,yy,xx,yy+288*e,xx-78*e,yy);
  gem(xx,yy,33*appear,11*appear,P);flash(xx,yy,151*Math.exp(-4*frac((r-when[j])/6)),P)
 }
}
function coda(){
 bg(N);
 let y=451*smooth(1-q);
 for(let i=0;i<4;i++){
  let x=(i-1.5)*(158-117*q),v=(17-4.7*notes[i])*(6-5*q);
  brush(x,-420,1.571,1152*y/451+.15,65-42*q,1.34*s(i+t),i%2?AC:BE);
  gem(x,v,35-19*q,16-7*q,P)
 }
}
// Bars are contiguous across track switches. Each shot has its own camera,
// with a second angle cut on a subdivision instead of a repeating transition.
function shutter(){
 bg('#061124');
 at(0,0,.46-.92*q);
 for(let j=0;j<4;j++){
  let x=(j-1.5)*304,y=257*k(r*.62+when[j]);
  let c0=grad(x-100,0,x+135,0,J,G,P,V);
  shape(c0,x-117,-900,x+110,-900,x+109,y-13,x-118,y-130);
  shape(c0,x-117,y+13,x+110,y+130,x+109,900,x-118,900);
  gem(x,y,46,24,MAG);flash(x,y,(1+h)*73,P)
 }pop()
}
function lace(){
 bg(BL,B);
 for(let i=0;i<32;i++){
  let a=i*.27+t*.44;
  let x=551*k(a),y=i*37-544;
  shape(i%4?AC:Y,x,y,x+181,y,x*.4+294,y+264,x*.4+255,y+266);
  shape(KA,x,y,x*.4+255,y+266,x*.4+224,y+267,x-16,y+6);
 }
 quartet(0,0,1.7,WH)
}
function breakwater(){
 bg('#210629',V,MAG);
 for(let i=0;i<17;i++){
  let x=107*(i-8),u=x*.003+r*.85,y=142*s(u),d=113*k(u*2.2);
  shape(i%3?J:AQUA,x,y-6,x+50,y+d,x+71,500,x-63,573);
  shape(i%3?N:V,x+50,y+d,x+70,y+d-28,x+94,532,x+71,500);
  path();line(x,y-6,x+50,y+d);ink(P,4)
 }
 quartet(-335+q*623,-206,1.7,P)
}
const story={
 9:[[16,field],[32,mallets],[48,refraction],[64,rake],[80,scatter],[96,flood],[116,collide],[132,pane],[152,suspension],[172,waterfall],[188,breakwater],[208,shutter]],
 16:[[16,esc],[32,dive],[48,organ],[64,ribs],[80,trench],[112,hold],[116,impact],[120,gate],[136,spiral],[156,fold],[172,lattice],[192,lace]],
 20:[[16,runoff],[32,bamboo],[52,strings],[72,kanji],[88,needles],[108,scroll],[124,whirl],[144,cuts],[160,velocity],[188,ground],[200,reprise],[220,coda]]
};
window.immersion=(ctx,F)=>{
 c=ctx;Song=+F.id;t=F.t;Bt=t*2;
 let a=story[Song],i=0;
 while(i<a.length-1&&t>=a[i][0])i++;
 let [end,fn]=a[i],start=i?a[i-1][0]:0;
 D=end-start;r=t-start;q=sat(r/D);L=F.low;M=F.mid;m=F.high;h=F.hit;th=Math.exp(-9*frac(Bt));
 let key=i+Song*35,u=frac(r/8),lock=fn===hold||fn===coda||fn===impact;
 let cut=lock?0:smooth((r-7.86)*5)*smooth((D-r-1)*1.85);
 let z=1+(lock?0:(.023*L+.019*h+.011*th)+.167*q+cut*(.24+.54*rnd(key)));
 at(800,450,0,z);
 c.translate((rnd(411+key)-.5)*443*cut,(rnd(388+key)-.5)*269*cut);
 fn();pop()
};
})();
