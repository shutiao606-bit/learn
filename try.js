(()=>{
  'use strict';
  const $=id=>document.getElementById(id);
  const J=Journey;
  // All paths, logs and outputs are made-up examples.
  const data={
    paths:{
      env:'Windows → WSL · 默认挂载位置',goal:'让图片读取程序找到同一张照片',
      demo:'例如，Windows 的 G:\\data\\x.png，在 WSL 里会写成 /mnt/g/data/x.png。看盘符、分隔符和原文件名。',
      hint:'先检查目标路径的开头，再逐段核对斜线和字母大小写。',change:'换了盘符，文件夹和文件名不变。',
      ask:'写出完整的 WSL 路径',placeholder:'输入文件地址',cause:'start',
      build(i){
        const d=['D','E','F'][i],a='/mnt/'+d.toLowerCase()+'/cam/Run.jpg';
        return ['图片在 '+d+':\\cam\\Run.jpg',a,'从 '+d+' 盘进入，依次经过 cam 和 Run.jpg。文件名大小写保持原样。'];
      }
    },
    dir:{
      env:'Linux · 模拟日志目录',goal:'预测程序会到哪里找日志',
      demo:'例如，从 /a 开始读 b.txt，实际查找 /a/b.txt。起点换到 /a/c，就会查找 /a/c/b.txt。',
      hint:'从当前目录开始接上相对文件名，别从脚本目录开始。',change:'只换工作目录，脚本不切换目录。',
      ask:'写出它会查找的完整路径',placeholder:'输入文件地址',cause:'start',
      build(i){const d=['/sim','/sim/run','/log'][i];return ['脚本位置   /app/read.py\n工作目录   '+d+'\n读取文件   pos.csv',d+'/pos.csv','脚本运行中没有切换目录，所以起点始终是 '+d+'。查找位置不能证明文件一定存在。'];}
    },
    debug:{
      env:'Linux · 终端记录',goal:'找出分析工具在哪一步停下',
      demo:'例如，看到脚本自己打印了“开始计算”，至少说明脚本已启动。只剩一句“拒绝访问”就无法确定这一点。',
      hint:'谁打印了这条消息？有没有证据说明工具已经开始工作？',change:'命令相同，只换终端输出。',
      ask:'现在能确定什么？',cause:'read',
      build(i){return ['$ scan log.csv\n'+['bash: scan: command not found','scan: 正在读取文件\n打开 log.csv 时被拒绝','Permission denied  （仅剩结尾）'][i],
        ['没找到命令','已经启动，读文件受阻','证据不够'][i],
        ['错误由命令解释器报告，目标程序没有启动。先查命令名和当前环境。','工具已打印读取提示。先核对打开的文件和访问条件。','启动时和读取时都可能被拒绝。补全报错前缀和前一行才能判断。'][i],
        ['没找到命令','已经启动，读文件受阻','证据不够']];}
    },
    lookup:{
      env:'Linux · 自定义日志工具',goal:'根据文档找出要读取的输入文件',
      demo:'例如，工具说明为 view 输入 输出。执行 view a.txt b.txt 时，a.txt 在输入位置。',
      hint:'先跳过工具名，再按文档中位置和实际词语一一对照。',change:'调用不变，只换工具说明中的参数顺序。',
      ask:'输入文件是哪一个？',cause:'order',
      build(i){const order=['输入  配置  输出','输出  输入  配置','配置  输出  输入'][i],names=['a.csv','b.csv','c.csv'];
      return ['文档  tool  '+order+'\n调用  tool  a.csv  b.csv  c.csv',names[i],'说明里输入是第 '+(i+1)+' 个参数。程序名 tool 本身不占参数位置。',names];}
    },
    process:{
      env:'模拟系统 · 记录工具',goal:'判断记录程序是否仍在运行',
      demo:'磁盘上的播放器可以一直存在。只有运行起来才有进程，一个进程也可能显示多个窗口。',
      hint:'找正在运行的实例清单，文件和窗口不能直接代替它。',change:'只改变当前能看到的系统信息。',
      ask:'此时有几个记录工具进程？',cause:'term',
      build(i){return ['程序名   recorder\n'+['只知道打开了两个窗口','完整进程列表中有一条 recorder','完整进程列表中有两条 recorder'][i],['无法确定','1 个','2 个'][i],i?'当前完整清单中每条 recorder 记录对应一个运行实例。':'没有进程清单，仅凭窗口数无法确认。',['无法确定','1 个','2 个']];}
    },
    verify:{
      env:'AI 模拟回答 · 未联网',goal:'判断一条建议是否值得采纳',
      demo:'程序显示“文件没有找到”，可能是目录不对。若有人推断文件已删除，先找一条能推翻它的观察。',
      hint:'结论超出了你看到的范围吗？能用一次只读检查验证吗？',change:'保留原始记录，只换 AI 的建议。',
      ask:'如何处理这条回复？',cause:'guess',
      build(i){return ['现象   打开 ./frame.png 失败，提示找不到文件\nAI   '+['肯定被删了，直接重新下载。','先核对当前目录和里面的文件名。','一定是图片损坏了，立刻换一张。'][i],
      i===1?'可先照此核对':'证据不足，先不采纳',
      ['相对位置找不到，不代表文件已被删除。先核对起点。','查看目录和文件名能检验路径假设，无需改文件。','没有找到文件还不能说明图像内容有问题。先确认读取位置。'][i],
      ['可先照此核对','证据不足，先不采纳','无需验证，确认了原因']];}
    },
    code:{
      env:'Python · 离线距离模拟',goal:'预测停车时保存的距离',
      demo:'例如，初始距离是 1 米，每轮增加 2 米，做两轮后依次是 3、5 米。先写出变化再计算。',
      hint:'初始距离是几米？循环每次加几米？逐行记下新值。',change:'只改变循环次数。',
      ask:'最后输出的整数是多少？',placeholder:'只填数字',cause:'order',
      build(i){const n=i+2;return ['d = 0\nfor t in range('+n+'):\n    d = d + 3\nprint(d)',String(3*n),'循环执行 '+n+' 次。距离依次为 '+Array.from({length:n+1},(_,k)=>k*3).join(' → ')+' 米。'];}
    }
  };
  const pick=()=>location.hash.slice(1);
  const id=Object.hasOwn(data,pick())?pick():'paths';
  const spec=data[id], skill=J.skills[id], state=J.summary()[id];
  let variant=state.last?(state.last.run.variant+1)%3:0;
  let initial,round=0, attempts=0, helped=false, finished=false, revealed=false, missed=false, fixed=false, firstOK=false;
  const cue=(el)=>{el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'});};
  const stage=n=>Array.from($('rail').children).forEach((el,i)=>{
    el.classList.toggle('past',i<n);if(i===n)el.setAttribute('aria-current','step');else el.removeAttribute('aria-current');
  });
  $('title').textContent=skill[0];$('why').textContent=skill[2];$('source').href=J.link(id);
  $('system').textContent=spec.env;$('demo').textContent=spec.demo;
  for(const [k,v] of Object.entries(J.causes))$('cause').add(new Option(v,k));
  $('cause').onchange=()=>$('tip').textContent=J.tips[$('cause').value]||'';
  const mode=state.last?.run.help??0;
  function start(){
    const [scene,answer,why,options]=spec.build(variant);
    $('model').hidden=false;
    attempts=0;helped=false;finished=false;
    $('cue').textContent=round?'先自己想步骤，再核对。用提示也能继续。':'';
    $('stage').textContent=round?'02 / 换一个条件':'01 / 先试一遍';
    $('goal').textContent=spec.goal;$('scene').textContent=scene;$('ask').textContent=spec.ask;
    $('prior').textContent=round?spec.change:mode>=2?'上次完成后已换题。先自己想步骤，需要时再看提示。':mode===1?spec.hint:skill[3];
    const repeat=state.runs.length>=2&&state.last.run.cause&&state.last.run.cause===state.runs[1].run.cause;
    $('model').open=!round&&(mode===0||!!repeat);
    if(!round&&repeat)$('prior').textContent='上两次都记了「'+J.causes[state.last.run.cause]+'」。'+J.tips[state.last.run.cause];
    helped=$('model').open||(!round&&mode===1);
    $('model').ontoggle=()=>{if($('model').open&&!finished)helped=true;};
    $('feedback').replaceChildren();$('answers').replaceChildren();$('after').hidden=true;$('help').hidden=false;
    $('hint').disabled=false;$('next').hidden=!!round;$('end').className=round?'j-main':'';
    $('end').textContent=round?'用自己的话复述':'先记下这次';
    stage(round?2:0);
    function tip(){
      helped=true;$('hint').disabled=true;
      $('feedback').textContent=(attempts?'先别急着换答案。':'')+spec.hint;
    }
    $('hint').onclick=tip;
    $('ai').onclick=()=>{helped=true;FlightTutor.open([spec.env,spec.goal,scene,spec.ask].join('\n'));};
    $('explain').onclick=()=>finish(false);
    function check(value){
      if(finished)return;
      attempts++;
      if(value===answer){finish(true);return;}
      missed=true;
      if(attempts>=2){finish(false);return;}
      tip();
      if(!options){
        $('response').focus();$('response').select();
        if(id==='paths'&&value.startsWith('/mnt/')){
          $('feedback').textContent=value.split('/')[2]!==answer.split('/')[2]?'盘符位置再核对一下，注意大小写。':'起点已经找对了。再逐段检查目录、文件名和扩展名，看看大小写是否保留。';
        }
      }
    }
    function finish(ok){
      if(finished)return;finished=true;
      $('cue').textContent='';
      const self=ok&&!helped&&attempts===1;
      if(!ok)revealed=true;
      if(!round)firstOK=ok;
      fixed=ok&&(attempts>1||!!round&&!firstOK);
      const help=self?(round?3:2):ok?1:0;
      if(!round)initial=help;
      $('outcome').textContent=J.describe({help,first:round?initial:undefined,fixed});
      $('outcome').dataset.help=String(help);
      $('answers').querySelectorAll('input,button').forEach(b=>b.disabled=true);
      $('help').hidden=true;$('after').hidden=false;
      const label=document.createElement('b');label.textContent=ok?'核对一致':'一起看依据';
      const detail=document.createElement('p');detail.textContent=answer+'。'+why;
      $('feedback').replaceChildren(label,detail);
      if(!ok){
        const check=document.createElement('p');
        check.textContent='对照一个不同的例子。'+spec.demo;
        $('feedback').append(check);
      }
      if(!round)stage(1);
      $('after').scrollIntoView({block:'nearest'});
    }
    if(options){
      const order=options.slice();
      order.push(...order.splice(0,Math.floor(Math.random()*order.length)));
      for(const v of order){
        const b=document.createElement('button');b.textContent=v;b.type='button';
        b.onclick=()=>{b.disabled=true;b.classList.add('chosen');check(v);};
        $('answers').append(b);
      }
    }else{
      const f=document.createElement('form'),input=document.createElement('input'),btn=document.createElement('button');
      input.id='response';input.required=true;input.placeholder=spec.placeholder;input.maxLength=120;input.autocomplete='off';input.spellcheck=false;
      input.setAttribute('aria-labelledby','ask');input.autocapitalize='none';if(id==='code')input.inputMode='numeric';
      btn.textContent='核对';btn.className='j-main';f.append(input,btn);$('answers').append(f);
      f.onsubmit=e=>{e.preventDefault();if(input.value.trim())check(input.value.trim());else input.focus();};
    }
    $('answers').onfocusin=()=>{if(!round&&!finished)stage(1);};
  }
  $('next').onclick=()=>{round=1;variant=(variant+1)%3;start();cue($('goal'));};
  $('end').onclick=()=>{
    $('model').hidden=true;$('solve').hidden=true;$('reflect').hidden=false;stage(3);
    if((missed||revealed)&&!$('cause').value)$('tip').textContent='如果卡在「'+J.causes[spec.cause]+'」，可以试试这招。'+J.tips[spec.cause];
    cue($('reflect').querySelector('h2'));
  };
  $('back').onclick=()=>{$('model').hidden=false;$('reflect').hidden=true;$('solve').hidden=false;stage(round?2:1);};
  $('reflect').onsubmit=e=>{
    e.preventDefault();
    const detail=$('thought').value.trim();
    if(!detail){$('message').textContent='请写下自己的判断依据，或直接结束。';return;}
    const help=Number($('outcome').dataset.help);
    const run={help,variant,cause:$('cause').value,fixed};
    if(round)run.first=initial;
    const item={id:crypto.randomUUID?.()||String(Date.now()),area:0,skill:id,date:J.day(),name:skill[0]+(round?' · 换条件':' · 模拟'),detail,todo:$('later').value.trim(),run};
    if(!J.save(item)){$('message').textContent='无法写入本机，内容仍在这里。请先自行复制。';return;}
    $('message').textContent='';$('reflect').hidden=true;$('done').hidden=false;
    $('when').textContent='下次可在 '+J.summary()[id].due+' 换个例子复习。'+(run.cause?J.tips[run.cause]:'')+'今天可以停在这里。';
    cue($('done').querySelector('h2'));
  };
  start();
  addEventListener('hashchange',()=>location.reload());
})();
