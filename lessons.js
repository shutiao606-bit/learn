// 与课程同源的本地练习，不读取设备文件或提交答案。
(() => {
  'use strict';
  const el = id => document.getElementById(id);
  const add = (parent,tag,text,cls) => {
    const node = document.createElement(tag);
    node.textContent = text;
    if (cls) node.className = cls;
    parent.append(node);
    return node;
  };
  function activity(name) {
    try {localStorage.setItem('flight.'+name,JSON.stringify(Practice.day()));return true;}
    catch {return false;}
  }
  function choices(parent,labels,answer,explain,box,clue) {
    delete box.dataset.retried;
    parent.replaceChildren();
    const buttons = labels.map((text,i)=>{
      const btn = add(parent,'button','');
      add(btn,'span','ABC'[i]);add(btn,'b',text);
      btn.onclick=()=>{if(!retry(i,i===answer))finish(i);};
      return btn;
    });
    const retry=Journey.retry(box,buttons,clue,finish);
    function finish(i){
      box.replaceChildren();
      buttons.forEach(b=>b.disabled=true);
      buttons[answer].classList.add('rightChoice');
      if(i!==answer)buttons[i].classList.add('wrongChoice');
      explain(i===answer, i, !box.dataset.retried&&i===answer);
    }
  }
  const paths = [
    ['E','学习','实验','记录.txt'],
    ['C','Users','Student','图像.png'],
    ['D','项目','小车','Log.csv']
  ];
  let sample=0, step=0, started=false, timer=null;
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  function pause() {
    clearInterval(timer);timer=null;
    el('playParts').textContent='播放';
    el('playParts').setAttribute('aria-pressed','false');
  }
  function renderPath() {
    const parts=paths[sample], drive=parts[0], prefix='/mnt/'+drive.toLowerCase();
    const final=step===parts.length;
    if(final) pause();
    el('pathCount').textContent=step+' / '+parts.length;
    el('sourcePath').replaceChildren();
    el('targetPath').replaceChildren();
    parts.forEach((part,i)=>{
      const now=i===Math.max(0,step-1);
      add(el('sourcePath'),'span',i?'\\'+part:part+':',now?'now':'');
      if(i<step) add(el('targetPath'),'span',i?'/'+part:prefix,now?'now':'');
    });
    if(!step) add(el('targetPath'),'span','？','unknown');
    el('linkway').classList.toggle('playing',!!timer);
    el('stepNote').textContent=[
      '先看盘符 '+drive+'，再选出它在 WSL 中的对应位置。',
      drive+' 盘对应 '+prefix+'。把盘符换成小写，前面保留 /mnt/。',
      '接上第一级目录 '+parts[1]+'。WSL 用 / 分开每一层。',
      '再往里一层，加入 '+parts[2]+'。保持原来的目录顺序。',
      '最后保留文件名的大小写和扩展名。两种写法指向同一个文件。'
    ][step];
    el('backPart').disabled=!step;
    el('nextPart').textContent=final?'再练一题':'下一步';
    if(!timer) el('playParts').textContent=final?'重播':'播放';
    el('practiceLinks').hidden=!final;
    const guided=location.hash==='#start';
    el('nextPart').hidden=guided&&final;
    if(final&&guided) {
      el('playParts').textContent='重播';
      el('guessTitle').textContent='最后，用自己的话说一遍';
    } else el('guessTitle').textContent=drive+' 盘在 WSL 里怎么写？';
    if(guided&&final&&innerWidth<=780){
      requestAnimationFrame(()=>el('practiceLinks').scrollIntoView({block:'nearest'}));
    }
    if(final) el('fullPath').textContent=prefix+'/'+parts.slice(1).join('/');
    if(final&&!activity('paths'))el('stepNote').textContent+=' 浏览器未保存本次体验。';
  }
  function advance() {
    if(step===paths[sample].length) {pickPath((sample+1)%paths.length);return;}
    step++;renderPath();
  }
  function play(){
    if(timer){pause();renderPath();return;}
    if(!started)return;
    if(step===paths[sample].length)step=0;
    el('playParts').textContent='暂停';
    el('playParts').setAttribute('aria-pressed','true');
    timer=setInterval(advance,2000);
    advance();
  }
  function pickPath(i){
    pause();step=0;started=false;sample=i;
    const drive=paths[i][0],letter=drive.toLowerCase(),correct='/mnt/'+letter;
    [...el('drives').children].forEach((b,n)=>b.setAttribute('aria-pressed',n===i));
    el('playback').hidden=true;
    el('guessResult').replaceChildren();
    el('guessTitle').textContent=drive+' 盘在 WSL 里怎么写？';
    const labels=['/'+letter,drive+':/'];
    labels.splice([1,0,2][i],0,correct);
    choices(el('guesses'),labels,labels.indexOf(correct),(ok)=>{
      started=true;
      el('guessResult').textContent=(ok?'判断正确。':'再看一下开头。')+'默认情况下，'+drive+' 盘挂到 '+correct+'。可以逐步查看每一层。';
      el('playback').hidden=false;
      if(reduced.matches)advance();else play();
      if(innerWidth<=780) el('sourcePath').scrollIntoView({block:'center'});
    },el('guessResult'),'看看 Windows 的冒号到了 WSL 里还在不在。再想想盘符前面有什么。');
    renderPath();
  }
  paths.forEach(([d],i)=>{add(el('drives'),'button',d+' 盘').onclick=()=>pickPath(i);});
  el('restartPath').onclick=()=>pickPath(sample);
  el('playParts').onclick=play;
  el('backPart').onclick=()=>{pause();step=Math.max(0,step-1);renderPath();};
  el('nextPart').onclick=()=>{pause();advance();};
  function initialSample(){
    return location.hash==='#start' ? Math.floor(Date.parse(Practice.day())/86400000)%paths.length : 0;
  }
  pickPath(initialSample());
  function stopPlayback(){if(timer){pause();renderPath();}}
  addEventListener('hashchange',()=>{stopPlayback();if(['#start','#paths'].includes(location.hash))pickPath(initialSample());});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stopPlayback();});
  reduced.addEventListener('change',stopPlayback);

  const cases=[
    {
      title:'程序与进程',fact:'同一个编辑器打开了两个窗口。其中一个窗口暂时没有响应。',
      claim:'你开了两个窗口，所以一定有两个进程。另一个窗口肯定不会受影响。',
      options:['同一款编辑器一定只对应一个进程。','窗口数无法证明进程数，需要进一步查看。','两个窗口能分别操作，所以结论可信。'],answer:1,
      why:'窗口是你看到的界面。进程是程序运行的实例。一个进程可以管理多个窗口，多个进程也可能配合显示一个窗口。需要查看实际的进程列表。',
      prompt:'把观察到的现象和推测分开。只告诉我应该查看哪些信息来确认，不要建议关闭程序。',card:'w1c.html'
    },
    {
      title:'路径与文件',fact:'图片保存在 Windows 的 E 盘。在 WSL 里打开 /图片/样例.png，提示找不到文件。',
      claim:'找不到说明文件已经被删了，必须再下载一份。',
      options:['先核对 E 盘在 WSL 中的位置，再确认文件名。','已经能确定图片被删除了。','只要把图片文件名改成英文就能解决。'],answer:0,
      why:'这条消息只说明给定位置没有找到目标。默认情况下 E 盘从 /mnt/e 开始，原来的路径没有指向 E 盘。还要核对实际文件名和目录。',
      prompt:'文件来自 Windows 的 E 盘，我在 WSL 中读取。请给一个只查看、不写入的核对办法，并说明什么结果能推翻你的猜测。',card:'w1d.html'
    },
    {
      title:'判断报错位置',fact:'输入 python3 demo.py 后，终端返回 python3: command not found。',
      claim:'程序还没有开始读 demo.py。先核对这个终端能否找到 python3。',
      options:['应先修改 demo.py 的内容。','这证明电脑上完全没有安装 Python。','建议合理，先查当前终端能否找到程序。'],answer:2,
      why:'这次终端没能找到指定命令，单凭这行输出还不能判断电脑上是否装过 Python。先定位出错步骤，再决定做什么。',
      prompt:'请解释报错发生在读取脚本之前还是之后。先给一个检查步骤，列出可能结果，不要直接重装。',card:'w1b.html'
    }
  ];
  let index=0;
  const first=[];
  function caseView(){
    const q=cases[index];
    el('caseTitle').textContent=q.title;
    el('caseCount').textContent=(index+1)+' / '+cases.length;
    el('dots').replaceChildren();
    cases.forEach((_,n)=>add(el('dots'),'i','',n<=index?'on':''));
    el('observed').textContent=q.fact;
    el('claim').textContent=q.claim;
    el('judgeControls').hidden=true;
    el('rationale').replaceChildren();
    choices(el('verdicts'),q.options,q.answer,(ok,i,direct)=>{
      if(first[index]===undefined)first[index]=direct;
      const box=el('rationale');
      add(box,'b',ok?'判断正确':'看看选项 '+ 'ABC'[q.answer]+' 的依据');
      add(box,'p',q.why);
      add(box,'b','可以这样追问 AI');
      add(box,'p',q.prompt,'followup');
      add(box,'a','回原课核对 →','back').href=q.card;
      el('judgeControls').hidden=false;
      const end=index===cases.length-1;
      el('nextCase').textContent=end?'再练一轮':'下一题 →';
      if(end){
        const saved=activity('verify');
        add(box,'p','本轮首次判断正确 '+first.filter(Boolean).length+' / '+cases.length+'。'+(saved?'只记体验，不计入周考。':'本机未保存。'),'note');
      }
      add(box,'a','独立核验另一条建议 →','back').href='try.html#verify';
      if(innerWidth<=780)box.scrollIntoView({block:'nearest'});
    },el('rationale'),['窗口与运行实例是一一对应的吗？','先看路径是否真的指向图片所在的盘。','报错中出现的是命令名还是文件名？'][index]);
  }
  el('againCase').onclick=()=>{caseView();el('askTitle').focus();};
  el('nextCase').onclick=()=>{
    index=(index+1)%cases.length;
    if(index===0)first.length=0;
    caseView();window.scrollTo(0,0);
    el('verdicts').firstChild.focus({preventScroll:true});
  };
  caseView();
})();
