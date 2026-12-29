// Explicit per-dataset allowlist. Never export credentials, network queues or sessionStorage.
window.PocketBackup=(()=>{
  const daily='flight.daily.v1',archive='flight.archive.v1',practice='flight.sessions.v1';
  const format='flight-pocket',stamp='flight.backupRequested';
  const atlas='flight.atlas.v1';
  const keys=[atlas,daily,archive,practice,JobFit.key,'flight.career.v1','exam_w1','flight.lab1','flight.studyStart','flight.resume',
    ...['w1a','w1','w1b','w1b2','w1c','w1d','w1z','w1e'].map(k=>'done_'+k+'.html')];
  const map=x=>x!==null&&typeof x==='object'&&!Array.isArray(x);
  const int=(x,max)=>Number.isInteger(x)&&x>=0&&x<=max;
  const course=s=>typeof s==='string'&&/^w1(?:[a-ez]|b2)?\.html$/.test(s);
  const picks=x=>Array.isArray(x)&&x.length<=4&&x.every(i=>i===null||int(i,2));
  const safe=(x,depth=0)=>depth<12&&(!x||typeof x!=='object'||Object.keys(x).every(k=>
    !['__proto__','constructor','prototype'].includes(k)&&safe(x[k],depth+1)));
  function validDay(s){
    if(!map(s)||!int(s.topic,6)||typeof s.exam!=='boolean'||!picks(s.answers)||!int(s.frame,2)||
      !['intro','learn','case','quiz','done','recall','guided'].includes(s.phase))return false;
    if(s.short&&!int(s.short.topic,6)||s.reviewTopic!=null&&!int(s.reviewTopic,6)||s.plan&&!int(s.plan,3)||s.blocks&&!int(s.blocks,3))return false;
    const g=s.guide;
    if(!g)return s.phase!=='guided';
    if(!map(g)||!int(g.n,4)||!g.n||!int(g.at,g.n*5-1)||typeof g.life!=='boolean'||s.exam||
      ![g.picks,g.labs,g.notes,g.reviews,g.checks].every(map)||!picks(s.order)||s.order.length!==3||
      !Object.values(g.picks).every(picks)||!Object.values(g.notes).every(v=>typeof v==='string'&&v.length<=1500))return false;
    if(g.sequence&&(!Array.isArray(g.sequence)||g.sequence.length!==4||!g.sequence.every(v=>int(v,6))||new Set(g.sequence).size!==4))return false;
    if(g.variants&&(!Array.isArray(g.variants)||!g.variants.every(v=>int(v,1))))return false;
    for(const [i,lab] of Object.entries(g.labs)){
      if(!map(lab)||!/^[0-3]$/.test(i))return false;
      if(!g.life&&(!int(lab.m,1)||!int(lab.i,6)))return false;
    }
    if(g.rig!=null){
      if(!map(g.rig)||g.life||!window.FlightBench)return false;
      for(const [i,x] of Object.entries(g.rig)){
        if(!/^[0-3]$/.test(i)||!FlightBench.valid(x)||x.topic!==StudyRoute.sequence(s)[Number(i)])return false;
      }
    }
    if(g.patch&&(!int(g.patch.step,2)||g.patch.quiz!=null&&!int(g.patch.quiz,2)))return false;
    if(g.recall&&(!int(g.recall.id,6)||!int(g.recall.index,2)))return false;
    if(g.challenge&&(!picks(g.challenge.picks)||!validDate(g.challenge.date)||!int(g.challenge.cursor,g.challenge.finished?4:3)))return false;
    for(let i=0;i<4;i++){
      if(g.checks['try'+i]&&!map(g.checks['try'+i]))return false;
      if(g.checks['q'+i]!=null&&!int(g.checks['q'+i],3))return false;
      for(const n of [1,3])if(g.checks['case'+(5*i+n)]!=null&&!int(g.checks['case'+(5*i+n)],2))return false;
    }
    return true;
  }
  function valid(k,x){
    if(!safe(x))return false;
    if(k===atlas)return window.AtlasStore&&AtlasStore.valid(x);
    if(k===daily)return map(x)&&Object.entries(x).every(([d,r])=>validDate(d)&&validDay(r));
    if(k===archive)return Array.isArray(x)&&x.every(e=>int(e?.area,3)&&validDate(e.date)&&
      [e.name,e.detail,e.todo].every(s=>typeof s==='string')&&e.name.length<=80&&e.detail.length<=1500&&e.todo.length<=150&&
      (e.skill==null||Journey.valid(e.skill))&&(e.run==null||Journey.validRun(e.run)&&e.area===0&&Journey.skills[e.skill]?.[1]));
    if(k===practice)return Array.isArray(x)&&x.every(e=>validDate(e?.date)&&[e.ids,e.missed].every(a=>Array.isArray(a)&&a.every(q=>typeof q==='string'&&q.length<=32)));
    if(k===Career.key)return Career.valid(x);
    if(k===JobFit.key)return JobFit.valid(x);
    if(k==='exam_w1')return x?.w==='w1'&&typeof x.pass==='boolean'&&int(x.total,500)&&x.total>0&&int(x.right,x.total)&&
      int(x.sAll,500)&&int(x.sRight,x.sAll)&&Number.isFinite(Date.parse(x.t))&&x.pass===(x.right>=Math.ceil(x.total*.8)&&x.sAll===x.sRight);
    if(k==='flight.lab1')return Array.isArray(x)&&x.length===3&&x.every(v=>typeof v==='boolean');
    if(k==='flight.studyStart')return ['main','paths'].includes(x)||course(x);
    if(k==='flight.resume')return course(x?.file)&&typeof x.id==='string'&&typeof x.name==='string';
    return k.startsWith('done_')&&typeof x==='string'&&Number.isFinite(Date.parse(x));
  }
  const parse=(k,raw)=>k.startsWith('done_')?raw:JSON.parse(raw);
  const encode=(k,obj)=>k.startsWith('done_')?obj:JSON.stringify(obj);
  function summarize(data){
    const bag=data.local;
    return '生活 '+data.entries.length+' 条 · 地图笔记与练习 '+Object.keys(bag[atlas]||{}).length+' 条 · 每日学习 '+Object.keys(bag[daily]||{}).length+' 天 · 成长档案 '+(bag[archive]?.length||0)+' 条 · 热身 '+(bag[practice]?.length||0)+' 次'+(bag[JobFit.key]?' · 招聘对照':'')+(bag[Career.key]?' · 岗位草稿':'')+(bag.exam_w1?' · 周考摘要':'');
  }
  async function pack(){
    const local={},entries=(await list()).filter(e=>!e.deleted).map(decode);
    for(const k of keys){
      const raw=localStorage.getItem(k);
      if(raw===null)continue;
      const obj=parse(k,raw);
      if(!valid(k,obj))throw Error(k);
      local[k]=obj;
    }
    return {format,version:1,exported:new Date().toISOString(),entries,local};
  }
  function unpack(data){
    if(data?.format!==format||data.version!==1||!map(data.local)||!Array.isArray(data.entries))throw Error();
    const entries=data.entries.map(decode);
    if(new Set(entries.map(r=>r.id)).size!==entries.length)throw Error();
    for(const [k,x] of Object.entries(data.local))if(!keys.includes(k)||!valid(k,x))throw Error();
    return {...data,entries};
  }
  async function preview(data){
    const local=new Map(),existing=new Set((await list()).map(e=>e.id));
    const fresh=data.entries.filter(e=>!existing.has(e.id));
    let skipped=data.entries.length-fresh.length;
    for(const [k,x] of Object.entries(data.local)){
      const raw=localStorage.getItem(k);
      let merged=x;
      if(raw!==null){
        const old=parse(k,raw);
        if(!valid(k,old))throw Error(k);
        if(k===daily||k===atlas){
          merged={...x,...old};skipped+=Object.keys(x).filter(d=>Object.hasOwn(old,d)).length;
          if(Object.keys(merged).length===Object.keys(old).length)continue;
        }else if(k===archive||k===practice){
          const ids=new Set(old.map(e=>JSON.stringify(e)));
          const extras=x.filter(e=>!ids.has(JSON.stringify(e)));
          skipped+=x.length-extras.length;
          if(!extras.length)continue;
          merged=old.concat(extras).sort((a,b)=>(k===practice?1:-1)*a.date.localeCompare(b.date));
        }else{skipped++;continue;}
      }
      local.set(k,{raw,next:encode(k,merged)});
    }
    return {local,fresh,skipped};
  }
  async function apply(plan){
    const written=[];
    try{
      // localStorage is synchronous. No asynchronous gap before starting the add-only IDB transaction.
      for(const [k,{raw,next}] of plan.local){
        if(localStorage.getItem(k)!==raw)throw Error();
        localStorage.setItem(k,next);written.push(k);
      }
      if(plan.fresh.length)await new Promise((resolve,reject)=>{
        const tx=db.transaction('entries','readwrite');
        tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
        const store=tx.objectStore('entries');
        for(const row of plan.fresh)store.add(row);
      });
    }catch(error){
      for(const k of written.reverse()){
        const {raw,next}=plan.local.get(k);
        if(localStorage.getItem(k)===next)raw===null?localStorage.removeItem(k):localStorage.setItem(k,raw);
      }
      throw error;
    }
  }
  function panel(){
    const box=card('换机备份','包含生活记录、知识地图笔记与练习、每日练习和草稿、成长档案、岗位对比、热身、首周课程标记、周考摘要和实操自查。');
    el(box,'p','明文文件，仅保存在你的设备。请妥善保管。回收站、本地书籍、待发送内容和未交周考不包含在内。');
    let last;
    try{last=localStorage.getItem(stamp);}catch{}
    const hint=el(box,'small',validDate(last)?'上次请求下载于 '+last+'。'+(Date.parse(day())-Date.parse(last)>=7*86400000?'建议再备份一次。':'请确认文件已保存。'):'建议每周或换机前导出一次。');
    btn(box,'导出学习与生活备份',async()=>{
      try{
        const data=await pack();
        if(!data.entries.length&&!Object.keys(data.local).length){hint.textContent='还没有可导出的记录。';return;}
        const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
        const a=link(box,'',''+url);a.download='飞行笔记-换机-'+day()+'.json';a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
        try{localStorage.setItem(stamp,day());}catch{}
        hint.textContent=summarize(data)+'。已请求下载，请核对文件。';
      }catch(e){hint.textContent='备份未生成，请保留本机数据。'+(keys.includes(e.message)?'需检查 '+e.message:'请检查本机存储是否可用。');}
    },'primary').id='pocket-export';
    const input=el(box,'input');input.hidden=true;input.type='file';input.id='pocket-file';input.accept='.json,application/json';
    btn(box,'从换机备份导入',()=>input.click(),'secondary').id='pocket-restore';
    input.onchange=async()=>{
      const f=input.files[0];input.value='';if(!f)return;
      try{
        const data=unpack(JSON.parse(await f.text()));
        const plan=await preview(data);
        sheet('导入前核对');
        el(body,'p','文件中有 '+summarize(data));
        el(body,'p','新增生活记录 '+plan.fresh.length+' 条，合并 '+plan.local.size+' 组学习或岗位数据，跳过 '+plan.skipped+' 项。相同编号、同一地图案例、已有日期和成绩保留本机版本。不会发送记录。');
        if(plan.local.size||plan.fresh.length)btn(body,'确认合并',async e=>{
          e.currentTarget.disabled=true;
          try{await apply(plan);modal.close();await reload();tell('已完成合并，请核对记录。');}
          catch{sheet('未能完整合并');el(body,'p','请保留原备份，检查可用空间或其他打开的页面，重新核对后导入。');}
        },'primary').id='pocket-confirm';
        btn(body,'关闭',()=>modal.close(),'secondary');
      }catch{sheet('无法导入');el(body,'p','请使用完整的换机备份。原生活备份仍可在下方导入。未改动本机记录。');}
    };
  }
  return {panel};
})();
