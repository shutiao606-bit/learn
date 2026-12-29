// legacyQ 与 legacyIndex 只用于升级旧草稿。简答不计入分数。
window.EXAMS = {
  "w1": {
    "week": "第 1 周",
    "title": "电脑、文件、终端",
    "pass": {
      "mustAllRight": true,
      "minScore": 0.8
    },
    "questions": [
      {
        "lv": "s",
        "type": "choice",
        "q": "WSL 默认自动挂载时，D 盘在哪个位置？",
        "options": [
          "/disk/d",
          "D:\\",
          "/d",
          "/mnt/d"
        ],
        "answer": 3,
        "why": "本地固定磁盘默认自动挂载。例如 E 盘根目录对应 /mnt/e，D 盘对应 /mnt/d。自定义挂载时先查实际位置。",
        "legacyQ": "WSL 里，D 盘在哪个位置？",
        "legacyIndex": [
          2,
          3,
          1,
          0
        ]
      },
      {
        "lv": "s",
        "type": "fill",
        "q": "把 E:\\研究生\\代码\\test.py 翻译成 WSL 路径：",
        "placeholder": "/mnt/...",
        "accept": [
          "/mnt/e/研究生/代码/test.py"
        ],
        "why": "盘符变小写并加 /mnt/ 前缀，反斜杠全部换成正斜杠。"
      },
      {
        "lv": "s",
        "type": "choice",
        "q": "在 Bash 中用 ls 调用外部程序。已排除别名、函数与缓存，这次靠什么查找？",
        "options": [
          "当前目录",
          "PATH 里列的目录，按顺序找",
          "端口号",
          "注册表"
        ],
        "answer": 1,
        "why": "这里的程序名没有斜杠，Bash 依次查 PATH 中的目录。写 ./ls 会指定位置，cd 则通常由 shell 内部处理。",
        "legacyQ": "shell 靠着什么找到 ls 这个程序？",
        "legacyIndex": [
          0,
          1,
          2,
          3
        ]
      },
      {
        "lv": "s",
        "type": "choice",
        "q": "敲 roscore，报 roscore: command not found。断在哪一步？",
        "options": [
          "写回屏幕",
          "程序运行中",
          "shell 找程序",
          "终端收字"
        ],
        "answer": 2,
        "why": "在这个例子里，shell 没找到指定命令。单看「文件不存在」几个字无法判断程序是否已启动，得补原命令和报错来源。",
        "legacyIndex": [
          3,
          2,
          1,
          0
        ]
      },
      {
        "lv": "s",
        "type": "choice",
        "q": "Gazebo 界面出来了，但报 world not found: office.sdf。断在哪一步？",
        "options": [
          "程序运行后去开文件",
          "shell 找程序",
          "终端收字",
          "没断"
        ],
        "answer": 0,
        "why": "Gazebo 已经跑起来了，是它按路径去开模型文件没找到。",
        "legacyIndex": [
          1,
          0,
          2,
          3
        ]
      },
      {
        "lv": "s",
        "type": "choice",
        "q": "程序、进程的区别，哪个对？",
        "options": [
          "说的是同一个东西",
          "程序是运行中的副本",
          "程序是躺着的文件，进程是它跑起来后的副本",
          "进程是硬盘上的文件"
        ],
        "answer": 2,
        "why": "菜谱 vs 正在炒的那锅。进程有 PID、吃内存、会结束。",
        "legacyIndex": [
          3,
          1,
          2,
          0
        ]
      },
      {
        "lv": "s",
        "type": "choice",
        "q": "仿真中 Gazebo 窗口未响应，PX4 仍有输出。怎样先缩小问题？",
        "options": [
          "查 Gazebo 日志和进程状态，核对 PX4 输出时间",
          "两个都杀",
          "重启电脑",
          "等它恢复"
        ],
        "answer": 0,
        "why": "窗口、进程和数据流要分别检查。确认任务归属和相互依赖后，再决定是否正常退出自己的仿真。",
        "legacyQ": "仿真里 PX4 和 Gazebo 各是一个进程。Gazebo 卡死，PX4 正常。怎么做？",
        "legacyIndex": [
          1,
          0,
          2,
          3
        ],
        "originalChoices": [
          "两个都杀",
          "只结束 Gazebo 的进程",
          "重启电脑",
          "等它恢复"
        ]
      },
      {
        "lv": "s",
        "type": "choice",
        "q": "本机 TCP 服务提示 Address already in use，优先查什么？",
        "options": [
          "网络通不通",
          "内存够不够",
          "哪个文件坏了",
          "本机地址、端口、监听状态和关联进程"
        ],
        "answer": 3,
        "why": "先查绑定冲突。可能是另一个正常服务、重复启动，也可能与连接状态有关。不要仅凭端口号结束进程。",
        "legacyQ": "报 Address already in use 时，你要找的是什么？",
        "legacyIndex": [
          2,
          3,
          1,
          0
        ],
        "originalChoices": [
          "哪个文件坏了",
          "哪个进程占着这个端口",
          "内存够不够",
          "网络通不通"
        ]
      },
      {
        "lv": "s",
        "type": "choice",
        "q": "外部命令的退出码通常怎样判断？",
        "options": [
          "0 一定表示失败",
          "0 通常报告成功，非 0 按工具约定解释",
          "0 保证输出内容正确",
          "非 0 一定是系统出错"
        ],
        "answer": 1,
        "why": "先看程序报告的状态，再核对实际输出。读错批次也可能返回 0。GNU grep 没匹配到行通常返回 1，程序错误通常返回 2。",
        "legacyQ": "退出码 0 和非 0 分别代表？",
        "legacyIndex": [
          0,
          1,
          2,
          3
        ],
        "originalChoices": [
          "0 失败、非 0 成功",
          "0 成功、非 0 失败",
          "都代表成功",
          "没有意义"
        ]
      },
      {
        "lv": "s",
        "type": "fill",
        "q": "在 Windows PowerShell 中，从 C:\\Users\\Student\\学习\\site 用一条以 cd 开头、只用 .. 和分隔符表示路径的命令退回 C:\\Users\\Student，该怎么写？",
        "placeholder": "cd ...",
        "accept": [
          "cd ../..",
          "cd ..\\..",
          "cd ../../",
          "cd ..\\..\\"
        ],
        "why": "site → 学习 → Student 是两层，cd .. 一次退一层。",
        "legacyQ": "当前在 C:\\Users\\Student\\学习\\site，退回 C:\\Users\\Student 要在 Windows 里敲什么？"
      },
      {
        "lv": "a",
        "type": "choice",
        "q": "绝对路径和相对路径，哪个说法对？",
        "options": [
          "绝对路径从根目录算起，在哪敲都一样",
          "两者没有区别",
          "相对路径从根目录算起",
          "绝对路径从当前目录算起"
        ],
        "answer": 0,
        "why": "绝对 = 从顶往下写全；相对 = 从你站的位置算。",
        "legacyIndex": [
          3,
          2,
          0,
          1
        ]
      },
      {
        "lv": "a",
        "type": "choice",
        "q": "在 Bash 中，A && B 里的 A 返回 1，会怎样？",
        "options": [
          "B 照样跑",
          "只警告一下",
          "B 不跑",
          "A 自动重试"
        ],
        "answer": 2,
        "why": "在 Bash 中，前一条命令的退出状态为 0，才执行 && 后的命令。Windows PowerShell 5.1 不支持这种串联写法。",
        "legacyQ": "命令A && 命令B，A 返回 1，会怎样？",
        "legacyIndex": [
          0,
          2,
          1,
          3
        ]
      },
      {
        "lv": "short",
        "type": "short",
        "q": "用「取号机 / 服务生 / 厨师」说一遍：一条命令从敲回车到出结果，中间发生了什么？",
        "placeholder": "取号机…服务生…厨师…",
        "why": "简答不计分。可以分别说清终端、命令解释器和程序在这次操作里的职责。"
      },
      {
        "lv": "short",
        "type": "short",
        "q": "这周你实际在电脑上做过的一件事是什么？（做路径验证、看 PID、翻译 WSL 路径都算）",
        "placeholder": "我在电脑上…",
        "why": "这题只记录自述。没写时保留为待确认，上机验收另看实际操作与结果。"
      }
    ]
  }
};
