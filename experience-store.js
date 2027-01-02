// Local only. A revision check protects against stale tabs and restored backups.
window.ExperienceStore=(()=>{
  'use strict';
  const key='flight.experience.v1';
  const categories=['学习排错','工作选择','家庭生活','信息判断','工程科研','AI 工具','消费决策','人际沟通','其他'];
  const isObj=x=>!!x&&typeof x==='object'&&!Array.isArray(x);
  const idOK=s=>/^[a-zA-Z0-9_-]{8,80}$/.test(s)&&!Object.hasOwn(Object.prototype,s)&&s!=='prototype';
  const day=(offset=0)=>new Date(Date.now()+28800000+86400000*offset).toISOString().slice(0,10);
  const date=d=>typeof d==='string'&&/^\d{4}-\d\d-\d\d$/.test(d)&&Number.isFinite(Date.parse(d))&&new Date(d).toISOString().slice(0,10)===d;
  const stamp=t=>typeof t==='string'&&t.length===24&&Number.isFinite(Date.parse(t))&&new Date(t).toISOString()===t;
  const limits={title:100,context:2000,evidence:6000,choice:2000,recheck:1600,tags:150,source:100,draft:2500};
  const text=(v,n)=>typeof v==='string'&&v.length<=n;
  const fields=new Set([...Object.keys(limits),'date','due','category','updated','reviews','archived']);
  const validRow=r=>isObj(r)&&Object.keys(r).every(k=>fields.has(k))
    &&Object.entries(limits).every(([k,n])=>text(r[k],n))&&date(r.date)&&(r.due===''||date(r.due))
    &&stamp(r.updated)&&categories.includes(r.category)&&typeof r.archived==='boolean'
    &&Array.isArray(r.reviews)&&r.reviews.every(a=>isObj(a)&&Object.keys(a).length===2&&date(a.date)&&text(a.note,2500));
  const valid=x=>isObj(x)&&Object.entries(x).every(([id,r])=>idOK(id)&&validRow(r));
  const fresh=()=>({date:day(),updated:new Date().toISOString(),category:categories[0],due:'',archived:false,reviews:[],
    ...Object.fromEntries(Object.keys(limits).map(k=>[k,'']))});
  function read(){
    try{const rows=JSON.parse(localStorage.getItem(key)??'{}');return valid(rows)?rows:null;}catch{return null;}
  }
  function save(id,row,previous){
    const rows=read();
    if(!rows)return '现有记录无法读取。请先保留原始数据，本次没有覆盖。';
    if(!idOK(id)||!validRow(row))return '请检查日期和文字长度。';
    if(JSON.stringify(rows[id])!==previous)return '这条记录在别处改过，已保留原版。可另存一份。';
    rows[id]=row;
    try{localStorage.setItem(key,JSON.stringify(rows));return '';}
    catch{return '浏览器无法保存。请先复制文字，检查本机剩余空间。';}
  }
  function plain(r){
    const lines=[r.date+' · '+r.category+' · '+(r.title||'未命名经验')+(r.archived?'（已归档）':'')];
    for(const [k,label] of Object.entries({tags:'标签',context:'当时的问题',evidence:'观察与证据',choice:'当时的判断',recheck:'什么会让我改主意',due:'下次回看'}))
      if(r[k])lines.push(label+'\n'+r[k]);
    r.reviews.forEach(a=>lines.push(a.date+' · 回访\n'+a.note));
    if(r.draft)lines.push('回访草稿\n'+r.draft);
    return lines.join('\n\n');
  }
  return {key,read,save,valid,day,fresh,limits,plain,categories};
})();
