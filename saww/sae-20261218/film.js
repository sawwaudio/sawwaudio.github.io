/* Three original plates. The cuts follow the score, including its silent bars. */
(()=>{
'use strict';
const {PI,abs,cos,sin,max,min,sqrt,exp,floor}=Math, turn=PI*2, frac=x=>x-floor(x), mod=(x,k)=>k*frac(x/k), hash=x=>frac(sin(5.14119*x+16)*7613.247),sat=x=>min(1,max(0,x)),ease=x=>(x=sat(x),x*x*(3-2*x));
let c,t,b,v,u,w,l,m,h,hit;
function push(x,y,q=0,a=1,d=a){c.save();c.translate(x,y);if(q)c.rotate(q);if(a!==1||d!==1)c.scale(a,d)}
function pop(){c.restore()}
function fill(col){c.fillStyle=col;c.fill()}
function stroke(col,r){c.lineWidth=r;c.strokeStyle=col;c.stroke()}
function box(x,y,a,d,col){c.fillStyle=col;c.fillRect(x,y,a,d)}
function bg(col){box(0,0,1600,900,col)}
function P(col,...p){c.beginPath();c.moveTo(p[0],p[1]);for(let j=2;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);fill(col)}
function bar(x,y,a,d,r,col){c.beginPath();c.moveTo(x,y);c.lineTo(a,d);stroke(col,r)}
function cut(times){let i=0;while(times[i+1]<=t)i++;v=t-times[i];u=sat(v/(times[i+1]-times[i]));w=ease(u);return i}
const scored=[1064,0,55,1082,2,33,1502,3,45,1799,0,64,2937,0,60,3690,0,59,5169,0,52,5628,4,64,5981,3,52,6957,4,60,7500,4,59,10050,0,55,10074,2,33,10793,0,64,11594,1,45,11916,0,60,12689,0,59,13437,1,52,14180,0,52,14574,1,52,14766,2,33,14955,0,60,16064,0,55,16820,0,59,17207,1,45,17944,0,64,18688,1,52,19054,0,55,19072,2,31,19512,3,43,19808,0,62,20579,1,43,20920,0,59,21696,0,57,22440,1,50,23169,0,50,23566,1,50,23770,2,31,23950,0,59,25070,0,55,25803,0,57,26204,1,43,26930,0,62,27694,1,50,28078,2,38,28080,1,50,28440,0,59,29563,0,54,30318,0,57,30705,1,45,30885,2,33,31446,0,64,32195,1,50,32559,0,50,32768,2,38,32976,4,64,33304,1,45,33691,0,57,34251,0,59,34268,4,66,34830,1,50,34842,4,59,35393,2,33,35557,0,54,35943,1,45,36322,0,57,37066,1,52,37087,2,36,37455,0,62,37501,3,43,38581,0,55,39313,0,59,39718,1,43,40442,0,64,41187,1,52,41984,3,52,46070,0,55,46074,2,33,46497,3,45,46796,0,64,47590,1,45,47926,0,60,48699,0,59,48903,2,40,49436,1,52,50167,0,52,50560,0,52,50757,2,33,50984,4,67,51321,1,45,51678,0,59,52258,4,64,52259,0,60,52825,1,52,52831,4,60,53403,2,40,53554,0,55,53957,1,45,54330,0,59,55065,0,50,55083,2,31,55823,1,43,56176,0,57,56765,0,59,57327,1,50,57885,2,38,58054,0,55,58441,1,43,58818,0,57,59570,0,55,59772,2,31,60294,0,62,61093,1,43,61423,0,59,62197,0,57,62404,2,38,62957,1,50,63666,0,50,64058,0,48,64069,2,29,64513,3,41,64811,1,41,65181,0,57,65764,0,60,66318,1,48,67054,0,55,67440,1,41,67819,0,57,68556,0,55,68770,2,29,68982,4,64,69290,0,64,70085,1,41,70278,4,67,70417,0,60,70844,4,60,71203,0,57,71953,1,48,72680,0,48,73066,0,52,73082,2,40,73495,3,47,74769,0,59,76818,0,57,77993,3,52,82167,4,64,83723,3,45,84016,4,60,85119,4,59,95566,1,42,96678,1,50,97428,1,54,98555,1,50,99671,1,42,100504,3,42,104775,2,35,104952,0,61,104982,4,66,106276,4,62,106813,0,57,106827,4,61,109068,2,31,109074,1,50,109454,0,59,109510,3,43,110565,0,55,111299,0,57,111717,1,43,112434,0,62,113197,1,50,113570,0,50,113769,2,31,113989,3,50,114322,1,43,114682,0,57,115266,0,59,115812,1,50,116553,0,55,116954,1,43,117314,0,57,118071,2,40,118076,1,52,118442,0,59,119574,0,55,120316,0,57,120719,1,47,120885,2,35,121426,0,62,122186,1,52,122556,0,52,122768,2,40,122978,4,66,123309,1,47,123689,0,57,124265,4,67,124269,0,59,124832,1,52,124846,4,62,125390,2,35,125555,0,55,125943,1,47,126315,0,57,127069,0,54,127080,2,38,127508,3,45,127799,0,64,128594,1,45,128931,0,59,129701,0,57,129902,2,33,130442,1,50,131166,0,50,131557,0,50,131767,2,38,132304,1,45,132685,0,57,133256,0,59,133830,1,50,134391,2,33,134559,0,54,134957,1,45,135322,0,57,136068,0,52,136082,2,36,136811,1,43,137183,0,59,137756,0,62,138311,1,52,138895,2,31,139044,0,55,139455,1,43,139813,0,59,140558,0,55,140767,2,36,140971,4,67,141298,0,64,142085,1,43,142277,4,64,142418,0,62,142839,4,62,143194,0,59,143395,2,31,143946,1,52,144681,0,52,145055,0,52,145079,2,33,145505,3,45,145815,1,45,146196,0,59,146768,0,60,147323,1,52,147898,2,40,148041,0,55,148442,1,45,148825,0,59,149551,0,55,149777,2,33,149980,4,64,150300,0,64,151083,1,45,151269,4,67,151423,0,60,151838,4,69,152199,0,59,152385,2,40,152957,1,52,153680,0,52,154068,0,48,154077,2,29,154510,3,41,154822,1,41,155189,0,57,155768,0,60,156326,1,48,156887,2,36,157057,0,55,157443,1,41,157824,0,57,158558,0,55,158757,2,29,158985,3,48,159292,0,64,160076,1,41,160425,0,60,161204,0,57,161386,2,36,161941,1,48,162683,0,48,163050,0,54,163071,2,38,163799,0,64,164575,1,45,164926,0,59,165696,0,57,166440,1,50,167176,0,50,167982,4,66,169266,4,64,169827,4,59,172051,0,55,172072,2,31,172513,3,43,172799,0,62,173579,1,43,173925,0,59,174697,0,57,175441,1,50,176175,0,50,176564,1,50,176765,2,31,176937,0,59,176983,3,50,178065,0,55,178800,0,57,179213,1,43,179925,0,62,180678,1,50,181050,0,55,181079,2,36,181800,0,64,182574,1,43,182936,0,62,183703,0,59,184443,1,52,185185,0,52,185582,1,52,185758,2,36,185958,0,62,185967,4,64,187072,0,55,187276,4,60,187819,0,59,187839,4,59,188201,1,43,188940,0,64,189690,1,52,190453,0,59,190494,3,47,192300,0,57,194554,0,52,194967,4,62,196261,4,59,196264,0,59,198315,0,57,199050,0,55,200929,0,60,203181,0,52];
const D='#100d14',N='#2b101c',B='#61251e',W='#bd592c',S='#f59a34',G='#ffdc81',L='#fff2d0',Q='#87eee3',V='#055168';
const chan=new Float32Array(5),pitch=new Int16Array(5),glint=new Float32Array(19);
function plucks(){
 chan.fill(0);pitch.fill(0);glint.fill(0);
 for(let i=0;i<scored.length;i+=3){
  const dt=t-scored[i]*.001;if(dt<0)break;
  let x=scored[i+1],n=scored[i+2];
  chan[x]=exp(-dt*(x>=3?2.3:6.4));pitch[x]=n;if(x===0)glint[n-50]=chan[x]
 }
}
function timber(x,y,q,len,wd,j,lit=false){
 push(x,y,q);const r=wd*.5;
 P(B,-r,0,r,0,r+wd*.38,-wd*.32,r+wd*.38,len-wd*.32,r,len,-r,len);
 P(lit?L:S,-r,0,-r+wd*.38,-wd*.32,r+wd*.38,-wd*.32,r,0);
 box(-r,0,wd,len,lit?S:W);box(-r,0,2,len,G);
 c.beginPath();
 for(let k=0;k<7;k++){let a=wd*(hash(j*61+4*k)-.5)*.82,y=len*hash(j+19*k)*.35;
  c.moveTo(a,y);c.quadraticCurveTo(a+r*.25,y+.36*len,a,len*(.8+.17*hash(k)))}
 stroke(lit?'#fff3a890':'#6e261d9a',1.65);pop()
}
function woodcut(){
 plucks();
 const [mal,plk,thud,reed,wind]=chan,j=cut([0,10.06,19.06,32.56,46.06,55.06,68.56,82.06,95.56,109.06,122.56,136.06,145.06,163.06,181.06,199.06,208.06,218.01]);
 const d=.93*mal+.1*hit,tilt=u-.5;
 bg([N,D,L,D,N,G,D,'#102539',N,D,B,L,'#0f1923',D,N,D,N][j]);
 switch(j){
 case 0:{// microtome: xylem moves sap along the struck chord
  push(770+105*tilt,450,-.31+.32*w,1.57-.57*w+.04*thud);
  for(let r=-4;r<=4;r++)for(let a=-6;a<=6;a++){
   let id=a+39*r,x=158*a+79*(r&1)+13*hash(id),y=155*r+63*w+21*hash(id+12),z=hash(id);
   let amp=glint[2+mod(a+6+2*r,15)],q=.64+.24*z+.07*sin(v*.9+id)+.14*amp;
   for(let g=0;g<3;g++){let e=q*(1-g*.21);c.beginPath();for(let k=0;k<6;k++){let f=(k+.5)*turn/6,R=e*(94+14*hash(id*7+k));c.lineTo(x+R*cos(f),y+R*sin(f))}fill(g===2?D:g===0?z>.65?S:W:g===1&&amp>.4?L:B)}
   if(z>.55||amp>.4)P(amp>.4?Q:G,x-12,y+7,x-6,y-19,x+16,y-5,x+9,y+11)
  }pop();break}
 case 1:{// long section
  push(800,450,-.63-.42*w);for(let i=-18;i<=18;i++){
   let y=51*i,x=mod((v*177+1326*hash(i))*1.62,2050)-1025;
   for(let l=-1;l<=1;l++){let X=x+l*2050;if(X< -1600||X>1600)continue;
    P(i%3===0?W:i%4===0?S:B,X-926,y,X-99,y-15,X+754,y+4,X+45,y+31);
    let f=glint[2+mod(i,15)];bar(X-533,y+5,X+533,y+7,1.6,G);box(X-75,y-4,61+184*f,10+7*f,f>.3?Q:S)
   }}pop();break}
 case 2:{// flexural displacement along a split
  push(800,460,-.17+.31*w);
  for(let k=0;k<2;k++){push(0,0,0,1,k===0?1:-1);c.beginPath();for(let i=0;i<23;i++){
   for(let a=0;a<32;a++){let x=a*66-980,y=83+i*24+(54+68*d)*sin(x*.007+v*2+i*.046+k)*cos(i*.063)+27*sin(x*.015+i*.17-v*1.8)+thud*79;
    if(a)c.lineTo(x,y);else c.moveTo(x,y)}
   }stroke(k?B:D,7);pop()}
  P(W,-1061,-18,213+334*d,0,-948,42);P(V,1088,-39,203+99*plk,0,986,23);pop();break}
 case 3:{// marimba action, pitch controls actual key
  push(800,418,-.29+.16*w,1.21-.19*w);for(let a=18;a>=0;a--){
   let q=glint[a],x=(a-9)*79,y=-300+16*a+69*q,r=608-13*a;
   timber(x,y,.014*q,r,70,a,q>.28);
   bar(x,y-470,x,y-104+80*q,9,Q);box(x-24,y-117+70*q,48,37,q>.3?L:V);
   box(x-31,y+r*.7,63,5,N)
  }pop();break}
 case 4:{// compound escapement
  for(let k=0;k<2;k++){
   push(k?1420:178,k?662:238,v*(k?-.37:.37),k===0?1:.72);
   for(let n=0;n<24;n++){let q=n*turn/24,X=241+(n%3===1?99*d:30*plk);
    push(0,0,q);box(-9,0,18,X+19,B);box(-26,X,52,118,n%3?S:G);box(-24,X,9,92,L);pop()}
   pop()
  }
  push(800,450,.44*sin(v*.55));for(let k=-3;k<4;k++)timber(-330,69*k,-PI/2,660,31,k,(pitch[0]%7)===k+3);pop();break}
 case 5:{// broken planes
  for(let i=0;i<15;i++){
   let x=i*120-59,off=sin(.43*v+i*.33)*142,z=i%2?thud:d;
   P(i%2?D:B,x-18,-5,x+108,-5,x+109,226+off+119*z,x+49,339+off+122*z,x-18,247+off+110*z);
   P(i%2?W:N,x,922,x,634+off-110*z,x+77,579+off-100*z,x+124,655+off-86*z,x+124,920);
   for(let k=0;k<4;k++){let Y=431+off+49*sin(v*5+k+i);P(k%2?V:B,x+k*24,Y+12,x+38+k*16,Y-74*plk,x+26+k*19,Y+42)}
  }break}
 case 6:window.saeWater(c,'grain',v,thud,plk,mal);break;
 case 7:{// clarinet interruption. bent veneer
  for(let i=0;i<9;i++){
   let x=-160+172*i,y=427+i*34;
   c.beginPath();c.moveTo(x-310,1070);c.bezierCurveTo(1750-i*88,y-240*wind,338+i*74,82,x+359+280*sin(v*.41),-132);
   stroke(i%3?V:Q,22+i*5);stroke(D,16+i*5);stroke(i%2?G:L,3)
  }break}
 case 8:{// pizzicato emerges from a cut
  push(795,450,-.24);for(let i=-11;i<=11;i++){
   let x=i*82,y=-488+98*sin(i*.48+v),jump=plk*(i===pitch[1]%5-2?189:38);
   P(i%3?W:G,x,-840,x+81,-850,x+59,y+jump,x+27,y-19+jump);
   P(i%4===1?Q:B,x,799,x+81,870,x+54,y+768-jump,x+17,y+822-jump);
   c.beginPath();c.moveTo(x+36,y-15+jump);c.quadraticCurveTo(x+36+98*plk*sin(v*31+i),8,x+36,y+840-jump);stroke(L,3)
  }pop();break}
 case 9:{// upper and lower rail evolve in contrary motion
  push(800,450,-.16+w*.56);for(let i=-14;i<15;i++){let x=i*71,z=sin(i*.36+v*1.1),y=217*z+21*d;
   timber(x,y+116+58*plk,-.12,820,41,i,glint[mod(i,16)]>.24);
   timber(x,y-110-49*d,PI-.12,840,41,i+22,i%3===0);bar(x,y-120,x,y+144,4,V)
  }pop();break}
 case 10:{// chisel and splinters
  let gap=255-222*max(d,plk);
  P(D,710+gap,-50,1650,-5,1640,945,693+gap,945,795+gap,530,963+gap,420,738+gap,321);
  P(S,-80,-120,933-gap,420,-46,904);P(L,-50,360,933-gap,420,-76,552);
  for(let i=0;i<59;i++){
   let rr=mod(v*1.65+hash(i),1),q=1.5+hash(i+78)*3.37,X=888+rr*680*cos(q),Y=426+rr*735*sin(q)+rr*rr*365;
   P(i%4?G:Q,X,Y,X+48*cos(q),Y+48*sin(q),X+7,Y+7)
  }break}
 case 11:{// stacked blades, snap in close-up
  push(800,450,.79);for(let i=-7;i<=7;i++){
   let X=133*sin(i*1.13+v*2.1)+223*(i%2?plk:-d),y=i*152;
   P(i%2?D:W,-1140,y,-1140,y+148,X,y+67);P(i%3?V:N,1150,y,1150,y+151,X+86,y+99)
  }pop();break}
 case 12:{// tumbling dowel studies
  for(let i=0;i<26;i++)bar(-5,310+i*7+310*cos(i*.19+v*.52),1603,438+374*sin(i*.08+v*.64),1.4,V);
  for(let i=0;i<22;i++){
   let A=mod(i*93+v*117,2046)-225,y=488+235*sin(i*1.89+v);
   timber(A,y,1.6+sin(i+v*.67)*2,132+193*hash(i),29+55*hash(i+68),i,i%5===0)
  }break}
 case 13:{// ratchet teeth into a fissure
  for(let i=0;i<25;i++){
   let y=i*44-98,x=590+193*sin(i*.19+v*.74)+101*plk;
   P(i%3?W:S,-2,y,x,y,x+91,y+22,x,y+41,-2,y+42);
   P(i%2?V:Q,1602,y,454+x-206*d,y,x+243-184*d,y+27,376+x-206*d,y+42,1602,y+42)
  }break}
 case 14:{// vertebral column
  push(800,450,.22-.41*w);for(let i=33;i>=0;i--){
   let y=-670+42*i,A=sin(i*.135+v*.88),X=A*258;
   timber(X-381,y,-PI*.5+.32*A,761,31,i,i%5===1);
   bar(X+296,y-64,X+296+88*thud,y+80,9,Q)
  }pop();break}
 case 15:{// one last scatter of carved facets
  push(800,450,-.14*v);for(let i=0;i<95;i++){
   let rr=hash(i+4)*777*(.39+1.32*w)+87*d,q=i*2.398,X=rr*cos(q),Y=.83*rr*sin(q);
   P([S,B,L,Q,W][i%5],X,Y,X+61*cos(q),Y+112*sin(q),X+11,Y-21-47*hash(i+45))
  }pop();break}
 case 16:{
  for(let i=0;i<18;i++){
   const y=i*53,xx=322+147*sin(v*.52+i*.37)+518*w;
   box(0,y,xx,51,i%3?D:B);box(1600-xx,y,xx,51,i%2?D:N);
   if(xx<791)box(xx,y+16,1600-2*xx,14*(1-w),i%2?G:Q)
  }break}
 }
}

const notes17=[329,1906,4165,4972,7374,8889,10474,12737,13534,15950,17471,19040,26031,27610,29887,30677,33096,34604,36191,38454,39262,41670,43188,44759,47024,47817,50240,51748,53332,60329,61901,64172,64974,67374,68891,70462,72735,73548,75953,77474,79042,81312,82103,84518,86031,87610,94613,96185,98446,99258,101673,103175,104753,107026,107821,110234,111750,113319,115590,116397,118803,120326,121891,128902,130465,132743,133537,135946,137466,139040,141307,142116,144523,146044,147613,149881,150687,153090,154616,156191,163179,164757,167017,167825,170235,171745,173329,175588,176403,178804,180325,181890,184165,184970,187374,188895,190465,197474];
const coal='#050912',slate='#141829',basalt='#272a3f',silver='#776f91',quartz='#d6b8ff',frost='#adfff0',sea='#007c93',lilac='#9e75ff',lime='#def867';
function stone(){
 let j=cut([0,17.14,30,47.14,64.28,77.14,95.36,111.43,128.57,145.71,162.86,180,197.14,205,216.01]);
 let pl=0;
 for(const n of notes17)if(n<=t*1000)pl=max(pl,exp(-.005*(1000*t-n)));
 let pulse=hit,cl=.58*pl+.42*hit;
 bg([coal,slate,sea,coal,quartz,slate,coal,coal,slate,sea,coal,basalt,frost,coal][j]);
 switch(j){
 case 0:{// breathe across hairline fault
  let x=760-90*sin(v*.33),gap=20+377*w+53*m;
  P(sea,x,0,x+gap,0,x+215+gap,900,x-gap,900);
  P(frost,x+45,0,x+gap,0,x+gap+47,900,x-79,900);
  for(let z=0;z<2;z++){
   push(z?x+gap:x,0,0,z?1:-1,1);
   for(let i=0;i<10;i++){let X=78*i,off=28*sin(v*.33+i)+12*pl;P(i%3?slate:basalt,X+off,-4,X+95,-3,1.5*X+117,906,1.45*X-off,906);bar(X+off,-4,1.45*X-off,906,i%4?2:9,i%2?silver:lilac)}
   pop()
  }break}
 case 1:{// glacial organ pipes, chiseled hexagon planes
  for(let i=0;i<18;i++){
   let x=i*100-80,Y=157+237*(1+sin(.57*i+v*.55))+86*cos(i*13.21)+52*cl;
   P(i%2?basalt:sea,x,Y,x+66,Y+28,x+66,910,x,910);
   P(coal,x+66,Y+28,x+113,Y-12,x+113,910,x+66,910);
   P(i===floor(v*3)%17?lime:frost,x,Y,x+44,Y-34,x+113,Y-12,x+66,Y+28);
   for(let k=0;k<4;k++)bar(x+8*k,Y+13*k,x+9+11*k,909,1.4,silver)
  }break}
 case 2:{// stair cantilever
  let y=436+146*sin(.4*v);
  for(let i=0;i<23;i++){
   let x=i*86-140,Y=y-28*(i-11)+87*sin(v*.95+i*.21)+41*cl;
   P(slate,x,Y,x+95,Y,x+170,Y+570,x+64,Y+570);
   P(basalt,x,Y,x-221,Y-91,x-152,Y+452,x+65,Y+571);
   P(frost,x,Y,x-221,Y-91,x-131,Y-91,x+90,Y)
  }
  P(coal,-4,0,672,0,301+170*u,150,-7,300);break}
 case 3:{// bent reverberant rib chamber
  let x=735+275*sin(v*.54),y=441+140*sin(v*.65);push(x,y,.225*sin(.4*v));
  const r0=1.3*v;
  for(let i=0;i<26;i++){
   let z=mod(i+r0,26),r=66*pow15(z),dy=78*sin(z*.19+v*.47)+40*cl,dx=81*cos(z*.26+.65*v);
   c.beginPath();c.moveTo(dx-r,dy+r);c.lineTo(dx-r,dy);c.bezierCurveTo(dx-r,dy-r*1.4,dx+r,dy-r*1.4,dx+r,dy);c.lineTo(dx+r,dy+r);
   stroke(i%5===0?frost:i%2?sea:basalt,max(2,r*.046))
  }pop();break}
 case 4:{// shaft of light swinging on a tip
  let x=712+331*sin(v*.36),y=531-110*cl;
  P(coal,0,0,530,0,x,y,72,900,0,900);
  P(silver,x,y,1388,0,1610,0,1610,900,1123,900);
  P(basalt,x,y,1610,385,1610,930,1266,910);
  P(frost,x,y,1328,900,948,900);
  for(let i=0;i<24;i++){let u=i*47,k=mod(v*52+14*i,320);bar(x-u,y+k,x-u+210,y+k-88,1.4,lilac)}break}
 case 5:{// cavitation, an inverse vaulted ceiling
  push(800,476,v*.069);
  for(let i=0;i<12;i++){
   let q=i*turn/12;push(0,0,q);let r=162+145*w+67*cos(q*3-v*.7)+21*l;
   P(i%2?silver:sea,r,4,1150,0,1150,650,r*.92,r*.48);
   P(i%2?basalt:coal,r*.92,r*.48,1150,650,1150,370,r+88,13);
   P(i%2?frost:quartz,r,5,r+88,13,r*.92,r*.48)
   pop()
  }pop();break}
 case 6:{// suspended slabs of mirror-smooth stone
  for(let i=0;i<12;i++){
   let X=659+208*cos(v*.45+i*.39),y=79*i+13*sin(b*.79+i),W=705+200*sin(v*.41+i*.73)+49*pulse;
   P(basalt,X-W*.6,y,X+W*.41,y,X+W*.6,y-41,X-W*.3,y-41);
   box(X-W*.6,y,W*1.01,31,i%2?sea:slate);
   P(i%3?lilac:frost,X+W*.41,y,X+W*.6,y-41,X+W*.6,y-4,X+W*.41,y+31)
  }break}
 case 7:{// curved amphitheater from a high moving balcony
  let x=620+235*cos(.35*v);
  for(let i=0;i<25;i++){
   c.beginPath();let y=51*i-138;c.moveTo(-30,y);c.bezierCurveTo(x-110,y-560*w,x+513,y+813-90*cl,1640,y+67);
   stroke(i%4?basalt:sea,25);stroke(i===floor(b)%25?lime:silver,3)
  }
  P(frost,x,0,x+53,0,x+230,900,x+222,900);break}
 case 8:{// counter-rotating stone tetrahedra
  for(let i=0;i<5;i++){
   let X=170+i*326,Y=359+151*sin(i*1.4+v*.55),q=v*.65+1.8*i;
   push(X,Y,.18*sin(v*.4-i),.72+.24*l);
   let a=265*cos(q),b=271*sin(q);
   P(i%2?frost:quartz,-a,-b,-b,a,0,342);
   P(coal,-a,-b,b,-a,0,342);
   P(sea,-a,-b,-b,a,b,-a);pop()
  }break}
 case 9:{// bending strata
  for(let i=0;i<30;i++){
   let y=i*45-171;c.beginPath();c.moveTo(-50,y);c.bezierCurveTo(609,y+324*cos(v*.43+i*.13),1059,y+502*sin(v*.47+i*.11),1630,y);
   stroke(i%3===0?coal:basalt,39);stroke(i%4?slate:frost,cl*7+2)
  }break}
 case 10:{// rotating square shafts
  push(800+176*sin(v*.42),454,0);
  for(let i=0;i<18;i++){
   let R=mod(v*1.47+i,18),r=46*1.211**R;
   push(0,0,R*.103+v*.29+.05*l);c.strokeStyle=i%5===1?lime:i%3===2?frost:lilac;c.lineWidth=r*.046;c.strokeRect(-r,-r,r*2,r*2);pop()
  }pop();break}
 case 11:{// reflection fissures split the chamber
  for(let i=0;i<2;i++){
   push(0,i?900:0,0,1,i?-1:1);
   for(let k=0;k<18;k++){
    let x=100*k,Y=318+81*sin(v*.64+k*.58)+41*cl;
    P(i?coal:slate,x-155,-1,x-56,-1,x+61,Y-26,x-28,Y);
    P(i?sea:silver,x-28,Y,x+32,Y-192,x+61,Y-26);
    bar(x-34,Y+23,x+74,Y+9,3,i?frost:lilac)
   }pop()
  }break}
 case 12:{
  for(let i=0;i<11;i++){
   let X=i*173-168,K=318*sin(.37*i+v*.57)+147*l;
   P(i%2?slate:basalt,X,-7,X+130,-7,X+334+K,912,X+148+K,910)
  }break}
 case 13:{// accelerating 112 -> 120 Bpm. Fly through the last hit.
  let cx=800+71*sin(t),cy=417+32*cos(t*.66);
  for(let i=0;i<10;i++){
   let a=mod(i+.48*b,10),z=62*1.408**a,q=115+11*pulse;
   c.beginPath();c.moveTo(cx-z,cy+z);c.lineTo(cx-z,cy-.29*z);c.lineTo(cx-.52*z,cy-.74*z);c.lineTo(cx+.52*z,cy-.74*z);c.lineTo(cx+z,cy-.29*z);c.lineTo(cx+z,cy+z);
   stroke(i%3?sea:frost,z*.111);
   bar(cx-z,cy+z*.54,cx+z,cy+z*.54,z*.037,lilac)
  }break}
 }
}
function pow15(x){return 1.142**x}

// Tidal Semaphore · the reed and harp have independent clock origins.
const paper='#fff4d5',azure='#103cd1',black='#130f24',blush='#ff86ac',lemon='#ffda01',tang='#fa4814',rose='#d40d62',ice='#6ce1e1';
function flags(){
 const A=(t-.43)*76/60,B=(t-.63)*76/60;
 const aa=mod(A,11),bb=mod(B,8),a=aa/11,y=bb/8,o=sin(A*turn/11),n=cos(B*turn/8),K=exp(-7*frac(A)),J=exp(-6*frac(B));
 const p=cut([0,13.26,26.02,43.85,57.41,70.02,82.73,95.67,109.1,121.6,139.57,157.45,175.2,192.2,209,222.001]);
 const flash=.37*hit+.63*J;
 bg([paper,azure,black,lemon,blush,black,ice,paper,rose,black,paper,azure,lemon,paper,black][p]);
 switch(p){
 case 0:{ // the two clocks
  push(800,450,-.29);
  for(let i=0;i<11;i++){
   let x=-675+123*i,d=i===floor(aa)?174+117*K:65*cos(i*.98+v*.6);
   P(i===floor(aa)?rose:azure,x,-800,x+120,-800,x+113,d-177,x+26,d+7,x,d-121)
  }
  for(let i=0;i<8;i++){
   let x=-666+166*i,d=i===floor(bb)?137+124*J:69*cos(i*.67-v*.56);
   P(i===floor(bb)?lemon:black,x,797,x+160,797,x+160,109-d,x+40,245-d,x+9,88-d)
  }pop();break}
 case 1:{ // batten and articulated folds
  push(100+70*o,158+.4*v,-.12-.07*n);
  box(-10,-122,21,1142,black);
  for(let j=0;j<13;j++){
   let g=x=>139*sin(.56*x-1.78*v)+41*cos(v*2+x*.17)+x*12-11*J*x;
   let X=j*106,Y=g(j),Z=g(j+1);
   for(let k=0;k<4;k++)P([paper,tang,lemon,black][k],X,Y+130*k,X+107,Z+130*k,X+107,Z+130*(k+1),X,Y+130*(k+1));
   if(j%3===0)P('#24082d50',X,Y,X+107,Z,X+107,Z+520,X,Y+520)
  }pop();break}
 case 2:{ // figures move in pursuit down two endless cords
  for(let k=0;k<2;k++){
   push(k?1715:-94,k?780:160,.27+.14*sin(v*.36),k?-1:1,1);
   let q=k?aa:bb;bar(0,0,2320,0,3,paper);
   for(let i=0;i<17;i++){
    let x=i*145-145+145*ease(frac(q));
    P(i%3===1?lemon:k?azure:blush,x,0,x+138,0,x+63+65*o,(k?-1:1)*(157+119*sin(i+v)))
   }pop()
  }break}
 case 3:{ // pivoting signals, matched cymbals
  push(800,450,w*.35);for(let j=0;j<2;j++){
   push(0,0,j?-.44-n:PI+.47+o);
   box(0,-11,733,22,black);P(j?rose:azure,261,-13,733,-13,630,-396,333,-435);
   P(j?paper:ice,261,-13,630,-396,478,-37);P(black,478,-37,586,-217,733,-13);pop()
  }pop();break}
 case 4:{ // folded stripes across the loom
  for(let i=0;i<23;i++){
   let x=i*78-100,Y=177+109*sin(v*.78+i),Z=643+154*cos(.49*i-v*.57);
   P(i%2?black:paper,x,-20,x+53,-20,x+61*n,Z,x-46+61*n,Z);
   P(i%2?tang:azure,x,Y,x+56,Y-49,x+188*o,914,x+188*o-69,914);
   P(i%2?lemon:rose,x,Y,x-46+61*n,Z,x+56,Y-49)
  }break}
 case 5:{// solitary reed, eleven vanes
  push(777,414,0,1.03+.24*w);for(let j=0;j<11;j++){
   let d=j===floor(aa)?143+127*K:0;push(0,0,turn*j/11+.17*v);
   P(j%2?blush:lemon,39,0,401+d,0,277+d,149);
   P(j===floor(aa)?paper:rose,401+d,0,324+d,41,277+d,149);pop()
  }pop();break}
 case 6:{// houndstooth impact
  for(let j=-1;j<6;j++)for(let i=-1;i<9;i++){
   let x=i*215+(j%2?164*o:78*n),Y=j*204;
   P(i===floor(bb)?rose:j%2?azure:black,x,Y,x+215,Y,x+61*K,Y+157,x+27*n,Y+201);
   P(j===2?lemon:paper,x+215,Y,x+180,Y+116,x+61*K,Y+157)
  }break}
 case 7:{// eight harp threads cut the cloth
  for(let j=0;j<8;j++){
   let X=213*j+59*n,Y=77+41*sin(v*.27+j);
   c.beginPath();c.moveTo(X-180,-80);c.quadraticCurveTo(X+343*cos(v*.84+j*.45),Y+410,X+174,924);
   stroke(floor(bb)===j?tang:azure,119);stroke(black,64);stroke(paper,22);
   if(floor(bb)===j)stroke(lemon,J*71+4)
  }break}
 case 8:{// sail tacking past the horizon
  let X=474+544*w,Y=448+166*n;P(paper,X,72,X-480,Y+207,X+11,Y+304);P(black,X-277,Y+164,X-145,291,X-4,Y+303);
  P(lemon,X+33,28,X+613,Y+190,X+25,Y+295);
  P(tang,X+33,28,X+613,Y+190,X+307+200*o,Y+187);
  for(let i=0;i<8;i++){let q=777+i*17+19*cos(i+v);bar(0,q,1600,q+61*o,i%3?8:14,i%2?black:blush)}
  break}
 case 9:{// pleated fan
  push(807+253*o,1016,-1.2-.22*n);for(let i=0;i<31;i++){
   let L=740+127*cos(v*1.66+i*.43)+121*flash;
   push(0,0,i*.082);P([lemon,rose,blush,paper][i%4],0,0,-39,-L,38,-L-82);
   P('#20004477',0,0,-39,-L,-11,-L-45);pop()
  }pop();break}
 case 10:{// one banner across the seam, exact 88-beat catch
  for(let i=0;i<16;i++){
   let x=i*100,f=q=>218+154*sin(q*.44-v*.8)+122*o,g=q=>594+121*cos(q*.44+v)+115*n;
   P(rose,x,0,x+101,0,x+101,f(i+1),x,f(i));P(azure,x,900,x+101,900,x+101,g(i+1),x,g(i));
   P(i%2?lemon:black,x,f(i),x+101,g(i+1),x+101,f(i+1))
  }break}
 case 11:{// snapped bow-tie knots
  for(let i=0;i<4;i++){
   let x=198+i*401,Y=410+97*cos(i+v*.73);
   push(x,Y,.14*sin(i+v));P(paper,-29,0,196,-269-55*o,167,146+88*flash);P(i%2?tang:lemon,-177,-155-54*n,51,5,-163,306+74*cos(i*.69+v));P(black,-81,-71,34,-18,-22,91);pop()
  }break}
 case 12:{// folded warning chevrons
  for(let i=-4;i<11;i++){
   let x=i*223+mod(v*123,223),d=290+99*o;
   P(i%2?black:tang,x,0,x+137,0,x+137+d,465,x+d,465);
   P(i%2?blush:azure,x+d,465,x+137+d,465,x+148+99*n,900,x+99*n,900)
  }break}
 case 13:{// colour planes pivot into the wind
  for(let i=0;i<13;i++){
   let Y=i*74,q=sin(i*.42-v*.49);
   P(i%2?black:rose,0,Y,760+510*q,Y-23,632+439*q,Y+48,0,Y+76);
   P(i%3?azure:lemon,1600,Y,775+510*q,Y,1014+388*q,Y+59,1600,Y+79)
  }break}
 case 14:{
  for(let i=0;i<11;i++){
   let x=i*149,Y=148+22*i+274*o+146*w,W=66*(1-w)+12;
   P(i%3?ice:paper,x-W,Y,x+W,Y-74,x+128*o+21,963);
   P(i%2?rose:azure,x-W,Y,x+33*n,-55,x+12,Y-77)
  }break}
 }
}
window.botanical=(ctx,F)=>{c=ctx;t=F.t;b=F.beat;l=F.low;m=F.mid;h=F.high;hit=F.hit;c.save();if(F.id===21)woodcut();else if(F.id===17)stone();else flags();c.restore()};
})();

