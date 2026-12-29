((root)=>{
  'use strict';
  const L=root.LampLogic||require('./logic.js');
  const letter=i=>String.fromCharCode(65+i);
  const bits=(n,m)=>Array.from({length:n},(_,i)=>m>>i&1);
  const labels=['必暗','必亮'];
  function proof(level,chosen,value,i) {
    const check=L.prove(level,i,value,chosen);
    return check.ok?{ok:true,records:[...new Set(chosen)].sort(),value}:{ok:false,counter:check.counter};
  }
  function start(level,save={}){
    const facts=L.analyze(level);
    const fixed=new Map(),scenes=[];
    let mistakes=0,hints=0;
    const number=n=>Number.isInteger(n)&&n>=0&&n<1e6?n:0;
    try{
      for(const p of save.proofs||[]){
        if(!Array.isArray(p.records)||p.records.length>level.clues.length)continue;
        const verified=proof(level,p.records,p.value,p.index);
        if(verified.ok)fixed.set(p.index,verified);
      }
      for(const mask of new Set(save.scenes||[])){
        if(facts.solutions.includes(mask))scenes.push(mask);
      }
      mistakes=number(save.mistakes);hints=number(save.hints);
    }catch{fixed.clear();scenes.length=0;}
    function progress(){
      const varying=L.coverage(level,scenes);
      const answers=bits(level.n,varying).map((diff,i)=>diff?-1:fixed.get(i)?.value??null);
      const count=answers.filter(x=>x!==null).length;
      const done=count===level.n;
      const minimal=scenes.length===facts.witnesses.length&&
        [...fixed].every(([i,p])=>p.records.length===facts.certs[i].length);
      const clean=!hints&&!mistakes;
      return {answers,count,done,clean,minimal,mistakes,hints,stars:done?1+Number(clean)+Number(minimal):0};
    }
    function prove(i,value,chosen){
      if(!chosen.length)return {ok:false,message:'先在巡夜记录中选择支持你判断的线索。'};
      const response=proof(level,chosen,value,i);
      if(!response.ok){
        mistakes++;
        return {...response,message:'证据还不够。下方这个反例满足你勾选的记录，却让 '+letter(i)+' '+(value?'暗':'亮')+'着。'};
      }
      if(!fixed.has(i)||fixed.get(i).records.length>response.records.length)fixed.set(i,response);
      const optimal=response.records.length===facts.certs[i].length;
      return {ok:true,message:letter(i)+' '+labels[value]+'。'+(optimal?'本次是最短证明。':'本次还可精简。已保留你交过的最短证明。')};
    }
    function store(mask){
      if(scenes.includes(mask))return {ok:false,message:'这幅街景已经存过了。试试其他亮暗组合。'};
      if(!facts.solutions.includes(mask)){
        mistakes++;
        const counts=L.counts(level,mask);
        const at=level.clues.findIndex(([,n],i)=>counts[i]!==n);
        return {ok:false,message:'记录 '+(at+1)+' 要求亮 '+level.clues[at][1]+' 扇，当前亮了 '+counts[at]+' 扇。'};
      }
      const before=progress().answers;
      scenes.push(mask);
      const varied=progress().answers.flatMap((a,i)=>a===-1&&before[i]===null?[letter(i)]:[]);
      return {ok:true,message:varied.length?varied.join('、')+' 都有两种可能，已证明不定。':
        scenes.length===1?'第一幅已收录。可以继续试不同摆法，也可以用记录证明确定窗。':'这幅符合记录，但没有证明新的不定窗。'};
    }
    function serialize(){
      return {proofs:[...fixed].map(([index,p])=>({index,value:p.value,records:p.records.slice()})),
        scenes:scenes.slice(),mistakes,hints};
    }
    return {level,facts,progress,prove,store,serialize,scenes,fixed,
      hint:()=>{hints++;},remove:i=>{if(i>=0&&i<scenes.length)scenes.splice(i,1);}};
  }
  const api={start,letter,bits};
  root.LampGame=api;
  if(typeof module!=='undefined')module.exports=api;
})(globalThis);
