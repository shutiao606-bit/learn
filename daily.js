// One self-contained lesson per Beijing day. Daily checks never change formal grades.
window.Daily=(()=>{
  'use strict';
  const $=id=>document.getElementById(id), root=$('daily');
  const key='flight.daily.v1', today=Practice.day;
  const library=window.DayLessons;
  const motion=matchMedia('(prefers-reduced-motion: reduce)');
  let date='',run,unit,interval=null,volatile=false;
  // A replay never reopens a completed lesson or overwrites a quiz in progress.
  let reviewFrame=null;
  const currentFrame=()=>reviewFrame??run.frame;
  const hasMark=s=>[0,1,2].includes(s?.revisit);
  const iconPaths={
    disk:'<path d="M4 15 10 5h20l6 10v15H4Z"/><path d="M4 18h32M10 24h6"/><circle cx="29" cy="24" r="1"/>',
    folder:'<path d="M4 11a3 3 0 0 1 3-3h10l4 5h12a3 3 0 0 1 3 3v14a3 3 0 0 1-3 3H7a3 3 0 0 1-3-3Z"/><path d="M5 18h30"/>',
    photo:'<rect x="4" y="6" width="32" height="28" rx="4"/><path d="m5 29 11-12 8 8 4-5 7 7"/><circle cx="26" cy="14" r="3"/>',
    pin:'<path d="M20 36S8 24 8 15a12 12 0 1 1 24 0c0 9-12 21-12 21Z"/><circle cx="20" cy="15" r="4"/>',
    file:'<path d="M9 4h15l8 8v24H9ZM23 4v10h9M15 21h11M15 27h7"/>',
    terminal:'<rect x="3" y="6" width="34" height="28" rx="4"/><path d="m10 15 6 5-6 5m10 0h9"/>',
    chart:'<path d="M5 6v27h31M12 26V16m9 10V9m9 17v-6"/>',
    search:'<circle cx="17" cy="17" r="12"/><path d="m26 26 10 10"/>',
    play:'<circle cx="20" cy="20" r="16"/><path d="M16 12v16l12-8Z"/>',
    windows:'<rect x="4" y="5" width="23" height="18" rx="2"/><rect x="13" y="16" width="23" height="18" rx="2" fill="var(--panel)"/><path d="M4 10h23m-14 12h23"/>',
    chat:'<path d="M4 7h32v22H17l-9 7v-7H4ZM11 15h18m-18 7h12"/>',
    check:'<path d="m7 21 9 9 18-20"/>',
    book:'<path d="M20 10Q13 6 4 7v24q9-1 16 3 7-4 16-3V7q-9-1-16 3v24"/>',
    pen:'<path d="m7 26 21-21 7 7-21 21-9 2Zm16-16 7 7M7 26l7 7"/>'
  };
  function add(parent,tag,value='',cls=''){
    const el=document.createElement(tag);
    if(cls)el.className=cls;
    el.textContent=value;parent.append(el);return el;
  }
  function icon(parent,name){
    const wrap=add(parent,'span','','d-icon');
    wrap.innerHTML='<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round">'+iconPaths[name]+'</svg>';
  }
  function button(parent,title,fn,cls='d-primary'){
    const b=add(parent,'button',title,cls);b.type='button';b.onclick=fn;return b;
  }
  function warn(){
    volatile=true;
    $('dailyNotice').hidden=false;
    $('dailyNotice').textContent='浏览器无法保存进度，仍可在本页完成。离开后这次记录可能丢失。';
  }
  function historyData(){
    try{
      const data=JSON.parse(localStorage.getItem(key)||'{}');
      if(data&&typeof data==='object'&&!Array.isArray(data))return data;
    }catch{}
    warn();return {};
  }
  const storedExam=()=>Practice.read('exam_w1',null);
  function guided(){return !run.exam&&!!run.guide;}
  function load(){
    if(date===today()&&run&&volatile)return;
    date=today();
    run=StudyRoute.get(date,historyData(),storedExam());
    // Adopt the guide only for an untouched old cover. Keep in-progress legacy views.
    if(!run.exam&&!run.guide&&run.phase==='intro'&&!run.short&&!run.shortView)run.guide=StudyRoute.guide();
    unit=library[run.topic];
  }
  function save(){
    if(volatile)return;
    const data=historyData();
    if(volatile)return;
    if(data[date]?.phase==='done'&&run.phase!=='done'){load();return;}
    data[date]=run;
    try{localStorage.setItem(key,JSON.stringify(data));}catch{warn();}
  }
  function stop(){
    clearInterval(interval);interval=null;
    if($('d-play')){$('d-play').textContent=currentFrame()===2?'重播':'播放';$('d-play').setAttribute('aria-pressed','false');}
  }
  function move(change){
    if(today()!==date){show();return;}
    change();save();render();
  }
  const dayLabel=()=>Number(date.slice(5,7))+' 月 '+Number(date.slice(-2))+' 日';
  const answered=x=>[0,1,2].includes(x);
  const count=()=>run.answers.filter(answered).length;
  const checking=()=>run.phase==='quiz'||run.extraQuiz;
  function openSession(change){
    if(today()!==date){show();return;}
    change();save();
    if(location.hash==='#session')render();
    else location.hash='session';
  }
  function begin(){
    if(run.exam&&checking()){location.assign('exam.html?from=daily');return;}
    openSession(()=>{
      run.shortView=false;
      if(run.phase==='intro'){
        if(!run.exam){run.guide=StudyRoute.guide();run.phase='guided';}
        else run.phase='learn';
      }
    });
  }
  function rail(parent,pos){
    const steps=add(parent,'ol','','d-rail');
    steps.setAttribute('aria-label','今天的顺序');
    const labels=run.exam?['图解回顾','第 1 周周考','今日完成']:['看图解','推案例','自测或复述'];
    const hints=run.exam?['分 3 步讲','正式周考','交卷后结束']:['8 分钟','12 分钟 · 3 问','10 分钟 · 3 题'];
    labels.forEach((v,i)=>{
      const item=add(steps,'li','',i<pos?'done':i===pos?'active':'');
      if(i===pos)item.setAttribute('aria-current','step');
      icon(item,i<pos?'check':(run.exam?['book','pen','check']:['book','search','pen'])[i]);
      const group=add(item,'div');add(group,'b',v);
      add(group,'small',hints[i]);
    });
  }
  function intro(){
    const started=run.phase!=='intro',quiz=checking(),reviewed=run.short?.done;
    const hero=add(root,'div','','d-cover');
    const copy=add(hero,'div','','d-copy');
    add(copy,'div',dayLabel()+'　·　'+(run.exam?'第 1 周复盘':reviewed?'已完成复习':run.focus!=null?'复习疑问 · 30 分钟':'基础学习 · 30 分钟'),'d-eyebrow');
    add(copy,'h1',run.exam?'第 1 周 · 周考前回顾':unit.title);
    add(copy,'p',run.exam?'先用一张动态图回顾报错位置，再完成原来的周考。':run.focus!=null?'先换个例子讲「'+unit.steps[run.focus][3]+'」。':unit.lead);
    button(copy,!started?'开始学习':quiz?'继续答题':run.phase==='case'?'继续案例':run.phase==='recall'?'继续复述':'继续学习',begin).id='begin';
    if(!run.exam)button(copy,reviewed?'回看复习':run.short?'继续复习':'今天只复习 · 5–10 分钟',shortStart,'d-link').id='d-short';
    rail(root,quiz?(run.exam?1:2):run.phase==='case'?1:run.phase==='recall'?2:0);
    if(!run.exam&&!quiz){
      const link=add(root,'a','','maic-entry');link.href='classroom.html#today';
      add(link,'span','▶').setAttribute('aria-hidden','true');
      const info=add(link,'div');
      add(info,'small','选听 · OpenMAIC 互动课堂');
      add(info,'b','同名文件，从哪里读？');
      add(link,'i','›').setAttribute('aria-hidden','true');
    }
    add(root,'p',started?(quiz?(run.exam?'回到周考':'已答 '+count()+' / 3 题，今天可以接着答。'):run.phase==='case'?'上次停在案例推演。':'已读到第 '+(run.frame+1)+' 步，点上方按钮继续。'):run.exam?'进度保存在当前浏览器。':'按自己的节奏学，结束后可再加 30、60 或 90 分钟。','d-note');
  }
  function shortStart(){
    openSession(()=>{
      if(!run.short){
        const data=historyData();
        const recent=Object.keys(data).sort().reverse().map(d=>d===date?run:data[d])
          .find(s=>!s.exam&&library[s.topic]&&(hasMark(s)||s.phase==='done'||s.answers?.some(answered)));
        const wrong=recent?.answers?.findIndex(x=>answered(x)&&x!==0)??-1;
        run.short={topic:recent?.topic??run.topic,step:hasMark(recent)?recent.revisit:null,wrong,done:false};
      }
      run.shortView='open';
    });
  }
  function reveal(parent,title,why){
    const details=add(parent,'details','','d-hint');
    add(details,'summary',title);
    add(details,'p',why);
    return details;
  }
  function quick(){
    const s=run.short,topic=library[s.topic];
    const paper=add(root,'article','','d-paper d-session');
    add(paper,'small','只复习 · '+topic.tag+' · 5–10 分钟');
    if(s.done&&run.shortView==='done'){
      add(paper,'h1','今天的复习已完成');
      if(run.phase==='intro')button(paper,'接着做深度复习',()=>openSession(()=>{
        run.shortView=false;run.guide=StudyRoute.guide();run.phase='guided';
      }));
      add(paper,'p','今天到这里就好。基础学习进度保留，不用补时。');
      button(paper,'回看复习',()=>move(()=>{run.shortView='open';}),'d-link');
      button(paper,run.phase==='intro'?'还有时间，开始学习':'继续原来的学习',begin,'d-link');
      return;
    }
    add(paper,'h1',topic.reflect);
    add(paper,'p','先凭记忆讲一遍，再展开核对。今天不做新案例。');
    reveal(paper,'核对核心思路',topic.recap);
    if(s.step!==null)reveal(paper,'上次的疑问 · '+topic.steps[s.step][3],topic.again[s.step]);
    if(s.wrong>=0){
      const q=topic.qs[s.wrong];
      reveal(paper,'再想一次 · '+q[0],q[1]+'。'+q[4]);
    }
    if(s.step===null&&s.wrong<0)reveal(paper,'换个例子回忆',topic.again[1]);
    button(paper,'完成复习',()=>move(()=>{s.done=true;run.shortView='done';})).id='d-short-done';
    button(paper,'返回今天',()=>{run.shortView=false;save();location.hash='today';},'d-link');
  }
  function top(label,number){
    const bar=add(root,'div','','d-top');
    const back=add(bar,'a','‹  返回今天');back.href='#today';
    if(reviewFrame!==null){
      back.textContent=checking()?'‹  回到答题':'‹  回到完成页';
      back.onclick=e=>{e.preventDefault();reviewFrame=null;render();};
    }
    add(bar,'b',label+'　'+number+' / 3');
    const track=add(root,'div','','d-track');
    for(let i=0;i<(guided()?5:3);i++)add(track,'span','',i<number?'fill':'');
  }
  function explain(i){
    const extra=$('d-extra');
    extra.replaceChildren();
    if(run.focus===i&&(!guided()||run.guide.at===0)){
      add(extra,'small',guided()&&run.guide.patch?'换个例子再看一次':'上次标记的地方 · 换个例子');
      add(extra,'p',unit.again[i]);
    }
    const help=add(extra,'details');
    add(help,'summary','换个讲法');
    help.querySelector('summary').addEventListener('click',stop);
    add(help,'p',unit.why[i]);
    if(!run.exam){
      const mark=button(help,'',()=>{
        if(today()!==date){show();return;}
        if(run.revisit===i&&(!guided()||run.reviewTopic===StudyRoute.topic(run))){
          delete run.revisit;delete run.reviewTopic;
        }else{
          run.revisit=i;
          if(guided())run.reviewTopic=StudyRoute.topic(run);
        }
        save();label();
      },'d-link');
      function label(){
        const selected=run.revisit===i&&(!guided()||run.reviewTopic===StudyRoute.topic(run));
        mark.textContent=selected?'✓ 下次先复习这里 · 取消':hasMark(run)?'改为下次先复习这一步':'下次先复习这一步';
        mark.setAttribute('aria-pressed',String(selected));
      }
      label();
    }
    const box=$('d-compare');box.replaceChildren();
    box.hidden=i!==2;
    if(i!==2)return;
    const [prompt,...cases]=unit.compare;
    add(box,'b',prompt);
    const controls=add(box,'div','','d-toggle');
    const result=add(box,'div');result.setAttribute('aria-live','polite');
    const buttons=cases.map(([name],n)=>button(controls,name,()=>choose(n),'d-case'));
    function choose(n){
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(n===j)));
      result.replaceChildren();
      add(result,'code',cases[n][1]);
      add(result,'p',cases[n][2]);
    }
    choose(0);
  }
  function replay(parent){
    button(parent,'回看图解',()=>{
      reviewFrame=hasMark(run)?run.revisit:0;
      render();
    },'d-link');
  }
  function endLesson(){
    move(()=>{run.skipped=true;run.phase='done';delete run.extraQuiz;});
  }
  function draw(){
    const i=currentFrame(), step=unit.steps[i],id=guided()?StudyRoute.topic(run):run.topic,paths=id===0;
    const chart=$('d-chart');chart.replaceChildren();
    add(chart,'small',unit.env);
    const input=add(chart,'div','','d-input');
    if(paths||id===3){
      unit.steps.forEach((s,j)=>{
        if(j)add(input,'span',paths?'\\':' ');
        add(input,'span',s[1],j===i?'lit':'');
      });
    }else input.textContent=unit.input;
    const row=add(chart,'div','','d-nodes');
    unit.steps.forEach((s,j)=>{
      const item=add(row,'div','',j===i?'active':j<i?'done':'');
      icon(item,s[0]);
      add(item,'span',s[1]);
    });
    row.style.setProperty('--at',i);
    add(chart,'small',unit.out);
    const output=add(chart,'div','','d-output');
    if(paths)for(let j=0;j<=i;j++)add(output,'span',unit.steps[j][2],j===i?'lit':'');
    else add(output,'span',step[2],'lit');
    $('d-heading').textContent=step[3];$('d-reading').textContent=step[4];
    $('d-count').textContent='第 '+(i+1)+' 步';
    $('d-prev').disabled=i===0;
    explain(i);
    const reviewing=reviewFrame!==null;
    $('d-next').textContent=i<2?'下一步':reviewing?(checking()?'回到答题':'回到完成页'):run.exam?'开始周考':'推演案例';
    $('d-optional').hidden=reviewing||i!==2||run.exam;
    root.querySelector('.d-top b').textContent=(run.exam||reviewing?'图解学习':'图解 · 8 分钟')+'　'+(i+1)+' / 3';
    root.querySelectorAll('.d-track span').forEach((x,j)=>x.classList.toggle('fill',j<=i));
    if(guided()){
      root.querySelector('.d-top b').textContent=StudyRoute.step(run.guide);
      root.querySelectorAll('.d-track span').forEach((x,j)=>x.classList.toggle('fill',j===0));
      $('d-count').textContent='图解 '+(i+1)+' / 3';
      $('d-next').textContent=i<2?'下一步':'去跟练';
      $('d-optional').hidden=true;
    }
    if(i===2||interval===null)stop();
  }
  function frame(n){
    if(today()!==date){show();return;}
    if(reviewFrame!==null){reviewFrame=n;draw();return;}
    run.frame=n;save();
    if(run.phase!=='learn'&&!guided()){render();return;}
    draw();
  }
  function learn(){
    top('图解学习',currentFrame()+1);
    const wrap=add(root,'article','','d-paper');
    add(wrap,'h1',unit.title);
    const layout=add(wrap,'div','','d-grid');
    const chart=add(layout,'div','','d-chart');chart.id='d-chart';
    const words=add(layout,'div','','d-words');words.setAttribute('aria-live','polite');
    add(words,'small').id='d-count';add(words,'h2').id='d-heading';add(words,'p').id='d-reading';
    add(words,'div').id='d-extra';
    add(wrap,'div','','d-compare').id='d-compare';
    const nav=add(wrap,'div','','d-controls');
    button(nav,'上一步',()=>{stop();frame(currentFrame()-1);},'d-soft').id='d-prev';
    button(nav,'播放',()=>{
      if(interval!==null){stop();return;}
      if(currentFrame()===2)frame(0);
      interval=setInterval(()=>{if(document.hidden||$('today').hidden){stop();return;}frame(currentFrame()+1);},6500);
      $('d-play').textContent='暂停';$('d-play').setAttribute('aria-pressed','true');
    },'d-soft').id='d-play';
    button(nav,'下一步',()=>{
      stop();
      if(currentFrame()<2){frame(currentFrame()+1);return;}
      if(today()!==date){show();return;}
      if(reviewFrame!==null){reviewFrame=null;render();return;}
      if(run.exam){run.phase='quiz';save();location.assign('exam.html?from=daily');return;}
      if(guided()){move(()=>{run.guide.at++;});return;}
      move(()=>{run.phase='case';});
    }).id='d-next';
    const optional=add(wrap,'div','','d-actions');optional.id='d-optional';
    add(optional,'p','接下来用 3 个问题推演案例，再选自测或口头复述。','d-note');
    draw();
  }
  const cases=['案例推演','换条件比较','排查错误','独立应用'];
  function casePage(){
    const index=run.plan?(run.blocks||0)+1:0;
    const exercise=unit.cases[index];
    const paper=add(root,'article','','d-paper d-session');
    add(paper,'small',index?'加时 '+index+' / '+run.plan+' · '+cases[index]+' · 30 分钟':'基础学习 2 / 3 · 案例推演 · 12 分钟');
    add(paper,'h1',exercise.title);
    add(paper,'p',exercise.example,'d-brief');
    add(paper,'p',index?'每问约 10 分钟。先独立推演 5 分钟，核对依据 2 分钟，再用 3 分钟改一个条件，写出你的变式。':'每问约 4 分钟。可以口述，也可以在这里写，草稿只留在本浏览器。','d-note');
    exercise.prompts.forEach(([prompt,reason],i)=>{
      const group=add(paper,'section','','d-task');
      const id='task-'+index+'-'+i;
      const label=add(group,'label',(i+1)+'．'+prompt);label.htmlFor=id;
      const field=add(group,'textarea');
      field.placeholder='可选，写下你的思路';field.id=id;field.rows=2;field.maxLength=2000;
      field.value=run.notes?.[id]||'';
      field.oninput=()=>{
        if(today()!==date)return;
        (run.notes??={})[id]=field.value;save();
      };
      reveal(group,'看推理过程',reason);
    });
    if(index){
      const last=index===run.plan;
      button(paper,last?'完成这组':'完成并继续下一组',()=>move(()=>{
        run.blocks=index;
        if(last)delete run.plan;
      })).id='d-block-done';
      if(!last)button(paper,'完成这组，今天到这里',()=>move(()=>{run.blocks=index;delete run.plan;}),'d-link');
      button(paper,'暂时收起，保留草稿',()=>move(()=>{delete run.plan;}),'d-link');
    }else{
      button(paper,'开始自测 · 3 题',()=>move(()=>{run.phase='quiz';})).id='d-check';
      button(paper,'改为口头复述',()=>move(()=>{run.phase='recall';}),'d-link').id='d-recall';
      button(paper,'回看图解',()=>move(()=>{run.phase='learn';run.frame=0;}),'d-link');
    }
  }
  function recall(){
    const paper=add(root,'article','','d-paper d-session');
    add(paper,'small','基础学习 3 / 3 · 口头复述 · 10 分钟');
    add(paper,'h1',unit.reflect);
    add(paper,'p','试着讲给一个刚接触这个问题的人听。先说原因，再举例，最后解释容易错在哪。');
    unit.steps.forEach((step,i)=>reveal(paper,(i+1)+'．'+step[3],unit.why[i]));
    button(paper,'完成学习',endLesson).id='d-recall-done';
    button(paper,'也想试试 3 道题',()=>move(()=>{run.phase='quiz';}),'d-link');
  }
  function extend(paper){
    const completed=run.blocks||0;
    if(completed)add(paper,'p','已完成 '+completed+' 组加时案例。','d-note');
    if(completed===3)return;
    const box=add(paper,'section','','d-extend');
    add(box,'b','有余力再学一会儿？');
    const missed=run.answers.some(x=>answered(x)&&x!==0);
    add(box,'p',completed===0&&(missed||hasMark(run))?'有疑问可以先回看，再用第一组练习换条件。':'每组约 30 分钟，随时可以结束。');
    const controls=add(box,'div','','d-lengths');
    for(let goal=completed+1;goal<=3;goal++){
      const extra=(goal-completed)*30;
      const b=button(controls,'＋'+extra+' 分钟',()=>openSession(()=>{run.plan=goal;}),'d-length');
      add(b,'small',cases[goal]);
      b.title='从「'+cases[completed+1]+'」学到「'+cases[goal]+'」';
    }
    add(box,'p','按顺序练习 '+cases.slice(completed+1).join(' → '),'d-note');
  }
  function quiz(){
    const paper=add(root,'article','','d-paper d-quiz d-session');
    add(paper,'small','基础学习 3 / 3 · 自测 · 10 分钟');
    add(paper,'h1','随堂自测 · 共 3 题');
    const status=add(paper,'p','','d-progress');status.setAttribute('role','status');
    const update=()=>{status.textContent='已答 '+count()+' / 3　·　'+(count()?'答完自动结束':'任选一题开始');};
    update();
    unit.qs.forEach((question,i)=>{
      const group=add(paper,'section','','d-question');
      add(group,'h2',(i+1)+'．'+question[0]);
      const choices=add(group,'div','','d-options');
      const feedback=add(group,'div');
      function revealAnswer(){
        const pick=run.answers[i];
        if(!answered(pick))return;
        for(const b of choices.children){
          const k=Number(b.dataset.key);
          b.disabled=true;
          b.classList.toggle('right',k===0);b.classList.toggle('wrong',pick===k&&k!==0);
          if(k===0||pick===k)b.firstChild.textContent=k===0?'✓':'×';
        }
        feedback.className='d-reason';feedback.setAttribute('role','status');
        add(feedback,'b',pick===0?'答对了':'看一下依据');add(feedback,'p',question[4]);
      }
      for(let pos=0;pos<3;pos++){
        const k=(pos+(run.order?.[i]??((run.offset||0)+i)))%3;
        const b=button(choices,'',()=>{
          if(today()!==date){show();return;}
          if(answered(run.answers[i]))return;
          run.answers[i]=k;run.last=i;
          if(count()===3){
            move(()=>{run.phase='done';delete run.skipped;delete run.extraQuiz;});
            return;
          }
          save();revealAnswer();update();
        },'d-option');
        b.dataset.key=k;add(b,'span','ABC'[pos]);add(b,'b',question[1+k]);
      }
      revealAnswer();
    });
    const actions=add(paper,'div','','d-actions');
    replay(actions);
    button(actions,'结束学习',endLesson,'d-link');
  }
  function finish(){
    const paper=add(root,'article','','d-paper d-finish');
    icon(paper,'check');
    add(paper,'div',dayLabel()+'　·　'+(run.exam?'第 1 周周考':unit.tag),'d-eyebrow');
    add(paper,'h1','今天已完成');
    if(run.exam){
      const r=storedExam();
      add(paper,'p','周考已交卷，答对 '+r.right+' / '+r.total+' 道计分题。'+(r.pass?'周考已通过，电脑实操另行安排。':'本次未通过，之后再复习。'));
      return;
    }
    button(paper,'接着做深度复习',()=>openSession(()=>{
      run.guide=StudyRoute.guide();run.guide.extra=true;run.frame=0;
    }));
    const score=run.answers.filter(x=>x===0).length;
    add(paper,'p',unit.recap);
    const summary=add(paper,'div','','d-reason');
    if(count()===3){
      const last=run.last??2;
      add(summary,'b',run.answers[last]===0?'第 '+(last+1)+' 题的依据':'第 '+(last+1)+' 题的答案　'+unit.qs[last][1]);
      add(summary,'p',unit.qs[last][4]);
    }else{
      add(summary,'b',count()?'已答 '+count()+' 题，未答的题不计分':'今天的关键问题');
      add(summary,'p',unit.reflect);
    }
    if(hasMark(run))add(paper,'p','下次日常学习先换个例子讲「'+unit.steps[run.revisit][3]+'」。','d-note');
    if(count()<3)button(paper,count()?'继续自测 · 剩 '+(3-count())+' 题':'随堂自测 · 共 3 题',()=>openSession(()=>{run.extraQuiz=true;}),'d-link').id='d-resume-test';
    replay(paper);
    extend(paper);
    const base=add(paper,'details');
    add(base,'summary','回看基础案例 · 3 问');
    const original=unit.cases[0];
    add(base,'p',original.example);
    original.prompts.forEach(([prompt,reason])=>reveal(base,prompt,reason));
    if(run.notes&&Object.values(run.notes).some(Boolean)){
      const notes=add(paper,'details');
      add(notes,'summary','回看我的案例草稿');
      unit.cases.forEach((c,n)=>c.prompts.forEach(([prompt],i)=>{
        const value=run.notes['task-'+n+'-'+i];
        if(!value)return;
        const entry=add(notes,'div','','d-review');
        add(entry,'b',prompt);add(entry,'p',value);
      }));
    }
    if(!count())return;
    const review=add(paper,'details');
    add(review,'summary','回看自测 · 答对 '+score+' / '+count());
    unit.qs.forEach((q,i)=>{
      if(!answered(run.answers[i]))return;
      const row=add(review,'div','','d-review');
      add(row,'b',(i+1)+'. '+q[0]);
      add(row,'p','你的选择　'+q[1+run.answers[i]]+(run.answers[i]===0?'　✓':''));
      if(run.answers[i]!==0)add(row,'p','正确答案　'+q[1]);
      add(row,'p',q[4]);
    });
  }
  // This is a voluntary stopwatch, independent of completion and scores.
  let timer=null;
  function tickTimer(){
    if(!timer)return;
    const t=timer;
    const now=Date.now();
    if(t.running&&t.last!==null)t.elapsed+=Math.max(0,now-t.last);
    t.last=t.running&&!document.hidden&&!$('today').hidden?now:null;
    const seconds=Math.floor(t.elapsed/1000);
    const clock=Math.floor(seconds/60)+':'+String(seconds%60).padStart(2,'0');
    t.label.textContent=clock+' / '+t.minutes+' 分钟'+(seconds>=t.minutes*60?' · 到时':'');
    t.button.textContent=t.running?'暂停计时':seconds?'继续计时':'开始计时';
  }
  function leaveTimer(){
    if(!timer)return;
    tickTimer();
    clearInterval(timer.interval);
    try{sessionStorage.setItem(timer.key,JSON.stringify({elapsed:timer.elapsed,running:timer.running}));}catch{}
    timer=null;
  }
  function mountTimer(){
    const paper=root.querySelector('.d-paper');
    if(!paper||paper.classList.contains('g-finished')||run.exam||reviewFrame!==null||paper.classList.contains('d-finish')||run.shortView==='done')return;
    const id=guided()?'guided':run.shortView?'short':run.plan?'block'+(run.blocks||0):'base';
    const key='flight.timer.'+date+'.'+id;
    let saved;
    try{saved=JSON.parse(sessionStorage.getItem(key));}catch{}
    const area=guided()?add(root,'details','','g-clock'):root;
    if(guided()){
      add(area,'summary','可选计时 · '+run.guide.n*30+' 分钟计划');
      area.open=!!saved?.running;
    }
    const bar=add(area,'div','','d-timer');
    if(!guided())root.insertBefore(bar,paper);
    const label=add(bar,'span');
    const toggle=button(bar,'开始计时',()=>{
      tickTimer();timer.running=!timer.running;tickTimer();
    },'d-link');
    timer={key,label,button:toggle,minutes:guided()?run.guide.n*30:run.shortView?5:30,last:null,
      elapsed:Number(saved?.elapsed)||0,running:!!saved?.running,interval:setInterval(tickTimer,1000)};
    tickTimer();
  }
  function render(){
    leaveTimer();
    stop();root.replaceChildren();
    const active=location.hash==='#session';
    if(guided()){
      unit=library[StudyRoute.topic(run)];
      window.DailyGuide({root,run,unit,date,dayLabel,add,button,save,move,openSession,learn});
    }else if(reviewFrame!==null)learn();
    else if(!run.exam&&run.shortView&&(active||run.shortView==='done'))quick();
    else if(!run.exam&&run.plan)casePage();
    else if(!run.exam&&run.extraQuiz)quiz();
    else if(run.phase==='done')finish();
    else if(!active||run.phase==='intro'||run.exam&&run.phase==='quiz')intro();
    else if(run.phase==='learn')learn();
    else if(run.phase==='case')casePage();
    else if(run.phase==='recall')recall();
    else quiz();
    mountTimer();
    const heading=root.querySelector('h1');heading.tabIndex=-1;
    if(active||reviewFrame!==null){heading.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
  }
  function show(){
    reviewFrame=null;
    load();
    if(location.hash==='#session'&&run.phase==='intro'&&!run.shortView){
      if(guided()||run.exam){run.phase=guided()?'guided':'learn';save();}
      else history.replaceState(null,'','#today');
    }
    render();
  }
  function refresh(){
    if(!$('today').hidden&&today()!==date)show();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?stop():refresh());
  addEventListener('hashchange',()=>{if(location.hash!=='#session')stop();});
  document.addEventListener('visibilitychange',tickTimer);
  addEventListener('hashchange',()=>{if($('today').hidden)leaveTimer();});
  addEventListener('pagehide',()=>{stop();leaveTimer();});
  addEventListener('storage',e=>{if((e.key===key||e.key==='exam_w1')&&!$('today').hidden)show();});
  motion.addEventListener('change',stop);
  function midnight(){
    setTimeout(()=>{refresh();midnight();},86400000-(Date.now()+28800000)%86400000+100);
  }
  midnight();
  return {show};
})();
