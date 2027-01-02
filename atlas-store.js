window.AtlasStore=(()=>{
  'use strict';
  const cards=[...window.FLIGHT_WORLD,...window.FLIGHT_AI,...window.FLIGHT_ENGINEERING];
  const byId=new Map(cards.map(c=>[c.id,c]));
  const key='flight.atlas.v1';
  const date=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
  const obj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const valid=x=>obj(x)&&Object.entries(x).every(([id,r])=>byId.has(id)&&obj(r)
    && Object.keys(r).every(k=>['date','note','mark','pick','first','guided'].includes(k))
    && (!('guided' in r)||typeof r.guided==='boolean')
    && typeof r.note==='string'&&r.note.length<=1400&&typeof r.mark==='boolean'
    && [r.pick,r.first].every(n=>Number.isInteger(n)&&n>=-1&&n<3)
    && typeof r.date==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(r.date)&&Number.isFinite(Date.parse(r.date))
    && new Date(r.date).toISOString().slice(0,10)===r.date);
  function read(){
    try{const x=JSON.parse(localStorage.getItem(key)??'{}');return valid(x)?x:null;}catch{return null;}
  }
  function set(id,changes){
    const all=read();
    if(!all)return false;
    const r=all[id]||{note:'',mark:false,first:-1,pick:-1};
    if(changes.pick>=0&&r.first===-1)r.first=changes.pick;
    all[id]={...r,...changes,date:date()};
    if(!valid(all))return false;
    try{localStorage.setItem(key,JSON.stringify(all));return true;}catch{return false;}
  }
  return {cards,byId,key,read,set,valid};
})();
