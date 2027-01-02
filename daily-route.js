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
  const parts=['看图理解','跟着推演','动手实验','独立排错','自测与复述'];
  const mark=s=>[0,1,2].includes(s?.revisit);
  const guide=(n=2,life=false)=>({n,life,at:0,notes:{},labs:{},picks:{},reviews:{},checks:{}});
  const block=g=>Math.floor(g.at/5);
  const sequence=r=>r.guide.sequence||paths[r.topic];
  const topic=r=>sequence(r)[block(r.guide)];
  const variant=(r,i)=>r.guide.variants?.[i]??i%2;
  // Freeze the visit index on the plan. Reopening a day must keep the same questions.
  const tests=(s,i)=>{
    const id=sequence(s)[i],v=s.guide.quizVisits?.[i];
    return Number.isSafeInteger(v)&&v>0?DayPractice.tests(id,v):DayLessons[id].qs;
  };
  function finished(s,i,d){
    const g=s.guide;
    if(g.finished?.[i])return g.finished[i];
    // Pre-date legacy records are complete except for the open extra group.
    if(s.phase!=='done'||g.finished||g.extra&&i>=block(g))return null;
    return d;
  }
  const title=r=>r.guide.life?life[block(r.guide)]:DayLessons[topic(r)].title;
  const part=g=>g.life?['读情境','比较理由','改条件验证','独立决策','复述与核对'][g.at%5]:parts[g.at%5];
  const step=g=>g.post==='challenge'?'继续综合挑战':!g.life&&g.at===0&&g.recall&&!g.recall.answered?'开场回忆 · 1 题':!g.life&&g.at===0&&(g.patch||g.stretch)&&!g.checks.started?'独立判断':'第 '+(block(g)+1)+' 组 · '+(g.at%5+1)+'/5 '+part(g);
  const goal=r=>r.guide.life?'比较两条路线，找出等多久就该改选直达。':goals[topic(r)];
  const intervals=[1,3,7,30];
  const plus=(d,k)=>new Date(Date.parse(d)+k*86400000).toISOString().slice(0,10);
  // Only local practice evidence. A guided attempt cannot promote a formal skill.
  function progress(date,data){
    const rows=DayLessons.map((lesson,id)=>({id,tag:lesson.tag,visits:0,turn:-1,last:'',stage:0,due:'',reason:'',weak:false}));
    let turn=0;
    const complete=(item,d,reason='',step=0,mark=false)=>{
      item.last=d;item.turn=turn++;item.weak=!!reason;item.reason=reason;item.mark=mark;item.step=step;
      if(reason){item.anchor='';item.stage=0;item.due=plus(d,1);}
      else if(!item.anchor){
        item.anchor=d;item.stage=0;item.due=plus(d,1);
      }else if(item.due<=d&&item.due){
        do{item.stage++;}while(item.stage<intervals.length&&plus(item.anchor,intervals[item.stage])<=d);
        item.due=item.stage<intervals.length?plus(item.anchor,intervals[item.stage]):'';
      }
    };
    for(const d of Object.keys(data).sort()){
      const s=data[d],g=s?.guide;
      if(d>date||!s||s.exam||g?.life||!rows[s.topic])continue;
      if(!g){
        if(s.phase==='done'||mark(s)){
          const item=rows[s.topic],wrong=s.answers?.findIndex(v=>v>0)??-1;
          item.visits++;
          complete(item,d,mark(s)?'你标记了疑问':wrong>=0?'上次有错题':'',s.revisit??Math.max(0,wrong),mark(s));
        }
        continue;
      }
      // Resuming copies a snapshot. Consume each completed part on its original day only.
      if(g.recall?.answered===d&&rows[g.recall.id]&&typeof g.recall.correct==='boolean'){
        const x=rows[g.recall.id];
        // A brief check of an unresolved exercise must not erase its stronger evidence.
        if(x.weak&&x.visits){
          x.turn=turn++;x.due=plus(d,1);x.mark=false;
          if(!g.recall.correct)x.retry=true;
        }else complete(x,d,g.recall.correct?'':'上次回忆时没想起来');
      }
      for(let i=0;i<g.n;i++){
        if(finished(s,i,d)!==d)continue;
        const item=rows[sequence(s)[i]];
        if(!item)continue;
        const picks=g.picks?.[i]||[],wrong=picks.findIndex(v=>v>0);
        const trial=g.checks?.['try'+i],miss=g.labs?.[i]?.miss||0;
        const flagged=g.reviews?.[i]==='revisit'||(mark(s)&&s.reviewTopic===item.id);
        const bench=g.rig?.[i]?.rounds;
        const revisitLab=bench?.some(a=>a.result==='later')?'上次实验还缺验证结果':
          bench?.[1]?.help===2?'上次独立实验用了第二条提示':'';
        const challenge=i===0&&g.challenge?.finished&&g.challenge.picks?.some(x=>x>0);
        const reason=revisitLab||(flagged?'你想再练一次':trial?.assisted||trial?.peeked?'上次独立题看过参考答案':
          wrong>=0?'上次自测第 '+(wrong+1)+' 题需要核对':(trial?.attempts||0)>=2?'上次独立排错需要多次尝试':
          miss>=3?'模拟时几次选错了操作':challenge?'上次综合挑战需要再核对证据':g.feedback===2&&i===g.n-1?'你觉得上次有点吃力':'');
        const gap=wrong>=0?'q'+wrong:challenge?'challenge':trial?.attempts>=2||trial?.assisted||trial?.peeked?'solo':revisitLab||miss>=3?'lab':'';
        // A request to revisit alone is not a failed attempt.
        item.retry=!!gap&&(gap===item.gap||g.checks?.entry>0&&i===0&&!!g.patch);
        item.gap=gap;
        item.visits++;item.quiz=wrong>=0?wrong:null;
        item.fast=!reason&&g.feedback===0;
        complete(item,d,reason,flagged&&s.reviewTopic===item.id?s.revisit??0:Math.max(0,wrong),flagged);
      }
    }
    return rows;
  }
  function plan(date,data){
    const rows=progress(date,data);
    const order=(a,b)=>a.turn-b.turn;
    const weak=rows.filter(x=>x.weak&&x.due<=date).sort((a,b)=>order(a,b)||Number(b.mark)-Number(a.mark));
    const due=rows.filter(x=>!x.weak&&x.due&&x.due<=date).sort((a,b)=>a.due.localeCompare(b.due)||order(a,b));
    const unseen=rows.find(x=>!x.visits);
    const previous=Object.keys(data).sort().reverse().find(d=>d<date&&data[d]?.guide&&!data[d].guide.life&&finished(data[d],0,d)===d);
    // After a full repair session, keep the next gap as a short active recall
    // while rotating the main example. One stubborn error must not monopolize a week.
    const rotate=weak.length&&!!data[previous]?.guide?.patch;
    const first=(rotate&&(unseen||due[0]))||weak[0]||unseen||due[0]||[...rows].sort(order)[0];
    const extra=[...weak,...due].find(x=>x.id!==first.id);
    const id=first.id;
    const others=paths[id].slice(1).sort((a,b)=>order(rows[a],rows[b]));
    if(extra&&others.includes(extra.id))others.push(...others.splice(others.indexOf(extra.id),1));
    const seq=[id,...others];
    const why=first.weak?first.reason+'，先补「'+first.tag+'」的缺口。':
      !first.visits?'今天先用「'+first.tag+'」串起一个旧问题。':'换一个情境，检查「'+first.tag+'」还会不会用。';
    const g=guide();
    g.sequence=seq;g.variants=seq.map(t=>rows[t].visits%2);g.quizVisits=seq.map(t=>rows[t].visits);
    g.why=why;
    if(first.weak)g.patch={id,step:first.step,quiz:first.quiz??null,reason:first.reason,retry:!!first.retry};
    if(extra)g.recall={id:extra.id,gap:intervals[extra.stage],index:(extra.stage+extra.id)%3,
      repair:extra.weak,retry:!!extra.retry};
    const latest=rows.filter(x=>x.last).sort((a,b)=>order(b,a))[0];
    if(latest?.fast&&!first.weak){g.stretch=true;g.why='上次学得快，这次先独立判断，再看图验证。';}
    return {id,g,focus:first.weak?first.step:null};
  }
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
    if(!exam&&prior?.phase==='guided'&&prior.guide&&(date<'2027-01-11'||days.at(-1)>='2027-01-11')){
      return {...prior,continued:prior.continued||days.at(-1)};
    }
    const {id,focus,g}=exam?{id:4,focus:null}:plan(date,data);
    const run={topic:id,exam,focus,phase:exam&&posted?'done':'intro',frame:focus??0,q:0,answers:[],
      order:Array.from({length:3},()=>Math.floor(Math.random()*3))};
    if(!exam){
      run.guide=g;
      if(prior?.guide?.extra&&prior.phase==='done'&&!prior.guide.life&&
        (date<'2027-01-11'||days.at(-1)>='2027-01-11'))g.pending=days.at(-1);
    }
    return run;
  }
  // Optional continuation carries only the unfinished group. Remap its form keys
  // to group zero and keep its seed, order and frozen quiz version.
  function resumeExtra(s,d){
    const old=s?.guide;
    if(s?.phase!=='done'||!old?.extra||old.life)return null;
    const i=Array.from({length:old.n},(_,j)=>j).find(j=>!finished(s,j,d));
    if(i==null)return null;
    const order=[i,...[0,1,2,3].filter(j=>j!==i)],id=sequence(s)[i],g=guide(1);
    g.sequence=order.map(j=>sequence(s)[j]);
    g.variants=order.map(j=>variant(s,j));
    if(old.quizVisits)g.quizVisits=order.map(j=>old.quizVisits[j]);
    g.seed=old.seed||s.continued||d;
    g.at=block(old)===i?old.at%5:0;
    for(const key of ['rig','labs','picks'])if(old[key]?.[i]!=null)(g[key]??={})[0]=old[key][i];
    for(const key of ['notes','checks']){
      for(const name of ['try','talk','explain','q']){
        if(old[key][name+i]!=null)g[key][name+'0']=old[key][name+i];
      }
      for(const step of [1,3])for(const [k,v] of Object.entries(old[key])){
        const prefix='case'+(5*i+step),suffix=k.slice(prefix.length);
        if(k.startsWith(prefix)&&/^(?:open)?[0-2]?$/.test(suffix))g[key]['case'+step+suffix]=v;
      }
    }
    const r={topic:id,exam:false,phase:'guided',frame:g.at===0?s.frame:0,q:0,answers:[],order:s.order,continued:d,guide:g};
    if(s.reviewTopic===id){r.reviewTopic=id;r.revisit=s.revisit;}
    return r;
  }
  function handoff(date,exam,lab){
    if(date<'2027-01-11'||exam?.pass!==true)return null;
    const checked=Array.isArray(lab)&&lab.length===3&&lab.every(v=>v===true);
    return checked?{title:'带上操作记录，核对结果',text:'周考已通过，自查已填写。用实际操作和输出与老师核对。',href:'index.html#verify',cta:'查看核验步骤'}:
      {title:'在电脑上验证一次',text:'周考已通过。进入目录、列出文件、确认当前位置，留下实际操作记录。',href:'w1e.html',cta:'查看电脑实操'};
  }
  return {get,progress,plan,handoff,guide,block,topic,title,step,part,goal,sequence,variant,life,tests,finished,resumeExtra};
})();
