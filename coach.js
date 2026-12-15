// Only copy the reviewed text. No model, network call or persistent draft here.
(() => {
  'use strict';
  const $ = id => document.getElementById(id);
  const page = location.pathname.split('/').pop() || 'index.html';
  const modes = [
    ['给我提示', '请给我一个能继续尝试的提示，先不要公布答案。'],
    ['老师示范', '先讲用途、输入和成功标志，换个例子演示关键一步。再让我自己做原题。'],
    ['检查思路', '请指出我的思路里第一处需要验证的地方，给一个自查方法。如果没写思路，先问我。'],
    ['核验假设', '先让我分清观察与推测，再指出一个可能不成立的前提。请我设计一个可逆检查，并说明怎样的结果会推翻它。']
  ];
  function scene() {
    if (page === 'index.html' || page === 'ask.html') return '';
    if (page !== 'studio.html') return document.title;
    switch (location.hash) {
      case '#start':
      case '#paths': return ['Windows 与 WSL 路径转换', $('sourcePath').textContent, $('stepNote').textContent].join('\n');
      case '#verify': return '判断一段模拟回答是否可靠。以下说法有待核实。\n' + $('caseTitle').textContent + '\n' + $('claim').textContent;
      case '#trace': return ['小车计时模拟，停车时间 ' + $('limit').value + ' 秒', $('step').textContent,
        '已用时间 ' + $('elapsed').textContent + '，速度 ' + $('speed').textContent + '，距离 ' + $('distance').textContent,
        ...Array.from($('code').children, el => el.textContent), $('explain').textContent].join('\n');
      default: return '目录探索练习\n' + $('task').textContent;
    }
  }

  let panel, context, mode, fromForm, revision = 0;
  function create() {
    panel = document.createElement('dialog');
    panel.id = 'tutor';
    panel.setAttribute('aria-labelledby', 'tutor-title');
    panel.innerHTML = '<div class="tutor-head"><b id="tutor-title">问 ChatGPT</b><button aria-label="关闭提问" id="tutor-close" autofocus>×</button></div>' +
      '<p>选一种帮助，补上卡住的地方。复制后，在 ChatGPT 里粘贴并发送。</p>' +
      '<div id="tutor-modes" role="group" aria-label="希望怎样帮助我"></div>' +
      '<label for="tutor-question">我的问题或想法</label><textarea id="tutor-question" rows="2" placeholder="比如，为什么换了文件夹，同一条命令就报错了？"></textarea>' +
      '<label for="tutor-preview">复制前预览</label><textarea id="tutor-preview" rows="6" readonly></textarea>' +
      '<div class="tutor-actions"><button id="tutor-copy">复制提问</button><a href="https://chatgpt.com/" target="_blank" rel="noopener noreferrer">打开 ChatGPT</a></div>' +
      '<p role="status" id="tutor-status"></p>' +
      '<details><summary>想接着电脑上的对话问？</summary><p>已配对的手机可在 ChatGPT 应用的 Remote 中选择电脑，进入原来的学习对话，粘贴发送。新聊天不会自动继承原对话记录。</p><a href="https://developers.openai.com/training/walkthroughs/working-on-your-phone" target="_blank" rel="noopener noreferrer">查看官方配对说明</a></details>';
    document.body.append(panel);
    $('tutor-close').onclick = () => panel.close();
    $('tutor-question').oninput = render;
    modes.forEach(([title], i) => {
      const btn = document.createElement('button');
      btn.textContent = title;
      btn.onclick = () => { mode = i; render(); };
      $('tutor-modes').append(btn);
    });
    $('tutor-copy').onclick = async () => {
      const preview = $('tutor-preview'), stamp = revision;
      if (!context && !$('tutor-question').value.trim()) {
        $('tutor-status').textContent = '先写一句想问的内容。';
        $('tutor-question').focus();
        return;
      }
      try {
        await navigator.clipboard.writeText(preview.value);
        if (revision === stamp) $('tutor-status').textContent = '已复制，尚未发送。打开 ChatGPT 或切回原对话粘贴。';
      } catch {
        if (revision !== stamp) return;
        preview.focus();
        preview.select();
        preview.setSelectionRange(0, preview.value.length);
        $('tutor-status').textContent = '浏览器未能自动复制。请长按预览，选择全选、复制。';
      }
    };
  }
  function render() {
    revision++;
    Array.from($('tutor-modes').children).forEach((btn, i) => btn.setAttribute('aria-pressed', String(i === mode)));
    const q = $('tutor-question').value.trim();
    $('tutor-preview').value = [
      '请用中文辅导我，一次只讲一个要点。只需文字指导，不执行操作，不代做练习。',
      context && '当前练习\n' + context, q && '我的问题或想法\n' + q, modes[mode][1]
    ].filter(Boolean).join('\n\n');
    $('tutor-status').textContent = '只复制预览中的文字。请先去掉个人信息和密钥。';
  }
  function open(text, draft) {
    if (!panel) create();
    if (text !== context || draft !== undefined || fromForm) {
      mode = 0;
      $('tutor-question').value = draft || '';
    }
    fromForm = draft !== undefined;
    context = text;
    render();
    panel.showModal();
    panel.scrollTop = 0;
  }
  function attach(parent, text, title) {
    const btn = document.createElement('button');
    btn.className = 'tutor-link';
    btn.type = 'button';
    btn.textContent = title;
    btn.onclick = () => open(text);
    parent.append(btn);
  }
  window.FlightTutor = {
    open,
    question(parent, item) {
      const options = (item.options || []).map((v,i) => String.fromCharCode(65+i) + '. ' + v);
      attach(parent, [item.q, ...options].join('\n'), '拿这道题问 ChatGPT');
    }
  };
  document.addEventListener('DOMContentLoaded', () => {
    document.querySelectorAll('[data-tutor]').forEach(btn => btn.onclick = () => open(scene()));
    if ($('tutor-form')) $('tutor-form').onclick = () => {
      const draft = ['q_what','q_err','q_guess','q_ask'].map((id,i) => {
        const value = $(id).value.trim();
        return value && ['环境与步骤','预期与实际','猜测与已验证的内容','想问的问题'][i] + '\n' + value;
      }).filter(Boolean).join('\n');
      open('',draft);
    };
    if (/^w1\w*\.html$/.test(page)) {
      const routes={w1a:'verify',w1:'dir',w1b:'debug',w1b2:'lookup',w1c:'process',w1d:'paths',w1z:'verify',w1e:'dir'};
      const skill=routes[page.split('.')[0]];
      if(skill&&window.Journey){
        const [name,,use,method]=Journey.skills[skill];
        const block=document.createElement('details');
        block.className='project-link';
        const head=document.createElement('summary');head.textContent='项目里怎么用 · '+name;
        const p=document.createElement('p');p.textContent=use+' '+method;
        const a=document.createElement('a');a.href='try.html#'+skill;a.textContent='换一个例子独立试试 →';
        block.append(head,p,a);
        document.querySelector('h1').after(block);
      }
      const intro = document.querySelector('.chapters') || document.querySelector('h1');
      const btn = document.createElement('button');
      btn.className = 'tutor-start';
      btn.textContent = '带着这张卡问 ChatGPT';
      btn.onclick = () => open(scene());
      intro.after(btn);
      document.querySelectorAll('.answer-box').forEach(box => {
        const label = box.querySelector('label');
        if (label) attach(box, document.title + '\n' + label.textContent.trim(), '拿这道题问 ChatGPT');
      });
    }
    if(page==='index.html'){
      const ask=()=>{if(location.hash==='#ask'&&!panel?.open)open('');};
      addEventListener('hashchange',ask);
      ask();
    }
  });
})();
