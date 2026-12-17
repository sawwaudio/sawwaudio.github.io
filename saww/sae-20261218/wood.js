/* SAE 2026.12.18 · Wood. Single-frame print plates in a moving camera. */
(()=>{
'use strict';
const {sin,cos,PI,abs,floor,pow,min,max,sqrt}=Math,TAU=2*PI;
const ink='#071722',blue='#103345',lake='#156071',jade='#56bcb3',fog='#a0d3be',bone='#ffedc4',amber='#ffb240',sun='#ff421d',blood='#a11d13',snow='#fff6db';
let c,t,f,p,w,v,a,h,m,l,b,k;
const clamp=x=>max(0,min(1,x)),smooth=x=>(x=clamp(x),x*x*(3-2*x)),mod=(x,n)=>x-floor(x/n)*n;
const R=i=>mod(sin(i*37.175+177.3)*3924.6523,1);
function push(x=0,y=0,r=0,s=1,z=s){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||z!==1)c.scale(s,z)}
function pop(){c.restore()}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function paint(col){c.fillStyle=col;c.fill()}
function pen(col,n=1){c.lineWidth=n;c.strokeStyle=col;c.stroke()}
function path(){c.beginPath()}
function M(x,y){c.moveTo(x,y)}function L(x,y){c.lineTo(x,y)}
function C(...q){c.bezierCurveTo(...q)}
function disk(x,y,r,col,ry=r){if(r<=0||ry<=0)return;path();c.ellipse(x,y,r,ry,0,0,TAU);paint(col)}
function ramp(y,z,...cs){let g=c.createLinearGradient(0,y,0,z);cs.forEach((x,i)=>g.addColorStop(i/(cs.length-1),x));return g}
function sky(...cs){rect(-90,-90,1780,1080,ramp(0,900,...cs))}
function lamp(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col+'95');g.addColorStop(.35,col+'34');g.addColorStop(1,col+'00');rect(x-r,y-r,2*r,2*r,g)}
function pear(x,y,r,angle=0){push(x,y,angle,r/50);lamp(0,0,130,sun);path();M(-5,-98);C(4,-28,57,-19,42,22);C(26,67,-50,60,-46,1);C(-43,-31,-10,-54,-5,-98);paint(sun);path();M(-5,-88);C(-6,-47,-70,11,-18,36);C(-46,-1,-5,-35,-5,-88);paint(amber);disk(-21,2,4,bone,8);pop()}
function motes(count=70,dir=1,col=bone){path();for(let i=0;i<count;i++){
 let q=R(i),x=mod(1800*R(i+388)+dir*t*13*(1+3*q)+28*cos(t*.4+i),1800)-100,y=mod(1200*R(i-134)-t*16*q+39*sin(i*9+t*.66),1200)-150,r=(.4+q*2.8)*(.67+.3*cos(t*2+i)+.37*h);M(x,y);L(x+r*1.4,y-r);L(x+r,y+r);L(x-r,y+r*.4)
}paint(col+'a0')}
const bark=[];
function trunk(i,base,grain,mark){
 let slot=mod(i,9);
 if(!bark[slot]){
 let edge=new Path2D(),lines=new Path2D(),fine=new Path2D(),cracks=new Path2D();
 let x0=slot*55;
 for(let j=0;j<=45;j++){
 let q=j/45,y=-300+q*1550,x=13*sin(4*q+slot)+7*sin(19*q+slot),r=51+47*q+q**22*52;
 edge.lineTo(-r+x+7*R(j+x0),y)}
 for(let j=45;j>=0;j--){
 let q=j/45,y=-300+q*1550,x=13*sin(4*q+slot)+7*sin(19*q+slot),r=51+47*q+q**22*52;edge.lineTo(r+x-8*R(j+43+x0),y)}
 edge.closePath();
 let eye=120+750*R(slot+1),ex=(R(slot+7)-.5)*52;
 for(let j=-19;j<=19;j++){
 let d=j*4+R(j+x0)*2.8-ex,ref=j%5?fine:lines;
 for(let ii=0;ii<=60;ii++){
 let y=ii*25-300,q=y/1500,y0=(y-eye)/130;
 let x=ex+d*(.82+.45*q)+21*sin(4*q+slot)+6*sin(14*q+j*.13)+1.7*sin(22*q+j)+Math.sign(d)*38/(1+y0*y0+d*d/500);
 if(!ii||R(100*j+ii)<.102)ref.moveTo(x,y);else ref.lineTo(x,y)
 }}
 for(let j=1;j<=8;j++)fine.ellipse(ex+18*sin(4*eye/1500+slot),eye,j*4,j*17,0,0,TAU);
 for(let j=0;j<70;j++){let x=R(j+x0)*164-82,y=1400*R(j+x0+98)-230;cracks.moveTo(x,y);cracks.lineTo(x+2,y+22+R(j)*32)}
 bark[slot]=[edge,lines,fine,cracks]}
 let [e,n,o,z]=bark[slot];c.fillStyle=base;c.fill(e);c.save();c.clip(e);c.strokeStyle=grain;c.lineWidth=2;c.stroke(o);c.lineWidth=5;c.stroke(n);c.strokeStyle=mark;c.lineWidth=1.4;c.stroke(z);pop()
}
function forest(s,side=1){
 let flash=s%3===1,night=s%3===0;
 sky(...(night?[ink,lake,jade]:flash?[amber,sun,blood]:[bone,fog,lake]));
 let body=night?bone:flash?bone:sun,xx=side>0?1160-430*p:380+450*p,yy=260+99*sin(w*4);
 lamp(xx,yy,612,body);disk(xx,yy,170+48*w+4*l,body);
 for(let layer=0;layer<4;layer++){
 let sp=[126,265,455,1030][layer],z=[.33,.69,1.12,2.14][layer],dist=(v*78+270*w)*(.25+z*z)*side,
 tone=(night?[lake,blue,'#0a2330','#040e17']:flash?['#ce431c','#91200d','#511813',ink]:['#78a897',lake,blue,ink])[layer];
 if(layer===3){
  let x=800+536*sin(v*.41+s),y=483+126*sin(v*.85)+48*cos(v*1.91);
  for(let i=0;i<16;i++){let u=v-.021*i;disk(800+536*sin(u*.41+s),483+126*sin(u*.85)+48*cos(u*1.91),2+6*(1-i/16),amber+'94')}
  pear(x,y,16+7*a,1.5*cos(v*.41+s));motes(96,-side)
 }
 let index=floor(dist/sp);
 for(let j=-1;j<2+1600/sp;j++){let i=j+index+63*layer,x=j*sp-mod(dist,sp)+sp*(R(i)-.5)*.73;
 if(x< -230||x>1830)continue;
 push(x,-33+cos(i)*75,(R(i+41)-.5)*.17+.04*sin(w*3),z*(.58+.65*R(i)),1.13);
 if(layer===0)rect(-41,-350,82,1650,tone);else trunk(i,tone,night?'#35778851':flash?'#ffbd5640':'#75a78f50',bone+'3a');pop()}
 if(layer===1)rect(0,435,1600,465,ramp(435,900,'#ffffff00',flash?'#ff791946':'#fff7bb45'))
 }}
