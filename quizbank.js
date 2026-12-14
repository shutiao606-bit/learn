// 选择 / 填空题库
// 规则：lv 按「不会它会怎样」分级；fill 题的 answer 是"可接受的写法"数组，
// Windows 命令可以统一大小写与路径分隔符，所以 cd ..\.. 和 cd ../.. 都算对。
window.QUIZ = [
  {
    id: 'q1', lv: 's', type: 'choice',
    q: 'WSL 里，Windows 的 E 盘在哪个位置？',
    options: ['/e', '/mnt/e', 'E:\\', '/media/e'],
    answer: 1,
    why: 'Linux 只有一棵树，别的盘都「挂」在 /mnt 下面。E 盘 → /mnt/e，C 盘 → /mnt/c。'
  },
  {
    id: 'q2', lv: 's', type: 'choice',
    q: '你敲的 ls 这个「程序名」，shell 是靠什么找到它的？',
    options: ['当前目录', 'PATH 清单', '端口号', 'PID'],
    answer: 1,
    why: '程序名去 PATH 清单里按顺序翻；参数才按当前目录算。这是两套不同的规矩。'
  },
  {
    id: 'q3', lv: 's', type: 'choice',
    q: '敲 python3 实验.py，报 python3: command not found。断在哪一步？',
    options: ['终端收字', 'shell 找程序', '程序运行中', '结果写回屏幕'],
    answer: 1,
    why: '报错里说的是「命令」，所以是 shell 没找到程序。厨师压根没上岗。'
  },
  {
    id: 'q4', lv: 's', type: 'choice',
    q: 'Gazebo 界面弹出来了，但报 file not found: world.sdf。断在哪一步？',
    options: ['shell 找程序', '程序运行后去开文件', '终端收字', '没有断'],
    answer: 1,
    why: '报错里说的是「文件」，说明程序已经跑起来了，是它去找文件没找到。'
  },
  {
    id: 'q5', lv: 's', type: 'choice',
    q: '程序 和 进程 的关系，哪个说法对？',
    options: [
      '进程是硬盘上的那个文件',
      '程序是运行中的副本',
      '程序是躺着不动的文件，进程是它跑起来之后的副本',
      '两个词说的是同一个东西'
    ],
    answer: 2,
    why: '菜谱 vs 正在炒的那锅菜。进程有 PID、吃内存、会结束；程序不会。'
  },
  {
    id: 'q6', lv: 's', type: 'choice',
    q: '仿真时 Gazebo 卡死了，但 PX4 还在正常跑。正确做法是？',
    options: ['两个一起关掉', '只结束 Gazebo 那个进程', '重启电脑', '等它自己恢复'],
    answer: 1,
    why: '进程互相独立。只杀卡死的那个，PX4 留着，省得重开一遍。'
  },
  {
    id: 'q7', lv: 's', type: 'choice',
    q: '端口是干什么用的？',
    options: [
      '给每个进程编个号',
      '在同一台电脑上区分「哪个程序在收数据」',
      '记录程序占了多少内存',
      '标记文件的类型'
    ],
    answer: 1,
    why: '地址告诉你哪个小区（哪台电脑），端口告诉你哪个单元（哪个程序）。'
  },
  {
    id: 'q8', lv: 's', type: 'choice',
    q: '一条命令跑完，退出码是 0，说明什么？',
    options: ['失败了', '成功了', '不知道', '超时了'],
    answer: 1,
    why: '0 = 成功，非 0 = 失败。屏幕上没报错不算证据，退出码才算。'
  },
  {
    id: 'q9', lv: 's', type: 'fill',
    q: '把 C:\\Users\\Student\\学习\\进度.md 翻译成 WSL 里的路径：',
    placeholder: '/mnt/...',
    answers: ['/mnt/c/Users/Student/学习/进度.md'],
    why: '盘符 → /mnt/小写盘符，反斜杠全部换成正斜杠。'
  },
  {
    id: 'q10', lv: 's', type: 'fill',
    q: '当前在 C:\\Users\\Student\\学习\\site，要退回 C:\\Users\\Student，敲什么？（一条命令）',
    placeholder: 'cd ...',
    answers: ['cd ../..', 'cd ..\\..'],
    why: 'site → 学习 → Student 是两层。cd .. 一次退一层，所以用 cd ..\\..。'
  },
  {
    id: 'q11', lv: 's', type: 'choice',
    q: '相对路径是「相对」什么算的？',
    options: ['根目录', '当前目录', 'C 盘', 'PATH 清单'],
    answer: 1,
    why: '相对路径从你站的位置开始算，换个目录指的就变了。'
  },
  {
    id: 'q12', lv: 'a', type: 'choice',
    q: 'PATH 里有两个同名程序，会跑哪个？',
    options: ['最后那个', '按顺序先找到的那个', '随机一个', '两个都跑'],
    answer: 1,
    why: 'shell 按 PATH 的顺序翻，翻到就停，不会继续找后面的。'
  },
  {
    id: 'q13', lv: 'a', type: 'choice',
    q: 'Chrome 一个标签崩了，别的标签还能用，为什么？',
    options: ['它们端口不同', '不同标签可能由不同进程负责，能隔离部分崩溃', '内存自动隔离', '有缓存'],
    answer: 1,
    why: '这叫进程隔离。端口是收发数据的门牌号，跟崩溃传不传染没关系。'
  },
  {
    id: 'q14', lv: 'a', type: 'fill',
    q: '在 Windows 的 cmd 里查找 python 程序的位置，用哪条 where 命令？',
    placeholder: 'where ...',
    answers: ['where python', 'where.exe python'],
    why: 'where 程序名。Linux 上对应的是 which。'
  },
  {
    id: 'q15', lv: 'a', type: 'choice',
    q: '命令A && 命令B，如果 A 失败了会怎样？',
    options: ['B 照样跑', 'B 不跑', '只报个警告', 'A 重跑一次'],
    answer: 1,
    why: '&& 的意思是「A 交出 0 才轮到 B」。所以它能用来串有依赖关系的步骤。'
  },
  {
    id: 'q16', lv: 'b', type: 'choice',
    q: '一份脚本被独立启动三次，每次只创建一个进程，且都还在运行。共有几个脚本进程？',
    options: ['一个进程', '三个进程', '三个程序文件', '什么都没有'],
    answer: 1,
    why: '程序只有一份，进程可以有多个。训练脚本起多进程时就是这样。'
  },
  {
    id: 'q17', lv: 'b', type: 'fill',
    q: '在 Linux 里确认「我现在在哪个目录」，敲什么命令？',
    placeholder: 'p...',
    answers: ['pwd'],
    why: 'pwd = print working directory。Windows 上敲 cd（不带参数）也能看到。'
  },
  {
    id: 'q18', lv: 'b', type: 'choice',
    q: '反斜杠 \\ 在 Linux 里是什么？',
    options: ['目录分隔符', '转义符', '盘符', '通配符'],
    answer: 1,
    why: 'Linux 用正斜杠 / 分隔目录；\\ 在 Linux 里是用来转义的，所以 cd C:\\Users 一定失败。'
  }
];