;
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
function underside(){
 c.translate(-800,-450);
 window.saeWater(c,'below',r,L,M,m)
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
 let z=1+2.4*smooth(q)+.08*th;
 for(let i=0;i<94;i++){
  let x=(rnd(i+13)-.5)*284*z,y=(rnd(i+77)-.5)*255*z;
  at(x,y,rnd(37+i)*r*.52,rnd(i+5)*2.32+.29);
  slab(-41,-66,82,131,18,-18,P,BL,i%5?KA:WH);
  pop()
 }
 quartet(0,0,1+1.6*smooth(q),BL)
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
function currents(){
 c.translate(-800,-450);
 window.saeWater(c,'silk',r,L,M,m)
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
  let z=frac((i+r*.81)/14),a=z*9.42-t*.72,d=54+z*z*1167;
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
  let a=frac(r*.132+i*.145),x=-1400+a*2640,y=620*rnd(i+26)-301;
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
 9:[[16,field],[32,underside],[48,refraction],[64,rake],[80,scatter],[96,flood],[116,collide],[132,pane],[152,suspension],[172,waterfall],[188,breakwater],[208,shutter]],
 16:[[16,esc],[32,dive],[48,organ],[64,ribs],[80,trench],[112,hold],[116,impact],[120,gate],[136,spiral],[156,fold],[172,lattice],[192,lace]],
 20:[[16,runoff],[32,bamboo],[52,currents],[72,kanji],[88,needles],[108,scroll],[124,whirl],[144,cuts],[160,velocity],[188,ground],[200,reprise],[220,coda]]
};
window.immersion=(ctx,F)=>{
 c=ctx;Song=+F.id;t=F.t;Bt=t*2;
 let a=story[Song],i=0;
 while(i<a.length-1&&t>=a[i][0])i++;
 let [end,fn]=a[i],start=i?a[i-1][0]:0;
 D=end-start;r=t-start;q=sat(r/D);L=F.low;M=F.mid;m=F.high;h=F.hit;th=F.kick;
 let key=i+Song*35,u=frac(r/8),lock=fn===hold||fn===coda||fn===impact;
 let cut=lock?0:smooth((q-.13)/.45)*smooth((1-q)/.42);
 let z=1+(lock?0:.006*L+.007*th+.064*smooth(q)+cut*(.034+.042*rnd(key)));
 at(800,450,0,z);
 c.translate((rnd(411+key)-.5)*66*cut,(rnd(388+key)-.5)*44*cut);
 fn();pop()
};
})();

;
// Three visual scores, wholly clock derived. 1600 × 900.
(()=>{
'use strict';
const {sin,cos,PI,min,max,abs,floor,pow}=Math;
const wrap=(x,n)=>x-floor(x/n)*n;
const random=i=>wrap(sin(i*128.9+7)*7352.78,1);
const sat=x=>max(0,min(1,x));
const ease=x=>{x=sat(x);return x*x*(3-2*x)};
let c,t,u,a,b,h,l,m,k;
function at(x,y,r=0,s=1){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1)c.scale(s,s)}
function pop(){c.restore()}
function box(z,x,y,w,d){c.fillStyle=z;c.fillRect(x,y,w,d)}
function clear(z){box(z,-8,-8,1616,916)}
function P(z,...ps){c.beginPath();c.moveTo(ps[0],ps[1]);for(let i=2;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);c.fillStyle=z;c.fill()}
function L(z,width,...ps){c.beginPath();c.moveTo(ps[0],ps[1]);for(let i=2;i<ps.length;i+=2)c.lineTo(ps[i],ps[i+1]);S(z,width)}
function S(z,width){c.strokeStyle=z;c.lineWidth=width;c.stroke()}
function grad(x,y,X,Y,...colors){const g=c.createLinearGradient(x,y,X,Y);colors.forEach((z,i)=>g.addColorStop(i/(colors.length-1),z));return g}
function ellipse(z,x,y,w,d){c.beginPath();c.ellipse(x,y,w,d,0,0,2*PI);c.fillStyle=z;c.fill()}
function cut(cues){let i=0;while(i<cues.length-2&&t>=cues[i+1])i++;u=sat((t-cues[i])/(cues[i+1]-cues[i]));a=ease(u);return i}
// 07. Three sail pins, a bowed mast and a shifting train of pleats.
const slate='#122330',flake='#fffbec',mist='#9cb3bc',oat='#e6c184';
function sail(x,y,wide,H,bend,v,flipped=false){
 at(x,y);if(flipped)c.scale(-1,1);
 const q=t*.71+v*3;
 const wind=bend*(.87+.10*sin(q)+.095*l+.05*h);
 const bow=wind*.73,free=wind*.46+wide*.078*sin(q*1.7);
 function seam(i){
  let w=i*wide,drift=wind*(1-i)*.52,yy=H*(1-.32*i)+18*sin(.008*w+q)*i;
  const w1=w*.54+drift+bow*sin(.6+2.2*i),w2=w*1.13+free+60*sin(q+i*6);
  return [w1,H*.22,w2,H*.68,w,yy]
 }
 // Longer helical creases converge toward the halyard.
 const n=34;
 let p=seam(0);
 for(let i=1;i<=n;i++){
  let J=i/n,Q=seam(J);
  const v=sin(J*21-q*1.2+1.2*sin(J*8+.72*q))+.33*sin(J*52+q*.7);
  const br=floor(132+114*sat(.61+v*.43-.23*J));
  c.beginPath();c.moveTo(0,0);c.bezierCurveTo(...p);
  c.lineTo(Q[4]+.95,Q[5]);c.bezierCurveTo(Q[2]+1,Q[3],Q[0]+1,Q[1],0,0);
  c.fillStyle='rgb('+(br-floor((245-br)*.27))+','+(br+3)+','+(245-(245-br)*.66)+')';c.fill();
  if(i%6===0){c.beginPath();c.moveTo(0,0);c.bezierCurveTo(...Q);S('#23364363',1.7)}
  p=Q;
 }
 c.beginPath();c.moveTo(0,0);c.bezierCurveTo(...p);S(flake,5);
 L(slate,1.2,-13,4,-12,H+56,wide+165,H*.68-30);
 L(oat,4,wide,H*.68,wide+810,H*.45+26*sin(q));pop()
}
function ribbon(x,y,A,B,W,phase,z){
 const q=t*.63+phase,Y=y+sin(q)*A*.18;
 c.beginPath();c.moveTo(x,Y);
 c.bezierCurveTo(x+B*.23,Y-A,x+B*.73,Y+A*(1.5+.45*sin(q)),x+B,Y-W*.16);
 c.lineTo(x+B,Y+W*.21);c.bezierCurveTo(x+B*.65,Y+A*(1.4+.67*cos(q))+W,x+B*.28,Y-A+W,x,Y+W);
 c.closePath();c.fillStyle=z;c.fill()
}
function silk(){
 const n=cut([0,12,24,34.5,45,55.5,66,76.5,87,96,104]);
 clear([2,4,7,9].includes(n)?slate:grad(0,0,1460,955,'#627d89','#aec6c8','#f1e5cd'));
 const q=t*.75;
 switch(n){
 case 0:
  at(692,635-a*302,.31-.14*a);
  box(slate,-18,-2014,15,4000);L(flake,2,-40,-1400,-35,2030);
  sail(0,-570,130+764*a,1310,81+150*a,4);
  L(slate,1.4,-230,-1370,-428,1330);pop();break;
 case 1:
  at(800,383,-.29+.1*a,1.36+a*.64);
  sail(-398,-437,831,1327,124,2);
  sail(-484,-246,644,986,194,5,true);
  for(let j=0;j<4;j++)L(j%2?flake:slate,2,872-30*j,-900,-1102+j*20,752);pop();break;
 case 2:
  at(900-130*a,500,1.16+.31*a);
  for(let j=0;j<19;j++){
   let y=j*87-875;
   ribbon(-1170,y,361+110*cos(q+j*.32),2410,135,j*.15,grad(0,y-60,0,y+148,'#425665','#fcf8e6','#9daeb6','#132d40'))
  }pop();break;
 case 3:
  at(616+437*a,128,-.56+.71*a,1.5);
  for(let j=0;j<27;j++){let A=(j+.55)/26*PI;L(j%5?slate:flake,j%5?1.3:5,0,0,1590*cos(A+.05*sin(q+j)),1580*sin(A))}
  P(slate,-46,-1500,28,-1500,8,1400,-29,1446);
  sail(14,0,984,1061,100,2);pop();break;
 case 4:
  // Keys split into windblown slivers; their motion reverses with the echo.
  at(800,444,-.22+.32*a);
  for(let j=-32;j<=32;j++){
   const k=sin(j*.36+5*cos(PI*u)),r=cos(q+j*.18);
   let X=j*33+96*k,D=510+186*r+83*k+68*h*r;
   P(j%7?flake:oat,X-215,-800,X-185,-800,X+23,D-316,X,D-329);
   P('#568698',X,D-326,X+23,D-316,X+131,863,X+110,863);
  }pop();break;
 case 5:
  at(616+610*a,424,.08+.45*a);
  for(let i of [-1,1]){c.save();c.scale(i,1);sail(18+165*sin(PI*u),-871,1432,2250,158*sin(q),1);pop()}
  for(let j=0;j<19;j++){
   let Y=j*76-660;
   c.beginPath();c.moveTo(-442,Y);c.bezierCurveTo(-104,Y+92*cos(q+j),113,Y-111*sin(q+j*.6),463,Y-115);S(j%3?slate:oat,j%3?1.4:5);
  }pop();break;
 case 6:
  for(let j=0;j<6;j++){
   at(-341+427*j-441*a,150+146*cos(q*.5+j),-.39,.76);
   sail(-114,-200,458,1280,85,j);pop()
  }break;
 case 7:
  at(772,459,-.54+.46*a);
  for(let i=0;i<14;i++){
   const y=-350+i*48;
   ribbon(-1356,y,430*sin(.21*i+q),2750,82,i,grad(-900,0,820,0,'#a6b8b6','#fbf7e7','#416277','#fdeccf'))
  }pop();break;
 case 8:
  // Macro splice of separated fibres.
  at(750,440,.47+.11*sin(q));
  for(let j=-13;j<13;j++){
   let d=j*57;
   ribbon(-1310,d,455*cos(.4*j+q),2740,39+18*cos(.4*j+q),j,j%5?slate:flake)
  }pop();break;
 default:
  at(466+1797*a,728,-.37+.7*a);
  sail(-510,-1318,1112,1717,316,1);
  for(let j=0;j<7;j++)L(mist,1,-425,-1447,-590-j*55,1103);pop();
 }
}
// 08. A vertical city pours into its own negative.
const violet='#090e59',night='#080827',blue='#213ef5',flame='#ff3388',ice='#84e6ff';
function rain(dir,tilt,n=80){
 for(let j=0;j<2;j++){
   c.beginPath();
   for(let i=0;i<n;i++){
    const p=i*93+117*j,y=wrap(random(p)*1310+dir*t*(468+386*random(i)+264*j),1310)-290;
    const x=wrap(random(p+41)*1890+tilt*y,1890)-144,d=24+9*l+j*74;
    c.moveTo(x,y);c.lineTo(x+d*tilt,y+d);
   }
   S(j?'#afe6ff6a':'#eed6ff95',j?1.3:.92)
 }
}
function block(x,y,w,H,j,front){
 const z=front?night:violet;
 box(z,x,y-H,w,H);box(z,x+w*.12,y-H-21,w*.68,23);
 if(j%3===0)box(z,x+w*.2,y-H-88,3,88);
 let neon=j%3?flame:ice;
 box(neon,x+5,y-H+6,3,j%2?H*.61:54);
 if(j%2===0){
  box(neon,x+w-16,y-H-2,22,H*.58);
  for(let i=0;i<9;i++)box(z,x+w-16,y-H+14+i*H*.051,15,3.6);
 }
 c.beginPath();
 for(let i=0;i<13;i++)if(random(j*199+i)>.21)c.rect(x+15+4*(i%2),y-H+15+i*.07*H,w*(.18+random(j*i+5)*.3),3.8);
 c.fillStyle=front?'#566adc':'#b2c5ff';c.fill();
}
function ward(x,Y,r,k){
 at(x,Y,r,k);
 for(let d=0;d<2;d++){
  let W=138+d*36,dx=t*(32+54*d);
  for(let j=-9;j<=9;j++){
    const q=j+floor(dx/W)+441*d;
    block(j*W-wrap(dx,W),110*d,W+11,(210+318*random(q))*(1-d*.16),q,d)
  }
 }
 box(night,-1492,104,3190,980);
 pop()
}
function roof(x,y,w,H,sign){
 at(x,y);c.scale(sign,1);
 P(night,0,-860,w,-600,w,H,0,H);
 P('#1529ac',0,-297,w+68,-148,w+32,-93,0,-180);
 L(flame,5,0,-181,w+30,-93);
 for(let i=0;i<16;i++)box(i%3?'#63215b':flame,w*.063*i,-108,4,289);
 box(night,0,131,w,12);
 pop()
}
function wet(X,Y,z){
 for(let j=0;j<65;j++){
  const r=random(j+23),x=X+340*cos(7*j)*r+28*sin(j+t*3),y=Y+r*r*406;
  box(z,x,y,12+112*random(j),.75+9*r*random(j+3))
 }
}
function alley(){
 const n=cut([0,16.55,33.1,49.65,66.2,82.76,99.31,115.86,132.41,148.96,165.52,182.07,198.62,212]);
 clear(grad(0,69,43,899,n%4===3?flame:violet,blue,n%2?night:'#280842'));
 switch(n){
 case 0:ward(800,742+72*a,.04*sin(t*.4),1);break;
 case 1:
  for(let j=0;j<5;j++){roof(-54,620-j*69,804-j*128,301,1);roof(1666,600-j*51,813-j*104,311,-1)}
  P(night,750,473,863,473,1630,913,-30,913);wet(796,498,'#3248fa');wet(872,518,'#ec258174');
  for(let i=0;i<9;i++){let y=wrap(1.31*t+i,9),r=.069*pow(1.46,y);L(flame,3*r,800-82*r,423+39*r,800-186*r,441+39*r)}
  break;
 case 2:
  at(488+612*a,513,-.24);
  for(let j=0;j<19;j++){
   let k=wrap(t*.23+j,19)/19;
   P(j%3?night:flame,-1587,540-1450*k,-1654,538-1580*k,1347,586-1035*k,1312,586-937*k);
  }
  pop();break;
 case 3:
  ward(800,712,0,.81);
  for(let j=0;j<6;j++) {
   let y=75+j*58,x=-20;
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo(910,y+433,1664,y-74);S(night,j%3?3:8)
  }
  at(1101-680*a,729,.1);
  box(night,-32,-696,63,1227);
  for(let j=0;j<3;j++){box(night,-190,j*99-619,418,17);box(ice,-190,j*99-619,273,3)}
  box(flame,34,-388,151,342);
  for(let j=0;j<6;j++)box(night,55,-351+j*52,112-random(j)*73,22);pop();break;
 case 4:
  at(800,450,PI*a);
  for(let i=0;i<22;i++){const d=i*.966,r=221+sin(i*5)*81;
   at(0,0,d);P(i%4?night:violet,-53,r,103,r,405,991,-396,1021);
   L(i%3===0?flame:blue,7,41,r+10,178,817);
   for(let j=0;j<11;j++)box('#97c9ff8f',-38-j*6,r+23+25*j,44+j*6,5);
   pop()}pop();break;
 case 5:ward(800,217+42*sin(u*4),PI+.16*sin(t*.22),.86);break;
 case 6:
  ward(800,399+104*a,0,.69);box(grad(0,505,0,900,night,blue,night),0,472,1600,473);
  for(let j=0;j<25;j++){
   const x=70*j-50;box(j%3?blue:flame,x,475,8+random(j)*21,402*random(j+82))
  }wet(802,477,'#fa227f');wet(112,497,'#526ffe');wet(1339,504,'#1e2f9c');break;
 case 7:
  // Drying sheets over a lane; a slash of negative space inverts the rainfall.
  for(let j=0;j<13;j++){
   const x=j*167-181, y=628+166*sin(t*.58+j*.28);
   P(j%5?night:flame,x,0,x+160,0,x+202,y-41,x+49,y);
   L(blue,3,x+138,0,x+182,y-46)
  }break;
 case 8:
  for(let i=0;i<21;i++){
    let nn=i+floor(t*2),x=i*112-wrap(224*t,112)-127;
    box(night,x,-62,102,1206);box(nn%4?blue:flame,x+18,46+random(nn)*322,54,280+217*random(nn+2));
    for(let j=0;j<7;j++)box(night,x+18,288+40*j,54,3);
  }break;
 case 9:
  ward(798,431,-.04,.68);box(night,-28,625,1800,382);
  for(let j=0;j<21;j++)box('#101336',j*100-wrap(125*t,100),406,27,590);
  for(let y of [400,431,522,614,780])box(night,0,y,1600,18);
  box(flame,0,397,1600,8);wet(970,620,'#f44293af');break;
 case 10:
  at(744,550,1.27+.39*a);
  for(let j=0;j<13;j++){
    let x=156*j-1129;
    block(x,932,148,450+641*random(j),j,true);
    block(x,0,148,1182,j,false)
  }pop();break;
 case 11:
  for(let i=0;i<2;i++){
   const x=918+340*sin(PI*u*1.5);
   c.save();c.beginPath();c.rect(i?0:x,0,i?x:1600-x,900);c.clip();
   ward(800,i?760:86,i?0:PI,1.32);pop()
  }break;
 default:
  for(let j=0;j<20;j++) {
   const x=wrap(202*t+j*85,1700)-60;
   box(j%4?night:flame,x,0,64,934);box(blue,x,120+347*random(j),74,67);
  }
  box(night,0,0,1600,230*a);box(night,0,900-252*a,1600,389)
 }
 rain(n>=4&&n<=7?-1:1,n===2?.72:n===10?-.64:.04*sin(t*.36))
}
// 09. Cast iron, stretched hide, hand straps. Camera travel measured in beats.
const oil='#0c1e20',steel='#517679',lime='#e2f572',bronze='#e37a25',black='#021010',pearl='#f5ebc3';
function strap(x,y,K,r){
 at(x,y,r,K);
 box(oil,-11,0,22,120);box(steel,-6,0,4,117);
 L(black,24,0,107,-47,188,47,188,0,107);
 L(lime,15,0,107,-47,188,47,188,0,107);
 pop()
}
function cabin(A,flip){
 at(753+143*sin(t*.41),437+83*cos(.47*t)+11*h,A,flip?1.15:1);
 box(steel,-137,-98,274,226);
 box(black,-93,-75,188,190);box(pearl,-91,-72,182,129);
 for(let q of [-1,1]){
  c.save();c.scale(q,1);
  P(oil,0,-77,108,-78,1832,-1090,0,-1250);
  P(flip?lime:steel,88,-67,1801,-1249,2040,867,85,47);
  P(black,93,-58,1791,-1074,1822,282,92,19);
  P(steel,0,93,98,74,1896,1158,0,1597);
  L(lime,7,47,-78,630,-1010);
  L(black,16,43,78,856,1342);
  L(black,8,81,-66,1643,-1274);
  L(bronze,8,76,8,1980,242);
  for(let r=0;r<13;r++){
   let D=pow(1.229,r+wrap(.235*b,1)),x=92*D,H=D*70,y=H*.78;
   if(flip){
    P(pearl,x,-H*.58,x+12*D,-H*.62,x+12*D,H*.15,x,H*.14)
   }
   box(oil,x,-H,5*D,H*1.86);
   L(bronze,D*2.5,x+2*D,-H,x+2*D,H);
   // Vinyl seats, grab rail and riser.
   box(black,x*.51,y*.47,x*.64,H*.57);
   box(oil,x*.526,y*.085,x*.57,H*.57);
   box(bronze,x*.526,y*.083,x*.57,H*.042);
   box(flip?steel:'#447368',x*.56,y*.16,x*.47,H*.34);
   L(pearl,1.3*D,x*.98,y*.15,x*.97,-3*D,x*.68,-3*D,x*.67,y*.15);
   strap(x*.75,-H*.83,D*.16,.16*sin(t*1.88))
  }pop()
 }
 pop()
}
function engine(W){
 const q=b*PI;
 if(W){
  // Eccentric rods, mirrored around a displaced crank shaft.
  at(800,448,.07+.15*sin(u*PI),1.26);
  for(let i=-3;i<4;i++){
   const x=226*i,y=(74+18*h)*cos(q+i*PI*.5),d=56*sin(q+i*PI*.5);
   box(black,x-104,-800,208,1600);
   box(steel,x-88,-800,176,1600);
   box(oil,x-65,-800,130,1600);
   box(black,x-52,-800,104,1600);
   L(steel,47,x,y-92,x+d,241-y*.31);
   L(pearl,8,x+9,y-92,x+d+7,241-y*.31);
   box(grad(x-83,0,x+83,0,steel,pearl,steel,oil),x-83,y-228,166,166);
   for(let j=0;j<5;j++)box(black,x-83,y-212+j*15,166,4);
   box(bronze,x-83,y-228,166,8+11*h);
   ellipse(oil,x+d,241-y*.31,69,69);ellipse(steel,x+d,241-y*.31,37,37);
   ellipse(black,x+d,241-y*.31,24,24);
  }pop()
 }else{
  at(561+527*a,536,.3*t,.93+.38*a);
  ellipse(black,0,0,1321,1321);
  for(let i=0;i<42;i++){
   at(0,0,PI*i/21);
   P(i%6===0?bronze:steel,-5,219,31,219,170,968,109,990);
   L(pearl,4,13,217,127,919);
   pop()
  }
  ellipse(oil,0,0,328,328);ellipse(steel,0,0,278,278);ellipse(black,0,0,258,258);
  for(let j=0;j<26;j++){
   at(0,0,j*PI/13-.22*t);
   P(lime,-13,102,8,103,92,229,62,231);pop()
  }
  ellipse(black,0,0,108,108);ellipse(steel,0,0,66,66);
  pop()
 }
}
function doors(v) {
 let gap=52+435*ease(.5-.5*cos(b*PI/8))+20*l+19*h;
 at(800,455,.04*sin(t));
 for(let d of [1,-1]){
  c.save();c.scale(d,1);
  box(v?oil:steel,gap,-661,957,1413);
  box(black,gap,-651,34,1332);box(lime,gap+45,-645,7,1300);
  P(black,gap+94,-342,gap+463,-342,gap+463,62,gap+447,85,gap+79,85,gap+79,-297);
  box(v?bronze:"#a7bc61",gap+91,-322,337,378);
  for(let i=0;i<5;i++){
    const x=wrap(91*t+i*61,305);box(v?oil:steel,gap+91+x,-322,25,378);
  }
  P('#fffbd45a',gap+106,-322,gap+229,-322,gap+370,56,gap+256,56);
  box(bronze,gap+2,123,963,33);
  for(let j=0;j<9;j++)box(black,gap+93,197+j*21,306,10);
  pop()
 }pop()
}
function transit(){
 const n=cut([0,11.80,27.54,39.34,55.08,70.82,90.49,102.30,118.03,129.84,145.57,161.31,177.05,192.79,204]);
 clear(n===1?lime:n===8?"#6f9a84":oil);
 switch(n){
 case 0:
  cabin(-.045+.068*sin(4*u),false);
  if(u<.6){let x=805*(1-ease(u/.6));box(black,0,0,x,900);box(black,1600-x,0,x,900)}
  break;
 case 1:
  at(730+438*a,108,-.25+.17*a);
  for(let j=-5;j<5;j++){const x=330*j;box(black,x,-743,86,3000);box(steel,x+19,-743,8,3000)}
  box(oil,-2300,-87,5500,66);
  for(let j=-3;j<4;j++)strap(j*350,-49,2.89,.32*sin(t*2.58+.3*j));pop();break;
 case 2:engine(true);break;
 case 3:cabin(PI*a,true);break;
 case 4:engine(false);doors(false);break;
 case 5:window.saeWater(c,'gate',t-70.82,l,m,k);break;
 case 6:engine(false);break;
 case 7:window.saeWater(c,'gate',t-102.3+8,l,m,k);break;
 case 8:
  for(let j=0;j<12;j++){
    const x=wrap(j*237+t*142,2844)-480;
    P(black,x-290,0,x-133,0,x+118,900,x-40,900)
  }
  for(let j=0;j<4;j++)box(oil,0,632+j*51,1600,34);
  at(-348-764*a,82,.09);strap(0,0,7,.15*sin(t*2));strap(1428,0,6,-.21*sin(t*2));pop();break;
 case 9:engine(true);doors(true);break;
 case 10:cabin(-.7+.58*sin(u*PI),true);break;
 case 11:
  at(677,563,PI*.26,1.37);
  for(let i=-5;i<6;i++){
   const v=wrap(.25*b+i/11,1),x=215*i;
   box(v>.7?bronze:steel,x,-1600,187,3103);box(black,x,-390+323*sin(PI*v),187,1311);
   for(let j=0;j<11;j++)box(lime,x,991*v-911+23*j,187,4)
  }pop();break;
 case 12:
  window.saeWater(c,'gate',t-177.05+20,l,m,k);break;
 default:
  cabin(.16-.16*a,false);doors(false);
  let e=ease(3*u-2);box(black,0,0,808*e,900);box(black,1600-808*e,0,808*e,900)
 }
}
window.night=(ctx,F)=>{
 c=ctx;t=F.t;b=F.beat;l=F.low;h=F.hit;m=F.mid;k=F.high;
 c.save();c.globalAlpha=1;
 if(F.id===3)silk();else if(F.id===19)alley();else transit();
 c.restore()
};
})();

