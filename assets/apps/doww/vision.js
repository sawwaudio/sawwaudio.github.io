/* DOWW · AXIOM VISION 2.4.0 / TORUS KNOT (form 21).
   Math: https://github.com/sawwwvision/axiom-vision/blob/be5c5318f4d520e89ea64438148e47521d2c230d/index.html#L423-L424
   CPU projection with a new copper filament field, controlled by three DOWW bands. */
window.dowwVision = function (canvas) {
  const g = canvas.getContext('2d')
  if (!g) return () => {}
  const {sin,cos,PI,min,max} = Math, tau = 2*PI
  const count = 82, steps = 240
  const vertices=count*(steps+1)
  const px=new Float32Array(vertices),py=new Float32Array(vertices),pz=new Float32Array(vertices)
  const ring=Array.from({length:steps+1},(_,i)=>{
    const q=i*tau/steps
    return {x:cos(2*q),y:sin(2*q),z:sin(3*q),q}
  })
  const colors=Array.from({length:64},(_,i)=>{
    const v=i/63
    return 'rgb(255,'+Math.round(39+132*v)+','+Math.round(14+115*v*v)+')'
  })
  let held=0, remnant=0, prev=-1, bass=0, mid=0, high=0
  const trail = []
  return function draw(seconds=0, low=0, mids=0, highs=0) {
    const jump=prev<0||seconds<prev||seconds-prev>.5
    const delta=jump?1:seconds-prev
    prev=seconds
    if (jump) {trail.length=0; held=low; remnant=low}
    const smooth=(old,x,s)=>x+(old-x)*Math.exp(-delta*s)
    bass=smooth(bass,low,bass<low?33:10)
    mid=smooth(mid,mids,9)
    high=smooth(high,highs,12)
    held=smooth(held,(bass+mid)*.5,3)
    remnant=smooth(remnant,bass,2)
    if (!trail.length||seconds>trail[trail.length-1][0]) trail.push([seconds,bass])
    while (trail.length>1&&trail[1][0]<=seconds-.32) trail.shift()
    const echo=trail[0][1]
    const w=canvas.width,h=canvas.height,side=min(w,h)
    g.setTransform(1,0,0,1,0,0)
    g.clearRect(0,0,w,h)
    const time=5.2+seconds*.58
    const ay=time*.12,ax=time*.08+bass*.2,cy=cos(ay),sy=sin(ay),cx=cos(ax),sx=sin(ax)
    let left=Infinity,right=-Infinity,top=Infinity,bottom=-Infinity,cursor=0
    const a0=cos(-.42),a1=sin(-.42)
    const rim=.23+.075*bass, depth=.23+.09*mid+.14*held+.06*echo
    for(let n=0;n<count;n++) {
      const offset=n*tau/count
      const thread=.17+.065*sin(2*offset-time*.63)+.018*mid
      const core=(n===0) // unaltered AXIOM VISION centerline
      let X=0,Y=0,Z=0
      for(let i=0;i<=steps;i++) {
        const {q,x,y,z}=ring[i]
        const phase=offset+4*q+1.24*sin(3*q-.34*time)+time*.25
        const cord=core?0:thread*(1+.21*cos(5*q-time*.45+offset)+.085*high*cos(13*q+offset))
        const r=.53+rim*cos(3*q+.45*remnant)+cord*cos(phase)
        const a=x*r,b=y*r,c=depth*z+cord*sin(phase)
        const d=cy*b+sy*c, e=cy*c-sy*b
        X=.79*(cx*a+sx*e);Y=.79*d;Z=.79*(cx*e-sx*a)
        const k=1/(1.2-.45*Z)
        const u=(X*a0+Y*a1)*k, v=(X*a1-Y*a0)*k
        px[cursor]=u;py[cursor]=v;pz[cursor++]=Z
        left=min(left,u);right=max(right,u);top=min(top,v);bottom=max(bottom,v)
      }
    }
    const size=side*(.875+.057*bass)/max(right-left,bottom-top)
    g.setTransform(size,0,0,size,(w-(left+right)*size)/2,(h-(top+bottom)*size)/2)
    g.globalCompositeOperation='lighter'
    g.lineJoin='round'
    g.lineCap='round'
    for(let n=0;n<count;n++) {
      const bright=cos(n*tau/count+time*.56)
      const base=n*(steps+1)
      for(let i=base+20;i<=base+steps;i+=20) {
          const Z=pz[i-10]
          const light=min(1,max(.05,.44+Z+.2*bright))
          g.beginPath()
          g.moveTo(px[i-20],py[i-20])
          for(let j=i-19;j<=i;j++) g.lineTo(px[j],py[j])
          g.strokeStyle=colors[Math.round(63*light)]
          g.globalAlpha=.18+.47*light
          g.lineWidth=(.00096+.00074*light)
          g.stroke()
          if (n%5===0){
            g.lineWidth=.009
            g.globalAlpha=.044+.033*light
            g.stroke()
          }
      }
    }
    g.globalAlpha=1
    g.globalCompositeOperation='source-over'
    g.setTransform(1,0,0,1,0,0)
  }
}
