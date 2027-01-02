// 组合路线只把题目编号与顺序放进链接，刷新或跨页后不用依赖本地记录。
window.AtlasPaths=(()=>{
  'use strict';
  const paths=[
    ['比较工作机会','工资、路程和照护，哪一个会改变选择？',['wages','access','care','life-payfloor','life-relocation'],3],
    ['核实一条热搜','多家报道能否相互印证？',['lateral','clip','sampling','life-cause','life-axis']],
    ['安排家庭开支','账面结余够，为什么月中还会缺钱？',['life-timing','life-reserve','life-networth','life-chores','life-coverage']],
    ['做一份可靠的实验','从数据到报告，哪些结论需要再查一步？',['split','metric','ablation','claims','handoff'],5],
    ['让 AI 帮忙查记录','能不能找到、能不能调用、说得对不对？',['evidence','contract','mcp','server','rag','evaluate']],
    ['评估一款新设备','看懂耗能、模型体积与真实体验的差别。',['grid','reuse','quant','latency','accessibility']]
  ];
  function href(id,i){
    if(!Number.isInteger(i)||!paths[i]?.[2].includes(id))return '';
    return (id.startsWith('life-')?'life.html#read-'+id.slice(5):'atlas.html#'+id)+'~'+i;
  }
  function resolve(id,i){
    if(!href(id,i))return null;
    const [label,,ids]=paths[i],at=ids.indexOf(id);
    return {label,at:at+1,total:ids.length,back:'atlas.html#path-'+i,
      nextId:ids[at+1],next:href(ids[at+1],i),finish:'experience.html#path-'+i};
  }
  return {paths,resolve,href};
})();
