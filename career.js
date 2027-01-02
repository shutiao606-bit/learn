// Private, offline decision worksheet. All examples are fictional.
window.Career=(()=>{
  const key='flight.career.v1';
  const fields=[
    ['name','岗位或简称',32],['city','工作地',24],
    ['pay','固定月薪 · 税前元',9999999],['months','保证发薪月数',24],
    ['cost','每月房租与通勤费 · 元',999999],['minutes','单程通勤 · 分钟',600],
    ['work','一周里主要做什么',260],['growth','谁带你、能独立交付什么',260],
    ['stable','团队和项目延续的依据',260]
  ];
  const example={sample:true,cap:'45',floor:'',priority:'成长',conclusion:'',roles:[
    {name:'视觉算法岗',city:'甲地',pay:'12500',months:'12',cost:'3200',minutes:'55',work:'训练和评测目标检测模型',growth:'每周代码评审，负责一组对比实验',stable:'',fit:'待核实'},
    {name:'机器人开发岗',city:'乙地',pay:'11000',months:'13',cost:'1800',minutes:'25',work:'传感器接入与机器人测试',growth:'',stable:'面试时提到已有两个在交付的项目',fit:'符合'}
  ]};
  const priorities=['成长','稳定性','收入','通勤'];
  const fits=['待核实','符合','不符合'];
  function numeric(s,max){return s===''||(/^\d{1,7}$/.test(s)&&Number(s)<=max);}
  const textKeys=['name','city','work','growth','stable'];
  function valid(x){
    return typeof x?.sample==='boolean'&&priorities.includes(x.priority)&&typeof x.conclusion==='string'&&x.conclusion.length<=1000&&
      typeof x.floor==='string'&&numeric(x.floor,9999999)&&typeof x.cap==='string'&&numeric(x.cap,600)&&
      Array.isArray(x.roles)&&x.roles.length===2&&x.roles.every(r=>fits.includes(r?.fit)&&fields.every(([k,,limit])=>typeof r[k]==='string'&&
        (textKeys.includes(k)?r[k].length<=limit:numeric(r[k],limit)&&(k!=='months'||r[k]===''||+r[k]>0))));
  }
  function analyze(x){
    const names=['甲','乙'];
    const rows=x.roles.map((r,i)=>{
      const label=names[i]+' · '+(r.name.trim()||'未填岗位');
      const annual=r.pay&&r.months?+r.pay*+r.months:null;
      const cost=r.cost!==''?+r.cost*12:null;
      const minutes=r.minutes!==''?+r.minutes*2:null;
      const fails=[],asks=[];
      if(x.cap&&minutes!==null&&minutes/2>+x.cap)fails.push('单程超出上限 '+(minutes/2-x.cap)+' 分钟');
      if(x.floor&&r.pay&&+r.pay<+x.floor)fails.push('固定月薪低于底线 '+(x.floor-r.pay)+' 元');
      if(r.fit==='不符合')fails.push('个人硬要求不符');
      if(!r.pay||!r.months)asks.push('书面约定的固定月薪和保证发薪月数分别是多少？');
      if(r.fit==='待核实')asks.push('工作地点、岗位内容和不能妥协的条件能否确认？');
      if(!r.city||minutes===null||cost===null)asks.push('实际办公地址和到岗频率如何？按这个地址核算住房与通勤。');
      if(!r.work.trim())asks.push('能否举一个新人最近一周完成的具体任务？');
      if(!r.growth.trim()||x.priority==='成长')asks.push('前三个月我会独立交付什么？由谁评审代码或实验结果？');
      if(!r.stable.trim()||x.priority==='稳定性')asks.push('这次招聘是新增还是补位？当前项目结束后团队如何安排？');
      return {label,annual,cost,minutes,fails,asks};
    });
    const [a,b]=rows;
    const diff=(v,unit)=>v===0?'两者相同':(v>0?'甲':'乙')+'每年多 '+Math.abs(v).toLocaleString('zh-CN')+' '+unit;
    const summary=[];
    if(a.annual!=null&&b.annual!=null){
      summary.push('固定年薪　'+diff(a.annual-b.annual,'元'));
      if(a.cost!=null&&b.cost!=null)summary.push('房租与通勤支出　'+diff(a.cost-b.cost,'元'));
    }else summary.push('固定收入信息还有空缺，先确认发薪条件。');
    if(a.minutes!=null&&b.minutes!=null){
      const mins=a.minutes-b.minutes;
      summary.push(mins===0?'每天往返用时相同。':(mins>0?'甲':'乙')+'每天往返多用 '+Math.abs(mins)+' 分钟，按每周到岗 5 天约多 '+(+((Math.abs(mins)*5)/60).toFixed(1))+' 小时。');
    }
    const blocked=rows.filter(t=>t.fails.length);
    summary.push(blocked.length===2?'两个岗位都触碰了底线。可以继续找第三个选择。':
      blocked.length?blocked[0].label+' 触碰了底线，先确认能否改变该条件。':
      x.roles.some(r=>r.fit==='待核实'||(x.cap&&!r.minutes)||(x.floor&&!r.pay))?'有硬要求待核实，先问清再决定。':'目前填写的底线检查通过。请结合实际工作内容再选。');
    return {rows,summary};
  }
  function show(){
    let state,failed=false;
    try{state=JSON.parse(localStorage.getItem(key)||'null');if(state&&!valid(state))throw Error();}
    catch{failed=true;state=null;}
    let x=state||structuredClone(example);
    link(main,'‹ 返回今天','#today','link');
    el(main,'h1','比较两个工作机会');
    el(main,'p','先筛硬要求，再看钱、时间和入职后能学到什么。可以只填已经确认的部分。','career-note');
    link(main,'还在看招聘信息？拆解岗位要求 →','#fit','secondary');
    const line=el(main,'div','','career-bar');
    const status=el(line,'span');
    const toggle=btn(line,'',()=>{
      if(x.sample){
        x=state||{sample:false,floor:'',cap:'',priority:'成长',conclusion:'',roles:[0,1].map(()=>({...Object.fromEntries(fields.map(([k])=>[k,''])),fit:'待核实'}))};
      }else x=structuredClone(example);
      draw();
    },'link');
    const wrap=el(main,'div','','career');
    function draw(){
      wrap.replaceChildren();
      toggle.textContent=x.sample?(state?'返回我的对比':'填自己的岗位'):'查看示例';
      status.textContent=x.sample?'虚构示例 · 可试改':'本机草稿 · 不上传';
      const panel=(title)=>{
        const box=el(wrap,'section','','card');el(box,'h2',title);return box;
      };
      const first=panel('1　你的底线和偏好');
      el(first,'p','不设限制就留空。优先项只影响追问，不替你决定。');
      const grid=el(first,'div','','job-pair');
      const inputs=[];
      const make=(parent,obj,k,title,limit,opts,aria)=>{
        const l=el(parent,'label',title);
        const numericField=limit&&!textKeys.includes(k)&&k!=='conclusion';
        const input=opts?select(l,opts.map(v=>[v,v]),obj[k],aria||title):el(l,!numericField&&limit>80?'textarea':'input');
        input.value=obj[k];input.id='job-'+k+(aria?(obj===x.roles[0]?'-a':'-b'):'');
        input.setAttribute('aria-label',aria||title);
        if(!opts){input.placeholder=numericField?'待确认':'可留空';input.maxLength=numericField?7:limit;}
        if(numericField)input.inputMode='numeric';
        input.oninput=()=>{
          obj[k]=input.value;
          const bad=numericField&&(!numeric(input.value,limit)||(k==='months'&&input.value!==''&&+input.value<1));
          input.setCustomValidity(bad?'请填范围内的整数':'');input.setAttribute('aria-invalid',String(!!bad));
          update(true);
        };
        inputs.push(input);
      };
      make(grid,x,'floor','最低固定月薪（元）',9999999);
      make(grid,x,'cap','单程上限（分钟）',600);
      make(first,x,'priority','最想优先确认',0,priorities);
      const details=panel('2　对照两个岗位');
      el(details,'p','只计入保证支付的部分。奖金、口头承诺单独核实，未知项不要填 0。');
      const table=el(details,'div','','job-pair');
      for(const t of ['甲岗位','乙岗位'])el(table,'b',t);
      for(const [key,label,limit] of fields){
        el(table,'span',label,'job-span');
        x.roles.forEach((r,i)=>make(table,r,key,'',limit,null,(i?'乙':'甲')+label));
      }
      el(table,'span','城市、岗位方向等其他硬要求','job-span');
      x.roles.forEach((r,i)=>make(table,r,'fit','',0,fits,(i?'乙':'甲')+'其他硬要求'));
      const feedback=el(details,'p','','career-note');
      const result=panel('3　差在哪里');
      const report=el(result,'div');report.setAttribute('aria-live','polite');
      const last=panel('4　留给面试和复盘');
      const questions=el(last,'div');
      make(last,x,'conclusion','我的暂定选择、依据和会让我改选的条件',1000);
      const save=btn(last,'另存为一条职业决定',()=>{
        const data=analyze(x);
        editor('decision');
        $('area').value='工作';
        $('f-title').value=(x.sample?'示例练习 · ':'岗位比较 · ')+x.roles.map((r,i)=>r.name||['甲','乙'][i]).join(' / ');
        $('f-body').value=['优先考虑　'+x.priority,'最低固定月薪 '+(x.floor||'未设')+'，单程上限 '+(x.cap||'未设'),
          ...data.rows.map((t,i)=>[t.label,x.roles[i].city,'固定年薪（税前）'+(t.annual??'待确认')+'，全年房租与通勤 '+(t.cost??'待确认')+'，日往返分钟 '+(t.minutes??'待确认'),
            x.roles[i].work,x.roles[i].growth,x.roles[i].stable,x.roles[i].fit,...t.fails,...t.asks].filter(Boolean).join('\n')),
          ...data.summary,x.conclusion].filter(Boolean).join('\n\n');
      },'primary');
      save.id='save-career';
      const track=link(last,'带着比较结果，安排一次回访 →','experience.html#career','secondary');
      link(last,'复习怎样比较取舍 →','#read-matrix','link');
      link(last,'整理面试经历 →','studio.html#jobs','link');
      link(last,'回到今天的学习 →','index.html#today','link');
      function update(persist=false){
        report.replaceChildren();questions.replaceChildren();
        const invalid=inputs.find(t=>!t.validity.valid);
        save.disabled=!!invalid;track.hidden=!!invalid||x.sample||failed;
        if(invalid){
          feedback.textContent=invalid.getAttribute('aria-label')+'请填非负整数，月份限 1 至 24，单程不超过 600 分钟。';
          el(report,'p','请先修正标记的输入。');return;
        }
        feedback.textContent=x.sample?'示例不自动保存。试着把通勤上限调到 60 分钟。':'建议用岗位简称，无需填写单位全名。';
        if(!x.sample&&persist&&!failed){
          try{localStorage.setItem(key,JSON.stringify(x));state=x;}
          catch{failed=true;}
        }
        if(failed)track.hidden=true;
        if(failed)feedback.textContent='本机草稿无法读写，此页仍可试算，请另存决定。';
        const {rows,summary}=analyze(x);
        const value=v=>v==null?'待确认':v.toLocaleString('zh-CN');
        rows.forEach(t=>{
          const box=el(report,'div','','job-result');
          el(box,'b',t.label);
          el(box,'p','税前年薪 '+value(t.annual)+'　·　年房租与通勤 '+value(t.cost));
          if(t.fails.length)el(box,'p',t.fails.join('、'),'bad');
          if(t.asks.length){el(questions,'b',t.label);for(const q of t.asks)el(questions,'p','• '+q);}
        });
        for(const line of summary)el(report,'p',line);
        el(report,'small','固定年薪按月薪乘保证月数计算。两项年支出按 12 个月计算。税费、奖金及其他生活费用未计入。');
      }
      update();
    }
    draw();
  }
  return {show,analyze,valid,key};
})();
