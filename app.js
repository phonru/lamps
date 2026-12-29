(() => {
  'use strict';
  const $=id=>document.getElementById(id);
  const L=LampLogic,G=LampGame,levels=LampLevels,letter=G.letter;
  const key='lamps-canal-v1';
  const answer=value=>value===null?'未证':value<0?'不定':value?'必亮':'必暗';
  const pad=n=>String(n).padStart(2,'0');
  const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
  let levelIndex=0,game,draft=0,focus=0,chosen=new Set(),shownStars=0;
  let profile={active:0,saves:{},best:{}};
  let feedback='',counter=null;
  function storageOff(){$('storage').textContent='本机存储不可用，进度仅留在本页。';}
  try {
    const saved=JSON.parse(localStorage.getItem(key));
    if(saved&&Number.isInteger(saved.active)&&levels[saved.active]&&saved.saves&&
       typeof saved.saves==='object'&&saved.best&&typeof saved.best==='object') profile=saved;
  } catch {storageOff();}
  const rating=i=>[1,2,3].includes(profile.best[i])?profile.best[i]:0;
  function persist(){
    const p=game.progress();
    profile.active=levelIndex;
    profile.saves[levelIndex]={...game.serialize(),draft,focus,chosen:[...chosen]};
    if(p.done)profile.best[levelIndex]=Math.max(rating(levelIndex),p.stars);
    try {localStorage.setItem(key,JSON.stringify(profile));} catch {storageOff();}
  }
  function start(index,fresh=false){
    levelIndex=index;
    const level=levels[levelIndex], data=!fresh&&profile.saves[index]||{};
    game=G.start(level,data);
    draft=Number.isInteger(data.draft)&&data.draft>=0&&data.draft<2**level.n?data.draft:0;
    focus=Number.isInteger(data.focus)&&data.focus>=0&&data.focus<level.n?data.focus:0;
    chosen=new Set(Array.isArray(data.chosen)?data.chosen.filter(i=>Number.isInteger(i)&&level.clues[i]):[]);
    counter=null;
    const p=game.progress();
    shownStars=p.stars;
    feedback=p.done?'本关已完成。可优化证据，也可去下一条街。':
      !index?'先试着只点亮 A 窗，看看能否同时满足两张记录。':
      '找出每扇窗的结论。能确定的要给出理由，不能确定的要有两种摆法。';
    if(!index&&!p.done&&game.scenes.length===1)feedback='已有一幅。试试只点亮 '+(game.scenes[0]===1?'B':'A')+'，再收录另一幅。';
    if(!index&&!p.done&&game.scenes.length===2)feedback='A 和 B 已证不定。勾选两张记录，比较亮灯数再判断 C。';
    $('chapter').textContent='第 '+pad(index+1)+' 夜　/　18';
    $('name').textContent=level.name;
    render();
  }
  function modal(title,body,actions=''){
    $('title').textContent=title;$('body').innerHTML=body;$('actions').innerHTML=actions;
    if(!$('modal').open)$('modal').showModal();
    $('body').scrollTop=0;
  }
  const close=()=>$('modal').close();
  function grid(mask){
    return `<span class="mini" aria-label="${G.bits(game.level.n,mask).map((v,i)=>letter(i)+(v?'亮':'暗')).join('，')}">
    ${G.bits(game.level.n,mask).map((v,i)=>`<span class="${v?'on':'off'}">${letter(i)}<small>${v?'亮':'暗'}</small></span>`).join('')}</span>`;
  }
  function selectDescription(mask){
    return G.bits(game.level.n,mask).flatMap((v,i)=>v?[letter(i)]:[]).join('、')||'无';
  }
  function render(){
    const level=game.level,counts=L.counts(level,draft),p=game.progress();
    const focused=document.activeElement?.dataset;
    const restoreKey=focused?Object.keys(focused).find(k=>['win','target','clue','lamp'].includes(k)):null;
    const restoreValue=focused?.[restoreKey];
    persist();
    $('total').textContent='★ '+levels.reduce((s,_,i)=>s+rating(i),0)+' / 54';
    $('meter').innerHTML=`<b>${p.count} / ${level.n}</b> 扇已证 <span>${p.done?stars(p.stars):''}</span>`;
    const linked=[...chosen].reduce((mask,i)=>[...level.clues[i][0]].reduce((n,k)=>n|1<<(k.charCodeAt(0)-65),mask),0);
    $('street').innerHTML=LampStreet.render(level.n,draft,focus,p.answers,linked,levelIndex);
    $('keypad').innerHTML=G.bits(level.n,draft).map((v,i)=>`<button data-lamp="${i}" aria-pressed="${!!v}"><b>${letter(i)}</b> ${v?'亮':'暗'}</button>`).join('');
    $('targets').innerHTML=p.answers.map((v,i)=>`<button class="target ${v===null?'':'solved'}" data-target="${i}" aria-pressed="${focus===i}">
      <strong>${letter(i)}</strong><small>${answer(v)}</small></button>`).join('');
    $('clues').innerHTML=level.clues.map(([keys,count],i)=>`<button class="clue" data-clue="${i}" aria-pressed="${chosen.has(i)}">
      <span class="check">${chosen.has(i)?'✓':''}</span><span class="description">
      <b>${keys.split('').join(' · ')}</b><small>记录 ${i+1}　亮 ${count} 扇</small></span>
      <span class="live ${counts[i]===count?'match':''}">${counts[i]===count?'✓ ':''}${counts[i]} / ${count}</span>
      </button>`).join('');
    $('all').textContent=chosen.size===level.clues.length?'取消全选':'全选记录';
    const claim=p.answers[focus];
    const fixed=game.fixed.get(focus);
    $('reason').textContent=fixed?'已证 '+letter(focus)+' '+answer(claim)+' · 记录 '+fixed.records.map(i=>i+1).join('、')+
      (fixed.records.length===game.facts.certs[focus].length?'（最短）':'（可精简）'):'';
    $('claim').innerHTML=claim===-1?
      `<div class="established">${letter(focus)} 已证不定。街景册里有它一亮一暗的两种可能。</div>`:
      `<button data-value="1">${letter(focus)} 必亮</button><button data-value="0">${letter(focus)} 必暗</button>`;
    $('stats').innerHTML=`<span>已选 ${chosen.size} 张</span><span>误判 ${p.mistakes}</span><span>提示 ${p.hints}</span>`;
    $('saved').textContent=game.scenes.length+' 幅';
    $('photos').innerHTML=game.scenes.map((mask,i)=>`<div class="photo"><button data-photo="${i}" title="把这幅摆法放回草稿">${grid(mask)}</button>
      <button class="remove" aria-label="移除街景 ${i+1}" data-remove="${i}">×</button></div>`).join('')||
      '<div class="empty">收录后，点击缩略图可以把它放回街景。</div>';
    $('feedback').innerHTML=`<div>${feedback}</div>${counter!==null?`<button data-example>${grid(counter)}<span>试摆反例</span></button>`:''}
      ${p.done?'<button class="gold" id="summary">查看结案</button>':''}`;
    if(restoreKey)document.querySelector(`[data-${restoreKey}="${restoreValue}"]`)?.focus({preventScroll:true});
  }
  function report(){
    const p=game.progress(), facts=game.facts;
    modal('第 '+pad(levelIndex+1)+' 夜 · 结案',
      `<div class="stars">${stars(p.stars)}</div><p>在 ${2**game.level.n} 种摆法里，只有 ${facts.solutions.length} 种满足全部记录。你已经证明了所有窗口。</p>
      <div class="awards"><p>★　完成全部推断</p>
      <p>${p.clean?'★':'☆'}　不误判，不借提示</p>
      <p>${p.minimal?'★':'☆'}　每扇确定窗用最短证明，街景合计最少 ${facts.witnesses.length} 幅</p></div>
      ${!p.minimal?'<p>关闭结案页后可以精简证明，也可在街景册移除多余摆法，重新争取第三星。</p>':''}
      <details><summary>查看最短证明与街景示例</summary>
      ${facts.answers.map((v,i)=>v<0?'':`<p>${letter(i)} ${answer(v)}　·　记录 ${facts.certs[i].map(j=>j+1).join('、')}</p>`).join('')}
      ${facts.witnesses.map(m=>grid(m)).join('')}
      ${facts.witnesses.length?'<p>两幅之间有亮暗变化的窗，都不能唯一确定。</p>':'<p>所有窗都可以确定，无需收录街景。</p>'}
      </details>${levels.every((_,i)=>rating(i))?'<h3>十八夜巡查完毕。你守住了每一条街。</h3>':''}`,
      '<button id="again">再巡一次</button><button id="next" class="gold">'+
        (levelIndex===levels.length-1?'选关':'下一夜 →')+'</button>');
    $('again').onclick=()=>{close();start(levelIndex,true);};
    $('next').onclick=()=>{close();if(levelIndex+1<levels.length)start(levelIndex+1);else picker();};
  }
  function act(result){
    counter=result.counter??null;feedback=result.message;
    if(result.ok&&game.progress().answers[focus]!==null){
      const next=game.progress().answers.indexOf(null);
      if(next>=0)focus=next;
    }
    if(levelIndex===0&&game.scenes.length===1&&result.ok&&!game.progress().done){
      feedback+=' 试试只点亮 '+(game.scenes[0]===1?'B':'A')+'。';
    }
    if(levelIndex===0&&game.scenes.length===2&&!game.progress().done) {
      feedback+=' 选 C 和两张记录。比较亮灯数，C 能亮吗？';
    }
    render();
    const progress=game.progress();
    if(progress.done&&result.ok&&progress.stars>shownStars)report();
    shownStars=progress.stars;
  }
  function toggle(i){
    draft^=1<<i;focus=i;counter=null;
    const counts=L.counts(game.level,draft);
    const ok=counts.every((v,k)=>v===game.level.clues[k][1]);
    feedback=ok?'这幅摆法满足全部记录，可以收录。':'试灯草稿：亮着的窗有 '+selectDescription(draft)+'。再对照巡夜记录。';
    render();
  }
  function hint(){
    const p=game.progress();
    if(p.done)return report();
    const i=p.answers[focus]===null?focus:p.answers.indexOf(null);
    const f=game.facts;
    const bit=1<<i;
    const one=f.solutions.find(m=>m&bit),zero=f.solutions.find(m=>!(m&bit));
    const explain=f.answers[i]===-1?
      `<p>${letter(i)} 可以亮也可以暗。比较这两幅均符合全部记录的街景。</p>${grid(one)}${grid(zero)}`:
      `<p>只看记录 ${f.certs[i].map(k=>k+1).join('、')}，已经足以排除 ${letter(i)} ${f.answers[i]?'暗':'亮'}着的所有情况。可先试着假设它${f.answers[i]?'暗':'亮'}着，再检查这些记录。</p>`;
    game.hint();render();
    modal('巡夜提示',`<p>${game.level.tip}</p><p>下一步可以试着证明 ${letter(i)}。看提示会影响本次的独立推理星。</p><div id="more"></div>`,'<button id="showMore">给我具体例子</button><button id="return" class="gold">继续试试</button>');
    $('showMore').onclick=()=>{$('more').innerHTML=explain;$('showMore').remove();};
    $('return').onclick=close;
  }
  function picker(){
    modal('巡夜地图','<p>按难度排列，可自由选关。每夜显示本机最佳成绩。</p><div class="map">'+
      levels.map((lv,i)=>`<button data-level="${i}" aria-current="${levelIndex===i}"><span>${pad(i+1)}. ${lv.name}</span><span>${stars(rating(i))}</span></button>`).join('')+'</div>');
  }
  function help(){
    modal('第一次巡夜',`<p>不必猜哪盏灯真的亮着。你的任务是判断，根据记录，哪些窗一定亮、一定暗，哪些窗两种情况都成立。</p>
      <h3>试灯只是草稿</h3><p>点窗或按字母键切换灯光。右侧的 1 / 2 表示草稿亮了 1 扇，记录要求亮 2 扇。勾选记录只用于证明，不改变街景册的规则。</p>
      <h3>能确定的窗</h3><p>在判断区选一个字母，勾选足够的记录，再提交“必亮”或“必暗”。如果选中的记录还允许相反结论，你会看到一幅反例，它未必满足没勾选的记录。</p>
      <h3>不能确定的窗</h3><p>试出两幅都满足全部记录的摆法，分别收录。只要某扇窗在两幅中一亮一暗，系统就会证明它不定。不同窗可以共用同一幅街景。</p>
      <h3>第一夜示范</h3><p>先收录只亮 A、只亮 B 的两幅摆法，A 和 B 就都不定。比较 AB 与 ABC，总数都为 1，因此多出来的 C 必暗。勾选两条记录，选 C 并提交必暗。</p>
      <p>完成得一星，无误判且未求助再得一星。使用最短证据和最少幅街景可得第三星。可以反复尝试，不扣进度。</p>`,
      '<button class="gold" id="return">开始巡夜</button>');
    $('return').onclick=close;
  }
  $('street').onclick=e=>{
    const w=e.target.closest('[data-win]');if(w)toggle(+w.dataset.win);
  };
  $('street').onkeydown=e=>{
    if(['Enter',' '].includes(e.key)&&e.target.hasAttribute('data-win')){
      e.preventDefault();if(!e.repeat)toggle(+e.target.dataset.win);
    }
  };
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.altKey||e.metaKey||e.isComposing||e.repeat||$('modal').open)return;
    if(/^[a-h]$/i.test(e.key)){
      const i=e.key.toUpperCase().charCodeAt(0)-65;
      if(i<game.level.n){e.preventDefault();toggle(i);}
    }
  });
  document.addEventListener('click',e=>{
    const b=e.target.closest('button');
    if(!b)return;
    const d=b.dataset;
    if(d.lamp!==undefined){toggle(+d.lamp);}
    else if(d.clue!==undefined){
      const i=+d.clue;
      if(chosen.has(i))chosen.delete(i);else chosen.add(i);
      counter=null;feedback='已选记录 '+([...chosen].sort().map(k=>k+1).join('、')||'无')+'。选择要证明的窗，再提交判断。';render();
    }else if(d.target!==undefined){
      focus=+d.target;counter=null;
      feedback='正在判断 '+letter(focus)+' 窗。勾选支持你结论的巡夜记录。';render();
    }else if(d.value!==undefined){
      act(game.prove(focus,+d.value,[...chosen]));
    }else if(d.photo!==undefined){
      draft=game.scenes[+d.photo];feedback='已将第 '+(+d.photo+1)+' 幅放回试灯草稿。';counter=null;render();
    }else if(d.remove!==undefined){
      game.remove(+d.remove);counter=null;feedback='已移除。没有足够街景支持的结论也会撤回。';render();
      shownStars=game.progress().stars;
    }else if(d.level!==undefined){close();start(+d.level);}
    else if(b.hasAttribute('data-example')&&counter!==null){
      draft=counter;counter=null;feedback='反例只需符合勾选的记录。找出能排除它的其他记录。';render();
    }else if(b.id==='summary')report();
  });
  $('save').onclick=()=>act(game.store(draft));
  $('dark').onclick=()=>{draft=0;counter=null;feedback='草稿已熄灯，街景册不变。';render();};
  $('hint').onclick=()=>{
    const p=game.progress();
    if(p.done||p.hints)return hint();
    modal('查看提示？','<p>看过提示后，本局仍能获得通关星和精简星，但不能获得独立推理星。历史最佳不变。</p>',
      '<button id="cancel">再想想</button><button id="agree" class="gold">看提示</button>');
    $('cancel').onclick=close;
    $('agree').onclick=hint;
  };
  $('levels').onclick=picker;
  $('help').onclick=help;
  $('close').onclick=close;
  $('all').onclick=()=>{
    chosen=new Set(chosen.size===game.level.clues.length?[]:game.level.clues.map((_,i)=>i));
    counter=null;feedback=chosen.size?'已选全部记录。最短证明有时只需要其中几张。':'已取消选择。';render();
  };
  $('reset').onclick=()=>{
    modal('重新巡查本关？','<p>将清空这一夜的推理和误判记录，保留最佳成绩与其他关卡。</p>','<button id="cancel">取消</button><button id="again" class="gold">重来</button>');
    $('cancel').onclick=close;$('again').onclick=()=>{close();start(levelIndex,true);};
  };
  start(profile.active);
})();
