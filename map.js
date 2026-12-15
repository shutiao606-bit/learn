// Derive the map from local evidence every time. Never assign a mastery level.
window.FlightMap=(()=>{
  'use strict';
  const J=Journey;
  function add(root,tag,value,cls){
    const el=document.createElement(tag);el.textContent=value;
    if(cls)el.className=cls;
    root.append(el);return el;
  }
  function label(x){
    return J.describe(x.run);
  }
  function render(){
    const mount=document.getElementById('skills');
    const open=mount.querySelector('details[open]')?.dataset.id;
    mount.replaceChildren();
    const states=Object.values(J.summary());
    const runs=states.filter(s=>s.last),due=runs.filter(s=>s.due<=J.day()).sort((a,b)=>a.due.localeCompare(b.due));
    const head=add(mount,'div','','j-maphead');
    add(head,'h2','能力地图');
    add(head,'span',states.filter(s=>s.entries.length).length+' 项有记录');
    add(mount,'p','展开看复述和下一步。「无提示」仅指未使用页面帮助，模拟记录与正式验收分开。','j-muted');
    const card=add(mount,'div','','j-review');
    if(!J.records()){
      add(card,'b','本机记录暂时无法读取');
      add(card,'p','检查浏览器的存储权限。旧记录未被覆盖，请先保留已有备份。');
    }else if(due.length){
      const s=due[0];
      add(card,'b','可复习 · '+J.skills[s.id][0]);
      add(card,'p',s.last.todo||J.tips[s.last.run.cause]||'遮住上次的解释，换个例子试一遍。');
      add(card,'a','换条件练一次 →').href='try.html#'+s.id;
    }else if(runs.length){
      const s=runs.sort((a,b)=>a.due.localeCompare(b.due))[0];
      add(card,'b','下次复习 · '+s.due);
      add(card,'p',J.skills[s.id][0]+'　'+(s.last.todo||'换个例子，再看看能不能自己判断。'));
    }else{
      add(card,'b','第一次怎么记？');
      add(card,'p','用选做练习记录判断依据，或点「写档案」关联以前的成果。');
      add(card,'a','从路径转换开始 →').href='studio.html#start';
    }
    const list=add(mount,'div','','j-skill-list');
    for(const s of states){
      const [name,card,use]=J.skills[s.id];
      const d=add(list,'details','');d.dataset.id=s.id;d.open=s.id===open;
      const title=add(d,'summary','');
      add(title,'b',name);
      const old=({paths:'paths',dir:'explore',verify:'verify',code:'trace'})[s.id];
      const experienced=old&&Practice.read('flight.'+old,null);
      add(title,'small',s.last?J.levels[s.last.run.help]:s.entries.length?s.entries.length+' 条自述':experienced?'已体验':'未关联');
      add(d,'p',use);
      if(s.last){
        add(d,'p','模拟复习日　'+s.due,'j-date');
        const prev=s.runs[1],cause=s.last.run.cause;
        if(cause)add(d,'p',prev?.run.cause===cause?'连续两次记下同一困难。先换个讲法或看动画，回到原任务再试。':J.tips[cause],'j-tip');
      }
      if(card){
        const nav=add(d,'div','','j-actions');
        add(nav,'a','回顾原课').href=J.link(s.id);
        add(nav,'a','独立试一试 →').href='try.html#'+s.id;
      }
      if(s.entries.length){
        const history=add(d,'div','','j-history');
        for(const x of s.entries){
          const item=add(history,'div','');
          add(item,'small',x.date+' · '+(J.validRun(x.run)?'模拟 · '+label(x):['学习','科研','项目','就业'][x.area]+'自述'));
          add(item,'b',x.name);add(item,'p',x.detail);
          if(x.todo)add(item,'p','下次　'+x.todo,'j-muted');
        }
      }
    }
    const errs=states.flatMap(s=>s.runs).filter(x=>x.run.cause).sort((a,b)=>b.date.localeCompare(a.date));
    const fold=add(mount,'details','','j-errors');
    add(fold,'summary','错误档案 · '+errs.length+' 条');
    if(!errs.length)add(fold,'p','保存独立练习时选择卡点，这里会按原因整理。');
    for(const [kind,name] of Object.entries(J.causes)){
      const a=errs.filter(x=>x.run.cause===kind);
      if(!a.length)continue;
      const group=add(fold,'details','');add(group,'summary',name+' · '+a.length);
      add(group,'p',J.tips[kind],'j-tip');
      for(const x of a)add(group,'p',x.date+' · '+x.name+(x.run.fixed?' · 已改正':'')+'\n'+x.detail);
    }
    add(mount,'p','独立练习按保存的结果建议复习日，间隔为 1、3、7、30 天。看过解释或提示后从隔天开始，同日重复不提前升级。','j-muted');
  }
  return {render,label};
})();
