// 热身与自测共用稳定题号。选项按题目分别排布，改题时保留 id。
window.QUIZ = [
  {
    "id": "q1",
    "lv": "s",
    "type": "choice",
    "q": "WSL 默认自动挂载时，Windows 的 E 盘在哪个位置？",
    "options": [
      "/media/e",
      "E:\\",
      "/mnt/e",
      "/e"
    ],
    "answer": 2,
    "why": "本地固定磁盘默认自动挂载。例如 E 盘根目录对应 /mnt/e，D 盘对应 /mnt/d。自定义挂载时先查实际位置。"
  },
  {
    "id": "q2",
    "lv": "s",
    "type": "choice",
    "q": "在 Bash 中用 ls 调用外部程序。已排除别名、函数与缓存，这次靠什么查找？",
    "options": [
      "PATH 清单",
      "当前目录",
      "端口号",
      "PID"
    ],
    "answer": 0,
    "why": "这里的程序名没有斜杠，Bash 依次查 PATH 中的目录。写 ./ls 会指定位置，cd 则通常由 shell 内部处理。"
  },
  {
    "id": "q3",
    "lv": "s",
    "type": "choice",
    "q": "敲 python3 实验.py，报 python3: command not found。断在哪一步？",
    "options": [
      "结果写回屏幕",
      "shell 找程序",
      "程序运行中",
      "终端收字"
    ],
    "answer": 1,
    "why": "报错里说的是「命令」，所以是 shell 没找到程序。厨师压根没上岗。"
  },
  {
    "id": "q4",
    "lv": "s",
    "type": "choice",
    "q": "Gazebo 界面弹出来了，但报 file not found: world.sdf。断在哪一步？",
    "options": [
      "shell 找程序",
      "终端收字",
      "没有断",
      "程序运行后去开文件"
    ],
    "answer": 3,
    "why": "界面已经出现，说明程序已启动。再核对它寻找的文件和目录。只剩 file not found 时，还要查报错来源。"
  },
  {
    "id": "q5",
    "lv": "s",
    "type": "choice",
    "q": "程序 和 进程 的关系，哪个说法对？",
    "options": [
      "两个词说的是同一个东西",
      "程序是躺着不动的文件，进程是它跑起来之后的副本",
      "程序是运行中的副本",
      "进程是硬盘上的那个文件"
    ],
    "answer": 1,
    "why": "菜谱 vs 正在炒的那锅菜。进程有 PID、吃内存、会结束；程序不会。"
  },
  {
    "id": "q6",
    "lv": "s",
    "type": "choice",
    "q": "仿真窗口暂时未响应，其他任务仍在运行。你先做什么？",
    "options": [
      "两个一起关掉",
      "重启电脑",
      "核对任务、进程和日志，确认影响范围",
      "等它自己恢复"
    ],
    "answer": 2,
    "why": "窗口没有响应时，后台仍可能在计算。先看日志是否更新、哪些进程属于这次仿真。需要停止时，优先正常退出自己的任务。"
  },
  {
    "id": "q7",
    "lv": "s",
    "type": "choice",
    "q": "同一台电脑上的 TCP 服务为什么需要端口号？",
    "options": [
      "标记文件的类型",
      "记录程序占了多少内存",
      "给每个进程编个号",
      "结合本机地址区分接收数据的服务端点"
    ],
    "answer": 3,
    "why": "端口可理解为服务的房间号。还要看地址和协议。一个进程可以有多个端口，端口号也不等同于进程编号。"
  },
  {
    "id": "q8",
    "lv": "s",
    "type": "choice",
    "q": "一个外部程序退出码是 0，按常规能确定什么？",
    "options": [
      "程序报告成功，仍应核对结果",
      "证明结果一定符合目标",
      "程序一直在运行",
      "肯定已生成正确文件"
    ],
    "answer": 0,
    "why": "先看程序报告的状态，再核对实际输出。读错批次也可能返回 0。GNU grep 没匹配到行通常返回 1，程序错误通常返回 2。"
  },
  {
    "id": "q9",
    "lv": "s",
    "type": "fill",
    "q": "把 C:\\Users\\Student\\学习\\进度.md 翻译成 WSL 里的路径：",
    "placeholder": "/mnt/...",
    "answers": [
      "/mnt/c/Users/Student/学习/进度.md"
    ],
    "why": "盘符 → /mnt/小写盘符，反斜杠全部换成正斜杠。"
  },
  {
    "id": "q10",
    "lv": "s",
    "type": "fill",
    "q": "在 Windows PowerShell 中，从 C:\\Users\\Student\\学习\\site 用一条以 cd 开头、只用 .. 和分隔符表示路径的命令退回 C:\\Users\\Student，该怎么写？",
    "placeholder": "cd ...",
    "answers": [
      "cd ../..",
      "cd ..\\..",
      "cd ../../",
      "cd ..\\..\\"
    ],
    "why": "site → 学习 → Student 是两层。cd .. 一次退一层，所以用 cd ..\\..。"
  },
  {
    "id": "q11",
    "lv": "s",
    "type": "choice",
    "q": "在通常的终端文件操作中，相对路径从哪里开始算？",
    "options": [
      "PATH 清单",
      "C 盘",
      "根目录",
      "当前目录"
    ],
    "answer": 3,
    "why": "相对路径从你站的位置开始算，换个目录指的就变了。"
  },
  {
    "id": "q12",
    "lv": "a",
    "type": "choice",
    "q": "Bash 按 PATH 顺序查外部命令时，两个目录里都有同名可执行文件。忽略缓存，选哪个？",
    "options": [
      "按顺序先找到的那个",
      "最后那个",
      "随机一个",
      "两个都跑"
    ],
    "answer": 0,
    "why": "shell 按 PATH 的顺序翻，翻到就停，不会继续找后面的。"
  },
  {
    "id": "q13",
    "lv": "a",
    "type": "choice",
    "q": "Chrome 一个标签崩了，别的标签还能用，为什么？",
    "options": [
      "有缓存",
      "内存自动隔离",
      "不同标签可能由不同进程负责，能隔离部分崩溃",
      "它们端口不同"
    ],
    "answer": 2,
    "why": "这叫进程隔离。端口是收发数据的门牌号，跟崩溃传不传染没关系。"
  },
  {
    "id": "q14",
    "lv": "a",
    "type": "fill",
    "q": "在 Windows 的 cmd 里查找 python 程序的位置，用哪条 where 命令？",
    "placeholder": "where ...",
    "answers": [
      "where python",
      "where.exe python"
    ],
    "why": "cmd 中 where.exe python 列出匹配的候选位置。PowerShell 可用 Get-Command python 查解析结果，在 Bash 里可用 command -v python3。"
  },
  {
    "id": "q15",
    "lv": "a",
    "type": "choice",
    "q": "在 Bash 中，A && B 里的 A 返回 1，会怎样？",
    "options": [
      "B 照样跑",
      "B 不跑",
      "只报个警告",
      "A 重跑一次"
    ],
    "answer": 1,
    "why": "在 Bash 中，前一条命令的退出状态为 0，才执行 && 后的命令。Windows PowerShell 5.1 不支持这种串联写法。"
  },
  {
    "id": "q16",
    "lv": "b",
    "type": "choice",
    "q": "一份脚本被独立启动三次，每次只创建一个进程，且都还在运行。共有几个脚本进程？",
    "options": [
      "三个进程",
      "什么都没有",
      "三个程序文件",
      "一个进程"
    ],
    "answer": 0,
    "why": "程序只有一份，进程可以有多个。训练脚本起多进程时就是这样。"
  },
  {
    "id": "q17",
    "lv": "b",
    "type": "fill",
    "q": "在 Linux 里确认「我现在在哪个目录」，敲什么命令？",
    "placeholder": "p...",
    "answers": [
      "pwd"
    ],
    "why": "pwd 显示当前工作目录。在 Windows 的 cmd 中用不带参数的 cd，PowerShell 中可用 pwd 或 Get-Location。"
  },
  {
    "id": "q18",
    "lv": "b",
    "type": "choice",
    "q": "在 Bash 命令行中，没加引号时，路径 C:\\Users 中的反斜杠有什么作用？",
    "options": [
      "目录分隔符",
      "转义符",
      "盘符",
      "通配符"
    ],
    "answer": 1,
    "why": "它会转义下一个字符。这里 Bash 收到的是 C:Users，已经偏离了原意。默认挂载时应写 /mnt/c/Users。"
  }
];
