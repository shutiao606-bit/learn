(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const read = key => {
    try { return JSON.parse(localStorage.getItem(key)); } catch { return null; }
  };
  function save(key, value) {
    try { localStorage.setItem(key, JSON.stringify(value)); return true; }
    catch { return false; }
  }
  const cards = [...document.querySelectorAll('.lessons a')];
  const checks = ['判断路径所在系统，区分绝对路径与相对路径','独立进入指定目录，列出文件并确认位置','能说明三类报错分别发生在哪一步'];
  const sheet = $('sheet'), box = $('content');
  function node(type, text, cls) {
    const el = document.createElement(type);
    el.textContent = text;
    if (cls) el.className = cls;
    box.append(el);
    return el;
  }
  function action(text, fn, cls='primary') {
    const b = node('button',text,cls);
    b.onclick = fn;
    return b;
  }
  function show(title) {
    $('title').textContent = title;
    box.replaceChildren();
    if (!sheet.open) sheet.showModal();
    sheet.scrollTop = 0;
    $('close').focus({preventScroll:true});
  }
  $('close').onclick = () => sheet.close();
  const today = Practice.day;
  const theoryCards = cards.filter(a=>a.getAttribute('href')!=='w1e.html' && a.getAttribute('href')!=='exam.html');
  for(const a of theoryCards)a.addEventListener('click',()=>save('flight.studyStart',fileOf(a)));
  const focusKey = 'flight.studyStart';
  const fileOf = a => a.getAttribute('href');
  const to = url => () => location.assign(url);
  function choose(value) {
    if(value==='paths')save('flight.lightDay',today());
    if (!save(focusKey,value)) {
      $('title').textContent='浏览器无法保存起点，请从「课程」直接打开';
      return;
    }
    sheet.close();
    $('schedule').open=true;
    if(location.hash!=='#cards')location.hash='cards';
    requestAnimationFrame(()=>$('formal').scrollIntoView());
    refresh();
  }
  $('resume').onclick=()=>save(focusKey,$('resume').getAttribute('href').split('#')[0]);
  $('adjust').onclick=()=>{
    show('从哪里接着学？');
    node('p','这里只调整正式课程。原有作答、周考和实操记录都会保留。','note');
    action('从第一张卡按顺序读',()=>choose('w1a.html'),'choice');
    const last=read('flight.resume');
    const card=theoryCards.find(a=>fileOf(a)===last?.file);
    if(card) action('从上次读的「'+card.querySelector('b').textContent+'」接着学',()=>choose(last.file),'choice');
    action('已读过课程，做一次路径热身',()=>choose('paths'),'choice');
    action('已读完，接着周考或上机',()=>choose('main'),'choice');
    node('p','若在其他设备考过，可在「课程」中直接打开电脑实操。这里不会替你补记通过。','note');
  };
  function displayList(id,lines){
    $(id).replaceChildren(...lines.map(t=>{
      const li=document.createElement('li');
      li.textContent=t;
      return li;
    }));
  }
  function verification(){
    show('核对前准备');
    checks.forEach(t=>node('p','· '+t));
    node('p','回到学习对话，说明实际做了什么、看到什么、怎样确认结果。隐去个人信息。','note');
    action('修改自查记录',()=> $('lab').click(),'choice');
  }
  function refresh(){
    const recent=(Journey.records()||[]).filter(x=>Journey.valid(x?.skill)&&Journey.validRun(x.run)).sort((a,b)=>b.date.localeCompare(a.date));
    const resume=$('last-practice');
    resume.hidden=!recent.length;
    if(recent.length){
      const last=recent[0], cause=last.run.cause;
      resume.textContent='上次练习 · '+Journey.skills[last.skill][0]+'　'+(cause?'卡点在'+Journey.causes[cause]:Journey.levels[last.run.help])+'　查看记录 →';
    }
    const mark=read('flight.resume');
    const last=theoryCards.find(a=>fileOf(a)===mark?.file);
    $('resume').hidden=!last;
    if(last){
      $('resume').href=fileOf(last)+(mark.id?'#'+encodeURIComponent(mark.id):'');
      $('resume').textContent='上次读到　'+last.querySelector('b').textContent+(mark.name?' · '+mark.name:'');
    }
    for(const a of cards){
      if(fileOf(a)==='exam.html') continue;
      try { a.querySelector('em').textContent=localStorage.getItem('done_'+fileOf(a))?'已答':''; } catch {}
    }
    const exam=read('exam_w1'), pass=exam?.pass===true, retry=exam?.pass===false;
    const lab=read('flight.lab1')||[];
    const checked=checks.filter((_,i)=>lab[i]===true).length;
    const complete=checked===checks.length;
    $('theory').textContent=pass?'已通过':retry?'待重考':'';
    const amount=Practice.summary().due.length;
    $('due').textContent=amount?'今日待复习 '+amount+' 题':'';
    const startAt=read(focusKey), date=today();
    const course=theoryCards.find(a=>fileOf(a)===startAt);
    const winter=date>='2026-12-12'&&date<'2027-01-11';
    const light=(startAt==='paths'&&read('flight.lightDay')===date)||(winter&&!pass&&!retry&&!course&&startAt!=='main');
    const warmed=read('flight.paths')===date;
    const phase=course||light?0:!pass?1:complete?3:2;
    const pos=theoryCards.indexOf(course)+1;
    const stages=[
      [course?'按顺序读基础课':light?'复习路径转换':'回顾基础课',course?'第 '+pos+' 张，共 7 张':light?(warmed?'今天已热身':'手机 · 可选热身'):'学过的卡片不用重读'],
      ['参加第 1 周周考',pass?'已通过':retry?'回看错题，再考一次':'必会全对，总分至少 80%'],
      ['在电脑上独立操作',complete?'已自查，等待核验':checked?'已自查 '+checked+' / 3 项':'找到文件并确认位置，再做自查'],
      ['和老师核对结果','核验后再进入下一周']
    ];
    $('stages').replaceChildren(...stages.map(([name,desc],i)=>{
      const li=document.createElement('li');
      if(i===phase)li.setAttribute('aria-current','step');
      li.innerHTML='<span></span><div><b></b><small></small></div>';
      li.querySelector('span').textContent=i+1;
      li.querySelector('b').textContent=name;
      li.querySelector('small').textContent=desc;
      if(i===phase){
        const tag=document.createElement('em');
        tag.textContent=light&&warmed?'已热身':'当前';
        li.append(tag);
      }
      return li;
    }));
    function guide(title,label,hint,cta,fn,steps,end){
      $('season').textContent='第 1 周　·　第 '+(phase+1)+' 步 / 4';
      $('device').textContent=label;
      $('headline').textContent=title;
      $('hint').textContent=hint;
      $('formalBegin').textContent=cta;
      $('formalBegin').onclick=fn;
      displayList('steps',steps);
      $('finish-note').textContent=end;
    }
    $('plan-title').textContent='这次怎么做';
    if(course){
      const resume=course===last&&mark.id;
      guide(course.querySelector('b').textContent,'手机 · 第 '+pos+' / 7 张',
        '一次只读这一张。读完后，用卡片底部的按钮继续。',resume?'接着读':'打开这张卡',
        to(fileOf(course)+(resume?'#'+encodeURIComponent(mark.id):'')),
        ['先读一个小节，弄清它解决什么问题。','合上讲解，用自己的话复述一个例子。','尝试卡片里的题，卡住再查原文。'],
        pos===7?'这张是考前复盘，之后再参加周考。':'下一张是「'+theoryCards[pos].querySelector('b').textContent+'」。');
    }else if(light){
      const next=pass?(complete?'核对结果':'上机练习'):'第 1 周周考';
      if(warmed){
        $('plan-title').textContent='下次怎么接着学';
        guide('今天的热身完成了','可在这里停下','下次正式学习从「'+next+'」接着走。','查看下次安排',()=>{
          show('下次从「'+next+'」继续');
          node('p','今天可以停在这里。热身只记录练习，周考和上机单独核对。');
          action('今天到这里',()=>sheet.close());
          action('我有时间，切回正式学习',()=>choose('main'),'choice');
        },['说说盘符和分隔符是怎么变的。','换一个文件名，想一想路径会怎么写。','需要时到「成长」查看上次的判断依据。'],
        winter?'1 月 11 日起，默认显示正式学习安排。':'已学过的内容不用从头再来。');
      }else guide('今天练路径转换','手机 · 约 5 分钟','看同一份文件在 Windows 和 WSL 里怎么写。','开始路径热身',to('studio.html#start'),
        ['先读一遍文件在 Windows 里的位置。','选出盘符在 WSL 里的写法。','看完路径变化，自己说一遍转换规则。'],
        winter?'做完一题就可以停。1 月 11 日起默认接回正式学习。':'只做一题就够了，热身不计入周考。');
    }else if(!pass){
      guide(retry?'再试一次第 1 周周考':'先完成第 1 周周考','手机或电脑',
        retry?'先想想上次卡在哪一步，再独立完成整份试卷。':'这一轮只考概念。交卷后再看讲解和下一步。',retry?'重新参加周考':'进入周考',to('exam.html'),
        ['先看通过条件，再逐题独立作答。','答完点「交卷」，核对必会题与总分。','通过后再上机，没通过就先看错题讲解。'],
        '已有学习记录可以继续用，不必重答整套课程卡。');
    }else if(!complete){
      guide('动手找到练习文件','电脑 · 实操','周考已通过。从另一个目录出发，找到一份已有的练习文件。','打开电脑实操',to('w1e.html'),
        ['先说清目标、所在系统和成功标志。','自己选步骤，找到文件并确认位置。','解释自己的判断，点实操卡末尾的「自查」。'],
        '允许查笔记。模拟终端练习不计作独立上机。');
    }else{
      guide('和老师核对实操','回到学习对话','周考已通过，实操已自查。接下来请老师核对你的实际操作。','查看核对清单',verification,['选一段真实的操作记录。','用自己的话解释目标、步骤和结果。','把脱敏后的证据发到学习对话中。'],'自查不会自动开启下一周。');
    }
  }
  $('lab').onclick = () => {
    show('第 1 周 · 电脑实操');
    node('p','亲手完成后再勾选。记录只保存在此浏览器，自查不代替老师验收。','note');
    const old = read('flight.lab1') || [];
    const items = checks.map((t,i)=>{
      const label = node('label',t);
      const input = document.createElement('input');
      input.type = 'checkbox';
      input.checked = old[i] === true;
      label.prepend(input);
      return input;
    });
    node('a','查看实操卡 →').href='w1e.html';
    action('保存自查',()=>{
      if (!save('flight.lab1',items.map(el=>el.checked))) { $('title').textContent='浏览器无法保存，请检查存储设置';return; }
      if(read('exam_w1')?.pass===true)save(focusKey,'main');
      refresh();sheet.close();
    });
  };
  function start() {
    const pool = window.QUIZ.filter(q=>q.type==='choice');
    const ids = Practice.pick(pool);
    const round=ids.map(id=>pool.find(q=>q.id===id));
    const misses=[];
    function question(i){
      const item=round[i];
      show('热身 '+(i+1)+' / 3　·　'+({s:'必会',a:'该懂',b:'知道'})[item.lv]);
      node('h2',item.q);
      const options=item.options.map((opt,n)=>action(String.fromCharCode(65+n)+'　'+opt,()=>{
        if(retry(n,n===item.answer))return;
        reveal(n);
      },'choice'));
      const clue=node('div','');
      const retry=Journey.retry(clue,options,'先找出题目给了哪些事实，再排除没有依据的说法。',reveal);
      function reveal(n){
        clue.replaceChildren();
        options.forEach(b=>b.disabled=true);
        const ok=n===item.answer;
        if(!ok||clue.dataset.retried)misses.push(item);
        if(!ok)options[n].classList.add('incorrect');
        options[item.answer].classList.add('correct');
        node('p',(ok?'答对了。':'正确选项是 '+String.fromCharCode(65+item.answer)+'。')+item.why);
        window.FlightTutor?.question(box,item);
        action(i===2?'查看结果':'下一题 →',()=>i===2?finish():question(i+1)).focus();
      }
    }
    function finish(){
      const score=3-misses.length;
      const stored=Practice.record(ids,misses.map(q=>q.id));
      const saved=save('flight.quick',{date:today(),score,ids}) && stored;
      show('热身完成');
      node('h2','首次答对 '+score+' / 3 题');
      node('p',saved?'这次成绩只保存在本机，不计入周考。':'浏览器未保存这次练习，不影响周考。','note');
      misses.forEach(q=>node('p',q.q+'\n'+q.why));
      action('结束热身',()=>sheet.close());
      action('再练一组',start,'choice');
      refresh();
    }
    question(0);
  }
  $('quick').onclick=start;
  function nav(){
    const hash=location.hash;
    const tab=['#cards','#route','#verify'].includes(hash)?'cards':['#tools','#warmup'].includes(hash)?'tools':'today';
    $('today').hidden=tab!=='today';
    if(tab==='today')window.Daily?.show();
    $('library').hidden=tab!=='cards';
    $('extras').hidden=tab!=='tools';
    for(const a of document.querySelectorAll('.mast nav a')){
      if(a.hash==='#'+tab)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    }
    if(hash==='#self'&&!sheet.open)$('lab').click();
    if(hash==='#warmup'&&!sheet.open)start();
    if(hash==='#verify'){
      $('schedule').open=true;
      refresh();
      const lab=read('flight.lab1');
      if(!sheet.open&&today()>='2027-01-11'&&read('exam_w1')?.pass===true&&checks.every((_,i)=>lab?.[i]===true))verification();
      else if(!sheet.open)$('schedule').scrollIntoView();
      return;
    }
    if(hash==='#route')$('route').scrollIntoView();else window.scrollTo({top:0,behavior:'instant'});
  }
  sheet.addEventListener('close',()=>{
    if(location.hash==='#verify'){history.replaceState(null,'',location.pathname+'#cards');nav();$('schedule').scrollIntoView();return;}
    if(['#self','#warmup'].includes(location.hash)){history.replaceState(null,'',location.pathname+'#today');nav();}
  });
  addEventListener('hashchange',nav);
  addEventListener('pageshow',e=>{if(e.persisted)nav();});
  addEventListener('pageshow',refresh);
  addEventListener('storage',refresh);
  document.addEventListener('visibilitychange',()=>{if(!document.hidden&&!sheet.open)refresh();});
  refresh();nav();
})();
