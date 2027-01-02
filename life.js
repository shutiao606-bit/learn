// Personal data stays in a separate IndexedDB database. No learning submission scripts here.
'use strict';
const $=id=>document.getElementById(id),main=$('main'),modal=$('modal'),body=$('body');
const kinds={diary:'日记',wish:'想做清单',occasion:'重要日子',task:'待办',habit:'习惯',goal:'长期目标',project:'项目档案',moment:'里程碑',note:'知识笔记',book:'读书笔记',decision:'决定与复盘',expense:'支出',income:'收入'};
const plans=['task','goal','project'], money=['expense','income'];
const areas=['日常','学习','工作','家人','健康','旅行','兴趣','餐饮','交通','居住','购物','休闲','朋友','其他'];
const symbols={
  occasion:'M3 6h18v15H3zM7 3v6M17 3v6M3 11h18M8 15h3v3H8z',
  wish:'M12 21 4 13C-2 6 7 0 12 7c5-7 14-1 8 6z',
  task:'M6 4H4v16h16V4h-2M9 4h6v3H9zM8 13l3 3 5-6',
  habit:'M12 3a9 9 0 1 1-6 2M8 12l3 3 5-6',
  goal:'M5 21V3m0 1c5-4 8 4 15 0v10c-7 4-10-4-15 0',
  project:'M3 7V5h7l2 2h9v12H3zM3 10h18',
  diary:'M14 5H4v15h16V10M10 14l1-4 8-8 3 3-8 8z',
  moment:'m12 2 3 7 7 .5-5 5 1 7-6-3.5-6 3.5 1-7-5-5L9 9z',
  note:'M5 3h14v13l-5 5H5zM14 21v-5h5M9 8h6M9 12h4',
  book:'M12 6Q7 3 2 5v14q5-2 10 1 5-3 10-1V5q-5-2-10 1v14',
  decision:'M12 21v-8L4 5m0 6V5h6m2 8 8-8m-6 0h6v6',
  expense:'M12 3v18m-7-7 7 7 7-7',income:'M12 21V3m-7 7 7-7 7 7',
  money:'M20 8H4a2 2 0 0 1 0-4h13v4M2 6v12a2 2 0 0 0 2 2h16V8m1 4h-6v4h6z'
};
let db,rows=[],route='',promptInstall,toastTimer,filters={term:'',type:'',year:''},month='',year='',lastDay='';
const pad=n=>String(n).padStart(2,'0');
function day(offset=0){
  const d=new Date();d.setDate(d.getDate()+offset);
  return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
}
const amount=n=>'¥'+(n/100).toFixed(2);
const done=(r)=>!!r.completed;
const isPlan=r=>plans.includes(r.type);
const isMoney=r=>money.includes(r.type);
const active=()=>rows.filter(r=>!r.deleted);
function el(parent,tag,content='',cls=''){
  const x=document.createElement(tag);x.className=cls;x.textContent=content;parent.append(x);return x;
}
function btn(p,text,fn,cls=''){
  const b=el(p,'button',text,cls);b.type='button';b.onclick=fn;return b;
}
function link(p,text,url,cls=''){
  const a=el(p,'a',text,cls);a.href=url;return a;
}
function icon(x,name){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',symbols[name]);svg.append(path);x.prepend(svg);
}
function tell(text){
  const n=$('notice');clearTimeout(toastTimer);n.textContent=text;n.hidden=false;
  toastTimer=setTimeout(()=>n.hidden=true,3600);
}
function sheet(title){
  body.replaceChildren();$('heading').textContent=title;
  if(!modal.open)modal.showModal();
  modal.scrollTop=0;
}
function heading(title,action,fn,parent=main){
  const bar=el(parent,'div','','row');el(bar,'h2',title);
  if(action)btn(bar,action,fn);
  return bar;
}
function card(title,text){
  const x=el(main,'section','','card');el(x,'h2',title);if(text)el(x,'p',text);return x;
}
function select(p,list,value,label){
  const s=el(p,'select');s.setAttribute('aria-label',label);
  for(const [k,v] of list)s.add(new Option(v,k));
  s.value=value;return s;
}
function openDB(){
  return new Promise((resolve,reject)=>{
    const q=indexedDB.open('flight-personal',1);
    q.onupgradeneeded=()=>q.result.createObjectStore('entries',{keyPath:'id'});
    q.onsuccess=()=>{db=q.result;db.onversionchange=()=>db.close();resolve();};
    q.onerror=()=>reject(q.error);
  });
}
function list(){
  return new Promise((resolve,reject)=>{
    const q=db.transaction('entries').objectStore('entries').getAll();
    q.onsuccess=()=>resolve(q.result.sort((a,b)=>b.date.localeCompare(a.date)||b.modified-a.modified));
    q.onerror=()=>reject(q.error);
  });
}
async function reload(){rows=await list();render();}
async function commit(changes,insert=false,remove=false){
  try{
    await new Promise((resolve,reject)=>{
      const tx=db.transaction('entries','readwrite'),s=tx.objectStore('entries');
      tx.oncomplete=resolve;tx.onabort=()=>reject(tx.error);
      for(const row of changes){
        if(insert){s.add(row);continue;}
        const q=s.get(row.id);
        q.onsuccess=()=>{
          if((q.result?.modified??0)!==row.modified){tx.abort();return;}
          if(remove&&q.result?.deleted)s.delete(row.id);
          else s.put({...row,modified:Math.max(Date.now(),row.modified+1)});
        };
      }
    });
    modal.close();await reload();return true;
  }catch{
    const why='保存失败，请检查存储空间或其他窗口的修改。请先保留输入。';
    if(modal.open)el(body,'p',why,'bad');else tell(why);
    return false;
  }
}
function choose(){
  sheet('记下什么？');
  const grid=el(body,'div','','quick');
  for(const [k,v] of Object.entries(kinds)){
    const b=btn(grid,v,()=>editor(k));b.dataset.type=k;icon(b,k);
  }
}
function editor(type,r){
  const existing=!!r,plan=plans.includes(type),cash=money.includes(type);
  sheet((existing?'编辑':'新建')+kinds[type]);
  if(r?.article&&typeof Explore!=='undefined'&&Explore.find(r.article))link(body,'回看通识原文 →','#read-'+r.article,'link');
  const form=el(body,'form');
  form.oninput=()=>form.dataset.changed='true';
  function input(key,label,kind,value,required=true){
    const l=el(form,'label',label);l.htmlFor='f-'+key;
    const x=el(form,kind==='textarea'?'textarea':'input');
    if(kind!=='textarea')x.type=kind;
    x.value=value;x.id=l.htmlFor;x.required=required;return x;
  }
  const title=input('title',cash?'用途或来源':type==='book'?'书名':type==='diary'?'今天最想记住的一句话':'名称','text',r?.title||'');
  title.maxLength=140;
  title.placeholder=({occasion:'例如，家人的生日、下一次旅行',wish:'想看的电影、想去的小店、想试的运动',habit:'例如，睡前读十分钟书',goal:'例如，带家人去一次海边',decision:'例如，毕业后想在哪里生活',expense:'例如，午餐',note:'一个值得反复看的想法'})[type]||'写一个容易找到的标题';
  const cost=cash?input('cost','金额（元）','text',r?(r.cents/100).toFixed(2):''):null;
  if(cost){cost.inputMode='decimal';cost.placeholder='0.00';cost.pattern='[0-9]{1,9}([.][0-9]{1,2})?';}
  const spec=options[type];
  let choice;
  if(spec){
    el(form,'label',spec[0]).htmlFor='choice';
    const initial=type==='wish'&&wishFilter?wishFilter:spec[1][0];
    choice=select(form,spec[1].map(v=>[v,v]),r?.choice||initial,spec[0]);choice.id='choice';
  }
  const date=input('date',type==='occasion'?'公历日期':type==='wish'?'加入清单的日期':plan?'计划日期（可修改）':type==='habit'?'开始日期':'记录日期','date',r?.date||day());
  date.min='0001-01-01';date.max=type==='habit'||type==='wish'?(r?.completed||day()):'9999-12-31';
  if(type==='occasion')el(form,'small','每年重复的 2 月 29 日，平年按 2 月 28 日显示。仅在应用内展示。');
  const l=el(form,'label','归类');l.htmlFor='area';
  const area=select(form,areas.map(a=>[a,a]),r?.area||(type==='wish'?'兴趣':'日常'),'归类');area.id='area';
  const detail=input('body',plan?'下一步和进展（可选）':'正文（可选）','textarea',r?.detail||'',false);
  detail.maxLength=60000;
  detail.placeholder=({wish:'为什么心动？体验之后也可以回来写一句感受。',occasion:'想给谁打个电话？要提前准备什么？',goal:'为什么想做？最近能迈出哪一步？',project:'目标、当前进度和下一个里程碑',book:'作者、页码、触动你的观点和自己的理解',decision:'当时有哪些选择？为什么这样选？以后回来看看结果。',diary:'发生了什么？有哪件小事值得记住？',note:'用自己的话写下理解、来源和应用场景'})[type]||'写一点细节，方便以后回看';
  const save=el(form,'button','保存','primary');save.type='submit';
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!title.value.trim()){title.focus();return;}
    if(cost&&Number(cost.value)<=0){cost.focus();cost.setCustomValidity('请输入大于零的金额');cost.reportValidity();cost.oninput=()=>cost.setCustomValidity('');return;}
    const base=r?{...r}:{id:crypto.randomUUID(),type,marks:[],completed:'',modified:0,deleted:false};
    if(type==='habit'&&base.marks.some(d=>d<date.value)){date.setCustomValidity('开始日期不能晚于已有的打卡日期');date.reportValidity();date.oninput=()=>date.setCustomValidity('');return;}
    if(choice)base.choice=choice.value;
    save.disabled=true;
    if(await commit([{...base,title:title.value.trim(),detail:detail.value,area:area.value,date:date.value,cents:cost?Math.round(Number(cost.value)*100):0}]))tell('已保存在这台设备上');
    save.disabled=false;
  };
  if(existing)btn(body,'移到回收站',async()=>{if(await commit([{...r,deleted:true}]))tell('已移到回收站，可在“我的”恢复');},'bad');
  if(!existing)title.focus();
}
function toggle(r,d){
  const marked=r.marks.includes(d);
  commit([{...r,marks:marked?r.marks.filter(x=>x!==d):[...r.marks,d].sort()}]);
}
function row(p,r){
  const x=el(p,'div','','item');
  if(isPlan(r)||r.type==='wish'){
    const b=btn(x,'',()=>commit([{...r,completed:done(r)?'':day()}]),'check');
    b.setAttribute('aria-label',(done(r)?'重新打开':'完成')+r.title);
    b.setAttribute('aria-pressed',String(done(r)));el(b,'span',done(r)?'✓':'');
    if(done(r)&&isPlan(r))x.classList.add('finished');
  }
  const b=btn(x,'',()=>editor(r.type,r),'open');
  el(b,'strong',r.title);
  const overdue=isPlan(r)&&!done(r)&&r.date<day();
  const date=done(r)?r.completed+' 完成':r.date===day()?'今天':r.date;
  el(b,'small',[wishLabel(r),r.type!=='wish'&&noteChoice(r),r.area,date+(overdue?' 待处理':'')].filter(Boolean).join(' · '),overdue?'bad':'');
  if(r.type==='wish'&&done(r)&&r.detail)el(b,'small',r.detail.slice(0,85));
  if(isMoney(r))el(x,'b',(r.type==='income'?'+':'−')+amount(r.cents),r.type==='income'?'link':'');
  if(r.type==='habit')btn(x,r.marks.includes(day())?'已打卡 ✓':'打卡',()=>toggle(r,day()),'link');
}
function display(p,items,limit=20){
  let start=0;
  function more(){
    items.slice(start,start+limit).forEach(x=>row(p,x));start+=limit;
    if(start<items.length){const b=btn(p,'再看一些 · 还有 '+(items.length-start)+' 条',()=>{b.remove();more();},'secondary');}
  }
  more();
}
function habits(p,items){
  for(const r of items){
    const box=el(p,'div','','card');
    heading(r.title,'编辑',()=>editor('habit',r),box);
    const target=options.habit[1].indexOf(r.choice);
    const monday=day(-((new Date(day()+'T12:00:00').getDay()+6)%7));
    const tally=r.marks.filter(d=>d>=monday&&d<=day()).length;
    el(box,'small',(target>0?'本周 '+tally+' / '+target+' 天'+(tally>=target?' ✓':'')+' · ':'')+'累计 '+r.marks.length+' 天 · 点日期可切换');
    const days=el(box,'div','','days');
    for(let n=-6;n<=0;n++){
      const d=day(n),hit=r.marks.includes(d);
      const b=btn(days,n===0?'今天':'日一二三四五六'[new Date(d+'T12:00:00').getDay()],()=>toggle(r,d));
      b.disabled=d<r.date;b.setAttribute('aria-label',r.title+' '+d);b.setAttribute('aria-pressed',String(hit));
      el(b,'b',hit?'✓':Number(d.slice(-2)));
    }
  }
}
const asc=(a,b)=>a.date.localeCompare(b.date);
// Optional detail per entry. Older backups have no detail choice.
const options={
  diary:['此刻心情（可选）',['不标记','开心','放松','平静','疲惫','难过','烦躁','说不清']],
  habit:['每周想做几天？',['随心记录',...Array.from({length:7},(_,i)=>'每周 '+(i+1)+' 天')]],
  occasion:['重复方式',['只这一次','每年公历']],
  wish:['想体验什么？',['电影和剧','旅行','美食','游戏','音乐','书籍','户外','其他']]
};
let wishFilter='',memoryMonth='',reportArea='';
const noteChoice=r=>options[r.type]&&r.choice&&r.choice!==options[r.type][1][0]?r.choice:'';
const wishLabel=r=>r.type==='wish'?(done(r)?'体验过':'想体验')+' · '+r.choice:kinds[r.type];
function nextDate(r,now=day()){
  if(r.choice!=='每年公历'||r.date>=now)return r.date;
  function at(y){
    const d=y+r.date.slice(4);
    return validDate(d)?d:y+'-02-28';
  }
  const y=now.slice(0,4),d=at(y);
  return d>=now?d:at(String(+y+1));
}
function occasionRows(){
  const now=day();
  return active().filter(r=>r.type==='occasion').map(r=>{
    const date=nextDate(r,now);
    return {r,date,left:Math.round((Date.parse(date)-Date.parse(now))/86400000)};
  }).sort((a,b)=>a.left-b.left);
}
function showOccasion(x,p=main){
  const {r,date,left}=x;
  const line=btn(p,'',()=>editor('occasion',r),'occasion card');
  const group=el(line,'span');el(group,'strong',r.title);el(group,'small',date+' · '+r.choice);
  el(line,'b',left===0?'就是今天':left>0?'还有 '+left+' 天':'已过 '+(-left)+' 天');
}
function occasions(){
  heading('重要日子','＋ 添加',()=>editor('occasion'));
  el(main,'p','生日、纪念日或旅行出发日。打开应用可看到未来 30 天的日子，不会发送系统通知。');
  const all=occasionRows();
  if(!all.length)btn(main,'记下一个值得期待的日子',()=>editor('occasion'),'secondary');
  all.filter(x=>x.left>=0).forEach(x=>showOccasion(x));
  const past=all.filter(x=>x.left<0).reverse();
  if(past.length){heading('走过的日子');past.forEach(x=>showOccasion(x));}
}
function wishes(){
  heading('想做清单','＋ 添加',()=>editor('wish'));
  el(main,'p','不设截止日期。看过、去过、尝过，就把它留在回忆里。');
  const choices=options.wish[1].map(v=>[v,v]);
  const f=select(main,[['','所有兴趣'],...choices],wishFilter,'筛选兴趣');f.className='spaced';
  f.onchange=()=>{wishFilter=f.value;render();};
  const all=active().filter(r=>r.type==='wish'&&(!wishFilter||wishFilter===r.choice));
  const pending=all.filter(r=>!done(r)),past=all.filter(done).sort((a,b)=>b.completed.localeCompare(a.completed));
  if(pending.length>1){
    const result=el(main,'div');
    let last=-1;
    btn(result,'今天试什么？帮我挑一个',()=>{
      const pick=(last+1+Math.floor(Math.random()*(pending.length-(last>=0?1:0))))%pending.length;
      last=pick;choice.textContent=pending[pick].title+' · '+pending[pick].choice;
    },'secondary');
    const choice=el(result,'p','','picked');choice.setAttribute('role','status');
  }
  heading('留给空闲时光 · '+pending.length);
  if(!pending.length)btn(main,'记下想看的电影，或周末想去的地方',()=>editor('wish'),'empty');
  display(main,pending);
  if(past.length){heading('体验过 · '+past.length);display(main,past);}
}
function monthField(value,update){
  const picker=el(main,'input');picker.type='month';picker.value=value||day().slice(0,7);picker.setAttribute('aria-label','月份');
  picker.onchange=()=>{update(picker.value||day().slice(0,7));render();};
  return picker.value;
}
function memories(){
  heading('生活月历','年度回顾',()=>location.hash='year');
  const m=monthField(memoryMonth,v=>memoryMonth=v);
  const all=active();
  const stories=all.filter(r=>['diary','moment','decision'].includes(r.type)&&r.date.startsWith(m));
  const lived=all.filter(r=>r.type==='wish'&&r.completed.startsWith(m));
  const entries=[...stories,...lived].sort((a,b)=>(b.completed||b.date).localeCompare(a.completed||a.date));
  const dates=new Set(entries.map(r=>r.completed||r.date));
  const days=new Set(all.flatMap(r=>r.marks.filter(d=>d.startsWith(m))));
  metrics([['写下回忆',dates.size+' 天'],['体验心愿',lived.length+' 个'],['习惯打卡',days.size+' 天']]);
  const grid=el(main,'div','','calendar card');
  for(const ch of '一二三四五六日')el(grid,'small',ch);
  const first=new Date(m+'-01T12:00:00');
  const end=new Date(first);end.setMonth(first.getMonth()+1,0);
  for(let n=0;n<(first.getDay()+6)%7;n++)el(grid,'span');
  const panel=el(main,'div');
  function populate(date){
    panel.replaceChildren();
    grid.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.day===date)));
    const rowsOnDay=date?entries.filter(r=>(r.completed||r.date)===date):entries;
    heading(date||'这个月的片段',date?'看全月':'写日记',()=>date?populate():editor('diary'),panel);
    const checks=all.filter(r=>r.marks.includes(date));
    if(checks.length)el(panel,'p','做过的事 · '+checks.map(r=>r.title).join('、'));
    if(!rowsOnDay.length)el(panel,'p','日记、里程碑、决定和体验过的心愿会出现在这里。');
    for(const r of rowsOnDay){
      const box=el(panel,'article','','card');
      heading(r.title,'编辑',()=>editor(r.type,r),box);
      el(box,'small',[r.completed||r.date,wishLabel(r),r.type==='diary'&&noteChoice(r)].filter(Boolean).join(' · '));
      if(r.detail)el(box,'p',r.detail,'long');
    }
  }
  for(let i=1;i<=end.getDate();i++){
    const d=m+'-'+pad(i),story=dates.has(d),habit=days.has(d);
    const b=btn(grid,i,()=>populate(d),story?'story':habit?'ticked':'');
    b.dataset.day=d;b.setAttribute('aria-label',d+(story?' 有回忆':'')+(habit?' 有打卡':''));
    b.disabled=!story&&!habit;
  }
  el(grid,'p','圆点是回忆，浅色是打卡。点日期看当天。');
  populate();
}
function breakdown(items,expense){
  if(!expense)return;
  const totals=new Map();
  for(const r of items)if(r.type==='expense')totals.set(r.area,(totals.get(r.area)||0)+r.cents);
  if(!totals.has(reportArea))reportArea='';
  const panel=el(main,'section','','card');
  heading('支出花在哪里',reportArea?'查看全部':'',()=>{reportArea='';render();},panel);
  el(panel,'small','按本月已记支出计算，点分类查看明细。');
  for(const [area,total] of [...totals].sort((a,b)=>b[1]-a[1])){
    const bar=btn(panel,'',()=>{reportArea=reportArea===area?'':area;render();},'cat');
    bar.setAttribute('aria-pressed',String(reportArea===area));
    const txt=el(bar,'span','','row');el(txt,'b',area);el(txt,'span',amount(total)+' · '+(total/expense*100).toFixed(1)+'%');
    const progress=el(bar,'progress');progress.max=expense;progress.value=total;progress.setAttribute('aria-label',area+'支出占比');
  }
}
function studyHero(){
  if(!window.StudyRoute||!window.DayLessons){
    link(main,'开始学习 →','index.html#today','study-line');return;
  }
  function read(key){try{return JSON.parse(localStorage.getItem(key));}catch{return null;}}
  const today=new Date(Date.now()+28800000).toISOString().slice(0,10);
  const r=StudyRoute.get(today,read('flight.daily.v1')||{},read('exam_w1'));
  const g=r.guide,done=r.phase==='done'&&g?.post!=='challenge'&&!r.plan&&!r.extraQuiz&&!g?.extra;
  const fresh=r.phase==='intro'&&!r.shortView;
  const hero=el(main,'section','','hero feature study-today');
  const handoff=StudyRoute.handoff(today,read('exam_w1'),read('flight.lab1'));
  if(handoff&&fresh&&!r.exam&&!g?.life){
    el(hero,'small','第 1 周 · 周考后续');
    el(hero,'h1',handoff.title);el(hero,'p',handoff.text);
    link(hero,handoff.cta+' →',handoff.href,'read-now');
    link(hero,'手机复习','index.html#session','study-edit');return;
  }
  el(hero,'small',done?'今日学习 · 已收尾':r.exam?'第 1 周 · 周考前回顾':g?(g.life?'生活决策':'第 1 周 · 旧知识复习')+'　/　'+(g.n*30)+' 分钟计划':'今日学习');
  el(hero,'h1',r.exam?'第 1 周周考':g?StudyRoute.title(r):DayLessons[r.topic].title);
  el(hero,'p',done?'今天到这里就好。可以回看记录，或去读一篇通识。':g?(fresh&&!g.life&&(g.patch||g.stretch)?g.why:fresh?StudyRoute.goal(r):StudyRoute.step(g)):'接着上次的位置学。');
  link(hero,(done?'回看今天':fresh?'开始学习':'继续学习')+'　→','index.html'+(done?'#today':'#session'),'read-now');
  if(g&&!done)link(hero,'调整计划','index.html#settings','study-edit');
}
function todayPage(){
  const data=active(),tasks=data.filter(r=>isPlan(r)&&r.date<=day()&&!done(r)).sort(asc);
  studyHero();
  if(typeof Explore!=='undefined'){
    const shelf=el(main,'details','','today-shelf');
    shelf.open=!!todayPage.browse;
    el(shelf,'summary','知识地图与生活通识 · 自选');
    link(main,'知识地图 · 社会、工程和 AI →','atlas.html','secondary');
    link(main,'人生决策练习 · 换个条件再判断 →','experience.html#cases','secondary');
    link(main,'找工作 · 比较两个岗位 →','#career','secondary');
    Explore.home();
    while(shelf.nextElementSibling)shelf.append(shelf.nextElementSibling);
    shelf.ontoggle=()=>{if(shelf.isConnected)todayPage.browse=shelf.open;};
  }else el(main,'p','通识内容尚未加载，请联网刷新后再打开。');
  link(main,'随身书架　→','reader.html','secondary');
  const due=Object.values(window.ExperienceStore?.read()||{}).filter(x=>!x.archived&&x.due&&x.due<=ExperienceStore.day()).length;
  if(due)link(main,'有 '+due+' 条经验到了回看日期 →','experience.html#due','link');
  const quick=el(main,'div','','quick');
  icon(btn(quick,'写日记',()=>editor('diary')),'diary');
  icon(btn(quick,'记一笔',()=>editor('expense')),'money');
  icon(btn(quick,'存灵感',()=>editor('note')),'note');
  const soon=occasionRows().filter(x=>x.left>=0&&x.left<=30);
  if(soon.length)link(main,'未来 30 天有 '+soon.length+' 个重要日子　→','#dates','link');
  heading('今天要做'+(tasks.length?' · '+tasks.length:''),'＋ 待办',()=>editor('task'));
  if(tasks.length)display(main,tasks,4);
  else btn(main,'今天很轻松，点这里记一件事',()=>editor('task'),'empty');
  heading('每天一点','＋ 习惯',()=>editor('habit'));
  const hs=data.filter(r=>r.type==='habit');
  if(hs.length)habits(main,hs);else btn(main,'给自己选一个小习惯',()=>editor('habit'),'empty');
  const past=data.filter(r=>['diary','moment','decision'].includes(r.type)&&r.date<day()&&r.date.slice(5)===day().slice(5));
  if(past.length){heading('那年今天');display(main,past,3);}
  const recent=data.filter(r=>!isPlan(r)&&!['habit','wish','occasion'].includes(r.type)&&!isMoney(r)).sort((a,b)=>b.modified-a.modified).slice(0,3);
  if(recent.length){heading('最近记录','全部',()=>location.hash='archive');display(main,recent);}
  else {const box=card('留给未来的自己','日记、决定、读书笔记和人生里程碑，都能在「记录」里按年份查找。');btn(box,'记一个重要时刻',()=>editor('moment'),'link');}
}
function planPage(){
  el(main,'h1','我的计划');
  const leisure=el(main,'div','','filter');link(leisure,'想做清单','#wishes','secondary');link(leisure,'重要日子','#dates','secondary');
  const data=active();
  for(const type of ['task','goal','project','habit']){
    const subset=data.filter(r=>r.type===type&&!done(r)).sort(asc);
    heading(kinds[type]+' · '+subset.length,'＋ 添加',()=>editor(type));
    if(!subset.length)btn(main,({task:'记下近期要办的事',goal:'给未来的自己设个目标',project:'记录一个长期项目',habit:'开始一项习惯'})[type],()=>editor(type),'empty');
    else if(type==='habit')habits(main,subset);else display(main,subset,8);
  }
  const finished=data.filter(r=>isPlan(r)&&done(r)).sort((a,b)=>b.completed.localeCompare(a.completed));
  if(finished.length){heading('已完成 · '+finished.length);display(main,finished,6);}
}
function yearOptions(){
  return [...new Set([day().slice(0,4),...active().flatMap(r=>[r.date,r.completed,...r.marks].filter(Boolean).map(d=>d.slice(0,4)))])].sort().reverse().map(k=>[k,k+' 年']);
}
function searchAcross(panel,term,year){
  const groups=[];
  const hits=(tag,date,title,text,url)=>{
    if(year&&!date.startsWith(year))return;
    const all=[title,text].join(' '),start=all.toLowerCase().indexOf(term);
    if(start<0)return;
    groups.push([tag,date,title,all.slice(Math.max(start-26,0),start+term.length+52),url]);
  };
  for(const x of Journey.records()||[])hits('成长',x.date,x.name,[x.detail,x.todo].join(' '),'studio.html#'+['growth','research','project','jobs'][x.area]);
  let data={};
  try{data=JSON.parse(localStorage.getItem('flight.daily.v1')||'{}')||{};}catch{}
  for(const [d,r] of Object.entries(data).reverse()){
    const g=r?.guide;
    if(!g||!DayLessons[r.topic])continue;
    const tags=StudyRoute.sequence(r).slice(0,g.n).map((id,i)=>g.life?StudyRoute.life[i]:DayLessons[id].tag);
    const wrong=[];
    if(!g.life)tags.forEach((t,i)=>{
      const qs=StudyRoute.tests(r,i);
      g.picks[i]?.forEach((v,j)=>{if(v>0&&qs[j])wrong.push(qs[j][0],qs[j][4]);});
    });
    const experiments=window.FlightBench?Object.values(g.rig||{}).map(FlightBench.summary):[];
    hits('每日练习',d,tags.join(' · '),[...Object.values(g.notes),...experiments,...wrong].join(' '),'studio.html#growth');
  }
  for(const c of Explore.catalog)hits('生活通识','',c.title,[c.term,c.scene,c.idea,c.why,c.edge,c.ask,c.answer,c.choices,c.source,Explore.groups[Explore.category(c)]].flat(3).join(' '),'#read-'+c.id);
  if(window.AtlasStore){
    const records=AtlasStore.read()||{};
    for(const c of AtlasStore.cards){
      const r=records[c.id];
      hits('知识地图 · '+c.group,r?.date||'',c.title,[c.why,c.group,c.example,c.change,c.task,r?.note].join(' '),'atlas.html#'+c.id);
    }
  }
  for(const [id,r] of Object.entries(window.ExperienceStore?.read()||{})){
    hits('个人经验'+(r.archived?' · 已归档':''),r.date,r.title||'未命名经验',ExperienceStore.plain(r),'experience.html#entry-'+id);
  }
  el(panel,'p','其他相关内容 · '+groups.length+' 条');
  for(const [tag,date,title,text,url] of groups){
    const a=link(panel,'',url,'search-hit');
    el(a,'small',tag+'　'+date);el(a,'b',title);el(a,'span',text);
  }
}
function archivePage(){
  const bar=heading('全部记录','生活月历',()=>location.hash='memories');
  bar.firstChild.style.fontSize='24px';
  link(main,'个人经验库 · 记录判断与回访 →','experience.html','secondary');
  const search=el(main,'input');search.type='search';search.placeholder='搜索笔记、错题、课程与通识';search.value=filters.term;search.setAttribute('aria-label','搜索记录');
  const controls=el(main,'div','','filter');
  const type=select(controls,[['','所有类型'],...Object.entries(kinds)],filters.type,'记录类型');
  const years=new Set([...yearOptions().map(x=>x[0]),...Object.values(window.ExperienceStore?.read()||{}).map(r=>r.date.slice(0,4))]);
  const y=select(controls,[['','全部年份'],...Array.from(years).sort().reverse().map(y=>[y,y+' 年'])],filters.year,'年份');
  const panel=el(main,'section');
  function show(){
    panel.replaceChildren();
    filters={term:search.value,type:type.value,year:y.value};
    const items=active().filter(r=>(!type.value||r.type===type.value)&&r.date.startsWith(y.value)&&[r.area,r.title,r.detail,kinds[r.type],r.choice].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()));
    el(panel,'p','共 '+items.length+' 条 · 按记录日期排列');
    display(panel,items);
    if(search.value.trim()&&!type.value)searchAcross(panel,search.value.trim().toLowerCase(),y.value);
    if(!items.length&&!search.value.trim())btn(panel,'＋ 新建记录',()=>type.value?editor(type.value):choose(),'secondary');
  }
  search.oninput=type.onchange=y.onchange=show;show();
}
function metrics(items){
  const panel=el(main,'div','','metrics');
  for(const [t,v] of items){const x=el(panel,'div');el(x,'small',t);el(x,'b',v);}
}
function ledger(){
  heading('生活账本','＋ 记一笔',()=>editor('expense'));
  const period=monthField(month,v=>{month=v;reportArea='';});
  const items=active().filter(r=>isMoney(r)&&r.date.startsWith(period));
  const sum=t=>items.filter(r=>r.type===t).reduce((a,b)=>a+b.cents,0);
  const income=sum('income'),expense=sum('expense');
  metrics([['收入',amount(income)],['支出',amount(expense)],['结余',amount(income-expense)]]);
  const grid=el(main,'div','','filter');
  btn(grid,'＋ 收入',()=>editor('income'),'secondary');btn(grid,'＋ 支出',()=>editor('expense'),'secondary');
  if(!expense)reportArea='';
  breakdown(items,expense);
  const detail=reportArea?items.filter(r=>r.type==='expense'&&r.area===reportArea):items;
  heading((reportArea||'收支')+'明细 · '+detail.length);
  display(main,detail);
  if(!items.length)el(main,'p','这个月还没有收支记录。');
}
function yearPage(){
  heading('年度回顾','全部记录',()=>location.hash='archive');
  const years=yearOptions();
  if(!years.some(([k])=>k===year))year=day().slice(0,4);
  const picker=select(main,years,year,'回顾年份');picker.onchange=()=>{year=picker.value;render();};
  const data=active(),items=data.filter(r=>r.date.startsWith(year));
  const completed=data.filter(r=>isPlan(r)&&r.completed.startsWith(year)).sort((a,b)=>b.completed.localeCompare(a.completed));
  const marks=new Set(data.flatMap(r=>r.marks.filter(d=>d.startsWith(year))));
  metrics([['完成计划',completed.length],['打卡天数',marks.size],['笔记与书摘',items.filter(r=>['note','book'].includes(r.type)).length]]);
  const moments=items.filter(r=>['diary','moment','decision'].includes(r.type));
  heading('这一年的故事','＋ 写回忆',()=>editor('moment'));
  if(moments.length)display(main,moments,12);
  else el(main,'p','日记、重要时刻和当时的决定会出现在这里。');
  const lived=data.filter(r=>r.type==='wish'&&r.completed.startsWith(year));
  if(lived.length){heading('体验过的心愿');display(main,lived,8);}
  if(completed.length){heading('做成的事');display(main,completed,8);}
}
function backup(readable){
  const items=active();
  if(!items.length){tell('还没有可导出的生活记录');return;}
  const text=readable?items.map(r=>['## '+r.date+' · '+kinds[r.type]+' · '+r.title,r.area,r.choice,isMoney(r)?amount(r.cents):'',r.completed?'完成于 '+r.completed:'',r.marks.join('、'),r.detail].filter(Boolean).join('\n\n')).join('\n\n---\n\n'):
    JSON.stringify({format:'flight-personal',version:1,exported:new Date().toISOString(),entries:items},null,2);
  const url=URL.createObjectURL(new Blob([text],{type:readable?'text/plain;charset=utf-8':'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='飞行笔记-生活-'+day()+(readable?'.txt':'.json');
  document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
  tell('已请求下载，请在下载目录确认保存成功');
}
function validDate(x){
  return typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&x>='0001-01-01'&&Number.isFinite(Date.parse(x))&&new Date(x).toISOString().slice(0,10)===x;
}
function decode(r){
  const {id,type,area,date,title,detail,cents,completed,marks,modified,deleted}=r;
  if(!Object.hasOwn(kinds,type)||typeof type!=='string'||!areas.includes(area)||typeof id!=='string'||!/^[\da-f-]{36}$/i.test(id)||
    !validDate(date)||typeof title!=='string'||!title.trim()||title.length>140||typeof detail!=='string'||detail.length>60000||
    !Number.isSafeInteger(cents)||(isMoney(r)?cents<=0||cents>99999999999:cents!==0)||
    (completed!==''&&((!isPlan(r)&&type!=='wish')||!validDate(completed)))||!Array.isArray(marks)||marks.some(d=>type!=='habit'||!validDate(d)||d<date)||
    new Set(marks).size!==marks.length||!Number.isSafeInteger(modified)||modified<1||modified>8640000000000000||deleted!==false)throw Error();
  const entry={id,type,area,date,title,detail,cents,completed,marks,modified,deleted};
  if(options[type]){
    const choices=options[type][1];
    if(r.choice!==undefined&&!choices.includes(r.choice))throw Error();
    entry.choice=r.choice??choices[0];
  }
  if(type==='note'&&typeof r.article==='string'&&/^[a-z]{1,30}$/.test(r.article))entry.article=r.article;
  return entry;
}
async function restore(file){
  if(!file)return;
  try{
    const source=JSON.parse(await file.text());
    if(source.format!=='flight-personal'||source.version!==1||!Array.isArray(source.entries))throw Error();
    const incoming=source.entries.map(decode);
    if(new Set(incoming.map(r=>r.id)).size!==incoming.length)throw Error();
    const existing=new Map((await list()).map(r=>[r.id,r]));
    const fresh=incoming.filter(r=>!existing.has(r.id));
    const changed=incoming.filter(r=>existing.has(r.id)&&existing.get(r.id).modified!==r.modified);
    sheet('导入前核对');
    el(body,'p','将新增 '+fresh.length+' 条。已有 '+(incoming.length-fresh.length)+' 条相同编号的记录，其中 '+changed.length+' 条版本不同。相同编号一律保留本机版本，回收站中的记录可单独恢复。');
    if(fresh.length)btn(body,'确认导入 '+fresh.length+' 条',async e=>{
      e.currentTarget.disabled=true;
      if(await commit(fresh,true))tell('导入完成');
    },'primary');
    btn(body,'关闭',()=>modal.close(),'secondary');
  }catch{sheet('无法导入');el(body,'p','请选择本应用导出的完整 JSON 生活备份。未更改本机记录。');}
}
function mine(){
  el(main,'h1','我的');
  link(main,'知识地图 · 我的疑问与笔记 →','atlas.html#saved','secondary');
  link(main,'随身书架　→','reader.html','secondary');
  const shelf=el(main,'div','','quick');
  for(const [text,url,name] of [['生活账本','#money','money'],['年度回顾','#year','moment'],['学习档案','studio.html#growth','book']])icon(link(shelf,text,url),name);
  link(main,'比较两个工作机会　→','#career','secondary');
  link(main,'通识收藏 · 我的知识笔记','#saved','secondary');
  link(main,'个人经验库 · 查找与回访 →','experience.html','secondary');
  PocketBackup.panel();
  const box=card('仅生活记录 · '+active().length+' 条','只保存在本机当前浏览器，不会自动同步或加密。清除网站数据、换浏览器或换手机都可能看不到原记录。请定期备份，不要存密码、证件或银行卡号。');
  el(box,'p','备份包含生活记录、打卡和收支，不含回收站、课程进度或学习档案。文件为明文，请单独保管。');
  btn(box,'下载 JSON 备份',()=>backup(false),'primary').id='backup';
  btn(box,'从备份导入',()=>$('file').click(),'secondary').id='restore';
  btn(box,'导出可阅读的文本',()=>backup(true),'link');
  const trash=rows.filter(r=>r.deleted);
  const bin=el(main,'details','','card');el(bin,'summary','回收站 · '+trash.length);
  for(const r of trash){
    const line=heading(r.title,'恢复',()=>commit([{...r,deleted:false}]),bin);
    btn(line,'彻底删除',()=>{
      sheet('彻底删除这条记录？');
      el(body,'p','「'+r.title+'」将从这台设备的回收站永久删除，无法撤销。已导出的备份不会改变。');
      btn(body,'取消',()=>modal.close(),'secondary');
      btn(body,'确认永久删除',()=>commit([r],false,true),'bad');
    },'bad');
  }
  if(!trash.length)el(bin,'p','移到这里的记录可以恢复。');
  link(main,'安装到安卓手机与离线使用','#install','secondary');
}
function install(){
  el(main,'h1','把飞行笔记放到桌面');
  el(main,'small','版本 21 · 首次升级请保持联网，确认下方离线状态后再断网。');
  const box=card('安卓手机','用 Chrome 打开此页，点右上角的 ⋮，在菜单中选择“添加到主屏幕”或“安装应用”，再确认安装。若在微信内，请先选择用浏览器打开。');
  if(standalone())el(box,'p','当前正在独立窗口中使用。');
  else if(promptInstall)btn(box,'安装飞行笔记',async()=>{
    const e=promptInstall;promptInstall=null;
    try{await e.prompt();await e.userChoice;}catch{tell('请从浏览器菜单安装');}
    render();
  },'primary');
  const offline=card('离线使用','首次使用请保持联网，等应用资源准备好。提交学习答案、外部链接和在线服务仍可能需要网络。');
  const state=el(offline,'small','正在检查本机离线资源…');
  offlineStatus(state);
  btn(offline,'重新检查',()=>offlineStatus(state),'link');
  card('换手机之前','先在「我的」导出学习与生活备份并确认文件已保存。到新手机导入后核对数量，确认无误前保留旧手机记录。');
  link(main,'返回今天','#today','secondary');
}
async function offlineStatus(node){
  try{
    const names=(await caches.keys()).filter(k=>k.startsWith('learn-'));
    const keys=['experience.html','experience.css','experience.js','experience-store.js','decision-cases.js','evidence-lab.js','evidence-lab.css','atlas-paths.js','atlas.html','atlas.css','atlas.js','atlas-store.js','world.js','ai.js','engineering.js','life-additions.js','explore.js','lake.svg','life.html','life.css','life.js','reader.html','reader.css','reader.js','guides.js','app-192.png','index.html','daily.js','daily-content.js'];
    for(const name of names){
      const cache=await caches.open(name);
      if(navigator.serviceWorker.controller&&(await Promise.all(keys.map(k=>cache.match(k)))).every(Boolean)){
        node.textContent='生活、书架、经验库与每日学习的核心资源已缓存。';return;
      }
    }
    node.textContent='尚未确认离线就绪，请联网稍候再检查。';
  }catch{node.textContent='当前环境无法确认离线状态。';}
}
function standalone(){return matchMedia('(display-mode: standalone)').matches;}
function render(){
  route=location.hash.slice(1)||'today';lastDay=day();
  const pages={fit:JobFit.show,career:Career.show,wishes,dates:occasions,memories,today:todayPage,plan:planPage,archive:archivePage,money:ledger,year:yearPage,mine,install};
  if(typeof Explore!=='undefined'&&(['explore','saved'].includes(route)||/^(field-|read-)/.test(route)))pages[route]=()=>Explore.show(route);
  if(!Object.hasOwn(pages,route))route='today';
  main.replaceChildren();pages[route]();
  $('installLink').hidden=standalone();
  document.querySelectorAll('nav a').forEach(a=>{
    const tab=['money','install','year','career','fit'].includes(route)?'mine':['dates','wishes'].includes(route)?'plan':route==='memories'?'archive':route;
    if(a.hash==='#'+tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  });
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();promptInstall=e;if(route==='install')render();});
window.addEventListener('appinstalled',()=>{promptInstall=null;tell('已安装飞行笔记');});
if('serviceWorker' in navigator){
  navigator.serviceWorker.register('./sw.js').catch(()=>tell('离线资源尚未准备好'));
  navigator.serviceWorker.addEventListener('controllerchange',()=>{if(route==='install')render();});
}
function discard(){
  return !body.querySelector('form[data-changed]')||confirm('还有未保存的内容，确定放弃吗？');
}
modal.oncancel=e=>{if(!discard())e.preventDefault();};
$('close').onclick=()=>{if(discard())modal.close();};
$('file').onchange=e=>{const file=e.target.files[0];e.target.value='';restore(file);};
$('plus').onclick=choose;
function navigate(){
  modal.close();
  const add=location.hash==='#add';
  if(add)history.replaceState(null,'','#today');
  render();window.scrollTo(0,0);
  if(add)choose();
}
async function start(){
  try{await openDB();rows=await list();}
  catch{
    $('plus').disabled=true;
    const readOnly=()=>{
      const key=location.hash.slice(1);
      main.replaceChildren();
      el(main,'p','本机记录暂时不可用。仍可阅读通识，收藏请使用普通浏览窗口。');
      link(main,'专业学习 →','index.html#today','link');
      Explore.show(key==='saved'?'explore':key);
      const save=main.querySelector('.reader .secondary');
      if(save)save.disabled=true;
      window.scrollTo(0,0);
    };
    readOnly();window.addEventListener('hashchange',readOnly);return;
  }
  navigate();
  window.addEventListener('hashchange',navigate);
  window.addEventListener('pageshow',event=>{
    if(event.persisted&&route==='today'&&!modal.open)render();
  });
  window.addEventListener('storage',event=>{
    if((event.key==='flight.daily.v1'||event.key==='exam_w1')&&route==='today'&&!modal.open)render();
  });
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&!modal.open&&!main.contains(document.activeElement)&&!route.startsWith('read-')&&!['fit','career'].includes(route))reload();
  });
  setInterval(()=>{if(!document.hidden&&!modal.open&&lastDay!==day()&&!['fit','career'].includes(route))render();},60000);
}
start();
