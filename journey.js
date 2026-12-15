// Browser-only study history. Simulation never changes formal marks.
window.Journey=(()=>{
  'use strict';
  const key='flight.archive.v1';
  const skills={
    paths:['路径转换','w1d','在 Windows 存一张相机图片，换到 WSL 中读取。','先看系统与盘符，再检查每层目录和文件名。'],
    dir:['目录定位','w1','从仿真目录定位小车运行日志。','先确认当前位置，再沿相对路径逐层查找。'],
    debug:['程序排错','w1b','判断日志分析工具在哪一步停止。','读原命令和报错前一行，区分查找、启动和运行。'],
    lookup:['命令与参数','w1b2','让同一个分析工具处理另一份记录。','找出要运行的程序，再看传给它的参数。'],
    process:['程序与进程','w1c','确认后台的仿真记录器是否还在运行。','分清磁盘上的程序文件、窗口和正在运行的实例。'],
    verify:['核验 AI 建议','w1z','检查 AI 对实验失败的推测，决定先验证哪一项。','分开事实和推测，寻找能推翻猜测的证据。'],
    code:['追踪执行顺序','studio#trace','对照离线小车日志，检查累计距离是否合理。','按执行顺序跟踪每次变化，保留上一步的值。'],
    docs:['阅读文档与方案','','从工具说明里提取条件，设计一个可验证的小实验。'],
    robot:['机器人通信与仿真','','区分旧记录与仿真新产生的结果。'],
    vision:['视觉与实验设计','','检查数据来源，确认测试结果能支持哪个结论。'],
    build:['编写与调试代码','','记录运行依据、独立修改和错误恢复。']
  };
  const link=id=>skills[id][1].replace(/^(\w+)/,'$1.html');
  const causes={
    start:'系统或起点',order:'执行顺序',term:'术语或原理',read:'遗漏证据',guess:'误信推测',memory:'回忆困难',other:'其他'
  };
  const tips={
    start:'先圈出系统和当前位置，别急着改文件。',order:'一次只追踪一步，记下前后的值。',
    term:'换一个熟悉的例子解释关键词，再回来看这题。',read:'遮住结论，先读原始输出中的关键一行。',
    guess:'试着找一个能推翻猜测的例子。',memory:'先凭记忆说一遍，再翻笔记对照。',other:'换个例子，只改变一个条件。'
  };
  const levels=['看过讲解','用过提示','无提示完成','无提示完成变式'];
  const day=()=>new Date(Date.now()+28800000).toISOString().slice(0,10);
  const valid=id=>Object.hasOwn(skills,id);
  function records(){
    try{const a=JSON.parse(localStorage.getItem(key)||'[]');return Array.isArray(a)&&a.every(x=>x&&typeof x.date==='string'&&Number.isFinite(Date.parse(x.date))&&typeof x.detail==='string')?a:null;}catch{return null;}
  }
  const validRun=r=>r&&Number.isInteger(r.help)&&r.help>=0&&r.help<4&&
    Number.isInteger(r.variant)&&r.variant>=0&&r.variant<3&&
    (r.cause===''||Object.hasOwn(causes,r.cause))&&typeof r.fixed==='boolean'&&
    (r.first===undefined||(Number.isInteger(r.first)&&r.first>=0&&r.first<=2));
  function save(item){
    const a=records();if(!a)return false;
    try{localStorage.setItem(key,JSON.stringify([item,...a]));return true;}catch{return false;}
  }
  function describe(run){
    const before=run.first===undefined?'':'首次 · '+levels[run.first]+'　→　换题 · ';
    return before+(run.help===3?'无提示完成':levels[run.help])+(run.fixed?' · 已改正':'')+(run.cause?' · '+causes[run.cause]:'');
  }
  function summary(){
    const state={};
    for(const id of Object.keys(skills))state[id]={id,entries:[],runs:[],level:-1};
    for(const x of (records()||[]).filter(x=>valid(x?.skill)).reverse().sort((a,b)=>a.date.localeCompare(b.date))){
      const s=state[x.skill];s.entries.unshift(x);
      if(!validRun(x.run))continue;
      s.runs.unshift(x);s.last=x;
      const hit=x.run.help>=2;
      if(hit&&s.due&&s.due>x.date)continue;
      s.level=hit?Math.min(s.level+1,3):-1;
      s.due=new Date(Date.parse(x.date)+[1,3,7,30][Math.max(0,s.level)]*86400000).toISOString().slice(0,10);
    }
    return state;
  }
  // One clue before revealing a result. Does not store guesses or grades.
  function retry(host,buttons,clue,explain){
    return function guard(i,correct){
      if(correct||host.dataset.retried)return false;
      host.dataset.retried='1';
      const row=document.createElement('div');row.className='one-clue';
      const p=document.createElement('p');p.textContent='再想一次　'+clue;
      const show=document.createElement('button');show.type='button';show.textContent='直接看解释';
      show.onclick=()=>explain(i);
      row.append(p,show);host.replaceChildren(row);
      buttons[i].disabled=true;
      buttons.find(b=>!b.disabled)?.focus({preventScroll:true});
      row.scrollIntoView({block:'nearest'});return true;
    };
  }
  return {skills,key,levels,day,causes,tips,describe,summary,records,save,valid,validRun,link,retry};
})();
