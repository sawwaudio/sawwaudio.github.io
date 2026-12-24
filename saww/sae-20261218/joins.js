// Owner-approved monitoring curves, in continuous album seconds.
window.albumTransitions = function(audio) {
  const Context = window.AudioContext || window.webkitAudioContext;
  if (!Context) return () => {};
  let ctx, params, disabled=false;
  const ease=x=>.5-.5*Math.cos(Math.PI*Math.max(0,Math.min(1,x)));
  const regions=[
    [1053.67,1054.59,0,t=>4.3*ease((t-1053.67)/.29)*ease((1054.59-t)/.19)],
    [2341.46,2342.12,2,t=>10**(-1.05*ease((t-2341.46)/.36)*ease((2342.12-t)/.19)/20)],
    [2584.93,2586.08,2,t=>10**(-1.35*ease((t-2584.93)/.09)*ease((2586.08-t)/.74)/20)],
    [2584.93,2588.5,1,t=>-5*ease((t-2584.93)/.09)*ease((2588.5-t)/3.2)]
  ];
  // Schedule on the audio clock so a hidden tab or a slow frame cannot
  // leave a filter active. Re-anchor on seeking and after buffering.
  function sync(){
    if(!params)return;
    const now=ctx.currentTime, pos=audio.currentTime, rate=audio.playbackRate;
    params.forEach((param,i)=>{
      param.cancelScheduledValues(now);
      param.setValueAtTime(i===2?1:0,now);
    });
    if(audio.paused||audio.seeking||rate<=0)return;
    for(const [start,end,index,value] of regions){
      if(pos>=end)continue;
      const from=Math.max(pos,start), steps=Math.ceil((end-from)*100);
      const param=params[index];
      param.setValueAtTime(value(from),now+(from-pos)/rate);
      for(let k=1;k<=steps;k++){
        const t=from+(end-from)*k/steps;
        param.linearRampToValueAtTime(value(t),now+(t-pos)/rate);
      }
    }
  }
  return function enable(){
    if(disabled)return;
    try{
      if(!ctx){
        ctx=new Context();
        const low=ctx.createBiquadFilter(),high=ctx.createBiquadFilter(),level=ctx.createGain();
        low.type='lowshelf';low.frequency.value=1050;
        high.type='highshelf';high.frequency.value=2750;
        low.connect(high).connect(level).connect(ctx.destination);
        ctx.createMediaElementSource(audio).connect(low);
        params=[low.gain,high.gain,level.gain];
        for(const event of ['playing','pause','seeked','ratechange']) audio.addEventListener(event,sync);
        ctx.addEventListener('statechange',sync);
      }
      if(ctx.state!=='running')ctx.resume().catch(()=>{});
    }catch{disabled=true}
  };
};
