'use strict';
const $=id=>document.getElementById(id), page=$('page'), dialog=document.querySelector('dialog');
const notice=msg=>$('status').textContent=msg;
const prefix='flight-books:';
function get(key,fallback){
  try{return JSON.parse(localStorage.getItem(prefix+key))??fallback}
  catch{return fallback}
}
function save(key,value){
  try{localStorage.setItem(prefix+key,JSON.stringify(value))}
  catch{notice('当前浏览器无法保存阅读进度。')}
}
function el(parent,tag,text,cls){
  const item=document.createElement(tag);
  if(text)item.textContent=text;
  if(cls)item.className=cls;
  parent.append(item);
  return item;
}
function button(p,title,action,cls){
  const b=el(p,'button',title,cls);b.onclick=action;return b;
}
let size=get('size',20),dark=get('dark',matchMedia('(prefers-color-scheme: dark)').matches);
function appearance(){
  document.documentElement.classList.toggle('dark',dark);
  document.documentElement.style.setProperty('--size',size+'px');
  $('theme').textContent=dark?'日间':'夜间';
}
$('theme').onclick=()=>{dark=!dark;save('dark',dark);appearance()};
appearance();

// Independent local storage. Only load the selected book into memory.
let db;
const ready=new Promise(resolve=>{
  try{
    const open=indexedDB.open('flight-reader',1);
    open.onupgradeneeded=()=>{
      open.result.createObjectStore('meta');
      open.result.createObjectStore('texts');
    };
    open.onsuccess=()=>{db=open.result;resolve()};
    open.onerror=open.onblocked=()=>resolve();
  }catch{resolve()}
});
function read(store,id){
  return new Promise((resolve,reject)=>{
    const s=db.transaction(store).objectStore(store);
    const req=id?s.get(id):s.getAll();
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
function storeBook(meta,chapters){
  return new Promise((resolve,reject)=>{
    const tx=db.transaction(['meta','texts'],'readwrite');
    tx.onabort=()=>reject(tx.error);tx.oncomplete=()=>resolve();
    for(const key of ['meta','texts']){
      const s=tx.objectStore(key);
      if(chapters)s.put(key==='meta'?meta:chapters,meta.id);
      else s.delete(meta.id);
    }
  });
}
function splitBook(text){
  const out=[];
  let part=['卷首'],length=0;
  function finish(){if(part.length>1)out.push(part);length=0}
  for(const row of text.split(/\r\n?|\n/)){
    const line=row.trim();
    if(!line)continue;
    if(line.length<85 && /^(?:第\s*[零〇一二三四五六七八九十百千万两0-9０-９\s]+[章回节卷篇]|序章|楔子|尾声|番外|chapter\s+\d+)/i.test(line)){
      finish();part=[line];continue;
    }
    // Keep malformed or unchaptered files readable on narrow devices.
    for(const chunk of line.match(/.{1,1500}/gu)||[]){
      if(length>=12000){finish();part=['续读 · '+(out.length+1)]}
      part.push(chunk);length+=chunk.length;
    }
  }
  finish();
  return out;
}
$('pick').onchange=async e=>{
  const file=e.target.files[0];e.target.value='';
  if(!file)return;
  if(!/\.txt$/i.test(file.name)||file.size>32*1024*1024)return notice('请选择 32 MB 以内的 TXT 文件。');
  notice('正在本机整理章节…');
  try{
    const bytes=await file.arrayBuffer(),sig=new Uint8Array(bytes);
    const hash=await crypto.subtle.digest('SHA-256',bytes);
    const id='local-'+Array.from(new Uint8Array(hash),v=>v.toString(16).padStart(2,'0')).join('');
    if(await read('meta',id))return notice('这本书已在本机书架，原有进度已保留。');
    let text;
    try{text=new TextDecoder(sig[0]===255&&sig[1]===254?'utf-16le':sig[0]===254&&sig[1]===255?'utf-16be':'utf-8',{fatal:true}).decode(bytes)}
    catch{text=new TextDecoder('gb18030',{fatal:true}).decode(bytes)}
    if(text.includes('\0'))throw Error();
    const chapters=splitBook(text);
    if(!chapters.length||chapters.length>15000)throw Error();
    const meta={id,title:file.name.slice(0,-4),count:chapters.length};
    await storeBook(meta,chapters);
    if(!location.hash){await route();notice('已加入本机书架 · '+meta.count+' 节')}
  }catch{notice('未能导入。请检查本机空间，或改用 UTF-8 编码的 TXT 文件。')}
};

// Fold only runs of descriptive action. Keep dialogue, transitions, consequences
// and the edges of every chapter visible. The original strings remain intact.
function kind(line){
  if(/[“”「」『』"]|身世|约定|答应|承诺|秘密|真相|回忆|想起|决定|原来|母亲|父亲|婚|领悟|突破|传承|获得|得到|收获|带走|离开|告别|最终|陨落|死去|重伤|战败|落败|胜负|认输|苏醒|醒来|救下|牺牲|封印解除|结束|发现|原来|竟是/.test(line))return '';
  if(/轰隆|轰轰|轰！|砰！|嘭！|咻！|铛！|轰击|轰出|暴射|暴掠|攻势|碰撞|硬撼|交锋|震退|斩下|拳风|剑光|剑气|掌风|刀芒|冲击波|爆轰|席卷而|爆射|炸裂|砸下|撕裂|招式|对轰|轰鸣|狠狠地?撞|拍出|凌厉.{0,6}攻/.test(line))return '交手';
  if(/秘境|遗迹|洞天|险地|石门|光门|光幕|石阶|石梯|阶梯|通道|甬道|迷雾|浓雾|雾气|石壁|石殿|光柱|光团|灵雾|禁制|阵纹|关卡|机关|闯关|阵法|结界|宝光|傀儡|兽群|山洞|石台|岩壁|试炼之地/.test(line))return '探索';
  return '';
}
function paragraphs(article,chapter,fold){
  let count=0;
  for(let i=1;i<chapter.length;){
    const type=fold&&i>1&&kind(chapter[i]);
    let j=i;
    if(type)while(j<chapter.length-1&&kind(chapter[j])===type)j++;
    if(j-i<2){el(article,'p',chapter[i++]);continue}
    const box=el(article,'details');
    el(box,'summary',type+'描写 · '+(j-i)+' 段');
    count+=j-i;
    while(i<j)el(box,'p',chapter[i++]);
  }
  return count;
}
let current=null,seq=0;
history.scrollRestoration='manual';
function bookmark(){
  if(current)save(current.id,{index:current.index,y:Math.round(scrollY)});
}
window.addEventListener('pagehide',bookmark);
document.addEventListener('visibilitychange',()=>{if(document.hidden)bookmark()});
let timer;
window.addEventListener('scroll',()=>{clearTimeout(timer);if(current)timer=setTimeout(bookmark,170)},{passive:true});
function card(book,local){
  const item=el(page,'section',null,local?'local':'');
  if(!local){
    const cover=el(item,'div',null,'cover '+book.id);
    cover.setAttribute('aria-hidden','true');el(cover,'b',book.title);
  }
  const info=el(item,'div');
  const mark=get(book.id,null), count=book.count||book.chapters.length;
  el(info,'h2',book.title);
  el(info,'small',(local?'本机 TXT':'天蚕土豆 原著')+' · '+(mark?'读到 '+(mark.index+1)+' / '+count:'共 '+count+' 节'));
  if(!local)el(info,'p',book.intro,'desc');
  const ops=el(info,'div',null,'ops');
  const start=el(ops,'a',mark?'继续阅读':'开始阅读','primary');
  start.href='#'+book.id;
  if(local)button(ops,'移除',async()=>{
    if(!confirm('移除本机《'+book.title+'》及阅读进度？原文件不受影响。'))return;
    try{await storeBook(book,null);save(book.id,null);route()}catch{notice('移除失败，请重试。')}
  });
  else{
    const source=el(ops,'a',book.site+' ↗');
    source.href=book.source;source.target='_blank';source.rel='noopener noreferrer';
  }
}
async function offlineHint(node){
  const pending='离线尚未就绪，请保持联网。';
  node.textContent=pending;
  if(!('serviceWorker' in navigator && 'caches' in window))return;
  async function check(){
    if(!node.isConnected)return;
    try{
      const controlled=navigator.serviceWorker.controller;
      if(controlled){
        const files=['reader.html','reader.js','reader.css','guides.js'];
        const matches=await Promise.all(files.map(f=>caches.match(f)));
        if(matches.every(Boolean)){
          node.textContent='已可离线阅读 · 原书网站需联网';
          return;
        }
      }
      if(!navigator.onLine)node.textContent='离线缓存未就绪，请联网后重新打开。';
      setTimeout(check,2500);
    }catch{node.textContent='当前浏览器无法确认离线状态。'}
  }
  await check();
}
async function shelf(run){
  $('label').textContent='随身书架';$('back').href='life.html';$('back').textContent='‹ 飞行笔记';
  el(page,'h1','主线短读');
  el(page,'p','两篇独立撰写的剧情导读，含结局。略去反复闯关和招式，保留人物选择与前因后果。','desc');
  offlineHint(el(page,'small'));
  guides.forEach(g=>card(g,false));
  el(page,'h2','本机藏书');
  await ready;
  if(run!==seq)return;
  if(!db)return notice('本机存储不可用，仍可阅读导读。');
  const list=await read('meta');
  if(run!==seq)return;
  list.forEach(b=>card(b,true));
  const aside=el(page,'aside');
  button(aside,'＋ 导入 TXT',()=>$('pick').click(),'primary');
  el(aside,'p','从手机选择已有的小说。精简模式会尝试折叠连续的打斗和秘境描写，可能漏判或误判，点开可看原文。');
  el(aside,'p','书和进度仅保存在当前浏览器，不上传，也不含在生活备份里。清除网站数据会丢失，请保留原文件。');
}
function move(index){
  if(dialog.open)dialog.close();
  current.index=index;
  renderChapter(0);
}
function renderChapter(y){
  const {title,index,chapters,source}=current, section=chapters[index];
  const fold=!source&&get('fold',true);
  page.replaceChildren();
  $('label').textContent=title;
  $('back').textContent='‹ 书架';$('back').href='reader.html';
  const nav=el(page,'nav');
  button(nav,'目录',openToc);
  function resize(delta){
    const ratio=scrollY/document.body.scrollHeight;
    size=Math.min(30,Math.max(16,size+delta));
    save('size',size);appearance();
    scrollTo(0,ratio*document.body.scrollHeight);
  }
  button(nav,'A−',()=>resize(-2)).setAttribute('aria-label','缩小字号');
  button(nav,'A＋',()=>resize(2)).setAttribute('aria-label','放大字号');
  if(!source){
    const toggle=button(nav,fold?'看全文':'精简',()=>{
      save('fold',!fold);
      renderChapter(0);
    });
    toggle.title='切换本章显示方式，回到章首';
  }
  button(nav,'书架',()=>location.hash='');
  el(page,'p',(source?'主线导读':fold?'精简模式':'全文模式')+'　'+(index+1)+' / '+chapters.length,'kicker');
  el(page,'h1',section[0]);
  const tip=el(page,'small');
  const count=paragraphs(el(page,'article'),section,fold);
  if(fold)tip.textContent=count?'本节已折叠 '+count+' 段，点提示条可展开。':'本节未折叠段落。';
  const footer=el(page,'footer');
  if(index>0)button(footer,'‹ 上一节',()=>move(index-1));
  button(footer,'目录',openToc);
  if(index<chapters.length-1)button(footer,'下一节 ›',()=>move(index+1),'primary');
  else button(footer,'读完 · 回书架',()=>location.hash='','primary');
  scrollTo(0,y);bookmark();
}
function showToc(){
  const list=$('toc'),query=$('filter').value.trim();
  list.replaceChildren();
  current.chapters.forEach(([title],i)=>{
    if(query && !title.includes(query) && String(i+1)!==query)return;
    const b=button(list,(i+1)+'　'+title,()=>move(i));
    if(i===current.index)b.setAttribute('aria-current','true');
  });
  if(!list.childElementCount)el(list,'p','没有匹配章节');
  list.scrollTop=0;
}
function openToc(){
  $('filter').value='';showToc();dialog.showModal();
  $('toc').querySelector('[aria-current]')?.scrollIntoView({block:'center'});
}
$('close').onclick=()=>dialog.close();
$('filter').oninput=showToc;
async function route(){
  const run=++seq;
  bookmark();current=null;dialog.close();page.replaceChildren();notice('');scrollTo(0,0);
  const id=location.hash.slice(1);
  try{
    if(!id)return await shelf(run);
    let book=guides.find(g=>g.id===id);
    if(!book){
      await ready;
      const meta=await read('meta',id);
      if(!meta)throw Error();
      book={...meta,chapters:await read('texts',id)};
    }
    if(run!==seq)return;
    const mark=get(id,{index:0,y:0});
    current={...book,index:book.chapters[mark.index]?mark.index:0};
    renderChapter(mark.y);
  }catch{
    if(run!==seq)return;
    notice('未能读取本机藏书，请检查浏览器存储。');
    el(page,'a','返回书架').href='reader.html';
  }
}
window.addEventListener('hashchange',route);
route();
if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>notice('离线缓存尚未就绪。'));
