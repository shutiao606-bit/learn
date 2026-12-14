// 热身记录不上传。保留每次作答的日期和题号，按题计算复习日。
window.Practice = (() => {
  const key='flight.sessions.v1', gaps=[1,3,7,30];
  const day=()=>new Date(Date.now()+8*3600000).toISOString().slice(0,10);
  const add=(date,n)=>new Date(Date.parse(date)+86400000*n).toISOString().slice(0,10);
  const read=(name,fallback)=>{try{return JSON.parse(localStorage.getItem(name))??fallback;}catch{return fallback;}};
  function history(){
    const list=read(key,[]);
    return Array.isArray(list)?list.filter(x=>x&&Array.isArray(x.ids)&&Array.isArray(x.missed)&&Number.isFinite(Date.parse(x.date))):[];
  }
  function summary(){
    const sessions=history(), stats=new Map(), date=day();
    sessions.forEach(run=>run.ids.forEach(id=>{
      const prev=stats.get(id), hit=!run.missed.includes(id);
      const early=prev && run.date<prev.due;
      const level=hit?(early?prev.level:Math.min(3,(prev?.level??-1)+1)):-1;
      const due=!hit?add(run.date,1):early?prev.due:add(run.date,gaps[level]);
      stats.set(id,{id,level,due,last:run.date});
    }));
    const due=[...stats.values()].filter(x=>x.due<=date).sort((a,b)=>a.level-b.level||a.due.localeCompare(b.due));
    return {sessions,stats,due};
  }

  function pick(pool){
    const {sessions,stats,due}=summary();
    const last=sessions.at(-1)?.ids||[];
    const order=pool.map(q=>{
      const rank=due.findIndex(x=>x.id===q.id);
      const weight=rank>=0?rank:!stats.has(q.id)?(q.lv==='s'?100:200):last.includes(q.id)?400:300;
      return {id:q.id,order:weight+Math.random()};
    }).sort((a,b)=>a.order-b.order);
    if(!sessions.length)return ['q1','q5',order.find(q=>!['q1','q5'].includes(q.id)).id];
    return order.slice(0,3).map(q=>q.id);
  }
  function record(ids,missed){
    try{
      localStorage.setItem(key,JSON.stringify([...history(),{date:day(),ids,missed}]));
      return true;
    }catch{return false;}
  }
  return {day,read,summary,pick,record};
})();
