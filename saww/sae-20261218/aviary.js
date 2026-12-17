/* Hollow Wood Parade · Field plates. Coordinates are in the score's local seconds.
   Picidae (unidentified source), Menura novaehollandiae. All engravings original. */
(()=>{
'use strict';
const ranges=window.aviaryWindows={21:[[0,24],[42,54],[76,96],[136,152],[200,214]]};
const {sin,cos,abs,max,min,exp,PI}=Math,ink='#0a1520',night='#152d36',teal='#1a6061',sea='#71c7b5',paper='#fff2da',ochre='#f7b751',copper='#b95327',scarlet='#f12c19',umber='#512629';
const sat=x=>max(0,min(1,x)),smooth=x=>(x=sat(x),x*x*(3-2*x)),sq=x=>x*x;
const plates=new Map(),tapTime=[0.31, 0.68, 4.435, 11.185, 13.06, 19.81, 22.435, 22.9975, 39.31, 40.435, 47.185, 49.06, 49.6225, 65.935, 67.81, 75.31, 76.435, 91.06, 93.31, 93.8725, 101.935, 103.81, 111.31, 112.435, 127.81, 130.435, 130.9975, 137.935, 139.81, 147.31, 148.435, 148.9975, 155.185, 157.06, 163.81, 166.435, 166.9975, 183.31, 184.435, 199.81, 202.435],windTime=[1.06, 15.31, 30.31, 51.31, 52.444, 69.31, 79.81, 97.81, 98.944, 105.31, 115.81, 133.81, 134.944, 141.31, 159.31, 187.81, 188.944, 205.81, 209.48],callTime=[[1.91, 1.88], [7.81, 2.08], [31.06, 1.64], [59.935, 2.64], [86.935, 3.38], [91.81, 2.22], [127.81, 2.05], [160.435, 2.17], [174.31, 1.94], [203.935, 3.32]];
let c,t,h,a,age;
function push(x,y,q=0,s=1,z=s){c.save();c.translate(x,y);if(q)c.rotate(q);if(s!==1||z!==1)c.scale(s,z)}
function pop(){c.restore()}
function stamp(path,col,edge,w=1.7){
 let p=plates.get(path);
 if(!p){p=new Path2D(path);plates.set(path,p)}
 if(edge){c.strokeStyle=edge;c.lineWidth=w;c.stroke(p)}
 if(col){c.fillStyle=col;c.fill(p)}
}
function line(col,n,...p){
 c.beginPath();c.moveTo(p[0],p[1]);
 for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
 c.lineWidth=n;c.strokeStyle=col;c.stroke()
}
function dot(x,y,r,col,Y=r,rot=0){c.beginPath();c.ellipse(x,y,r,Y,rot,0,PI*2);c.fillStyle=col;c.fill()}
function leaf(blade){
 stamp('M0 0 Q53 -54 126 -27 Q200 -3 226 -20 C172 42 69 50 0 0',blade,ink,2.5);
 stamp('M4 0 Q126 12 211 -15 Q151 13 4 0',paper);
 c.beginPath();
 for(let i=0;i<11;i++){
  let x=24+15*i,y=2+3*sin(i*.51)-i*i*.084,r=sin(.25*(i+1));
  c.moveTo(x,y);c.quadraticCurveTo(x+12,y-13,x+16,y-24*r);
  c.moveTo(x,y);c.quadraticCurveTo(x+22,y+8,x+26,y+25*r)
 }
 c.strokeStyle=paper+'80';c.lineWidth=1.26;c.stroke()
}
function spray(x,y,r,z,col){
 push(x,y,r+.05*sin(t*1.2+x),z);
 stamp('M-18 -9 C108 13 293 -16 467 -126 Q301 -5 -8 12Z',ink);
 for(let i=0;i<10;i++){
  const u=(i+1)/11,d=i%2?-1:1;
  push(397*u,-95*u*u,-.41*u+(.88-.33*u)*d+.099*sin(t*1.9+2*i+x)+.04*h,.96-.52*u);
  leaf(i%3?col:night);pop()
 }
 pop()
}
function foot(y,s){
 // Two toes climbing and two opposed below; hooked claws behind the bark lip.
 push(233,y,0,s);
 stamp('M-96 -27 Q-82 -22 -39 -17 L-8 -9 L-16 -51 Q-21 -76 7 -81 L23 -71 Q-3 -78 -3 -55 L7 -17 L-3 5 L-8 30 Q-16 58 21 54 Q-9 77 -17 51 L-16 8 L-86 -10Z',ochre,ink,4);
 stamp('M-59 -18 L-13 -5 L-9 -25 Q-1 -52 27 -39 Q3 -42 -2 -18 L2 0 Q-7 26 21 30 L34 27 Q-14 47 -13 9 L-48 -6Z',copper,ink,3);
 for(let i=0;i<5;i++)line(ink,1.55,-30-i*6,-15-i,-33-i*6,-4-i);
 pop()
}
function picid(near){
 let blow=0,last=100;
 for(const time of tapTime){
  const dt=t-time;
  blow=max(blow,exp(-sq(dt/(dt<0?.062:.095))));
  if(dt>=0)last=dt
 }
 const lift=sin(1.53*t)*.042+sin(t*3.71)*.028,flight=(1-blow)*(.225+lift);
 const dolly=smooth((t-6.5)/4.7)*smooth((18.8-t)/4.5);
 const z=near?1.48+.58*age:.99+.15*age+.41*dolly;
 push(near?824:831+83*age,near?794:449+139*dolly,.037*sin(.28*t),near?-z:z,z);
 // Sloping grip support, with a naturally hollowed centre.
 stamp('M272 -761 L252 -312 L264 -229 L251 -167 L247 -73 L228 -14 L234 94 L215 236 L226 390 L249 697 L420 710 L470 -760Z',ink,paper,5);
 stamp('M269 -715 L301 -384 L285 -299 L314 -199 L268 -129 L248 33 L253 -129 L271 -207 L259 -312Z M229 384 L258 213 L253 81 L273 110 L295 -42 L260 334 L244 408Z',copper);
 c.beginPath();
 for(let j=0;j<14;j++){let x=285+j*10;c.moveTo(x,-650);c.bezierCurveTo(x+87,-332,x-65,90,x-18,640);c.moveTo(x-13,55);c.lineTo(x+19,249)}
 c.strokeStyle='#f18c404a';c.lineWidth=1.65;c.stroke();
 stamp('M315 -38 Q283 24 313 109 Q370 92 357 39 Q349 -22 315 -38',ink,ochre,3.6);
 // Rigid tail feathers act as a third support below the feet.
 stamp('M-118 77 Q-106 230 218 374 L199 344 L231 351 L38 128 Z',ink,paper,8);
 stamp('M-34 185 Q116 310 216 349 L180 319Z M-41 200 Q75 297 143 318Z',paper);
 foot(44,.87);
 stamp('M-62 -178 C-165 -164 -201 -28 -145 119 Q-76 231 111 253 L123 213 C172 140 175 57 142 -16 Q112 -134 164 -231Z',ink,paper,8);
 stamp('M71 -151 C134 -131 106 -51 133 -11 C168 79 155 142 123 181 L102 195 C37 167 9 86 37 18Z',paper);
 stamp('M51 148 Q109 209 126 174 Q134 209 102 236 L58 211Z',scarlet);
 for(let i=0;i<9;i++)line(copper,1.6,132-i*2,64+12*i,117-i*2,86+11*i);
 foot(139,1.14);
 push(-80,-123,.057*sin(t*2)+.04*blow);
 stamp('M16 -12 C-144 22 -154 193 -11 316 L114 407 L96 362 L127 378 Q47 257 108 142 C147 44 80 -14 16 -12Z',ink,teal,4);
 stamp('M-44 18 Q-7 -4 31 5 C97 10 103 58 85 117 Q38 117 -7 88 L-62 51Z',paper);
 for(let i=0;i<6;i++){
  push(-82+i*23,99+8*sin(i),i*.042-.07);
  stamp('M6 -8 Q-29 85 120 242 Q5 110 6 -8',sea);
  for(let j=0;j<4;j++)dot(8+j*j*5,23+j*32,6, paper,10,-.3-j*.12);
  pop()
 }
 pop();
 // Head rotates around the base of the neck. At full extension the tip meets x=264.
 push(17,-78,-flight);
 stamp('M-111 33 C-127 -44 -118 -153 -59 -193 Q7 -232 96 -175 L139 -150 L113 -109 C101 -48 88 -48 104 8 Q61 -27 16 -41 L-28 4Z',ink,paper,6);
 stamp('M-89 -152 Q-78 -179 -13 -194 L36 -185 L1 -157 Q-42 -160 -89 -152Z',scarlet);
 stamp('M-82 -117 Q-21 -150 124 -154 L108 -138 L18 -134 L-52 -79Z M-55 -70 L13 -114 Q23 -66 65 -51 L18 -56 L-65 -27Z M46 -118 L114 -126 L87 -84Z',paper);
 stamp('M112 -151 Q171 -158 248 -150 L116 -115 L88 -122Z',ink,paper,4);
 stamp('M110 -146 L242 -149 L125 -133Z',ochre);
 line(paper,1.7,126,-128,245,-149);
 dot(54,-138,13,ink);dot(54,-138,8,ochre);dot(56,-138,5,ink);dot(58,-141,1.8,paper);
 if(blow>.67||sin(t*2.57)>.997)line(ink,9,43,-140,64,-137);
 for(let j=0;j<11;j++)line(teal,1.6,-93+j*3,-45+j*2,-88+j*5,-20+j*2);
 pop();
 if(last<.47){for(let i=0;i<10;i++){
  let x=260-last*(86+(i*77%275)),y=-229-(i*51%190)*last+711*last*last;
  line(i%3?paper:ochre,2+i%3,x,y,x+9*cos(i+28*last),y+16*sin(i+28*last))
 }}
 pop()
}

function tail(fan){
 // Lyre-shaped outer rectrices carry broad, alternating pale and umber bars.
 for(const side of [-1,1]){
  push(0,0,0,side*fan,1);
  for(let j=0;j<6;j++){
   const r=(j+1)*.135+.014*sin(t*1.74+j);
   push(0,0,r+.026*sin(t*1.81+j*.53));
   let d=523+52*sin(j*.67),h=21*sin(j+.68*t);
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-39,-343,h,-d);c.strokeStyle=ink;c.lineWidth=7;c.stroke();
   c.strokeStyle=j%2?paper:ochre;c.lineWidth=3;c.stroke();c.beginPath();
   for(let i=3;i<19;i++){
    let q=i/19,X=-78*q*(1-q)+h*q*q,Y=-686*q*(1-q)-q*q*d;
    c.moveTo(X,Y);c.quadraticCurveTo(X+28,Y-8,X+46,Y-38+10*sin(i+j+t));
    c.moveTo(X,Y);c.quadraticCurveTo(X-24,Y-27,X-39,Y-54)
   }c.strokeStyle=j%3?paper:sea;c.lineWidth=1.8;c.stroke();
   pop()
  }
  push(0,0,.039*sin(1.82*t+side));
  stamp('M-6 -2 C58 -201 361 -179 371 -430 C375 -545 275 -584 242 -532 C221 -498 255 -448 292 -482 Q264 -472 269 -506 C283 -536 323 -510 312 -423 C286 -217 47 -256 -6 -2',ink,paper,6);
  stamp('M11 -20 C81 -216 334 -203 358 -416 Q381 -525 298 -548 Q356 -510 315 -380 C284 -229 55 -189 11 -20',copper);
  c.beginPath();
  for(let i=2;i<18;i++){
   let q=i/18,s=1-q,X=3*58*q*s*s+3*361*s*q*q+371*q*q*q,Y=-603*q*s*s-537*s*q*q-430*q*q*q;
   c.moveTo(X-5,Y-3);c.lineTo(X-5-43*q*q,Y-6-34*q*s)
  }c.strokeStyle=paper;c.lineWidth=7.3;c.stroke();
  stamp('M255 -524 Q282 -578 334 -517 Q292 -544 255 -524',ochre);
  pop();pop()
 }
}
function lyre(last){
 let song=0;
 for(const [x,d] of callTime)song=max(song,smooth((t-x)*10)*smooth((x+d-t)*6));
 let trill=song*(.58+.27*sin(t*31)+.15*sin(t*17)+.27*h);
 let fan=.39+.54*sin(PI*age)+.15*trill+.055*sin(t*1.45);
 let z=last?1.05+.24*age:1.24-.18*age;
 push(last?816:785,769+.04*z*t,0,last?-z:z,z);
 push(-138,-122,-.15+.22*sin(.54*t));tail(fan);pop();
 stamp('M-684 -1 Q-476 72 -260 21 Q-39 -13 171 26 L650 -32 L625 32 L280 64 L111 61 Q-348 20 -696 63Z',ink,paper,5);
 for(let i=0;i<7;i++)line(teal,2,-493,29+i*4,-95,15+i*5,106,37+i*4,477,12+i*3);
 for(let i=0;i<2;i++){
  push(i?68:-19,0,0,i?1:.91);
  line(ink,12,4,-114,-23,-65,4,5);line(ochre,6,4,-114,-23,-65,4,5);
  stamp('M-2 -1 L-37 15 Q-29 1 -6 1 L25 -7 Q48 -6 51 15 L35 5 L8 7 Q25 23 45 13 Q41 34 3 12Z',ochre,ink,3);
  pop()
 }
 push(0,-113,-.033*sin(t*3.6)-.026*trill);
 stamp('M-172 -22 C-74 -98 25 -38 85 -136 Q128 -178 167 -117 C147 -91 196 3 77 35 Q-31 74 -172 -22Z',umber,paper,6);
 stamp('M65 -64 C114 -81 111 -137 161 -133 C130 -91 173 -16 74 24 L16 32Z',teal);
 for(let i=0;i<6;i++)line(ochre,1.6,138-i*6,-51+i*8,94-i*9,-22+i*8);
 stamp('M81 -40 Q-28 -104 -175 -14 L-108 -9 L-125 8 Q26 44 81 -40Z',ink,paper,2);
 for(let i=0;i<7;i++){push(48-i*6,-31+i*6,.072-.042*i);stamp('M0 0 Q-62 -30 -168 14 Q-78 2 0 0',copper);line(ochre,1.5,-20,-5,-136,8);pop()}
 push(118,-104,-.12-.29*trill+.062*cos(2.1*t));
 stamp('M-48 36 C-30 -61 15 -79 67 -44 L75 -20 L53 -4 L28 45 Q-36 58 -48 36',night,paper,4);
 stamp('M-16 -19 Q-4 -39 64 -38 L45 -31Z M-23 6 L51 -10 Q13 42 -19 28Z',paper);
 stamp('M60 -37 Q116 -29 120 -6 L108 -16 L58 -22Z',ink,ochre,2);
 push(52,-17,.35*trill);stamp('M0 -5 L62 2 Q44 13 -1 5Z',ink,paper,2.5);pop();
 dot(31,-26,7,ink);dot(33,-27,2.6,paper);
 pop();pop();pop()
}
function bamboo(){
 let flick=0;
 for(let q of windTime)if(q<t)flick=max(flick,exp(-2.8*(t-q)));
 push(766+120*age,0,-.1+.09*sin(.74*t));
 stamp('M-413 109 Q-66 23 394 78 L419 104 Q58 96 -434 143Z',ink,paper,5);
 for(let i=0;i<6;i++){
  let x=-339+i*128,H=302+182*(1+sin(i));
  push(x,94,.127*sin(t*2+i*.76)+.139*flick*cos(t*17+i),1);
  line(ink,7,0,0,0,134);line(paper,2,0,0,0,134);
  c.fillStyle=i%2?teal:night;c.strokeStyle=paper;c.lineWidth=4;
  c.fillRect(-40,112,80,H);c.strokeRect(-40,112,80,H);
  for(let j=0;j<6;j++)line(j%2?sea:ochre,1+j%2,-32+11*j,119,-26+11*j,89+H);
  dot(0,112+H,40,ochre,12);dot(1,113+H,33,ink,9);
  dot(0,109,42,ochre,11);dot(0,116,42,ink,7);
  pop()
 }pop()
}
window.aviary=(ctx,F)=>{
 if(+F.id!==21)return;
 t=F.t;const n=ranges[21].findIndex(([a,b])=>t>=a&&t<b);
 if(n<0)return;
 const [s,e]=ranges[21][n];
 c=ctx;h=F.high||0;age=(t-s)/(e-s);
 c.save();c.lineCap='round';c.lineJoin='round';
 c.globalAlpha*=smooth((t-s)/(s===0?.24:1.28))*smooth((e-t)/1.43);
 const drift=sin(t*.4)*25;
 spray(-68,230+drift,.19,1.21,teal);
 spray(1683,756-drift,3.46,1.37,sea);
 if(n===0||n===3)picid(n===3);
 else if(n===1)bamboo();
 else lyre(n===4);
 spray(1713,71+drift,2.66,1.2,teal);
 spray(-162,860+drift,-.49,1.5,night);
 c.restore()
};
})();
