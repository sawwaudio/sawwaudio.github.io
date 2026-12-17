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
 case 6:{// rolling punch tape, exactly the notes played
  push(715,450,-.16+.32*w);
  box(-1160,-330,2320,660,S);
  for(let i=0;i<5;i++)bar(-1160,-260+130*i,1160,-260+130*i,2,W);
  for(let i=0;i<scored.length;i+=3){let x=(scored[i]*.001-t)*206,y=scored[i+1]*130-260;
   if(abs(x)>1110)continue;box(x,y-28,38+scored[i+2]%5*7,56,abs(x)<48?L:D)
  }
  for(let i=0;i<36;i++){let x=i*60-1080-mod(206*t,60);box(x,-317,13,12,N);box(x,304,13,12,N)}
  box(-6,-560,12,1120,Q);pop();break}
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
 let pulse=exp(-5*frac(b)),cl=.58*pl+.42*hit;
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
   let a=mod(i+b,10),z=62*1.408**a,q=115+11*pulse;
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
