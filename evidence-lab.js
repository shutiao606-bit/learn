// Tiny counterfactuals. Learners replay a second case without running any command.
window.EvidenceLab=(()=>{
  'use strict';
  const scenes=[
    ['位置能少写一层吗？','目标是 E:\\lab\\a\\x.jpg。两个文件夹都有 x.jpg。','怎样从默认 WSL 目录对应到它？',
      ['保留 a','省去 a'],['E: → /mnt/e','lab → a','x.jpg'],['E: → /mnt/e','lab','x.jpg'],
      '命中 /mnt/e/lab/a/x.jpg','命中 /mnt/e/lab/x.jpg',
      '最后一层文件名相同。只有完整位置一致，才能确定拿到目标图。','如果连盘也换了，先检查路径的哪一段？'],
    ['同名文件，为什么数值变了？','程序读取 raw/x.csv。甲批次在 /a，值为 7。乙批次在 /b，值为 9。','要读到 9，从哪里启动？',
      ['/b','/a'],['起点 /b','接 raw','x.csv'],['起点 /a','接 raw','x.csv'],
      '实际读取 /b/raw/x.csv，得到 9。','实际读取 /a/raw/x.csv，得到 7。',
      '相对地址没变，只换了程序开始寻找的位置。','如果改用 /a/raw/x.csv，改变起点还会影响它吗？'],
    ['看见和到达有什么区别？','当前在 /lab。队友说已经能看到 /raw 的内容。','执行哪条命令后，pwd 才会输出 /raw？',
      ['cd /raw','ls /raw'],['/lab','切换位置','pwd → /raw'],['/lab','只看清单','pwd → /lab'],
      '切换到了目标目录。','列出了另一处的内容，当前位置没动。',
      'pwd 回答“我在哪”。ls 回答“里面有什么”。cd 改变当前位置。','如果没有进入目录的权限，你怎样确认刚才是否真的切换成功？'],
    ['给程序的哪一段换了？','命令是 python3 read.py a.csv。目录内 read.py 和 count.py 都可运行。','保留原方法，改用 b.csv，哪段应该变？',
      ['换最后一段','换中间一段'],['python3','read.py','b.csv'],['python3','count.py','a.csv'],
      '处理方法相同，数据换了。','换了处理脚本，仍在处理原数据。',
      '启动程序、交给它的脚本、传给脚本的数据，按顺序读。','如果两个脚本都输出 12，只看 12 能确认运行的是哪个脚本吗？'],
    ['失败发生在哪一步？','命令是 python3 read.py x.csv。只拿掉一个文件，观察首条失败。','哪种情况能看到 read.py 内部的报错？',
      ['拿掉 x.csv','拿掉 read.py'],['启动 Python','进入 read.py','打开数据失败'],['启动 Python','读取脚本失败','未进入脚本'],
      'read.py 第 5 行，open("x.csv") 报错。','启动程序找不到脚本，里面的代码还没运行。',
      '两次都没有输出图。先定位哪一步已经发生，再查下一步缺的东西。','如果只有“没有图”这一条观察，能确定缺了什么吗？'],
    ['关掉窗口，任务一定停止吗？','任务 38 在后台运行，独立查看器只显示写入的行数。此时文件有 12 行，任务每秒写 1 行。','哪种改变会让文件在接下来 3 秒保持 12 行？',
      ['暂停任务','关闭查看器'],['12 行','任务已暂停','3 秒后 12 行'],['12 行','关闭查看器','3 秒后 15 行'],
      '任务暂停，这 3 秒没有新增。','后台任务仍在工作，文件新增 3 行。',
      '本例查看器只负责展示。真实场景还应检查任务是否在等输入，零增长也可能只是暂时没有数据。','要区分已退出与正在等数据，还要查什么？'],
    ['怎样推翻 AI 的断言？','AI 说“这个目录里找不到，所以所有位置都没有这张图”。','哪一种观察能推翻它？',
      ['按清单核对原图','再问一次 AI'],['采集清单','编号 42','异地找到原图'],['再次询问','说法未变','仍无文件证据'],
      '在另一个位置找到编号 42 的原图，构成反例。','多了一次肯定的说法，文件是否存在仍然未知。',
      '看到目标本身，比重复听到同一个判断更能区分两种可能。','如果只找到同名图片，如何核对是否为同一次采集？']
  ];
  function mount(host,id,day){
    const s=scenes[id];if(!s||!host)return;host.replaceChildren();
    const [title,scene,ask,choices]=s;
    const put=(p,t,v,cls='')=>{const n=document.createElement(t);n.textContent=v;n.className=cls;p.append(n);return n;};
    const el=put(host,'div','','ev-lab');
    put(el,'small','换一个例子 · 只做模拟');put(el,'h3',title);put(el,'p',scene);put(el,'strong',ask);
    const bar=put(el,'div','','ev-bar'),stage=put(el,'div','','ev-stage');
    stage.setAttribute('aria-live','polite');const tried=new Set(),controls=[];
    const offset=(Math.floor(Date.parse(day)/86400000)+id)%2;
    function play(i){
      tried.add(i);
      controls.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
      stage.replaceChildren();
      const trace=put(stage,'ol','','ev-flow');
      s[4+i].forEach(step=>put(trace,'li',step));
      put(stage,'p',s[6+i],'ev-result');
      if(tried.size<2)put(stage,'p','再点另一种做法，观察从哪一步开始不同。');
      else{
        put(stage,'p',s[8]);
        put(stage,'strong',s[9]);
        put(stage,'small','带着这条判断回到原题。这里的模拟不计入作答。');
      }
    }
    for(let j=0;j<2;j++){
      const i=(j+offset)%2,b=put(bar,'button',choices[i]);
      controls[i]=b;b.type='button';b.setAttribute('aria-pressed','false');b.onclick=()=>play(i);
    }
  }
  return {mount};
})();
