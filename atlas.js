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
const {paths}=AtlasPaths;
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
 ids.forEach((id,index)=>row(box,by(id),'0'+(index+1)+'　'+by(id).group).href=AtlasPaths.href(id,i));
 link(box,'写下这次判断 →','experience.html#path-'+i,'solid');
 if(end!==undefined)link(box,'去「'+base[end].title+'」 →',base[end].href,'source');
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
let query='',mode='world';
const expanded=new Map();
function home(key){
  if(mode!==key)query='';mode=key;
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
 for(const [t,fn] of [['我想再看',(_,r)=>r.mark],['首次判断有偏差',(c,r)=>!r.guided&&r.first>=0&&r.first!==c.answer],['其余笔记与练习',()=>true]]){
   const items=records.filter(([id,r])=>!skip.has(id)&&fn(by(id),r)&&(r.mark||r.note||r.pick>=0||r.guided));
   if(items.length){const box=panel(main,t);items.forEach(([id,r])=>{const c=by(id);skip.add(id);row(box,c,r.date+'  ·  '+c.group+(r.guided?'  ·  已看示范':'')+(r.pick<0?'':r.pick===c.answer?'  ·  最近答对':'  ·  再核对'));if(r.note)add(box,'p',r.note,'own');});}
 }
 if(!skip.size)add(main,'p','暂时还没有记录。选一题试试，或把想再看的内容标出来。');
 link(main,'继续浏览知识地图','#world','solid');link(main,'经验库 →','experience.html','back');link(main,'生活通识收藏 →','life.html#saved','back');link(main,'换机备份 →','life.html#mine','back');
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
// 先判断原题，再换一组条件。变式与个人首答独立，允许只看演示。
const trials={
 wages:[47,'最高工资从 27 变到 47 千元，其他四份不动。均值和中位数各是多少？',['14、6 千元','10、6 千元','14、7 千元'],0,'总额多了 20，均值增加 4。排序的第三位仍是 6。'],
 access:[20,'下晚班时，乙园区等车延长到 20 分钟。其他时间不变，40 分钟内能到哪处？',['甲园区','乙园区','两处都超时'],2,'甲用时 45 分钟。乙的步行、车内、等车合计 6 + 23 + 20 = 49 分钟。'],
 grid:[40,'乙第二小时平均发电功率改为 40 千瓦。负荷恒为 60 千瓦，没有储能或外部电源。这一小时缺多少电量？',['0 千瓦时','20 千瓦时','30 千瓦时'],1,'第二小时单独看，差 20 千瓦，持续一小时。第一小时剩下的电没有储存。'],
 water:[6,'每天仍用两次。新设备改成每次 6 分钟，一天比原来的旧设备少用多少？',['4 升','8 升','12 升'],1,'旧设备每天 80 升。新设备每天 2 × 6 × 6 = 72 升。'],
 care:[30,'甲仍陪到 16 点。乙改到周二 16 点出发，路上用 30 分钟，到了就能接班。还缺多久？',['0 分钟','60 分钟','30 分钟'],2,'乙到达时是 16 点半。从甲离开到乙到达，这一段还要另找人。'],
 claims:[2,'现在比较 10 份成品。新流程有 2 份各需额外返工 20 分钟。和旧流程比，合计怎样变化？',['多用 10 分钟','少用 10 分钟','少用 30 分钟'],0,'原先共 250 分钟。新流程 220 分钟，返工再加 40 分钟。'],
 tokens:[300,'总预算 1000 个词元，指令占 150，输出预留改为 300。两段资料共 800，至少要删多少词元？',['150','250','300'],1,'资料只能放 1000 − 150 − 300 = 550 个词元。还要删掉 800 − 550 = 250 个。'],
 attention:[25,'第一项权重降到 25%，第二项占 75%。两个值依次为 10、30，输出变成多少？',['25','15','20'],0,'第一项贡献 2.5，第二项贡献 22.5。相加后更接近权重较高的 30。'],
 gradient:[1.5,'从同一个起点 1 出发，只把学习率改为 1.5。这一步之后的损失会怎样？',['降低','不变','升高'],2,'新参数为 1 + 1.5 × 4 = 7。离目标 3 更远了，损失由 4 升至 16。'],
 lora:[8,'把中间维度从 4 加到 8。两个适配矩阵要训练多少参数？',['1,440','2,880','8,000'],0,'100 × 8 + 8 × 80 = 1,440。参数翻倍，效果仍需要实验判断。'],
 sampling:[40,'假设未回复的 80 户中，恰好有 40 户赞成。全楼支持率会是多少？',['90%','58%','50%'],1,'全楼共有 18 + 40 = 58 户赞成。40 户是假设，需要进一步调查。']
};
const transfers={
 wages:['另一组的工资是 5、6、6、8、10 千元。再加入一位月薪 25 千元的员工。均值和中位数各变了多少？面试时还要核实什么？','原均值为 7，加入后是 60 除以 6，即 10。现在正中是 6 和 8，中位数由 6 变成 7。中间的位置随人数变化。核实同岗、同级别的固定部分和浮动条件。'],
 access:['另一条线路固定花 26 分钟，早上等车 5 分钟，晚上等 18 分钟。要求每次单程都在 40 分钟内，能靠平均值判断吗？','两次分别是 31 和 44 分钟，平均 37.5 分钟。晚上的单程已经超时。追问晚班车安排，分别记录不同时间段。'],
 care:['换到实验室值守。需要 09:00 至 11:00 全程有人。甲在 09:00 到 10:15 值守，乙 10:00 出发，路上 25 分钟。哪一段需要补人？','乙到场时间是 10:25。10:15 至 10:25 还缺 10 分钟。可以再算算，乙最迟应该几点出发？'],
 claims:['十份成品仍按原来的流程计时。每份返工从 20 分钟缩短到 15 分钟。返工几份时刚好用完节省的时间？','十份一共节省 30 分钟。两份各返工 15 分钟就抵消了全部节省。再增加一份就会比原流程更慢。'],
 gradient:['仍从 1 出发，有两种不同的学习率，走完一步都让损失变成 1。找出这两个数，解释参数分别停在哪里。','目标值是 3，到 2 和 4 的距离都为 1。新参数为 1 加 4 倍学习率，因此两种学习率是 0.25 和 0.75。只看损失无法判断到了谷底哪一侧。'],
 lora:['如果中间维度大到一定程度，这两个矩阵的参数总量会超过原来的 8000 个吗？找出第一个超过的整数维度。','维度为 44 时共 7920 个，45 时有 8100 个。首个超过的维度是 45。只比较了这里要训练的参数数目，效果仍要另行验证。']
};
function prediction(p,trial,show){
 const [,q,opts,answer,why]=trial;
 const box=panel(p,'换一个条件，预测结果','forecast');
 add(box,'p',q);
 const area=el(box,null,'options'),out=echo(box,'');
 let shown=false;
 function reveal(i){
   buttons.forEach((b,k)=>{b.setAttribute('aria-pressed',String(k===i));b.className=i===k?(k===answer?'yes':'no'):''});
   out.textContent=(i<0?'示范　':i===answer?'预测正确。':'与你的预测不同。')+why;
   if(!shown){shown=true;skip.remove();show();}
 }
 const buttons=opts.map((t,i)=>btn(area,t,()=>reveal(i)));
 const skip=btn(box,'先看推演',()=>reveal(-1),'quiet');
}
function svgPart(parent,tag,props={},label){
 const n=document.createElementNS('http://www.w3.org/2000/svg',tag);
 for(const [k,v] of Object.entries(props))n.setAttribute(k,String(v));
 if(label!=null)n.textContent=label;
 parent.append(n);return n;
}
function plot(parent,height){
 return svgPart(parent,'svg',{viewBox:'0 0 304 '+height,class:'atlas-plot',role:'img'});
}
function shifts(parent,original=false){
 const graph=plot(parent,110),labels=['15:00','16:00','17:00'];
 for(let i=0;i<3;i++){
   const x=54+110*i;
   svgPart(graph,'line',{x1:x,y1:25,x2:x,y2:100,stroke:'#bfcfc6','stroke-dasharray':'3 3'});
   svgPart(graph,'text',{x,y:17,'text-anchor':'middle'},labels[i]);
 }
 for(const [i,t] of ['甲','乙','空缺'].entries())svgPart(graph,'text',{x:9,y:43+27*i},t);
 const block=(x,y,w,fill)=>svgPart(graph,'rect',{x,y,width:w,height:18,rx:4,fill});
 block(54,29,110,'#086555');
 const second=block(original?54:164,56,110,'#217288'),gap=block(164,83,110,'#b85b22');
 const text=add(parent,'p','','compare');
 const update=x=>{
   const start=x*110/60;
   if(!original){second.setAttribute('x',164+start);second.setAttribute('width',110-start);}
   gap.setAttribute('width',start);
   const arrival=x===60?'17:00':'16:'+String(x).padStart(2,'0');
   text.textContent=original?'原情景 · 周二两人重叠了一小时，16:00 到 17:00 无人到场。':
     x?'调整后 · 16:00 至 '+arrival+' 没人到场。':'调整后 · 16:00 正好交接，没有空缺。';
   graph.setAttribute('aria-label',text.textContent);
 };
 if(original)update(60);
 return update;
}
function curve(parent){
 const svg=plot(parent,143);
 const x=w=>25+29*w,y=loss=>111-2.8*loss;
 const marks=Array.from({length:91},(_,i)=>[x(i/10),y((i/10-3)**2)].join(','));
 svgPart(svg,'polyline',{points:marks.join(' '),fill:'none',stroke:'#487f71','stroke-width':2.2});
 svgPart(svg,'line',{x1:18,x2:292,y1:111,y2:111,stroke:'#759288'});
 for(const [w,t] of [[1,'起点 1'],[3,'目标 3'],[9,'9']]){
   svgPart(svg,'text',{x:x(w),y:131,'text-anchor':'middle'},t);
 }
 svgPart(svg,'text',{x:18,y:22},'损失越低，越靠近谷底');
 svgPart(svg,'circle',{cx:x(1),cy:y(4),r:4,fill:'#174b42'});
 const marker=svgPart(svg,'circle',{r:6,fill:'#bd591c',stroke:'#fff','stroke-width':2});
 return rate=>{
   const w=1+4*rate,loss=(w-3)**2;
   marker.setAttribute('cx',x(w));marker.setAttribute('cy',y(loss));
   svg.setAttribute('aria-label','损失曲线的谷底在 3，当前参数 '+w.toFixed(2)+'，损失 '+loss.toFixed(2));
 };
}
function simSplit(p){
 const box=panel(p,'动手分一次训练与测试数据','lab split');
 add(box,'p','目标是测试一个训练时没见过的场地。每段录像 100 帧，点击录像，把它整段移到另一边。');
 let test=[false,true,false],tuned=false;
 const clips=['A1','A2','B1'],sites=['甲','甲','乙'];
 const slots=el(box,null,'partitions');
 const cols=['训练区','测试区'].map((name,i)=>{
   const col=el(slots);add(col,'b',name);return [el(col,null,'clips'),add(col,'small')];
 });
 const move=clips.map((name,i)=>btn(cols[0][0],name+' · '+sites[i],()=>{
   test[i]=!test[i];update();move[i].focus({preventScroll:true});
 }));
 const out=echo(box,'');
 const actions=el(box,null,'line');
 const tune=btn(actions,'参考测试结果修改模型',()=>{tuned=true;update()},'run');
 btn(actions,'重新分组',()=>{test=[false,true,false];tuned=false;update()},'quiet');
 function update(){
   const groups=[new Set(),new Set()];
   move.forEach((b,i)=>{
     const to=Number(test[i]);groups[to].add(sites[i]);cols[to][0].append(b);
     b.setAttribute('aria-label',b.textContent+'，移到'+(to?'训练区':'测试区'));
   });
   const n=test.filter(Boolean).length;
   cols.forEach((col,i)=>col[1].textContent=(i?n:3-n)*100+' 帧');
   const overlap=[...groups[0]].filter(s=>groups[1].has(s));
   const ready=n>0&&n<3&&!overlap.length;
   tune.disabled=!ready||tuned;
   out.textContent=!n||n===3?'有一个区域是空的，暂时无法比较。':
     overlap.length?'重叠场地 · '+overlap.join('、')+'。找一下，哪些录像虽然名字不同，却拍自同一个地方？':
     tuned?'你已用测试结果调整判断标准（阈值）。两地都参与了设计，怎样补一份独立测试？':
     '场地没有重叠。只在一个新场地测试，还能把结论推广到所有场地吗？';
   move.forEach(b=>b.disabled=tuned);
 }
 update();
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
 const [title,min,max,,step,calc]=conf,start=trials[c.id][0];
 const box=panel(p,'拖一拖，验证边界','lab'), l=add(box,'label',title), val=add(l,'output');
 const slider=add(box,'input');slider.type='range';slider.min=min;slider.max=max;slider.step=step;slider.value=start;slider.setAttribute('aria-label',title);
 const pair=el(box,null,'pair'),a=add(pair,'b'),b=add(pair,'b'),hint=add(box,'p');
 const draw=c.id==='care'?shifts(box):c.id==='gradient'?curve(box):null;
 const update=()=>{const x=Number(slider.value);draw?.(x);val.value=slider.value;[a.textContent,b.textContent,hint.textContent]=calc(x)};
 slider.oninput=update;btn(box,'恢复变式条件',()=>{slider.value=start;update()},'quiet');update();
}
const drafts=new Map();
let flush=null;
function noteEditor(change,c,record){
 const notes=add(change,'textarea');notes.rows=3;notes.maxLength=1400;
 notes.placeholder='写下你的预测、依据，或还想查什么…';notes.setAttribute('aria-label','我的判断和疑问');
 const draft=drafts.get(c.id);
 let stored=draft?.base??record?.note??'',marked=!!record?.mark,timer=0,undo=null;
 notes.value=draft?.value??stored;
 const actions=el(change,null,'line');
 btn(actions,'保存手记',()=>commit(true),'run');
 const restore=btn(actions,'撤销修改',()=>{
   const previous=undo??stored;undo=null;
   notes.value=previous;remember();commit(true);
 },'quiet');
 const mark=btn(actions,'',()=>{
   if(S.set(c.id,{mark:!marked})){marked=!marked;refresh();markMsg.textContent=marked?'已留待复盘。':'已取消标记。';}
   else markMsg.textContent='标记未保存，请检查本机存储。';
 },'quiet');
 const markMsg=echo(change,''),msg=echo(change,'');
 msg.classList.add('note-status');
 function refresh(){
   mark.textContent=marked?'取消标记':'留待复盘';mark.setAttribute('aria-pressed',String(marked));
   restore.hidden=undo===null&&notes.value===stored;
 }
 function remember(){
   if(notes.value===stored){drafts.delete(c.id);msg.textContent=stored?'手记已保存在本机。':'没有待保存的修改。'}
   else{drafts.set(c.id,{value:notes.value,base:stored});msg.textContent='手记草稿尚未保存。';}
   refresh();
 }
 function commit(manual=false){
   clearTimeout(timer);
   if(!drafts.has(c.id))return;
   const latest=S.read();
   if(!latest){msg.textContent='无法读取记录。请复制草稿后检查浏览器存储权限。';return;}
   if((latest[c.id]?.note??'')!==stored&&latest[c.id]?.note!==notes.value){
     msg.textContent='另一窗口已修改手记。这里的草稿未覆盖原文，请先复制草稿再刷新。';return;
   }
   if(S.set(c.id,{note:notes.value})){
     stored=notes.value;drafts.delete(c.id);msg.textContent=stored?(manual?'手记已保存在本机。':'手记已自动保存。'):'手记已清空。';
     refresh();
   }else msg.textContent='手记未保存。请保留或复制草稿，检查存储空间后重试。';
 }
 notes.oninput=()=>{
   if(!drafts.has(c.id))undo=stored;
   remember();clearTimeout(timer);
   if(!notes.value&&stored){msg.textContent='即将清空手记。可点撤销修改恢复。';}
   timer=setTimeout(commit,700);
 };
 flush=()=>commit();
 if(draft)msg.textContent='已找回当前页面的临时草稿。请检查内容，再点保存手记。';
 else if(stored)msg.textContent='手记已保存在本机。';
 refresh();
 link(change,'把这次判断整理到经验库 →','experience.html#atlas-'+c.id,'source');
}
document.addEventListener('visibilitychange',()=>{if(document.hidden)flush?.()});
window.addEventListener('pagehide',()=>flush?.());
window.addEventListener('beforeunload',e=>{
 flush?.();
 if(drafts.size){e.preventDefault();e.returnValue='';}
});
function lesson(c,trail){
 const family=section(c),course=sets[family],group=course.filter(x=>x.group===c.group);
 expanded.set(c.group,true);
 const top=el(main,null,'line');
 link(top,'‹ '+(trail?.label||names[family]),trail?.back||'#'+family,'back');
 add(top,'small',trail?'组合路线　'+trail.at+' / '+trail.total:c.group+'  /  '+(group.indexOf(c)+1)+' · '+group.length);
 add(main,'h1',c.title);add(main,'p','准备　'+c.need,'muted');
 const box=panel(main,'先弄懂原理');
 add(box,'p',c.why);const sample=el(box,null,'sample');add(sample,'small','模拟情景');add(sample,c.example.includes('\n')?'pre':'p',c.example);
 const test=panel(main,'先做一次判断');add(test,'p',c.task);
 const area=el(test,null,'options'),result=echo(test,''),status=echo(test,'');
 const record=S.read()?.[c.id];
 let reveal=false,assisted=!!record?.guided;
 function unlock(){
   if(reveal)return;
   reveal=true;skip.remove();
   if(c.id==='care')shifts(test,true);
   function show(){
     changeQ.hidden=false;d.hidden=false;
     if(c.id==='split')simSplit(work);else live(work,c);
   }
   if(trials[c.id])prediction(work,trials[c.id],show);
   else show();
 }
 const buttons=c.options.map((label,i)=>btn(area,String.fromCharCode(65+i)+'　'+label,()=>{
   buttons.forEach((x,n)=>{x.setAttribute('aria-pressed',String(n===i));x.className=n===i?(i===c.answer?'yes':'no'):''});
   result.textContent=(i===c.answer?'判断正确。':'再想一想。')+c.feedback[i];
   status.textContent=S.set(c.id,assisted?{pick:i,guided:true}:{pick:i})?'本次选择已保存，仅用于复盘。':'选择未保存，请检查存储空间或浏览器权限。';
   unlock();
 }));
 const skip=btn(test,'先看示范',()=>{
   result.textContent='示范　'+c.options[c.answer]+'。'+c.feedback[c.answer];
   if((S.read()?.[c.id]?.first??-1)<0){
     assisted=true;
     status.textContent=S.set(c.id,{guided:assisted})?'已看示范，后续选择记为参考后作答。':'示范状态未保存，请检查本机存储。';
   }
   unlock();
 },'quiet');
 if(record&&record.pick>=0)add(test,'small',record.pick===c.answer?'上次答对了。换条件再验证一次。':'上次有疑问。先凭记忆试一遍。');
 const work=el(main);
 const change=panel(main,'我的手记');
 const [prompt,tip]=transfers[c.id]||[c.change,c.check];
 const changeQ=add(change,'p','再试一题　'+prompt);changeQ.hidden=true;
 noteEditor(change,c,record);
 const d=add(change,'details');d.hidden=true;add(d,'summary','展开核对思路');add(d,'p',tip);
 const src=link(change,'查阅出处 · '+c.source[0]+' ↗',c.source[1],'source');src.target='_blank';src.rel='noopener noreferrer';
 if(c.id==='mcp')link(change,'配套生活案例 · 工具能看到哪些资料？ →','life.html#read-mcpscope','source');
 const next=course[course.indexOf(c)+1];
 if(trail){
   const nextCard=trail.nextId;
   link(main,trail.next?'下一例　'+by(nextCard).title+' →':'写下这次判断 →',trail.next||trail.finish,'solid');
   link(main,'回到「'+trail.label+'」路线',trail.back,'source');
 }else if(next)link(main,'下一例　'+next.title+' →',target(next),'solid');
 link(main,'返回知识地图','#'+family,'back');link(main,'回到今天','life.html','back');
}
function render(){
 flush?.();flush=null;main.replaceChildren();
 const [key,route]=(location.hash.slice(1)||'world').split('~');
 document.title=(S.byId.get(key)?.title||'知识地图')+' · 飞行笔记';
 drafts.forEach((draft,id)=>{if(id!==key)link(main,'手记未保存，找回草稿 · '+by(id).title,'#'+id,'source');});
 if(S.byId.has(key))lesson(S.byId.get(key),AtlasPaths.resolve(key,Number(route)));
 else if(key==='saved')saved();
 else if(/^path-\d+$/.test(key)&&paths[Number(key.slice(5))])routePath(Number(key.slice(5)));
 else home(Object.hasOwn(sets,key)?key:'world');
 window.scrollTo(0,0);
}
window.addEventListener('hashchange',render);
window.addEventListener('pageshow',e=>{if(e.persisted&&!main.querySelector('textarea'))render()});
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
render();
})();
