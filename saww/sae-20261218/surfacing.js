// Time in seconds on the continuous album master. Scene time is local to each cut.
(()=>{
'use strict';
const {PI,sin,cos,abs,exp,tanh,min,max}=Math;
// Track 10 starts on the downbeat. Cue the new section after 92 bars.
const atBeat=n=>1796+n*60/122;
const shots=[
 [32,56,1],[958,978,2],[1054,1158,6],[1158,1380,7],
 [atBeat(152),atBeat(192),16],[atBeat(368),atBeat(624),10],[atBeat(624),2126,17],
 [2342,2585,12],
 [2585,2807,13],[3013,3031,3],[3167,3217,4]
];
const mint='#76e5d4',pearl='#faf1cd',gold='#ffad4f';
const keys=[38,38,36,34,38,41,36,43,38,34,36,38,45,38,38,38,38];
let shader;
window.paintSurfacing=(canvas,T)=>{
 const shot=shots.find(([start,end])=>T>=start&&T<end);
 if(!shot)return false;
 const [start,end,id]=shot,t=T-start;
 const c=canvas.getContext('2d',{alpha:false});
 c.save();
 try{
 c.setTransform(canvas.width/1280,0,0,canvas.height/720,0,0);
 const beats=t*({6:80,7:76,10:122,13:92}[id]||126)/60;
 // Let the rings drift through the twelve bars without a kick.
 const rest=id===10 && beats>=112 && beats<160;
 const beat=rest?0:exp(-5*(beats%1));
 const sky=(a,b)=>{
   const gr=c.createLinearGradient(0,-120,0,840);
   gr.addColorStop(0,a);gr.addColorStop(1,b);c.fillStyle=gr;c.fillRect(0,0,1280,720);
 };
 const disc=(x,y,r,color)=>{c.fillStyle=color;c.beginPath();c.arc(x,y,r,0,PI*2);c.fill()};
 const stroke=(col,alpha)=>{c.strokeStyle=col;c.globalAlpha=alpha;c.stroke();c.globalAlpha=1};
 c.lineWidth=1.18;
 if(id>=16){
   if(shader===undefined)shader=makeDrift();
   if(shader&&shader(c,t,id===17))return true;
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
       const r=(n*9+t*50)%864;
       c.beginPath();
       for(let j=0;j<=144;j++){
         const a=PI*j/72,h=r*(1+.075*sin(a*4+z+r*.01));
         c.lineTo(q+h*cos(a),b+.51*h*sin(a)+30*cos(a*3+z)+11*sin(a*2+t*2+r*.02));
       }
       stroke([mint,pearl,gold][l],.78*(1-r/864));
     }
     disc(q,b,6+beat*9,l===1?'#f85d3f':pearl);
   }
 }else if(id===12){
   const u=t-27,b=(t+5.5)%15-7.5,j=Math.floor((t+5.5)/15);
   const v=j?keys[j-1]+(keys[j]-keys[j-1])*(1+tanh((b-.4)*.71))*.5:38;
   const shift=(37-v)*.78,d=.5-.5*cos(.061*u);
   sky('#0b0d1c','rgb('+(11+28*d)+','+(13+19*d)+','+(28+18*d)+')');
   c.lineWidth=2;
   for(let l=0;l<3;l++)for(let i=-42;i<=42;i++){
     const a=i/42;
     c.beginPath();
     for(let q=0;q<=180;q+=2){
       const x=q/90-1;
       c.lineTo(q*1280/180,360+1.25*(215*a+100*sin(x*(3.2+d)+a*.8+u*.36+l*.22)+
         85*sin(x*4.9-l*.38-u*.26+shift+a*1.4)*(1-a*a)+tanh(shift)*x*89+42*sin(u*.75+a*3+l*.26)+55*d*cos(6*x+u*.71+a*8)));
     }
     stroke([mint,gold,pearl][l],(1-a*a)*(l===1?.87:.52));
   }
 }else if(id===13){
   const z=t*.135,slip=77+64*sin(z)+19*sin(z*3.3)+beat*9;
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
       c.lineTo(m*5-29+98*sin(k*1.6+h*6+t*.47+l*.2)*sin(PI*h)+45*sin(h*2.1-k*.43+t*.52),h*734-7+67*sin(k*3+h*3+t*.42+l*.17));
     }
     stroke(l?gold:mint,.56+.34*sin(k+t));
   }
 }else{
   sky('#091727','#0e4549');
   for(let k=0;k<5;k++){
     const b=t*.21+k*1.26,h=cos(b)*.53;
     let ox=640+590*cos(b*.69+k),oy=360+284*sin(b);
     if(id===2){ox=120+k*258+85*cos(b);oy=355+114*cos(b*.72)}
     if(id===3){ox=540+300*sin(b);oy=382+160*cos(b)}
     for(let m=-70;m<=70;m++){
       const w=m/70;c.beginPath();
       for(let q=0;q<=85;q++){
         const d=q/85,r=sin(PI*d),theta=2*PI*d+.18*w;
         let x=ox+(d-.5)*960,y=oy+232*cos(d*4+b)+r*w*(133+67*sin(b+7*d))+h*(x-ox);
         if(id===2){x=ox+260*sin(d*6+b)+w*r*147;y=d*980-131+72*w*sin(d*6+t*.34)}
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
 uniform float t;
 uniform bool scene;
 uniform vec2 size;
 float sq(float x){return x*x;}
 float ramp(float x){return smoothstep(0.,1.,x);}
 float ridge(float x,float softness){return 1./(1.+sq(softness*(fract(x+.5)-.5)));}
 void main(){
 float u=t/(scene?22.:23.),a=t*.39;
 float pulse=.5+.5*cos(13.194689*(t+(scene?292.:72.)));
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
 float burst=.72+.28*cos(5.0*q+1.5*p-a)+.15*pulse;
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
 float f=ramp(r*3.0)*(.74+.16*cos(2.0*r-g)+.09*pulse);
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
 return (ctx,seconds,spiral)=>{
   if(gl.isContextLost())return false;
   const w=min(1280,max(640,ctx.canvas.width));
   if(plate.width!==w){
     plate.width=w;plate.height=Math.round(w*9/16);
     gl.viewport(0,0,w,plate.height);gl.uniform2f(size,w,plate.height);
   }
   gl.uniform1f(time,seconds);gl.uniform1i(scene,+spiral);
   gl.drawArrays(gl.TRIANGLES,0,3);ctx.drawImage(plate,0,0,1280,720);return true;
 };
}
})();
