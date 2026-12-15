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
  function examToday(){
    const rec=storedExam(), time=Date.parse(rec?.t);
    return Number.isFinite(time)&&new Date(time+28800000).toISOString().slice(0,10)===date;
  }
  function load(){
    if(date===today()&&run&&volatile)return;
    date=today();
    const data=historyData();
    const saved=data[date];
    const exam=date>='2027-01-11'&&(!storedExam()?.pass||examToday());
    // Keep an explicitly marked step even when the learner closes before finishing.
    const days=Object.keys(data).filter(d=>d<date&&(data[d]?.phase==='done'||hasMark(data[d]))&&!data[d].exam&&library[data[d].topic]).sort();
    const previous=data[days.at(-1)];
    const focus=!exam&&hasMark(previous)?previous.revisit:null;
    const completed=days.filter(d=>!hasMark(data[d])).length;
    const topic=exam?4:focus!==null?previous.topic:completed%library.length;
    run=saved?.exam===exam&&library[saved.topic]&&Array.isArray(saved.answers)?saved:{
      topic,exam,focus,phase:'intro',frame:focus??0,q:0,answers:[],order:Array.from({length:3},()=>Math.floor(Math.random()*3))
    };
    if(exam&&examToday())run.phase='done';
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
  function rail(parent,pos){
    const steps=add(parent,'ol','','d-rail');
    steps.setAttribute('aria-label','今天的顺序');
    ['图解学习',run.exam?'第 1 周周考':'随堂答题','今日完成'].forEach((v,i)=>{
      const item=add(steps,'li','',i<pos?'done':i===pos?'active':'');
      if(i===pos)item.setAttribute('aria-current','step');
      icon(item,i<pos?'check':['book','pen','check'][i]);
      const group=add(item,'div');add(group,'b',v);
      add(group,'small',[pos>0?'已读完':'分 3 步讲',run.exam?'正式周考':pos===2?'已答完':'选做 3 题',run.exam?'交卷后结束':'可直接结束'][i]);
    });
  }
  function intro(){
    const started=run.phase!=='intro',quiz=run.phase==='quiz';
    const hero=add(root,'div','','d-cover');
    const copy=add(hero,'div','','d-copy');
    add(copy,'div',dayLabel()+'　·　'+(run.exam?'第 1 周复盘':run.focus!=null?'回到上次的疑问':'每日一课'),'d-eyebrow');
    add(copy,'h1',run.exam?'第 1 周 · 周考前回顾':unit.title);
    add(copy,'p',run.exam?'先用一张动态图回顾报错位置，再完成原来的周考。':run.focus!=null?'先换个例子讲「'+unit.steps[run.focus][3]+'」。':unit.lead);
    const btn=button(copy,!started?'开始学习':quiz?'继续答题':'继续学习',()=>{
      if(today()!==date){show();return;}
      if(!started){run.phase='learn';save();}
      if(quiz&&run.exam){location.assign('exam.html?from=daily');return;}
      location.hash='session';
    });
    btn.id='begin';
    rail(root,quiz?1:0);
    add(root,'p',started?(quiz?(run.exam?'回到周考':'已答 '+run.answers.length+' / 3 题，今天可以接着答。'):'已读到第 '+(run.frame+1)+' 步，点上方按钮继续。'):'每天一课，进度保存在当前浏览器。','d-note');
  }
  function top(label,number){
    const bar=add(root,'div','','d-top');
    const back=add(bar,'a','‹  返回今天');back.href='#today';
    if(reviewFrame!==null){
      back.textContent=run.phase==='done'?'‹  回到完成页':'‹  回到答题';
      back.onclick=e=>{e.preventDefault();reviewFrame=null;render();};
    }
    add(bar,'b',label+'　'+number+' / 3');
    const track=add(root,'div','','d-track');
    for(let i=0;i<3;i++)add(track,'span','',i<number?'fill':'');
  }
  function explain(i){
    const extra=$('d-extra');
    extra.replaceChildren();
    if(run.focus===i){
      add(extra,'small','上次标记的地方 · 换个例子');
      add(extra,'p',unit.again[i]);
    }
    const help=add(extra,'details');
    add(help,'summary','换个讲法');
    help.querySelector('summary').addEventListener('click',stop);
    add(help,'p',unit.why[i]);
    if(!run.exam){
      const mark=button(help,'',()=>{
        if(today()!==date){show();return;}
        if(run.revisit===i)delete run.revisit;
        else run.revisit=i;
        save();label();
      },'d-link');
      function label(){
        const selected=run.revisit===i;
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
    move(()=>{run.skipped=true;run.phase='done';});
  }
  function draw(){
    const i=currentFrame(), step=unit.steps[i],paths=run.topic===0;
    const chart=$('d-chart');chart.replaceChildren();
    add(chart,'small',unit.env);
    const input=add(chart,'div','','d-input');
    if(paths||run.topic===3){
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
    $('d-next').textContent=i<2?'下一步':reviewing?(run.phase==='done'?'回到完成页':'回到答题'):run.exam?'开始周考':'完成学习';
    $('d-optional').hidden=reviewing||i!==2||run.exam;
    root.querySelector('.d-top b').textContent='图解学习　'+(i+1)+' / 3';
    root.querySelectorAll('.d-track span').forEach((x,j)=>x.classList.toggle('fill',j<=i));
    if(i===2||interval===null)stop();
  }
  function frame(n){
    if(today()!==date){show();return;}
    if(reviewFrame!==null){reviewFrame=n;draw();return;}
    run.frame=n;save();
    if(run.phase!=='learn'){render();return;}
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
      endLesson();
    }).id='d-next';
    const optional=add(wrap,'div','','d-actions');optional.id='d-optional';
    button(optional,'想试一试？开始答题（选做 3 题）',()=>move(()=>{run.phase='quiz';}),'d-link');
    draw();
  }
  function quiz(){
    const i=run.q,question=unit.qs[i],answered=run.answers.length>i;
    top('随堂答题',i+1);
    const paper=add(root,'article','','d-paper d-quiz');
    add(paper,'small',unit.tag+'　·　单选');
    add(paper,'h1',question[0]);
    const choices=add(paper,'div','','d-options');
    for(let pos=0;pos<3;pos++){
      const k=(pos+(run.order?.[i]??(run.offset+i)))%3;
      const b=button(choices,'',()=>move(()=>{
        if(run.answers.length!==i)return;
        run.answers.push(k);
        if(i===2)run.phase='done';
      }),'d-option');
      const selected=run.answers[i]===k;
      add(b,'span',answered&&k===0?'✓':answered&&selected?'×':'ABC'[pos]);
      add(b,'b',question[1+k]);
      if(answered){b.disabled=true;b.classList.toggle('right',k===0);b.classList.toggle('wrong',selected&&k!==0);}
    }
    if(answered){
      const note=add(paper,'div','','d-reason');
      add(note,'b',run.answers[i]===0?'答对了':'看一下依据');add(note,'p',question[4]);
      button(paper,'下一题',()=>move(()=>{run.q++;})).id='d-more';
    }else add(paper,'p',i===2?'选完这一题，今天的学习就结束了。':'点选后立即核对。','d-note');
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
    const score=run.answers.filter(x=>x===0).length;
    add(paper,'p',unit.recap);
    const summary=add(paper,'div','','d-reason');
    if(run.answers.length===3){
      add(summary,'b',run.answers[2]===0?'最后一题的依据':'最后一题的答案　'+unit.qs[2][1]);
      add(summary,'p',unit.qs[2][4]);
    }else{
      add(summary,'b','可以试着用自己的话讲讲，不用提交');
      add(summary,'p',unit.reflect);
    }
    if(hasMark(run))add(paper,'p','下次日常学习先换个例子讲「'+unit.steps[run.revisit][3]+'」。','d-note');
    replay(paper);
    if(!run.answers.length)return;
    const review=add(paper,'details');
    add(review,'summary','回看选做题 · 答对 '+score+' / '+run.answers.length);
    unit.qs.slice(0,run.answers.length).forEach((q,i)=>{
      const row=add(review,'div','','d-review');
      add(row,'b',(i+1)+'. '+q[0]);
      add(row,'p','你的选择　'+q[1+run.answers[i]]+(run.answers[i]===0?'　✓':''));
      if(run.answers[i]!==0)add(row,'p','正确答案　'+q[1]);
      add(row,'p',q[4]);
    });
  }
  function render(){
    stop();root.replaceChildren();
    const active=location.hash==='#session';
    if(reviewFrame!==null)learn();
    else if(run.phase==='done')finish();
    else if(!active||run.phase==='intro'||run.exam&&run.phase==='quiz')intro();
    else if(run.phase==='learn')learn();
    else quiz();
    const heading=root.querySelector('h1');heading.tabIndex=-1;
    if(active||reviewFrame!==null){heading.focus({preventScroll:true});window.scrollTo({top:0,behavior:'instant'});}
  }
  function show(){
    reviewFrame=null;
    load();
    if(location.hash==='#session'&&run.phase==='intro')history.replaceState(null,'','#today');
    render();
  }
  function refresh(){
    if(!$('today').hidden&&today()!==date)show();
  }
  document.addEventListener('visibilitychange',()=>document.hidden?stop():refresh());
  addEventListener('hashchange',()=>{if(location.hash!=='#session')stop();});
  addEventListener('pagehide',stop);
  addEventListener('storage',e=>{if((e.key===key||e.key==='exam_w1')&&!$('today').hidden)show();});
  motion.addEventListener('change',stop);
  function midnight(){
    setTimeout(()=>{refresh();midnight();},86400000-(Date.now()+28800000)%86400000+100);
  }
  midnight();
  return {show};
})();
