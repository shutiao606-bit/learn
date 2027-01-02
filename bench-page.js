(()=>{
  'use strict';
  const host=document.getElementById('rig'),select=document.getElementById('topic');
  const engine=FlightBench,cache=new Map();
  engine.topics.forEach((name,i)=>select.add(new Option(name,i)));
  const key=t=>'flight.free.bench.'+t;
  const seed=Math.floor((Date.now()+28800000)/86400000);
  function save(x){
    cache.set(x.topic,x);
    try{sessionStorage.setItem(key(x.topic),JSON.stringify(x));}
    catch{document.getElementById('note').textContent='浏览器无法暂存进度，离开页面后自由练习可能丢失。';}
  }
  function open(){
    const raw=location.hash.slice(1);
    const topic=/^[0-6]$/.test(raw)?Number(raw):0;
    select.value=String(topic);
    window.EvidenceLab?.mount(document.getElementById('evidence'),topic,new Date().toISOString().slice(0,10));
    let state=cache.get(topic);
    if(!state)try{state=JSON.parse(sessionStorage.getItem(key(topic)));}catch{}
    if(!engine.valid(state)||state.topic!==topic)state=engine.create(topic,seed);
    const finish=()=>{
      const frame=document.createElement('div');
      frame.className='wb';
      const h=document.createElement('h1');h.textContent='两轮实验已完成';
      const log=document.createElement('p');log.textContent=engine.summary(state);
      const retry=document.createElement('button');retry.type='button';retry.className='wb-go';retry.textContent='换一组数据再试';
      retry.onclick=()=>{save(engine.create(topic,(state.seed+1)%1000000));open();};
      const home=document.createElement('a');home.href='index.html#today';home.textContent='回到今天的学习 →';home.className='wb-exit';
      frame.append(h,log,retry,home);host.replaceChildren(frame);
      window.scrollTo(0,0);
    };
    if(state.rounds[1]?.result==='verified')finish();
    else BenchUI.mount(host,state,{save,finish,free:true});
    window.scrollTo(0,0);
  }
  select.onchange=()=>{location.hash=select.value;};
  window.addEventListener('hashchange',open);
  open();
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();
