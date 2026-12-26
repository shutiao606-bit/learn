// Both the installed app and the web reader use the same recommendation.
window.StudyRoute=(()=>{
  const paths=[
    [0,1,2,4], [1,2,3,6], [2,1,0,4], [3,4,1,6],
    [4,3,5,6], [5,3,4,6], [6,4,1,2]
  ];
  const goals=[
    '在两个系统中找到同一张照片，识别漏写的文件夹。',
    '换一个起点，仍能找到同一份实验记录。',
    '用三条命令认清位置，找回走错的目录。',
    '拆开一条命令，只换输入，验证结果为什么变了。',
    '找到第一处失败，判断应该查程序还是查文件。',
    '从运行记录判断程序还在不在工作。',
    '用一条新证据，检验 AI 给出的排错建议。'
  ];
  const life=['一次出行怎么选','时间花在哪里','平均数会骗人吗','打分改变选择吗'];
  const parts=['看图理解','跟着推演','动手验证','独立排错','自测与复述'];
  const mark=s=>[0,1,2].includes(s?.revisit);
  const guide=(n=2,life=false)=>({n,life,at:0,notes:{},labs:{},picks:{},reviews:{},checks:{}});
  const block=g=>Math.floor(g.at/5);
  const sequence=r=>r.guide.sequence||paths[r.topic];
  const topic=r=>sequence(r)[block(r.guide)];
  const variant=(r,i)=>r.guide.variants?.[i]??i%2;
  const title=r=>r.guide.life?life[block(r.guide)]:DayLessons[topic(r)].title;
  const part=g=>g.life?['读情境','比较理由','改条件验证','独立决策','复述与核对'][g.at%5]:parts[g.at%5];
  const step=g=>'第 '+(block(g)+1)+' 组 · '+(g.at%5+1)+'/5 '+part(g);
  const goal=r=>r.guide.life?'比较两条路线，找出等多久就该改选直达。':goals[topic(r)];
  function get(date,data,rec){
    const time=Date.parse(rec?.t);
    const posted=Number.isFinite(time)&&new Date(time+28800000).toISOString().slice(0,10)===date;
    const exam=date>='2027-01-11'&&(!rec?.pass||posted);
    const saved=data[date];
    if(saved?.exam===exam&&DayLessons[saved.topic]&&Array.isArray(saved.answers)){
      if(exam&&posted)saved.phase='done';
      return saved;
    }
    const days=Object.keys(data).filter(d=>d<date&&!data[d]?.exam&&DayLessons[data[d]?.topic]).sort();
    const prior=data[days.at(-1)];
    // Carry unfinished work forward without changing earlier days, never across the formal exam.
    if(!exam&&prior?.phase==='guided'&&prior.guide&&date<'2027-01-11'){
      return {...prior,continued:prior.continued||days.at(-1)};
    }
    const completed=days.map(d=>data[d]).filter(s=>!s.guide?.life&&(s.phase==='done'||mark(s)));
    const prev=completed.at(-1);
    const focus=!exam&&mark(prev)?prev.revisit:null;
    // Prefer the least recently reviewed theme. Repeat a marked gap first.
    const visits=paths.map(()=>0),last=paths.map(()=>-1);
    let turn=0;
    for(const s of completed){
      if(s.phase!=='done')continue;
      const topics=s.guide?sequence(s).slice(0,s.guide.n):[s.topic];
      for(const t of topics){visits[t]++;last[t]=turn++;}
    }
    const earliest=(a,b)=>last[a]-last[b];
    const id=exam?4:focus!==null?(prev.reviewTopic??prev.topic):last.map((_,i)=>i).sort(earliest)[0];
    const run={topic:id,exam,focus,phase:exam&&posted?'done':'intro',frame:focus??0,q:0,answers:[],
      order:Array.from({length:3},()=>Math.floor(Math.random()*3))};
    if(!exam){
      run.guide=guide();
      const seq=[id,...paths[id].slice(1).sort(earliest)];
      run.guide.sequence=seq;
      run.guide.variants=seq.map(t=>visits[t]%2);
    }
    return run;
  }
  return {get,guide,block,topic,title,step,part,goal,sequence,variant,life};
})();