;
// Three studies in motion • spring tension, erosion, sympathetic vibration.
(()=>{
 const {PI,sin:S,cos:C,abs:A,min,max,floor,sqrt,exp}=Math, tau=2*PI;
 const frac=x=>x-floor(x), curve=x=>x*x*(3-2*x), ease=x=>curve(min(1,max(0,x)));
 const cache=new Map();
 function plate(key,w,h,draw){
   if(cache.has(key))return cache.get(key);
   const a=document.createElement('canvas'); a.width=w;a.height=h;
   draw(a.getContext('2d'),w,h);
   cache.set(key,a);if(cache.size>9)cache.delete(cache.keys().next().value);
   return a;
 }
 function grad(g,colors){colors.forEach((c,i)=>g.addColorStop(i/(colors.length-1),c));return g}
 function fill(c,col,x,y,w,h){c.fillStyle=col;c.fillRect(x,y,w,h)}
 function line(c,color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
 function stroke(c,x,y,u,v,col,w=2){c.beginPath();c.moveTo(x,y);c.lineTo(u,v);line(c,col,w)}
 function hoop(c,x,y,w,h,col,r=2){c.beginPath();c.ellipse(x,y,w,h,0,0,tau);line(c,col,r)}
 function jump(x){x=frac(x);return 4*x*(1-x)}
 const clay=['#fff6cb','#ff7935','#da3116','#5f0b19','#ffa050'],
       gold=['#ffffff','#ffed9a','#ba8135','#391c04','#f8d488'],
       jade=['#e7fffc','#75eee0','#119190','#032531','#3fc2bd'],
       lead=['#cfedf4','#578c99','#1e4753','#041021','#5c8897'],
       ivory=['#fffdf3','#fbf0db','#dfd7bb','#7f7a6c','#fffdcc'],
       brass=['#421b19','#916337','#fcdb87','#fff5cb','#d7a256','#6c3919','#3c2019','#160d12','#a17640'],
       pearl=['#182138','#43616e','#9bc4ce','#edffff','#67868c','#243645','#132534','#060e1e','#62737e'];
 function bead(c,x,y,r,col){
   const a=plate('o'+col[0],300,300,k=>{
     k.fillStyle=grad(k.createRadialGradient(97,74,1,141,131,172),col);
     k.beginPath();k.arc(150,150,149,0,tau);k.fill();
     k.fillStyle='#fffeeeae';k.beginPath();k.ellipse(84,57,31,10,-.53,0,tau);k.fill()
   });c.drawImage(a,x-r,y-r,2*r,2*r);
 }
 function rod(c,x,y,l,d,col=brass){
   fill(c,grad(c.createLinearGradient(0,y-d/2,0,y+d/2),col),x,y-d/2,l,d)
 }
 function spring(c,x,y,u,v,h,col,w){
   c.beginPath();c.moveTo(x,y);c.quadraticCurveTo((x+u)/2,(y+v)/2+h,u,v);line(c,col,w)
 }
 function mobile(c,f,j,p){
   const {t,low:l,mid:m,high:r,hit:h,beat:b}=f, a=b/3, z=.13*S(t*.67), sun=[0,3,5,8].includes(j);
   const bg=sun?['#f4ebca','#d6c5a8','#aa9b86']:j===4?['#873819','#551b17','#230f14']:['#195761','#0b2e39','#031421'];
   const thread=sun?'#132734':'#f6de99';
   fill(c,grad(c.createLinearGradient(-200,-400,0,550),bg),-802,-452,1604,904);
   const sc=1+.006*h+.115*(j%2?p:1-p);
   c.scale(sc,sc);
   if(j===0){ // Cantilever
     c.translate(-100+130*p,-230);c.rotate(z);
     rod(c,-600,0,1180,21,pearl);stroke(c,0,-550,0,0,thread,5);
     for(let i=0;i<3;i++){
       c.save();let y=220+48*i-90*jump(a+i/3);
       c.translate(492*i-492,0);c.rotate(.18*S(t*1.28+i));
       stroke(c,0,0,0,y,thread,2);bead(c,0,0,22,gold);
       c.translate(0,y);c.rotate(.18*C(t*1.62+i));
       rod(c,-153,0,330,10);stroke(c,-125,0,-125,117,thread);
       bead(c,-125,127,57+i*9,[jade,gold,clay][i]);stroke(c,96,0,96,74,thread);hoop(c,96,116,92,92,thread,6);
       bead(c,96,116,29+h*5,lead);c.restore()
     }
   }else if(j===1){
     c.save();c.translate(-800,-450);
     window.saeWater(c,'skip',t-40*60/122,l,m,r);
     c.restore();
   }else if(j===2){ // Epicyclic cradle seen edge-on
     c.rotate(-.33+.32*S(p*3));c.translate(-100*p,30);
     for(let i=0;i<7;i++){
       c.save();c.rotate(.31*S(t*.4+i*.65)+.20*i-.6);
       let R=140+i*74,k=.83*t*(i%2?-1:1)+i*2,y=R*(.25+.05*l);
       hoop(c,0,0,R,y,i%2?'#eba456':'#8cdad2',i%3?2:7);
       bead(c,R*C(k),y*S(k),20+37*jump(a+i/3),[ivory,clay,gold][i%3]);c.restore()
     }
     bead(c,0,0,94+15*m,jade)
   }else if(j===3){ // Marimba rails
     c.rotate(.47-.2*p);c.transform(1,0,-.28,1,0,0);
     for(let i=-9;i<=10;i++){
       const y=i*71,u=frac(t*.24+i*.077);
       rod(c,-1300,y+16,2600,27,i%2?brass:pearl);
       for(let k=-1;k<2;k++)bead(c,(u+k-.5)*1650,y-26-60*jump(2*b/3+i/3),36+8*S(i),[clay,lead,jade][(i+9)%3])
     }
   }else if(j===4){ // A suspended marionette of oxidised curved plates
     c.rotate(-.4+.66*p);
     for(let i=0;i<14;i++){
       const x=-608+i*91,y=218*S(i*.48-.7*t)+50*S(i+t*2),w=7+97*A(S(i*.36+t*.8));
       stroke(c,x,-900,x,y,'#ffb795',1.2);
       c.fillStyle=grad(c.createLinearGradient(x-w,y,x+w,y),i%3?brass:pearl);
       c.beginPath();c.ellipse(x,y,w,188,.13*S(t+i),0,tau);c.fill();bead(c,x,y,22,ivory)
     }
   }else if(j===5){ // Newton's cradle
     c.translate(0,-370+190*p);c.rotate(-.13);
     for(let i=-4;i<=4;i++){
       c.save();c.translate(137*i,0);
       const end=i===4?min(0,S(a*PI)):i===-4?max(0,S(a*PI)):0;
       c.rotate(end*.95+.02*S(t+i));spring(c,-36,-270,0,480,0,thread,2);stroke(c,36,-270,0,480,thread);
       bead(c,0,480,69,i===0?clay:A(i)===4?gold:lead);c.restore()
     }
   }else if(j===6){ // Piston garden
     c.rotate(.1*S(t*.42));c.translate(-90*p,-250);
     for(let k=0;k<3;k++)for(let i=-3;i<=3;i++){
       let q=frac(a+i/3+k/4),x=249*i+80*(k%2),y=k*225+67*S(i*.9+t)-24*l;
       c.fillStyle=grad(c.createLinearGradient(x-110,y,x+110,y),k===1?brass:pearl);
       c.fillRect(x-110,y,220,800);
       c.beginPath();c.ellipse(x,y,110,45,0,0,tau);c.fillStyle='#061923';c.fill();
       hoop(c,x,y,110,45,thread,4);hoop(c,x,y,93-36*q,36-14*q,'#8dc0b6',1.6);
       bead(c,x,y-12-jump(q)*166,54,[jade,ivory,clay][k])
     }
   }else if(j===7){ // Bow waves
     for(let i=0;i<23;i++){
       const y=(i-11)*27,d=260*S(t*1.14+.185*i)*(1+.33*m);
       spring(c,-900,y+116,900,y-116,d*2,i%4?'#a6d6bc':'#ffe096',i%4?1:5);
       if(i%8===2){let q=.5+.31*S(.95*t+i*.26);
         bead(c,(2*q-1)*900,y+116*(1-2*q)+4*d*q*(1-q),66+h*8,[gold,clay,ivory][floor(i/8)])}
     }
   }else if(j===8){ // Camera rolls around a hand-cranked spring
     c.rotate(.14+.38*S(t*.35));c.translate(-110*p,0);
     for(let i=-13;i<15;i++){
       const x=i*63,y=225*S(t*1.9+i*.32),radius=22+16*C(t*1.9+i*.32);
       rod(c,x-9,y,18,12);stroke(c,x,y,x,-y,thread,6);
       bead(c,x,y,radius,clay);bead(c,x,-y,44-radius*.7,jade);
     }
   }else{ // Mercury droplets release
     c.rotate(-.15*p);for(let i=0;i<66;i++){
       let q=frac(i*.61803+t*(.06+.013*(i%6))),x=S(i*98.4)*850*(.3+.8*q),y=680-1430*q;
       let d=4+90*(.5+.5*C(4.6*i))**7;
       stroke(c,x,y,x,y+280*(1-p),'#889e9377',1);bead(c,x+30*S(t+i),y,d,[jade,ivory,gold][i%3])
     }
   }
 }
 const minerals=[
  '04283e 074b5f 1d9092 8fcfc3 faf2cf edcda1 cb9762',
  '132738 1e565d 528486 bdcdbc fff2cf f7bf90 c96245',
  '041432 112c5e 2067a4 79c7cf f1fffb e2d4b2 aa7842',
  '0a1e22 113832 42715d 9cb582 ebdfa0 e4a854 b35b24',
  '150f2a 362443 824c68 d88d82 ffeec8 ebafa3 aa706a',
  '012732 00535b 008784 5ab695 f5efcc d1b184 b99766'
 ];
 function delta(j){
   return plate('delta'+j,1120,740,(k,w,h)=>{
     const colors=minerals[[0,1,2,3,0,4,5,2,1,5,3][j]].split(' ').map(x=>[0,2,4].map(i=>parseInt(x.slice(i,i+2),16)));
     const pic=k.createImageData(w,h),o=pic.data, rows=new Float32Array(w*2);
     let seed=7312+j;
     const rand=()=>((seed=Math.imul(seed,1664525)+1013904223|0)>>>0)/4294967296;
     let lut=[];
     for(let i=0;i<256;i++){
       let t=i/256*6,l=floor(t),p=frac(t);lut[i]=colors[l].map((v,n)=>v+(colors[l+1][n]-v)*p)
     }
     // Bend the underlying field first, before tracing terraces.
     for(let i=0;i<h;i+=2)for(let k=0;k<w;k+=2){
       let x=(k-w/2)/350,y=(i-h/2)/350,u=x+.132*S(y*4+j)+.048*S(x*7+y*5+j),
           v=y+.12*C(5*x-j)+.03*S(9*y+6*x),m=.5*S(10*x+5*y)+.25*C(18*y-7*x)+.12*S(25*x+28*y)+.06*C(62*x-46*y),z;
       switch(j){
       case 0:z=S(v*5-u*3+1.7*S(3*u+v))*.66+.36;break;
       case 1:z=1-2.9*A(u-.55*S(v*4));break;
       case 2:z=.27+C(12*sqrt(u*u*.43+v*v)+m)*.69;break;
       case 3:z=.35+S((u+v*.52)*17+.9*C(4*v)+.7*m)*.57;break;
       case 4:z=.13+S(u*6)*S(v*6)+.46*C(u*2+v*3);break;
       case 5:z=.61-2.3*A(v+.43*u*u-.3*C(u*4));break;
       case 6:z=.2+.84*C(4*u+3*v+3*C(3*v+2.6*u));break;
       case 7:z=.3+.81*S(7*v-3*u+2*S(u*4-v))*S(4*u);break;
       case 8:z=.73-1.75*A(S(4*u+v*4)+.75*S(5*v));break;
       case 9:z=.32+.52*S(3*v+5*u)+.22*C(7*v-u*11);break;
       default:z=1-1.64*sqrt(u*u+v*v*.68)+.36*S(v*7+u*6)
       }
       z+=.128*m+.004*S(x*230+y*140);
       let d=rows[k];rows[k]=z;let slope=i?max(-1,min(1,19*(z-d))):0;
       let a=lut[max(0,min(255,128+floor(z*114)))],shine=6*C(z*61)+12*slope+24*(frac(z*16)<.08)+24*(A(z-.37)<.035);
       for(const l of [0,4,w*4,w*4+4]){
         let adr=4*(i*w+k)+l,v=shine+(rand()-.5)*(z>.33?48:20);
         o[adr]=a[0]+v;o[adr+1]=a[1]+v;o[adr+2]=a[2]+v;o[adr+3]=255
       }
     }
     k.putImageData(pic,0,0)
   })
 }
 function estuary(c,f,j,p){
   const {t,hit:h,low:l,high:r,mid:m}=f, tex=delta(j),w=860-180*(j%2?p:1-p)-12*l;
   const x=560-w/2+(p-.5)*214,y=370-w*.28125+62*S(t*.17);
   for(let i=0;i<900;i+=10){
     let wave=13*S(t*.47+i*.006+j)+5*C(.67*t-i*.024)+.9*S(2*t+i*.07);
     c.drawImage(tex,x+wave,y+i*w/1600,w,10*w/1600,-800,i-450,1600,10)
   }
   c.fillStyle='#ffffedd9';
   for(let i=0;i<168;i++){
     let k=frac(i*.31+t*.055),v=S(t*2.4+i*173.82);
     if(v<.4)continue;
     let x=(k-.5)*1750,y=290*S(6*k+j+t*.18)+S(31*i)*125+34*v;
     c.fillRect(x,y,(1+4*r+3*h)*v,1.8)
   }
   c.beginPath();
   for(let i=0;i<12;i++){
     let x=frac(.62*i+.055*t)*2340-1170;
     for(let y=-460;y<=460;y+=20){
       let u=x+S(.006*y+t*.33+j)*95+S(y*.027-t)*8+i*i*.05;
       if(y===-460)c.moveTo(u,y);else c.lineTo(u,y)
     }
   }
   line(c,'#fffee82f',.7+m)
 }
 function pipe(c,x,y,w,col=brass){
   const g=grad(c.createLinearGradient(x,0,x+w,0),col);
   fill(c,g,x,y,w,1700);
   c.beginPath();c.ellipse(x+w/2,y,w/2,w*.18,0,0,tau);c.fillStyle='#100f18';c.fill();line(c,g,2);
   fill(c,'#060911dd',x+.22*w,y+w*.98,w*.56,.35*w);fill(c,'#fff2a8',x+.22*w,y+1.33*w,w*.56,1.4);
   fill(c,'#ffde7b66',x,y+w*2,w,3)
 }
 function vault(c,x,y,w,h,col){
   c.beginPath();c.moveTo(x-w,y+h);c.lineTo(x-w,y+w*1.7);c.bezierCurveTo(x-w,y+w*.64,x-.55*w,y+w*.5,x,y);
   c.bezierCurveTo(x+.55*w,y+w*.5,x+w,y+w*.64,x+w,y+w*1.7);c.lineTo(x+w,y+h);line(c,col,2)
 }
 function rose(c,n,rev){
   let el=plate('rose'+n,1040,1040,k=>{
     k.translate(520,520);
     for(let i=0;i<n;i++){
       k.rotate(tau/n);
       for(let j=0;j<6;j++){
         let w=640/n-j*4;
         k.beginPath();k.moveTo(0,104);k.bezierCurveTo(-w*2.4,340,-w*2.1,364,0,482-12*j);
         k.bezierCurveTo(w*2.1,364,w*2.4,340,0,104);
         if(!j){k.fillStyle=i%2?'#0a3247':'#733723';k.fill()}
         line(k,j%2?'#a76638':'#e9ba6b',j===0?6:1.1);
       }
       hoop(k,0,331,25,25,'#ffd894',3);hoop(k,0,331,19,19,'#996132',3);
       for(let j=0;j<5;j++)hoop(k,0,121+j*29,4+j*2,4+j*2,'#fff3ba',1)
     }
     for(let j of [57,79,101,111,474,483,492,498])hoop(k,0,0,j,j,'#efc774',j%2?3:1.4)
   });
   c.save();c.rotate(rev);c.drawImage(el,-520,-520);c.restore()
 }
 function bell(c,x,y,s,angle){
   c.save();c.translate(x,y);c.rotate(angle);c.scale(s,s);
   rod(c,-62,-5,124,23);stroke(c,0,-6,0,403,'#9e773e',15);bead(c,0,433,48,gold);
   c.beginPath();c.moveTo(-270,370);c.bezierCurveTo(-111,278,-233,0,0,0);c.bezierCurveTo(233,0,111,278,270,370);c.closePath();
   c.fillStyle=grad(c.createLinearGradient(-260,0,260,0),brass);c.fill();
   for(let j of [73,78,86,256,261,266,344,352]){
     const d=j<100?144:j<320?182:239;spring(c,-d,j,d,j,32,'#ffdf899c',j%2?4:1.5)
   }
   hoop(c,0,369,274,32,'#c98a47',12);c.fillStyle='#160e11';c.fill();
   c.restore()
 }
 function cathedral(c,f,j,p){
   const {t,hit:h,mid:m,high:r,beat:b,low:l}=f;
   const cold=[2,4,8,10].includes(j),bright=cold?'#b5f6fc':'#ffcd78',col=cold?pearl:brass;
   fill(c,grad(c.createLinearGradient(0,-450,0,470),cold?['#041627','#18526a','#061421']:['#080e1a','#622f24','#170e16']),-802,-452,1604,904);
   c.save();
   let s=.92+.19*(j%2?p:1-p)+.014*h;
   c.scale(s,s);
   if(j===0){ // solitary bell
     for(let i=0;i<22;i++)vault(c,0,-570+i*24,740-i*15,1500,i%4?'#d5804733':'#ffd9a077');
     c.translate(0,-310+p*74);c.scale(1.12,1.12);
     bell(c,0,0,1.05,.29*S(2.06*t));
     for(let i=0;i<8;i++){
       const d=frac(i/8+t*.15);hoop(c,0,475,173+700*d,53+d*101,'#ffecbb66',3*(1-d))
     }
   }else if(j===1){ // nave
     for(let i=0;i<=12;i++){
       let d=frac(i/13+p*.46),w=54*exp(2.9*d);
       vault(c,0,46-w*1.15,w,1500,bright);
       vault(c,0,41-w*1.15,w+5,1500,'#b9774e');
       for(let k of [-1,1]){stroke(c,0,46,k*w,46+w*.54,'#e8955122',3);bead(c,k*w,46+w*.55,w*.039+3,gold)}
     }
     for(let i=0;i<22;i++){let x=frac(i/22+t*.062);hoop(c,0,45+x*x*600,x*1300,x*60,'#d6925e99',1.4)}
   }else if(j===2){ // rising flutes
     c.rotate(-.19+.16*p);
     for(let i=-18;i<=18;i++)pipe(c,i*54-25,-171+220*C(i*.27+t*.85)+90*S(t*.62+i)-42*l,51,i%4?pearl:brass)
   }else if(j===3){
     c.translate(-520+480*p,95-140*p);
     c.scale(1.46,1.46);rose(c,18,t*.045);c.scale(.46,.46);rose(c,12,-t*.11);bead(c,0,0,44+10*m,gold)
   }else if(j===4){ // hammered metal seen from beneath
     c.rotate(-.18+.33*p);
     for(let i=0;i<47;i++){
       let q=frac(i/47+.086*t);
       hoop(c,-240+q*440,75*S(t*.42+q*3),47+q*1000,31+q*q*540,i%3?'#b3f5ff66':bright,1.5+q*q*5)
     }
     c.translate(-240,75*S(t*.42));bead(c,0,0,84+23*l,gold)
   }else if(j===5){ // five voices
     c.rotate(.07*C(t*.4));
     for(let i=-2;i<=2;i++){
       let y=-280+184*C(t*.57+i*1.64),x=i*342;
       stroke(c,x,-800,x,y,bright,5);vault(c,x,y-196,155,1140,'#ebb96499');
       bell(c,x,y,.51+.04*m,S(t*(1.6+i*.13)+i)*.24)
     }
   }else if(j===6){ // cathedral of organ pipes folding like a concertina
     for(let k of [-1,1]){
       c.save();c.scale(k,1);
       for(let i=0;i<18;i++){
         let y=-420+32*i+103*S(i*.43+t)+85*m;
         pipe(c,850-47*i,y,45,col)
       }c.restore()
     }
     for(let i=0;i<9;i++)vault(c,0,-412+i*10,265-i*12,1260,bright)
   }else if(j===7){ // brass fan vault
     c.translate(180*S(p*4),365);c.rotate(.15*S(t*.26));
     for(let i=0;i<55;i++){
       let d=(i-27)*.061;
       c.save();c.rotate(d);
       const y=-770+153*S(i*.27+t*.79)-35*l;
       stroke(c,0,80,0,y,i%3?'#ffbc6d':'#ffdca1',i%3?3:7);
       hoop(c,0,y+88,22,88,'#fcb65e',2);bead(c,0,y,13,gold);
       c.restore()
     }
     for(let i=0;i<7;i++)hoop(c,0,0,150+i*17,150+i*17,bright,2)
   }else if(j===8){ // silver sanctuary
     for(let i=-4;i<=4;i++){
       let x=i*221+148*p,y=-330+136*C(i+t*.4);
       for(let k=0;k<6;k++)vault(c,x,y+k*13,105-k*6,1100,k%3?'#aec7b98a':'#fff3b9');
       c.save();c.translate(x,y+174);c.scale(.147,.147);rose(c,12,.088*t+i);c.restore();
       for(let k=-1;k<=1;k++)pipe(c,x+k*35-15,y+312+32*S(i+k+t),31,pearl)
     }
   }else if(j===9){
     c.rotate(.34-.66*p);c.translate(0,40);
     for(let i=0;i<38;i++){
       const y=i*27-500,x=302*S(.41*t+i*.12)+230*S(p*5);
       rod(c,-1330,y,1265+x,24,brass);rod(c,x+65,y,1250-x,24,pearl);
       bead(c,x,y,14+5*r,i%3?gold:ivory)
     }
   }else{ // two cymatic crowns, fading into ripples
     c.rotate(-.04*t);
     for(let i=0;i<18;i++){
       let R=78+35*i+14*m;
       c.beginPath();
       for(let k=0;k<=150;k++){
         const a=k*tau/150,w=R+S(7*a+t*1.36+.61*i)*(21+18*r)+S(a*4-t*.83)*27;
         c.lineTo(w*C(a),w*S(a))
       }
       line(c,i%3?'#78bfcd99':'#f8de9b',i%3?1.6:4)
     }
   }
   c.restore();
   c.fillStyle='#fff3bfab';
   for(let i=0;i<96;i++){
     let d=1+frac(i*.661)*3+r;
     c.fillRect(788*S(12*i)+18*S(t*1.1+i),460-935*frac(i*.77+t*(.013+.009*S(i))),d,d)
   }
 }
 const sequences={
   18:[mobile,[0,40,80,120,160,192,232,272,320,368]],
   2:[estuary,[0,32,64,96,128,160,192,224,260,296,332]],
   10:[cathedral,[0,16,32,52,76,96,112,144,176,208,232]]
 };
 window.objects=(c,f)=>{
   const [paint,marks]=sequences[f.id];
   let j=0;
   while(j+1<marks.length&&f.beat>=marks[j+1])j++;
   let since=f.beat-marks[j],dur=(marks[j+1]||f.beat/f.t*f.d||400)-marks[j],p=since/dur;
   c.save();c.translate(800,450);
   if(f.id===2&&j>0&&since<2.25){
     paint(c,f,j-1,1);
     c.globalAlpha=ease(since/2.25)
   }
   paint(c,f,j,p);c.restore()
 };
})();

;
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
 default:
  base('#100d0d','#081213','#030507');spray(570,'#cdeeff43');
  for(let j=0;j<41;j++)drop(rand()*1700,rand()*920,1+rand()**7*19,-.2);
 }
}
function heads(){
 let q=fract(F.beat),hit=max(at,(1-q)**8*.52);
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
 // Leave the misty lake overlay and its original timing intact.
 if(f.id===13 && n>=7 && n<=9){
  window.saeWater(ctx,n===7?'springs':'mirror',t-(n===7?126.9:141.3),lo,mi,hi);
  return
 }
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

;
/* Hollow Wood Parade · Field plates. Coordinates are in the score's local seconds.
   Picidae (unidentified source), Menura novaehollandiae. All engravings original. */
(()=>{
'use strict';
const ranges=window.aviaryWindows={21:[[0,24],[32.56,55.06],[76,96],[136,152],[200,214]]};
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
function picid(near,F){
 let blow=0,last=100;
 for(const time of tapTime){
  const dt=t-time;
  blow=max(blow,exp(-sq(dt/(dt<0?.062:.095))));
  if(dt>=0)last=dt
 }
 blow=Math.min(1,blow+.32*F.strike);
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
 if(last<.68){
   c.save();c.globalAlpha*=1-last/.68;
   for(let i=0;i<8;i++){
    const d=last*(207+(i*79%271)),size=4+F.strike*6+(i%3)*2;
    c.save();c.translate(262-d*(.37+.62*sin(i*1.9)),-228-d*(.15+.84*cos(5.7*i))+310*last*last);
    c.rotate(i+last*(i%2?-4:5));c.fillStyle=[paper,ochre,teal,scarlet][i%4];
    if(i%2)c.fillRect(-size*.5,-size*.5,size,size);
    else{c.beginPath();c.moveTo(-size,-.5*size);c.lineTo(size,0);c.lineTo(-size,.5*size);c.fill()}
    c.restore()
   }
   c.restore()
  }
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
// Two slightly detuned combs. A contact sends a bend down the fibres.
function bamboo(F){
 const u=t-42, turn=smooth((u-3)/4), release=smooth((u-9)/2.8);
 const tone=c.createLinearGradient(0,0,1600,900);
 tone.addColorStop(0,'#03161a');tone.addColorStop(.57,'#06282b');tone.addColorStop(1,'#010c15');
 c.fillStyle=tone;c.fillRect(0,0,1600,900);
 const strikes=[...tapTime,...windTime].filter(q=>q<t&&q>t-2.5);
 const wave=(k,d)=>strikes.reduce((a,q)=>{
  const z=t-q-d;
  return a+(z>0?sin(12*z)*exp(-3.2*z)*(windTime.includes(q)?1:.38)*cos(k+q):0)
 },0);
 const breath=sin(.86*u),focus=690+205*breath+42*wave(1,0),cy=440+78*cos(.69*u);
 // Let the aperture open out of the field at the first wood strikes.
 const opening=smooth((u+9.44)/9.44);
 const radius=(103+36*turn+8*F.low)*opening;
 dot(focus,cy,radius,'#0c1421');
 push(800,450,-.23+.36*turn-.21*release+.98*(1-opening));
 for(let k=0;k<2;k++){
  const d=k*2-1, displace=d*(29+57*turn)*sin(.91*u+.58);
  const g=c.createLinearGradient(-870,-440,860,420);
  ['#16464b',k?'#71e4c3':'#ffecc9',k?'#d9ffa5':'#ffbf65',k?'#317e80':'#ef6c32','#12393f'].forEach((v,i)=>g.addColorStop(i/4,v));
  c.beginPath();
  for(let j=-142;j<=142;j++){
   const x=j*(k?11.55:11.02),phase=j*.033+.88*u;
   const drift=90*sin(phase)+d*42*cos(j*.043-u*.8);
   const a=wave(phase,.13),b=wave(phase+.4,.41),l=wave(phase+1,.7);
   const neck=sin(j*.022+u*.43)*(.72+.25*F.mid);
   const bend=(210+turn*186)*neck;
   c.moveTo(x+drift+displace,-910);
   c.bezierCurveTo(x+drift+210*d+100*a,-525,x-bend*.37-120*d+52*b,-232,x*.82+displace+65*b,0);
   c.bezierCurveTo(x*.64+bend*.37+120*d+78*b,232,x-bend-230*d+90*l,475,x*1.4+drift+displace,886);
  }
  c.lineWidth=k?2.85:3.36;c.strokeStyle=g;c.stroke();
 }
 pop();
 // Invert only inside the moving aperture. It reveals the same interference in negative.
 c.save();c.globalCompositeOperation='difference';dot(focus,cy,radius,'#ec4722');c.restore();
 dot(focus,cy,radius,'#ff3013ad');
}
// A single flock of contours. Each line is a cubic spine with cross-sections at
// the nape, wing and tail. Alternating barbs leave the same spine in opposite
// directions on a drum strike, then interlace again on the recovery stroke.
function feathers(F,n,start,stop){
 const ly=n===2||n===4,late=n>=3, a=max(start,4),u=(t-a)/(stop-a);
 if(u<=0||u>=1)return;
 const d=stop-a, r=t-a;
 const on=smooth((r-.35)/min(2.7,.18*d))*smooth((d-r-.36)/min(2.36,.18*d));
 if(!on)return;
 let knock=0;
 for(let v of tapTime)knock=max(knock,exp(-sq((t-v)/.125)));
 const tone=F.mid||0,bass=F.low||0,peak=F.hit||0;
 const swing=.56*F.high+.24*knock+.2*peak;
 let divide=smooth((u-.268)/.211)*smooth((.803-u)/.171);
 if(n===3)divide=smooth((u-.221)/.19)*smooth((.841-u)/.24);
 if(ly)divide=smooth((u-.229)/.227)*smooth((.858-u)/.256);
 const smear=sin(PI*divide),spread=divide*(1-.14*knock);
 const flow=smooth((u-.079)/.16)*smooth((.931-u)/.171);
 const A=ly?(late?1:-1):(late?-1:1);
 const orbit=sin(PI*u)*(.5+.5*cos(t*.88));
 const red=late?(ly?'#ee6c26':'#bc2817'):(ly?'#ff6c38':'#ff431b'),bone=late?(ly?'#ffee9b':'#1b4741'):'#ffeccb',blue=late?(ly?'#ffc57e':'#b75232'):(ly?'#8ceed6':'#69e3db');
 const bg=ly?(late?'#461b27':'#111621'):(late?'#f2e4bf':'#081b27');
 c.save();c.globalAlpha*=on;
 // The opening at the point of impact grows out of the same call, never a hard cut.
 const seedX=ly?805:late?332:1080, seedY=ly?460:late?389:184;
 if(on<1){
  c.beginPath(); c.ellipse(seedX,seedY,1810*on,1490*on,0,0,2*PI);c.clip()
 }
 c.fillStyle=bg;c.fillRect(-2,-2,1604,904);
 c.lineCap='round';c.lineJoin='round';
 const zoom=ly?1.03+.32*orbit:1.18+.08*sin(t*.76);
 const V=late?-.75:.66;
 // The branches, the long feathers and the pressure waves use the same vortices.
 let cx=800+37*cos(.6*r),cy=(ly?468:431)+35*sin(r*.75)+32*smear;
 const phase=r*.83+F.beat*.24;
 const spin=late?(ly?PI*(.08+1.66*flow)+.14*cos(t*.66):-.4+1.75*spread+.18*cos(t*.5)):ly?(.35*sin(phase*.66)+smear*V):.1*sin(phase*.5)+smear*V*.59;
 const focus=late?1+(ly?.42:1.10)*sin(PI*u)**2:1;
 push(cx,cy,spin,A*zoom*focus,zoom*focus);
 function trace(col,w){
  c.strokeStyle=col;c.lineWidth=w;c.stroke()
 }
 for(let lane=0;lane<2;lane++){
  const side=lane?1:-1;
  let turn=(1-side)*.5;
  let q=1-2*divide*turn;
  // Opposed strands orbit instead of flipping through a zero-width silhouette.
  const dx=-side*spread*(late?(ly?175:127):(ly?321:296)),dy=side*(142*smear+33*sin(phase)*spread);
  const tilt=ly?(side*.29*spread+smear*.93):side*(.064*divide+.79*smear);
  push(dx,dy,tilt,1-(late?.49:.27)*divide);
  let peck=2.5+knock*25, ex=66*q+side*smear*58,ey=-152+peck+6*sin(phase*.7+side*divide);
  const reach=152+64*swing;
  for(let j=0;j<48;j++){
   const k=2*j+lane,v=k/95, f=2*v-1;
   const bar=cos(f*PI/2),hatch=cos(phase*.7+v*10+side*.4);
   let pitch=sin(phase*1.7+f*4.5+side*divide);
   let t0=ly?1.88+.85*f+.6*smear:1.7+.42*f+.25*smear;
   // Tail tips fan into the full frame. The diagonal strip flips into a pair of eyes.
   let arc=ly?(245+98*bar+95*tone+24*pitch):(244+92*bar+44*pitch);
   let X=ly?(-420*cos(t0*2.5)*q-118*q):q*(76+205*f+46*hatch);
   let Y=ly?-arc+180+232*sin(t0*2.5):arc+103*f;
   let fluid=smear*(1+.18*side*pitch);
   let curl=(ly?2.7:1.65)*f+side*smear+phase*.25;
   let rearX=-156*q+99*f*q, rearY=127+44*f;
   let x1=rearX-155*q*bar+113*f*fluid+56*fluid*cos(curl);
   let y1=rearY+103*bar+95*f+83*fluid*sin(curl);
   let x2=-177*q*bar+142*f*q+fluid*278*cos(curl);
   let y2=12-97*f+fluid*244*sin(curl);
   let x3=ex-54*q+62*q*f+13*sin(f*2.1);
   let y3=ey+82+35*f;
   let nebula=(.29+.71*flow)*smear;
   X+=side*nebula*(350*sin(phase*.44+f*4)+132);
   Y+=nebula*(294*cos(phase*.42+f*4)-125);
   let wave=sin(f*4.3+phase+.062*k*side);
   let capX=ex+q*(40+61*f)+nebula*100*wave;
   let capY=ey+f*57-23*bar+nebula*80*cos(phase+f*4);
   let bill=ex+q*(reach+22*knock)+nebula*145*wave;
   let tip=ey+11+peck+f*2+smear*175*sin(curl);
   // Solid flecks of vermilion always stay on the same side of each stroke.
   if(late&&ly){
    const z=sin(f*2.35+phase*.7),R=545+99*bar+93*z;
    X=R*cos(v*PI*1.92+phase*.18);
    Y=R*sin(v*PI*1.92+phase*.18);
    x1+=169*z; y1+=117*cos(curl);
   }
   let hue=k<12?red:k<39?bone:k<66?blue:k<86?'#378786':bone;
   let wt=(k<12?3.95:1.32+.93*bar+.79*swing)*(1-.36*smear);
   c.beginPath();c.moveTo(X,Y);
   if(ly)c.bezierCurveTo(X+q*(140-262*f),Y-224-88*hatch,x1+q*298,y1-467-236*pitch,rearX,rearY);
   else c.quadraticCurveTo(x1+q*138,y1+46,rearX,rearY);
   c.bezierCurveTo(x1-92*q*bar,y1-53,x2-122*q*bar,y2+8*pitch,x3,y3);
   c.bezierCurveTo(x3-q*136*bar,y3-91-44*bar,ex-95*q*bar,ey-113*bar,capX,capY);
   c.quadraticCurveTo(ex+q*(96+32*v),ey+23*f-3*bar+peck,bill,tip);
   trace(hue,wt);
   // The beak opens directly into resonant wood grain instead of a separate waveform layer.
   let widen=220+225*smear+62*bass+24*wave;
   if(k%2===0||divide>.25){
    c.beginPath();c.moveTo(bill,tip);
    c.bezierCurveTo(bill+q*(45+knock*58),tip+11*f,bill+q*(33+widen*abs(f)),tip+237*f,bill+q*(76+120*wave+71*smear),tip+794*f);
    trace(k%11===0?red:k%5===0?bone:(late&&!ly?'#5f7163':'#408d91'),(k%11===0?2.5:1.13)*(k%2?smooth((divide-.25)/.32):1))
   }
  }
  // Iris is the pole of the resonator; its rings expand, then become the second iris.
  for(let j=0;j<14;j++){
   let l=j/13,rad=14+56*l*l+smear*l*178+(4+7*l)*swing;
   c.beginPath();c.ellipse(ex-18*smear*l,ey+43*smear*l,rad*(1+.45*smear),rad*(.93-.22*smear),side*.48,0,PI*2);
   trace(j%3?bg:bone,j%3?2.12:1.27)
  }
  dot(ex,ey,23+knock*4,bg);dot(ex,ey,15+knock*4,red);dot(ex,ey,6.5,bg);dot(ex+3,ey-4,2.6,bone);
  pop()
 }
 pop();pop()
}
window.aviary=(ctx,F)=>{
 if(+F.id!==21)return;
 t=F.t;const n=ranges[21].findIndex(([a,b])=>t>=a&&t<b);
 if(n<0)return;
 const [s,e]=ranges[21][n];
 c=ctx;h=F.high||0;age=(t-s)/(e-s);
 c.save();c.lineCap='round';c.lineJoin='round';
 // Cover both full woodcut plates, including the first and last frame.
 if(n===1){bamboo(F);c.restore();return}
 c.globalAlpha*=smooth((t-s)/(s===0?.24:1.28))*smooth((e-t)/1.43);
 const drift=sin(t*.4)*25;
 spray(-68,230+drift,.19,1.21,teal);
 spray(1683,756-drift,3.46,1.37,sea);
 if(n===0||n===3)picid(n===3,F);
 else lyre(n===4);
 spray(1713,71+drift,2.66,1.2,teal);
 spray(-162,860+drift,-.49,1.5,night);
 c.restore();
 if(n!==1)feathers(F,n,s,e)
};
})();

;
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
  window.saeSilk(c,t,low,mid,hi,true)
 }else{

  murmuration(true);surface(.84)
 }
 done()
};
})();

