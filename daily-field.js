// Offline cases. "AI" text is a deliberately fallible example, never a live model call.
window.FieldCase=(topic,date)=>{
  const k=Math.floor(Date.parse(date)/86400000);
  const a='run'+(2+k%7),b='run'+(3+k%7),num=13+k%37;
  const folder='/mnt/e/survey/',path=folder+b+'/raw/frame.csv';
  const gate='先凭记录判断，别急着接受建议。';
  const ask='请列出两个可能原因，分别说明用哪条只读记录能排除它。缺少信息时先问我，别把猜测写成结论。';
  const file={
    title:'第二批照片，为什么结果还一样？',
    scene:'目标 E:\\survey\\'+b+'\\raw\\frame.csv\n两批输出都是 '+num+'，程序没有报错。',
    claim:'结果相同，肯定是相机没采到第二批。应该重新采集。',
    rounds:[
      ['先拿哪条记录核对？','两次实际打开的完整地址','两次输出的截图','设备型号',
        '同一个结果可以来自不同输入。要验证“读过第二批”，先看程序实际打开了什么。'],
      ['两次记录都指向 '+folder+a+'/raw/frame.csv。现在能下什么结论？','两次都读了旧地址，第二批是否存在仍未知','第二批已经丢失','两批图片必然完全相同',
        '路径证明读了什么。没访问过的地址有没有数据，还得单独检查。'],
      ['采集清单确认目标存在。只改输入，应该换成哪个？',path,folder+b+'/frame.csv',folder+a+'/raw/frame.csv',
        '默认 WSL 路径下盘符对应 /mnt/e，批次变更时保留 raw 这一层。'],
      ['新日志路径正确，输出仍为 '+num+'。下一步怎么验证？','核对两批已知不同的样本标识和实际输入','只看数字是否终于变化','直接判定模型失效',
        '修正读取地址并不保证统计数不同。再找一个能区分样本的观测量。']
    ],ask
  };
  const command={
    title:'为什么同一条命令在同事那里能跑？',
    scene:'模拟环境　同事和你都有 read.py\n命令　python3 read.py raw/log.csv\n你的脚本内出现 FileNotFoundError: raw/log.csv',
    claim:'Python 没装好，先重新安装。',
    rounds:[
      ['哪条信息就能质疑这条建议？','错误来自 read.py 内部','文件名用的是英文','对方没有报错','脚本已经执行到打开数据的步骤。优先核对这次读的地址。'],
      ['同事的起点是 /work/'+b+'。你执行过 ls /work/'+b+'。先看什么？','pwd','再执行 ls /work/'+b,'问模型哪个目录比较常见','列出另一个目录的内容不会改变当前目录。pwd 才能确认起点。'],
      ['pwd 输出 /work/'+a+'。只改数据地址，如何从这里读取同事那份？','python3 read.py /work/'+b+'/raw/log.csv','python3 read.py '+b+'/raw/log.csv','python3 /work/'+b+'/raw/log.csv','完整路径从根目录出发。第二条把批次拼进旧目录，第三条把数据当程序。'],
      ['程序这次正常结束，怎样说明修复有效？','对照实际读取地址与目标样本内容','只看终端没有红字','再执行一遍同一命令','正常结束只证明这次没有暴露同一错误，不能证明输入正确。']
    ],ask
  };
  const process={
    title:'关掉窗口后，还有数据进来吗？',
    scene:'磁盘有一个 record.py。任务 '+num+' 写入 A，任务 '+(num+1)+' 写入 B。\n关闭了查看窗口，两个文件仍在。',
    claim:'窗口关了，所以所有采集任务都已经停止。',
    rounds:[
      ['先查什么？','两个任务各自的运行状态','磁盘上程序文件的个数','桌面还剩几个窗口','查看窗口和后台任务可以独立存在。'],
      ['任务都还在。两次取样 A 为 60、60 行，B 为 12、19 行。谁有新增写入证据？','任务 '+(num+1),'任务 '+num,'两个都在写','任务仍在运行可以只是等待输入。行数变化才直接反映追加记录。'],
      ['要区分 A 是在等待还是写入失败，下一步看什么？','A 最近收到输入的时间和写入记录','记录脚本的文件大小','窗口的关闭时间','区分收到输入和成功写入，可定位现象发生在哪一段。'],
      ['A 在收到下条输入后增加了一行。把原结论改得更准确。','窗口关闭后两任务仍在，A 曾暂时没有新增行','关窗口一定不会影响任何程序','A 永远正常','结论限于这次观察，不能从一次恢复推断永远正常。']
    ],ask
  };
  const example=topic===5?process:[2,3,4].includes(topic)?command:topic===6&&k%2?process:file;
  return {...example,gate};
};

// Change the example so a quick recall cannot be passed by remembering yesterday's option.
window.ReviewPrompt=(id,date,gap)=>{
  const k=(Math.floor(Date.parse(date)/86400000)+gap)%27+2;
  const b=k+1,drive='DEF'[k%3],prefix='/mnt/'+drive.toLowerCase();
  return [
    ['目标 '+drive+':\\cam\\s'+k+'\\left.jpg，哪条默认 WSL 地址准确？',prefix+'/cam/s'+k+'/left.jpg',prefix+'/cam/left.jpg',prefix+'/s'+k+'/cam/left.jpg','从盘符入口出发，保留 cam 和 s'+k+' 的顺序。漏掉批次仍可能读到同名图。'],
    ['程序在 /lab/'+k+'。用相对地址 raw/x.csv 时，它会先尝试哪份？','/lab/'+k+'/raw/x.csv','/raw/x.csv','/lab/raw/x.csv','没有起始斜线，所以要从当前目录接下去。'],
    ['当前位置 /work/'+k+'，刚执行 ls /work/'+b+'。再执行 pwd 会看到什么？','/work/'+k,'/work/'+b,'两个目录的清单','ls 只看，cd 才移动。即使看见了另一批内容，当前目录仍然没动。'],
    ['保留 python3 scan.py set'+k+'.csv 的分析方法，只换下一批数据。','python3 scan.py set'+b+'.csv','python3 set'+b+'.csv scan.py','python3 scan2.py set'+b+'.csv','只改最后的输入。脚本名称也换掉，就无法把差异归因于数据。'],
    ['报错来自 read.py 第 '+k+' 行，打开 input.csv 时失败。哪一步肯定已发生？','脚本已开始执行','输入文件已读完','终端没找到启动命令','能定位到脚本内部的打开动作，说明启动已完成。是否成功读取要看后续记录。'],
    ['任务 '+k+' 和 '+b+' 运行同一份程序，关闭一个查看窗口后，还剩几个任务在写入？','只凭窗口无法确定','恰好一个','一定没有','查看任务状态和前后两次写入记录。窗口、任务、文件各说明不同的事实。'],
    ['AI 说结果为 '+k+' 就一定用了旧数据。哪条证据能推翻这个判断？','确认读入新样本，结果也为 '+k,'旧样本又输出 '+k,'另一个 AI 也这么说','只要找到一个真实反例，就能否定“一定”。需要核对实际输入，不能只看数值。']
  ][id];
};