function feather(x,y,len,bend,col){
 path();M(x,y);C(x+.28*len,y+bend*.04,x+.74*len,y+bend*.51,x+len,y+bend);C(x+.63*len,y+bend*.74+len*.15,x+.16*len,y+len*.18,x,y);paint(col)
}
function bird(x,y,z,phase,clr=bone,tilt=0){
 push(x,y,tilt,z);
 let up=sin(phase),out=sin(phase-.83);
 for(let side of [-1,1]){
  if(side===1){
   path();M(-35,-2);L(-173,-12);L(-41,4);M(-48,2);L(-166,6);L(-100,8);L(-23,7);paint(ink);
   path();M(-105,-9);C(-44,-8,-16,-26,28,-8);C(72,7,60,-32,98,-29);L(111,-21);C(81,-28,75,8,32,9);C(-6,16,-42,15,-105,-9);if(clr===bone)pen(ink,3.2);paint(clr);
   path();M(100,-27);L(162,-24);L(101,-20);paint(ink);
   disk(97,-27,9,sun,5);disk(104,-24,2,ink);
  }
  let n=side===1?1:.78;
  push(-6,1,0,n,n);let dx=side===1?10:57,dy=-83*up-20,px=dx-91,py=dy-43*out;
  let fill=side===1?clr:clr===bone?'#c2bca4':lake;
  path();M(-39,2);C(-45,dy*.5,dx-32,dy,px,py);L(dx,dy);C(dx+17,dy,14,dy*.74,29,0);if(clr===bone)pen(ink,2.3);paint(fill);
  path();for(let j=0;j<10;j++){let u=j/9,X=dx-37-91*u,Y=dy-(46+45*u)*out+42*(1-u)**3*up;M(dx-21*u,dy+(3+35*u)*up);L(X,Y);L(X+27,Y+15*up);L(dx-7,dy+6*up)}
  paint(ink);
  path();for(let j=0;j<8;j++){M(-11,1);L(dx-6*j,dy-7*j*out);L(dx-11-6*j,dy-7*j*out+19*up)}
  paint(fill);pop()
 }
 pop()
}
function skyline(y,amp,i,col,lines,slide){
 path();M(-50,960);let xx=[],yy=[];
 for(let x=-50;x<=1660;x+=8){
  let u=(x+slide)*.0043+i*6.3,q=y-amp*(.65*sin(u)+.41*cos(2.61*u)+.13*sin(6*u)+.04*sin(17.11*u));
  L(x,q);xx.push(x);yy.push(q)
 }
 L(1660,960);paint(col);
 if(lines){path();for(let j=1;j<=6;j++){for(let a=0;a<xx.length;a++){
 let y=yy[a]+j*(2+j*.65)+2*sin(a*.08+j);if(a!==0&&sin(a*.11+j*.05)>-.21)L(xx[a],y);else M(xx[a],y)
 }}pen(lines,1.35)}
}
function flight(s){
 let e=s%3===0,night=s%3===2;
 sky(...(night?[ink,lake,jade]:e?[blood,sun,amber]:['#eeb96a',bone,'#b3d1ae']));
 let x=1100-570*w,y=385-175*w;
 lamp(x,y,650,night?amber:bone);disk(x,y,260+46*p,night||e?bone:sun);
 path();for(let i=0;i<55;i++){let xx=mod(1900*R(i)-t*22,1900)-150,Y=168+372*R(i+30);M(xx,Y);L(xx+45+236*R(i),Y-R(i)*.7)}pen(bone+'81',1.6);
 skyline(540,93,0,night?lake:e?'#d35327':jade,bone+'72',v*16);
 skyline(642,128,1,night?blue:e?'#7f2617':lake,fog+'40',v*52);
 let flock=6+(s%4)*3;
 for(let i=0;i<flock;i++)bird(mod(i*275+v*(67+19*R(i)),1990)-180,247+99*sin(i*8)+77*sin(i+.48*v),.16+.48*R(i),v*3.6+i*.71,ink,.07*cos(i+v));
 skyline(801,159,4,ink,jade+'4a',v*107);
 let z=.67+1.07*sin(PI*p)**2;
 bird(322+935*p+155*sin(v*.45),477+78*sin(v*.9)-70*w,z,v*3.8+.1*b,e?ink:bone,.13*cos(v*.7));
 motes(65,-1)
}
function rings(s){
 let light=s%2===1,clr=light?ink:jade;
 sky(...(light?[bone,'#e5be79']:[ink,blue]));
 let x=800+230*cos(w*5+s),y=420+140*sin(w*3.6+s);
 push(x,y,v*.06,1+.14*sin(k*PI)+l*.04);
 let f=.28*sin(.5*v),r0=32+13*m;
 for(let gg=0;gg<3;gg++){
 path();
 for(let j=gg;j<108;j+=3){
  const r=r0+11*j+4*sin(j*.84+v),ex=8*sin(j*.16+v*.56),ey=13*cos(.23*j+v*.55);
  for(let q=0;q<=116;q++){
   let q0=q/116*TAU,rr=r*(1+.101*cos(3*q0+f)+.042*sin(5*q0+.5)+.027*cos(11*q0+.08*j)) +3*sin(23*q0+.36*j+v);
   let X=ex+rr*cos(q0),Y=ey+rr*sin(q0)*.83;
   if(!q||((q*5+j*7)%131===10))M(X,Y);else L(X,Y)
  }
 }pen(gg===2?light?sun:amber:clr,[2.2,4.6,1.4][gg])}
 for(let i=0;i<11;i++){push(0,0,R(i*7)*TAU);let u=180+470*R(i+12);path();M(u,0);L(u+169,8);L(u+149,-7);L(1500,32);L(u+182,.2);L(u+203,17);paint(light?ink:'#030810');pop()}
 pear(0,0,40+9*l,v*.42);pop()
}
function canopy(s){
 sky(jade,bone,fog);
 push(800,440,(s%2?.54-v*.092:v*.072),1.06+.18*sin(p*PI));
 let hole=148+72*cos(v*.54);
 disk(0,0,hole*.96,sun);lamp(0,0,hole*1.9,amber);
 for(let row=0;row<3;row++)for(let j=0;j<25;j++){
  let q=j+row*31;
  let r=hole+35+row*71+R(q)*150,sz=16+R(q+30)*53;
  let col=[lake,blue,ink][row];push(0,0,TAU*j/25+R(q)*.23+.74*row,1,1);
  path();M(r,0);L(1210,-sz*2);L(1210,sz*1.85);paint(col);
  path();M(r+5,0);L(1210,sz*.85);L(1210,sz*1.1);paint(fog+'3a');
  for(let i=0;i<4;i++){
   let x=r+72*i;push(x,0,(i%2?1:-1)*(.6+.17*sin(t*.87+q)),1);feather(0,0,-79-i*19,-25,col);pop()
  }
  pop()
 }
 bird(-86+164*p,0,.78,v*3,ink,.1);pop();motes()
}
function eye(s){
 let dark=s%2,fg=dark?bone:ink,bg=dark?ink:bone;
 rect(0,0,1600,900,bg);
 let zoom=(s%2?1.01+.43*sin(k*PI):.9+.8*w);
 push(800+190*sin(4*p+s),458,-.13+.08*sin(v*.4),zoom);
 for(let i=0;i<24;i++){
  let y=42*i-497;
  path();M(-1290,y);C(-822,y-121,-489,y*.95-103,-315+abs(y)*.6,y*.89);C(-548,y*.82-71,-822,y-52,-1290,y+41);paint(fg)
 }
 path();M(1160,-33);L(172,-211);L(292,151);paint(amber);
 disk(10,10,353,fg);
 disk(0,0,329,sun);disk(0,0,306,dark?ink:bone);
 let z=.055+.945*min(1,abs(sin(PI*(v+2.4)/5.85))*9);
 push(0,0,0,1,z);path();M(-443,0);C(-170,-348,170,-347,448,0);C(207,250,-199,327,-443,0);paint(snow);c.clip();
 let x=59*sin(v*1.15),y=12*cos(v*1.4);
 disk(x,y,239,sun);path();
 for(let i=0;i<129;i++){let q=i*TAU/129,r=162+63*R(i);M(x+96*cos(q),y+96*sin(q));L(x+r*cos(q+.22),y+r*sin(q+.22))}
 pen(amber,4);disk(x,y,138+18*l,ink);disk(x-59,y-66,24,bone);disk(x-19,y-77,6,snow);pop();pop()
}
function surge(s){
 let dark=s%3===0,wind=s%2===0?-1:1;
 sky(...(dark?[ink,lake,fog]:s%3===1?[sun,amber,bone]:[lake,jade,bone]));
 let x=800+426*sin(p*2.8+s),y=320+172*cos(p*PI);
 disk(x,y,205+100*w,dark?bone:s%3===1?bone:sun);
 if(s%2)for(let j=0;j<7;j++)bird(mod(1531*R(j)+125*v,1900)-170,185+87*cos(v*.55+j),.24+R(j+51)*.25,4*v+j,ink,.04);
 for(let j=0;j<7;j++){
  let i=j+s*7,Y=352+j*81;
  let col=[fog,jade,lake,blue,lake,blue,ink][j];if(dark)col=[jade,lake,blue,ink,blue,ink,blue][j];
  skyline(Y,(39+j*8)*(1+.21*l),i,col,bone+'79',wind*(v*(60+j*17)));
  path();for(let u=0;u<24;u++){
   let X=x+170*(R(j+u)-.5)+23*cos(t*2+u),yy=Y+17+75*R(j*93+u);
   M(X,yy);L(X+34*R(u+13),yy);L(X+16,yy+3+5*h)
  }paint(dark?bone:amber)
  if(j===4)pear(830+472*cos(.48*v),Y-101+24*sin(v),24+6*a,.4*sin(v))
 }
}
function fish(x,y,z,phase,tint=sun,r=0){
 push(x,y,r,z);let dy=sin(phase)*32;
 path();M(-133,dy);C(-172,dy-22,-195,-28,-210,-57+dy);C(-212,dy-12,-188,dy,-176,dy);L(-211,67+dy);C(-169,40+dy,-155,dy,-124,dy);paint(tint);
 path();M(117,0);C(85,-61,-33,-45,-138,dy);C(-53,44,85,66,117,0);paint(tint);
 for(let i=0;i<4;i++){
 path();M(-56+i*29,-22);C(-39+i*29,-14,-48+i*29,16,-75+i*29,22);C(-32+i*29,13,-27+i*29,-8,-56+i*29,-22);paint(i%2?ink:bone)}
 disk(83,-8,9,bone);disk(84,-9,5,ink);
 for(let f of [-1,1]){
  path();M(29,f*17);C(-12,f*27,-10,f*39,-63,f*(59+4*sin(phase)));L(-13,f*30);paint(amber)
 }pop()
}
function stream(s){
 sky(s%2?blue:ink,s%2?lake:blue,ink);
 push(800,450,-.43+.32*sin(w*5+s));let u=v*.8;
 for(let z=0;z<2;z++){
 path();for(let i=-64;i<=64;i++){
  for(let j=0;j<=79;j++){
   let x=j*34-1336,y=i*19+96*sin(x*.004+i*.03+u)+33*cos(x*.012+i*.14-u);
   if(!j||mod(j+i*18-u*19,25)<7+7*z)M(x,y);else L(x,y)
  }
 }pen(z?fog+'5e':jade+'51',z?1.1:2.9)
 if(!z)for(let j=0;j<18;j++){
 let x=mod(-v*109+R(j)*2600,2600)-1300;
 fish(x,1200*(R(j+26)-.5)+78*sin(x*.003+j),.23+.43*R(j+12),v*6+j,j%3===0?jade:ink,PI+.31*cos(x*.003+j))
 }}
 fish(-832+1670*w+74*sin(v),129*sin(v*.67),1.33+1.1*sin(PI*p),v*4,sun,.31*cos(v*.67));pop();
 motes(160,-1,jade)
}
function gorge(s){
 let flip=s%2===1;
 sky(flip?ink:blue,flip?blue:lake,jade);
 let x=800+330*sin(w*4+s),W=143+128*sin(PI*p);
 disk(x,202,116,sun);lamp(x,174,336,amber);
 let grd=ramp(127,820,fog,snow,jade);
 for(let j=0;j<3;j++){
  path();
  for(let i=0;i<106;i++){
   let X=x+W*(R(i+1)-.5)*1.6,Y=mod(R(i+5)*1020+v*(289+204*R(255+i)),1020)-59,T=56+335*R(i+7);
   M(X,Y);L(X+23*cos(.011*Y+i),Y+T)
  }pen([fog+'67',grd,bone][j],[6,2.1,.65][j])
 }
 for(let e of [-1,1]){
 push(x,0,0,e,1);
 for(let j=0;j<5;j++){
 let edge=W*.59+j*94;
 path();M(edge,-15);for(let n=0;n<17;n++)L(edge+48*sin(n*.52+j)+R(j*83+n)*44,n*61);
 L(1990,960);L(1990,-10);paint([lake,blue,'#0d2d40','#0b2130',ink][j]);
 path();for(let n=0;n<25;n++){let X=edge+72+151*R(n+3),Y=910*R(30*j+n);M(X,Y);L(X-16,Y+32+133*R(n))}pen(jade+'48',1.5)
 }pop()
 }
 for(let i=0;i<14;i++){path();c.ellipse(x+52*sin(i*7),791+74*R(i),56+mod(v*151+i*45,450),8+17*R(i),0,0,TAU);pen(fog+'61',1.6)}
 for(let j=0;j<4;j++)bird(x+166*sin(v*.65+j),810-mod(630*R(j)+v*65,712),.28+R(j)*.36,v*3+j,j?ink:sun,-.5)
 motes(115)
}
function branch(x,y,z,r,col,i){
 push(x,y,r,z);
 path();M(0,-7);C(142,-4,270,-35,452,-93);C(250,-22,230,1,0,6);paint(col);
 for(let j=1;j<13;j++){
  let g=j/13,q=j+i*23,py=-83*g*g,sgn=j%2===0?-1:1;
  push(420*g,py,sgn*(.75+.12*sin(v*1.5+j))-.12,1-.4*g);
  let u=54+72*R(q);feather(0,0,u,sgn*36,col);
  path();M(1,1);L(u*.81,sgn*29);pen(jade+'68',1.3);pop()
 }
 pop()
}
function sprout(s){
 let night=s%2===0;
 sky(...(night?[ink,blue,lake]:[amber,bone,fog]));
 let cx=800+130*sin(v*.5),cy=437+97*cos(.76*v);
 lamp(cx,cy,442,night?jade:bone);
 for(let z=0;z<3;z++){
  for(let i=0;i<14;i++){
   let q=i*TAU/14+.41*z+.13*cos(v*.37+z),r=496+178*z+89*sin(v*.59+i)+60*sin(w*6);
   branch(cx+cos(q)*r*1.43,cy+sin(q)*r,.77+.29*z+.18*sin(v*.33+i),q+PI+.23*cos(q*7+v*.5),[night?lake:jade,blue,ink][z],i)
  }
 }
 for(let i=0;i<36;i++){let q=TAU*i/36+.25*v,r=79+14*cos(q*6+v)+6*m;push(cx+r*cos(q),cy+r*sin(q),q);feather(0,0,38+21*sin(q*5+v),8,i%2?bone:amber);pop()}
 pear(cx,cy,48+8*l,v*.28);motes()
}
function fault(s){
 let warm=s%2===0;sky(...(warm?[amber,bone,sun]:[lake,ink,blue]));
 let x=906+133*sin(v*.5);disk(x,428,238+57*cos(v*.76),warm?sun:bone);
 for(let j=0;j<2;j++){
  push(0,900*j,0,1,j?-1:1);
  for(let layer=0;layer<4;layer++){
   let i=layer*19+j*5,x0=mod(v*(25+layer*17)*(-1)**j,240)-240;
   let base=401-91*layer-120*sin(w*PI)-18*h;
   for(let n=-1;n<8;n++){
    let A=n*240+x0,Y=base-48*cos((A+120)*.01+v*.6+i)-80*R(i+n-floor(v*(25+layer*17)*(-1)**j/240));
    path();M(A,-5);L(A,Y-51);L(A+72,Y);L(A+175,Y-17);L(A+242,Y-84);L(A+242,-5);paint((warm?['#d06632','#8d3724',blue,ink]:[jade,lake,blue,ink])[layer]);
    path();for(let u=0;u<22;u++){let y=Y-u*7.2;M(A,y-54);L(A+72,y-2);L(A+175,y-20);L(A+240,y-85)}pen(bone+'41',1.15)
   }
  }pop()
 }
 let xx=127+1346*w;pear(xx,437+39*sin(v*2.3),31+8*l,PI/2);
 motes(122)
}
function dunes(s){
 sky(...(s%2?[lake,jade,fog]:[sun,amber,bone]));
 disk(1120-540*p,351-102*sin(v*.42),249,s%2?sun:bone);
 for(let j=0;j<6;j++){
  let y=399+93*j,ph=v*(.21+j*.079)+j*4.7;
  path();M(-10,930);
  for(let i=0;i<=100;i++)L(i*16,y+99*sin(i*.069+ph)+35*cos(i*.139+ph));L(1620,960);
  paint([bone,amber,sun,'#8a2b15',blue,ink][j]);
  path();
  for(let q=0;q<12;q++){
   for(let i=0;i<=67;i++){
    let Y=y+99*sin(i*.1035+ph)+35*cos(i*.2085+ph)+q*(4.7+2.9*cos(.14*i+ph));
    if(i===0)M(0,Y);else L(i*24,Y)
   }
  }pen(j<3?blood+'70':bone+'77',1.3)
 }
 for(let j=0;j<9;j++)bird(mod(258*j+v*135,2000)-168,254+78*cos(v*.6+j),.23+.57*R(j+2),v*3.9+1.4*j,ink)
 motes(100,-1)
}
function span(s){
 let dusk=s%2===0;
 sky(...(dusk?[ink,lake,fog]:[sun,amber,bone]));
 let x=490+720*p;disk(x,303,206,dusk?bone:sun);
 skyline(501,105,3,lake,'#71af9d',v*31);
 skyline(624,90,5,blue,'#5e9c8c',v*43);
 rect(0,711,1600,190,ramp(711,900,dusk?jade:amber,blue));
 let lx=mod(v*95,640);
 for(let j=-1;j<=3;j++){
  let u=j*640-lx;
  path();M(u-30,760);L(u-30,426);L(u+672,426);L(u+672,760);L(u+625,760);C(u+621,382,u+13,382,u+19,760);paint(ink);
  path();for(let i=0;i<6;i++){M(u+610-i*9,735);C(u+604-i*9,409+i*11,u+25+i*9,409+i*11,u+30+i*9,735)}pen(dusk?jade:amber,2)
 }
 rect(0,390,1600,6,ink);rect(0,405,1600,4,ink);
 for(let i=0;i<78;i++)rect(i*22-mod(v*95,22),386,3,46,ink);
 path();for(let i=0;i<150;i++){let x=mod(R(i+9)*1760+v*(90+R(i)*80),1760)-80,y=720+190*R(101+i);M(x,y);L(x+66*R(i-5),y)}pen(bone+'ac',2);
 let y=253+54*sin(.7*v);bird(281+1000*p,y,1.23,v*4.1,bone);motes(50)
}
const tales={
 21:[[0,forest,0],[12,rings,0],[21,sprout,0],[33,canopy,0],[42,eye,1],[48,flight,1],[63,forest,2],[72,sprout,1],[84,rings,1],[90,eye,0],[96,flight,0],[108,canopy,1],[120,forest,1],[132,span,1],[147,eye,1],[153,flight,2],[168,gorge,1],[183,stream,1],[195,surge,0],[207,flight,2]],
 13:[[0,gorge,1],[18,stream,0],[32,sprout,0],[48,canopy,1],[62,forest,2],[79,flight,1],[95,span,0],[115,stream,1],[131,fault,1],[147,gorge,0],[164,surge,2],[183,rings,0]],
 22:[[0,fault,1],[20,rings,1],[31,dunes,1],[47,span,1],[68,stream,0],[81,surge,0],[98,eye,0],[107,canopy,0],[126,fault,0],[143,sprout,1],[160,flight,0],[177,forest,1],[195,gorge,0],[208,surge,1]],
 2:[[0,dunes,0],[19.2,surge,1],[38.4,stream,1],[57.6,flight,1],[72,fault,0],[86.4,span,0],[105.6,eye,1],[115.2,sprout,1],[134.4,dunes,1],[153.6,flight,0],[168,surge,0],[187.2,stream,0],[201.6,gorge,1]],
 17:[[0,span,0],[17.14,stream,1],[34.28,rings,0],[47.14,fault,1],[64.28,flight,1],[81.4,surge,2],[98.57,gorge,0],[115.7,forest,2],[132.85,canopy,1],[145.7,eye,0],[150,span,1],[171.43,fault,0],[188.57,rings,1],[200.5,sprout,0]],
 28:[[0,forest,0],[15.8,sprout,1],[34.74,flight,0],[47.37,dunes,0],[66.32,eye,0],[75.79,span,1],[94.7,gorge,0],[113.7,stream,1],[126.31,surge,0],[145.26,flight,2],[164.21,canopy,1],[183.16,rings,0],[195.79,surge,2],[208.42,stream,0]]
};
window.wood=function(ctx,F){
 c=ctx;t=F.t;f=F;a=F.hit;h=F.high;m=F.mid;l=F.low;b=F.beat;
 let shots=tales[F.id]||tales[21],i=0;
 while(i<shots.length-1&&shots[i+1][0]<=t)i++;
 let [start,fn,pass]=shots[i],end=shots[i+1]?.[0]??F.d;
 v=t-start;p=clamp(v/(end-start));w=smooth(p);k=p;
 let z=1+((i+F.id)%3===0?.36*w:.14*(1-w))+.014*a+.009*l;
 if(i===0&&+F.id===21)z=1+.18*w+.01*a;
 if(+F.id===21&&i===14)z+=1.65*pow(p,3);
 if(+F.id===21&&i===19)z=1+.4*(1-w);
 if(+F.id===28&&i===13)z+=1.5*pow(p,3);
 let dx=(z-1)*220*sin(i+.46*v),dy=(z-1)*125*cos(i+.33*v);
 let mirror=(+F.id!==21&&((i+F.id)%4<2))||(+F.id===21&&[7,9,11,15].includes(i));
 push(800+dx,450+dy,0,mirror?-z:z,z);c.translate(-800,-450);
 fn(pass);pop();
};
})();
