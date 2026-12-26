// Public listening sessions. Only one-use random IDs and a track number leave the browser.
(()=>{
  'use strict';
  const url='https://saww-sae-plays.ss2d5s-gg.chatgpt.site/v1/plays';
  function mount(host,titles,media,starts){
    if(!host||titles.length!==15)return;
    let counts=null;
    const line=document.createElement('p');
    line.style.cssText='font-size:13px;line-height:1.5;margin:6px 0;opacity:.82;font-variant-numeric:tabular-nums';
    line.hidden=true;host.after(line);
    const badges=titles.map(node=>{
      const label=document.createElement('small');
      label.style.cssText='display:block;font-size:12px;font-weight:400;line-height:1.4;opacity:.8;margin-top:3px';
      node.append(label);
      return label;
    });
    const track=()=>starts.filter(t=>t<=media.currentTime).length;
    function paint(){
      if(!counts)return;
      line.hidden=false;
      const en=document.documentElement.lang==='en';
      const fmt=n=>n.toLocaleString()+(en?'':'回');
      line.textContent=(en?'Total plays · Album ':'累計再生　アルバム ')+fmt(counts[0])+
        (media?(en?' · Track ':'　この曲 ')+fmt(counts[track()]):'');
      badges.forEach((b,i)=>b.textContent=(en?'Plays ':'再生 ')+fmt(counts[i+1]));
    }
    async function refresh(data=null,retry=0){
      try{
        const options={credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'};
        if(data)Object.assign(options,{method:'POST',keepalive:true,body:JSON.stringify(data)});
        const r=await fetch(url,options);
        if(!r.ok)throw Error();
        const result=await r.json();
        const next=[result.album,...result.tracks];
        if(next.length!==16||!next.every(n=>Number.isSafeInteger(n)&&n>=0))throw Error();
        counts=next.map((n,i)=>Math.max(n,counts?.[i]??0));paint();
      }catch{
        if(retry<2)setTimeout(()=>refresh(data,retry+1),2000*(retry+1));
      }
    }
    refresh();
    new MutationObserver(paint).observe(document.documentElement,{attributes:true,attributeFilter:['lang']});
    window.addEventListener('pageshow',e=>{if(e.persisted)refresh()});
    document.addEventListener('visibilitychange',()=>{if(!document.hidden)refresh()});
    if(!media)return;
    let session=crypto.randomUUID(),visit=0,elapsed=0,credited=false,last=null;
    function enter(i){
      visit=i;elapsed=0;credited=false;paint();
    }
    function record(){
      credited=true;
      refresh({session,event:crypto.randomUUID(),track:visit});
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
    media.addEventListener('ended',()=>{session=crypto.randomUUID();visit=0;last=null});
  }
  window.saePlays=mount;
  const shelf=document.querySelector('#jackets');
  if(shelf)mount(document.querySelector('#album .kicker'),[...shelf.querySelectorAll('a')]);
})();
