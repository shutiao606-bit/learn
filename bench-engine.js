// A small model of the lesson's folders, scripts and recording tasks.
// No shell, browser files, real commands or network. Replay is deterministic.
window.FlightBench=(()=>{
  'use strict';
  const topics=['路径转换','相对路径','终端与目录','命令与参数','报错定位','程序与进程','核验 AI'];
  const script='/app/read.py';
  const read='python3 '+script+' ';
  const clean=raw=>raw.trim().replace(/\s+/g,' ');
  const handles=['sample','view','feed','pause'];
  const samplePaths=[['a','b'],['red','blue'],['east','west'],['d1','d2']];
  const explain=[
    '盘符、每层文件夹和文件名一起确定位置。只看文件名或“打开成功”，可能把两次采集混在一起。',
    '这份脚本按当前目录查找相对路径。起点一变，同样的命令就能读到另一份文件。脚本所在的目录没有变。',
    'ls 可以隔着目录看文件，cd 移动自己，pwd 验证自己在哪里。文件同名时，需要把位置和目录清单放在一起核对。',
    '比较输入时，保留解释器、脚本和运行目录。脚本记录的实际输入比一个汇总数字更能区分两次实验。',
    '沿着启动命令、加载脚本、读取数据的顺序找第一处失败。修正后报错位置后移，也是一条新证据。',
    '窗口只负责显示，进程负责处理，数据源提供输入。任务存在、窗口可见、文件增长是三个可以分开检查的现象。',
    '先找会推翻说法的观察，再做最小验证。保留实际地址、输入标识与结果，结论只覆盖这次观察。'
  ];
  function spec(topic,seed,round){
    const [old,now]=samplePaths[(seed+round)%samplePaths.length];
    const first='/flight/'+old,second='/flight/'+now;
    const letter='def'[(seed+round)%3],root='/mnt/'+letter+'/cam';
    const suffix=round?'right.jpg':'left.jpg';
    const value=12+(seed%20),other=value+7;
    const pair=(a,b)=>({[a]:['旧批次 '+old,value],[b]:['目标批次 '+now,other]});
    const common={topic,round,old,now,first,second,reason:explain[topic]};
    if(topic===0){
      const a=root+(round?'/'+old:'')+'/'+suffix,b=root+'/'+now+'/'+suffix;
      return {...common,title:round?'两次采集，同名照片':'成功打开，却读错了图',
        goal:'采集单写着 '+letter.toUpperCase()+':\\cam\\'+now+'\\'+suffix+'。先试原命令，再让脚本读到目标照片。',
        start:root,a,b,cmd:read+a,files:pair(a,b),
        checks:['重现旧图','读到目标图'],question:'哪一层决定了读到的批次？为什么错误路径也可以打开？',
        hints:['先运行原命令，把“实际打开”与采集单从盘符开始逐层对齐。','默认 WSL 里，盘符换成 /mnt/ 加小写盘符。把 cam 后的每一段单独看。用 ls 看当前目录，进入目标批次再选照片。']};
    }
    if(topic===1){
      const arg=round?'logs/pos.csv':'run.csv';
      const a=first+'/'+arg,b=second+'/'+arg;
      return {...common,title:round?'多了一层，起点怎么选？':'命令没变，读数变了',
        goal:'同一条命令先读 '+old+' 再读 '+now+'。只换起点，保留输入 '+arg+'。',
        start:first,a,b,arg,cmd:read+arg,files:pair(a,b),
        checks:['在 '+old+' 读取','同命令换起点'],question:'实际路径由哪两部分拼成？如果把输入换成完整地址，换起点还有用吗？',
        hints:['先记下第一次实际打开的位置。两个批次都在 /flight 下，切换到另一个批次，重跑原命令。','用 ls .. 看上一级。可以点目录进入，或用 cd 加目标目录的完整地址。记得重跑原命令，别把输入也换了。']};
    }
    if(topic===2){
      const from=round?first+'/raw':first,to=round?second+'/raw':second;
      return {...common,title:round?'同名目录里的错位':'看过目录，等于进去了吗？',
        goal:'目标是站在 '+to+' 里查看 data.csv。先试列出远处的目录，再用位置和清单验证。',
        start:from,a:from,b:to,cmd:'ls '+to,files:pair(from+'/data.csv',to+'/data.csv'),
        checks:['从外面查看','确认已进入','在里面列文件'],question:'两次看到的名单相同，哪条额外证据能确认位置已经变了？',
        hints:['ls 后面加目录，只查看那里。先看一次 pwd，再把目录切到目标。','cd 后接完整目录可以直接进入。进入后分别用 pwd 和不带目标的 ls 核对，两者顺序不限。']};
    }
    if(topic===3){
      const a=first+'/left.csv',b=first+'/right.csv';
      return {...common,title:round?'读数相同，输入相同吗？':'给同一份脚本换一份数据',
        goal:'用 read.py 依次比较 left.csv 和 right.csv。保持同一个工作目录，只换数据文件。',
        start:first,a,b,cmd:read+'left.csv',files:{[a]:['左相机',value],[b]:['右相机',round?value:other]},
        checks:['读取左相机','只换输入读右相机'],question:round?'为什么两次结果相等，仍能确定输入换了？':'两次命令中什么保持了不变？你用什么验证改动生效？',
        hints:['命令分三段。先看谁启动，再看谁处理，最后看处理什么。','用 ls 看可用文件名。点文件将它填入命令末尾，先观察再运行。不要改工作目录。']};
    }
    if(topic===4){
      const a=first+'/data.csv',b=first+'/raw/data.csv';
      return {...common,title:round?'拒绝访问发生在哪一层？':'修完一个错误，又冒出一个',
        goal:round?'先复现拒绝访问。采集单授权使用当前目录 raw 下的 data.csv，请改读这份副本。':'先试原命令。只改启动程序的拼写，再查清数据在哪一层。目标是 raw 里的 data.csv。',
        start:first,a,b,cmd:round?read+'data.csv':'pythn3 '+script+' data.csv',
        files:round?{[a]:null,[b]:['公开副本',other]}:{[b]:['本次记录',other]},
        checks:round?['定位读取被拒','读授权副本']:['复现启动失败','定位文件错误','读到目标'],
        question:'哪次输出说明脚本已经启动？成功以后还需要核对什么？',
        hints:round?['先看报错前有没有脚本自己的输出。核对采集单给的目标地址。','无需更改权限。在当前位置用 ls 找 raw，查看其中的文件。保持启动命令和脚本不变。']:
          ['第一次报错时，脚本还没开始。先检查命令最前面的单词，其余保持不变。','启动程序写作 python3。重试后，在当前目录用 ls，再查看 raw 目录。只改数据那一段。']};
    }
    if(topic===5){
      return {...common,title:round?'有输入，为什么没新增记录？':'关了窗口，记录还在吗？',
        goal:round?'输入已连接。先观察一次，再恢复 B 的写入，最后用新增行数验证。':'A 和 B 同时记录。关闭查看窗口后采样，找出哪一路没写入。只修那一路，再次采样。',
        checks:round?['观察停写','恢复 B','再次采样']:['关窗后采样','恢复输入','再次采样'],
        question:round?'数据源和任务的状态分别说明什么？':'窗口关闭后，哪一路仍然有证据证明在写？B 没有新行的原因是什么？',
        hints:['采样会让模拟时间走 10 秒。对比两次行数，单看运行状态不足以判断写入。',round?'看 B 的任务是否暂停。输入已接通，只改任务状态，再采样。':'比较 A 和 B 的输入是否到达。保持窗口关闭，恢复缺失的输入再采样。']};
    }
    const a=first+'/frame.csv',b=second+'/frame.csv';
    return {...common,title:round?'“删除了”还是“找错了”？':'相同输出能认出同一份文件吗？',
      goal:round?'AI 示例说“找不到 frame.csv，原文件一定被删了”。先复现，再去 '+second+' 查证。':
        'AI 示例说“结果为 '+value+' 就一定读到了 '+old+'”。保持读取方法，用 '+old+' 和 '+now+' 两批数据检验。',
      start:first,a,b,cmd:read+'frame.csv',files:round?{[first+'/plan.csv']:['任务清单',1],[b]:['采集单 '+now,value]}:{[a]:['采集单 '+old,value],[b]:['采集单 '+now,value]},
      checks:round?['复现找不到','核实目标存在']:['记录第一批','检查第二批'],question:'哪条证据推翻了 AI 的结论？还有什么不能从这次结果推断？',
      hints:['先试原命令。把观察和推断分开，结果和输入地址要分别记录。','从 /flight 下找第二个批次。可以切换起点重跑，也可以提供完整路径，核对输出中的采集标识。']};
  }
  function tree(files){
    const dirs=new Map([['/',[]]]);
    for(const path of [script,...Object.keys(files)]){
      let dir='/';
      for(const name of path.slice(1).split('/')){
        const next=(dir==='/'?'':dir)+'/'+name;
        if(!dirs.get(dir).includes(name))dirs.get(dir).push(name);
        if(next!==path&&!dirs.has(next))dirs.set(next,[]);
        dir=next;
      }
    }
    return dirs;
  }
  function join(cwd,path){
    const out=path.startsWith('/')?[]:cwd.split('/').filter(Boolean);
    for(const part of path.split('/')){
      if(part==='..')out.pop();
      else if(part&&part!=='.')out.push(part);
    }
    return '/'+out.join('/');
  }
  function initial(c){
    return {cwd:c.start||'',phase:0,log:[],proof:[],pwd:false,list:false,
      viewer:true,feed:!!c.round,running:!c.round,seconds:0,a:31,b:18};
  }
  function capture(s,event){
    s.proof.push(event);s.phase++;
  }
  function recorders(s,c,op){
    const t={op,location:'第 '+s.seconds+' 秒',text:'',info:''};
    if(op==='view')t.text=(s.viewer=!s.viewer)?'查看窗口已打开':'查看窗口已关闭';
    if(op==='feed')t.text=(s.feed=!s.feed)?'B 已收到输入':'B 输入已断开';
    if(op==='pause')t.text=(s.running=!s.running)?'B 的记录任务已恢复':'B 的记录任务已暂停';
    if(op==='sample'){
      const before=s.b,works=s.feed&&s.running;
      s.seconds+=10;s.a+=4;if(works)s.b+=4;
      t.location=s.seconds+' 秒 · '+(s.viewer?'窗口开启':'窗口关闭');
      t.text='A　'+(s.a-4)+' → '+s.a+' 行　　B　'+before+' → '+s.b+' 行';
      t.info='B 输入'+(s.feed?'正常':'中断')+'，任务'+(s.running?'运行中':'已暂停')+'。';
      if(!s.phase&&s.feed===!!c.round&&s.running===!c.round&&(c.round||!s.viewer))capture(s,t);
      else if(s.phase===2&&works&&(c.round||!s.viewer))capture(s,t);
      else if(!s.phase)t.info+=c.round?' 请先重现原来的停写状态。':' 先关闭查看窗口，保留 B 的原状态观察一次。';
      else if(!c.round&&s.viewer)t.info+=' 保持窗口关闭，再验证。';
    }
    if(s.phase===1&&s.running&&s.feed&&op===(c.round?'pause':'feed')&&(c.round||!s.viewer))capture(s,t);
    if(s.phase===2&&(!s.running||!s.feed)){s.phase=1;s.proof.pop();}
    return t;
  }
  function run(s,c,raw){
    const op=clean(raw);
    if(c.topic===5){
      if(!handles.includes(op))return null;
      const event=recorders(s,c,op);s.log.push(event);return event;
    }
    const words=op.split(' '),[cmd,arg,input]=words;
    const dirs=tree(c.files);
    const t={op,location:s.cwd,text:'',info:'',kind:'ok'};
    const error=(text,info)=>Object.assign(t,{text,info,kind:'error'});
    if(!op||op.length>160||!/^[A-Za-z0-9./_ -]+$/.test(op)||words.length>3)return null;
    function realPath(token){
      const parts=token.split('/');
      let here=token.startsWith('/')?'/':s.cwd;
      for(const name of parts){
        if(!dirs.has(here))return null;
        here=join(here,name);
      }
      return here;
    }
    const address=realPath(arg||'.');
    if(cmd==='pwd'&&words.length===1){
      t.text=s.cwd;
      if(c.topic===2&&s.phase>0&&s.cwd===c.b&&!s.pwd){s.pwd=true;capture(s,t);}
    }else if(cmd==='ls'&&words.length<=2){
      if(dirs.has(address)){
        t.items=dirs.get(address).map(name=>({name,folder:dirs.has(join(address,name)),arg:!arg||arg==='.'?name:arg.replace(/\/$/,'')+'/'+name}));
        t.text=t.items.map(x=>x.name+(x.folder?'/':'')).join('   ');
        t.info='查看 '+address+'，当前位置没有改变。';
        if(c.topic===2&&address===c.b){
          if(s.phase===0&&s.cwd!==c.b)capture(s,t);
          else if(s.phase>0&&s.cwd===c.b&&!s.list&&(!arg||arg==='.')){s.list=true;capture(s,t);}
        }
      }else if(Object.hasOwn(c.files,address)||address===script)t.text=address;
      else error('ls: No such file or directory','在 '+(address||arg)+' 没找到。先查看上一级。');
    }else if(cmd==='cd'&&words.length===2){
      if(dirs.has(address)){
        s.cwd=address;t.text='当前位置 → '+address;t.info='这是模拟器标记。通常 cd 成功时终端没有额外输出。';
        if(c.topic===2&&s.phase>0&&s.phase<3&&address!==c.b){
          s.phase=1;s.proof.length=1;s.pwd=false;s.list=false;
        }
      }else if(Object.hasOwn(c.files,address)||address===script)error('cd: Not a directory','这是文件。cd 只能进入目录。');
      else error('cd: No such file or directory','没能进入 '+(address||arg)+'，仍在原处。试试 ls。');
    }else if(cmd==='python3'){
      if(!arg||realPath(arg)!==script)error('python3: cannot open script','已启动解释器。模拟脚本位于 '+script+'，还没读到数据。');
      else if(!input)error('read.py: 缺少输入','再加一个空格，接上要读取的文件名或地址。');
      else{
        const path=realPath(input);
        t.path=path||input;t.kind='read';
        if(!path||input.endsWith('/')||!Object.hasOwn(c.files,path)){
          error('read.py → FileNotFoundError','脚本已启动，但这里没有可读取的目标文件。');
          if((c.topic===4&&!c.round&&s.phase===1||c.topic===6&&c.round&&!s.phase)&&path===c.a)capture(s,t);
        }else if(c.files[path]===null){
          error('read.py → PermissionError','脚本已运行，读这份数据时被拒绝。核对采集单里的副本位置。');
          if(c.topic===4&&c.round&&!s.phase)capture(s,t);
        }else{
          const [tag,value]=c.files[path];
          t.text=tag+'　·　读数 '+value;
          const same=!!s.proof[0]&&op===s.proof[0].op;
          if(c.topic===1&&(input!==c.arg||s.phase&&!same)){
            t.info='这次能读取，但输入写法变了。保留原命令，只改变所在目录。';
          }else if(c.topic===4){
            if(s.phase===c.checks.length-1&&path===c.b)capture(s,t);
            else t.info='能打开。还需要先复现并区分前面的失败位置。';
          }else if(!s.phase&&path===c.a)capture(s,t);
          else if(s.phase===1&&path===c.b){
            if(c.topic===3&&s.proof[0].location!==s.cwd)t.info='这次连起点也变了。回到第一次的目录，只更换输入。';
            else capture(s,t);
          }else if(!s.phase)t.info='先试原命令，留下可比较的第一次记录。';
          else t.info='这还是原来的目标。比较本次路径和采集单。';
        }
      }
    }else if(!['cd','pwd','ls'].includes(cmd)){
      error(cmd+': command not found','模拟终端没有找到这条命令。脚本尚未启动。');
      if(c.topic===4&&!c.round&&!s.phase&&op===c.cmd)capture(s,t);
    }else return null;
    s.log.push(t);return t;
  }
  // Replay the same search under controlled changes. It uses a fresh simulated state.
  // Never mutate the evidence collected in the original run.
  function contrast(c,flags){
    const s=initial(c);
    if(c.topic===5){
      s.running=true;s.feed=true;
      if(flags[0])run(s,c,'view');
      if(flags[1])run(s,c,'feed');
      if(flags[2])run(s,c,'pause');
      const sample=run(s,c,'sample');
      return {label:'窗口、输入和任务，哪一个会影响写入？',buttons:['关掉窗口','断开 B 输入','暂停 B 任务'],
        lines:[sample.location,sample.info,sample.text],reason:s.b===22?'查看窗口只影响显示。B 收到输入且任务在运行，记录增加了 4 行。':'即使窗口开着，缺少输入或任务暂停都能让记录停止增长。'};
    }
    if(c.topic===2){
      if(flags[0])run(s,c,'cd '+c.b);
      const ls=run(s,c,flags[1]?'ls':'ls '+c.b);
      return {label:'同一份清单能说明你在哪儿吗？',buttons:['进入目标目录','去掉 ls 后面的地址'],
        lines:['$ '+ls.op+' → '+ls.text,'查看 '+(flags[1]?s.cwd:c.b),'$ pwd → '+s.cwd],
        reason:s.cwd===c.b?'此时查看的是自己脚下的目录。':'清单里都能出现 data.csv。要验证人在哪里，仍要看 pwd。'};
    }
    if(c.topic===4){
      let cmd=flags[0]?'python3':'pythn3';
      const result=run(s,c,cmd+' '+script+' '+(flags[1]?'raw/':'')+'data.csv');
      return {label:'只修命令或只改地址，失败位置会怎样变？',buttons:['修正启动拼写','补上 raw 目录'],
        lines:['$ '+result.op,result.path?'尝试 '+result.path:'脚本还未启动',result.text],
        reason:result.info||'现在脚本能运行，数据也来自采集单指定的副本。'};
    }
    if(c.topic===3){
      const result=run(s,c,read+(flags[0]?'right.csv':'left.csv'));
      return {label:'只换输入，结果一定会变吗？',buttons:['换成右相机'],
        lines:['$ '+result.op,'实际打开 '+result.path,result.text],
        reason:c.round?'两份数据读数相同，标识却不同。要核对输入，不能只比较汇总数字。':'脚本和起点都固定了。现在可以比较左右相机这两份数据。'};
    }
    const arg=c.topic===0?c.b.split('/').at(-1):c.arg||'frame.csv';
    const dir=c.topic===0?c.b.slice(0,c.b.lastIndexOf('/')):c.second;
    if(flags[0])run(s,c,'cd '+dir);
    const result=run(s,c,read+(flags[1]?c.b:arg));
    return {label:'只换起点，完整地址也会跟着变吗？',buttons:['切换到目标目录','固定完整地址'],
      lines:['起点 '+s.cwd,'输入 '+(flags[1]?c.b:arg),'实际查找 '+result.path,result.text],
      reason:flags[1]?'输入从 / 开始。试着再切换一次起点，看实际查找的地址。':'当前输入是相对路径。把它接在起点后面，再对照实际查找的地址。'};
  }
  function replay(c,attempt){
    const s=initial(c);
    for(const op of attempt.ops){
      if(s.phase===c.checks.length||!run(s,c,op))return null;
    }
    s.complete=s.phase===c.checks.length;
    return s;
  }
  const attempt=()=>({ops:[],help:0,note:'',result:''});
  const create=(topic,seed)=>({v:1,topic,seed,rounds:[attempt()]});
  const valid=x=>{
    const index=(n,max)=>Number.isInteger(n)&&n>=0&&n<=max;
    if(!x||x.v!==1||!index(x.topic,6)||!index(x.seed,999999)||!Array.isArray(x.rounds)||![1,2].includes(x.rounds.length))return false;
    return x.rounds.every((r,i)=>{
      if(!r||!index(r.help,2)||typeof r.note!=='string'||r.note.length>800||
        !Array.isArray(r.ops)||r.ops.length>64||r.ops.some(op=>typeof op!=='string'||op.length>160)||
        !['','verified','later'].includes(r.result)||i<x.rounds.length-1&&r.result!=='verified')return false;
      const state=replay(spec(x.topic,x.seed,i),r);
      return !!state&&(r.result!=='verified'||state.complete);
    });
  };
  const labels={sample:'采样 10 秒',view:'切换窗口',feed:'切换 B 输入',pause:'切换 B 任务'};
  const describe=t=>[t.location+' · '+(Object.hasOwn(labels,t.op)?labels[t.op]:t.op),t.path,t.text].filter(Boolean).join('\n');
  function summary(x){
    if(!valid(x))return '';
    return x.rounds.map((a,i)=>{
      const c=spec(x.topic,x.seed,i),s=replay(c,a);
      const status=a.result==='later'?'留待复习':s.complete?'已验证':'进行中';
      return [c.title+' · '+status+(a.help?' · 用过提示':''),...s.proof.map(describe),a.note&&'我的解释　'+a.note].filter(Boolean).join('\n');
    }).join('\n\n');
  }
  return {topics,create,contrast,spec,replay,valid,summary,read,attempt,labels,describe,join};
})();
