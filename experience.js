(()=>{
'use strict';
const X=ExperienceStore,main=document.getElementById('xp'),cases=DecisionCases;
const mk=(p,t,v,cls)=>{const e=document.createElement(t);if(v!=null)e.textContent=v;if(cls)e.className=cls;p.append(e);return e;};
const link=(p,t,u,c='trail')=>{const a=mk(p,'a',t,c);a.href=u;return a;};
const btn=(p,t,fn,c='secondary')=>{const e=mk(p,'button',t,c);e.type='button';e.onclick=fn;return e;};
const card=(title,tag)=>{const e=mk(main,'section','','card');if(tag)mk(e,'small',tag,'flag');if(title)mk(e,'h2',title);return e;};
function dropdown(p,title,pairs,initial){
  const f=mk(p,'select');f.setAttribute('aria-label',title);
  pairs.forEach(t=>f.add(new Option(t,t)));f.value=initial;return f;
}
const read=k=>{try{return JSON.parse(localStorage.getItem(k));}catch{return null;}};
const uid=()=>'e_'+Date.now().toString(36)+'_'+Math.random().toString(36).slice(2,10);
const due=r=>!r.archived&&r.due&&r.due<=X.day();
const back=()=>link(main,'‹ 个人经验库','#library');
const download=(s)=>{
  const a=document.createElement('a'),file=new Blob(['\ufeff',s],{type:'text/plain;charset=utf-8'});
  a.href=URL.createObjectURL(file);a.download='个人经验-'+X.day()+'.txt';
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),30000);
};
let term='',cat='所有领域',year='所有年份',view='全部',leaving=null,previousHash='';
function library(rows){
  const all=Object.entries(rows).sort((a,b)=>b[1].updated.localeCompare(a[1].updated));
  const active=all.filter(([,r])=>!r.archived),waiting=active.filter(([,r])=>due(r));
  const hero=mk(main,'section','','masthead');
  mk(hero,'h1','个人经验库');
  mk(hero,'p',active.length?active.length+' 条经验　·　'+waiting.length+' 条到期回访':'留下当时的判断，等结果出来再看一次。');
  link(hero,'＋ 记一条经验','#new');
  link(main,'从实际问题开始 · 7 个决策练习 →','#cases','trail');
  const search=mk(main,'input');search.type='search';search.placeholder='搜问题、证据、标签或回访内容';search.setAttribute('aria-label','搜索经验');search.value=term;
  const filter=mk(main,'div','','filters');
  const cats=dropdown(filter,'领域',['所有领域',...X.categories],cat);
  const years=dropdown(filter,'年份',['所有年份',...new Set(all.map(([,r])=>r.date.slice(0,4)).sort().reverse())],year);
  if(!years.value)years.selectedIndex=0;
  const tabs=mk(main,'div','','tabs'),matches=mk(main,'section');
  const more=mk(main,'details','','card');
  mk(more,'summary','备份与隐私');
  mk(more,'p','记录只存当前浏览器。清除数据或卸载前，先在「我的」下载含经验库的换机备份。文件为明文，请自己保管。');
  link(more,'打开换机备份 →','life.html#mine');
  if(all.length)btn(more,'另存全部为可读文本（含归档）',()=>download(all.map(([,r])=>X.plain(r)).join('\n\n──────────\n\n')));
  function show(){
    matches.replaceChildren();tabs.replaceChildren();
    term=search.value;cat=cats.value;year=years.value;
    for(const t of ['全部','待回访','已归档']){
      const b=btn(tabs,t+(t==='待回访'?' '+waiting.length:''),()=>{view=t;history.replaceState(null,'',t==='待回访'?'#due':'#library');show();},'');
      b.setAttribute('aria-pressed',String(view===t));
    }
    const list=all.filter(([,r])=>(view==='已归档'?r.archived:view==='待回访'?due(r):!r.archived)
      &&(cats.selectedIndex===0||r.category===cat)&&(years.selectedIndex===0||r.date.startsWith(year))
      &&X.plain(r).toLowerCase().includes(term.trim().toLowerCase()));
    if(view==='待回访')list.sort((a,b)=>a[1].due.localeCompare(b[1].due));
    if(!list.length){
      const e=mk(matches,'div','','empty-state');
      if(!all.length&&view==='全部'){
        mk(e,'h2','第一次可以只记一句');
        mk(e,'p','比如“上次找不到文件，我先核对了程序实际读取的位置。” 下次遇到相似问题，就能搜到自己用过的办法。');
        link(e,'试试比较两个工作机会 →','#path-0');
      }else{
        mk(e,'p',view==='待回访'?'当前筛选下没有到期回访。':'当前筛选下没有记录。');
        btn(e,'清除筛选',()=>{search.value='';years.selectedIndex=cats.selectedIndex=0;view='全部';history.replaceState(null,'','#library');show();});
      }
    }
    let n=0;
    function next(){
      for(const [id,r] of list.slice(n,n+20)){
        const a=link(matches,'','#entry-'+id,'card tile');
        mk(a,'small',r.date+'　/　'+r.category,'flag');
        mk(a,'h2',r.title||r.context.slice(0,50)||'未命名经验');
        const summary=r.reviews.at(-1)?.note||r.choice||r.evidence||r.recheck;
        if(summary)mk(a,'p',summary.slice(0,90)+(summary.length>90?'…':''));
        mk(a,'small',[r.tags,r.reviews.length?'已回访 '+r.reviews.length+' 次':'',r.due?(due(r)?'到期 · ':'下次 · ')+r.due:''].filter(Boolean).join('　'));
      }
      n+=20;if(n<list.length){const b=btn(matches,'再看下一批',()=>{b.remove();next();});}
    }
    next();
  }
  search.oninput=cats.onchange=years.onchange=show;show();
}
function deck(){
  back();mk(main,'h1','人生决策练习');mk(main,'p','用虚构数据检验自己的判断。选一个感兴趣的问题就好。','help');
  const group=mk(main,'div','','deck');
  cases.forEach((c,i)=>{
    const a=link(group,'','#path-'+i,'card tile');mk(a,'small',String(i+1).padStart(2,'0')+'　/　'+c.lens,'flag');
    mk(a,'h2',c.label);mk(a,'p',c.ask);
  });
}
function scenario(i){
  const c=cases[i];link(main,'‹ 所有决策练习','#cases');
  mk(main,'h1',c.label);const box=card('',c.lens+'　·　模拟案例');
  mk(box,'p',c.scene,'memo');mk(box,'h2',c.ask);
  const options=mk(box,'div'),work=mk(box,'section','','casebed');
  const [name,min,max,initial,unit,step]=c.lever;
  const buttons=c.options.map((t,index)=>btn(options,t,()=>{
    buttons.forEach((b,j)=>{b.disabled=true;b.classList.toggle('pick',j===index);});
    const result=mk(work,'div','','quote');result.setAttribute('role','status');
    result.textContent=(index===c.right?'判断有依据。':'再看条件。'+c.options[c.right]+'。')+c.why;
    mk(work,'h2','只改一个条件');mk(work,'p',c.test);
    const label=mk(work,'label'),cap=mk(label,'span'),slider=mk(label,'input');
    slider.type='range';slider.min=min;slider.max=max;slider.step=step||1;slider.value=initial;slider.setAttribute('aria-label',name);
    const out=mk(work,'p','','quote');out.setAttribute('aria-live','polite');
    const update=()=>{cap.textContent=name+'　'+slider.value+' '+unit;out.textContent=c.effect(Number(slider.value));};
    const verdict=mk(work,'p','','flag');verdict.setAttribute('role','status');
    const checks=[x=>x===3,x=>x===8,x=>x===1600,x=>70+0.26*x>90,x=>x===5,x=>x>0&&40+3.6*x<=90,x=>x===30];
    const hints=['满足上限后，再试着多到岗一天。','和去年的 8 条对照，差值需要为 0。','付款后应恰好剩 0 元。','混合正确率需要超过 90%。','先确认耗时的起点和终点都有记录。','同时检查平均值和超时次数。','看甲乙相差的分钟数是否为 0。'];
    const judge=btn(work,'核对这次调整',()=>{
      verdict.textContent=checks[i](Number(slider.value))?'这组条件符合目标。现在试着说出，改了哪一项才让结论变化。':hints[i];
      judge.textContent='再核对一次';
    });
    slider.oninput=()=>{update();verdict.textContent='';};update();
    btn(work,'带着这次观察写经验',()=>{
      const evidence='模拟情境\n'+c.scene+'\n\n我的首选　'+t+'\n'+cap.textContent+'\n'+out.textContent;
      const src='path-'+i;
      history.pushState(null,'','#new');
      editor({...X.fresh(),source:src,category:c.category,title:'模拟 · '+c.label,evidence,context:c.test},'',c.prompt);
    },'primary');
    btn(work,'重新判断',()=>render(),'link');
    result.scrollIntoView({block:'nearest'});
  }));
  const actions=card('想用在自己的生活里？');
  link(actions,'直接记下自己的决定 →','#decision-'+i);
  if(c.tool)link(actions,c.tool[0]+' →',c.tool[1],'secondary');
  if(AtlasPaths.paths[i])link(actions,'回看相关知识路线 →','atlas.html#path-'+i,'secondary');
}
function sourceInfo(source){
  const item=source.match(/^study-(\d{4}-\d\d-\d\d)-([0-6])$/);
  if(item){
    const [,date,idx]=item,r=read('flight.daily.v1')?.[date],g=r?.guide;
    if(!g)return null;
    const name=g.life?StudyRoute.life[idx]:DayLessons[StudyRoute.sequence(r)[idx]]?.tag;
    if(!name)return null;
    const notes=g.notes||{};
    const trial=!g.life&&notes['try'+idx]?StudyLab.transfer(StudyRoute.sequence(r)[idx],g.seed||r.continued||date,Array.isArray(g.quizVisits)):null;
    const text=[g.rig?.[idx]&&FlightBench.summary(g.rig[idx]),trial&&[trial[1],trial[2],'我的尝试　'+notes['try'+idx]].join('\n'),notes['talk'+idx]&&'我的复述　'+notes['talk'+idx],
      idx==='0'&&notes.correction&&'我对 AI 的修正　'+notes.correction,
      ...Object.entries(notes).filter(([k])=>[1,3].some(step=>k.slice(0,-1)==='case'+(5*Number(idx)+step))).map(([,v])=>v)].filter(Boolean).join('\n\n');
    return {title:name,date,evidence:text.length>6000?text.slice(0,5930)+'\n（只带入部分内容，完整记录见当天复习。）':text,category:g.life?'家庭生活':'学习排错',context:'',url:'studio.html#growth'};
  }
  if(source.startsWith('atlas-')){
    const id=source.slice(6),c=AtlasStore.byId.get(id);if(!c)return null;
    return {title:c.title,context:c.task||'',evidence:AtlasStore.read()?.[id]?.note||'',category:FLIGHT_AI.includes(c)?'AI 工具':FLIGHT_ENGINEERING.includes(c)?'工程科研':'信息判断',url:'atlas.html#'+id};
  }
  if(source==='career'){
    const x=read(Career.key);if(!Career.valid(x)||x.sample)return null;
    const a=Career.analyze(x);
    return {title:'比较岗位 · '+x.roles.map((r,i)=>r.name||['甲','乙'][i]).join(' / '),category:'工作选择',choice:x.conclusion,
      context:'优先考虑　'+x.priority+'\n最低固定月薪　'+(x.floor||'未设')+'\n单程上限　'+(x.cap||'未设'),
      evidence:[...a.summary,...a.rows.map((v,i)=>[v.label,x.roles[i].city,x.roles[i].work,x.roles[i].growth,x.roles[i].stable,...v.fails,...v.asks].filter(Boolean).join('\n'))].join('\n\n').slice(0,6000),url:'life.html#career'};
  }
  const index=source.match(/^(?:decision|path)-([0-6])$/)?.[1],c=cases[index];
  if(c)return {title:c.label,category:c.category,url:'experience.html#path-'+index,prompt:c.prompt};
  return null;
}
function editor(r,id='',prompt=''){
  main.replaceChildren();window.scrollTo(0,0);
  let last=id?JSON.stringify(r):undefined;
  let dirty=false;
  const origin=sourceInfo(r.source);
  back();
  const h=mk(main,'h1',id?(r.title||'回看经验'):'留一条经验');
  mk(main,'p','只存本机，别写密码或证件号。页面会自动保存，重要记录请另做备份。','help');
  const status=mk(main,'p',id?'已保存在本机':'开始输入后自动保存，或点下方保存。','status');status.setAttribute('role','status');
  const fork=btn(main,'另存为一条新经验',()=>{id='';last=undefined;save();});fork.hidden=true;
  const isNew=!id;
  function save(){
    dirty=true;
    id||=uid();
    r.updated=new Date().toISOString();
    const err=X.save(id,r,last);
    status.textContent=err||'已保存在本机 · '+new Date().toLocaleTimeString('zh-CN',{hour:'2-digit',minute:'2-digit'});
    status.classList.toggle('error',!!err);fork.hidden=!err.includes('别处');
    if(err)return false;
    dirty=false;last=JSON.stringify(r);
    history.replaceState(null,'','#entry-'+id);previousHash=location.hash;
    return true;
  }
  leaving=()=>dirty;
  if(origin?.url)link(main,'回看来源 →',origin.url);
  if(!isNew){
    const initial=card('',r.date+'　/　'+r.category+(r.archived?'　/　已归档':''));
    for(const [key,label] of Object.entries({context:'当时的问题',evidence:'观察与证据',choice:'我的判断',recheck:'改变判断的条件',tags:'标签'})){
      if(r[key]){mk(initial,'small',label);mk(initial,'p',r[key],'memo');}
    }
    if(!r.reviews.length&&!r.due)mk(initial,'p','可以在下面补上结果，或指定下次回看的日期。');
  }
  function field(p,k,text,placeholder='',type='textarea'){
    const label=mk(p,'label',text),e=mk(label,type==='textarea'?'textarea':'input');e.id='xp-'+k;
    if(type!=='textarea')e.type=type;
    if(X.limits[k])e.maxLength=X.limits[k];
    if(type==='date'){e.min='0001-01-01';e.max='9999-12-31';}
    e.value=r[k];e.placeholder=placeholder;
    if(type==='textarea')e.rows=k==='evidence'&&r.evidence.length>150?6:3;
    e.oninput=()=>{r[k]=e.value;save();};return e;
  }
  const edit=mk(main,isNew?'section':'details','','card');
  if(!isNew)mk(edit,'summary','编辑原记录');
  field(edit,'title','题目','下次会用什么关键词找它？','text');
  const l=mk(edit,'label','领域');
  const sel=dropdown(l,'领域',X.categories,r.category);
  sel.onchange=()=>{r.category=sel.value;save();};
  field(edit,'context','当时遇到了什么？','可以只填一句话。');
  field(edit,'evidence','我观察到了什么？',prompt||origin?.prompt||'记录实际输出、对方原话或可以核对的事实。');
  field(edit,'choice','我的判断与做法','我试了什么？为什么这样选？');
  field(edit,'recheck','什么情况会让我改主意？','下次需要查证的一点。');
  field(edit,'tags','标签','用空格分隔，如 通勤 面试','text');
  field(edit,'date','记录日期','','date');
  if(!isNew){
    const review=card('后来发生了什么？',r.reviews.length?'已回访 '+r.reviews.length+' 次':'回访');
    for(const t of r.reviews){
      const row=mk(review,'article','','timeline');mk(row,'small',t.date);mk(row,'p',t.note,'memo');
    }
    const note=field(review,'draft','这次回访','实际结果和预测差在哪里？下次还会这样做吗？');
    const finish=btn(review,'追加回访并结束本次提醒',()=>{
      if(!r.draft.trim()){note.focus();return;}
      const old=r.draft,when=r.due;
      r.reviews.push({date:X.day(),note:old.trim()});r.draft='';r.due='';
      if(!save()){r.reviews.pop();r.draft=old;r.due=when;return;}
      render();main.querySelector('.timeline:last-of-type')?.scrollIntoView({block:'center'});
    },'primary');
    finish.disabled=!r.draft.trim();note.addEventListener('input',()=>finish.disabled=!r.draft.trim());
  }
  const next=card('',due(r)?'已到回访日期':'可选 · 回访');
  const dt=field(next,'due','下次想什么时候核对？','','date');
  const picks=mk(next,'div','','tabs');
  for(const [t,k] of [['明天',1],['一周后',7],['30 天后',30],['清除',0]]){
    btn(picks,t,()=>{dt.value=k?X.day(k):'';dt.oninput();},'');
  }
  mk(next,'small','到期后在本机首页显示提醒，不会发消息。归档后暂停提醒。');
  btn(main,isNew?'保存并查看经验':'保存并返回经验库',()=>{
    if(![r.title,r.context,r.evidence,r.choice,r.recheck,r.draft,...r.reviews.map(x=>x.note)].some(x=>x.trim())){
      status.textContent='先写一句当时的问题，或给这条经验起个名字。';
      edit.open=true;document.getElementById('xp-title').focus();return;
    }
    if(!save())return;
    if(isNew)render();else {term='';cat='所有领域';year='所有年份';location.hash='library';}
  },'primary');
  if(!isNew){
    const row=mk(main,'div','','line');
    btn(row,'导出这一条文本',()=>download(X.plain(r)),'link');
    btn(row,r.archived?'恢复到全部':'归档，保留记录',()=>{
      r.archived=!r.archived;
      if(!save()){r.archived=!r.archived;return;}
      term='';cat='所有领域';year='所有年份';location.hash='library';
    },'link');
  }
}
function render(){
  if(leaving?.()&&location.hash!==previousHash){
    const dest=location.hash;history.replaceState(null,'',previousHash);
    if(!confirm('还有无法保存的文字，离开会丢失。仍要离开吗？'))return;
    history.replaceState(null,'',dest);
  }
  leaving=null;previousHash=location.hash;main.replaceChildren();window.scrollTo(0,0);
  const rows=X.read(),hash=location.hash.slice(1);
  if(!rows){mk(main,'h1','暂时无法读取经验库');mk(main,'p','现有数据未被覆盖。请检查浏览器存储权限并保留原始记录。');return;}
  if(hash==='cases')return deck();
  if(/^path-[0-6]$/.test(hash))return scenario(+hash.slice(5));
  if(hash==='new')return editor(X.fresh());
  if(hash.startsWith('entry-')){
    const id=hash.slice(6);if(Object.hasOwn(rows,id))return editor(rows[id],id);
    back();mk(main,'p','此设备上没有该条记录。请核对导入的备份。');return;
  }
  const src=sourceInfo(hash);
  if(src){
    const {url,prompt,...data}=src;
    return editor({...X.fresh(),...data,source:hash},'',prompt);
  }
  view=hash==='due'?'待回访':'全部';library(rows);
}
window.addEventListener('hashchange',render);
window.addEventListener('beforeunload',e=>{if(leaving?.()){e.preventDefault();e.returnValue='';}});
window.addEventListener('pageshow',e=>{if(e.persisted&&!leaving)render();});
render();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