;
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

;
/* Kashiwa / score for a folding spring. The recordings name no species. */
(()=>{
'use strict';
const windows=window.chorusWindows={7:[[6,24],[50,68],[106,126],[162,180]]};
const {sin,cos,PI,min,max}=Math;
const clamp=x=>max(0,min(1,x));
const ease=x=>(x=clamp(x),x*x*(3-2*x));
const ink='#030d16',paper='#fffde5';
const pigments=[
 ['#baff98','#51e2ca','#103c44'],
 ['#ffd79d','#ff7281','#371c4a'],
 ['#f2ffad','#a9baff','#173552'],
 ['#eaffbc','#75ffcb','#07474d']
];
let c,t,F,light,foil,dark,voice;
function enter(x=0,y=0,r=0,z=1,h=z){
 c.save();c.translate(x,y);c.rotate(r);c.scale(z,h)
}
function exit(){c.restore()}
function B(...q){c.bezierCurveTo(...q)}
function stroke(k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function wash(x,y,X,Y,...keys){
 const g=c.createLinearGradient(x,y,X,Y);
 keys.forEach((k,i)=>g.addColorStop(i/(keys.length-1),k));return g
}
function leap(s){
 const divide=ease((s-7.8)/3.8)-ease((s-13.4)/4.4);
 const phase=.76*s, air=.45+.37*sin(phase)+.17*voice;
 c.fillStyle='#09091c';c.fillRect(0,0,1600,900);
 enter(800+50*sin(phase*.6),450+31*cos(phase*.5),.15*sin(s*.42));
 c.globalCompositeOperation='lighter';
 // One membrane divides along its seam. Both halves keep the same pulse.
 for(const d of [-1,1]){
  enter(d*(18+302*divide),d*105*sin(phase*.7)*divide,d*divide*(.38+.26*sin(phase)),1-.34*divide);
  c.scale(d,d);
  for(let k=0;k<2;k++){
   const g=wash(-210,-320,530,265,...(k?['#112340','#5dc8b4','#b7da60','#064d56']:['#421549','#e64459','#852980','#160d59']));
   c.beginPath();
   for(let j=0;j<91;j++){
    const f=(j+.5)/91,v=f*PI, b=sin(v*2+phase+k*.23);
    const w=sin(v)*(634+70*F.low+102*b), tip=cos(v)*(403+66*air);
    const twist=k*94*sin(phase*1.38+v*2)+52*air;
    const base=38*sin(v*4+phase)+twist*.36;
    c.moveTo(base,tip*.16);
    c.bezierCurveTo(-258+b*150,tip*1.68+twist,w*.98,tip*1.61-twist,w,tip*.62);
    c.bezierCurveTo(w*1.24,-tip*.58+twist,w*.15,twist-435*b,base,tip*.16);
   }
   stroke(g,k?2.05:2.38);
  }
  exit();
 }
 exit();
}
const join=(x,y,u)=>x+u*(y-x);
function reed(j,v,phase,opening){
 const u=v-.5,h=sin(PI*v),a=sin(phase+.48*v),q=cos(phase*.64);
 const fold=106+opening*176+23*q;
 switch(j){
 case 0:case 1:{
  let f=j?fold*.51:fold,w=77+f*.24;
  return [52,-17,-41,-64-u*w,-139,-f-u*w,-318+29*j,-f*.91,
   -365+31*j,-f*.92,-429+12*j,-f*.85,-462+12*j,-f*.93]
 }
 case 2: // loaded brush along the spine
  return [-437,39,-315,21+27*u,-129,-27+87*u,-14,-15+24*u,
   87,-10+27*u,96,-24+17*u,169,-48]
 case 3:case 4:{
  let y=-218+123*(j-3)+70*a+56*q*u;
  return [154,-42,235,-112+47*u,239,y+86*u,338,y-5+16*u,
   414,y-6+8*u,424,y+72*u,505-63*(j-3),y+71+29*u]
 }
 case 5:case 6:{
  let d=(j-5)*48,b=-198+d+64*a;
  return [-49+d,0,-80+d,9,-157+d,45+60*u,b,175-d*.85+47*u,
   b-20,168-d*.85+44*u,b-98,49+18*u,b-173,61]
 }
 default:return [105,-16,161,9+28*u,181,64+22*u,184,95,
  198,94+5*h,239,111+17*u,288,71]
 }
}
// A changing cubic, not an opacity animation. Its six handles become
// the crease and counter-crease of a single folded sheet as the note opens.
function prism(j,v,i,phase){
 let h=(j+.55*v)/8, theta=h*PI*2,p=sin(phase+h*5);
 const bend=(v-.5)*234,ray=523+44*p+76*F.mid;
 if(i===1){
  let y=-355+710*h+48*p;
  return [-635,y, -344+69*p,y-246*sin(theta+phase),-116,317*cos(theta+phase)+bend,
   0,73*p+54*(v-.5),145,-417*cos(theta+phase)+bend,379,-y+238*sin(theta+phase),653,-y]
 }
 let u=theta+phase*.29,a=cos(u),b=sin(u);
 if(i===2){
  return [8*b,16*a,-574,b*557+bend,-735*a-52,369+p*105,
   5,-90*a,727*b,-379+116*p,546,481*a+bend,4*b,-29*a]
 }
 let r=ray*(.72+.26*sin(3*theta+phase));
 return [0,0,213*a-327*b,213*b+327*a,
   r*a-178*b,r*b+178*a,r*a,r*b, r*a+138*b,r*b-138*a,
   262*a-183*b,262*b+183*a,0,0]
}
function pull(i,u,s){
 const ramp=(a,b)=>ease((u-a)/(b-a));
 const split=ramp(.345,.583)-ramp(.702,.918);
 const liquid=ramp(.17,.405)-ramp(.438,.602)+ramp(.681,.817)-ramp(.86,.994);
 const phase=s*.853+i*.85,open=.46+.31*sin(phase*1.5)+.17*F.mid;
 // The image grows through an incision in the preceding plate. It drains
 // into the existing fibres over exactly the original edge lengths.
 const span=ease(s/1.52)*ease((windows[7][i][1]-t)/2.34);
 if(span<=0)return;
 const cx=i===3?839:800,cy=i===3?436:450;
 enter(cx,cy);
 c.save();c.rotate(i===1?-.61:i===2?-.18:-.38);
 c.beginPath();c.ellipse(0,0,1480,1150*span,0,0,2*PI);c.clip();
 c.rotate(i===1?.61:i===2?.18:.38);
 const top=['','#0d071e','#060d19','#020e14'][i];
 c.fillStyle=wash(-380,-510,220,490,top,dark,ink);
 c.fillRect(-930,-540,1860,1080);
 const paperScale=(.55+.45*span);
 // The split follows a diagonal, a counter-rotating pair and a radial orbit.
 const ang=i===1?-.26+.18*sin(s*.61):i===2?.41*cos(s*.91):.63*sin(s*.71);
 const bend=i===1?-.06+.33*sin(phase*.33):i===2?-.06+.215*cos(phase*.63):-.19+u*.45;
 const spread=split*(i===3?377:365);
 for(let k=0;k<2;k++){
  const d=k?1:-1;
  const rot=bend*(1-split)+d*.16*split+.19*liquid*sin(phase);
  const x=d*spread*cos(ang)+(1-split)*54*sin(phase*.59);
  const y=d*spread*sin(ang)+(1-split)*(63+28*cos(phase*.57));
  let size=(1.19-.54*split-.11*liquid+.02*F.low)*paperScale;
  enter(x,y,rot,size);
  const inkA=k?foil:light;
  const inkB=k?light:paper;
  const pool=wash(-476,-208,477,50,inkA,inkB,inkA,inkB);
  for(let j=0;j<8;j++){
   const n=[23,18,13,9,8,8,6,6][j];
   c.beginPath();
   for(let l=0;l<n;l++){
    let v=(l*2+k+.5)/(2*n);
    // Reflect just one comb. Its continuously changing pitch is the moiré.
    if(k)v+=.123*sin(v*PI)*sin(phase+j+v*3.67);
    let A=reed(j,v,phase,open);
    let w=clamp(liquid+.14*sin(j*1.3+phase)*sin(PI*liquid));
    let H=prism(j,v,i,phase+.128*d);
    for(let m=0;m<14;m++)A[m]=join(A[m],H[m],w);
    c.moveTo(A[0],A[1]);B(A[2],A[3],A[4],A[5],A[6],A[7]);
    B(A[8],A[9],A[10],A[11],A[12],A[13])
   }
   stroke(j<2?pool:j%2?inkA:inkB,
    (j<2?1.23:j===2?1.79:1.34)+.29*split+.38*voice)
  }
  exit()
 }
 c.restore();exit()
}
window.chorus=(ctx,frame)=>{
 if(frame.id!==7)return;
 const i=windows[7].findIndex(([a,b])=>frame.t>=a&&frame.t<b);
 if(i<0)return;
 c=ctx;F=frame;t=F.t;
 [light,foil,dark]=pigments[i];
 let [a,b]=windows[7][i],s=t-a,u=s/(b-a);
 voice=clamp(.7*F.high+.3*F.hit+.18*sin(t*4.1)**2);
 c.save();c.lineJoin='bevel';c.lineCap='butt';
 if(!i){
  c.globalAlpha*=ease(s/1.52)*ease((b-t)/2.34);
  leap(s)
 }else pull(i,u,s);
 c.restore()
};
})();

;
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

;
// A tide shelf, two acoustic chambers in ice, and a river opening toward daylight.
(()=>{
const win=window.plateauWindows={17:[[12,30],[66,90],[152,172]],22:[[20,38],[72,88],[150,174]],13:[[12,30],[84,102],[146,182]]};
const pi=Math.PI,tau=2*pi,{sin,cos,pow,abs,exp}=Math,cl=x=>Math.min(1,Math.max(0,x)),ease=x=>.5-.5*cos(pi*cl(x)),frac=x=>x-Math.floor(x);
const R=x=>frac(37313.39*sin(x*75.79+.754));
let c,t,p,k,lo,mi,hi,hit,art={};
function wash(y,h,a,b){const g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,a);g.addColorStop(1,b);c.fillStyle=g;c.fillRect(0,y,1600,h)}
function disc(x,y,r,q){c.fillStyle=q;c.beginPath();c.arc(x,y,r,0,tau);c.fill()}
function stroke(q,w){c.lineWidth=w;c.strokeStyle=q;c.stroke()}
function contour(fn,col,b=1000,step=6){
 c.beginPath();c.moveTo(-10,b);
 for(let x=-10;x<=1610;x+=step)c.lineTo(x,fn(x));
 c.lineTo(1610,b);c.closePath();c.fillStyle=col;c.fill()
}
function plate(name,w,h,fn){
 if(art[name])return art[name];
 let original=c,cv=document.createElement('canvas');cv.width=w;cv.height=h;c=cv.getContext('2d');fn();c=original;
 art={};art[name]=cv;return cv
}
function grain(seed,n){
 for(let j=0;j<n;j++){
  const q=j+seed;c.fillStyle=j%3?'#150f0b11':'#ffffe737';c.fillRect(R(q)*1600,R(q+.7)*900,.3+4*R(q+1.5),.3+1.2*R(q+4.9))
 }
}
function cedar(x,y,h,color,i){
 c.fillStyle=color;c.fillRect(x,y-h,1+h/66,h);
 c.beginPath();
 for(let j=1;j<11;j++){
  const w=h*(.034+.008*j)*(1+.61*R(j+i)),cy=y-h+h*j*.084;
  c.moveTo(x,cy-h*.113);c.lineTo(x-w,cy+h*.051);c.lineTo(x-.25*w,cy);c.lineTo(x+w,cy+h*.023);c.lineTo(x,cy-h*.113)
 }
 c.fill()
}
function lake(){
 if(k===2){
  // The sun gets its shape from the empty, unpainted half of the sheet.
  const sheet=plate('horizon',1600,900,()=>{
   wash(0,660,'#d9c9ad','#fff8df');grain(9,21000);
   for(let j=0;j<138;j++){
    let x=R(j)*1600,y=R(4.7*j)*545;c.fillStyle='#8c6a4410';c.fillRect(x,y,2+126*R(j+2),R(j+5)*2.6)
   }
  });
  c.drawImage(sheet,0,0);
  let sx=914,sy=492-231*ease(p*1.35);
  disc(sx,sy,137,'#ca3122');disc(sx-2,sy-3,135,'#d73925');
  // Pine paths at three distances are drawn on the same paper, in different washes.
  for(let j=0;j<4;j++){
   let r=(x)=>445+57*j-137*pow(abs((x-845)/860),1.2)-42*sin(.006*x+j*6+9)-13*sin(.021*x+j)-6*cos(.052*x+j)+7*R(Math.floor(x/5)+j);
   let q=['#9e9e8d','#737e77','#374f53','#162e37'][j];
   let move=15*p*(j+1);
   contour(x=>r(x+move),q,675,4);
   for(let m=0;m<126;m++){
    let x=R(m+.4*j)*1770-move;
    if(j===3&&x>600&&x<1190)continue;
    cedar(x,r(x+move)+9,(6+R(95+m)*21)*(1+j*.47),q,m)
   }
   if(j<3){let y=358+j*53+13*sin(.4*t+j);wash(y,100,'#fff7db00','#faf3d8be')}
  }
  wash(634,266,'#b0bab0','#234556');
  for(let j=0;j<198;j++){
   let z=frac(j*.395474+t*.012),y=635+z*267,x=sx+sin(2*t+j*.32)*z*65+sin(.6*t+j)*14;
   c.fillStyle=j%5===0?'#fff1ce':'#d8442a';
   let w=8+R(j)*154*(1-z*.77);c.fillRect(x-w/2,y,w,1.2+3*z);
   c.fillStyle='#fffad374';c.fillRect(1600*frac(R(j)+t*.027*z),y,12+R(j+.5)*86,1+z)
  }
  for(let j=0;j<9;j++){let x=61*j-13;cedar(x,900,150+(1-j*.104)*(175+361*R(j)),j%2?'#10282e':'#13262b',j)}
  for(let j=0;j<6;j++)cedar(1620-j*32,943,126+22*(6-j)+112*R(j+.1),'#0f252b',j);
  return
 }
 if(!k){
  wash(0,900,'#fff9e9ee','#96aca4bf');
  const ridge=plate('sumi',1600,900,()=>{
   for(let j=0;j<6;j++){
    let r=x=>160+128*j+124*sin(x*.0036+j*4.2)+37*cos(x*.014+j*6.4)+11*sin(x*.076)+19*R(x);
    let q=['#666e732e','#51595b5a','#424b4d83','#2e3c3d9e','#17242ad0','#152229'][j];
    contour(r,q,980,3);
    for(let i=0;i<155;i++){
     const x=1600*R(3.55*i+j),y=r(x);
     cedar(x,y+6,14+R(i*.7)*12*(j+1),q,i+3*j)
    }
    wash(175+j*128,131,'#f8f4dc00','#efe9d4c0')
   }
   grain(831,16828)
  });
  c.save();c.translate(800,490);c.scale(1+p*.18,1+p*.18);c.drawImage(ridge,-800,-490);c.restore();
  for(let j=0;j<7;j++){
   let y=144+96*j+14*sin(j+t*.59);wash(y,66,'#fef8de00','#fff9e945');wash(y+66,50,'#fff9e945','#fef8de00')
  }
  return
 }
 // Looking straight down. Silver seams of current divide into fast and slack water.
 wash(0,900,'#081c27c5','#276970bb');
 for(let j=0;j<4;j++){
  let x=235+j*370,y=240+135*(j%2);
  c.beginPath();c.ellipse(x,y,74+j*4,94,.44,0,tau);c.fillStyle='#102229';c.fill()
 }
 for(let i=0;i<107;i++){
  let x=i*15.4,y0=frac(R(i)+t*(.16+.18*R(i+.43)))*1210-310;c.beginPath();
  for(let y=y0;y<y0+265;y+=6){
   let d=x-(235+370*Math.round((x-235)/370)),u=y-240-135*(Math.abs(Math.round((x-235)/370))%2);
   c.lineTo(x+111*Math.sign(d)*exp(-d*d/13550-u*u/32200)+12*sin(y/49+i*.201)+6*sin(3*t+y*.08),y)
  }
  stroke(i%5?'#c8e5c299':'#fff9df',1+R(i)*4)
 }
}
function moire(ice){
 wash(0,900,ice?'#b7cbcfde':'#ebe4cfeb',ice?'#dfe8dfd0':'#e0dbccc4');
 for(let side=0;side<2;side++){
  c.save();c.translate(755+side*120*sin(t*.33),450+side*74*cos(t*.38));c.rotate((ice?.71:-.23)+side*.084*sin(t*.43));
  c.beginPath();
  for(let j=1;j<135;j++){
   let z=j*(9.4+side*.19);
   if(ice){
    c.moveTo(z,0);c.ellipse(0,0,z,z*.72,0,0,tau)
   }else{
    let y=z*1.56-999;
    c.moveTo(-1230,y);c.bezierCurveTo(-340,y-330+90*sin(.019*y+t*.47),306,y+557-83*sin(t*.46),1230,y-210)
   }
  }
  stroke(side?(ice?'#244658ae':'#193a40cb'):'#0d1f28c2',3.7+mi*.32);
  c.restore()
 }
}
function under(){
 if(k===1){moire(false);return}
 const j=k===0;
 let shelf=plate('shelf'+k,1600,900,()=>{
  for(let n=0;n<5;n++){
   const r=x=>(j?655:261)+n*(j?54:-53)+119*sin(.004*x+.3*n)+27*sin(.03*x)+8*R(x)-66*cos(x*.014);
   contour(r,['#648286','#405b68','#213d4a','#112935','#071824'][n],j?960:-45,3)
  }
  grain(9,10444)
 });
 c.drawImage(shelf,0,0);
 for(let a=0;a<30;a++){
  c.beginPath();
  for(let x=-5;x<1610;x+=9){
   let z=t*.9+a*.04;let y=(j?663:263)+(j?-1:1)*(a*5.2+72*sin(x*.004+z*.44)+23*sin(.016*x+z)+5*sin(.16*x+z));
   c.lineTo(x,y)
  }
  stroke(a%6===0?'#fff9dbe8':'#aeddd66a',a%6?1:2.8)
 }
}
function ice(){
 if(k===1){moire(true);return}
 if(!k){
  wash(0,900,'#142736bd','#0e1e3782');
  for(let j=0;j<57;j++){
   let r=3+49*R(j+.6)**3,x=1640*R(j)+sin(t*.32+j)*18,y=990-frac(R(j+.4)+t*(.012+.014*R(j)))*1120;
   c.beginPath();c.ellipse(x,y,r,r*.73,.2,0,tau);stroke('#cffafeab',1.2);disc(x-r*.47,y-r*.35,.12*r,'#f0ffffef')
  }
  return
 }
 wash(0,900,'#a2b7bf5e','#1677779a');
 for(let j=0;j<29;j++){
  let u=frac(R(j)+t*.28),x=90+R(j+.4)*1420,y=450+R(j+.7)*455;
  c.beginPath();c.ellipse(x,y,161*u,46*u,0,0,tau);stroke('rgba(236,255,243,'+(1-u)+')',1.2);
  c.beginPath();c.moveTo(x,y);
  for(let a=0;a<65;a++)c.lineTo(x+sin(a*.108+.54*t+j)*a*.87+1.7*a,y-a*9);
  stroke('#f3fff31a',8+R(j+.31)*45)
 }
}
window.plateau=(ctx,f)=>{
 const range=win[f.id];k=range.findIndex(([a,b])=>f.t>=a&&f.t<b);if(k<0)return;
 const [a,b]=range[k];t=f.t-a;p=t/(b-a);lo=f.low;mi=f.mid;hi=f.high;hit=f.hit;
 c=ctx;c.save();c.globalAlpha=ease(t/1.25)*ease((b-f.t)/1.45);
 if(f.id===17)under();else if(f.id===22)ice();else lake();c.restore()
}
})();

