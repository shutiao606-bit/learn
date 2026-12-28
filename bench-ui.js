// Used by both the daily session and the independent practice page.
window.BenchUI=(()=>{
  'use strict';
  const E=FlightBench;
  function add(p,tag,text='',cls=''){
    const e=document.createElement(tag);e.textContent=text;e.className=cls;p.append(e);return e;
  }
  function btn(p,label,click,cls='wb-btn'){
    const b=add(p,'button',label,cls);b.type='button';b.onclick=click;return b;
  }
  function fold(p,title){
    const d=add(p,'details','','wb-fold');add(d,'summary',title);return d;
  }
  function tool(c,s){
    const fresh=!s.log.length;
    if(c.topic===5)return fresh?(c.round?'先采样，比较两个文件前后的行数。':'先关掉查看窗口，再采样 10 秒。计时只在模拟器内推进。'):
      !s.phase?'观察原状态下的一次采样，比较前后变化。':s.phase===1?'只改变 B 的一个条件，让输入和任务同时就绪。':'再采样 10 秒，用行数核对 B 是否恢复。';
    if(fresh)return c.round?'这次自己安排步骤。先重现原来的现象。':
      c.topic===2?'运行框里的 ls，看看远处有什么。再用 pwd 检查你站在哪里。':
      '先运行框里的命令，看看程序实际读到了什么。';
    if(!s.phase)return c.topic===2&&s.cwd===c.b?'你已经在目标目录了。先回上一级，从外面看一次目标清单。':'先重现原始现象。可以点「原命令」填回最初的输入。';
    if(c.topic===2){
      if(s.cwd!==c.b)return '目录清单是远处的，接下来要移动到目标位置。';
      return s.pwd?'留在这里，不带路径再列一次清单。':s.list?'已经列过文件，再取一条位置证据。':'验证现在的位置和这里的文件。';
    }
    if(c.round)return '目标还差一步　'+c.checks[s.phase]+'。先看结果，尝试只改一个条件。';
    if(c.topic===4&&s.phase===1)return '只修正启动程序的拼写，保留原输入。';
    if(c.topic===1)return s.cwd===c.second?'点「重跑原命令」，比较地址。':'尝试切换到另一个批次。用 ls .. 查看上一级。';
    if(c.topic===6)return '保持脚本不变，去另一批取一条可以反驳原结论的记录。';
    return '可以直接修改下方命令，也可以用 ls 列目录，点文件夹进入，点文件填入命令。';
  }
  // Mark exactly what changed in the two observed addresses, including a missing level.
  function paths(parent,a,b){
    const parts=[a,b].map(path=>path.slice(1).split('/'));
    let head=0,end=0;
    const len=Math.min(...parts.map(row=>row.length));
    while(head<len&&parts[0][head]===parts[1][head])head++;
    while(head+end<len&&parts[0].at(-1-end)===parts[1].at(-1-end))end++;
    const box=add(parent,'div','','wb-diff');
    add(box,'b','两次读取路径 · 高亮差异');
    parts.forEach((row,i)=>{
      const line=add(box,'div');
      add(line,'small',i?'后':'先');
      const out=add(line,'code');
      add(out,'span','/'+row.slice(0,head).join('/'));
      const mid=row.slice(head,row.length-end);
      add(out,'mark',mid.length?(head?'/':'')+mid.join('/'):'〔缺层〕');
      if(end)add(out,'span','/'+row.slice(-end).join('/'));
    });
  }
  function stages(parent,last){
    const band=add(parent,'div','','wb-phases');
    const reached=last.kind==='read'?3:last.path?2:last.op.startsWith('python3 ')?1:0;
    ['启动','加载脚本','读取数据'].forEach((name,j)=>{
      const step=add(band,'span',(j<reached?'✓ ':j===reached?'× ':'')+name);
      if(j===reached)step.className='wb-stopped';
    });
  }
  function compare(p,c){
    const d=fold(p,'只改一个条件，再试一次');
    d.classList.add('wb-compare');
    const flags=[false,false,false],demo=E.contrast(c,flags);
    add(d,'p',demo.label);
    const controls=add(d,'div','','wb-toggles');
    const panel=add(d,'div','','wb-comparison');
    panel.setAttribute('aria-live','polite');
    const buttons=demo.buttons.map((name,i)=>btn(controls,name,()=>{flags[i]=!flags[i];refresh();}));
    function refresh(){
      const trial=E.contrast(c,flags);
      buttons.forEach((b,i)=>{b.setAttribute('aria-pressed',String(flags[i]));b.textContent=(flags[i]?'✓ ':'')+demo.buttons[i];});
      panel.replaceChildren();
      trial.lines.forEach((v,i)=>{
        const line=add(panel,'div');
        add(line,'span',v===demo.lines[i]?'原样':'改变');
        add(line,'code',v);
        if(v!==demo.lines[i])line.classList.add('wb-changed');
      });
      add(panel,'p',trial.reason);
    }
    refresh();
    add(d,'small','这次对照从相同的初始条件出发，不改变上面的验证记录。');
  }
  function trace(parent,s){
    const history=fold(parent,'操作记录 · '+s.log.length+' 次');
    history.classList.add('wb-history');
    const controls=add(history,'div','','wb-toggles');
    const output=add(history,'div');
    output.setAttribute('aria-live','polite');
    let pos=s.log.length-1;
    const home=btn(controls,'重播',()=>{pos=0;draw();});
    const prev=btn(controls,'上一步',()=>{pos--;draw();});
    const next=btn(controls,'下一步',()=>{pos++;draw();});
    function draw(){
      home.disabled=prev.disabled=pos===0;next.disabled=pos===s.log.length-1;
      const event=s.log[pos];
      output.replaceChildren();
      add(output,'small','第 '+(pos+1)+' / '+s.log.length+' 次操作');
      add(output,'code',E.describe(event));
      if(event.info)add(output,'p',event.info);
    }
    draw();return history;
  }
  function mount(host,x,{save,finish,back,free=false}){
    const topic=x.topic;
    let draft='',bad=0;
    const dirty=()=>{save(x);};
    function paint(focus=false){
      const i=x.rounds.length-1,a=x.rounds[i],c=E.spec(topic,x.seed,i);
      const s=E.replay(c,a),last=s.log.at(-1),rec=topic===5;
      const logOpen=host.querySelector('.wb-history')?.open;
      host.replaceChildren();
      const frame=add(host,'div','','wb');
      const head=add(frame,'div','','wb-head');
      add(head,'span',i?'02 / 02　独立验证':'01 / 02　动手排错');
      add(head,'small',rec?'模拟记录台':'模拟终端 · WSL');
      const h=add(frame,'h1',c.title);h.tabIndex=-1;
      add(frame,'p',c.goal,'wb-goal');
      const checks=add(frame,'div','','wb-checks');
      c.checks.forEach((item,k)=>{
        const yes=topic===2&&k>0?(k===1?s.pwd:s.list):k<s.phase;
        add(checks,'span',(yes?'✓ ':'○ ')+item,yes?'is-done':'');
      });
      const status=add(frame,'div','','wb-status');
      status.setAttribute('role','status');
      function change(op){
        if(a.ops.length>=64){status.textContent='本轮记录已满。可撤销或重置本轮再试。';return;}
        const after=E.replay(c,{ops:[...a.ops,op]});
        if(!after){
          status.textContent='这里支持 pwd、ls、cd 和示例读取命令。一次输入一条，可以用下面的小抄。';return;
        }
        a.ops.push(op);
        const out=after.log.at(-1);
        if(after.phase>s.phase)bad=0;
        else if(out.kind==='error'&&op!==last?.op)bad++;
        if(!rec&&op.includes('read.py'))draft=op;
        dirty();paint(true);
      }
      if(s.complete){
        add(frame,'b','已拿到验证结果','wb-hit');
        const evidence=s.proof.filter(o=>o.path);
        if(evidence.length===2&&evidence[0].path!==evidence[1].path&&evidence.every(o=>o.path.startsWith('/'))){
          paths(frame,evidence[0].path,evidence[1].path);
        }
        const proofs=add(frame,'section','','wb-proof');
        s.proof.forEach((o,j)=>{
          const box=add(proofs,'div');
          add(box,'b',topic===2?(j===0?'远处清单':o.op==='pwd'?'位置证据':'本地清单'):c.checks[j]);
          add(box,'code',E.describe(o));
        });
        const label=add(frame,'label',c.question,'wb-question');
        const note=add(label,'textarea');note.maxLength=800;note.rows=2;note.placeholder='先口述，或写下你改了什么、哪条记录能证明。';
        note.value=a.note;note.oninput=()=>{a.note=note.value;dirty();};
        const why=fold(frame,'说完后，核对原因');
        add(why,'p',c.reason);
        if(topic===1||topic===6){
          const opened=s.proof.map(e=>e.path).filter(Boolean);
          if(opened.length===2)add(why,'code',opened.join('\n→ '));
        }
        compare(frame,c);
        const forward=btn(frame,i?(free?'收好本次记录':'继续独立排错'):'换一组条件，自己试',()=>{
          a.result='verified';
          if(!i){
            x.rounds.push(E.attempt());draft='';bad=0;dirty();paint();
            host.scrollIntoView({block:'start'});host.querySelector('h1').focus({preventScroll:true});
          }else{dirty();finish();}
        },'wb-go');forward.id='wb-forward';
      }else{
        const lead=add(frame,'p',tool(c,s),'wb-lead');
        if(rec){
          const panel=add(frame,'div','','wb-console');
          add(panel,'div','模拟时间 '+s.seconds+' 秒　·　查看窗口'+(s.viewer?'开启':'关闭'),'wb-path');
          const grid=add(panel,'div','','wb-process');
          const stat=(v,dim=false)=>add(grid,'span',v,dim?'is-dim':'');
          for(const row of [['任务','输入','状态','写入行'],['A','有','运行',s.a],['B',s.feed?'有':'无',s.running?'运行':'暂停',s.b]]){
            row.forEach(v=>stat(v,v==='无'||v==='暂停'));
          }
          add(panel,'div','上方是独立的运行记录，不受查看窗口开关影响。','wb-cue');
          if(last)add(panel,'code',last.text+'\n'+last.info,'wb-readout');
          const controls=add(frame,'div','','wb-controls');
          for(const [key,name] of [['view',s.viewer?'关闭窗口':'打开窗口'],['feed',s.feed?'断开 B 输入':'恢复 B 输入'],['pause',s.running?'暂停 B 任务':'恢复 B 任务'],['sample','采样 10 秒']]){
            const action=btn(controls,name,()=>change(key),key==='sample'?'wb-go':'wb-btn');action.dataset.op=key;
          }
        }else{
          const panel=add(frame,'div','','wb-console');
          add(panel,'div','当前位置　'+s.cwd,'wb-path');
          if(last){
            add(panel,'code','$ '+last.op,'wb-prev');
            if(topic===4&&last.op.includes('read.py'))stages(panel,last);
            if(last.path)add(panel,'code',(last.kind==='error'?'尝试读取　':'实际打开　')+last.path,'wb-pathout');
            add(panel,'code',last.text,'wb-readout'+(last.kind==='error'?' is-err':''));
            if(last.info)add(panel,'div',last.info,'wb-cue');
          }else{
            add(panel,'div',topic===2?'ls 后面接目录，查看里面的文件。':'python3 启动脚本，read.py 显示实际地址、样本标识和读数。','wb-cue');
          }
          const form=add(panel,'form','','wb-command');
          const label=add(form,'label','模拟命令');label.htmlFor='wb-input';
          const input=add(form,'textarea');input.rows=2;input.id='wb-input';input.maxLength=160;
          input.autocapitalize='off';input.spellcheck=false;input.autocomplete='off';input.setAttribute('enterkeyhint','go');
          input.value=draft||[...a.ops].reverse().find(op=>op.includes('read.py'))||c.cmd;
          input.oninput=()=>{draft=input.value;};
          const send=add(form,'button','运行','wb-submit');send.type='submit';
          function submit(){
            const v=input.value.trim();
            if(!v||/[\r\n]/.test(v)){status.textContent='请填一条模拟命令。';return;}
            change(v);
          }
          input.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){e.preventDefault();submit();}};
          form.onsubmit=e=>{e.preventDefault();submit();};
          function fill(v){
            draft=v;input.value=v;
            lead.textContent='已填入命令，先预测会发生什么，再点「运行」。';
          }
          const quick=add(frame,'div','','wb-quick');
          for(const cmd of ['pwd','ls','cd ..','ls ..']){
            btn(quick,cmd,()=>change(cmd)).dataset.cmd=cmd;
          }
          btn(quick,'原命令',()=>fill(c.cmd));
          if(topic===4&&!c.round&&s.phase===1){
            btn(quick,'只修正为 python3',()=>fill('python3 '+c.cmd.split(' ').slice(1).join(' ')));
          }
          if(topic===1||topic===6)btn(quick,'重跑原命令',()=>change(c.cmd));
          if(last?.items){
            const files=add(frame,'div','','wb-files');
            add(files,'small','点目录进入 · 点文件填入读取命令');
            for(const item of last.items){
              const b=btn(files,item.name+(item.folder?'/ ↗':''),()=>{
                if(item.folder)change('cd '+item.arg);
                else fill(E.read+item.arg);
              });
              b.dataset.file=item.name;
            }
          }
        }
        if(bad>=2){
          add(frame,'p',rec?'将窗口、输入、运行状态分开看。':last?.path?'把下方的尝试地址与采集单从左到右逐段对照。\n'+last.path:
            '换个角度，从输出倒推。没找到命令就先看第一个词，脚本已经有输出才检查输入地址。','wb-alt');
        }
        const aid=add(frame,'div','','wb-aid');
        if(a.help)for(let j=0;j<a.help;j++)add(aid,'p',c.hints[j],'wb-hint');
        if(a.help<2)btn(aid,a.help?'再给一点提示':'我卡住了',()=>{a.help++;dirty();paint();},'wb-link').id='wb-help';
        if(!rec){
          const book=fold(aid,'命令小抄');
          add(book,'p','输入只在本页的虚构文件系统里模拟。路径从 / 开头就从根目录算，否则从当前位置算。这里按原样区分文件名大小写，不支持引号、空格文件名或组合命令。');
          for(const [cmd,why] of [['pwd','看当前目录。'],['ls · ls ..','看这里或上一级的内容。'],['cd 目录名 · cd ..','进入指定目录或退到上一级。'],['python3 /app/read.py 路径','让模拟脚本读指定文件。示例脚本不会切换目录。']]){
            add(book,'code',cmd);add(book,'p',why);
          }
        }
      }
      if(s.log.length){
        trace(frame,s).open=!!logOpen;
      }
      const footer=add(frame,'div','','wb-footer');
      if(!s.complete&&a.ops.length){
        btn(footer,'撤销上一步',()=>{a.ops.pop();draft='';bad=0;dirty();paint();},'wb-link');
        btn(footer,'重置本轮',()=>{
          if(!confirm('重新开始这一轮？已写的解释和前一轮记录会保留。'))return;
          a.ops=[];draft='';bad=0;dirty();paint();
        },'wb-link');
      }
      if(back)btn(footer,'上一步',back,'wb-link');
      if(!free&&!s.complete){
        const later=fold(frame,'暂时没解决');
        add(later,'p','可以返回今天，稍后从原处继续。也可以记下疑问，先做后面的练习。');
        btn(later,'记为待复习并继续',()=>{a.result='later';dirty();finish();},'wb-link').id='wb-defer';
      }
      add(frame,'small','仅模拟操作，使用虚构数据。不会执行系统命令，也不计入上机验收。','wb-fine');
      if(focus){
        const target=frame.querySelector(s.complete?'.wb-hit':'.wb-console');
        if(target){
          target.tabIndex=-1;target.focus({preventScroll:true});
          const pos=target.getBoundingClientRect();
          if(pos.top<64||pos.bottom>window.innerHeight-90)target.scrollIntoView({block:'start'});
        }
      }
    }
    paint();
  }
  return {mount};
})();
