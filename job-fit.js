// A local checklist, never a match score. Each label can be corrected by the user.
window.JobFit=(()=>{
  const key='flight.jobfit.v1';
  const groups=['待核实','必需','优先','工作内容'];
  const states=['尚无实例','做过，需整理','有项目证据','需要向对方确认'];
  const example='负责机器人相机数据清洗与对比实验。\n要求能独立排查 Python 数据读取错误。\n熟悉 ROS 2 者优先。\n参与模型部署，具体平台待确认。';
  const valid=x=>typeof x?.title==='string'&&x.title.length<=80&&Array.isArray(x.lines)&&x.lines.length<=30&&
    x.lines.every(l=>typeof l?.text==='string'&&l.text.length<=600&&groups.includes(l.group)&&states.includes(l.state)&&
    typeof l.evidence==='string'&&l.evidence.length<=500&&typeof l.next==='string'&&l.next.length<=150);
  function split(value){
    const lines=[...new Set(value.split(/[\n。；;]+/).map(t=>t.trim()).filter(Boolean))];
    if(lines.length>30||lines.some(t=>t.length>600))return null;
    return lines.map(text=>{
      const hard=/必须|必需|要求能|至少|需具备/.test(text),prefer=/优先|加分|更佳/.test(text);
      const group=(hard&&prefer)||/不限|不要求|非必|待确认/.test(text)?0:prefer?2:hard?1:/负责|参与|承担/.test(text)?3:0;
      return {text,group:groups[group],state:states[0],evidence:'',next:''};
    });
  }
  function show(){
    let saved=null;
    try{saved=JSON.parse(localStorage.getItem(key));if(!valid(saved))saved=null;}catch{}
    link(main,'‹ 比较两个岗位','#career','link');
    el(main,'h1','拆解招聘要求');
    el(main,'p','选一条岗位要求，找出能证明自己做过的事情和还需要确认的地方。','career-note');
    const wrap=el(main,'div','','career');
    const block=(title)=>{
      const x=el(wrap,'section','','card');el(x,'h2',title);return x;
    };
    function start(){
      wrap.replaceChildren();
      const box=block('贴一段招聘说明');
      el(box,'p','只粘贴公开职责和要求，去掉联系人与敏感信息。原文留在当前页面，拆分后点保存才写入本机。');
      const label=el(box,'label','岗位简称');
      const title=el(label,'input');title.id='job-role';title.maxLength=80;title.placeholder='例如，视觉感知算法工程师';
      const desc=el(box,'label','岗位职责与要求');
      const raw=el(desc,'textarea');raw.id='job-text';raw.rows=6;raw.placeholder='每条一行，或用句号、分号分开';
      const hint=el(box,'p','');
      btn(box,'按要求逐条整理',()=>{
        const lines=split(raw.value);
        if(!lines?.length){hint.textContent='请粘贴 1 至 30 条要求，每条不超过 600 字。';return;}
        review({title:title.value.trim()||'未命名岗位',lines});
      },'primary').id='parse-role';
      btn(box,'用虚构示例试试',()=>{raw.value=example;title.value='示例 · 机器人感知岗';},'link').id='demo-role';
      if(saved)btn(box,'继续本机草稿 · '+saved.title,()=>review(structuredClone(saved)),'secondary').id='resume-role';
    }
    function review(data){
      wrap.replaceChildren();
      const info=block(data.title);
      el(info,'p','标签由关键词初分，请对照原文修正。没有真实依据时保留空白。这里不计算匹配分数。');
      const summary=el(info,'p','','job-result');
      const forms=[];
      const archive=Journey.records()||[];
      const candidate=archive.filter(e=>[0,1,2].includes(e.area));
      data.lines.forEach((row,i)=>{
        const d=el(wrap,'details','','card job-line');d.open=i===0;
        const top=el(d,'summary',String(i+1)+'　'+row.text);
        const badge=el(top,'small');
        const grid=el(d,'div','','job-pair');
        const group=select(grid,groups.map(t=>[t,t]),row.group,'第 '+(i+1)+' 条要求类型');
        const stage=select(grid,states.map(t=>[t,t]),row.state,'第 '+(i+1)+' 条证据状态');
        const label=el(d,'label','我做了什么，有什么可核对的结果');
        const evidence=el(label,'textarea');evidence.value=row.evidence;evidence.maxLength=500;
        evidence.placeholder='写项目、本人动作、结果或证据位置。模拟练习要注明。';
        if(candidate.length){
          const pick=select(d,[['','引用自己的项目或学习记录'],...candidate.map((e,j)=>[String(j),e.date+' '+e.name])],'','选择关联记录');
          pick.onchange=()=>{
            const item=candidate[Number(pick.value)];
            if(!item||pick.value==='')return;
            const text=[evidence.value,item.date+' '+item.name+' · '+item.detail].filter(Boolean).join('\n');
            if(text.length>500){tell('引用超出 500 字，请自行摘录要点。');return;}
            evidence.value=text;sync();
          };
        }
        const nextLabel=el(d,'label','下一步或面试追问');
        const next=el(nextLabel,'textarea');next.maxLength=150;next.value=row.next;next.placeholder='例如，能否举一个新人首次独立交付的例子？';
        function sync(){
          Object.assign(row,{group:group.value,state:stage.value,evidence:evidence.value,next:next.value});
          badge.textContent=row.group+' · '+(row.state===states[2]&&!row.evidence.trim()?'请补证据':row.state);
          refresh();
        }
        forms.push({d,badge});
        for(const f of [group,stage,evidence,next])f.oninput=sync;
        badge.textContent=row.group+' · '+row.state;
      });
      function refresh(){
        const proof=l=>l.state===states[2]&&l.evidence.trim();
        const missing=data.lines.filter(l=>l.group==='必需'&&!proof(l));
        const focus=missing[0]||data.lines.find(l=>!proof(l));
        summary.textContent='共 '+data.lines.length+' 条，已有自述证据 '+data.lines.filter(proof).length+' 条。'+
          (focus?'优先核对第 '+(data.lines.indexOf(focus)+1)+' 条。'+(focus.next||'先写出一个可检查的例子，或向招聘方确认。'):'逐条复核实际贡献和证据后再准备面试。');
      }
      refresh();
      const end=block('保存这次对照');
      el(end,'p','本机保留一份当前草稿。换岗位前，可以将有价值的条目存入就业档案。');
      const status=el(end,'p','');status.setAttribute('role','status');
      btn(end,'保存本机草稿',()=>{
        if(saved&&saved.title!==data.title&&!confirm('替换已有的「'+saved.title+'」草稿？就业档案不受影响。'))return;
        try{localStorage.setItem(key,JSON.stringify(data));saved=structuredClone(data);status.textContent='已保存至此浏览器。';}
        catch{status.textContent='保存失败，请先保留输入。';}
      },'secondary').id='save-fit';
      btn(end,'将已填写的条目存为就业档案',()=>{
        const entries=Journey.records();if(!entries){status.textContent='原档案暂时不可读取。';return;}
        const fresh=[];
        for(const [i,l] of data.lines.entries()){
          if(l.state===states[2]&&!l.evidence.trim()){forms[i].d.open=true;forms[i].d.scrollIntoView({block:'center'});status.textContent='第 '+(i+1)+' 条缺少具体证据。';return;}
          if(!l.evidence.trim()&&!l.next.trim())continue;
          const detail=[l.group+' · '+l.text,l.state,l.evidence].filter(Boolean).join('\n');
          if(entries.some(e=>e.area===3&&e.name===data.title&&e.detail===detail&&e.todo===l.next))continue;
          fresh.push({area:3,id:crypto.randomUUID(),date:day(),name:data.title,detail,todo:l.next});
        }
        if(!fresh.length){status.textContent='没有新增内容。请填写一条个人依据或追问。';return;}
        try{localStorage.setItem(Journey.key,JSON.stringify([...fresh,...entries]));status.textContent='已新增 '+fresh.length+' 条就业档案。';}
        catch{status.textContent='存储空间不足，请保留输入。';}
      },'primary').id='archive-fit';
      link(end,'查看就业档案 →','studio.html#jobs','link');
      btn(end,'整理其他岗位',()=>{if(!saved||JSON.stringify(saved)!==JSON.stringify(data)){if(!confirm('离开未保存的对照？'))return;}start();window.scrollTo(0,0);},'link');
      window.scrollTo(0,0);
    }
    start();
  }
  return {show,valid,key};
})();
