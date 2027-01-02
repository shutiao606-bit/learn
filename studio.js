(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  function create(parent,type,text,cls){
    const node=document.createElement(type);
    node.textContent=text;
    if(cls)node.className=cls;
    parent.append(node);
    return node;
  }
  function save(key,data){
    try{localStorage.setItem(key,JSON.stringify(data));return true;}catch{return false;}
  }
  const {read,day}=Practice;
  function view(){
    pauseTrace();
    const hash=location.hash.slice(1);
    const section=['skills','areas'].includes(hash)?'growth':hash;
    const growth=['growth','research','project','jobs'].includes(section);
    $('lab').hidden=growth;
    $('growth').hidden=!growth;
    const guided=section==='start';
    document.body.classList.toggle('guided',guided);
    const active=guided?'paths':['paths','trace','verify'].includes(section)?section:'lab';
    for(const key of ['paths','trace','verify','lab']){
      $(key==='lab'?'terminal':key).hidden=growth||active!==key;
    }
    document.querySelector('.bridge').hidden=['paths','verify'].includes(active);
    $('bridgeHint').textContent=section==='trace'?'恢复上机后，再观察一次小车运行日志。把预计停车时间和日志里的实际时间对照，想一想差异从哪里来。':'从另一个文件夹出发，找到自己的练习文件，并说明你怎么确认位置。考试期可以留到恢复上机后再做。';
    $('bridgeLink').hidden=section==='trace';
    document.querySelectorAll('.mast a,.switch a').forEach(a=>{
      const on=a.hash===(growth?'#growth':a.closest('.switch')?'#'+active:'#lab');
      if(on)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
    });
    if(growth){select(['growth','research','project','jobs'].indexOf(section));footprints();}
    if(growth&&['skills','areas','research','project','jobs'].includes(hash))$(hash==='skills'?'skills':'areas').scrollIntoView();else window.scrollTo(0,0);
  }

  // 固定的模拟文件树，所有命令仅改变页面状态。
  const root='/mnt/e',base=root+'/学习',target=base+'/实验';
  const fs={'/':['mnt'],'/mnt':['e'],[root]:['学习','图片'],[base]:['实验','笔记.md'],[target]:['记录.txt','速度.csv'],[root+'/图片']:['示例.png']};
  const tasks=['进入「学习」里的「实验」文件夹。','用 ls 查看实验目录里有哪些文件。','用 pwd 确认实验目录的完整路径。','本次探索完成。试试返回上一级，再自己走一遍。'];
  let cwd=root,level=0;
  const join=(dir,name)=>dir==='/'?'/'+name:dir+'/'+name;
  function paint(){
    $('win').textContent=cwd.startsWith(root)?'E:\\'+cwd.slice(root.length+1).replaceAll('/','\\'):'当前在 E 盘之外';
    $('linux').textContent=cwd;
    $('tree').replaceChildren();
    function branch(path,name,depth){
      const folder=!!fs[path];
      const row=create($('tree'),folder?'button':'span',name,folder?'dir':'leaf');
      row.style.setProperty('--indent',depth);
      if(folder){
        row.onclick=()=>run('cd '+path);
        if(path===cwd)row.setAttribute('aria-current','location');
        fs[path].forEach(child=>branch(join(path,child),child,depth+1));
      }
    }
    branch(root,'E 盘',0);
    $('chips').replaceChildren();
    ['pwd','ls','cd ..',...fs[cwd].filter(n=>fs[join(cwd,n)]).map(n=>'cd '+n)].forEach(cmd=>{
      create($('chips'),'button',cmd).onclick=()=>run(cmd);
    });
    $('task').textContent=tasks[level];
    $('stage').textContent=level+' / 3';
  }
  function log(text,cls){
    const box=$('output');create(box,'div',text,cls);
    while(box.children.length>35)box.firstChild.remove();
    box.scrollTop=box.scrollHeight;
  }
  function run(raw){
    if(!raw.trim())return;
    const [cmd,arg,...more]=raw.trim().split(/\s+/);
    log('$ '+raw,'typed');
    if(cmd==='pwd'&&!arg){
      log(cwd);
      if(cwd===target&&level===2){
        level=3;
        log(save('flight.explore',day())?'已记录本机模拟练习。':'练习完成，本机未能保存。');
      }
    }else if(cmd==='ls'&&!arg){
      log(fs[cwd].join('   '));
      if(cwd===target&&level===1)level=2;
    }else if(cmd==='cd'&&arg&&!more.length){
      let dest=arg.startsWith('/')?'/':cwd;
      for(const segment of arg.split('/')){
        if(!segment||segment==='.')continue;
        if(segment==='..')dest=dest.slice(0,dest.lastIndexOf('/'))||'/';
        else dest=join(dest,segment);
        if(!fs[dest])break;
      }
      if(fs[dest]){
        cwd=dest;
        log('当前位置  '+cwd);
        if(cwd===target&&level===0)level=1;
        if(cwd!==target&&level<3)level=0;
      }else log('找不到这个目录。用 ls 检查名称，文件不能用 cd 进入。','error');
    }else log('这里只模拟 pwd、ls 和 cd 路径。注意命令与路径之间的空格。','error');
    paint();
  }
  function reset(){
    cwd=root;level=0;$('output').replaceChildren();$('input').value='';
    log('已进入模拟目录  '+root);paint();
  }
  $('cmd').onsubmit=e=>{e.preventDefault();run($('input').value);$('input').value='';};
  $('reset').onclick=reset;
  reset();

  // 只模拟示例程序，不执行用户输入的代码。
  let frames=[],cursor=0,limit=5;
  let timer=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function pauseTrace(){
    clearInterval(timer);timer=null;
    $('auto').textContent=cursor&&cursor===frames.length-1?'重播':'播放';
    $('auto').setAttribute('aria-pressed','false');
  }
  $('auto').onclick=()=>{
    if(timer!==null){pauseTrace();return;}
    if(cursor===frames.length-1){cursor=0;render();}
    $('auto').textContent='暂停';$('auto').setAttribute('aria-pressed','true');
    timer=setInterval(()=>{
      if(document.hidden||$('trace').hidden||document.querySelector('dialog[open]')){pauseTrace();return;}
      cursor++;render();
      if(cursor===frames.length-1)pauseTrace();
    },1400);
  };
  document.addEventListener('visibilitychange',pauseTrace);
  reduced.addEventListener('change',pauseTrace);
  function build(){
    pauseTrace();$('prediction').value='';$('comparison').textContent='';
    limit=Number($('limit').value);
    $('seconds').textContent=limit+' 秒';
    const code=['elapsed = 0','distance = 0','while True:', '    if elapsed >= '+limit+':','        speed = 0','        break','    speed = 0.25','    distance += speed','    elapsed += 1'];
    $('code').replaceChildren();
    code.forEach((line,i)=>create($('code'),'div',line).dataset.line=i+1);
    frames=[];
    let t=null,d=null,v=null;
    const frame=(line,note)=>frames.push({line,t,d,v,note});
    frame(0,'先看输入。停车时间是 '+limit+' 秒，接下来初始化计时。');
    t=0;frame(1,'已用时间从 0 秒开始。');
    d=0;frame(2,'距离从 0 米开始。');
    while(true){
      frame(3,'开始一次检查。已用 '+t+' 秒，是否达到停车时间？');
      if(t>=limit){
        frame(4,'条件成立，接下来将速度设为零。');
        v=0;frame(5,'速度已清零。break 会结束循环。');
        frame(-1,'循环结束。用时 '+t+' 秒，共走了 '+d+' 米。换个停车时间再预测一次。');
        break;
      }
      frame(6,'还没到停车时间，跳过停车的两行。');
      v=0.25;frame(7,'速度为每秒 0.25 米。下一行累计一秒的路程。');
      d+=v;frame(8,'这一步只改距离，已用时间还没更新。');
      t++;frame(2,'已用时间增加 1 秒，回到循环开头。');
    }
    cursor=0;render();pauseTrace();
  }
  function render(){
    const f=frames[cursor];
    $('step').textContent=cursor+' / '+(frames.length-1);
    $('elapsed').textContent=f.t===null?'—':f.t+' 秒';
    $('speed').textContent=f.v===null?'—':f.v+' m/s';
    $('distance').textContent=f.d===null?'—':f.d+' 米';
    $('explain').textContent=f.note;
    const last=frames[cursor-1];
    for(const [key,id] of [['t','elapsed'],['d','distance'],['v','speed']]){
      $(id).parentElement.classList.toggle('changed',!!last&&last[key]!==f[key]);
    }
    $('prediction').disabled=cursor!==0;
    const guess=$('prediction').value.trim();
    $('comparison').textContent=f.line===-1&&guess?(Number(guess)===f.d?'和预测一致。':'预测 '+guess+' 米，实际 '+f.d+' 米。回看每次累加有没有多算停车那一轮。'):'';
    if(timer===null)$('auto').textContent=f.line===-1?'重播':'播放';
    $('car').style.transform='translateX('+((f.d||0)*158)+'px)';
    $('stopline').setAttribute('transform','translate('+(40+limit*39.5)+' 0)');
    [...$('code').children].forEach((line,i)=>line.classList.toggle('active',f.line===i));
    $('prev').disabled=!cursor;
    $('advance').textContent=f.line===-1?'重新演示':'执行下一行 →';
    if(f.line===-1&&!save('flight.trace',day()))$('explain').textContent+=' 本机未保存。';
  }
  $('advance').onclick=()=>{
    pauseTrace();cursor=(cursor+1)%frames.length;render();
    if(matchMedia('(max-width:780px)').matches){
      const track=document.querySelector('.track');
      if(track.getBoundingClientRect().top<65 || $('advance').getBoundingClientRect().bottom>innerHeight)
        track.scrollIntoView({block:'start'});
    }
  };
  $('prev').onclick=()=>{pauseTrace();cursor=Math.max(0,cursor-1);render();};
  $('restart').onclick=build;$('limit').oninput=build;build();

  function reviewMap(){
    const panel=$('reviewMap'),date=Practice.day();
    const stats=StudyRoute.progress(date,read('flight.daily.v1',{})||{});
    panel.replaceChildren();
    create(panel,'h2','第 1 周 · 复习地图');
    const seen=stats.filter(x=>x.visits>0).length,weak=stats.filter(x=>x.weak).length;
    create(panel,'p','练过 '+seen+' / 7 个主题，'+weak+' 个还需回访。这里只记录手机练习，不改变正式等级。','note');
    const list=create(panel,'div','','topic-grid');
    stats.forEach(x=>{
      const item=create(list,'details','');
      const title=create(item,'summary',x.tag);
      const status=!x.visits&&!x.last?'未记录':x.weak?'待回访':x.due&&x.due<=date?'可回忆':x.due?x.due.slice(5)+' 回忆':'已做间隔回忆';
      create(title,'span',status,x.weak?'needs':'');
      create(item,'p',x.last?'最近练习 '+x.last+'。'+(x.reason||'可以试着不看提示说出理由。'):'从每日安排开始即可，不用逐个打卡。');
      create(item,'p',DayLessons[x.id].reflect);
    });
    create(panel,'a','回到今天的安排 →').href='index.html#today';
    create(panel,'a','比较工作机会 →').href='life.html#career';
  }
  function dailyHistory(){
    reviewMap();
    const panel=$('dailyHistory'),box=panel.querySelector('div');
    const days=Object.entries(read('flight.daily.v1',{}))
      .filter(([date,s])=>/^\d{4}-\d{2}-\d{2}$/.test(date)&&!s?.exam&&window.DayLessons?.[s?.topic]&&
        (s.phase==='done'||s.short?.done)&&Array.isArray(s.answers)&&s.answers.length<=3&&s.answers.every(x=>x===null||[0,1,2].includes(x)))
      .sort(([a],[b])=>b.localeCompare(a));
    panel.hidden=!days.length;
    panel.querySelector('summary').textContent='每日图解与错题 · '+days.length+' 天';
    box.replaceChildren();
    for(const [date,s] of days){
      const lesson=DayLessons[s.topic],day=create(box,'details','');
      const short=s.short?.done&&DayLessons[s.short.topic];
      if(s.phase!=='done'){
        create(day,'summary',date+'　'+short.tag+'　仅复习');
        create(day,'p',short.recap);
        continue;
      }
      if(s.guide&&window.StudyRoute&&window.StudyLab){
        const g=s.guide,topics=StudyRoute.sequence(s);
        const picks=Object.values(g.picks).flat();
        const tags=Array.from({length:g.n},(_,i)=>g.life?StudyRoute.life[i]:DayLessons[topics[i]].tag);
        create(day,'summary',date+'　'+(g.life?'生活决策':'专业复习')+'　'+(g.extra?'加练中':'自测 '+picks.filter(x=>x===0).length+' / '+picks.length));
        if(g.challenge?.finished)create(day,'p','综合挑战首次答对 '+g.challenge.picks.filter(v=>v===0).length+' / 4。');
        for(const [id,label] of [['hypothesis','我的假设'],['correction','核验 AI 后的结论'],['prediction','先独立判断']]){
          if(g.notes[id])create(day,'p',label+'　'+g.notes[id]);
        }
        if(g.feedback!=null)create(day,'p','当时的感受　'+['太快学完','刚刚好','有点吃力'][g.feedback]);
        tags.forEach((tag,i)=>{
          const lesson=DayLessons[topics[i]],life=StudyLab.decisions[i];
          const block=create(day,'details','');
          const finished=StudyRoute.finished(s,i,date);
          create(block,'summary',tag+(!finished?' · 未完成':g.reviews[i]==='revisit'?' · 还想再练':''));
          if(finished)create(block,'a','留到个人经验库 →').href='experience.html#study-'+date+'-'+i;
          create(block,'p',g.life?life.rule:lesson.recap);
          const tests=g.life?[life.test]:StudyRoute.tests(s,i);
          tests.forEach((q,j)=>{
            if(g.picks[i]?.[j]>0)create(block,'p',q[0]+'　'+q[4]);
          });
          for(const step of [1,3]){
            const prompts=g.life?(step===1?life.guided:life.solo):lesson.cases[(step===1?0:2)+StudyRoute.variant(s,i)].prompts;
            prompts.forEach(([q],j)=>{
              const draft=g.notes['case'+(i*5+step)+j];
              if(draft){create(block,'b',q);create(block,'p',draft);}
            });
          }
          if(g.rig?.[i]&&window.FlightBench){
            const exp=create(block,'details','');
            create(exp,'summary','动手实验 · 证据和解释');
            create(exp,'p',FlightBench.summary(g.rig[i]),'bench-trace');
          }
          if(g.notes['try'+i])create(block,'p','独立尝试　'+g.notes['try'+i]);
          if(g.notes['talk'+i])create(block,'p','我的复述　'+g.notes['talk'+i]);
        });
        if(!s.short?.done&&!s.notes&&!s.answers.length)continue;
        create(day,'p','此前的学习记录');
      }
      const score=s.answers.filter(x=>x===0).length,total=s.answers.filter(x=>x!==null).length;
      if(!s.guide)create(day,'summary',date+'　'+lesson.tag+'　'+(total?'自测 '+score+' / '+total:'已学习'));
      if(short)create(day,'p','还复习了「'+short.tag+'」。');
      if(s.blocks)create(day,'p','完成加时案例 '+s.blocks+' 组。');
      if(s.notes)lesson.cases.forEach((c,n)=>c.prompts.forEach(([question],i)=>{
        const draft=s.notes['task-'+n+'-'+i];
        if(typeof draft!=='string'||!draft.trim())return;
        const note=create(day,'details','');
        create(note,'summary','我的草稿 · '+question);
        create(note,'p',draft);
      }));
      create(day,'p',lesson.recap);
      if([0,1,2].includes(s.revisit))create(day,'p','当时标记了「'+lesson.steps[s.revisit][3]+'」。');
      s.answers.forEach((k,i)=>{
        if(!k)return;
        const q=lesson.qs[i];
        create(day,'b',q[0]);
        create(day,'p','当时选了「'+q[k+1]+'」。正确答案是「'+q[1]+'」。'+q[4]);
      });
    }
  }
  function footprints(){
    dailyHistory();
    const {sessions,stats,due}=Practice.summary();
    $('badges').replaceChildren();
    const quiz=read('exam_w1',null), self=read('flight.lab1',[]);
    const list=[
      ['热身',sessions.length+' 组',!!sessions.length],
      ['路径动画',read('flight.paths',null)?'已体验':'待体验',!!read('flight.paths',null)],
      ['AI 核验',read('flight.verify',null)?'已体验':'待体验',!!read('flight.verify',null)],
      ['目录探索',read('flight.explore',null)?'已体验':'待体验',!!read('flight.explore',null)],
      ['代码慢放',read('flight.trace',null)?'已体验':'待体验',!!read('flight.trace',null)],
      ['理论周考',quiz?.pass?'已通过':quiz?'待重考':'暂无记录',quiz?.pass],
      ['实操自查',(Array.isArray(self)?self.filter(Boolean).length:0)+' / 3 项',Array.isArray(self)&&self.filter(Boolean).length===3]];
    list.forEach(([name,result,on])=>{
      const chip=create($('badges'),'div',name,on?'earned':'');
      create(chip,'b',result);
    });
    const review=$('reviewPlan');review.replaceChildren();
    const answered=[...stats.values()];
    create(review,'p','热身已覆盖 '+stats.size+' 道选择题，今天到期 '+due.length+' 道。答错后隔天再练，连续按期答对后，复习间隔逐步延长至 1、3、7、30 天。','note');
    const link=create(review,'a','查看选做热身 →','back');link.href='index.html#tools';
    if(!answered.length)return;
    const fold=create(review,'details','');
    create(fold,'summary','查看错题与下次复习日期');
    answered.sort((a,b)=>a.due.localeCompare(b.due)).forEach(x=>{
      const q=window.QUIZ.find(q=>q.id===x.id);if(!q)return;
      create(fold,'p',(x.level<0?'上次答错　':'')+x.due+'　'+q.q);
    });
  }

  const fields=[
    ['学习','学习成果','知识点','自己做了什么？依据是什么？','下次想验证什么？','index.html#cards','回课程'],
    ['科研','文献与实验','文献题目或实验问题','比较了什么？样本如何划分？证据与局限是什么？','有哪个问题值得验证？','papers.html','论文卡'],
    ['项目','项目里程碑','项目与版本','本人贡献、固定输入、新旧输出与失败原因','下次只改哪一点？','index.html#route','看路线'],
    ['就业','岗位与能力','岗位与工作城市','岗位要求、已有作品、薪酬、成长与稳定性','还需核对什么？','index.html#route','看方向']
  ];
  const key=Journey.key;
  for(const [k,v] of Object.entries(Journey.skills))$('skill').add(new Option(v[0],k));
  for(const id of ['jumpSkills','jumpArchive'])$(id).onclick=e=>{
    e.preventDefault();const target=id==='jumpSkills'?'skills':'areas';
    $(target).scrollIntoView();
    if(target==='skills')$('skills').focus({preventScroll:true});else $('skill').focus({preventScroll:true});
  };
  let area=0,editing=null;
  const records=()=>Journey.records()||[];
  function select(i){
    area=i;editing=null;
    $('record').reset();$('skill').disabled=false;$('notice').textContent='';
    [...$('areas').children].forEach((el,n)=>el.setAttribute('aria-pressed',i===n));
    const [name,title,f1,f2,f3,href,text]=fields[i];
    $('formTitle').textContent=title;
    $('resource').href=href;$('resource').textContent=text+' ↗';
    $('titleLabel').textContent=f1;
    $('detailLabel').textContent=f2;
    $('nextLabel').textContent=f3+'（选填）';
    $('listTitle').textContent=name+'记录';
    $('cancel').hidden=true;$('save').textContent='保存到本机';
    renderEntries();
  }
  function renderEntries(){
    FlightMap.render();
    const entries=records().filter(e=>e.area===area);
    $('amount').textContent=entries.length+' 条';
    $('entries').replaceChildren();
    if(!entries.length)create($('entries'),'p','还没有记录。完成一次真实任务后，留下最有用的一条。','note');
    entries.forEach(e=>{
      const section=create($('entries'),'div','','entry');
      create(section,'small',e.date+(Journey.valid(e.skill)?' · '+Journey.skills[e.skill][0]:'')+(Journey.validRun(e.run)?' · '+FlightMap.label(e):''));
      create(section,'b',e.name);
      create(section,'p',e.detail);
      if(e.todo)create(section,'p','下一步　'+e.todo,'note');
      const edit=create(section,'button','编辑','text');
      edit.onclick=()=>{
        editing=e;$('skill').value=e.skill||'';$('skill').disabled=!!e.run;
        $('name').value=e.name;$('detail').value=e.detail;$('todo').value=e.todo;
        $('cancel').hidden=false;$('save').textContent='保存修改';$('name').focus();
      };
      create(section,'button','删除','text').onclick=()=>{
        if(!confirm('确定删除这条本机记录？此操作无法撤销。'))return;
        const items=Journey.records();
        if(!items?.some(x=>JSON.stringify(x)===JSON.stringify(e))){$('notice').textContent='原记录发生变化，请刷新后核对。';return;}
        if(save(key,items.filter(r=>r.id!==e.id)))select(area);
        else $('notice').textContent='无法删除，请检查浏览器存储设置。';
      };
    });
  }
  $('areas').onclick=e=>{
    if(!e.target.matches('button'))return;
    const n=Number(e.target.dataset.area);
    if(n===area)return;
    if(($('name').value||$('detail').value||$('todo').value)&&!confirm('切换栏目会放弃当前未保存的内容，继续吗？'))return;
    select(n);
    history.replaceState(null,'','#'+['growth','research','project','jobs'][n]);
  };
  const uuid=()=>crypto.randomUUID?.() || Array.from(crypto.getRandomValues(new Uint32Array(4))).join('-');
  $('cancel').onclick=()=>select(area);
  $('record').onsubmit=e=>{
    e.preventDefault();
    const name=$('name').value.trim(), detail=$('detail').value.trim();
    if(!name||!detail){$('notice').textContent='请填写标题和实际内容。';return;}
    const items=Journey.records();
    if(!items){$('notice').textContent='无法读取原档案，未写入。请先备份。';return;}
    if(editing&&!items.some(x=>JSON.stringify(x)===JSON.stringify(editing))){
      $('notice').textContent='记录已在别处更改，请先复制内容，刷新后核对。';return;
    }
    const item={id:editing?.id||uuid(),area,date:editing?.date||day(),name,detail,todo:$('todo').value.trim()};
    if($('skill').value)item.skill=$('skill').value;
    if(editing?.run)item.run=editing.run;
    if(!save(key,[item,...items.filter(x=>x.id!==item.id)])){
      $('notice').textContent='无法保存，请检查浏览器存储设置。';return;
    }
    select(area);$('notice').textContent='已保存在当前浏览器。';
  };
  $('download').onclick=()=>{
    const entries=Journey.records();
    if(!entries){$('importStatus').textContent='暂时读不到原档案，未导出。';return;}
    const url=URL.createObjectURL(new Blob([JSON.stringify({format:key,entries},null,2)],{type:'application/json'}));
    const a=document.createElement('a');a.href=url;a.download='飞行笔记-'+day()+'.json';a.click();
    setTimeout(()=>URL.revokeObjectURL(url),3000);
  };
  $('upload').onclick=()=>$('file').click();
  $('file').onchange=async()=>{
    const file=$('file').files[0];if(!file)return;
    const msg=$('importStatus');
    try{
      if(file.size>10000000)throw Error();
      const data=JSON.parse(await file.text());
      if(data.format!==key||!Array.isArray(data.entries))throw Error();
      const items=Journey.records(), signature=e=>JSON.stringify([e.area,e.date,e.name,e.detail,e.todo,e.skill,e.run?.help,e.run?.variant,e.run?.fixed,e.run?.cause,e.run?.first]);
      if(!items)throw Error();
      const seen=new Set(items.map(signature));
      const incoming=[];
      for(const e of data.entries){
        if(!Number.isInteger(e?.area)||e.area<0||e.area>3||
          ![e.name,e.detail,e.todo,e.date].every(v=>typeof v==='string')||
          e.name.length>80||e.detail.length>1500||e.todo.length>150||!/^\d{4}-\d{2}-\d{2}$/.test(e.date))throw Error();
        if(e.skill!==undefined&&!Journey.valid(e.skill))throw Error();
        if(e.run!==undefined&&(!Journey.validRun(e.run)||e.area!==0||!Journey.skills[e.skill]?.[1]))throw Error();
        if(!Number.isFinite(Date.parse(e.date))||new Date(e.date).toISOString().slice(0,10)!==e.date)throw Error();
        if(!seen.has(signature(e))){
          incoming.push({id:uuid(),area:e.area,date:e.date,name:e.name,detail:e.detail,todo:e.todo});
          if(e.skill)incoming.at(-1).skill=e.skill;
          if(e.run){
            const {help,variant,fixed,cause,first}=e.run;
            incoming.at(-1).run={help,variant,fixed,cause,first};
          }
          seen.add(signature(e));
        }
      }
      if(incoming.length&&!save(key,[...incoming,...items]))throw Error();
      msg.textContent='已合并 '+incoming.length+' 条新记录。';renderEntries();
    }catch{msg.textContent='未能导入。请检查备份格式、文件大小和浏览器剩余空间。';}
    $('file').value='';
  };
  addEventListener('storage',e=>{if(e.key===key&&!$('growth').hidden)renderEntries();if(e.key==='flight.daily.v1')dailyHistory();});
  addEventListener('hashchange',view);
  addEventListener('pageshow',()=>{if(!$('growth').hidden){footprints();renderEntries();}});
  view();
})();
