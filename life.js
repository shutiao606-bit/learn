// Personal data stays in a separate IndexedDB database. No learning submission scripts here.
'use strict';
const $=id=>document.getElementById(id),main=$('main'),modal=$('modal'),body=$('body');
const kinds={task:'待办',habit:'习惯',goal:'长期目标',project:'项目档案',diary:'日记',moment:'里程碑',note:'知识笔记',book:'读书笔记',decision:'决定与复盘',expense:'支出',income:'收入'};
const plans=['task','goal','project'], money=['expense','income'];
const areas=['日常','学习','工作','家人','健康','旅行','兴趣','其他'];
const symbols={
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
  title.placeholder=({habit:'例如，睡前读十分钟书',goal:'例如，带家人去一次海边',decision:'例如，毕业后想在哪里生活',expense:'例如，午餐',note:'一个值得反复看的想法'})[type]||'写一个容易找到的标题';
  const cost=cash?input('cost','金额（元）','text',r?(r.cents/100).toFixed(2):''):null;
  if(cost){cost.inputMode='decimal';cost.placeholder='0.00';cost.pattern='[0-9]{1,9}([.][0-9]{1,2})?';}
  const date=input('date',plan?'计划日期（可修改）':type==='habit'?'开始日期':'记录日期','date',r?.date||day());
  date.min='0001-01-01';date.max=type==='habit'?day():'9999-12-31';
  const l=el(form,'label','归类');l.htmlFor='area';
  const area=select(form,areas.map(a=>[a,a]),r?.area||'日常','归类');area.id='area';
  const detail=input('body',plan?'下一步和进展（可选）':'正文（可选）','textarea',r?.detail||'',false);
  detail.maxLength=60000;
  detail.placeholder=({goal:'为什么想做？最近能迈出哪一步？',project:'目标、当前进度和下一个里程碑',book:'作者、页码、触动你的观点和自己的理解',decision:'当时有哪些选择？为什么这样选？以后回来看看结果。',diary:'发生了什么？有哪件小事值得记住？',note:'用自己的话写下理解、来源和应用场景'})[type]||'写一点细节，方便以后回看';
  const save=el(form,'button','保存','primary');save.type='submit';
  form.onsubmit=async e=>{
    e.preventDefault();
    if(!title.value.trim()){title.focus();return;}
    if(cost&&Number(cost.value)<=0){cost.focus();cost.setCustomValidity('请输入大于零的金额');cost.reportValidity();cost.oninput=()=>cost.setCustomValidity('');return;}
    const base=r||{id:crypto.randomUUID(),type,marks:[],completed:'',modified:0,deleted:false};
    if(type==='habit'&&base.marks.some(d=>d<date.value)){date.setCustomValidity('开始日期不能晚于已有的打卡日期');date.reportValidity();date.oninput=()=>date.setCustomValidity('');return;}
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
  if(isPlan(r)){
    const b=btn(x,'',()=>commit([{...r,completed:done(r)?'':day()}]),'check');
    b.setAttribute('aria-label',(done(r)?'重新打开':'完成')+r.title);
    b.setAttribute('aria-pressed',String(done(r)));el(b,'span',done(r)?'✓':'');
    if(done(r))x.classList.add('finished');
  }
  const b=btn(x,'',()=>editor(r.type,r),'open');
  el(b,'strong',r.title);
  const overdue=isPlan(r)&&!done(r)&&r.date<day();
  const date=done(r)?r.completed+' 完成':r.date===day()?'今天':r.date;
  el(b,'small',kinds[r.type]+' · '+r.area+' · '+date+(overdue?' 待处理':''),overdue?'bad':'');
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
    el(box,'small','累计 '+r.marks.length+' 天 · 点日期打卡或撤销');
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
function todayPage(){
  const data=active(),tasks=data.filter(r=>isPlan(r)&&r.date<=day()&&!done(r)).sort(asc);
  const hero=el(main,'section','','hero');
  const now=new Date();
  el(hero,'p',(now.getMonth()+1)+' 月 '+now.getDate()+' 日　星期'+'日一二三四五六'[now.getDay()]);
  const hour=now.getHours();
  el(hero,'h1',hour<6?'夜深了':hour<12?'早上好':hour<18?'下午好':'晚上好');
  link(hero,'开始学习　→','index.html#today');
  const quick=el(main,'div','','quick');
  icon(btn(quick,'写日记',()=>editor('diary')),'diary');
  icon(btn(quick,'记一笔',()=>editor('expense')),'money');
  icon(btn(quick,'存灵感',()=>editor('note')),'note');
  link(main,'随身书架　→','reader.html','secondary');
  heading('今天要做'+(tasks.length?' · '+tasks.length:''),'＋ 待办',()=>editor('task'));
  if(tasks.length)display(main,tasks,4);
  else btn(main,'今天很轻松，点这里记一件事',()=>editor('task'),'empty');
  heading('每天一点','＋ 习惯',()=>editor('habit'));
  const hs=data.filter(r=>r.type==='habit');
  if(hs.length)habits(main,hs);else btn(main,'给自己选一个小习惯',()=>editor('habit'),'empty');
  const past=data.filter(r=>['diary','moment','decision'].includes(r.type)&&r.date<day()&&r.date.slice(5)===day().slice(5));
  if(past.length){heading('那年今天');display(main,past,3);}
  const recent=data.filter(r=>!isPlan(r)&&r.type!=='habit'&&!isMoney(r)).sort((a,b)=>b.modified-a.modified).slice(0,3);
  if(recent.length){heading('最近记录','全部',()=>location.hash='archive');display(main,recent);}
  else {const box=card('留给未来的自己','日记、决定、读书笔记和人生里程碑，都能在「记录」里按年份查找。');btn(box,'记一个重要时刻',()=>editor('moment'),'link');}
}
function planPage(){
  el(main,'h1','我的计划');
  const data=active();
  for(const type of ['task','goal','project','habit']){
    const subset=data.filter(r=>r.type===type&&!done(r)).sort(asc);
    heading(kinds[type]+' · '+subset.length,'＋ 添加',()=>editor(type));
    if(!subset.length)btn(main,({task:'记下近期要办的事',goal:'给未来的自己设个目标',project:'记录一个长期项目',habit:'开始一项习惯'})[type],()=>editor(type),'empty');
    else if(type==='habit')habits(main,subset);else display(main,subset,8);
  }
  const finished=data.filter(done).sort((a,b)=>b.completed.localeCompare(a.completed));
  if(finished.length){heading('已完成 · '+finished.length);display(main,finished,6);}
}
function yearOptions(){
  return [...new Set([day().slice(0,4),...active().flatMap(r=>[r.date,r.completed,...r.marks].filter(Boolean).map(d=>d.slice(0,4)))])].sort().reverse().map(k=>[k,k+' 年']);
}
function archivePage(){
  const bar=heading('全部记录','年度回顾',()=>location.hash='year');
  bar.firstChild.style.fontSize='24px';
  const search=el(main,'input');search.type='search';search.placeholder='搜索标题、正文、分类';search.value=filters.term;search.setAttribute('aria-label','搜索记录');
  const controls=el(main,'div','','filter');
  const type=select(controls,[['','所有类型'],...Object.entries(kinds)],filters.type,'记录类型');
  const y=select(controls,[['','全部年份'],...yearOptions()],filters.year,'年份');
  const panel=el(main,'section');
  function show(){
    panel.replaceChildren();
    filters={term:search.value,type:type.value,year:y.value};
    const items=active().filter(r=>(!type.value||r.type===type.value)&&r.date.startsWith(y.value)&&[r.area,r.title,r.detail,kinds[r.type]].join(' ').toLowerCase().includes(search.value.trim().toLowerCase()));
    el(panel,'p','共 '+items.length+' 条 · 按记录日期排列');
    display(panel,items);
    if(!items.length)btn(panel,'＋ 新建记录',()=>type.value?editor(type.value):choose(),'secondary');
  }
  search.oninput=type.onchange=y.onchange=show;show();
}
function metrics(items){
  const panel=el(main,'div','','metrics');
  for(const [t,v] of items){const x=el(panel,'div');el(x,'small',t);el(x,'b',v);}
}
function ledger(){
  heading('生活账本','＋ 记一笔',()=>editor('expense'));
  const picker=el(main,'input');picker.type='month';picker.value=month||day().slice(0,7);picker.setAttribute('aria-label','月份');
  picker.onchange=()=>{month=picker.value;render();};
  const items=active().filter(r=>isMoney(r)&&r.date.startsWith(picker.value));
  const sum=t=>items.filter(r=>r.type===t).reduce((a,b)=>a+b.cents,0);
  const income=sum('income'),expense=sum('expense');
  metrics([['收入',amount(income)],['支出',amount(expense)],['结余',amount(income-expense)]]);
  const grid=el(main,'div','','filter');
  btn(grid,'＋ 收入',()=>editor('income'),'secondary');btn(grid,'＋ 支出',()=>editor('expense'),'secondary');
  display(main,items);
  if(!items.length)el(main,'p','这个月还没有收支记录。');
}
function yearPage(){
  heading('年度回顾','全部记录',()=>location.hash='archive');
  const years=yearOptions();
  if(!years.some(([k])=>k===year))year=day().slice(0,4);
  const picker=select(main,years,year,'回顾年份');picker.onchange=()=>{year=picker.value;render();};
  const data=active(),items=data.filter(r=>r.date.startsWith(year));
  const completed=data.filter(r=>r.completed.startsWith(year)).sort((a,b)=>b.completed.localeCompare(a.completed));
  const marks=new Set(data.flatMap(r=>r.marks.filter(d=>d.startsWith(year))));
  metrics([['完成计划',completed.length],['打卡天数',marks.size],['笔记与书摘',items.filter(r=>['note','book'].includes(r.type)).length]]);
  const moments=items.filter(r=>['diary','moment','decision'].includes(r.type));
  heading('这一年的故事','＋ 写回忆',()=>editor('moment'));
  if(moments.length)display(main,moments,12);
  else el(main,'p','日记、重要时刻和当时的决定会出现在这里。');
  if(completed.length){heading('做成的事');display(main,completed,8);}
}
function backup(readable){
  const items=active();
  if(!items.length){tell('还没有可导出的生活记录');return;}
  const text=readable?items.map(r=>['## '+r.date+' · '+kinds[r.type]+' · '+r.title,r.area,isMoney(r)?amount(r.cents):'',r.completed?'完成于 '+r.completed:'',r.marks.join('、'),r.detail].filter(Boolean).join('\n\n')).join('\n\n---\n\n'):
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
    (completed!==''&&(!isPlan(r)||!validDate(completed)))||!Array.isArray(marks)||marks.some(d=>type!=='habit'||!validDate(d)||d<date)||
    new Set(marks).size!==marks.length||!Number.isSafeInteger(modified)||modified<1||modified>8640000000000000||deleted!==false)throw Error();
  return {id,type,area,date,title,detail,cents,completed,marks,modified,deleted};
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
  link(main,'随身书架　→','reader.html','secondary');
  const shelf=el(main,'div','','quick');
  for(const [text,url,name] of [['生活账本','#money','money'],['年度回顾','#year','moment'],['学习档案','studio.html#growth','book']])icon(link(shelf,text,url),name);
  const box=card('生活记录 · '+active().length+' 条','只保存在本机当前浏览器，不会自动同步或加密。清除网站数据、换浏览器或换手机都可能看不到原记录。请定期备份，不要存密码、证件或银行卡号。');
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
  card('换手机之前','先在「我的」下载 JSON 生活备份并确认文件已保存。到新手机导入后核对数量，确认无误前保留旧手机记录。');
  link(main,'返回今天','#today','secondary');
}
async function offlineStatus(node){
  try{
    const names=(await caches.keys()).filter(k=>k.startsWith('learn-'));
    const keys=['life.html','life.css','life.js','reader.html','reader.css','reader.js','guides.js','app-192.png','index.html','daily.js','daily-content.js'];
    for(const name of names){
      const cache=await caches.open(name);
      if(navigator.serviceWorker.controller&&(await Promise.all(keys.map(k=>cache.match(k)))).every(Boolean)){
        node.textContent='生活、书架与每日学习的核心资源已缓存。';return;
      }
    }
    node.textContent='尚未确认离线就绪，请联网稍候再检查。';
  }catch{node.textContent='当前环境无法确认离线状态。';}
}
function standalone(){return matchMedia('(display-mode: standalone)').matches;}
function render(){
  route=location.hash.slice(1)||'today';lastDay=day();
  const pages={today:todayPage,plan:planPage,archive:archivePage,money:ledger,year:yearPage,mine,install};
  if(!Object.hasOwn(pages,route))route='today';
  main.replaceChildren();pages[route]();
  $('installLink').hidden=standalone();
  document.querySelectorAll('nav a').forEach(a=>{
    const tab=['money','install','year'].includes(route)?'mine':route;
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
  catch{main.textContent='此浏览器无法打开本机记录，请使用安卓 Chrome 普通窗口。仍可点击上方「学习」。';$('plus').disabled=true;return;}
  navigate();
  window.addEventListener('hashchange',navigate);
  document.addEventListener('visibilitychange',()=>{
    if(!document.hidden&&!modal.open&&!main.contains(document.activeElement))reload();
  });
  setInterval(()=>{if(!document.hidden&&!modal.open&&lastDay!==day())render();},60000);
}
start();
