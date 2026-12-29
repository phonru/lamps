const {browserTest}=require('../tools/browser.cjs');
const path=require('node:path'),fs=require('node:fs/promises');
const assert=require('node:assert/strict');
const levels=require('../levels.js'),{analyze}=require('../logic.js');
const dir=path.resolve(__dirname,'../.studio/lamps-qa');
browserTest(process.argv[2]||path.resolve(__dirname,'../index.html'),async page=>{
  await fs.mkdir(dir,{recursive:true});
  const q=s=>page.locator(s),click=s=>q(s).click(),key=k=>page.keyboard.press(k);
  const shot=name=>page.screenshot({path:path.join(dir,name+'.png'),fullPage:true});
  await q('.window').first().waitFor();
  await click('[data-win="0"]');
  await shot('first');
  await click('#save');
  await key('a');await key('b');await click('#save');
  assert.equal(await q('.target.solved').count(),2);
  await page.reload();await q('.target.solved').first().waitFor();
  assert.equal(await q('.photo').count(),2);
  assert.match(await q('#feedback').innerText(),/判断 C/);
  await click('#hint');await click('#cancel');
  assert.match(await q('#stats').innerText(),/提示 0/);
  await click('[data-clue="0"]');await click('[data-target="2"]');await click('[data-value="1"]');
  await q('[data-example]').waitFor();await click('[data-example]');
  await click('#reset');await click('#again');
  for(let index=0;index<levels.length;index++){
    const level=levels[index],facts=analyze(level);
    assert.equal(await q('#name').innerText(),level.name);
    let mask=0;
    for(const m of facts.witnesses){
      for(let i=0;i<level.n;i++)if((m^mask)&1<<i)await key(String.fromCharCode(97+i));
      mask=m;
      await click('#save');
    }
    if(index===9||index===15)await shot('night'+index);
    let chosen=[];
    for(let i=0;i<level.n;i++){
      if(facts.answers[i]===-1)continue;
      for(let j=0;j<level.clues.length;j++){
        if(chosen.includes(j)!==facts.certs[i].includes(j))await click('[data-clue="'+j+'"]');
      }
      chosen=facts.certs[i];
      await click('[data-target="'+i+'"]');
      await click('[data-value="'+facts.answers[i]+'"]');
    }
    await q('#next').waitFor();
    assert.equal(await q('.stars').innerText(),'★★★');
    if(index===17)await shot('complete');
    await click('#next');
  }
  assert.equal(await q('#total').innerText(),'★ 54 / 54');
  await click('[data-level="16"]');
  await click('#reset');await click('#again');
  await key('b');await key('c');await key('e');
  await click('[data-win="0"] .touch');
  for(const i of [0,1,2,4])assert.equal(await q('[data-win="'+i+'"]').getAttribute('aria-pressed'),'true');
  await click('[data-win="0"] .touch');
  await click('[data-clue="0"]');
  await shot('eight');
  for(const width of [900,768,390,320]){
    await page.setViewportSize({width,height:850});
    assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),'overflow '+width);
    await shot(width);
  }
  await click('[data-lamp="6"]');
  assert.equal(await q('[data-win="6"]').getAttribute('aria-pressed'),'true');
  await click('#hint'); await click('#agree');await click('#showMore');await click('#return');
  assert.match(await q('#stats').innerText(),/提示 1/);
  console.log('18 levels solved through user controls. 54 stars, reload, counterexample, reset and responsive sizes passed.');
}).catch(e=>{console.error(e);process.exitCode=1;});
