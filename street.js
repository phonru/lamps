/* Original vector streetscape. All geometry, light sources and reflections follow the active windows. */
(() => {
  'use strict';
  const range=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('');
  const round=x=>Math.round(x*10)/10;
  const box=(x,y,w,h,fill,r=0)=>`<rect x="${round(x)}" y="${round(y)}" width="${round(w)}" height="${round(h)}" rx="${r}" fill="${fill}"/>`;
  const circle=(x,y,r,fill)=>`<circle cx="${round(x)}" cy="${round(y)}" r="${r}" fill="${fill}"/>`;
  const path=(d,fill,stroke='none',width=1)=>`<path d="${d}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
  function random(seed){
    return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;};
  }
  const defs=`<defs>
    <linearGradient id="dusk" x2="0" y2="1">
      <stop stop-color="#11213f"/><stop offset=".49" stop-color="#374c78"/><stop offset=".83" stop-color="#a77589"/><stop offset="1" stop-color="#d49173"/>
    </linearGradient>
    <linearGradient id="canal" x2=".17" y2="1">
      <stop stop-color="#23304a"/><stop offset="1" stop-color="#0f1c35"/>
    </linearGradient>
    <radialGradient id="moonGlow"><stop stop-color="#ffedba" stop-opacity=".45"/><stop offset="1" stop-color="#ffcf96" stop-opacity="0"/></radialGradient>
    <radialGradient id="shine"><stop offset=".15" stop-color="#ffbf59" stop-opacity=".63"/><stop offset="1" stop-color="#fb9148" stop-opacity="0"/></radialGradient>
    <linearGradient id="lit" x2=".21" y2="1"><stop stop-color="#ffdc82"/><stop offset=".32" stop-color="#fff3bf"/><stop offset="1" stop-color="#ffac53"/></linearGradient>
    <linearGradient id="paneDark" x2=".57" y2="1"><stop stop-color="#17223b"/><stop offset="1" stop-color="#374965"/></linearGradient>
    <pattern id="brick" width="55" height="24" patternUnits="userSpaceOnUse"><path d="M0 0h55M0 12h55M15 0v12m24 0v12" stroke="#080c23" opacity=".18" stroke-width="2"/></pattern>
    <pattern id="tiles" width="22" height="11" patternUnits="userSpaceOnUse"><path d="M0 1q5 7 11 0t11 0" stroke="#8992af" fill="none" opacity=".18" stroke-width="1.5"/></pattern>
  </defs>`;

  function skyline(seed){
    const rand=random(seed+37);
    let sky=box(0,0,1200,537,'url(#dusk)');
    sky+=range(146,()=>{
      const x=rand()*1200,y=rand()*232;
      return rand()>.075?circle(x,y,round(.5+rand()*1.2),'#f9eac8a0'):
        path(`M${round(x)} ${round(y-6)}l1 5 4 1-4 1-1 5-1-5-4-1 4-1Z`,'#ffefbf');
    });
    sky+=circle(903,86,126,'url(#moonGlow)')+circle(903,86,40,'#ffe6a5')+
      circle(887,70,5,'#f5d490')+circle(916,92,9,'#f8d998')+circle(898,107,4,'#f6cf8b');
    for(const [x,y,w] of [[-60,94,280],[185,118,120],[729,143,215],[975,128,241],[443,68,138]]){
      sky+=`<g transform="translate(${x} ${y}) scale(${round(w/200)} 1)" fill="#bdb7d629">
      <path d="M0 6q25-6 35-5 18-17 47-11 28-20 60 5 22-1 35 7l42 3Z"/>
      <path d="M27 12q53-4 110 0Z"/></g>`;
    }
    // Two layers of distant unlit roofs. No puzzle windows are hidden here.
    for(let row=0;row<2;row++){
      let x=-30;
      while(x<1200) {
        const w=35+Math.floor(rand()*66),y=190+Math.floor(rand()*130)+row*55;
        const fill=row?'#233653':'#3a466c';
        sky+=box(x,y,w,520-y,fill)+path(`M${x-4} ${y}l${w/2+4} -${Math.floor(rand()*42+11)}L${x+w+4} ${y+1}Z`,fill);
        if(rand()>.45)sky+=box(x+8,y-24,10,27,fill);
        x+=w-2;
      }
    }
    sky+=path('M32 394V190l28-67 28 67v190ZM27 193l33-95 34 95Z','#1b2a4a')+
      path('M60 70v55m-9-36h18','none','#172442',3)+circle(60,218,19,'#394564')+
      circle(60,218,15,'#a89781')+path('M60 204v14l8 4','none','#29354b',3);
    sky+=path('M0 90Q164 210 352 126M1118 180Q1187 208 1210 196','none','#121d36',2);
    sky+=range(4,i=>path(`M${340+i*40} ${80-i*8}q7-4 13 4q5-8 13-8`,'none','#111b38',2.5));
    return sky;
  }

  function tower(i,x,w,top,height,seed){
    const colors=['#59465a','#41576a','#67474e','#3d505c','#565173','#754c52','#38576a','#594458'];
    const a=(i+seed)%colors.length;
    const center=x+w/2,left=x-7,right=x+w+7;
    const rise=40+(i%3)*12;
    const peak=top-rise;
    const roof=(a%3===1)?`M${left} ${top}l18 -${rise}H${right-18}L${right} ${top}Z`:
      `M${left} ${top}L${center} ${peak}L${right} ${top}Z`;
    let t=box(x+w*.65,peak-3,18,rise+15,'#25283e')+box(x+w*.65-3,peak-9,24,7,'#34344b');
    t+=box(x,top,w,height,colors[a])+box(x,top,w,height,'url(#brick)');
    t+=box(x+w-12,top,12,height,'#17233670')+box(x+5,top,3,height,'#dfb18f40');
    t+=path(roof,'#22273f')+path(roof,'url(#tiles)')+path(roof,'none','#151c33',4);
    t+=box(left,top-3,right-left,8,'#1a2038')+box(left+1,top-3,right-left-2,2,'#797089');
    t+=box(x+1,top+5,w-2,9,'#15182e72');
    t+=range(6,j=>box(x+10+(w-22)*j/5,top+8,4,7,'#a4979759'));
    if(a%3!==1)t+=circle(center,top-18,10,'#171e37')+circle(center,top-18,6,'#58627e');
    else t+=box(center-14,top-31,28,17,'#181e35',3)+range(3,k=>box(center-10,top-28+k*4,20,2,'#50516a'));
    return t;
  }

  function pane(i,x,y,on,focus,known,linked){
    const frame=on?'#643d32':'#0c162a';
    const sign=known===1?'必亮':known===0?'必暗':known===-1?'不定':'';
    const letter=String.fromCharCode(65+i);
    let s=box(-53,-4,106,155,'#15172f55',7);
    if(on)s+=circle(0,57,145,'url(#shine)');
    if(linked||focus) s+=`<rect x="-53" y="-8" width="106" height="163" rx="8" fill="none" stroke="${focus?'#ffda81':'#a7d6ed'}" stroke-width="${focus?4:2}" stroke-dasharray="${focus?'none':'5 4'}"/>`;
    s+=box(-46,0,92,111,frame,4)+box(-40,6,80,96,on?'url(#lit)':'url(#paneDark)',1);
    const fabric=on?'#b25c36':'#16243d',dark=on?'#754130':'#0e1a2d';
    if(i%3!==1) {
      s+=path('M-40 6H-14Q-13 42-32 68L-21 102H-40ZM40 6H15Q16 49 31 67L22 102H40Z',fabric);
      s+=path('M-31 6q5 27-3 47M30 6Q25 42 34 59','none',dark,3);
    } else s+=range(4,j=>box(-40,6+j*6,80,4,fabric));
    if(i%2===0){
      s+=path('M5 101h19l3-16H2Zm9-16Q-2 80 4 67q9 4 10 18Q12 68 19 59q7 9-2 26 7-17 14-12-2 10-14 12Z',dark);
    }else{
      s+=box(-29,94,38,8,dark)+box(-24,86,34,7,dark)+box(-27,78,25,7,dark);
    }
    s+=box(-40,36,80,5,frame)+box(-2,6,4,96,frame)+box(-50,107,100,8,'#161f36',1);
    s+=box(-49,107,98,2,on?'#e1a364':'#696982');
    s+=box(-44,120,88,29,focus?'#ffd685':'#15223a',7);
    const text=focus?'#36271e':'#f7e9cf';
    s+=`<text x="-31" y="141" fill="${text}" font-family="Georgia,serif" font-size="21" font-weight="bold">${letter}</text>
      <text x="13" y="140" fill="${text}" font-size="16" font-weight="600" text-anchor="middle">${on?'亮':'暗'}</text>`;
    return `<g class="window" tabindex="0" role="button" data-win="${i}" transform="translate(${x} ${y})"
     aria-label="${letter} 窗，草稿${on?'亮':'暗'}，${sign||'未证明'}" aria-pressed="${on}">
      <title>${letter} 窗 · 点击切换草稿灯光</title>${s}<rect class="touch" x="-55" y="-10" width="110" height="169" rx="7" fill="transparent"/></g>`;
  }
  function render(n,mask,focus,proofs,linked,seed=0){
    const rand=random(seed+300);
    const w=Math.min(203,Math.floor(1058/n));
    const left=Math.floor((1200-n*w)/2);
    let s=defs+skyline(seed);
    s+=box(0,480,1200,70,'#141d31');
    s+=box(0,540,1200,84,'url(#canal)');
    const centers=[];
    for(let i=0;i<n;i++){
      const x=left+w*i,top=198+Math.floor(rand()*60);
      s+=tower(i,x,w,top,480-top,seed);
      centers.push([x+w/2,top+32]);
    }
    s+=box(left-10,471,w*n+20,12,'#1b2036')+box(left-10,471,w*n+20,3,'#787284');
    s+=range(n*3,i=>box(left+i*w/3,490,w/3-4,20,'#293046'));
    s+=box(0,512,1200,5,'#68677c')+box(0,517,1200,21,'#101a30');
    s+=range(110,i=>box(rand()*1200,544+rand()*72,8+rand()*52,1+rand()*2,i%3?'#65708e40':'#9d9cb636',1));
    for(let i=0;i<n;i++){
      const on=!!(mask&(1<<i)),[x,y]=centers[i];
      if(on) s+=range(9,k=>box(x-38+rand()*42,541+k*9,6+rand()*55,2+rand()*2,k<5?'#eab06870':'#d6865165',2));
      s+=pane(i,x,y,on,focus===i,proofs[i],!!(linked&(1<<i)));
    }
    return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1200 624" role="group" aria-label="巡夜街景，共${n}扇窗">${s}</svg>`;
  }
  globalThis.LampStreet={render};
})();
