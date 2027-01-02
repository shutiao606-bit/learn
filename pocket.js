// Explicit per-dataset allowlist. Never export credentials, network queues or sessionStorage.
window.PocketBackup=(()=>{
  const daily='flight.daily.v1',archive='flight.archive.v1',practice='flight.sessions.v1';
  const format='flight-pocket',stamp='flight.backupRequested';
  const atlas='flight.atlas.v1',experience='flight.experience.v1',oral='oral_log_v1';
  // No prefix scans. Only current first-week question IDs and their own timestamps.
  const bank=new Map((window.BANK||[]).filter(q=>/^w1(?:[a-ez]|b[ab2])?_q\d+$/.test(q.key)).map(q=>[q.key,q]));
  const answers=new Map(),times=new Set();
  for(const q of bank.values()){
    answers.set(q.key,q);
    answers.set('rv_'+q.key,q);
    times.add('rv_done_'+q.key);
    times.add('sb_last_'+q.title);
  }
  const week=[...answers.keys(),...times,oral];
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
    if(g.quizVisits!=null&&(!Array.isArray(g.quizVisits)||g.quizVisits.length!==4||!g.quizVisits.every(n=>int(n,Number.MAX_SAFE_INTEGER))))return false;
    if(g.finished!=null&&(!map(g.finished)||!Object.entries(g.finished).every(([i,d])=>/^[0-3]$/.test(i)&&validDate(d))))return false;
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
    if(g.patch&&(g.patch.retry!=null&&typeof g.patch.retry!=='boolean'||!int(g.patch.step,2)||g.patch.quiz!=null&&!int(g.patch.quiz,2)))return false;
    if(g.recall&&(g.recall.repair!=null&&typeof g.recall.repair!=='boolean'||!int(g.recall.id,6)||!int(g.recall.index,2)))return false;
    if(g.challenge&&(g.challenge.version!=null&&![1,2].includes(g.challenge.version)||!picks(g.challenge.picks)||!validDate(g.challenge.date)||!int(g.challenge.cursor,g.challenge.finished?4:3)))return false;
    for(let i=0;i<4;i++){
      if(g.checks['try'+i]&&!map(g.checks['try'+i]))return false;
      if(g.checks['q'+i]!=null&&!int(g.checks['q'+i],3))return false;
      for(const n of [1,3])if(g.checks['case'+(5*i+n)]!=null&&!int(g.checks['case'+(5*i+n)],2))return false;
    }
    return true;
  }
  function valid(k,x){
    if(!safe(x))return false;
    if(k===experience)return window.ExperienceStore&&ExperienceStore.valid(x);
    if(answers.has(k))return typeof x==='string';
    if(times.has(k))return typeof x==='string'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString()===x;
    if(k===oral)return Array.isArray(x)&&x.length<=50&&x.every(r=>{
      const q=bank.get(r?.key);
      const m=typeof r?.t==='string'&&/^([1-9]|1[0-2])\/([1-9]|[12]\d|3[01])$/.exec(r.t);
      return q&&m&&validDate('2000-'+m[1].padStart(2,'0')+'-'+m[2].padStart(2,'0'))&&
        r.num===q.num&&r.card===q.card&&['顺','卡','不会'].includes(r.r)&&Object.keys(r).length===5;
    });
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
  const plain=k=>k.startsWith('done_')||answers.has(k)||times.has(k);
  const parse=(k,raw)=>plain(k)?raw:JSON.parse(raw);
  const encode=(k,obj)=>plain(k)?obj:JSON.stringify(obj);
  const count=x=>Object.keys(x||{}).length;
  const answered=(bag,prefix)=>[...bank.keys()].filter(id=>bag[prefix+id]?.trim()).length;
  function summarize(data){
    const bag=data.local;
    return ['生活 '+data.entries.length+' 条','地图笔记与练习 '+count(bag[atlas])+' 条','每日学习 '+count(bag[daily])+' 天',
      '成长档案 '+(bag[archive]?.length||0)+' 条','热身 '+(bag[practice]?.length||0)+' 次',
      '经验库 '+count(bag[experience])+' 条','原答 '+answered(bag,'')+' 份','重答 '+answered(bag,'rv_')+' 份',
      '口述自评 '+(bag[oral]?.length||0)+' 条',bag[JobFit.key]&&'招聘对照',bag[Career.key]&&'岗位草稿',bag.exam_w1&&'周考摘要'
    ].filter(Boolean).join(' · ');
  }
  async function pack({withWeek=true,withExperience=true}={}){
    if(withWeek&&(!bank.size||bank.size!==window.BANK.length))throw Error('bank');
    const local={},entries=(await list()).filter(e=>!e.deleted).map(decode);
    const include=[...keys,...(withWeek?week:[]),...(withExperience?[experience]:[])];
    for(const k of include){
      const raw=localStorage.getItem(k);
      if(raw===null||answers.has(k)&&!raw.trim())continue;
      let obj;
      try{obj=parse(k,raw);}catch{throw Error(k);}
      if(!valid(k,obj))throw Error(k);
      local[k]=obj;
    }
    return {format,version:2,exported:new Date().toISOString(),entries,local};
  }
  function unpack(data){
    if(data?.format!==format||![1,2].includes(data.version)||!map(data.local)||!Array.isArray(data.entries))throw Error();
    const entries=data.entries.map(decode);
    if(new Set(entries.map(r=>r.id)).size!==entries.length)throw Error();
    const allow=new Set(data.version===1?keys:[...keys,...week,experience]);
    for(const [k,x] of Object.entries(data.local))if(!allow.has(k)||!valid(k,x))throw Error(k);
    return {...data,entries};
  }
  function emptyDay(s){
    const g=s.guide;
    return !s.exam&&!s.continued&&['intro','guided'].includes(s.phase)&&!s.short&&!s.answers.length&&
      !count(s.notes)&&!s.revisit&&s.revisit!==0&&!s.frame&&(!g||!g.life&&!g.at&&!g.recall?.answered&&
      ![g.notes,g.picks,g.checks,g.reviews,g.finished,g.rig,g.labs].some(count));
  }
  const equal=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
  // Same-day ratings may repeat legitimately. Preserve their multiplicity on a second import.
  function combineOral(old,x){
    const key=r=>[r.key,r.r,r.t].join('|'), seen=new Map();
    for(const r of old)seen.set(key(r),(seen.get(key(r))||0)+1);
    const extras=x.filter(r=>{
      const left=seen.get(key(r))||0;
      if(left)seen.set(key(r),left-1);
      return !left;
    });
    return [...extras,...old];
  }
  function describe(k,id,obj){
    if(k===daily){
      const g=obj.guide;
      return [obj.exam?'周考':g?.life?'生活决策':DayLessons[obj.topic].tag,
        g?'第 '+(Math.floor(g.at/5)+1)+' 组 · 第 '+(g.at%5+1)+' 步':obj.phase,
        ...Object.values(obj.notes||{}),...Object.values(g?.notes||{}),
        ...Object.values(g?.rig||{}).map(r=>FlightBench.summary(r))].filter(Boolean).join('\n');
    }
    if(k===atlas)return obj.date+' · '+(obj.pick>=0?'已答':'未答')+(obj.mark?' · 已收藏':'')+'\n'+(obj.note||'未写手记');
    if(k===oral)return obj.map(r=>r.t+' · '+r.card+' · '+r.r).join('\n');
    if(answers.has(k))return obj;
    if(k===experience)return ExperienceStore.plain(obj);
    return JSON.stringify(obj,null,2);
  }
  async function preview(data){
    const local=new Map(),existing=new Map((await list()).map(e=>[e.id,e]));
    const fresh=data.entries.filter(e=>!existing.has(e.id));
    const conflicts=[],filled=[],different=[];
    let skipped=data.entries.length-fresh.length;
    // Plan writes in memory only. Changing a choice never mutates storage.
    function propose(k,raw,obj){
      const next=encode(k,obj);
      if(raw!==next)local.set(k,{raw,next});
    }
    function conflict(k,id,title,a,b,choose){
      conflicts.push({title,here:describe(k,id,a),there:describe(k,id,b),choice:'local',copy:k===experience,choose});
    }
    for(const e of data.entries){
      const a=existing.get(e.id);
      if(a&&!a.deleted&&a.modified!==e.modified)different.push(e.date+' · '+e.title);
    }
    for(const [k,x] of Object.entries(data.local)){
      const raw=localStorage.getItem(k);
      if(raw===null){propose(k,raw,x);continue;}
      const old=parse(k,raw);
      if(!valid(k,old))throw Error(k);
      if(equal(old,x)){skipped++;continue;}
      if([daily,atlas,experience].includes(k)){
        const merged={...old};
        for(const [id,b] of Object.entries(x)){
          if(!Object.hasOwn(old,id)){merged[id]=b;continue;}
          const a=old[id];
          if(equal(a,b)){skipped++;continue;}
          const title=k===daily?'每日学习 · '+id:k===atlas?'地图 · '+(AtlasStore.byId.get(id)?.title||id):
            '经验 · '+b.date+' · '+(b.title||'未命名');
          if(k===daily){
            if(emptyDay(b)){skipped++;continue;}
            if(emptyDay(a)){merged[id]=b;filled.push(title);continue;}
          }
          if(k===atlas){
            const combine=other=>({...a,mark:a.mark||b.mark,note:other||a.note||b.note,date:a.date>b.date?a.date:b.date,
              ...(a.pick<0&&b.pick>=0?{pick:b.pick,first:b.first,...(b.guided!=null?{guided:b.guided}:{})}:{})});
            merged[id]=combine();
            if(!a.note||!b.note||a.note===b.note){
              if(equal(a,merged[id]))skipped++;else filled.push(title);
              continue;
            }
            // Keep local work unchanged if the learner chooses this version.
            merged[id]=a;
          }
          conflict(k,id,title,a,b,choice=>{
            if(choice==='copy'&&k===experience){
              const newId=crypto.randomUUID();
              merged[newId]=Object.hasOwn(b,'id')?{...b,id:newId}:b;
            }else merged[id]=k===atlas?{...a,note:b.note,mark:a.mark||b.mark,date:b.date}:b;
            propose(k,raw,merged);
          });
        }
        propose(k,raw,merged);
      }else if(k===archive||k===practice){
        const ids=new Set(old.map(e=>JSON.stringify(e)));
        const extras=x.filter(e=>!ids.has(JSON.stringify(e)));
        skipped+=x.length-extras.length;
        if(extras.length)propose(k,raw,old.concat(extras).sort((a,b)=>(k===practice?1:-1)*a.date.localeCompare(b.date)));
      }else if(k===oral){
        const merged=combineOral(old,x);
        if(merged.length>50)conflict(k,'','口述自评 · 合并超过 50 条，请选一份保留',old,x,()=>propose(k,raw,x));
        else propose(k,raw,merged);
      }else if(answers.has(k)){
        if(!x.trim()){skipped++;continue;}
        if(!old.trim()){propose(k,raw,x);continue;}
        const q=answers.get(k),stamp='rv_done_'+q.key;
        const localTime=localStorage.getItem(stamp);
        conflict(k,'',(k.startsWith('rv_')?'重答':'原答')+' · '+q.card+' · '+q.key.split('_q')[1],old,x,()=>{
          propose(k,raw,x);
          if(k.startsWith('rv_')&&data.local[stamp])propose(stamp,localTime,data.local[stamp]);
        });
      }else{
        if(!times.has(k)&&!k.startsWith('done_'))different.push(k);
        skipped++;
      }
    }
    // A re-answer time is meaningful only for the version it was saved with.
    for(const k of bank.keys()){
      const key='rv_'+k,stamp='rv_done_'+k;
      if(data.local[stamp]&&data.local[key]&&local.has(key))propose(stamp,localStorage.getItem(stamp),data.local[stamp]);
      else if(data.local[key]&&localStorage.getItem(key)!==data.local[key])local.delete(stamp);
    }
    return {local,fresh,skipped,conflicts,filled,different};
  }
  async function apply(plan){
    for(const c of plan.conflicts)if(c.choice!=='local')c.choose(c.choice);
    const written=[];
    try{
      // localStorage is synchronous. No asynchronous gap before starting the add-only IDB transaction.
      for(const [k,{raw,next}] of plan.local){
        if(localStorage.getItem(k)!==raw||!valid(k,parse(k,next)))throw Error();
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
    el(box,'p','文件未加密，包含私人文字和生活收支。请单独保管，仅导入自己的备份。排除回收站、本地书籍、发送队列、密码和未交周考。');
    function toggle(id,name){
      const label=el(box,'label','','pocket-toggle'),field=el(label,'input');
      field.id=id;field.type='checkbox';field.checked=true;el(label,'span',name);
      return field;
    }
    const withWeek=toggle('pocket-week','包含首周原答、重答和口述自评');
    const withExperience=toggle('pocket-experience','包含个人经验库和复盘');
    const options=()=>({withWeek:withWeek.checked,withExperience:withExperience.checked});
    const scope=el(box,'p');scope.setAttribute('aria-live','polite');
    let request=0;
    async function showScope(){
      const i=++request;
      try{
        const data=await pack(options());
        if(request===i)scope.textContent='本次将导出　'+summarize(data);
      }catch{if(request===i)scope.textContent='未能核对范围，请保留本机记录。';}
    }
    withWeek.onchange=withExperience.onchange=showScope;
    showScope();
    let last;
    try{last=localStorage.getItem(stamp);}catch{}
    const hint=el(box,'small',validDate(last)?'上次请求下载于 '+last+'。'+(Date.parse(day())-Date.parse(last)>=7*86400000?'建议再备份一次。':'请确认文件已保存。'):'建议每周或换机前导出一次。');
    btn(box,'导出学习与生活备份',async()=>{
      try{
        const data=await pack(options());
        if(!data.entries.length&&!Object.keys(data.local).length){hint.textContent='还没有可导出的记录。';return;}
        const url=URL.createObjectURL(new Blob([JSON.stringify(data)],{type:'application/json'}));
        const a=link(box,'',''+url);a.download='飞行笔记-换机-'+day()+'.json';a.click();a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),60000);
        try{localStorage.setItem(stamp,day());}catch{}
        hint.textContent=summarize(data)+'。已请求下载，请核对文件。';
      }catch(e){hint.textContent='备份未生成，请保留本机数据。'+(e.message==='bank'?'题库未加载，请刷新重试。':[...keys,...week,experience].includes(e.message)?'需检查 '+e.message:'请检查本机存储是否可用。');}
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
        if(data.version===1)el(body,'p','旧版备份没有首周答题正文、口述自评和经验库。旧设备仍可用时，建议重新导出。');
        el(body,'p','新增生活记录 '+plan.fresh.length+' 条，待写入 '+plan.local.size+' 项本机数据。重复项和已有成绩默认保留本机版本。关闭可取消，确认后才会写入。');
        function showList(title,items){
          if(!items.length)return;
          const d=el(body,'details');el(d,'summary',title+' · '+items.length);
          for(const name of items)el(d,'p',name,'long');
        }
        showList('补回空白进度或地图手记',plan.filled);
        showList('已有其他版本，保留本机',plan.different);
        if(plan.conflicts.length){
          el(body,'h3','请选择有差异的记录 · '+plan.conflicts.length+' 项');
          el(body,'p','每日学习按整天恢复，保留完整实验顺序。地图仅替换手记，保留本机作答。');
          for(const c of plan.conflicts){
            const d=el(body,'details');
            el(d,'summary',c.title,'long');
            for(const [label,text] of [['本机',c.here],['备份',c.there]]){
              el(d,'strong',label);el(d,'pre',text,'pocket-preview');
            }
            const field=el(el(d,'label','保存方式'),'select');
            el(field,'option','保留本机').value='local';
            el(field,'option','用备份替换').value='replace';
            if(c.copy)el(field,'option','两份都留，备份另存').value='copy';
            field.onchange=()=>{c.choice=field.value;};
          }
        }
        if(plan.local.size||plan.fresh.length||plan.conflicts.length)btn(body,'确认合并',async e=>{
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