;
// Three impressions from two slightly misregistered engraved plates.
(()=>{
'use strict';
const windows=window.waterprintWindows={21:[[108,128]],16:[[32,52]],20:[[124,144]]};
const {PI,sin:S,cos:C,abs,floor,min,max,exp}=Math;
const TAU=2*PI,frac=x=>x-floor(x),hash=i=>frac(S(i*78.927+37)*61072.63);
const ease=x=>(x=min(1,max(0,x)),x*x*(3-2*x));
const soot='#0c1516',iron='#184048',red='#bd331d',rice='#fff3cd',snow='#fffbe9';
let c,r,p,lo,mid,hi,hit,beat;
function at(x=0,y=0,a=0,z=1,b=z){c.save();c.translate(x,y);if(a)c.rotate(a);if(z!==1||b!==1)c.scale(z,b)}
function back(){c.restore()}
function path(){c.beginPath()}
function fill(k){c.fillStyle=k;c.fill()}
function ink(k,w){c.strokeStyle=k;c.lineWidth=w;c.stroke()}
function seg(x,y,u,v){c.moveTo(x,y);c.lineTo(u,v)}
function dot(x,y,w,h,k,a=0){path();c.ellipse(x,y,w,h,a,0,TAU);fill(k)}
function wash(y,h){let g=c.createLinearGradient(0,y,0,y+h);g.addColorStop(0,'#e4dbbcdf');g.addColorStop(.44,'#fffbeae4');g.addColorStop(1,'#dadbbeda');return g}
// Dry brush. A saturated belly and dry fibres that separate along the edges.
function drag(x,y,X,Y,bow,w,k=soot){
 const u=X-x,v=Y-y,n=Math.hypot(u,v);
 at(x,y,Math.atan2(v,u));
 path();c.moveTo(0,0);
 c.bezierCurveTo(n*.2,bow-.92*w,n*.63,bow+.13*w,n,0);
 c.bezierCurveTo(n*.69,bow+.31*w,n*.12,bow+.62*w,0,0);
 fill(k);path();
 for(let i=0;i<12;i++){
  let a=hash(47+i)-.5,e=.84+hash(35+i)*.21;
  c.moveTo(hash(i)*8,w*a*.51);
  c.bezierCurveTo(n*.2,bow+w*a*1.9,n*.63,bow+w*(.5*a+hash(24+i)*.24),n*e,w*a*.43)
 }
 ink(k,max(.83,.025*w));back()
}
function fleck(x,y,d,z,k=soot){
 at(x,y,d,z);
 path();
 for(let i=0;i<69;i++){
  let u=hash(34+i),X=46+u*223,Y=(.5-hash(i))*u*239,w=(1.2+hash(i+91)*5)*(1.1-u);
  c.moveTo(X,Y);c.lineTo(X-2*w,Y+w);c.lineTo(X+4*w,Y-w);c.closePath()
 }
 fill(k);back()
}
// Sliced timber with two slowly shifting centres and a woodpecker's wedge.
function wood(){
 let x=547+498*ease(p),d=1-ease((r-14)/6);
 at(x,452+54*S(.26*r),-.32+.55*p);
 let appear=ease(r/2.4)*ease((20-r)/2.35);
 let radius=416*appear+28,ys=.895;
 // The bark is built from several broken crescents, open at the knot.
 for(let i=0;i<10;i++){
  let a=hash(i+4)*TAU+S(i)*.22,rim=radius+18+hash(i)*29;
  path();c.ellipse(0,0,rim,rim*ys,.02,a,a+.37+hash(i+2)*3.15);
  ink(i%3===1?rice:soot,i===3?19:3+hash(i+5)*6)
 }
 c.save();path();
 for(let j=0;j<79;j++){
  let a=j*TAU/79,R=radius+16*S(5*a)+8*S(11*a)+hash(j)*9;
  c.lineTo(C(a)*R,S(a)*R*ys)
 }
 c.closePath();fill(wash(-455,910));ink(soot,7);c.clip('nonzero');
 for(let j=0;j<2;j++){
  at(j?33+49*C(.38*r):-35,j?42*S(.33*r):-26,j?.088+.054*S(.26*r):0);
  path();
  for(let i=0;i<45;i++){
   let R=9+i*(j?11.41:11.91);
   c.moveTo(R,0);c.ellipse(0,0,R,R*.89,0,0,TAU)
  }
  ink(j?'#18181cec':'#242023e6',j?4.26:4.57);
  back()
 }
 back();
 drag(-165,-1,108,56,-38,109);dot(-54,4,63,54,soot);
 dot(-59,-2,12,11,rice);
 path();seg(-60,-1,5,29);ink(red,4);
 drag(-64,-76,-157,-360,65,21);drag(-101,-146,-59,-281,-16,9);
 fleck(-45,-42,-1.22,.75);
 // The knock is local to the beak, not a vibration of the entire plate.
 at(628+56*d-47*hit,139-226*p,-.19+.17*S(.62*r)+hit*.034);
 path();seg(435,-176,89,-139);c.lineTo(-264,15);c.lineTo(416,64);c.closePath();fill(soot);
 drag(235,-197,-243,12,41,38,rice);
 drag(184,-23,-266,12,7,23,red);
 path();seg(-187,13,253,-50);ink(rice,2.7);
 fleck(-233,14,2.92,.69+.26*mid,red);
 dot(-259,15,7+2*hit,6,rice);
 back();back()
}
function brook(){
 const a=.46*r, split=ease((r-4)/4)-ease((r-12)/6);
 c.fillStyle='#f1edd7';c.fillRect(0,0,1600,900);
 c.save();c.translate(790+101*S(a*.86),442+57*C(a*.79));c.rotate(-.34+.17*S(a));
 // Refracted ripples run edge to edge. Two neighbouring vortices
 // carry the same lines into tapered fins as they pass one another.
 for(let side of [-1,1]){
  c.save();c.scale(side,side);
  const x=73+271*split+42*C(a*1.2),y=-86-84*S(a*.86)-74*split;
  for(let k=0;k<2;k++){
   const phase=a+.24*k, flow=119*S(.83*r+side)+k*46*C(a*2);
   c.beginPath();
   for(let j=0;j<66;j++){
    const v=j/66,w=v*PI,bend=130*S(2*w+phase),rad=1+.38*mid;
    const dy=685*v+61*S(w+phase)+k*38*S(4*w-r*.82);
    c.moveTo(-1550,-dy+flow);
    c.bezierCurveTo(-823,401-dy+flow,-662,-dy-285+bend,x-195,y-dy*.91);
    c.bezierCurveTo(x+351+v*393,y-dy*.83-92,x+356+v*217,y+dy*.3+bend+204,x-68,y+23+dy*.22);
    c.bezierCurveTo(x-494+350*v,y-102-81*rad*S(w),x-78,y-195*v-64,x+17,y-48*v);
   }
   c.strokeStyle=k?'#0c716d':'#071d27';c.lineWidth=k?2.08:3.21;c.stroke();
  }
  c.beginPath();c.arc(x+64,y-38,13+7*hi,0,TAU);c.fillStyle='#ff3920';c.fill();
  c.restore();
 }
 c.restore();
}
window.waterprint=(ctx,F)=>{
 const id=Number(F.id),a=windows[id]?.[0];
 if(!a||F.t<a[0]||F.t>=a[1])return;
 c=ctx;r=F.t-a[0];p=r/(a[1]-a[0]);lo=F.low;mid=F.mid;hi=F.high;hit=F.hit;beat=F.beat;
 const show=ease(r/1.8)*ease((20-r)/1.91);
 c.save();c.globalAlpha*=show;c.lineCap='round';c.lineJoin='round';
 if(id===21)wood();else if(id===16)window.saeWater(c,'steps',r,lo,mid,hi);else brook();
 c.restore()
};
})();

;
// Silk-screen interference. Two real line fields at each exposure; no pixel filters.
(()=>{
'use strict';
const windows=window.weaveWindows={28:[[140,160]],19:[[94,114]],18:[[124,144]]};
const {sin:S,cos:C,min,max,PI,floor,pow}=Math, tau=PI*2;
const wrap=x=>x-floor(x),rand=i=>wrap(S(i*173+1.175)*43687.3517);
const ease=x=>{x=max(0,min(1,x));return x*x*(3-2*x)};
const ink='#131e24',wash='#45585b',rust='#ac3623',cream='#f6efdd';
let c,t,b,u,p,alpha;
function pen(z,w){c.strokeStyle=z;c.lineWidth=w;c.stroke()}
function paper(z){c.fillStyle=z;c.fill()}
function at(x,y,r=0){c.save();c.translate(x,y);c.rotate(r)}
function back(){c.restore()}
function bar(x,y,X,Y,z,w){c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);pen(z,w)}
function ramp(x,y,X,Y,...zs){let g=c.createLinearGradient(x,y,X,Y);zs.forEach((z,i)=>g.addColorStop(i/(zs.length-1),z));return g}
// Pooling fern-like edges. Pressure falls towards the dry end of the brush.
function drag(x,y,len,w,a,curve,z,seed){
 at(x,y,a);
 const v=S(.47*t+seed);
 c.beginPath();c.moveTo(-9,-w*.15);
 c.bezierCurveTo(len*.12,-w*.87,len*.54,curve-w*.5,len,-w*.016);
 c.bezierCurveTo(len*.82,curve*.88,len*.33,w*.43+curve*.27,0,w*.33);
 c.closePath();paper(z);
 c.beginPath();
 for(let i=0;i<38;i++){
   const y=(rand(747*i+seed)-.56)*w,l=len*(.77+.28*rand(i+seed*232)),Y=.03*w*C(i+v*.33);
   c.moveTo(-8+rand(70*i)*47,y*.75);
   c.bezierCurveTo(.16*l,y*1.37,.57*l,y*.87+curve*(.71+.19*rand(i)),l,Y);
 }
 pen(z,1.1);back()
}
function bloom(x,y,X,Y,r,z){
 at(x,y,r);
 const g=c.createRadialGradient(0,0,0,0,0,X);g.addColorStop(0,z+'94');g.addColorStop(.65,z+'41');g.addColorStop(1,z+'09');
 c.scale(1,Y/X);
 for(let d=0;d<3;d++){
  c.beginPath();
  for(let j=0;j<=64;j++){
   let a=j*tau/64,q=X*(.91+.045*S(a*5+t*.24)+.07*C(a*3+.33*t)+.084*rand(j%64+93*d)-.11*d);
   c.lineTo(q*C(a),q*S(a))
  }c.closePath();paper(g)
 }back()
}
function seal(x,y){
 at(x,y,.047);
 c.fillStyle=rust;c.fillRect(-24,-28,44,51);
 c.fillStyle=cream;c.fillRect(-17,-21,31,3);c.fillRect(10,-19,4,34);c.fillRect(-18,11,30,4);
 c.fillRect(-6,-17,4,14);c.fillRect(-17,-6,15,3);c.fillRect(-17,-16,3,13);c.fillRect(-7,3,24,3);
 for(let i=0;i<19;i++)c.fillRect(43*rand(23+i)-24,51*rand(i+47)-28,2,.84);
 back()
}
function flags(){
 // 11 and 8 pulses. Both banners pivot at the same halyard. The independent
 // clock origins follow the reed and harp pickups, not the scene boundary.
 let v=t-140,A=tau*(b-.43*76/60)/11,D=tau*(b-.63*76/60)/8;
 let x=218+131*p,y=529+24*S(.35*v);
 bloom(152,712,562,254,-.52,'#7a9184');
 drag(-216,1020,1593,245,-.36,-217,'#1d384327',51);
 drag(1368,-122,873,86,2.91,180,'#48626942',11);
 at(x,y,-.245+.046*S(.41*v));
 bar(0,-385,0,1000,ink,14);bar(-15,-392,-15,990,wash,2.5);
 for(let j=0;j<2;j++){
  const a=(j?-.045:.022)+(j?.029*S(D):.026*C(A)),phase=j?D:A;
  const H=107+41*S(phase+.7),W=99+28*C(phase-.18);
  const n=j?41:53;
  at(0,j?62:-59,a);
  c.beginPath();
  for(let i=0;i<n;i++){
    const k=i/(n-1)-.5, y=k*(n-1)*(j?11.36:11.75);
    const end=j?1088-489*k:1330-410*Math.abs(k);
    const s=.5+k;
    c.moveTo(0,y);
    c.bezierCurveTo(365,y-1.84*W+k*63,460,y+121+(j?11:-6)*k,682,y+19+k*26);
    c.bezierCurveTo(891,y-H-25+k*46,end-218,y-H,end,y+38*C(phase)+k*36);
  }
  pen(j?'#18212bf4':'#163d43e8',j?4.65:4.4);
  for(let i=0;i<=2;i++)bar(-18,(i-1)*211,18,(i-1)*211,rust,7);
  back()
 }
 back();
 for(let j=0;j<3;j++)drag(1590,708+j*27,479-j*77,13,2.77,-26,'#061d276c',j)
}
function rain(){
 // Layered tilted blinds, lifted by the reversed string line. The drifting
 // moiré follows the difference in the two sets of rain angles.
 const f=.24*t, rising=S(u*PI);
 bloom(1127,509,532,392,.3,'#284c73');
 bloom(205,3,488,150,.75,'#39576d');
 drag(17,908,873,191,-.13,-176,'#18243a38',12);
 at(803,454,-.25+.085*S(f));
 for(let j=0;j<2;j++){
  const v=j?1:-1, drift=56*S(.29*t+1.38*j)+v*56*p;
  at(drift,0,j?.035+.054*rising:-.02);
  c.beginPath();
  for(let i=-45;i<=45;i++){
    const x=i*(j?11.7:11.18),y=-730+307*ease((i+38)/76)*j;
    // The outer strands stop short of the puddle.
    const end=693-.17*v*x-28*S(i*.18+f)-54*rand(32*i+11*j);
    c.moveTo(x,y);
    c.bezierCurveTo(x-176*S(f+v*.24)-x*.12,-134,x+137*C(.84*f+.27*j)+x*.09,208,x,end)
  }
  pen(j?'#122c47ec':'#223943d1',4.3);back()
 }
 back();
 // Glassy pools on the pavement, cut into the wet structure with dry paper.
 for(let i=0;i<11;i++){
  const x=271+928*rand(i+73),y=635+251*rand(i+42);
  let w=96+167*(1+C(f+i*3.45));
  drag(x-.4*w,y,w,i%2?19:7,-.045,11,cream,i)
 }
 drag(1211,-74,915,87,1.06,116,'#112836ef',314);
 drag(1369,86,608,21,1.134,84,'#061b29ce',11);
 seal(182,680)
}
window.weave=(ctx,F)=>{
 const item=windows[F.id];if(!item)return;
 const [lo,hi]=item[0];if(F.t<lo||F.t>=hi)return;
 t=F.t;b=F.beat;u=(t-lo)/(hi-lo);p=ease(u);
 alpha=ease((t-lo)/2.05)*ease((hi-t)/2.25);if(alpha<=0)return;
 c=ctx;c.save();
 c.globalAlpha*=alpha;
 c.fillStyle=ramp(0,0,0,905,cream,'#eee9d9',F.id===19?'#c7d4d8':'#f4ebd6');c.fillRect(0,0,1600,900);
 if(+F.id===28)flags();else if(+F.id===19)rain();else window.saeWater(c,'wake',t-lo,F.low,F.mid,F.high);
 c.restore()
};
})();

