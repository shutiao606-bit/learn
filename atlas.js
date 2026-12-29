(()=>{
'use strict';
const S=AtlasStore,main=document.getElementById('main');
const life=Explore.catalog.map(c=>({...c,id:'life-'+c.id,group:Explore.groups[Explore.category(c)]}));
const sets={world:FLIGHT_WORLD,life,engineering:FLIGHT_ENGINEERING,ai:FLIGHT_AI};
const names={world:'看懂社会',life:'过好生活',engineering:'工程科研',ai:'大模型'};
const intros={world:'从一组数字判断一条消息。',life:'日常、家庭与工作中的小决定。收藏保存在「生活通识」里。',engineering:'随专业课按需衔接。这里是模拟练习，正式上机另行核验。',ai:'从核验到工具开发、模型训练与应用。按先修衔接，不增加今天的任务。'};
const base=[
 ['第 1 周 · 路径、命令、进程与排错','index.html#cards','终端 WSL Windows 目录 进程 PATH 命令'],['动手排错 · 模拟终端','bench.html','脚本 路径 验证 开始实验'],
 ['拆解一条招聘要求','life.html#fit','岗位 条件 求职 招聘'],['比较两个工作机会','life.html#career','薪酬 城市 求职 工作 岗位 通勤'],['论文怎么读','papers.html','科研 文献 阅读 摘要 论文'],['写一份实验档案','studio.html#research','科研 项目 成果 档案']
].map(([title,href,idea])=>({title,href,idea,group:'已有工具'}));
const all=[...S.cards,...life,...base];
const paths=[
 ['比较工作机会','工资、路程和照护，哪一个会改变选择？',['wages','access','care','life-payfloor','life-relocation'],3],
 ['核实一条热搜','多家报道能否相互印证？',['lateral','clip','sampling','life-cause','life-axis']],
 ['安排家庭开支','账面结余够，为什么月中还会缺钱？',['life-timing','life-reserve','life-networth','life-chores','life-coverage']],
 ['做一份可靠的实验','从数据到报告，哪些结论需要再查一步？',['split','metric','ablation','claims','handoff'],5],
 ['让 AI 帮忙查记录','能不能找到、能不能调用、说得对不对？',['evidence','contract','mcp','server','rag','evaluate']],
 ['评估一款新设备','看懂耗能、模型体积与真实体验的差别。',['grid','reuse','quant','latency','accessibility']]
];
const alias={budget:'财政 公共政策 政治 治理',wages:'薪资 找工作 选择城市 统计 分布',care:'家庭 养老 时间',survey:'问卷 研究方法',access:'通勤 租房 地理',chain:'产业链 供应链 国际贸易 经济',tokens:'token 大语言模型 LLM',vector:'embedding 向量数据库 嵌入',attention:'Transformer 注意力机制',agent:'工作流 自动化',mcp:'模型上下文协议 tools/list tools/call Model Context Protocol',gradient:'神经网络 训练 梯度下降',loss:'预训练 语言模型',vla:'具身智能',dates:'时区 日期 翻译 英语',mfa:'账号安全 二次验证',contract:'Function Calling 工具调用 结构化输出'};
const by=id=>all.find(c=>c.id===id);
const target=c=>c.href||(c.id.startsWith('life-')?'life.html#read-'+c.id.slice(5):'#'+c.id);
const section=c=>Object.keys(sets).find(k=>sets[k].includes(c));
function add(p,tag,t,cls){const x=document.createElement(tag);if(t!=null)x.textContent=t;if(cls)x.className=cls;p.append(x);return x;}
const el=(p,t,c)=>add(p,'div',t,c);
function link(p,t,u,c){const a=add(p,'a',t,c);a.href=u;return a;}
function btn(p,t,f,cls){const b=add(p,'button',t,cls);b.type='button';b.onclick=f;return b;}
function panel(p,t,cls=''){const box=add(p,'section',null,'panel '+cls);if(t)add(box,'h2',t);return box;}
function row(p,c,sub){
  const a=link(p,'',target(c),'entry'),b=el(a);
  if(sub)add(b,'small',sub);
  add(b,'b',c.title);add(a,'span',c.href||c.id.startsWith('life-')?'↗':'›');return a;
}
function echo(p,text){const out=add(p,'p',text,'notice');out.setAttribute('role','status');return out;}
function routePath(i){
 const [label,q,ids,end]=paths[i],box=panel(main,null,'pathbox');
 add(box,'small','跨领域练习  /  '+label);add(box,'h2',q);
 add(box,'p','按顺序试一个问题就可以停。模拟情景仅供练习。');
 ids.forEach((id,index)=>row(box,by(id),'0'+(index+1)+'　'+by(id).group));
 if(end!==undefined)link(box,'带着结论去「'+base[end].title+'」 →',base[end].href,'solid');
 link(main,'‹ 回知识地图','#world','back');
}
function hero(parent){
  const box=el(parent,null,'hero'),copy=el(box,null,'herocopy');
  add(copy,'small','跨领域练习　/　求职与生活');
  add(copy,'h2','两份工作，怎么选？');
  add(copy,'p','一起算工资、通勤和照护时间。');
  link(copy,'从工资数字看起 →','#path-0','start');
  box.append(document.getElementById('city').content.cloneNode(true));
}
let query='',mode='world',path=-1;
const expanded=new Map();
function home(key){
  if(mode!==key)query='';mode=key;path=-1;
  const h=el(main,null,'line');add(h,'h1','知识地图');add(h,'small','按需选读 · 不改学习进度');
  const records=S.read();
  const input=add(main,'input');input.type='search';input.placeholder='搜通勤、劳动合同、传感器、MCP…';
  input.setAttribute('aria-label','搜索全部领域');input.value=query;
  const results=el(main,null,'results'),body=el(main);
  function search(){
    query=input.value;
    const terms=query.toLowerCase().trim().split(/\s+/).filter(Boolean);results.replaceChildren();body.hidden=!!terms.length;if(!body.hidden)return;
    const matches=all.filter(c=>{
      const s=[c.id,c.title,alias[c.id],c.options,c.feedback,c.group,c.term,c.idea,c.scene,c.why,c.edge,c.ask,c.answer,c.choices,c.example,c.task,c.change,c.check,c.source,records?.[c.id]?.note].flat(3).join(' ').toLowerCase();
      return terms.every(t=>s.includes(t));
    });
    const line=el(results,null,'line');add(line,'b','相关条目 · '+matches.length);btn(line,'清空',()=>{input.value='';search();input.focus()},'quiet');
    const list=panel(results);matches.forEach(c=>row(list,c,c.group));
    if(!matches.length)add(list,'p','试试更短的词。也可以在「今天 → 存灵感」记下没找到的问题，留到下次讨论。');
  }
  input.oninput=search;
  const homeBody=el(body);
  if(key==='world'){
    hero(homeBody);
    const series=add(homeBody,'details',null,'series');add(series,'summary','换个问题 · 新闻、家庭、科研、AI、设备');
    paths.slice(1).forEach(([name,q],i)=>link(series,name+'　›','#path-'+(i+1),'serieslink'));
  }
  const nav=add(body,'nav');nav.setAttribute('aria-label','知识领域');
  Object.keys(sets).forEach(k=>{const a=link(nav,names[k],'#'+k);if(k===key)a.setAttribute('aria-current','page');});
  const list=sets[key], groups=[...new Set(list.map(c=>c.group))];
  add(body,'p',groups.length+' 组 · '+list.length+' '+(key==='life'?'篇':'例')+'　'+intros[key],'muted');
  groups.forEach((g,i)=>{
    const sub=list.filter(c=>c.group===g), d=add(body,'details',null,'group');
    const summary=add(d,'summary');add(summary,'b',g);add(summary,'small',sub.length+(key==='life'?' 篇':' 例'));
    d.open=expanded.has(g)?expanded.get(g):i===0;
    d.ontoggle=()=>{if(d.isConnected)expanded.set(g,d.open)};
    sub.forEach(c=>{const r=records?.[c.id];row(d,c,r?.mark?'留待复盘':r?.note?'有笔记':r?.pick>=0?'已尝试':'')});
  });
  if(key==='life')link(body,'查看生活通识收藏 →','life.html#saved','back');
  else if(key==='engineering')link(body,'回到第 1 周课程 →','index.html#cards','back');
  link(body,'回到今天','life.html','back');search();
}
function saved(){
 const data=S.read();add(main,'h1','我的复盘');
 add(main,'p','这里收集知识地图里的判断题、标记和手记，保存在当前浏览器。换机可在「我的」导出学习与生活备份。','muted');
 if(!data)echo(main,'无法读取本机记录。请检查存储权限，已有记录未覆盖。');
 const records=Object.entries(data||{}).sort((a,b)=>b[1].date.localeCompare(a[1].date));
 const skip=new Set();
 for(const [t,fn] of [['我想再看',(_,r)=>r.mark],['首次判断有偏差',(c,r)=>r.first>=0&&r.first!==c.answer],['其余笔记与练习',()=>true]]){
   const items=records.filter(([id,r])=>!skip.has(id)&&fn(by(id),r)&&(r.mark||r.note||r.pick>=0));
   if(items.length){const box=panel(main,t);items.forEach(([id,r])=>{const c=by(id);skip.add(id);row(box,c,r.date+'  ·  '+c.group+(r.pick<0?'':r.pick===c.answer?'  ·  最近答对':'  ·  再核对'));if(r.note)add(box,'p',r.note,'own');});}
 }
 if(!skip.size)add(main,'p','暂时还没有记录。选一题试试，或把想再看的内容标出来。');
 link(main,'继续浏览知识地图','#world','solid');link(main,'生活通识收藏 →','life.html#saved','back');link(main,'换机备份 →','life.html#mine','back');
}

function simMcp(p){
 const box=panel(p,'动手查一次批次','lab');
 add(box,'small','离线模拟 · 只用虚构数据，不连接设备或调用模型');
 const progress=el(box,null,'rail'),nodes=['协商','列工具','授权','结果'].map(t=>add(progress,'span',t));
 const controls=el(box,null,'controls');
 function choice(label,options){
   const l=add(controls,'label',label),s=add(l,'select');
   options.forEach(([k,t])=>s.add(new Option(t,k)));s.onchange=reset;return s;
 }
 const batch=choice('批次',[['B','B · 空批次'],['A','A · 有记录'],['C','C · 未知']]);
 const allow=choice('调用许可',[['yes','同意只读'],['no','拒绝调用']]);
 const out=add(box,'pre');out.setAttribute('aria-live','polite');
 const line=el(box,null,'line'),next=btn(line,'',()=>{step++;render()},'run');btn(line,'重播',reset,'quiet');
 const last=add(box,'p','','compare');
 let step=0,prior='',current='';
 function reset(){if(current)prior=current;current='';step=0;render()}
 function render(){
   const b=batch.value,ok=allow.value==='yes',data={A:[2,4],B:[]};
   const end=!ok?3:4;
   const msg=['先想想，看到工具名就能知道记录数吗？','initialize → 双方协商协议版本与能力。\n客户端通知初始化完成。','tools/list → count(batch)\n发现只读统计工具。还没有读取记录。',ok?'应用允许按所选批次查询。\n准备请求 count('+b+')。':'应用已拒绝。没有发送 tools/call，结果未知。','tools/call → '+JSON.stringify({name:'count',arguments:{batch:b}})+'\n'+(Object.hasOwn(data,b)?'工具成功返回 '+data[b]?.length+' 条记录。':'工具返回错误，找不到该批次。条数未知。')];
   nodes.forEach((n,i)=>{n.className=i<step?'passed':'';n.removeAttribute('aria-current');if(i===step-1)n.setAttribute('aria-current','step')});
   if(step===end){
     current=b+' 批 · '+(!ok?'未调用':Object.hasOwn(data,b)?data[b].length+' 条':'批次错误');
     if(!ok||!Object.hasOwn(data,b))nodes[step-1].className='stop';
   }
   out.textContent=msg[step];next.disabled=step>=end;next.textContent=next.disabled?'本次已结束':['开始协商','查看工具','核对许可','发起查询'][step];
   last.textContent=(prior?'上次为 '+prior+'。':'')+(current?'本次为 '+current+'。只改一个条件重试。':'');
 }
 render();
}
function live(p,c){
 if(c.id==='mcp'){simMcp(p);return}
 const conf={
   wages:['把最高一份工资改为（千元）',7,60,27,1,x=>['均值 '+((23+x)/5).toFixed(1)+' 千元','中位数 6 千元','其余四人未变。留意均值移动时，排在中间的人有没有换。']],
   access:['乙园区等车时间（分）',0,30,4,1,x=>['单程 '+(29+x)+' 分钟',x<=11?'满足门槛':'超时 '+(x-11)+' 分钟','步行 6 分钟，车上 23 分钟。把门槛固定在 40 分钟。']],
   grid:['乙第二小时平均功率（千瓦）',0,100,20,5,x=>['乙共 '+(90+x)+' 千瓦时','第二小时缺 '+Math.max(0,60-x)+' 千瓦时','假设负荷恒定 60 千瓦。比较总量和分时供需。']],
   water:['新设备每次用水时长（分）',1,12,7,0.5,x=>['每天 '+x*12+' 升','原来 80 升','只改变时长，固定每天两次、每分钟六升。']],
   care:['乙从 16 点出发，路程（分）',0,60,30,5,x=>['空缺 '+x+' 分钟','覆盖 '+(120-x)+' 分钟','甲照护到 16 点，乙 16 点出发赶来。']],
   claims:['10 份中需返工的份数',0,10,2,1,x=>['总耗时 '+(220+20*x)+' 分钟','原来 250 分钟','每份返工另需 20 分钟。']],
   tokens:['预留输出（词元）',50,600,200,50,x=>['可放资料 '+(850-x),'两段共 800','固定指令 150 个词元和总预算 1000。']],
   attention:['第一项权重（%）',0,100,75,1,x=>['输出 '+(30-x*.2).toFixed(1),'第二项权重 '+(100-x)+'%','第一项的值是 10，第二项是 30。两项权重之和始终为 1。']],
   gradient:['学习率',0,2,.25,.05,x=>['更新至 '+(1+4*x).toFixed(2),'新损失 '+((4*x-2)**2).toFixed(2),'初始参数 1，初始损失 4。每次都从同一点出发，试试何时损失开始变大。']],
   lora:['中间维度',1,64,4,1,x=>['训练 '+180*x+' 个参数','原矩阵 8000 个','两个矩阵共 100 × r + r × 80 个参数，代入所选维度。']],
   sampling:['未回复者中实际赞成户数',0,80,40,1,x=>['全楼赞成 '+(18+x)+'%','已投票者赞成 90%','移动到两端观察范围。没有新信息时，中间位置也只是假设。']]
 }[c.id];
 if(!conf)return;
 const [title,min,max,start,step,calc]=conf;
 const box=panel(p,'只改一个条件','lab'), l=add(box,'label',title), val=add(l,'output');
 const slider=add(box,'input');slider.type='range';slider.min=min;slider.max=max;slider.step=step;slider.value=start;slider.setAttribute('aria-label',title);
 const pair=el(box,null,'pair'),a=add(pair,'b'),b=add(pair,'b'),hint=add(box,'p');
 const update=()=>{const x=Number(slider.value);val.value=slider.value;[a.textContent,b.textContent,hint.textContent]=calc(x)};
 slider.oninput=update;btn(box,'恢复初始条件',()=>{slider.value=start;update()},'quiet');update();
}
function lesson(c){
 const family=section(c),course=sets[family],group=course.filter(x=>x.group===c.group);
 expanded.set(c.group,true);
 const chain=path>=0?paths[path]:null,inPath=chain&&chain[2].includes(c.id);
 const top=el(main,null,'line');
 link(top,'‹ '+(inPath?chain[0]:names[family]),inPath?'#path-'+path:'#'+family,'back');
 add(top,'small',c.group+'  /  '+(group.indexOf(c)+1)+' · '+group.length);
 add(main,'h1',c.title);add(main,'p','准备　'+c.need,'muted');
 const box=panel(main,'先弄懂原理');
 add(box,'p',c.why);const sample=el(box,null,'sample');add(sample,'small','模拟情景');add(sample,c.example.includes('\n')?'pre':'p',c.example);
 live(main,c);
 const test=panel(main,'先做一次判断');add(test,'p',c.task);
 const result=echo(test,''),status=echo(main,'');
 function log(delta){
   const ok=S.set(c.id,delta);
   status.textContent=ok?'已保存在本机，仅用于复盘。':'未保存，请检查存储空间或浏览器权限。';return ok;
 }
 const area=el(test,null,'options');result.before(area);
 const record=(S.read()||{})[c.id];
 const buttons=c.options.map((label,i)=>btn(area,String.fromCharCode(65+i)+'　'+label,()=>{
   buttons.forEach((x,n)=>{x.setAttribute('aria-pressed',String(n===i));x.className=n===i?(i===c.answer?'yes':'no'):''});
   result.textContent=(i===c.answer?'判断正确。':'再想一想。')+c.feedback[i];log({pick:i});
 }));
 if(record&&record.pick>=0)add(test,'small',record.pick===c.answer?'上次答对了。换条件再验证一次。':'上次有疑问。先凭记忆试一遍。');
 const change=panel(main,'换个条件，结论还成立吗？');
 add(change,'p',c.change);const notes=add(change,'textarea');notes.rows=3;notes.maxLength=1400;
 notes.placeholder='写下你的预测、依据，或还想查什么…';notes.setAttribute('aria-label','我的判断和疑问');notes.value=record?.note||'';
 let marked=!!record?.mark;const actions=el(change,null,'line');
 const save=btn(actions,'保存手记',()=>{if(log({note:notes.value}))save.textContent='手记已保存'},'run');
 notes.oninput=()=>{save.textContent='保存手记'};
 const mark=btn(actions,'',()=>{if(log({mark:!marked,note:notes.value})){marked=!marked;refresh()}},'quiet');
 function refresh(){mark.textContent=marked?'取消标记':'留待复盘';mark.setAttribute('aria-pressed',String(marked))}
 refresh();change.append(status);
 const d=add(change,'details');add(d,'summary','展开核对思路');add(d,'p',c.check);
 const src=link(change,'查阅出处 · '+c.source[0]+' ↗',c.source[1],'source');src.target='_blank';src.rel='noopener noreferrer';
 if(c.id==='mcp')link(change,'配套生活案例 · 工具能看到哪些资料？ →','life.html#read-mcpscope','source');
 if(inPath&&path===0)link(main,'打开岗位比较工具 →','life.html#career','source');
 const next=inPath?by(chain[2][chain[2].indexOf(c.id)+1]):course[course.indexOf(c)+1];
 if(next)link(main,'下一例　'+next.title+' →',target(next),'solid');
 link(main,'返回知识地图','#'+family,'back');link(main,'回到今天','life.html','back');
}
function render(){
 main.replaceChildren();
 const key=location.hash.slice(1)||'world';
 document.title=(S.byId.get(key)?.title||'知识地图')+' · 飞行笔记';
 if(S.byId.has(key))lesson(S.byId.get(key));
 else if(key==='saved'){path=-1;saved()}
 else if(/^path-\d+$/.test(key)&&paths[Number(key.slice(5))]){path=Number(key.slice(5));routePath(path)}
 else home(Object.hasOwn(sets,key)?key:'world');
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
window.addEventListener('pageshow',e=>{if(e.persisted&&!main.querySelector('textarea'))render()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
})();
