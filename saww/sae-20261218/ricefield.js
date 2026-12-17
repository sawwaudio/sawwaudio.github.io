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
function register(p,phase,layer=-1){
 const drift=.42*S(.54*t+phase)+.21*C(t*.31-.6);
 const depth=.66+.11*S(.49*r+phase)+.056*low+.016*mid;
 const split=phase*.4+.66*S(.32*r)+.10*mid+.019*hit;
 const a=[-.21,.19,-.58,.91,-1.32,.53,1.34][p];
 const moving=.34*C(q*PI+phase);
 const X=[792,743,668,852,740,810,817][p]+moving*270;
 at(X,448+60*drift,a+.062*S(r*.52+phase));
 for(let l=0;l<2;l++){
  if(layer>=0&&layer!==l)continue;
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
function reedcut(ctx,F,portion){
  // One seated anuran, right profile. Register the body to the two planted wrists.
  const c=ctx,{sin,cos,max,min,abs,PI,exp}=Math,t=F.t;
  const k='#172923', pine='#324b41', moss='#526c59', teal='#1a6061', jade='#799079', cel='#b2bb93',
        rice='#e2dfbc', straw='#baae76', verm='#b24629', rust='#9a301e', gold='#ca8643';
  const low=F.low||0, mid=F.mid||0, hi=F.high||0, beat=F.beat||0, hit=F.hit||0;
  const clip=x=>max(0,min(1,x)),lift=x=>(x=clip(x),x*x*(3-2*x));
  const block=reedcut.plates||(reedcut.plates=new Map());
  function press(x,y,r=0,s=1,z=s){c.save();c.translate(x,y);if(r)c.rotate(r);if(s!==1||z!==1)c.scale(s,z)}
  function up(){c.restore()}
  function shape(d,col,edge,w=2){
    let p=block.get(d);
    if(!p){p=new Path2D(d);block.set(d,p)}
    if(edge){c.lineWidth=w;c.strokeStyle=edge;c.stroke(p)}
    if(col){c.fillStyle=col;c.fill(p)}
  }
  function line(col,w,...pts){
    c.beginPath();c.moveTo(pts[0],pts[1]);
    for(let i=2;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
    c.lineWidth=w;c.strokeStyle=col;c.stroke()
  }
  function oval(x,y,a,b,r,col){
    c.beginPath();c.ellipse(x,y,a,b,r,0,PI*2);c.fillStyle=col;c.fill()
  }
  function barb(x,y,r,s,h,col){
    press(x,y,r,s,h);
    shape('M0 0 Q31 -13 88 -5 Q45 -4 0 0Z',col);
    up()
  }
  function blade(x,y,r,z,ink){
    press(x,y,r,z,abs(z));
    shape('M0 0 C102 -134 324 -146 550 -94 C399 -116 285 -106 175 -46 C113 -15 51 -3 0 0Z',ink,k,2);
    shape('M3 -1 C160 -114 253 -128 508 -102 C266 -121 174 -102 3 -1Z',rice);
    shape('M79 -39 Q206 -105 312 -101 L171 -68Z M67 -48 Q161 -111 293 -116 Q167 -114 67 -48Z',cel);
    up()
  }
  function ear(x,y,r,z){
    press(x,y,r,z,abs(z));
    shape('M0 0 C-45 -353 119 -585 301 -457 C359 -413 375 -335 378 -257 C341 -495 204 -542 109 -436 C20 -349 14 -86 12 -1Z',pine,k,2);
    shape('M7 -68 Q-1 -385 138 -462 Q-3 -395 7 -68Z',straw);
    // Panicle, short alternating lateral stems and narrow hanging awns.
    for(let j=0;j<11;j++){
      const q=.045+.084*j,X=144+294*q-61*q*q,Y=-466-131*q+328*q*q;
      const r=.33*sin(1.78*t+.41*j)+.24+q*.97;
      press(X,Y,r-1.23,.84+.15*cos(j));
      line(k,2,0,-6,9,43,-3,96);
      for(let i=0;i<4;i++){
        let a=i%2?-1:1;
        press(3+4*sin(i*1.6),i*19+12,a*.33,1);
        shape('M0 0 Q18 13 -1 48 Q-14 18 0 0',j%4?straw:rice,k,2.6);
        line(pine,1.3,0,5,-1,46,-3,61);
        up()
      }up()
    }
    up()
  }
  function pad(x,y,r,z){
    press(x,y,r,z);
    shape('M-18 -6 C-6 -13 6 -21 17 -10 C30 3 14 15 1 13 L-18 6Z',k,rice,4);
    shape('M-3 -7 Q14 -17 16 -2 L-6 3Z',cel);
    up()
  }
  c.save();c.lineJoin='round';c.lineCap='round';
  const wind=.03*sin(t*.91)+.015*sin(t*1.63)+.008*hi;
  // The live edge of the field remains at the sides; the paper is never overprinted wholesale.
  blade(1633,739,-2.06+wind,1.13,pine);
  blade(1579,591,-1.42+wind,.83,moss);
  ear(1610,503,.24+wind,-.57);
  blade(98,958,-1.22+wind,1.28,moss);
  ear(115,755,-.28+wind,1.23);
  blade(112,943,-.78-wind,1.19,k);
  blade(86,928,-1.79+wind,.79,pine);
  shape('M-15 891 C368 682 923 808 1652 655 C1321 777 921 762 671 796 C431 833 169 852 -15 923Z',pine,k,5);
  shape('M5 892 Q201 803 535 785 L216 843Z M637 783 Q1106 748 1450 702 Q1250 750 637 783Z',straw);
  shape('M-4 886 Q271 769 880 755 Q296 776 -4 894Z',rice);
  // Far forelimb. The outer two digits hook over the same blade as the forward hand.
  shape('M1130 515 Q1248 501 1258 619 L1270 652 L1366 682 L1435 676 L1460 696 L1447 701 L1416 692 L1378 708 L1328 724 L1248 699 Q1193 681 1130 515Z',k,pine,3);
  shape('M1184 585 L1239 623 L1258 666 L1348 693 L1251 681Z',moss);
  shape('M1284 696 L1331 686 L1436 652 L1454 674 L1423 668 L1338 706Z',k,rice,3);
  pad(1451,695,.26,.76);pad(1450,670,.57,.66);
  // A sharply braced hind foot, with a long fourth toe.
  shape('M386 613 C431 612 546 671 655 685 L776 705 L859 720 L880 740 L796 732 L730 709 L763 754 L746 776 L718 735 L657 726 C484 731 378 692 358 660Z',k,rice,10);
  shape('M377 648 Q524 698 673 699 L737 717 L592 707 L489 694Z M527 703 L684 719 L581 719Z',jade);
  shape('M700 700 L780 686 L827 690 L849 705 L784 701 L720 726 L633 732 L517 761 L509 748 L594 710Z',pine,k,4);
  line(straw,3,526,749,601,724,681,721,763,697);
  line(moss,8,576,709,562,724,501,731,454,765);
  pad(509,750,2.88,.85);pad(458,764,2.66,.77);pad(751,772,1.21,.83);
  pad(844,702,.39,.76);pad(873,736,.26,.9);
  const liftBody=5*sin(t*1.8)+4*low;
  // A shallow preparatory rise and a barely visible shift of weight.
  press(845,661,.009*sin(t*.8)+.013*(lift(portion)-.5),1,1+liftBody*.0028);
  c.translate(-845,-661);
  shape('M453 535 C459 460 547 392 665 363 C762 339 889 289 999 282 C1050 279 1081 270 1116 224 Q1152 172 1221 194 Q1272 208 1285 269 L1333 296 Q1393 308 1439 362 L1471 393 L1464 423 L1379 452 C1320 506 1255 594 1109 615 C914 704 572 660 459 574Z',k,pine,4);
  // Gill-like fan of belly engravings beneath the mantle.
  shape('M534 479 C677 461 879 456 1012 435 L1194 488 L1159 565 Q940 691 713 621Z',rice);
  shape('M646 478 C759 457 847 463 1014 476 Q949 508 969 588 Q898 618 724 606Z',cel);
  for(let i=0;i<12;i++){
    const x=802+13*i,y=580-i*2.3;
    barb(x,y,-1.09,.7,.69,pine)
  }
  // Fold of the calling throat is hinged under the jaw.
  const call=.13+.29*low+.19*mid+.12*hit+.08*sin(t*3.5)+.13*sin(PI*portion)**2;
  press(1252,419,-.045,1,.74+.49*call);
  shape('M-170 -19 C-189 103 -72 204 49 175 C135 152 136 72 178 9 Q0 -18 -170 -19Z',rice,k,9);
  shape('M-140 20 Q-88 162 36 164 Q-124 109 -100 17Z M-55 9 Q-36 166 90 130 Q-14 153 -55 9Z',straw);
  for(let j=0;j<10;j++){
    const q=j*.097;
    c.beginPath();c.moveTo(-143+31*j,-2);
    c.quadraticCurveTo(-122+22*j,94+96*q,-10+111*q,171-85*q*q);
    c.lineWidth=j%3?1.5:3;c.strokeStyle=j%3?pine:k;c.stroke()
  }
  shape('M114 37 Q110 112 56 159 Q126 133 144 36Z',pine);
  up();
  // Cut ridges crossing scapula, cheek and nape.
  shape('M472 509 C541 376 703 395 844 325 L1045 288 Q1111 280 1150 231 L1222 219 L1260 274 L1141 320 C1018 345 945 421 798 446Z',moss);
  shape('M511 453 Q637 363 839 345 Q943 302 1057 299 Q892 361 768 376Z',cel);
  shape('M523 437 L643 387 L779 356 L667 395Z M694 393 L849 332 L1017 301 L908 333 L820 350Z M834 371 Q975 327 1049 313 L946 358Z',rice);
  shape('M601 436 L702 404 L646 455Z M702 429 L830 372 L811 410 L737 445Z M859 379 L975 348 L901 397 L823 412Z M976 371 L1043 328 L1088 333 L1024 382Z',pine);
  shape('M540 492 L735 428 L781 427 L737 464Z M757 469 L876 400 L831 446Z M849 442 L1007 372 L969 405Z',k);
  for(let i=0;i<17;i++){
    let x=581+27*i,y=415-5.5*i+11*cos(.75*i);
    barb(x,y,-.49,.67,.49,i%4?pine:rice)
  }
  // Raised tympanum and periorbital band.
  shape('M831 445 Q913 399 972 385 L1078 318 L1244 245 L1262 313 L1396 339 L1443 378 L1284 347 L1150 378 L1018 435Z',k);
  oval(1040,377,56,54,-.21,pine);
  oval(1040,377,48,46,-.21,k);
  oval(1040,377,37,35,-.21,moss);
  shape('M1015 397 Q1032 338 1076 368 Q1030 320 1007 366Z M1020 417 Q1054 431 1081 383 Q1088 428 1020 417Z',straw);
  for(let j=0;j<5;j++)line(pine,2,1018+j*5,396+j*.3,1056+j*2,365+j*5);
  shape('M985 424 L1097 402 L1134 374 Q1213 346 1277 350 L1427 377 L1458 397 C1356 394 1229 422 1095 445Z',cel);
  shape('M1003 424 L1104 406 L1154 383 L1127 409 L1221 386 L1171 414 L1324 382 L1423 395 L1195 432Z',rice);
  shape('M1011 448 L1174 447 L1411 403 L1462 401 L1457 417 Q1234 480 1074 469Z',k);
  shape('M1147 453 Q1281 442 1420 409 L1400 421 L1223 455Z',verm);
  shape('M1256 270 L1348 311 Q1416 339 1452 383 L1386 346 L1287 323Z',moss);
  shape('M1255 273 L1339 308 L1387 334 L1316 312Z',cel);
  oval(1378,337,14,6,.29,k);line(rice,2,1363,339,1384,346);
  for(let i=0;i<10;i++)barb(1117+i*15,411-.94*i,-.68,.34,.44,teal);
  // Eye: horizontal aperture beneath a pronounced supraorbital arch.
  shape('M1088 292 Q1121 174 1208 200 Q1292 209 1292 319 L1222 360 L1110 344Z',pine);
  shape('M1087 290 Q1127 172 1220 209 L1261 239 L1187 216 L1135 248Z',cel);
  shape('M1099 307 Q1139 212 1218 224 Q1271 238 1293 311 Q1213 383 1120 339Z',k);
  const blink=1-.976*max(...[104.16,110.47].map(s=>exp(-(((t-s)/.058)**2))));
  press(1197,289,-.1,1,blink);
  oval(0,0,71,57,0,straw);oval(0,1,68,53,0,verm);oval(0,2,59,44,0,gold);
  for(let i=0;i<29;i++){
    let q=PI*2*i/29;
    line(i%2?rust:rice,2.1,61*cos(q),48*sin(q),42*cos(q+.09),24*sin(q+.09))
  }
  press(3.7*sin(.83*t),-.7+2*cos(t*.56));
  shape('M-60 -1 Q-21 -24 26 -16 L62 0 Q0 29 -60 -1Z',k);
  shape('M-31 -14 L-4 -16 L-15 -6 L-34 -7Z',rice);up();up();
  shape('M1118 321 Q1188 366 1254 325 L1226 348 L1146 345Z',rice);
  shape('M1092 368 L1135 338 L1174 359 L1114 380Z M1070 368 L1096 344 L1102 363Z',verm);
  // Thigh and shank overlap in a compressed Z. The heel is on the left.
  shape('M475 506 C534 436 655 401 798 404 C885 408 912 482 861 526 L701 594 L539 595 Q430 586 475 506Z',pine,k,11);
  shape('M498 495 Q604 420 773 416 L825 425 Q701 427 560 489Z',jade);
  shape('M478 541 Q523 492 649 449 L629 487 L787 426 L750 473 L814 461 L748 529 L561 571Z',k);
  shape('M519 519 L639 460 L612 498 L523 542Z M652 493 L744 455 L713 489 L623 527Z M742 501 L841 453 L820 479Z',cel);
  shape('M550 541 L643 486 L603 525Z M744 473 L791 445 L766 465Z',verm);
  shape('M877 469 Q878 558 682 610 L443 692 Q317 712 342 636 C396 563 543 559 687 524Z',k,rice,9);
  shape('M838 504 Q782 544 668 571 C532 591 431 685 367 660 Q423 582 622 556Z',moss);
  shape('M397 640 Q447 578 547 575 L490 604Z M498 607 L574 565 L635 558 L599 583Z M640 571 L714 528 L769 521 L727 547Z',cel);
  for(let j=0;j<17;j++)barb(385+j*23,678-j*7,-.58,.65,.56,j%4?jade:rice);
  shape('M459 661 L531 616 L522 641Z M650 584 L749 544 L724 566Z',verm);
  // Near arm with an offset elbow, fingers meeting the upper surface of the stem.
  shape('M1028 474 C1106 503 1052 565 984 588 C1003 626 1072 663 1116 710 L1094 738 C1039 721 958 694 906 625 C861 585 881 553 908 518 Q951 465 1028 474Z',pine,k,12);
  shape('M1023 488 Q931 491 899 593 Q930 557 980 527 L1039 505Z M900 593 Q966 692 1089 717 Q1043 664 953 629Z',jade);
  shape('M964 547 L1040 510 L1010 549 L940 583Z M926 604 L977 603 L1024 658 L958 638Z',k);
  shape('M898 573 L954 511 L927 551Z M904 611 L930 615 L1009 681Z',rice);
  for(let j=0;j<9;j++)barb(934+j*13,619+j*9,.36,.3,.49,j%3?k:verm);
  up();
  shape('M1071 695 L1126 699 L1219 681 L1260 708 L1242 716 L1212 698 L1144 716 L1218 733 L1257 762 L1231 763 L1197 747 L1138 740 L1172 764 L1160 797 L1144 789 L1145 766 L1096 743 L1074 784 L1054 783 L1077 737Z',k,pine,3);
  line(jade,6,1067,774,1094,729,1117,718,1193,739,1237,758);
  line(straw,3,1103,710,1210,691,1245,707);
  pad(1251,709,.37,.84);pad(1245,759,.48,1);
  pad(1159,787,1.85,.96);pad(1061,780,2.45,.86);
  blade(1654,944,-2.8+wind,.96,teal);
  blade(376,970,-1.96-wind,.85,jade);
  c.restore()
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
// The same waterline and reeds pass both in front of and behind the cuts.
function surface(day,strength){
 const color=day?'#3b5352':'#233f37';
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
 if(!day){
  for(let i=0;i<9;i++){
   const s=i%2?1:-1;
   const x=s>0?70+rand(i+2)*451:1285+rand(i+5)*291;
   const d=s*(178+105*S(i)+17*S(t*.63+i)),y=514+267*rand(i+18);
   flick(x,973,x+d,y,85*s,37+rand(17+i)*40,i%3?color:'#789175',false);
   flick(x,973,x+d*.96,y+11,80*s,4,'#b6bc8e',false)
  }
 }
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
  if(n===9&&i===2){
   const presence=ease((q-.085)/.22)*ease((.95-q)/.21);
   c.save();c.globalAlpha*=1-.38*presence;register(2,4.51,0);c.restore();
   c.save();c.globalAlpha*=presence;reedcut(c,F,q);c.restore();
   c.save();c.globalAlpha*=1-.82*presence;register(2,4.51,1);c.restore();
   surface(false,presence)
  }else register(n===9?i:n===16?i+3:6,[.14,2.64,4.51][i]);
 }else if(i===1){
  const y=584+13*S(t*.71);
  path();c.moveTo(-63,892);c.quadraticCurveTo(688,y-135,1578,803);ink(K,34);ink(D,22);
  songbird(810,648+6.5*S(t*.71),2.38,1,2);
  shoot(53,982,.14,1.31,P,7,1);
  surface(true,.81)
 }else if(i===2){
  for(let j=0;j<4;j++)shoot(56+j*544,1090,.17*S(3*j+t*.5),1.48+.25*j,j%2?D:K,5,j)
 }else{

  path();c.moveTo(-75,501);c.quadraticCurveTo(835,878,1626,486);ink(K,41);ink(J,23);
  songbird(492,657,1.27,1,1.5);songbird(1083,662,1.49,-1,4);
  canopy();surface(true,.84)
 }
 done()
};
})();
