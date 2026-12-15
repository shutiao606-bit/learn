// Isolated teaching examples. No system execution, storage, or grading.
(() => {
  const host = document.getElementById('debugSteps');
  if (!host) return;
  const examples = [
    {
      command: 'noteview note.txt',
      output: 'bash: noteview: command not found',
      ask: '已经能确定哪件事？',
      options: ['没有找到 noteview 命令','note.txt 已经被删除','程序已经读过 note.txt'],
      evidence: '提示里找不到的是 noteview。在这个例子中，命令解释器还没启动目标程序。',
      check: '先核对命令名和查找范围。仅凭这行看不出文件是否存在。',
      pick: 0, stop: 0
    },{
      command: './report.py',
      output: 'bash: ./report.py: Permission denied',
      ask: '已知脚本存在，但没有执行权限。停在哪一步？',
      options: ['查找命令名','启动脚本','脚本运行后读取数据'],
      evidence: '这里直接指定了脚本路径。命令解释器尝试启动它时被拒绝，脚本还没开始运行。',
      check: '确认刚才要做的是执行还是读取。先核对操作对象和权限，别急着提升权限。',
      pick: 1, stop: 1
    },{
      command: 'python3 /lab/report.py',
      output: '正在读取 note.txt\nFileNotFoundError: [Errno 2] No such file or directory: \'note.txt\'',
      ask: '第一行由脚本打印。哪个阶段出了问题？',
      options: ['查找 python3','启动 Python','运行后打开数据文件'],
      evidence: '已经看到了脚本自己的输出。它尝试打开 note.txt 时失败，不能据此断定文件被删除。',
      check: '下面只换工作目录，保持脚本和文件不动，看看同一个名字指向哪里。',
      pick: 2, stop: 2, compare: true
    },{
      command: '只保留了最后两个英文单词',
      output: 'Permission denied',
      ask: '仅凭这两个词，能判断程序是否启动了吗？',
      options: ['肯定启动了','肯定没启动','证据不够'],
      evidence: '启动程序和运行后访问文件都可能遇到权限问题，单看结尾分不出来。',
      check: '补上原命令、报错前缀和之前的输出，再说出哪一步有证据。无需发送任何私人路径。',
      pick: 2, stop: -1
    }
  ];
  let index = 0;
  function build(parent, tag, text, cls) {
    const el = document.createElement(tag);
    if(cls) el.className=cls;
    el.textContent=text;
    parent.append(el);
    return el;
  }
  function button(parent, label, cls, fn){
    const btn=build(parent,'button',label,cls);
    btn.type='button';
    btn.addEventListener('click',fn);
    return btn;
  }
  function compare(parent) {
    const panel=build(parent,'div','','cp-demo');
    build(panel,'b','同一条命令，换个起点');
    build(panel,'p','脚本始终读取相对路径 note.txt，运行中不切目录。只有 data 文件夹里有这份文件。');
    const tree=build(panel,'pre','/lab/\n ├─ report.py\n └─ data/\n     └─ note.txt');
    tree.setAttribute('aria-label','lab 下有脚本 report.py 和目录 data。只有 data 里面有 note.txt。');
    build(panel,'p','选一个工作目录，先猜结果再点开。');
    const toggles=build(panel,'div','','cp-tools');
    const reply=build(panel,'div','','cp-target');
    reply.setAttribute('role','status');
    const paths=['/lab','/lab/data'];
    const picks=paths.map((path,i)=>button(toggles,path,'cp-tab',()=>{
      picks.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      reply.replaceChildren();
      build(reply,'code',path+'/note.txt');
      build(reply,'strong',i?'读到了，起点在 data 里。':'没有读到，文件在下一层。');
    }));
    picks.forEach(b=>b.setAttribute('aria-pressed','false'));
  }
  function render(focus=false) {
    host.replaceChildren();
    const item=examples[index];
    const heading=build(host,'div','','cp-head');
    build(heading,'span','选做 · 模拟排错');
    build(heading,'span',(index+1)+' / '+examples.length);
    const title=build(host,'h3',item.ask);
    title.tabIndex=-1;
    const terminal=build(host,'div','','cp-terminal');
    build(terminal,'div',index===3?item.command:'$ '+item.command);
    build(terminal,'div',item.output);
    const list=build(host,'div','','cp-picks');
    const hint=build(host,'div','','cp-reply');
    hint.setAttribute('role','status');
    const follow=build(host,'div','');
    const clues=['看报错中是哪一个名字没有找到。','先确认执行的是脚本本身，还是脚本中的读文件操作。','找一找由脚本自己打印的那行字。','能看到原命令和报错前缀吗？'];
    const choices=item.options.map((option,i)=>button(list,option,'cp-option',()=>{
      if(!retry(i,i===item.pick))finish(i);
    }));
    const retry=Journey.retry(hint,choices,clues[index],finish);
    function finish(i){
      hint.replaceChildren();
      const correct=i===item.pick;
      choices.forEach((b,j)=>{
        b.disabled=true;
        if(j===item.pick){b.classList.add('cp-good');b.textContent='✓ '+b.textContent;}
        if(!correct&&j===i){b.classList.add('cp-wrong');b.textContent='你选了 · '+b.textContent;}
      });
      build(hint,'strong',correct?'判断有依据':'看一下这条线索');
      build(hint,'p',item.evidence);
      const track=build(hint,'div','','cp-track');
      ['② 找程序','③ 尝试启动','④ 运行读文件'].forEach((s,k)=>{
        const step=build(track,'span',s,k===item.stop?'cp-stop':'');
        if(k===item.stop)build(step,'b','停在这里');
      });
      if(item.stop===-1)build(hint,'small','还不能标出停止位置。');
      build(hint,'p',item.check);
      if(item.compare)compare(follow);
      const row=build(follow,'div','','cp-tools');
      button(row,'再判一次','cp-tab',()=>render(true));
      if(index+1<examples.length)button(row,'下一例','cp-go',()=>{index++;render(true);});
      else button(row,'回到课程','cp-go',()=>{
        const dest=document.getElementById('caseEnd');
        dest.tabIndex=-1;dest.focus();dest.scrollIntoView({block:'start'});
      });
      hint.tabIndex=-1;
      hint.focus({preventScroll:true});
      const more=build(follow,'a','换一条记录自己判断 →','tutor-link');more.href='try.html#debug';
      hint.scrollIntoView({block:'nearest'});
    }
    const foot=build(host,'div','','cp-foot');
    build(foot,'small','只在网页里模拟，不计成绩。');
    if(index>0)button(foot,'从头练','cp-restart',()=>{index=0;render(true);});
    if(focus){title.focus({preventScroll:true});host.scrollIntoView({block:'start'});}
  }
  render();
})();
