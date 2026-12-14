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
  const today = () => new Date(Date.now()+28800000).toISOString().slice(0,10);
  function refresh() {
    const mark = read('flight.resume');
    const lesson = cards.find(a=>a.getAttribute('href')===mark?.file);
    if (lesson) {
      $('resume').hidden=false;
      $('resume').href=lesson.getAttribute('href')+(mark.id?'#'+encodeURIComponent(mark.id):'');
      $('resume').textContent='继续阅读　'+lesson.querySelector('b').textContent+(mark.name?' · '+mark.name:'')+' →';
    }
    const exam = read('exam_w1');
    const pass = exam?.pass === true;
    const lab = read('flight.lab1') || [];
    const checked = checks.filter((_,i)=>lab[i]===true).length;
    const complete = checked === checks.length;
    let count = 0;
    document.querySelector('.segments').replaceChildren();
    for (const link of cards) {
      let done = false;
      try { done = !!localStorage.getItem('done_'+link.getAttribute('href')); } catch {}
      link.querySelector('em').textContent = done ? '已答' : '';
      const segment = document.createElement('i');
      if (done) {count++; segment.className = 'filled';}
      document.querySelector('.segments').append(segment);
    }
    $('count').textContent = count+' / '+cards.length;
    $('theory').textContent = pass ? '已通过' : exam?.pass === false ? '待重考' : '暂无记录';
    $('theory').classList.toggle('passed',pass);
    $('practice').textContent = complete ? '已自查' : checked ? checked+' / 3 项' : '待自查';
    $('next').textContent = !pass ? '周考需必会全对、总分达 80%。实操单独自查。' :
      complete ? '周考已过，实操已自查。请老师核验后再进第 2 周。' : '周考已过。电脑实操完成后，点上方「电脑实操」自查。';
    const date = today();
    const winter = date >= '2026-12-12' && date < '2027-01-11';
    const recent = read('flight.quick');
    const amount=Practice.summary().due.length;
    $('due').textContent=amount?'今日待复习 '+amount+' 题':'学习 · 科研 · 项目 · 就业';
    $('season').textContent = winter ? '期末轻练　·　约 5 分钟' : '第 1 周　·　计算机基础';
    $('hint').textContent = recent?.date === date ? '今天已热身，最近一次答对 '+recent.score+' / 3 题。' :
      winter ? '只复习旧题，1 月 11 日恢复主线。' : '从文件路径到程序运行，一次一题。';
    if(amount) $('hint').textContent='今天有 '+amount+' 道复习题，优先练上次答错的。';
    $('alt').href = pass ? 'w1e.html' : 'exam.html';
    $('alt').textContent = pass ? '查看实操卡' : '第 1 周周考';
    if (date >= '2027-01-11' && !(pass && complete)) {
      $('headline').textContent = pass ? '动手验证目录操作' : '继续第 1 周';
      $('hint').textContent = pass ? '在电脑上找到练习文件，确认它的位置。' : '先完成理论周考，再核对电脑实操。';
      $('begin').firstChild.textContent = pass ? '打开实操卡 ' : '进入周考 ';
      $('begin').onclick = () => location.assign(pass ? 'w1e.html' : 'exam.html');
      $('alt').href = '#warmup';
      $('alt').textContent = '三题热身';
      $('alt').onclick = e => {e.preventDefault(); start();};
    } else {
      $('headline').textContent = '今天，练三道题';
      $('begin').firstChild.textContent = recent?.date === date ? '再练一组 ' : '开始热身 ';
      $('begin').onclick = start;
      $('alt').onclick = null;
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
        options.forEach(b=>b.disabled=true);
        const ok=n===item.answer;
        if(!ok){misses.push(item);options[n].classList.add('incorrect');}
        options[item.answer].classList.add('correct');
        node('p',(ok?'答对了。':'正确选项是 '+String.fromCharCode(65+item.answer)+'。')+item.why);
        window.FlightTutor?.question(box,item);
        action(i===2?'查看结果':'下一题 →',()=>i===2?finish():question(i+1)).focus();
      },'choice'));
    }
    function finish(){
      const score=3-misses.length;
      const stored=Practice.record(ids,misses.map(q=>q.id));
      const saved=save('flight.quick',{date:today(),score,ids}) && stored;
      show('热身完成');
      node('h2','答对 '+score+' / 3 题');
      node('p',saved?'这次成绩只保存在本机，不计入周考。':'浏览器未保存这次练习，不影响周考。','note');
      misses.forEach(q=>node('p',q.q+'\n'+q.why));
      action('结束热身',()=>sheet.close());
      action('再练一组',start,'choice');
      refresh();
    }
    question(0);
  }
  function nav() {
    const links=[...document.querySelectorAll('.mast nav a[href^="#"]')];
    const bottom=window.scrollY+innerHeight>=document.documentElement.scrollHeight-3;
    const current=bottom ? links.at(-1) : links.filter(a=>document.querySelector(a.hash).getBoundingClientRect().top<=115).pop()||links[0];
    links.forEach(a=>a===current?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));
  }
  addEventListener('pageshow',refresh);
  addEventListener('storage',refresh);
  addEventListener('scroll',nav,{passive:true});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden && !sheet.open)refresh();});
  refresh();nav();
})();
