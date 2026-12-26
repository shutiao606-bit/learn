// Guided daily review. A completed phone exercise never writes a formal score.
window.DailyGuide=({root,run:r,unit:u,date,dayLabel,add,button,save,move,openSession,learn})=>{
  const route=StudyRoute,g=r.guide,n=route.block(g),part=g.at%5,life=g.life;
  const decision=StudyLab.decisions[n];
  const done=r.phase==='done'&&!g.extra, fresh=r.phase==='intro';
  const active=location.hash==='#session';
  const blockName=i=>life?route.life[i]:DayLessons[route.sequence(r)[i]].tag;
  const primary=(box,label,act)=>button(box,label,act,'d-primary');
  const alt=(box,label,act)=>button(box,label,act,'d-link');
  function store(){
    if(Practice.day()===date)save();
  }
  function fold(box,label,cls='g-fold'){
    const d=add(box,'details','',cls);add(d,'summary',label);return d;
  }
  function nav(){
    const bar=add(root,'div','','d-top g-bar');
    add(bar,'a','‹ 今天').href='#today';
    add(bar,'b',route.step(g));
    const track=add(root,'div','','d-track g-track');
    for(let i=0;i<5;i++)add(track,'span','',i<=part?'fill':'');
  }
  function next(){
    move(()=>{
      if(part===4&&n+1===g.n){
        r.phase='done';delete g.extra;
      }else{
        g.at++;r.frame=0;
      }
    });
  }
  function back(){
    if(g.at===0){location.hash='today';return;}
    move(()=>{g.at--;r.frame=g.at%5===0?2:0;});
  }
  function action(box,label,act=next){
    const row=add(box,'div','','g-action');
    const b=primary(row,label,act);b.id='g-next';
    if(g.at>0)alt(row,'上一步',back);
    return b;
  }
  function note(box,id,label){
    const field=add(box,'textarea');
    field.rows=2;field.maxLength=1200;field.value=g.notes[id]||'';
    field.setAttribute('aria-label',label);
    field.placeholder='可直接口述，或在这里写下想法';
    field.oninput=()=>{g.notes[id]=field.value;store();};
    return field;
  }
  function begin(){
    openSession(()=>{if(fresh)r.phase='guided';});
  }
  function home(){
    const cover=add(root,'div','','d-cover g-cover');
    const copy=add(cover,'div','','d-copy');
    add(copy,'div',dayLabel()+'　·　'+(life?'生活决策':'第 1 周复习')+'　/　'+g.n*30+' 分钟计划','d-eyebrow');
    add(copy,'h1',route.title(r));
    add(copy,'p',fresh?route.goal(r):(r.continued?'接上次　':'上次停在　')+route.step(g));
    primary(copy,fresh?'开始学习':'继续学习',begin).id='begin';
    add(copy,'p',fresh?(life?'第一步，读一段出行情境。':r.focus!=null?'先回看你标记过的疑问。':'第一步，跟着图解看一个例子。'):'从这里接着做，前面的步骤已保留。','g-first');
    const card=add(root,'section','','g-plan');
    add(card,'h2',fresh?'今天按这个顺序学':'今天的进度');
    const list=add(card,'ol');
    for(let i=0;i<g.n;i++){
      const row=add(list,'li','',i===n?'current':i<n?'past':'');
      add(row,'span',i<n?'✓':String(i+1).padStart(2,'0'));
      const detail=add(row,'div');
      add(detail,'b',blockName(i));
      add(detail,'small',i<n?'已完成':i===n&&!fresh?route.part(g)+' · 第 '+(part+1)+' 步':life?StudyLab.decisions[i].title:DayLessons[route.sequence(r)[i]].reflect);
    }
    add(card,'p',life?'读情境 → 比较 → 调参数 → 做决定 → 复述':'看图 → 跟练 → 模拟验证 → 独立排错 → 复述','g-flow');
    const settings=fold(root,fresh?(life?'调整时长或切回专业复习':g.n===1?'调整时长或换生活案例':'今天忙？改成 30 分钟，或换生活案例'):'调整今天的学习时长','g-settings');
    if(location.hash==='#settings'){settings.open=true;root.insertBefore(settings,card);}
    add(settings,'p','每组包含 5 步，时间按计划预留。学得快可以继续加练，随时能停。');
    const choices=add(settings,'div','','g-lengths');
    for(let i=1;i<=4;i++){
      const pick=button(choices,i*30+' 分钟',()=>move(()=>{g.n=i;}),'g-pick');
      pick.setAttribute('aria-pressed',String(i===g.n));
      pick.disabled=i<n+1;
    }
    if(fresh)alt(settings,life?'切回专业复习':'今天换成生活决策练习',()=>move(()=>{g.life=!life;}));
    if(!life){
      const link=add(settings,'a','选听互动课堂 · 同名文件为什么读到不同的数？');link.href='classroom.html#today';
    }
    add(root,'p','进度和草稿仅存本浏览器。'+(date<'2027-01-11'?'到 1 月 10 日只复习，1 月 11 日接续周考。':''),'d-note');
  }
  function sheet(label,title){
    nav();
    const box=add(root,'article','','d-paper d-session g-sheet');
    add(box,'small',label+'　·　'+(n+1)+' / '+g.n+' 组');
    add(box,'h1',title);return box;
  }
  function guidedCase(independent){
    const index=(independent?2:0)+route.variant(r,n);
    const exercise=life?{title:independent?'条件变了，你怎么选？':'先算清这笔时间账',example:independent?decision.change:decision.example,
      prompts:independent?decision.solo:decision.guided}:u.cases[index];
    const box=sheet(route.part(g),exercise.title);
    add(box,'p',exercise.example,'d-brief');
    add(box,'p',independent?'先自己给出判断和理由，再核对。可以口述。':'一次想一个问题。先说出你的判断，再看推理。','g-tip');
    const key='case'+g.at;
    const at=g.checks[key]||0;
    exercise.prompts.forEach(([q,why],i)=>{
      if(i>at)return;
      if(i<at){
        const line=fold(box,'✓ '+q);
        if(g.notes[key+i])add(line,'p',g.notes[key+i],'g-own');
        add(line,'p',why);return;
      }
      const group=add(box,'section','','d-task');
      const label=add(group,'label',(i+1)+' / 3　'+q);label.htmlFor='g-draft';
      note(group,key+i,q).id=label.htmlFor;
      const revealed=!!g.checks[key+'open'+i];
      if(!revealed){
        action(box,'想好了，核对思路',()=>move(()=>{g.checks[key+'open'+i]=true;}));
      }else{
        add(group,'p',why,'g-answer');
        action(box,i===2?(independent?'开始自测与复述':'去动手验证'):'继续第 '+(i+2)+' 问',()=>{
          if(i===2)next();else move(()=>{g.checks[key]=i+1;});
        });
      }
    });
  }
  function lab(){
    const pair=StudyLab.missions[route.topic(r)];
    const state=g.labs[n]??={m:0,i:0,tries:0,miss:0};
    const [title,scene,how,sequence]=pair[state.m];
    const box=sheet('手机模拟 '+(state.m+1)+' / 2',title);
    add(box,'p',scene,'d-brief');
    add(box,'p',how,'g-tip');
    if(state.i){
      const log=add(box,'div','','g-log');
      sequence.slice(0,state.i).forEach((s,i)=>{
        if(i===state.i-1){add(log,'small','刚才选择　'+s.good);add(log,'strong',s.result);}
        else {const d=fold(log,s.good);add(d,'p',s.result);}
      });
    }
    const q=sequence[state.i];
    if(!q){
      action(box,state.m===0?'换个情境，独立试一次':'去独立分析',()=>{
        if(state.m===1)next();
        else move(()=>{state.m=1;state.i=0;});
      });
      return;
    }
    add(box,'h2',(state.i+1)+' / '+sequence.length+'　'+q.prompt);
    const group=add(box,'div','','g-options');
    const feedback=add(box,'p','','g-feedback');
    feedback.setAttribute('role','status');
    const list=[[q.good,null],[q.pairs[0],q.pairs[1]],[q.pairs[2],q.pairs[3]]];
    const off=(state.i+n+state.m+Number(date.slice(-2)))%3;
    for(let pos=0;pos<3;pos++){
      const [label,why]=list[(pos+off)%3];
      const b=button(group,label,()=>{
        if(why){
          if(state.last!==label){state.tries++;state.miss++;state.last=label;store();}
          group.querySelectorAll('button').forEach(btn=>btn.classList.toggle('g-miss',btn===b));
          feedback.textContent=why+(state.tries>=2?' 换个角度，试试「'+q.good+'」，看它会产生什么结果。':' 再试一次。');
        }else move(()=>{state.i++;state.tries=0;state.last='';});
      },'g-choice');
    }
    alt(box,'上一步',back);
    add(box,'small','只在页面里模拟，不会操作真实设备。');
  }
  function slider(){
    const [label,min,max,start,target,task,result]=decision.slider;
    const box=sheet('动手验证',decision.title);
    add(box,'p',decision.example,'d-brief');
    add(box,'h2',task);
    const field=add(box,'label','','g-range');
    const caption=add(field,'b');
    const range=add(field,'input');range.type='range';range.min=min;range.max=max;range.step=1;
    range.value=g.labs[n]?.value??start;range.setAttribute('aria-label',label);
    const out=add(box,'p','','g-answer');out.setAttribute('aria-live','polite');
    const b=action(box,'去独立决策');
    function update(){
      const x=Number(range.value);
      caption.textContent=label+'　'+x;
      out.textContent=result(x)+(x===target?'。条件成立。':'。再调'+(x<target?'大':'小')+'一点。');
      b.disabled=x!==target;
    }
    range.oninput=()=>{g.labs[n]={value:Number(range.value)};update();store();};
    update();
  }
  function transfer(){
    g.seed??=r.continued||date;
    const [title,scene,prompt,answer,hint,diagnose]=StudyLab.transfer(route.topic(r),g.seed);
    const box=sheet('独立排错 · 不看选项',title);
    add(box,'p',scene,'d-brief');
    const id='try'+n;
    const state=g.checks[id]??={attempts:0};
    const form=add(box,'form','','d-task');
    const label=add(form,'label',prompt);label.htmlFor='g-test';
    const field=add(form,'input');field.id='g-test';field.maxLength=180;field.autocomplete='off';
    field.spellcheck=false;field.autocapitalize='off';field.value=g.notes[id]||'';
    if(route.topic(r)>=4)field.inputMode='numeric';
    const status=add(form,'p','','g-feedback');status.setAttribute('role','status');
    function normalize(x){
      const value=x.trim().replace(/[①②③④]/g,c=>'①②③④'.indexOf(c)+1).replace(/[０-９]/g,c=>String.fromCharCode(c.charCodeAt(0)-65248)).replace(/\s+/g,' ').replace(/\/+/g,'/');
      return [1,2].includes(route.topic(r))?value.replace(/\/$/,''):value;
    }
    function check(){
      const value=normalize(field.value);
      if(!value){status.textContent='先写下一个判断，也可以展开提示。';return;}
      if(value===answer||([4,6].includes(route.topic(r))&&value==='第'+answer+'行')){
        move(()=>{state.passed=true;});
      }else{
        if(state.last!==value){state.last=value;state.attempts++;store();}
        status.textContent=diagnose(value);
        if(state.attempts>=2)help.open=true;
      }
    }
    field.oninput=()=>{g.notes[id]=field.value;status.textContent='';store();};
    form.onsubmit=e=>{e.preventDefault();if(!state.passed)check();};
    if(state.passed){
      field.readOnly=true;
      status.textContent='这一次核对一致。'+hint;
      action(box,'换一个案例再试',()=>move(()=>{state.done=true;}));
      return;
    }
    action(box,'验证我的判断',check);
    const help=fold(box,'卡住了，看一条提示');
    add(help,'p',hint);
    const answerBox=fold(help,'想过以后，再对照写法');
    add(answerBox,'p',answer,'d-brief');
    alt(answerBox,'已口述核对，继续练习',()=>move(()=>{state.done=true;state.assisted=true;}));
    add(box,'small','仅比较本题的写法，不执行输入内容。');
  }
  function review(){
    const tests=life?[decision.test]:u.qs;
    const picks=g.picks[n]??=[];
    const idx=g.checks['q'+n]||0;
    if(idx<tests.length){
      const [question,right,b,c,why]=tests[idx];
      const box=sheet('随堂自测 '+(idx+1)+' / '+tests.length,question);
      const group=add(box,'div','','g-options');
      const answered=picks[idx]!==undefined;
      for(let pos=0;pos<3;pos++){
        const k=(pos+r.order[idx]+n)%3;
        const chosen=picks[idx]===k;
        const choice=button(group,(answered?(k===0?'✓ ':chosen?'× ':''):'')+[right,b,c][k],()=>{
          move(()=>{picks[idx]=k;});
        },'g-choice'+(answered?(k===0?' g-right':chosen?' g-miss':''):''));
        choice.disabled=answered;
      }
      if(answered){
        add(box,'p',(picks[idx]===0?'判断正确。':'再看依据。')+why,'g-answer');
        action(box,idx+1<tests.length?'下一题':'试着讲清楚',()=>move(()=>{g.checks['q'+n]=idx+1;}));
      }else alt(box,'上一步',back);
      return;
    }
    const box=sheet('用自己的话讲',life?decision.title:u.reflect);
    add(box,'p',life?'说说你的选择、依据和会让你改选的条件。':'把刚才的情境讲给一个没看过题的人。先说目的，再说关键证据和验证方法。');
    const task=add(box,'div','','d-task');note(task,'talk'+n,'我的复述');
    if(!g.checks['explain'+n]){
      action(box,'讲完了，对照要点',()=>move(()=>{g.checks['explain'+n]=true;}));
      return;
    }
    add(box,'p',life?decision.rule:u.recap,'g-answer');
    const missed=tests.filter((_,i)=>picks[i]!==0);
    if(missed.length)missed.forEach(q=>add(box,'p','再讲一遍　'+q[4],'g-tip'));
    add(box,'h2','现在能独立说清楚吗？');
    const label=n+1===g.n?'结束今天':'继续学「'+blockName(n+1)+'」';
    const finish=needs=>{
      g.reviews[n]=needs?'revisit':'explained';
      if(!life&&needs){r.revisit=Math.max(0,picks.findIndex(x=>x!==0));r.reviewTopic=route.topic(r);}
      else if(!life&&r.reviewTopic===route.topic(r)){delete r.revisit;delete r.reviewTopic;}
      next();
    };
    action(box,'能，'+label,()=>finish(false));
    alt(box,life?'还不确定，记下疑问并继续':'下次再复习这里，'+label,()=>finish(true));
    alt(box,'回看这一组讲解',()=>move(()=>{g.at=n*5;r.frame=0;}));
  }
  function finish(){
    const box=add(root,'article','','d-paper d-session g-sheet g-finished');
    add(box,'small',dayLabel()+'　·　'+(life?'生活决策':'第 1 周复习'));
    add(box,'h1','今天学到这里');
    const all=Object.values(g.picks).flat();
    add(box,'p','走完 '+g.n+' 组练习，自测首次答对 '+all.filter(x=>x===0).length+' / '+all.length+' 题。'+(life?'':'手机练习不计入周考或电脑实操。'));
    for(let i=0;i<g.n;i++){
      const d=fold(box,blockName(i)+(g.reviews[i]==='revisit'?' · 还想再练':' · 回看'));
      const group=DayLessons[route.sequence(r)[i]];
      add(d,'p',life?StudyLab.decisions[i].rule:group.recap);
      const tests=life?[StudyLab.decisions[i].test]:group.qs;
      tests.forEach((q,j)=>{
        if(g.picks[i]?.[j]>0)add(d,'p',q[0]+'　'+q[4]);
      });
      if(life)add(d,'a','对应生活通识 →').href='life.html#read-'+StudyLab.decisions[i].id;
      for(const step of [1,3]){
        const questions=life?(step===1?StudyLab.decisions[i].guided:StudyLab.decisions[i].solo):
          group.cases[(step===1?0:2)+route.variant(r,i)].prompts;
        questions.forEach(([prompt],j)=>{
          const value=g.notes['case'+(5*i+step)+j];
          if(value){add(d,'b',prompt);add(d,'p',value,'g-own');}
        });
      }
      if(g.notes['try'+i])add(d,'p','独立尝试　'+g.notes['try'+i],'g-own');
      if(g.notes['talk'+i])add(d,'p','我的复述　'+g.notes['talk'+i],'g-own');
    }
    if(!life&&r.reviewTopic!=null&&date!=='2027-01-10')add(box,'p','下次先复习「'+DayLessons[r.reviewTopic].tag+'」。','g-tip');
    add(box,'h2','今天的分量怎么样？');
    const row=add(box,'div','','g-lengths');
    ['太快学完','刚刚好','有点吃力'].forEach((label,i)=>{
      const b=button(row,label,()=>move(()=>{g.feedback=i;}),'g-pick');
      b.setAttribute('aria-pressed',String(g.feedback===i));
    });
    if(g.feedback!==undefined)add(box,'p',[
      g.n<4?'还有余力，可以接着练下面这一组。':'试着不用提示重建一次错误，再用证据排除它。',
      '今天可以收工了。','下次可以先选 30 分钟，集中处理一个问题。'
    ][g.feedback]+' 反馈只保存在本机。','g-tip');
    if(g.n<4)alt(box,'想再练一组 · '+blockName(g.n),()=>openSession(()=>{
      g.at=g.n*5;g.n++;g.extra=true;r.frame=0;
    }));
    add(box,'a','回到生活首页').href='life.html';
  }
  if(done){finish();return;}
  if(!active||fresh){home();return;}
  if(part===0&&!life){learn();return;}
  if(part===0){
    const box=sheet('读情境',decision.title);
    add(box,'p',decision.example,'d-brief');
    add(box,'p',decision.concept);
    action(box,'跟着算一次');
  }else if(part===3&&!life&&!g.checks['try'+n]?.done)transfer();
  else if(part===1||part===3)guidedCase(part===3);
  else if(part===2)life?slider():lab();
  else review();
};