;
// Four continuous prints across the cuts. All phase, including the pulse,
// is in album time, so neither a track change nor a seek resets the plates.
(()=>{
'use strict';
const {PI,sin:S,cos:C,abs,min,max,floor}=Math, tau=2*PI;
const sat=x=>max(0,min(x,1)), ease=x=>(x=sat(x),x*x*(3-2*x));
const mix=(a,b,k)=>a+(b-a)*k, frac=x=>x-floor(x);
const seams=[1380,1592,1796,2914];
const paper='#f4ead1', rust='#f45533', indigo='#071831', jade='#73ccc2';
let c,sheet,t,lo,hi,mid,hit;
function step(a,b){return ease((t-a)/(b-a))}
function at(x,y,a=0){c.save();c.translate(x,y);if(a)c.rotate(a)}
function end(){c.restore()}
function fill(color){c.fillStyle=color;c.fill()}
function pen(color,w){c.strokeStyle=color;c.lineWidth=w;c.stroke()}
function path(x,y){c.beginPath();c.moveTo(x,y)}
function line(x,y,X,Y,color,w){path(x,y);c.lineTo(X,Y);pen(color,w)}
function box(x,y,w,h,color){c.fillStyle=color;c.fillRect(x,y,w,h)}
function seal(x,y,r,color){c.beginPath();c.arc(x,y,r,0,tau);fill(color)}
function wash(top,bottom){
 const g=c.createLinearGradient(-200,-450,145,450);
 g.addColorStop(0,top);g.addColorStop(1,bottom);
 box(-810,-460,1620,920,g)
}
// A narrow cut in each plate is the one invariant. From a circle or a
// square, leave only the displaced imprint and a strip of the original ink.
function plate(w,h,r){
 const x=w/2,y=h/2;
 r=min(x,y,r);
 path(-x+r,-y);c.arcTo(x,-y,x,y,r);c.arcTo(x,y,-x,y,r);
 c.arcTo(-x,y,-x,-y,r);c.arcTo(-x,-y,x,-y,r);c.closePath()
}
// Wind: bowed threads straighten and pass vertically through the same cut.
function pressure(){
 const fall=step(7,25), breathe=S(t*.54), shear=step(3,15)-step(17,30);
 const x=-275+504*step(0,32)+33*S(.37*t), y=36*C(.37*t)-64*shear;
 const radius=188+136*shear+17*breathe+5*lo;
 wash('#101e34','#080c2b');
 at(x,y,-.96+1.17*fall+.11*S(.29*t));
 seal(18*shear,-8,radius+7,'#2453ae');
 seal(0,0,radius,paper);
 // Closely spaced grain is confined to the paper. The counter-rotated
 // second impression slowly carries a dark band across the cut.
 c.save();c.clip();
 for(let j=0;j<2;j++){
  at(0,0,(j?1:-1)*(.026+.115*(1-fall)+.03*C(.6*t)));
  for(let i=-27;i<=27;i++){
   const u=i*14+S(t*.61+j*PI)*12,v=(1-fall)*110*S(.45*t+i*.082+j*.4);
   path(u,-410);c.bezierCurveTo(u-v,-134,u+v,89,u,410);
   pen(j?'#1f446899':'#174680d4',j?3.5:4.6)
  }
  end()
 }
 c.restore();
 // The gap peels away from the body. Leave a bevel at the edge.
 const a=step(9,21), cut=radius*(.56-.88*a)+24*S(.53*t);
 const width=10+85*shear+9*mid;
 box(cut-width,-1100,width*2,2200,'#0a1430');
 line(cut+width,-860,cut+width,800,'#6598d7',2);
 for(let i=-5;i<=5;i++){
  const u=cut+i*width*.165;
  const y=frac(i*.381+t*(.067+.003*i)+fall*1.48)*1900-950;
  const sway=54*(1-fall)*S(.82*t+i);
  path(u,y);c.bezierCurveTo(u+sway,y+75,u-sway,y+146,u,y+244+i*7);
  pen(i===0?paper:'#608bc5',i===0?4:1.9)
 }
 seal(cut,(-278+536*step(5,28)),11+21*shear+3*hit,rust);
 end()
}
// Rain: the circular impression is pressed into a pair of sliding planes.
// The small second plate crosses the centre in the receiving drum's metre.
function chamber(){
 const squeeze=step(6,17),release=step(15,28),turn=step(4,26);
 const phase=(t-16)*tau*122/60;
 const force=(.5+.5*C(phase))**4;
 const breath=step(4,12)-step(23,31),press=breath*(6*force+5*lo+4*hit);
 wash('#08112b','#092522');
 at(176*C(.19*t),22*S(.47*t),.34-.34*squeeze-.14*release);
 const w=493-164*squeeze+229*release;
 const h=501+86*squeeze-323*release;
 const r=(1-squeeze)*246+release*8;
 const gap=12+136*turn+63*S(.31*t)**2+press;
 for(let j=0;j<2;j++){
  const d=j?1:-1;
  at(d*(gap+w*.29),d*(87*S(.34*t)+137*release));
  const base=j?'#e6dbb8':'#2947b6';
  plate(w,h,r);fill(base);
  c.save();c.clip();
  at(d*13,7,d*(.12*S(t*.32)+release*.5));
  for(let i=-21;i<=21;i++){
   let u=i*21+d*26*S(.66*t);
   const skew=squeeze*(d*24+19*S(t*.42));
   line(u-skew,-515,u+skew,515,j?'#94775b':'#122969',9+3*C(.3*i+.82*t));
  }
  end();end();
  const offset=d*(72-138*turn);
  at(offset,-d*(125-205*squeeze));
  plate(.56*w,.63*h,r*.6);fill('#071829');
  for(let i=1;i<6;i++){
   plate(.56*w-11*i,.63*h-16*i,max(0,r*.6-i*4));
   pen(i===1?paper:'#356873',i===1?3:1.8)
  }
  end();end()
 }
 const z=-262+531*step(5,27), axle=30+49*breath;
 box(-5,-900,10,1800,'#082738');
 line(1,-750,1,z-axle,jade,2);line(1,z+axle,1,750,jade,2);
 at(0,z,(turn-.5)*PI*.5);
 plate(axle+press,axle+press,axle*.5*(1-squeeze));fill(rust);
 end();end()
}
// Two plates unbind into three offsets. Their undersides are printed
// again below the moving waterline, each one a little further out of time.
function skipping(){
 const part=step(4,20), drift=step(12,30);
 const phase=(t-16)*tau*122/180;
 const flow=S(t*.39);
 const level=38+65*C(t*.23);
 wash('#ede5cc','#d5ceb2');
 at(51*flow,level,.13-.22*part);
 for(let i=-1;i<=1;i++){
  const a=phase-i*tau/3;
  const jump=part*(.5+.5*C(a))**2;
  const x=i*(184+242*part)+51*S(.32*t+i*1.4);
  const y=65+38*flow*i+146*jump+79*(1-drift)+7*lo;
  const width=211+47*part+16*S(.49*t+i);
  const height=244-136*part+27*S(.35*t+i)+3*hi;
  const hue=i===0?rust:i===1?'#127675':indigo;
  at(x,-y,.38*i*(1-part)+.11*jump);
  plate(width,height,8+112*drift);fill(hue);
  c.save();c.clip();
  for(let j=-6;j<=6;j++){
   const v=j*17+12*S(.64*t+i);
   path(-174,v);c.bezierCurveTo(-54,v-42*part,41,v+38*part,185,v);
   pen('#f4ead1a6',j===0?8:2.8)
  }
  end();
  box(-6,-height*.5-4,12,height+8,'#e6dfc7');
  end();
  for(let j=0;j<16;j++){
   const v=j/15;
   let cx=x+(11+42*v)*S(v*9+t*1.19+i);
   let cy=14+j*(9+5*drift)+v*jump*55;
   let w=(width*.67+81*jump)*(1-.54*v);
   path(cx-w,cy);
   c.bezierCurveTo(cx-.38*w,cy+15*flow,cx+.48*w,cy-15*flow,cx+w,cy);
   pen(hue,6.3-4*v)
  }
  line(x,-y+height*.55,x,-13,indigo,1.9);
  seal(x,0,5+13*jump+3*hit,hue)
 }
 end()
}
// River to insects: paired combs exchange their five- and seven-part
// rhythms, leaving just the faint metal threads heard in the final track.
function twilight(){
 const turn=step(5,25), centre=step(2,12)-step(19,31);
 const beat=(t-16)*76/60;
 wash('#050d15','#0a211f');
 at(-85+151*turn,38*S(t*.43),-.19+.38*turn);
 for(let j=0;j<2;j++){
  const d=j?1:-1,n=j?7:5;
  at(d*(85+147*C(.21*t)),d*(67-48*centre),d*(.33+.64*turn));
  for(let i=0;i<29;i++){
   const f=i/28;
   const r=56+401*f;
   const v=.5+.5*S(t*.63+f*6+j);
   const h=(.15+.55*turn)*r*(.61+.29*v);
   c.beginPath();c.ellipse(0,0,r,h,.095*f*C(t*.44),0,tau);
   pen(i%7===0?'#e0e7bf9c':j?'#6cccbf88':'#537aa588',i%7===0?2.7:1.5)
  }
  for(let i=0;i<n;i++){
   const a=tau*(i/n+d*beat/(8*n))+j;
   const size=2+(.5+.5*C(tau*(beat-i)/n))**5*(6+5*mid+2*hi);
   const x=328*C(a),y=(40+140*turn)*S(a);
   line(x,y,x+29*C(a),y+17*S(a),j?'#a0c8c1':'#d8c690',1.7);
   seal(x,y,size,j?jade:'#f8c276')
  }
  end()
 }
 const x=311*S(.25*(t-16)),y=-48*C(.43*t);
 seal(x,y,28+72*centre+3*lo,'#0a1921');
 seal(x,y,23+67*centre,'#f5c468');
 seal(x+9+47*centre,y-8,22+67*centre,'#0a1921');
 end()
}
const draw=[pressure,chamber,skipping,twilight];
window.passage=(ctx,F)=>{
 const j=seams.findIndex(T=>F.T>=T-16&&F.T<T+16);
 if(j<0)return;
 t=F.T-seams[j]+16;
 const alpha=ease(min(t,32-t)/4.5);
 if(alpha===0)return;
 lo=F.low;hi=F.high;mid=F.mid;hit=F.hit;
 // Composite the whole print once. Its negative spaces stay opaque as
 // the adjoining scene fades, including on interactive playback and seeks.
 if(!sheet){
  sheet=document.createElement('canvas');
  sheet.width=1280;sheet.height=720;
  c=sheet.getContext('2d',{alpha:false})
 }
 c.save();c.setTransform(.8,0,0,.8,640,360);
 draw[j]();c.restore();
 ctx.save();ctx.globalAlpha=alpha;
 ctx.drawImage(sheet,0,0,1600,900);ctx.restore()
};
})();

;
// Time in seconds on the continuous album master. Scene time is local to each cut.
(()=>{
'use strict';
const {PI,sin,cos,abs,exp,tanh,min,max}=Math;
// Track 10 starts on the downbeat. Cue the new section after 92 bars.
const atBeat=n=>1796+n*60/122;
const shots=[
 [32,56,1],[958,978,2],[1054,1158,6],[1158,1380,7],
 [atBeat(152),atBeat(192),16],[atBeat(368),atBeat(624),10],[atBeat(624),2126,17],
 [2342,2492,12],
 [2492,2714,13],[2920,2938,3],[3074,3124,4]
];
const mint='#76e5d4',pearl='#faf1cd',gold='#ffad4f';
const keys=[38,38,36,34,38,41,36,43,38,34,36,38,45,38,38,38,38];
let shader;
window.paintSurfacing=(canvas,T,F)=>{
 const shot=shots.find(([start,end])=>T>=start&&T<end);
 if(!shot)return false;
 const [start,end,id]=shot,t=T-start;
 const c=canvas.getContext('2d',{alpha:false});
 c.save();
 try{
 c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);
 const beats=t*({6:80,7:76,10:122,13:92}[id]||126)/60;
 // Let the rings drift through the twelve bars without a kick.
 if(F.drums){const k=1+.018*F.kick;c.translate(640,360);c.scale(k,k);c.translate(-640,-360)}
 const beat=F.drums?F.kick:.62*F.hit+.28*F.low+.10*exp(-5*(beats%1));
 const sky=(a,b)=>{
   const gr=c.createLinearGradient(0,-120,0,840);
   gr.addColorStop(0,a);gr.addColorStop(1,b);c.fillStyle=gr;c.fillRect(0,0,1280,720);
 };
 const disc=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()};
 const stroke=(col,alpha)=>{c.strokeStyle=col;c.globalAlpha=alpha;c.stroke();c.globalAlpha=1};
 c.lineWidth=1.18;
 if(id>=16){
   if(shader===undefined)shader=makeDrift();
   if(shader&&shader(c,t,id===17,F))return true;
 }
 if(id===6){
   const slow=t*.103,ph=t*.24,cy=310+142*cos(slow)+45*sin(.33*t),l=.5-.5*cos(slow);
   sky('#051930','rgb('+(24+99*l)+','+(83+93*l)+','+(99+74*l)+')');
   disc(735+264*sin(slow*.72),cy-68,53+18*cos(slow),pearl);
   for(let layer=0;layer<3;layer++){
     const z=ph+layer*.24;
     for(let i=-64;i<150;i++){
       const k=i*.013;
       c.beginPath();
       for(let j=-1;j<=165;j+=2){
         const x=j*8,u=(x-640)/640;
         let y=cy+295*k+100*sin(2.8*u+z+k*2)+71*cos(u*4.7-k*3-slow)+k*66*u+layer*(8+13*u);
         y+=19*sin(10*u+2*k+z*2)*sin(k*3+z)+6*beat*cos(k*10);
         c.lineTo(x,y);
       }
       stroke(layer===2?'#091727':mint,.45+.27*cos(k*5+slow));
     }
   }
   for(let a=0;a<3;a++){
     const h=slow*1.2+2.1*a,q=700+600*sin(h),b=cy+190*cos(h);
     for(let n=-60;n<=60;n++){
       const k=n/60;
       c.beginPath();c.moveTo(q,b);
       for(let j=1;j<=85;j+=2){
         const u=j/85,ang=h*.73+sin(u*3+ph)*.55+k*(.35+.4*sin(h+u*4));
         const r=u*(560+120*sin(ph+a))+n*1.4*u;
         c.lineTo(q+r*cos(ang),b+r*sin(ang)*.75+80*u*sin(u*5+h));
       }
       stroke(a===1?gold:pearl,max(0,.18+.23*cos(k*2.5)));
     }
   }
 }else if(id===7){
   const z=t*.21,turn=t*.074;
   sky('#0e0d22','#2d1942');
   disc(660+405*sin(turn),282+123*cos(z*.55),82+24*sin(z),'#ff884a');
   for(let l=0;l<3;l++)for(let n=-52;n<354;n++){
     const u=n*.0035,wind=sin(8*u+z+l*.15)+.58*sin(16*u-z*1.37+l*.12);
     const h=295+96*sin(u*5+turn)+93*wind+80*cos(z*.51)+l*24;
     const lean=240*wind+165*cos(turn+l*.2)+40*beat;
     c.beginPath();
     for(let j=0;j<=42;j+=2){
       const k=j/42;
       c.lineTo(u*1280+lean*k*k+35*k*sin(k*6+z+5*u),730-h*k-86*sin(PI*k)*wind);
     }
     if((n+512)%7===0)c.lineTo(u*1280+lean*1.055+35*sin(6+z+5*u),720-h);
     stroke([pearl,mint,pearl][l],.45+.33*sin(u*22+z));
   }
   c.lineWidth=2;
   for(let m=0;m<7;m++){
     const v=(.05*t+m*.135)%1,x=v*1560-140,y=190+70*sin(v*7+turn)+m*7;
     c.beginPath();
     for(let j=0;j<14;j+=2){
       const a=.04*j+.46*sin(t*2.8+m*.42);
       c.moveTo(x-23,y-23*a+j*.42);c.lineTo(x,y);c.lineTo(x+31,y-31*a+j*.42);
     }
     stroke(pearl,.63);
   }
 }else if(id===10||id>=16){
   sky('#051827','#1b484f');
   for(let l=0;l<3;l++){
     const z=t*.16+l*2.094,q=640+400*sin(z),b=366+167*cos(z*1.38);
     for(let n=1;n<96;n++){
       const r=(n*9+t*33+4*beat)%864;
       c.beginPath();
       for(let j=0;j<=144;j++){
         const a=PI*j/72,h=r*(1+.075*sin(a*4+z+r*.01));
         c.lineTo(q+h*cos(a),b+.51*h*sin(a)+30*cos(a*3+z)+11*sin(a*2+t*2+r*.02));
       }
       stroke([mint,pearl,gold][l],.78*(1-r/864));
     }
     disc(q,b,6+beat*15,l===1?'#f85d3f':pearl);
   }
 }else if(id===12){
   const score=t+(t>55?90:0)+(t>128?3:0),u=t-27,b=(score+5.5)%15-7.5,j=Math.floor((score+5.5)/15);
   const v=j?keys[j-1]+(keys[j]-keys[j-1])*(1+tanh((b-.4)*.71))*.5:38;
   const shift=(37-v)*.78+.19*F.mid,d=.5-.5*cos(.061*u);
   sky('#0b0d1c','rgb('+(11+28*d)+','+(13+19*d)+','+(28+18*d)+')');
   c.lineWidth=2;
   for(let l=0;l<3;l++)for(let i=-42;i<=42;i++){
     const a=i/42;
     c.beginPath();
     for(let q=0;q<=180;q+=2){
       const x=q/90-1;
       c.lineTo(q*1280/180,360+1.25*(215*a+(97+26*F.strike)*sin(x*(3.2+d)+a*.8+u*.36+l*.22)+
         85*sin(x*4.9-l*.38-u*.26+shift+a*1.4)*(1-a*a)+tanh(shift)*x*89+42*sin(u*.75+a*3+l*.26)+(55*d+13*F.high)*cos(6*x+u*.71+a*8)));
     }
     stroke([mint,gold,pearl][l],(1-a*a)*(l===1?.87:.52));
   }
 }else if(id===13){
   const z=t*.135,slip=77+64*sin(z)+19*sin(z*3.3)+22*F.low+beat*15;
   sky('#140f19','#401f1c');
   const seam=Float32Array.from({length:1281},(_,x)=>606-x*.42+53*sin(z*.6)+19*sin(x*.017)+6*sin(x*.064)+2*sin(x*.19));
   for(let l=0;l<2;l++)for(let n=-75;n<248;n++){
     const v=(n-90)/120;
     c.beginPath();
     let old=0;
     for(let y=0;y<=720;y+=8){
       const u=y*.005;
       let x=605+v*790+y*.26+128*sin(u+v*2.25+z*.36)+35*sin(u*2.7+z*.9-v)+13*sin(u*6-v*6+z);
       x+=l*(22*sin(u+v*5+z)+v*47+.035*y);
       const s=y>seam[max(0,min(1280,x|0))]?1:-1;
       c[s===old?'lineTo':'moveTo'](x+s*slip*.55,y-s*slip*.27);
       old=s;
     }
     stroke(l?gold:pearl,.54+.32*sin(n*.11+z*.4));
   }
   for(let n=-10;n<=10;n++){
     c.beginPath();
     for(let x=0;x<=1280;x+=2)c.lineTo(x,seam[x]+n*(1+sin(x*.011+z)*.57));
     stroke(abs(n)<2?pearl:gold,abs(n)<2?.98:.36);
   }
 }else if(id===1){
   sky('#180813','#712214');
   for(let l=0;l<2;l++)for(let m=0;m<266;m++){
     const k=m*.024;c.beginPath();
     for(let q=0;q<=86;q+=2){
       const h=q/86;
       c.lineTo(m*5-29+(90+22*F.strike)*sin(k*1.6+h*6+t*.47+l*.2)*sin(PI*h)+45*sin(h*2.1-k*.43+t*.52),h*734-7+67*sin(k*3+h*3+t*.42+l*.17));
     }
     stroke(l?gold:mint,.56+.34*sin(k+t));
   }
 }else{
   sky('#091727','#0e4549');
   for(let k=0;k<5;k++){
     const b=t*.21+k*1.26,h=cos(b)*.53;
     let ox=640+(568+39*F.mid)*cos(b*.69+k),oy=360+284*sin(b);
     if(id===2){ox=120+k*258+85*cos(b);oy=355+114*cos(b*.72)}
     if(id===3){ox=540+300*sin(b);oy=382+160*cos(b)}
     for(let m=-70;m<=70;m++){
       const w=m/70;c.beginPath();
       for(let q=0;q<=85;q++){
         const d=q/85,r=sin(PI*d),theta=2*PI*d+.18*w;
         let x=ox+(d-.5)*960,y=oy+232*cos(d*4+b)+r*w*(133+67*sin(b+7*d))+h*(x-ox);
         if(id===2){x=ox+(247+34*F.mid)*sin(d*6+b)+w*r*147;y=d*980-131+72*w*sin(d*6+t*.34)}
         if(id===3){x=ox+(222+49*w)*cos(theta);y=oy+(135+56*w)*sin(theta)+69*sin(theta*3+b)}
         c.lineTo(x,y);
       }
       stroke(k===1?gold:(k%2?pearl:mint),.63*(.4+.24*sin(w*4+b)));
     }
   }
   if(id===4&&end-T<8.34){c.globalAlpha=1-(end-T)/8.34;c.fillStyle='#000';c.fillRect(0,0,1280,720)}
 }
 return true;
 }finally{c.restore()}
};
function makeDrift(){
 const plate=document.createElement('canvas');
 const gl=plate.getContext('webgl',{alpha:false,antialias:false});
 if(!gl)return null;
 const prog=gl.createProgram();
 function add(type,code){
   const s=gl.createShader(type);
   gl.shaderSource(s,code);gl.compileShader(s);
   gl.attachShader(prog,s);
 }
 add(gl.VERTEX_SHADER,'attribute vec2 pt;void main(){gl_Position=vec4(pt,0.,1.);}');
 add(gl.FRAGMENT_SHADER,`
 precision highp float;
 uniform float t; uniform float impulse;
 uniform bool scene;
 uniform vec2 size;
 float sq(float x){return x*x;}
 float ramp(float x){return smoothstep(0.,1.,x);}
 float ridge(float x,float softness){return 1./(1.+sq(softness*(fract(x+.5)-.5)));}
 void main(){
 float u=t/(scene?22.:23.),a=t*.39;
 float pulse=impulse;
 float X=(2.*gl_FragCoord.x-size.x)/size.y,Y=2.*gl_FragCoord.y/size.y-1.,x=X,y=Y;
 vec3 col;
 if(!scene){
 float curl=ramp(u*4.5)*(1.0-.68*ramp((u-.78)*5.0));
 float k=.37+.22*sin(.35*t);
 float w=X*cos(k)+Y*sin(k),z=Y*cos(k)-X*sin(k);
 float q=w-.36*sin(2.0*z+.63*a);
 float b=z+.32*curl*cos(2.34*q-a)+.25*curl*sin(q*3.3+1.1*a+z*.71);
 float p=b*(1.42+.39*sin(w*2.4-a))+.08*sin(w*4.1+t*.76);
 float d=b+.095*sin(3.0*q+2.7*b+1.65*a)+.07*curl*sin(7.0*b-.775*a);
 float path=.32*cos(w*2.2+.6*a);
 float w1=exp(-sq(1.38*(b-path))),w2=exp(-sq(1.75*(d+.36*cos(w*1.6-t*.35))));
 float r1=ridge(14.5*p-.6*t,12.0),r2=ridge(14.8*p+3.85*d+1.68*sin(2.3*w-a)+.33*t,11.0);
 float r3=ridge(28.0*d+.18*sin(q*8.0-a)+.53*t,14.0);
 float spark=exp(-sq(13.0*(b-path)))*(.3+.7*sq(cos(1.9*w+1.3*a)));
 float burst=.72+.28*cos(5.0*q+1.5*p-a)+.23*pulse;
 col=vec3(4.0,11.0,23.0)+vec3(5.0,37.0,47.0)*(w1*w2)+vec3(38.0,183.0,174.0)*(w1*r1*burst)+vec3(146.0,211.0,185.0)*(w2*r2*.83)+vec3(221.0,169.0,63.0)*(r3*w2*(.27+.6*sq(sin(p*3.0-.74*t))))+vec3(255.0,187.0,97.0)*(spark*(.48+r1));
 }else{
 float spin=.85+.52*sin(.22*t),g=t*.38;
 float cx=.57*sin(.39*t),cy=.32*cos(.55*t);
 x=X-cx;y=(Y-cy)*1.22;
 float r=sqrt(x*x+y*y+.002);
 float th=atan(y,x);
 float h=th+spin*log(.21+r)+.18*sin(3.0*th+g)+.16*t;
 float v=r*(1.0+.115*sin(3.0*h-g)+.1*sin(2.0*th+g))+.19*cos(2.0*h+1.3*r-g)*r;
 float m=16.0*v-.74*t;
 float n=17.3*v+1.7*sin(4.0*h-.71*g)*r-.52*t;
 float o=12.1*r+3.6*sin(2.0*h+1.3*r-.88*g)*r+.37*t;
 float c=exp(-sq(1.6*(r-.96-.32*sin(h+g))));
 float l=.15+.85*sq(.5+.5*cos(2.0*h-1.7*g));
 float f=ramp(r*3.0)*(.74+.16*cos(2.0*r-g)+.16*pulse);
 col=vec3(6.0,10.0,25.0)+vec3(7.0,30.0,38.0)*c+vec3(66.0,176.0,184.0)*(ridge(m,11.0)*c*f)+vec3(211.0,235.0,206.0)*(ridge(n,11.0)*f*l)+vec3(255.0,126.0,69.0)*(ridge(o,16.0)*f*(1.0-l)*c)+vec3(245.0,188.0,114.0)*(c*exp(-sq(4.0*(v-.69-.21*cos(g))))*(.14+.42*ridge(m,9.0)));
 }
 gl_FragColor=vec4(col/255.,1.);
 }`);
 gl.linkProgram(prog);
 if(!gl.getProgramParameter(prog,gl.LINK_STATUS))return null;
 gl.useProgram(prog);
 const pt=gl.getAttribLocation(prog,'pt');
 gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
 gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);
 gl.enableVertexAttribArray(pt);gl.vertexAttribPointer(pt,2,gl.FLOAT,false,0,0);
 const time=gl.getUniformLocation(prog,'t'),scene=gl.getUniformLocation(prog,'scene'),size=gl.getUniformLocation(prog,'size');
 plate.addEventListener('webglcontextlost',e=>e.preventDefault());
 plate.addEventListener('webglcontextrestored',()=>{shader=undefined});
 return (ctx,seconds,spiral,F)=>{
   if(gl.isContextLost())return false;
   const w=min(1280,max(640,ctx.canvas.width));
   if(plate.width!==w){
     plate.width=w;plate.height=Math.round(w*9/16);
     gl.viewport(0,0,w,plate.height);gl.uniform2f(size,w,plate.height);
   }
   gl.uniform1f(time,seconds*.68);gl.uniform1f(gl.getUniformLocation(prog,'impulse'),F.kick);gl.uniform1i(scene,+spiral);
   gl.drawArrays(gl.TRIANGLES,0,3);ctx.drawImage(plate,0,0,1280,720);return true;
 };
}
})();

