// 周考题库
// 规则：pass.mustAllRight = 「必会」题必须全对；pass.minScore = 总分下限。
// 两个条件同时满足才算通过。简答题（type:'short'）不计分，只提交给我批。
window.EXAMS = {
  w1: {
    week: '第 1 周',
    title: '电脑、文件、终端',
    pass: { mustAllRight: true, minScore: 0.8 },
    questions: [
      {
        lv: 's', type: 'choice',
        q: 'WSL 里，D 盘在哪个位置？',
        options: ['/d', '/mnt/d', 'D:\\', '/disk/d'],
        answer: 1,
        why: '/mnt 是挂载点，Windows 的盘都挂在它下面。D 盘 → /mnt/d。'
      },
      {
        lv: 's', type: 'fill',
        q: '把 E:\\研究生\\代码\\test.py 翻译成 WSL 路径：',
        placeholder: '/mnt/...',
        accept: ['/mnt/e/研究生/代码/test.py'],
        why: '盘符变小写并加 /mnt/ 前缀，反斜杠全部换成正斜杠。'
      },
      {
        lv: 's', type: 'choice',
        q: 'shell 靠着什么找到 ls 这个程序？',
        options: ['当前目录', 'PATH 里列的目录，按顺序找', '端口号', '注册表'],
        answer: 1,
        why: '程序名查 PATH；参数才按当前目录算。'
      },
      {
        lv: 's', type: 'choice',
        q: '敲 roscore，报 roscore: command not found。断在哪一步？',
        options: ['终端收字', 'shell 找程序', '程序运行中', '写回屏幕'],
        answer: 1,
        why: '报「命令」= shell 没找到程序。报「文件」才是程序跑起来了。'
      },
      {
        lv: 's', type: 'choice',
        q: 'Gazebo 界面出来了，但报 world not found: office.sdf。断在哪一步？',
        options: ['shell 找程序', '程序运行后去开文件', '终端收字', '没断'],
        answer: 1,
        why: 'Gazebo 已经跑起来了，是它按路径去开模型文件没找到。'
      },
      {
        lv: 's', type: 'choice',
        q: '程序、进程的区别，哪个对？',
        options: [
          '进程是硬盘上的文件',
          '程序是运行中的副本',
          '程序是躺着的文件，进程是它跑起来后的副本',
          '说的是同一个东西'
        ],
        answer: 2,
        why: '菜谱 vs 正在炒的那锅。进程有 PID、吃内存、会结束。'
      },
      {
        lv: 's', type: 'choice',
        q: '仿真里 PX4 和 Gazebo 各是一个进程。Gazebo 卡死，PX4 正常。怎么做？',
        options: ['两个都杀', '只结束 Gazebo 的进程', '重启电脑', '等它恢复'],
        answer: 1,
        why: '进程互相独立，只杀卡死的那个，PX4 留着。'
      },
      {
        lv: 's', type: 'choice',
        q: '报 Address already in use 时，你要找的是什么？',
        options: ['哪个文件坏了', '哪个进程占着这个端口', '内存够不够', '网络通不通'],
        answer: 1,
        why: '端口被占 = 有个进程正拿着它。查出 PID，结束那个进程。'
      },
      {
        lv: 's', type: 'choice',
        q: '退出码 0 和非 0 分别代表？',
        options: ['0 失败、非 0 成功', '0 成功、非 0 失败', '都代表成功', '没有意义'],
        answer: 1,
        why: '屏幕没报错不算证据，退出码才作数。'
      },
      {
        lv: 's', type: 'fill',
        q: '当前在 C:\\Users\\Student\\学习\\site，退回 C:\\Users\\Student 要在 Windows 里敲什么？',
        placeholder: 'cd ...',
        accept: ['cd ../..', 'cd ..\\..'],
        why: 'site → 学习 → Student 是两层，cd .. 一次退一层。'
      },
      {
        lv: 'a', type: 'choice',
        q: '绝对路径和相对路径，哪个说法对？',
        options: [
          '绝对路径从当前目录算起',
          '相对路径从根目录算起',
          '绝对路径从根目录算起，在哪敲都一样',
          '两者没有区别'
        ],
        answer: 2,
        why: '绝对 = 从顶往下写全；相对 = 从你站的位置算。'
      },
      {
        lv: 'a', type: 'choice',
        q: '命令A && 命令B，A 返回 1，会怎样？',
        options: ['B 照样跑', 'B 不跑', '只警告一下', 'A 自动重试'],
        answer: 1,
        why: '&& 只在前一条交 0 时才执行后一条。'
      },
      {
        lv: 'short',
        q: '用「取号机 / 服务生 / 厨师」说一遍：一条命令从敲回车到出结果，中间发生了什么？',
        placeholder: '取号机…服务生…厨师…',
        why: '口述题不计分，但我看这句就知道 ②A 有没有立住。'
      },
      {
        lv: 'short',
        q: '这周你实际在电脑上做过的一件事是什么？（做路径验证、看 PID、翻译 WSL 路径都算）',
        placeholder: '我在电脑上…',
        why: '这道题是 ⑤ 卡的硬门槛，空着说明还没上机。'
      }
    ]
  }
};
