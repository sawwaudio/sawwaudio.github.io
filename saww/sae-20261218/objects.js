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
   const sc=1+.008*h+.22*(j%2?p:1-p);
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
   }else if(j===1){ // Extreme closeup of the bow
     c.rotate(-.46+.12*p);
     for(let i=-8;i<=8;i++){
       const x=119*i,q=frac(a-i/4),bend=38*S(26*q)*exp(-5*q)*(1+h),n=i%3===0;
       spring(c,x-160,-910,x+160,910,bend*2,'#8cb5a4',1.5);
       const qy=390-750*jump(q);
       c.beginPath();c.moveTo(x-164,-910);c.lineTo(x+.18*qy+bend,qy);c.lineTo(x+155,910);line(c,thread,n?5:1);
       if(n)bead(c,x+.18*qy+bend,qy,107,[gold,clay,jade,ivory,clay][i/3+2])
     }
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