;
// The audio element owns the clock. Do not infer scene boundaries from redraw counts.
(()=>{
 let envelope;
 const drumMap=[[249071,16],[250148,80],[253893,82],[254434,100],[255500,100],[256056,47],[256571,97],[257107,93],[258184,100],[258724,100],[260857,100],[261408,84],[262474,78],[263000,100],[263526,68],[264071,100],[264597,55],[265158,91],[265679,89],[266204,77],[266750,100],[267286,100],[268367,21],[269429,100],[271036,100],[271571,100],[272643,100],[273204,13],[273714,100],[274250,92],[275321,100],[275857,100],[276413,81],[279061,7],[280143,100],[280689,12],[281214,96],[281770,80],[282291,98],[282841,81],[283898,100],[284429,100],[284969,99],[286571,90],[287668,20],[288179,89],[288719,95],[289781,85],[290316,8],[290862,92],[291393,83],[292469,88],[293000,89],[293561,79],[324622,36],[325168,39],[325689,8],[326214,87],[330510,14],[331036,87],[331576,96],[332648,93],[333719,83],[334245,86],[335321,92],[335862,88],[338000,90],[338546,82],[339607,95],[340143,98],[341214,85],[342286,100],[342821,93],[343357,74],[343893,94],[344429,97],[348184,83],[348709,97],[349235,71],[349771,86],[350336,75],[350857,100],[351388,81],[351949,18],[352469,88],[352995,100],[353541,95],[354076,32],[355148,100],[355684,100],[356219,100],[356750,98],[357291,100],[357821,100],[358367,95],[358893,80],[359429,100],[359974,98],[360500,87],[361036,100],[361571,100],[362112,98],[362643,100],[363179,100],[363719,100],[364250,100],[364786,100],[365321,98],[365857,100],[366398,100],[366929,96],[367464,100],[368000,100],[368536,100],[369071,100],[369607,99],[370143,100],[370679,100],[371219,100],[371750,100],[372286,100],[372821,97],[373357,97],[373898,96],[374434,100],[374969,100],[375500,91],[376036,100],[376571,100],[377112,96],[377643,100],[378184,100],[378714,100],[379250,100],[379786,100],[380321,94],[380857,100],[381393,97],[381934,93],[382464,98],[382995,100],[383536,95],[384071,100],[384607,100],[385143,100],[385679,97],[386219,100],[386750,93],[387281,100],[387816,96],[391041,99],[391571,100],[392658,99],[393189,18],[393719,100],[394250,100],[395321,90],[395857,100],[403362,80],[404434,84],[417286,19],[417826,13],[418362,47],[418893,69],[419424,77],[419969,81],[420505,81],[421041,86],[421571,85],[422107,85],[422643,87],[423184,89],[423719,85],[424254,89],[424787,92],[425339,86],[425848,92],[426380,86],[426905,94],[427421,87],[427935,99],[428447,89],[428960,88],[429476,87],[429989,94],[430491,94],[430995,97],[431498,100],[432004,89],[432510,88],[433010,92],[433490,89],[434000,92],[434500,86],[435005,88],[435495,88],[435995,89],[436500,99],[437010,96],[437490,89],[438005,91],[438505,81],[439000,100],[439500,95],[440000,94],[440500,87],[441005,100],[441505,100],[442000,100],[442500,91],[443005,100],[443500,100],[444005,100],[444505,92],[444995,94],[445500,87],[446000,90],[446510,87],[447000,92],[447500,97],[448000,97],[448490,83],[449000,99],[449500,96],[450010,99],[450515,86],[451005,100],[451505,100],[452000,100],[452495,92],[453005,100],[453505,100],[453995,94],[454495,88],[455010,100],[455505,81],[456005,100],[456505,100],[457000,100],[457510,95],[458000,94],[458500,100],[459005,100],[459500,85],[460000,100],[460505,92],[461000,97],[461500,97],[462000,93],[462505,88],[463005,88],[463505,88],[463995,85],[464505,86],[465000,100],[465500,90],[466000,100],[466510,86],[467005,100],[467500,83],[468015,92],[468500,100],[469000,85],[469505,77],[470000,98],[470500,95],[470995,93],[471495,80],[471995,87],[472505,83],[472995,91],[473500,99],[474000,100],[474495,87],[474995,91],[475500,88],[476000,100],[476500,89],[477000,91],[477495,91],[478010,100],[478495,84],[479000,89],[479500,93],[480000,100],[480500,97],[481000,100],[481500,93],[482005,100],[482510,90],[483000,92],[483505,77],[484000,100],[484510,90],[485000,100],[485515,85],[486005,100],[486500,80],[487005,100],[487510,86],[488005,100],[488515,85],[489000,100],[489515,80],[489995,95],[490500,93],[491000,85],[491510,86],[492000,100],[492510,91],[493005,91],[493510,87],[494005,100],[494500,99],[495000,98],[495510,100],[496005,94],[496505,99],[497000,96],[497500,91],[498015,90],[498505,100],[498995,87],[499505,81],[500000,97],[500500,86],[501005,100],[501500,79],[501995,88],[502505,73],[503010,90],[503505,100],[504000,100],[504500,80],[505005,94],[505505,87],[506005,99],[506495,87],[507000,91],[507505,94],[508000,88],[508505,88],[509000,93],[509515,81],[510000,96],[510495,94],[511005,96],[511500,100],[512000,92],[512500,99],[513000,100],[513500,87],[514005,100],[514500,92],[515005,100],[515505,93],[516000,100],[516500,83],[517000,100],[517500,99],[518000,91],[518500,90],[519005,91],[519500,100],[520005,100],[520510,88],[521000,100],[521510,90],[522000,100],[522500,100],[523000,100],[523500,99],[524010,92],[524500,100],[525000,97],[525500,100],[526000,100],[526505,92],[527005,100],[527500,100],[528000,99],[528495,81],[528995,100],[529505,90],[530000,100],[530500,88],[531000,100],[531500,93],[532000,100],[532495,82],[533000,95],[533500,100],[534000,100],[534500,92],[535000,100],[535500,94],[536005,100],[536500,87],[537000,100],[537500,94],[538005,90],[538500,93],[539000,98],[539500,96],[540000,92],[540505,90],[541000,96],[541500,94],[542005,95],[542500,96],[542995,89],[543500,92],[544000,100],[544505,94],[545000,90],[545500,89],[546010,100],[546500,89],[547005,100],[547500,85],[548005,100],[548510,88],[549000,100],[549495,87],[550005,100],[550500,84],[551005,100],[551500,92],[552000,94],[552500,94],[553005,99],[553510,92],[554000,87],[554500,92],[554995,100],[555500,88],[556000,92],[556500,89],[557000,93],[557500,99],[558015,89],[558505,98],[559000,88],[559500,82],[560005,92],[560505,95],[561000,92],[561500,91],[562000,100],[562500,91],[563005,96],[563495,84],[564010,92],[564500,90],[565000,91],[565510,86],[566000,92],[566505,85],[567000,98],[567490,83],[568005,100],[568500,91],[569000,96],[569505,79],[570000,100],[570505,90],[571000,89],[571495,86],[571995,96],[572515,83],[573000,98],[573500,89],[574000,97],[574500,95],[575000,100],[575500,93],[576000,100],[576510,88],[577000,84],[577500,96],[578010,100],[578505,97],[579005,100],[579515,86],[580005,100],[580505,93],[581005,99],[581500,92],[582000,92],[582500,87],[583000,91],[583505,91],[584005,100],[584500,93],[585000,97],[585505,99],[586000,100],[586505,97],[587000,100],[587510,88],[588000,99],[588500,97],[589005,97],[589500,85],[590000,100],[590505,100],[591015,85],[591500,87],[591995,86],[592500,91],[592995,90],[593500,94],[594000,100],[594500,85],[595005,93],[595500,88],[596010,84],[596505,88],[597000,100],[597505,78],[598000,100],[598505,86],[599000,100],[599500,93],[600005,99],[600500,96],[601000,89],[601505,79],[602000,100],[602515,79],[603005,88],[603495,85],[603995,91],[604505,87],[605005,90],[605490,82],[605995,89],[606485,80],[607005,98],[607505,88],[608005,100],[608495,88],[609010,84],[609500,94],[610000,100],[610500,96],[611005,100],[611510,82],[612005,100],[612505,99],[613005,99],[613505,94],[614000,99],[614505,98],[615010,94],[615505,78],[616000,100],[616495,86],[617000,100],[617505,93],[618000,96],[618505,98],[619005,100],[619500,100],[620005,100],[620510,90],[621005,100],[621495,90],[622005,94],[622500,98],[623000,100],[623505,91],[624005,100],[624505,90],[625005,100],[625500,100],[626000,100],[626505,87],[626995,91],[627500,90],[628000,100],[628505,86],[629005,100],[629500,98],[630005,100],[630505,89],[630995,89],[631505,81],[632000,90],[632505,91],[633000,86],[633495,83],[633995,95],[634505,90],[635005,83],[635495,81],[636010,89],[636500,98],[637015,85],[637500,94],[638000,100],[638505,88],[639000,92],[639505,88],[640005,95],[640505,87],[641000,87],[641500,98],[642005,92],[642500,98],[643000,100],[643500,88],[644005,100],[644500,97],[645005,100],[645505,100],[646000,95],[646495,94],[647000,100],[647505,96],[648005,85],[648485,79],[649005,94],[649500,100],[650000,100],[650505,88],[651005,97],[651500,90],[652000,100],[652505,89],[652995,85],[653495,81],[654000,100],[654500,92],[655005,100],[655505,87],[656000,100],[656500,96],[657005,99],[657500,100],[658000,100],[658500,92],[659010,100],[659505,99],[660005,97],[660500,94],[661000,96],[661505,99],[662005,100],[662500,88],[663005,100],[663515,87],[664005,100],[664500,80],[665010,85],[665500,82],[666000,91],[666505,93],[667000,88],[667500,94],[668005,93],[668510,88],[669005,94],[669515,86],[670000,100],[670505,80],[671005,90],[671500,96],[672000,93],[672500,92],[673005,100],[673505,85],[674000,93],[674505,86],[675005,81],[675505,92],[675995,94],[676495,83],[677000,92],[677505,93],[678000,100],[678495,85],[679000,100],[679495,81],[680005,88],[680510,91],[681005,99],[681500,88],[682000,97],[682505,91],[683000,100],[683500,100],[684005,100],[684500,93],[685000,100],[685490,85],[686005,94],[686505,92],[687000,100],[687505,89],[688000,100],[688505,99],[689000,84],[689500,95],[690000,100],[690500,88],[691005,100],[691500,89],[692005,92],[692505,83],[693005,100],[693500,92],[694005,97],[694500,86],[695005,98],[695495,80],[696010,89],[696505,89],[697005,100],[697505,96],[698005,100],[698495,94],[699005,96],[699510,97],[700000,97],[700500,99],[701010,96],[701510,97],[702005,100],[702500,89],[703000,90],[703500,85],[704005,100],[704495,89],[705000,100],[705505,100],[705995,100],[706505,90],[707000,93],[707500,94],[708000,95],[708500,87],[709000,98],[709500,89],[710005,100],[710500,92],[711000,87],[711500,95],[712000,92],[712505,84],[713005,95],[713495,88],[714005,90],[714505,93],[715005,99],[715500,91],[716000,96],[716505,89],[717000,92],[717500,88],[718000,88],[718505,94],[718995,91],[719505,89],[720000,100],[720490,85],[720995,91],[721500,89],[754000,100],[754485,39],[755005,100],[755495,86],[756000,100],[756505,90],[757000,92],[757500,86],[758005,92],[758505,87],[759005,94],[759500,95],[760000,100],[760505,87],[761015,91],[761495,87],[762000,100],[762500,94],[763000,100],[763500,95],[764000,100],[764505,100],[765010,100],[765505,94],[766005,96],[766495,85],[767005,90],[767500,91],[767995,95],[768505,99],[769005,88],[769505,96],[770000,92],[770495,94],[771010,78],[771505,100],[772005,100],[772500,100],[772995,95],[773505,90],[774005,99],[774500,87],[775000,100],[775510,86],[776000,91],[776495,89],[777005,96],[777500,100],[778000,100],[778500,91],[779000,91],[779495,85],[780000,97],[780500,87],[781000,100],[781505,83],[782000,98],[782500,94],[783000,91],[783505,93],[784000,90],[784500,94],[785000,90],[785500,100],[786000,100],[786510,87],[787005,97],[787500,79],[788005,100],[788500,94],[789005,100],[789500,90],[790015,93],[790505,92],[791010,100],[791510,98],[792000,90],[792505,97],[793010,97],[793505,98],[794005,96],[794495,89],[795000,98],[795500,88],[796000,96],[796505,93],[797000,100],[797505,88],[798005,100],[798510,98],[799005,100],[799500,92],[800010,93],[800500,88],[801000,93],[801510,84],[802000,97],[802500,88],[802995,100],[803510,89],[804000,95],[804495,84],[805000,86],[805500,100],[806000,91],[806510,95],[807000,100],[807520,80],[808005,93],[808495,97],[809000,86],[809500,87],[810000,100],[810505,95],[811000,100],[811505,92],[812010,98],[812500,98],[813005,99],[813500,100],[814005,86],[814500,100],[815005,100],[815500,100],[816005,100],[816505,89],[817000,100],[817500,100],[818005,100],[818505,98],[819000,99],[819505,89],[820000,92],[820500,84],[821000,100],[821505,95],[822000,87],[822500,89],[823005,100],[823500,89],[824010,91],[824500,86],[825005,100],[825515,88],[826005,100],[826505,100],[827005,93],[827495,90],[828005,100],[828500,100],[829005,100],[829500,92],[829995,93],[830505,96],[831010,95],[831510,93],[832015,92],[832505,100],[833000,100],[833505,100],[833995,89],[834500,91],[835015,85],[835505,86],[836005,100],[836510,91],[837005,95],[837505,88],[838005,100],[838505,86],[839010,92],[839505,98],[840005,98],[840505,91],[841000,100],[841495,95],[842000,100],[842500,99],[843005,87],[843505,99],[844005,100],[844520,77],[845000,93],[845505,80],[846000,91],[846500,86],[847005,85],[847505,92],[848020,84],[848505,94],[849000,100],[849505,75],[849995,93],[850495,83],[851005,98],[851490,76],[852000,100],[852500,99],[853005,82],[853495,92],[854005,100],[854495,96],[855000,95],[855500,100],[856000,100],[856500,92],[857005,95],[857495,82],[858000,91],[858505,86],[859005,98],[859490,82],[860005,90],[860510,91],[861000,97],[861505,97],[862005,97],[862505,92],[863000,90],[863500,98],[864000,96],[864510,98],[865005,90],[865495,87],[866005,100],[866500,89],[867020,89],[867495,98],[868005,94],[868510,92],[869005,95],[869505,92],[870005,100],[870505,96],[870990,87],[871510,94],[872000,93],[872500,89],[873005,100],[873505,93],[874000,90],[874505,99],[874995,90],[875505,88],[875995,87],[876500,90],[877005,100],[877495,84],[878000,87],[878505,94],[879000,97],[879500,96],[880005,88],[880500,96],[881000,96],[881500,95],[882005,100],[882505,93],[883000,95],[883495,87],[884005,99],[884500,91],[885015,92],[885490,86],[886005,95],[886510,90],[887005,100],[887500,90],[888015,84],[888510,88],[889005,100],[889515,82],[890005,89],[890500,88],[891005,88],[891500,96],[892005,89],[892500,88],[893005,99],[893515,87],[894000,92],[894495,78],[894990,94],[895505,99],[896010,83],[896500,87],[897000,94],[897500,100],[898005,100],[898510,95],[899005,99],[899505,100],[900005,100],[900510,88],[901015,96],[901505,100],[902005,84],[902510,93],[903000,100],[903490,95],[904000,100],[904505,100],[905000,100],[905500,90],[906000,100],[906505,86],[907010,96],[907505,75],[908000,100],[908500,94],[909000,100],[909505,80],[910010,94],[910500,87],[911005,100],[911505,97],[912000,95],[912500,95],[913000,100],[913515,91],[913995,98],[914505,92],[915000,95],[915500,95],[916000,96],[916490,84],[917005,100],[917505,95],[918000,98],[918505,100],[918995,85],[919495,100],[920000,99],[920505,79],[921000,93],[921505,91],[922000,100],[922510,93],[923015,77],[923505,95],[924000,94],[924505,86],[924995,93],[925500,88],[926000,93],[926505,99],[927005,81],[927510,91],[928010,95],[928510,91],[928995,96],[929500,94],[930005,100],[930500,95],[931005,100],[931505,89],[932015,95],[932500,100],[933005,76],[933495,87],[934005,93],[934500,87],[934995,97],[935500,94],[936000,100],[936505,98],[937010,96],[937505,100],[938005,100],[938500,90],[939000,92],[939505,93],[940000,87],[940510,86],[941000,88],[941500,86],[942000,100],[942500,85],[943000,94],[943505,88],[944000,93],[944505,91],[945005,97],[945500,100],[946005,100],[946510,95],[947000,100],[947505,83],[948000,97],[948500,90],[949020,75],[949510,89],[950000,94],[950500,87],[951005,99],[951500,90],[952005,96],[952505,93],[953010,98],[953505,96],[954005,100],[954505,80],[955000,89],[955500,84],[956015,81],[956500,83],[957015,75],[957495,85],[957995,88],[958500,87],[959005,100],[959500,91],[960010,95],[960500,100],[961000,94],[961510,98],[962000,100],[962500,89],[963005,83],[963505,91],[964000,100],[964505,91],[965000,97],[965520,85],[965990,99],[966505,100],[967020,98],[967510,93],[968005,100],[968500,100],[969000,78],[969500,100],[970005,99],[970505,92],[971010,75],[971500,89],[972005,93],[972505,88],[973005,90],[973500,92],[974005,100],[974505,85],[975005,80],[975505,87],[976005,99],[976510,85],[976995,98],[977500,98],[978000,99],[978500,93],[979000,100],[979505,92],[980010,100],[980500,92],[981005,86],[981505,87],[982005,92],[982500,90],[983015,80],[983495,91],[984000,100],[984515,90],[985000,93],[985500,100],[986005,82],[986510,99],[987005,76],[987500,86],[988005,98],[988500,95],[989000,84],[989500,88],[990005,99],[990500,91],[991000,98],[991510,84],[992000,96],[992510,92],[993005,86],[993505,88],[994005,100],[994500,100],[995015,88],[995505,100],[996000,100],[996510,92],[997005,93],[997490,86],[998005,100],[998500,97],[999000,93],[999500,92],[1000005,100],[1000510,93],[1001005,100],[1001505,99],[1002000,89],[1002500,87],[1003005,90],[1003500,84],[1003995,99],[1004495,87],[1005005,94],[1005500,76],[1006000,95],[1006505,94],[1006995,86],[1007500,86],[1008000,91],[1008505,95],[1009000,97],[1009505,95],[1010000,100],[1010495,91],[1011005,85],[1011500,100],[1012000,98],[1012510,87],[1013010,81],[1013505,84],[1014005,100],[1014510,87],[1015005,92],[1015500,89],[1016000,98],[1016510,99],[1017000,97],[1017515,89],[1018005,100],[1018505,100],[1019005,88],[1019505,99],[1020005,100],[1020505,92],[1021005,92],[1021500,78],[1022005,100],[1022505,87],[1023005,88],[1023500,94],[1023995,81],[1024500,94],[1025005,93],[1025495,89],[1026000,100],[1026500,86],[1026990,92],[1027490,77],[1028000,99],[1028505,77],[1029000,93],[1029505,100],[1030005,94],[1030500,87],[1031000,100],[1031505,88],[1032000,100],[1032505,84],[1033000,100],[1033505,78],[1034000,88],[1034505,91],[1034995,87],[1035495,87],[1036005,98],[1036500,93],[1036995,87],[1037505,89],[1038000,84],[1038500,85],[1039000,94],[1039500,82],[1040000,92],[1040505,81],[1041000,92],[1041500,91],[1042000,97],[1042500,93],[1043000,96],[1043505,96],[1044000,94],[1044500,79],[1045010,86],[1045500,95],[1046000,98],[1046500,84],[1047005,94],[1047500,92],[1048000,97],[1048500,100],[1049000,97],[1049500,100],[1050000,92],[1050500,96],[1051005,100],[1051500,100],[1052005,90],[1052505,87],[1053000,94],[1053500,100],[1381537,8],[1382074,23],[1382591,23],[1383108,23],[1383611,9],[1386212,22],[1386724,21],[1387251,22],[1401724,12],[1402266,36],[1402759,73],[1403281,75],[1403798,74],[1404325,31],[1404833,99],[1405857,50],[1406404,94],[1406897,100],[1407419,89],[1407931,100],[1408448,98],[1408961,20],[1409498,95],[1409995,90],[1410522,32],[1411044,89],[1412074,77],[1413108,100],[1413631,21],[1414148,52],[1414660,100],[1415177,94],[1415690,90],[1416217,89],[1416719,99],[1417261,34],[1418271,95],[1418813,80],[1419310,98],[1419833,100],[1420360,89],[1421379,100],[1421887,8],[1422409,8],[1422936,99],[1423463,100],[1423966,97],[1424483,100],[1425005,99],[1425527,92],[1426054,42],[1426557,94],[1427064,77],[1427581,98],[1428108,85],[1428626,99],[1429655,100],[1430690,33],[1431207,93],[1431734,97],[1432251,85],[1432769,85],[1433276,92],[1433778,78],[1434320,89],[1434828,100],[1435340,25],[1435867,100],[1436374,92],[1436902,94],[1437439,25],[1437931,100],[1438468,8],[1438986,75],[1439488,100],[1440000,100],[1440522,100],[1441044,100],[1441547,96],[1442059,46],[1442571,14],[1443113,100],[1443616,76],[1444143,100],[1444665,100],[1447764,94],[1448286,100],[1448798,95],[1449310,100],[1449823,100],[1450882,36],[1451379,97],[1451897,27],[1452429,90],[1452931,100],[1453453,98],[1455522,33],[1456039,76],[1456547,75],[1457074,37],[1457591,27],[1458113,19],[1480867,42],[1481384,79],[1481902,75],[1482414,54],[1482941,75],[1485005,8],[1485522,76],[1486039,77],[1486557,82],[1487064,30],[1487596,100],[1488641,14],[1489153,100],[1489655,100],[1490177,100],[1490705,99],[1491217,100],[1491709,79],[1492764,100],[1493261,58],[1493798,100],[1494315,100],[1494838,98],[1495355,86],[1495862,100],[1496897,53],[1497414,93],[1497946,87],[1498453,98],[1498961,94],[1499478,84],[1500005,68],[1500537,90],[1501044,90],[1501577,48],[1502069,94],[1502596,12],[1503108,88],[1504133,85],[1505167,67],[1505695,88],[1506212,94],[1506719,86],[1507246,88],[1507764,91],[1508266,9],[1508818,11],[1509325,76],[1509848,84],[1510345,97],[1510882,91],[1511364,15],[1511912,48],[1512414,100],[1512936,100],[1513453,100],[1513971,97],[1514483,93],[1514995,87],[1515512,96],[1516044,100],[1516552,100],[1517074,100],[1517586,100],[1518113,100],[1518621,100],[1519138,94],[1519660,100],[1520172,97],[1520695,100],[1521719,58],[1522251,100],[1522759,100],[1523276,100],[1523793,100],[1524320,100],[1525330,41],[1525862,100],[1526369,22],[1526897,100],[1527424,75],[1527931,100],[1528956,100],[1529483,100],[1530005,100],[1530512,93],[1531039,100],[1531557,100],[1532074,95],[1532576,100],[1533098,95],[1533616,98],[1534143,97],[1534665,100],[1535172,100],[1535695,100],[1536212,100],[1536729,99],[1537251,91],[1537784,9],[1538286,80],[1538798,100],[1539315,100],[1539828,100],[1540345,100],[1540872,99],[1541922,90],[1542419,100],[1542931,25],[1543458,100],[1543971,93],[1544493,98],[1545512,87],[1546577,7],[1547084,78],[1547586,95],[1548103,93],[1548621,93],[1549138,85],[1549680,80],[1550192,26],[1550705,87],[1551724,100],[1552251,95],[1552754,90],[1553803,98],[1554320,28],[1555340,78],[1555867,100],[1556389,100],[1556897,88],[1557424,92],[1557951,80],[1558976,88],[1560005,97],[1560522,88],[1561049,79],[1562079,81],[1563123,12],[1563621,10],[1564143,44],[1564665,39],[1565177,28],[1565695,9],[1566202,22],[1568276,43],[1568793,15],[1569310,15],[1590015,8],[1590527,23],[1591049,19],[1591562,27],[1601831,46],[1602348,75],[1602825,46],[1603808,18],[1604807,17],[1607743,90],[1608721,90],[1609705,92],[1610202,80],[1610689,84],[1611677,77],[1612656,86],[1613654,87],[1614136,83],[1614643,35],[1615115,13],[1615607,92],[1616108,91],[1616580,82],[1617087,87],[1617579,86],[1618066,80],[1618567,82],[1619054,90],[1619541,86],[1620028,84],[1620530,91],[1621021,87],[1621528,88],[1622005,77],[1622492,63],[1622974,63],[1623475,94],[1623972,100],[1624459,78],[1624961,94],[1625448,100],[1625959,82],[1626426,98],[1626933,89],[1627415,97],[1627902,92],[1628388,98],[1628890,99],[1629387,99],[1629869,88],[1630371,95],[1630857,89],[1631369,100],[1631846,95],[1632323,82],[1632820,86],[1633316,100],[1633828,58],[1634300,80],[1634782,100],[1635284,100],[1635770,94],[1636272,100],[1636764,93],[1637261,100],[1637748,89],[1638235,100],[1638726,89],[1639218,100],[1639715,91],[1640197,100],[1640694,100],[1641180,100],[1641677,96],[1642169,100],[1642656,89],[1643158,100],[1643644,86],[1644141,77],[1644628,100],[1645115,100],[1645612,94],[1646103,96],[1646590,98],[1647092,97],[1647564,99],[1648061,88],[1648562,89],[1649054,98],[1649541,82],[1650038,88],[1650540,96],[1651021,100],[1651513,96],[1651990,95],[1652492,88],[1652984,93],[1653475,78],[1653967,96],[1654951,86],[1655438,88],[1655934,90],[1656421,84],[1656923,100],[1657410,66],[1657902,99],[1658408,26],[1658890,100],[1659377,92],[1659879,85],[1660356,93],[1660862,100],[1661339,82],[1661836,93],[1662338,95],[1662835,88],[1663798,31],[1664787,79],[1665284,37],[1665770,75],[1666754,81],[1667743,82],[1687405,26],[1688398,27],[1688910,24],[1689377,48],[1689874,21],[1690366,33],[1691359,47],[1691836,75],[1692328,33],[1693818,12],[1694300,95],[1694792,88],[1695279,78],[1695770,76],[1696267,81],[1696759,95],[1697256,86],[1697753,83],[1698245,81],[1698726,80],[1699223,85],[1699720,75],[1700222,88],[1700714,80],[1701175,87],[1701687,96],[1702169,100],[1702656,89],[1703148,90],[1703644,84],[1704126,95],[1704628,94],[1705100,100],[1705602,99],[1706108,100],[1706595,81],[1707092,96],[1707574,87],[1708076,88],[1708567,87],[1709054,98],[1709541,96],[1710033,100],[1710535,86],[1711011,100],[1711513,97],[1712000,100],[1712492,63],[1712989,100],[1713480,100],[1713972,98],[1714464,94],[1714956,85],[1715443,100],[1715934,77],[1716436,77],[1716928,65],[1717405,66],[1717902,90],[1718393,91],[1718880,100],[1719377,95],[1719869,100],[1720381,80],[1720852,100],[1721344,100],[1721836,88],[1722323,98],[1722825,76],[1723316,100],[1723808,97],[1724295,100],[1724792,92],[1725279,100],[1725775,100],[1726272,91],[1726759,100],[1727246,100],[1727738,100],[1728235,100],[1728716,95],[1729218,100],[1729710,100],[1730197,89],[1730684,86],[1731180,100],[1731677,100],[1732169,91],[1732661,89],[1733153,100],[1733639,100],[1734136,100],[1734628,98],[1735110,92],[1735607,100],[1736113,82],[1736590,100],[1737092,100],[1737579,95],[1738076,97],[1738567,100],[1739059,97],[1739541,100],[1740033,93],[1740530,100],[1741021,100],[1741523,100],[1741985,97],[1742497,97],[1742999,95],[1743475,100],[1743967,100],[1744459,98],[1744951,100],[1745448,100],[1745934,87],[1746431,100],[1746923,88],[1747435,98],[1747907,96],[1748388,91],[1748895,76],[1749377,95],[1749879,96],[1750361,100],[1750852,100],[1751354,100],[1751836,100],[1752328,85],[1752830,90],[1753311,92],[1753803,100],[1754310,81],[1754787,82],[1755284,100],[1755780,93],[1756262,98],[1756759,100],[1757246,100],[1757738,89],[1758225,88],[1758736,89],[1759218,100],[1759720,93],[1760197,91],[1760704,82],[1761185,96],[1761672,91],[1762164,98],[1762661,100],[1763148,97],[1763649,99],[1764121,82],[1764628,58],[1765115,71],[1766098,61],[1767082,84],[1767584,22],[1768071,93],[1769059,98],[1769561,70],[1770048,85],[1770525,85],[1771026,85],[1771513,35],[1780872,74],[1781339,10],[1781861,27],[1782343,24],[1782820,27],[1783311,22],[1783823,21],[1784305,21],[1784802,18],[1785289,9],[1796000,100],[1796497,100],[1796989,98],[1797480,100],[1797967,90],[1798464,97],[1798956,100],[1799443,95],[1799949,100],[1800431,90],[1800918,93],[1801410,99],[1801902,100],[1802398,100],[1802885,100],[1803382,100],[1803874,100],[1804371,93],[1804857,100],[1805359,88],[1805841,100],[1806333,98],[1806835,100],[1807316,100],[1807803,100],[1808295,93],[1808787,96],[1809284,100],[1809770,100],[1810267,100],[1810764,100],[1811251,100],[1811743,90],[1812230,82],[1812726,76],[1813213,77],[1813700,83],[1814217,82],[1814684,82],[1815180,82],[1815687,29],[1816164,32],[1816666,34],[1817163,10],[1817634,80],[1818131,25],[1818628,16],[1819100,76],[1819607,90],[1820098,87],[1820595,79],[1821082,92],[1821584,85],[1822557,81],[1823049,92],[1823551,88],[1824048,77],[1824520,80],[1825021,77],[1825508,83],[1825995,75],[1826512,80],[1826974,75],[1827475,95],[1827972,94],[1828474,89],[1828966,83],[1829453,82],[1830436,81],[1830928,80],[1831415,100],[1831912,100],[1832388,90],[1832885,75],[1833402,80],[1833884,77],[1834356,90],[1834857,88],[1835349,97],[1835846,79],[1836343,82],[1836825,99],[1837321,84],[1837808,80],[1838305,92],[1838802,40],[1839274,94],[1839775,87],[1840267,90],[1840774,82],[1841256,76],[1841763,36],[1842220,82],[1842736,89],[1843213,87],[1843700,85],[1844197,89],[1844689,78],[1845180,100],[1845682,90],[1846169,93],[1846656,93],[1847153,100],[1847634,82],[1848141,91],[1848643,75],[1849100,81],[1849617,83],[1850093,78],[1850605,85],[1851082,95],[1851574,84],[1852066,100],[1852557,86],[1853054,98],[1854038,89],[1854535,86],[1855021,96],[1855513,93],[1856000,87],[1856492,91],[1856999,84],[1857470,87],[1857972,98],[1858454,75],[1858946,95],[1859443,76],[1859939,87],[1860431,85],[1860918,89],[1861405,49],[1861902,86],[1862398,84],[1862885,100],[1863382,75],[1863869,80],[1864381,49],[1864842,77],[1865364,65],[1865821,82],[1866328,80],[1866825,80],[1867331,25],[1867813,84],[1868285,84],[1868787,86],[1869780,64],[1870252,42],[1870744,42],[1871246,18],[1890426,95],[1890923,83],[1891395,23],[1891917,78],[1892393,78],[1892890,67],[1893392,32],[1893874,36],[1894371,81],[1894862,75],[1895349,83],[1895836,86],[1896328,100],[1896825,91],[1897316,84],[1897798,77],[1898290,93],[1899284,72],[1902250,86],[1902711,19],[1903208,49],[1903715,50],[1904207,83],[1904694,59],[1905200,74],[1905687,36],[1906154,90],[1906661,87],[1907158,80],[1907644,82],[1908126,92],[1908648,77],[1909130,81],[1909622,73],[1910118,91],[1910600,88],[1911092,82],[1912066,89],[1912567,81],[1913054,89],[1913556,79],[1914028,90],[1914545,77],[1915026,97],[1915533,95],[1916000,100],[1916979,83],[1917485,74],[1917972,94],[1918459,88],[1918951,83],[1919458,84],[1919924,95],[1920431,86],[1920918,100],[1921405,75],[1921902,100],[1922398,91],[1922885,100],[1923377,100],[1923879,100],[1924361,72],[1924867,88],[1925339,80],[1925831,100],[1926323,90],[1926840,89],[1927336,89],[1927803,84],[1928295,87],[1928792,100],[1929284,98],[1929775,100],[1930282,91],[1930764,100],[1931241,90],[1931738,100],[1932245,75],[1932716,91],[1933203,81],[1933715,85],[1934197,80],[1934689,94],[1935195,82],[1935677,82],[1936164,86],[1936656,100],[1937153,100],[1937634,86],[1938126,85],[1938638,75],[1939115,82],[1939602,83],[1940103,88],[1940590,93],[1941087,99],[1941579,90],[1942061,86],[1942557,82],[1943054,77],[1943551,92],[1944033,79],[1944535,72],[1945021,73],[1945518,96],[1946005,95],[1946497,100],[1946974,98],[1947470,100],[1947972,46],[1948469,90],[1948961,93],[1949438,100],[1949929,94],[1950431,91],[1950928,21],[1951395,82],[1951902,88],[1952398,100],[1952900,73],[1953377,100],[1953874,93],[1954376,94],[1954842,84],[1955359,83],[1956328,81],[1956825,93],[1957321,100],[1957803,100],[1958285,78],[1958782,81],[1959299,88],[1959775,81],[1960282,96],[1960754,70],[1961241,85],[1961763,47],[1962250,82],[1962721,46],[1963223,84],[1964187,79],[1964694,82],[1965185,90],[1965677,84],[1966179,83],[1966651,82],[1967143,91],[1967629,80],[1968141,96],[1968628,95],[1969115,96],[1969627,77],[1970108,100],[1970590,94],[1971087,91],[1971569,85],[1972071,93],[1972557,92],[1973054,98],[1973536,85],[1974038,91],[1974540,74],[1975026,92],[1975508,93],[1975995,95],[1976492,100],[1976999,100],[1977485,97],[1977977,87],[1978474,94],[1978961,100],[1979453,100],[1979944,100],[1980436,100],[1980933,100],[1981420,98],[1981917,95],[1982408,100],[1982890,100],[1983392,100],[1983889,100],[1984371,100],[1984847,100],[1985349,94],[1985851,89],[1986333,89],[1986825,100],[1987311,100],[1987813,98],[1988300,91],[1988787,100],[1989284,99],[1989775,100],[1990272,95],[1990759,100],[1991251,100],[1991748,85],[1992240,82],[1992726,100],[1993213,99],[1993705,100],[1994202,90],[1994694,100],[1995185,98],[1995687,100],[1996169,93],[1996656,98],[1997158,100],[1997644,100],[1998136,99],[1998628,100],[1999120,96],[1999622,100],[2000600,100],[2001087,100],[2001589,100],[2002076,97],[2002567,100],[2003059,100],[2003541,100],[2004048,100],[2004535,100],[2005026,100],[2005518,100],[2006005,100],[2006502,100],[2006994,100],[2007485,100],[2007982,99],[2008464,83],[2008951,92],[2009448,95],[2009939,94],[2010421,96],[2010908,92],[2011415,100],[2011907,100],[2012398,100],[2012885,96],[2013377,100],[2013859,97],[2014371,100],[2014857,97],[2015354,99],[2015836,44],[2016343,100],[2016840,100],[2017316,93],[2017818,99],[2018305,100],[2018797,97],[2019294,98],[2019775,100],[2020272,98],[2020769,100],[2021261,95],[2021753,90],[2022245,100],[2022731,100],[2023223,99],[2023730,94],[2024222,100],[2024704,100],[2025190,100],[2025692,100],[2026174,100],[2026676,98],[2027163,93],[2027654,95],[2028141,100],[2028638,100],[2029125,100],[2029617,100],[2030113,100],[2030610,100],[2031107,97],[2055692,100],[2056179,100],[2056671,100],[2057158,97],[2057659,99],[2058131,93],[2058633,100],[2059125,100],[2059617,100],[2060108,100],[2060600,100],[2061097,98],[2061589,100],[2062076,95],[2062567,100],[2063049,35],[2063546,100],[2064033,100],[2064550,100],[2065026,98],[2065518,100],[2066005,100],[2066502,100],[2066994,100],[2067485,100],[2067977,100],[2068469,100],[2068961,100],[2069458,100],[2069944,100],[2070436,100],[2070923,100],[2071420,100],[2071912,100],[2072403,98],[2072890,100],[2073387,100],[2073879,97],[2074376,100],[2074862,100],[2075354,100],[2075846,100],[2076338,100],[2076830,98],[2077321,100],[2077808,100],[2078300,100],[2079284,100],[2079775,100],[2080267,100],[2080759,92],[2081251,92],[2081743,95],[2082220,98],[2082726,100],[2083218,100],[2083695,100],[2084187,95],[2084689,100],[2085180,100],[2085672,95],[2086159,81],[2086656,94],[2087148,100],[2087639,92],[2088136,98],[2088628,99],[2089115,100],[2089612,100],[2090118,96],[2090595,100],[2091077,100],[2091594,98],[2092071,100],[2092562,100],[2093059,100],[2093551,94],[2094038,99],[2095026,100],[2095523,100],[2096010,92],[2096502,95],[2096999,100],[2097485,96],[2097977,100],[2098469,100],[2098961,100],[2099453,93],[2099944,80],[2100436,95],[2100933,98],[2101420,94],[2101912,88],[2102398,91],[2102880,95],[2103372,83],[2103879,94],[2104361,92],[2104852,96],[2105349,93],[2105841,94],[2106338,94],[2106825,93],[2107336,39],[2107808,94],[2108320,21],[2108792,21],[2109269,24],[2109790,27],[2110272,26],[2116179,9],[2116651,79],[2117168,54],[2117659,79],[2118136,73],[2118643,73],[2119135,23],[2119622,30],[2120103,25],[2120605,22],[2121097,12],[2121579,12],[2122076,12],[2122577,16],[2123049,18],[2123536,19],[2124048,18],[2124525,14],[2125990,47],[2126595,78],[2127225,14],[2141590,19],[2142195,17],[2142800,77],[2143390,7],[2149400,80],[2149995,100],[2151195,91],[2151815,21],[2152405,75],[2153010,35],[2153595,46],[2154200,38],[2154800,86],[2157195,77],[2157810,97],[2159020,90],[2159610,79],[2160795,32],[2161405,15],[2162005,84],[2162590,100],[2163795,98],[2164395,99],[2165610,100],[2166220,25],[2166795,100],[2167405,76],[2167990,29],[2169200,83],[2169815,20],[2170400,90],[2170995,100],[2171600,99],[2172185,87],[2172800,84],[2173395,86],[2174000,90],[2175200,10],[2175785,83],[2176410,72],[2177010,83],[2177590,62],[2178190,19],[2178800,86],[2180005,98],[2180595,100],[2181205,96],[2181795,100],[2182405,100],[2183000,100],[2183595,100],[2184190,15],[2184800,93],[2185420,32],[2185995,100],[2186595,79],[2188395,80],[2189605,88],[2190200,100],[2190795,100],[2191385,95],[2192010,100],[2192595,100],[2193200,100],[2193800,48],[2194395,100],[2195610,95],[2196225,98],[2200390,76],[2200990,100],[2201615,81],[2202190,94],[2202800,97],[2203405,24],[2204025,92],[2204610,56],[2205195,85],[2205800,27],[2206390,66],[2207025,15],[2207625,30],[2208790,47],[2210025,74],[2212425,73],[2213010,17],[2213605,46],[2238200,47],[2238825,51],[2239400,49],[2240600,34],[2241195,75],[2242390,90],[2242985,89],[2243625,91],[2244790,20],[2246000,75],[2246610,26],[2247200,91],[2247805,80],[2248425,83],[2249025,82],[2249610,86],[2250195,94],[2250795,95],[2251400,8],[2252000,100],[2252595,87],[2253210,97],[2253790,12],[2254410,16],[2255590,86],[2256800,92],[2257415,100],[2258005,100],[2258605,86],[2259190,50],[2259795,84],[2260390,86],[2261610,13],[2262215,12],[2262810,84],[2263395,82],[2263985,93],[2264600,100],[2265200,100],[2265790,94],[2266395,84],[2267015,99],[2267610,90],[2268220,100],[2269400,100],[2269995,100],[2270615,18],[2271200,100],[2271805,82],[2272395,100],[2273025,94],[2273620,100],[2274195,100],[2274800,100],[2275395,100],[2276005,100],[2276600,45],[2277215,100],[2277825,94],[2278995,100],[2279600,100],[2280220,100],[2280805,98],[2281420,88],[2281990,100],[2282595,81],[2283195,100],[2283795,100],[2284400,100],[2284995,92],[2285605,100],[2286195,84],[2286800,88],[2287425,12],[2287990,45],[2288610,89],[2289200,100],[2289810,100],[2290405,46],[2291005,93],[2291600,78],[2292825,82],[2293395,76],[2293995,85],[2294615,32],[2295205,48],[2295810,83],[2296395,15],[2297010,14],[2298190,93],[2298800,95],[2299410,100],[2300025,82],[2300590,14],[2301205,80],[2301800,31],[2302395,100],[2302990,100],[2303590,100],[2304195,90],[2304805,85],[2305410,94],[2305990,93],[2306595,94],[2308395,79],[2309620,55],[2310810,53],[2311410,7],[2312025,27],[2313225,10],[2323995,25],[2324610,25],[2325200,23],[2326400,14],[2334790,38],[2335990,47],[2337185,16],[2337805,10],[2338420,10],[2338995,19],[2339625,15],[2340205,18]];
 function kickAt(seconds){
  const ms=seconds*1000;
  let left=0,right=drumMap.length;
  while(left<right){
   const middle=(left+right)>>1;
   if(drumMap[middle][0]<=ms)left=middle+1;else right=middle
  }
  if(!left)return 0;
  const [onset,strength]=drumMap[left-1],age=ms-onset;
  if(age>=395)return 0;
  // Contact, then a long release with zero slope at both ends.
  const a=age<53?age/53:(395-age)/342;
  return strength*.01*a*a*(3-2*a)
 }

 window.filmReady=fetch('energy.bin?v=58').then(r=>{if(!r.ok)throw Error();return r.arrayBuffer()}).then(buf=>{envelope=new Uint8Array(buf)});
 // Extend the two moving pictures across the cut. Do not move the audio
 // clock or change the time reported by the player. The existing passage
 // plates already span 08/09, 09/10 and 14/15.
 const joins=[
  [218,1.6,1.2],[434,2.3,1.7],[642,1.5,1.5],[834,2,1.5],
  [1054,3.4,2.6],[1158,2.4,2.1],[1380,3.8,1.1],
  [2126,2.7,2.1],[2342,3.6,2.7],[2492,2.9,2.6],[2714,2.1,2.8]
 ];
 let outgoing,incoming;
 function plate(canvas,old){
  if(!old)old=document.createElement('canvas');
  if(old.width!==canvas.width||old.height!==canvas.height){
   old.width=canvas.width;old.height=canvas.height
  }
  return old
 }
 window.paintFilm=(canvas,album,T)=>{
  const cut=joins.find(([at,a,b])=>T>at-a&&T<at+b);
  if(!cut)return render(canvas,album,T);
  const [at,a,b]=cut,d=T-at,u=(d+a)/(a+b);
  // Cubic end tangents meet normal playback at both edges. Sample inside
  // the correct shot even if a player seeks to the exact last subframe.
  const tail=a*(1-u)**2*(1+(1-b/a)*u);
  const head=b*u*u*Math.exp((1-a/b)*(1-u));
  outgoing=plate(canvas,outgoing);incoming=plate(canvas,incoming);
  render(outgoing,album,at-Math.max(.001,tail),T);
  render(incoming,album,at+Math.max(.001,head),T);
  const c=canvas.getContext('2d',{alpha:false}),w=canvas.width,h=canvas.height;
  c.save();c.drawImage(outgoing,0,0);
  // Broad ripples of exposure, offset on each shore of the cut.
  const strips=48;
  for(let i=0;i<strips;i++){
   const y=Math.floor(h*i/strips),height=Math.floor(h*(i+1)/strips)-y;
   if(!height)continue;
   const v=u+.32*u*(1-u)*Math.sin(i*.18+at*.37-4*u);
   c.globalAlpha=v*v*(3-2*v);
   c.drawImage(incoming,0,y,w,height,0,y,w,height)
  }
  c.restore()
 };
 const render=(canvas,album,T,clock=T)=>{
  let song,local=T;
  for(const track of album.tracks){
   song=track;
   if(local<track.duration)break;
   local-=track.duration;
  }

  const u=Math.max(0,Math.min(clock*30,envelope.length/6-1)), a=Math.floor(u),b=a*6,h=Math.min(b+6,envelope.length-6),w=u-a;
  const band=k=>(envelope[b+k]*(1-w)+envelope[h+k]*w)/255;
  const F={id:song.id,t:local,T,d:song.duration,u:local/song.duration,low:band(0),mid:band(1),high:band(2),hit:band(3),phrase:band(4),strike:band(5),beat:local*song.bpm/60};
  F.drums=[17,9,16,20,19,24,18,2].includes(song.id);
  F.kick=kickAt(clock);
  if(F.drums){
   F.hit=F.kick;
   F.low=.40*F.low+.28*F.phrase+.32*F.kick;
  }
  if(window.paintSurfacing(canvas,T,F))return;
  if(song.id===17 && local>205){
   const r=Math.min(1,(local-205)/10);
   F.beat+=(10*(r**3-.5*r**4)+Math.max(0,local-215))*8/60;
  }
  const ctx=canvas.getContext('2d',{alpha:false});
  ctx.save();ctx.setTransform(canvas.width/1600,0,0,canvas.height/900,0,0);
  // Faster articulation on percussive plates, slower breathing on sustained takes.
  const amount=({21:.005,17:.011,9:.009,16:.012,20:.014,3:.006,28:.007,19:.011,24:.014,18:.010,2:.007,13:.004,7:.005})[F.id]||.006;
  const scale=F.drums?1+.006*F.phrase+.020*F.kick:1+amount*(.82*F.low+.55*F.hit+.9*F.phrase);
  ctx.translate(800,450);ctx.scale(scale,scale);ctx.translate(-800,-450);
  const paint=window[{21:'botanical',17:'botanical',28:'botanical',9:'immersion',16:'immersion',20:'immersion',3:'night',19:'night',24:'night',18:'objects',2:'objects',10:'objects',22:'emulsion',13:'emulsion',7:'emulsion'}[song.id]];
  ctx.save();paint(ctx,F);ctx.restore();
  const living=window[{21:'aviary',9:'ricefield',16:'ricefield',20:'ricefield',28:'garden',3:'garden',19:'garden',7:'chorus',24:'garden',2:'shore',10:'shore',17:'plateau',22:'plateau',13:'plateau'}[song.id]];
  if(living)living(ctx,F);
  const print=window[{21:'waterprint',16:'waterprint',20:'waterprint',28:'weave',19:'weave',18:'weave'}[song.id]];
  if(print)print(ctx,F);
  if(window.passage)window.passage(ctx,F);
  ctx.restore();
 };
})();
// Reflections seen at different depths. All phase comes from local time so
// seeking to a frame produces the same capillary waves and broken highlights.
window.saeWater=function(c,scene,t,low,mid,high){
 const opacity=c.globalAlpha;const {sin,cos,PI,exp,abs}=Math,TAU=PI*2;
 const rand=i=>{const x=43758.5453*sin(12.987*i+1.35);return x-Math.floor(x)};
 const palettes={
  grain:['#102127','#663621','#170f19','#e56d3c','#ffe3a6'],
  below:['#0c5771','#082238','#020d21','#3199a3','#c5fff5'],
  steps:['#041534','#123d64','#030e2b','#56bcca','#fff5c9'],
  silk:['#ded6b5','#f5edcf','#829c90','#427e71','#b33822'],
  gate:['#070c16','#18302f','#0b151d','#b06d32','#faf2c0'],
  wake:['#e3d7bd','#efdfbf','#ae9f82','#343633','#a94229'],
  skip:['#101527','#194148','#042128','#53bfa8','#ffdf99'],
  springs:['#06191f','#183f46','#07121d','#73c6b7','#fbebc4'],
  mirror:['#eac7a4','#889e98','#122c36','#e4452a','#fff2c3']
 };
 const [top,body,deep,ink,light]=palettes[scene];
 const wash=c.createLinearGradient(0,0,0,900);
 wash.addColorStop(0,top);wash.addColorStop(.42,body);wash.addColorStop(1,deep);
 c.save();c.fillStyle=wash;c.fillRect(0,0,1600,900);
 c.lineCap='round';
 // Short strokes lengthen in the foreground. Two wave trains modulate
 // the same reflection; the light breaks into islands as the wind shifts.
 function glints(x0,spread,tilt){
  for(let i=0;i<580;i++){
   const a=rand(i+1241),y=a*907;
   const phase=t*(1.2+.4*a)+y*.092;
   const drift=sin(phase)+.52*sin(y*.22-1.6*t)+.34*sin(phase*2.9);
   const w=(.38+a)*spread;
   const dx=rand(i+847)-.5;
   const x=x0+tilt*(a-.5)+w*(dx+.19*drift)+9*sin(t*.65+17*a);
   const v=.5+.5*cos(phase+i*8);
   c.globalAlpha=opacity*(.24+.63*v)*(1-.83*abs(dx));
   c.fillStyle=v>.84-.09*high?light:ink;
   c.fillRect(x,y,(5+54*v)*(.32+a),1.65+3*a)
  }
 }
 function ripples(cx,cy,age,size,squash){
  for(let j=0;j<8;j++){
   const u=age-j*.028;if(u<=0||u>=1)continue;
   const r=12+size*Math.pow(u,.74);
   c.lineWidth=2.8+4*(1-u);
   for(let k=0;k<7;k++){
    const a=k*TAU/7+.3*sin(j*.31+t*.54);
    c.globalAlpha=opacity*sin(PI*u)*(.61+.33*cos(k+t*.84))*(1-j*.083);
    c.beginPath();c.ellipse(cx,cy,r,r*squash,-.05,a,a+.46+.41*sin(k+j*.2+t));
    c.strokeStyle=(j+k)%4?ink:light;c.stroke()
   }
  }
 }
 for(let i=0;i<610;i++){
  const a=rand(i+522),x=rand(i)*1700-65,y=a*900;
  const v=sin(t*1.2+i*.37+y*.036);
  c.globalAlpha=opacity*(.035+.14*v*v);
  c.fillStyle=i%3?light:deep;
  c.fillRect(x+12*v,y,(13+82*rand(i+70))*(.35+a),1+2*a);
 }
 if(scene==='wake'){
  for(let i=0;i<8;i++){
   const a=(t*.15+i/8)%1;
   ripples(270+1020*a,300+264*a,1.24*a,667,.49)
  }
 }else if(scene==='grain'||scene==='steps'||scene==='skip'){
  const wood=scene==='grain',jump=scene==='skip';
  if(wood)glints(1186,149,-310);
  const cycle=jump?4.4:wood?8:6;
  for(let i=0;i<6;i++){
   const age=1.24*((t/cycle+i/6)%1);
   const x=jump?230+i*224:wood?515:400+(i%2)*770;
   const y=jump?605-62*i:wood?454:195+117*i;
   ripples(x,y,age,(wood?1040:jump?430:705)*(1+.025*low),wood ? .48 : jump ? .23 : .34)
  }
 }else if(scene==='mirror'||scene==='gate'){
  if(scene==='mirror'){
   glints(1060-146*(1-cos(t*.31)),265,-125);
   ripples(857,527,1.24*((t/9)%1),860,.24);
   ripples(491,364,1.24*((t/9+.54)%1),645,.23)
  }else{
   const gap=68+283*(1-cos(.27*t));
   if(t>20)ripples(790,366,(t-20)/9,846,.36);
   for(let k of [-1,1])glints(799+k*gap,122+68*mid,k*193)
  }
 }else{
  const source=scene==='springs',paper=scene==='silk';
  // Pairs of close contours refract through one another. The headwaters
  // braid into a single channel. Under the surface the perspective inverts.
  if(source||paper)c.translate(800,450);
  if(source)c.rotate(-.34);
  if(paper)c.rotate(.42);
  for(let j=0;j<(source?3:2);j++){
   for(let n=0;n<68;n++){
    const u=n/67,phase=j*2.37+t*.39+u*.61;
    c.beginPath();
    for(let k=0;k<=100;k++){
     const x=k*21-1050;
     const a=x*.006+phase+.57*sin(x*.003-t*.48);
     const swell=sin(a)+.29*sin(1.89*a+t*.7);
     const comb=sin(x*.028+t*.8+u*4);
     const breadth=1+.51*cos(a+phase)+.22*mid;
     const y=source?(j-1)*337*(.5-x/2100)+swell*120+(u-.5)*155*breadth:
       paper?swell*166+(u-.5)*361*breadth+83*(j-.5):
       337+165*swell+u*u*503*breadth+6*comb;
     if(source||paper)c.lineTo(.73*y,x);
     else c.lineTo(x+800,y)
    }
    c.globalAlpha=opacity*(.17+.56*exp(-u*4))*(.83+.17*sin(n+t));
    c.strokeStyle=n%13===0||(!paper&&u<.06)?light:ink;
    c.lineWidth=1.8+1.9*(1-u);c.stroke()
   }
  }
 }
 c.restore()
};
