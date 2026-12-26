// Local, per-browser plays of the published album only. No listener identifiers.
(()=>{
  'use strict';
  const key='saww.sae-20261218.plays.1';
  function read(){
    const a=JSON.parse(localStorage.getItem(key)||'[]');
    return Array.from({length:16},(_,i)=>Number.isSafeInteger(a?.[i])&&a[i]>0?a[i]:0);
  }
  function mount(host,titles,media,starts){
    if(!host||titles.length!==15)return;
    let counts;
    try{counts=read()}catch{return}
    const line=document.createElement('p');
    line.style.cssText='font-size:13px;line-height:1.5;margin:6px 0;opacity:.82;font-variant-numeric:tabular-nums';
    host.after(line);
    const badges=titles.map(node=>{
      const label=document.createElement('small');
      label.style.cssText='display:block;font-size:12px;font-weight:400;line-height:1.4;opacity:.8;margin-top:3px';
      node.append(label);
      return label;
    });
    const track=()=>starts.filter(t=>t<=media.currentTime).length;
    function paint(){
      const en=document.documentElement.lang==='en';
      const fmt=n=>n.toLocaleString()+(en?'':'回');
      line.textContent=(en?'Plays on this browser · Album ':'このブラウザでの再生　アルバム ')+fmt(counts[0])+
        (media?(en?' · Track ':'　この曲 ')+fmt(counts[track()]):'');
      badges.forEach((b,i)=>b.textContent=(en?'Plays ':'再生 ')+fmt(counts[i+1]));
    }
    function refresh(){try{counts=read();paint()}catch{line.hidden=true;badges.forEach(b=>b.hidden=true)}}
    paint();
    new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('storage',e=>{if(!e.key||e.key===key)refresh()});
    window.addEventListener('pageshow',refresh);
    if(!media)return;
    let album=false,visit=0,elapsed=0,credited=false,last=null;
    function enter(i){
      visit=i;elapsed=0;credited=false;paint();
    }
    function record(){
      try{
        counts=read();
        if(!album)counts[0]++;
        counts[visit]++;
        localStorage.setItem(key,JSON.stringify(counts));
        album=true;credited=true;paint();
      }catch{line.hidden=true;badges.forEach(b=>b.hidden=true)}
    }
    function sample(){
      if(last===null||media.seeking)return;
      const t=media.currentTime;
      while(last<t){
        const i=starts.filter(s=>s<=last).length;
        if(!i)break;
        if(visit!==i)enter(i);
        const end=Math.min(t,starts[i]??t);
        elapsed+=end-last;last=end;
        if(!credited&&elapsed>=3)record();
      }
      last=t;
    }
    media.addEventListener('playing',()=>{last=media.currentTime});
    media.addEventListener('timeupdate',sample);
    for(const e of ['pause','waiting'])media.addEventListener(e,()=>{sample();last=null});
    media.addEventListener('seeking',()=>{last=null});
    media.addEventListener('seeked',()=>{
      const i=track();
      if(i!==visit||(credited&&media.currentTime-starts[i-1]<.25))enter(i);
      last=media.paused?null:media.currentTime;paint();
    });
    media.addEventListener('ended',()=>{album=false;visit=0;last=null});
  }
  window.saePlays=mount;
  const shelf=document.querySelector('#jackets');
  if(shelf)mount(document.querySelector('#album .kicker'),[...shelf.querySelectorAll('a')]);
})();
