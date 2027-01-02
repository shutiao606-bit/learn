// Optional reading, independent of courses, scores, and daily timers.
const Explore=(()=>{
  const groups=['金融与理财','心理与沟通','经济与社会','数据辨别','法律常识','医学与健康','人际关系','商业与职场','历史与哲学','生活技能','逻辑与思维','科技与世界'];
  const paths=[
    'M4 20h16M6 16v-5m6 5V7m6 9v-4M4 7l7-4 6 4 4-3',
    'M20 11a8 8 0 0 1-8 8H5l1-3a8 8 0 1 1 14-5ZM8 10h8m-8 4h5',
    'M3 9h18L12 3 3 9Zm3 3v6m6-6v6m6-6v6M3 21h18',
    'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 12l3-4 3 2',
    'M4 6h16M12 3v17M6 20h12M4 7l-3 7h6zM20 7l-3 7h6z',
    'M9 3h6v6h6v6h-6v6H9v-6H3V9h6z',
    'M12 20C-8 6 8 0 12 8 16 0 32 6 12 20Z',
    'M3 7h18v13H3zM8 7V4h8v3M3 12h18',
    'M4 4h16L5 20h14M5 4l14 16',
    'M3 11l9-8 9 8v10H3z',
    'M3 12h7l4-7h7M10 12l4 7h7',
    'M5 5h14v14H5zM9 9h6v6H9zM12 2v3m0 14v3'
  ];
  const budgetSource=['美国联邦贸易委员会 · 做预算','https://consumer.gov/your-money/making-budget'];
  const emergencySource=['美国消费者金融保护局 · 应急储备与收支时间','https://www.consumerfinance.gov/an-essential-guide-to-building-an-emergency-fund/'];
  const everyday=[
    {
      id:'budget',term:'月度预算',title:'卡里有 900 元，能花 600 元买耳机吗？',
      scene:'这个月到账 3,000 元，已经花掉 2,100 元。下次到账前，还要留 400 元吃饭和坐车。先猜一下，耳机最多能花多少钱？',
      idea:'预算把未来要付的钱也算进去。先用 900 元减去还要花的 400 元，剩下 500 元。耳机标价 600 元，付款时余额够，付完却会少 100 元生活费。',
      why:'把价格拖到 500 元。收支刚好平衡时，连一次额外打车的钱都没留。',
      edge:'演示假设本月没有其他收入和支出。预算会变，月底可以用实际账单修正下一月的估算。',
      ask:'如果下周还要交 120 元网费，耳机的预算上限变成多少？',
      answer:'380 元。把尚未支付的网费也列进去，900 − 400 − 120 = 380。',source:budgetSource
    },
    {
      id:'timing',term:'现金流',title:'整个月有结余，为什么 5 号交不起房租？',
      scene:'月初有 600 元。5 号交 1,000 元房租，这个月另有一笔 1,500 元收入。只改到账日期，看看哪一天会缺钱。',
      choices:[['10 号到账','5 号还差 400 元','月初 600 元 → 5 号应付 1,000 元 → 10 号才收到 1,500 元。如果能延至到账后付清，月底余 1,100 元。'],['3 号到账','5 号付款后余 1,100 元','月初 600 元 → 3 号收到 1,500 元 → 5 号付掉 1,000 元。全程都够用。']],
      idea:'现金流就是钱在什么时候进来、什么时候出去。两种情况下这个月的收入都比支出多 500 元，但房租到期那天，能动用的钱不同。',
      edge:'这里只排两笔收支。账单能否延期要先确认，不能把未来到账的钱当成今天的余额。',
      ask:'如果收入仍在 10 号到，月初至少留多少才能按时交租？',answer:'只看这笔房租，月初要留足 1,000 元。若 5 号前还有其他开销，也要加进去。',source:emergencySource
    },
    {
      id:'reserve',term:'应急金',title:'电脑突然坏了，哪笔钱能马上用？',
      scene:'小林有 4,800 元，其中 1,800 元要交下学期住宿费。余下的 3,000 元可以随时取用。假设暂时没有收入，每月必要开销 1,500 元。',
      idea:'应急金是为意外开销或收入中断留的钱。已经有明确用途的住宿费不能再算一次。维修后能支撑多久，取决于余下可用金额和每月必要开销。',
      why:'先把维修费拉到 0 元，再改到 1,500 元。试着说出为什么少了整整一个月。',
      edge:'月数只用来描述这个例子。实际需要留多少，还要看收入是否稳定、可能遇到的支出，以及钱能否及时取出。',
      ask:'另一笔钱要 30 天后才能取，今天就能拿来修电脑吗？',answer:'不能直接算进去。先确认实际可用日期，再看能否赶上付款日。',source:emergencySource
    },
    {
      id:'goal',term:'目标储蓄',title:'想在暑假前攒到 2,400 元，来得及吗？',
      scene:'一趟旅行预算 2,400 元，已单独存了 600 元。每月扣除必要开销后，最多能留 400 元。试试还剩几次存钱机会才够。',
      idea:'先算缺口，再用缺口除以剩下的存钱次数。差 1,800 元，若只剩 4 次就要每次存 450 元，超过了每月能留的金额。',
      why:'比较 4 次和 5 次。期限不变可以调低旅行预算，预算不变可以多留一点时间。',
      edge:'按每次等额、不计利息计算。若要提前订票，应按实际付款日倒推。',
      ask:'如果还剩 3 次，每次留 400 元，到时最多有多少？',answer:'600 + 3 × 400 = 1,800 元。和目标还差 600 元。',source:budgetSource
    },
  ];
  const insured={
      id:'insured',term:'存款保险',title:'同一家银行办两张卡，保障额度会翻倍吗？',
      scene:'同一个人在两张卡对应的账户里分别有 30 万和 25 万元。两笔都是被保险存款，数字已经包含利息。切换开户机构看差别。',
      choices:[['同一家机构','合计 55 万元','按同一家投保机构合并计算，50 万元在最高偿付限额内。超出的 5 万元依法从清算财产中受偿。'],['不同投保机构','分别为 30 万和 25 万元','假设在两家独立投保机构都没有其他存款，两笔本息分别在限额内。']],
      idea:'中国大陆存款保险按同一存款人、同一家投保机构合并计算被保险存款的本金和利息，最高偿付限额为人民币 50 万元。换一张卡或换个网点，不一定改变投保机构。',
      edge:'仅讨论《存款保险条例》适用的被保险存款。先看合同里的产品类型和机构名称，不能把基金等投资产品算进来。规则以现行条例为准。',
      ask:'同一家机构本金正好 50 万元，另有利息 2,000 元，超限了吗？',answer:'本息合计 502,000 元，超出 2,000 元。超限部分的清算受偿金额不能预先断定。',
      source:['司法部 · 存款保险条例第四、五条','https://xzfg.moj.gov.cn/front/law/detail?LawID=419']
    };
  const investing=[
    {
      id:'fund',term:'基金与持仓',title:'买了一份基金，钱究竟投向了哪里？',
      scene:'假设一只基金把资金的 80% 投向股票，20% 投向债券。你持有价值 1,000 元的份额。如果股票部分下跌 10%，整份基金会跌多少？',
      choices:[['先拆开看','800 元股票 + 200 元债券','持仓就是基金实际持有的资产。你持有基金份额，可以按比例估算各部分对你这笔钱的影响。'],['股票跌 10%','合计 920 元，跌了 8%','股票部分从 800 元降到 720 元，假设债券部分仍为 200 元。少掉的 80 元占原来 1,000 元的 8%。']],
      idea:'基金把许多人的资金汇集起来投资。持有一份基金，背后可能有多种资产。要看它受什么影响，可以先查基金定期报告里的投资组合。',
      edge:'用假设组合解释机制，忽略交易、费用和仓位变化。债券也可能下跌。延伸材料以美国共同基金为例。',
      ask:'如果股票只占 20%，其余不变，同样跌 10% 呢？',answer:'股票部分从 200 元降到 180 元，总额变成 980 元，跌了 2%。',
      source:['美国投资者教育网站 · 共同基金','https://www.investor.gov/introduction-investing/investing-basics/investment-products/mutual-funds-and-exchange-traded-funds-etfs/mutual-funds']
    },
    {
      id:'spread',term:'分散风险',title:'买了两只基金，就把风险分散了吗？',
      scene:'甲、乙两只虚拟基金各买 500 元。现在 A 公司的股票跌了 20%，其他资产不变。试着改变两只基金里 A 公司的占比。',
      choices:[['两只都占 80%','共损失 160 元','两只基金加起来，受 A 公司影响的金额为 400 + 400 = 800 元。'],['一只占 80%，另一只为 0','共损失 80 元','受 A 公司影响的只有 400 元。另一只持有其他资产，这次假设它们价格不变。']],
      idea:'分散风险的关键是别让同一件事同时影响太多钱。基金名称不同也可能重仓同一家公司。可以把每只基金里相同的持仓按金额加起来看。',
      edge:'只模拟单家公司下跌。即使持仓不同，市场整体下跌时多种资产也可能一起亏损。',
      ask:'如果所有资产都跌了 10%，上面两种组合各剩多少？',answer:'都剩 900 元。分开持有不能消除共同面对的风险。',
      source:['美国投资者教育网站 · 分散风险','https://www.investor.gov/introduction-investing/investing-basics/glossary/diversification']
    },
    {
      id:'recovery',term:'涨跌幅',title:'先跌 20% 再涨 20%，为什么还差 40 元？',
      scene:'从 1,000 元开始，先跌一次，再按相同百分比涨一次。拖动跌幅，看看第二次计算用的是多少钱。',
      idea:'百分比要乘上当时的金额。跌 20% 少了 200 元，接着涨 20% 只多了 800 × 20% = 160 元。要回到原点，得用差的 200 元除以剩下的 800 元。',
      edge:'这里只做两步算术，忽略费用和资金进出。需要的涨幅不能告诉你何时会涨回来。',
      ask:'从 1,000 元跌到 500 元，涨 50% 够吗？',answer:'只会涨到 750 元。要从 500 元回到 1,000 元，需要涨 100%。',
      source:['美国投资者教育网站 · 股票价格与风险','https://www.investor.gov/introduction-investing/investing-basics/investment-products/stocks']
    },
    {
      id:'fees',term:'长期费用',title:'每年费率只差一点，十年后差多少？',
      scene:'两笔 10,000 元每年都先假设增长 4%，再按年末金额分别扣 0.2% 和 1.2% 的费用。比较两笔钱最后各剩多少。',
      idea:'第一年扣费前都是 10,400 元。费率相差 1 个百分点，当年相差 104 元。下一年，这 104 元也会影响继续增长的金额。',
      why:'拖回第 1 年核算，再拉到第 10 年。最终差额既受历年扣费影响，也受每年开头余额不同的影响。',
      edge:'固定增长率和年底扣费是演算假设。真实产品可能按日计提，另有申购、赎回等费用。比较时先确认公布的收益是否已经扣过费用。',
      ask:'如果一项收益数据已扣管理费，还要从它再减一次管理费吗？',answer:'同一项费用不重复扣。要另外核对还有哪些费用没有计入。',
      source:['美国投资者教育网站 · 投资费用','https://www.investor.gov/introduction-investing/getting-started/understanding-fees']
    },
    {
      id:'fraud',term:'识别非法荐股',title:'群里天天晒盈利，能证明老师靠谱吗？',
      scene:'陌生人拉你进群，自称来自知名券商，发来盈利截图和“保证赚钱”的承诺，要求今天转账才能进高级群。哪些信息能独立核实？',
      choices:[['看群内截图','只看到了对方挑出的材料','截图可能只展示盈利的几笔，也无法证明发消息的人真属于那家机构。'],['自己找官方渠道','先暂停转账，再核实身份和资质','自行进入监管机构官网查询机构资质，通过独立找到的官方客服电话核实人员和业务，不使用群里提供的核验链接。']],
      idea:'有人会冒用真实机构的名字招揽客户。机构存在、联系人确实在该机构任职、这项业务得到授权，是三个需要分别核实的问题。',
      edge:'对保证收益、催促转账保持警惕。遇到疑似诈骗，及时保存聊天记录、转账凭证等证据并向公安机关报案。',
      ask:'在官网查到了同名券商，能证明群里的收款方可靠吗？',answer:'不能。机构名称可以被冒用，仍要通过独立渠道核对联系人、业务与收款信息。',
      source:['深圳证监局 · 警惕非法证券咨询活动','https://www.csrc.gov.cn/shenzhen/c105614/c7602091/content.shtml']
    }
  ];
  const basics=[
    {"id":"loan","term":"分期与总价","title":"每个月少还一点，真的更便宜吗？","scene":"同一笔 12,000 元的借款，按剩余本金每月计息 0.5%，每月末还相同金额。没有手续费，也不提前还款。","idea":"每月先用未还本金计算当月利息，月供中剩下的部分才减少本金。分得越久，每月要还的本金通常越少，但余额也会更久地留在那里计息。","why":"切换期限，同时看月供和总利息。第一期利息都是 60 元，哪一档在第一期还掉的本金更多？","edge":"这里固定了本金和利率。真实方案可能有首付、服务费、不同计息方式或尾款，不能只比较其中一个数字。","ask":"假设利率为零，也没有任何额外费用，延长期限还会增加总额吗？","answer":"不会。只是把同样的本金分到更多个月，说明上面增加的金额来自利息。","choices":[],"source":["美国消费者金融保护局 · 比较贷款成本","https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"]},
    {"id":"grow","term":"复利","title":"同样存一万元，为什么后来差距越拉越大？","scene":"假设有两笔一万元，每年按 5% 计息。甲把利息放进不生息的信封，乙把利息留在账户里。两人都没有花钱。","idea":"复利指已经得到的利息也参与下次计息。第一年两人都得 500 元。第二年，甲仍用 10,000 元算利息，乙用 10,500 元，多得 25 元。下一年，这 25 元也会参与计算。","why":"把滑块拉回第一年，再慢慢往右拖。两条金额从相同到分开，差距的来源是每次计算的本金变化。","edge":"固定利率只为演示，未计税费、通胀和波动。不能用这个例子推断某项投资能赚多少。","ask":"如果把每年的利息都花了，下一年会按多少钱计息？","answer":"假设本金不动，就仍按 10,000 元算。利息没有留下来，无法继续生息。","choices":[],"source":["美国投资者教育网站 · 复利","https://www.investor.gov/additional-resources/information/youth/teachers-classroom-resources/what-compound-interest"]},
    {"id":"buy","term":"购买力","title":"存款多了，为什么买到的东西反而少了？","scene":"去年有 100 元，一份早餐 10 元，刚好买 10 份。今年余额变成了 103 元。先猜一猜，早餐最多涨到多少钱，你还能买到原来的数量？","idea":"购买力说的是钱能换到多少东西。比较前后变化时，要把余额变化和价格变化一起考虑。把今年余额除以今年单价，就得到等值份数。","why":"在这个例子里，价格上涨 3% 正好抵消余额增长 3%。再往上调，余额虽多了，能换到的早餐却少了。","edge":"早餐只是一个例子。衡量总体物价会看许多商品和服务，一家店涨价不能直接代表整体通胀。","ask":"如果余额和价格都翻倍，购买力也会翻倍吗？","answer":"这份早餐的等值份数不变。分子和分母乘了同一个数。","choices":[],"source":["欧洲中央银行 · 名义与实际利率","https://www.ecb.europa.eu/ecb-and-you/explainers/tell-me/html/nominal_and_real_interest_rates.ok.html"]},
  ];
  const chapters=[
    {name:'把生活费算清楚',lessons:everyday},
    {name:'看懂借钱和存钱的成本',lessons:[...basics,insured]},
    {name:'看懂投资与风险',lessons:investing}
  ];
  const finance=chapters.flatMap(chapter=>chapter.lessons);
  const sections=[finance,
    [
    {"id":"reply","term":"归因偏差","title":"朋友一直没回消息，是不重视你吗？","scene":"你发了一条对自己很重要的消息，六个小时过去，对方还没回。你第一反应是什么？","idea":"归因就是给一件事找原因。解释别人的行为时，人有时会高估性格、态度的作用，低估当时处境的限制。","why":"知道一条新情况之后，哪些判断值得改？把“六小时没回”和“他不在乎我”分开，前者是观察，后者需要更多信息。","edge":"考虑情境不等于接受反复失约。长期模式、具体约定和这件事给你的感受都值得重视。","ask":"想问清楚又不替对方下结论，可以怎么说？","answer":"“我今天一直没等到回复，有点着急。你现在方便聊吗？”先说观察和感受，再问对方的情况。","choices":[["只看消息","已发出 6 小时 · 未回复","事情到这里为止。你还不知道对方看没看到，也不知道他当时能不能回复。"],["补一条背景","对方刚结束一场不能带手机的活动","这提供了另一个解释。你仍然可以说出等待给你的影响。"]],"source":["OpenStax 心理学 · 社会归因","https://openstax.org/books/psychology-2e/pages/12-1-what-is-social-psychology"]},
    {"id":"listen","term":"主动倾听","title":"朋友说很累，为什么越给建议越聊不下去？","scene":"朋友说：“这周每天都在加班，回家还要处理一大堆事。”你想帮忙，但还不知道他现在需要什么。","idea":"主动倾听的一种方法是用自己的话简短复述，再请对方纠正。这样对方有机会告诉你哪里听对了，哪里想偏了。","why":"比较两种回应给下一句话留下的空间。对方明确想一起想办法时，具体建议也可能很受欢迎。","edge":"这两句是沟通示例。没有一句话能保证别人感到被理解，关键是听对方接下来怎么回应。","ask":"如果朋友纠正你：“其实我最难受的是没人分担”，下一句呢？","answer":"可以接着说：“原来你希望有人一起扛。你想先聊聊，还是一起看看哪件事可以分出去？”","choices":[["马上出主意","“你试试早点睡，把事情排个优先级。”","建议针对作息和安排。对方如果在意的是孤立无援，你可能还没问到关键。"],["先确认意思","“听起来连回家也歇不下来，我理解得对吗？”","先把听到的内容交回去核对，给对方补充或纠正的机会。"]],"source":["加州大学伯克利分校 · 主动倾听","https://ggia.berkeley.edu/practice/Active_listening"]},
    {"id":"crowd","term":"从众与判断","title":"大家都说好吃，你还会给几分？","scene":"聚餐后，第一位朋友给新餐厅打了满分，其他人也纷纷点头。你原本觉得菜有点咸。","idea":"当多数人的看法影响了自己的判断或表达，就可能出现从众。有时我们相信别人掌握更多信息，有时只是不想显得扫兴。","why":"先各自写下一个具体感受，再讨论，会保留第一轮判断。此后仍然可以根据别人补充的证据改变想法。","edge":"意见相同不代表一定从众。大家也可能确实有相近口味。这里的餐厅情景只是类比。","ask":"在团队选方案时，怎样知道大家是否真的意见相同？","answer":"先分别写下选择和理由，再一起展示。比较理由比只数赞成票多一层信息。","choices":[["轮流公开说","第一位说“满分”，再轮到你","你听到了别人的判断，也能预见自己表达不同看法时的气氛。"],["各自先写下","大家先记下一句话，再同时亮出来","第一轮不会听到其他人的答案，更容易看见原来就存在的分歧。"]],"source":["OpenStax 心理学 · 从众","https://openstax.org/books/psychology-2e/pages/12-4-conformity-compliance-and-obedience"]},
    ],
    [
    {"id":"time","term":"机会成本","title":"免费的周末活动，为什么也有成本？","scene":"周六下午有三个互斥安排，去免费展览、和朋友爬山、在家休息。你选择了看展。","idea":"机会成本是因为做了一个选择而放弃的最佳可行替代方案的价值。时间只能用一次，所以要比较你真正会去做的下一件事。","why":"票价都一样，周六的机会成本却会随可选安排改变。关键在于没去看展时，哪一个选择最有价值。","edge":"如果能上午爬山、下午看展，两者就不是完全互斥的选项。先说清时间和现实限制。","ask":"没去爬山又没在家休息，要把两份遗憾都加起来吗？","answer":"若只能三选一，放弃的是最好的那个备选。把不能同时做的事情全部相加，会夸大代价。","choices":[["朋友有空","第二选择是一起爬山","看展占掉了和朋友一起爬山的机会，这个周末它比休息更珍贵。"],["临时下雨封山","爬山不可行，第二选择变成休息","不可行的方案退出比较。看展的时间代价变成那段本可以用来休息的时间。"]],"source":["圣路易斯联储 · 机会成本","https://www.stlouisfed.org/open-vault/2020/january/real-life-examples-opportunity-cost"]},
    {"id":"ticket","term":"沉没成本","title":"电影不好看，票买了就必须看完吗？","scene":"花 60 元买票，看到一半发现自己完全不喜欢。现在还有一个小时，离开或坐下都不退钱。","idea":"已经发生且无法收回的投入叫沉没成本。比较接下来的两个选项时，两边都有这 60 元。真正不同的是未来这一小时怎么过。","why":"如果新条件让一部分钱可以拿回来，那部分就重新成为选择的后果。先区分已经没法改变的部分和仍能改变的部分。","edge":"继续看可能有自己的理由，例如期待结尾、陪同伴看完。单凭留下这个动作，不能判断别人犯了错。","ask":"坚持一个爱好很久之后，怎样决定要不要继续？","answer":"可以问自己：“从今天开始，再花下个月的时间，我能得到什么，又会错过什么？”","choices":[["不能退款","留下或离开，都已支出 60 元","这笔钱不能区分两个选项。可以比较结尾的期待和别的活动。"],["现在可退 20 元","留下支出 60 元，离开净支出 40 元","现在离开可以得到 20 元。这 20 元应该纳入比较，剩下的 40 元仍无法收回。"]],"source":["The Decision Lab · 沉没成本","https://thedecisionlab.com/biases/the-sunk-cost-fallacy"]},
    {"id":"noise","term":"外部性","title":"一场免费的露天演出，谁还承担了成本？","scene":"一场露天演出让观众很开心，隔壁住户却被音响吵得没法休息。住户没有买票，也没参与约定。","idea":"当一个决定给没有参与这笔交易的人带来额外好处或成本，且影响没有充分反映在价格里，经济学称它为外部性。","why":"把参与者和旁人分开列，就能看到价格之外的影响。同一件事也可能同时产生正面和负面影响。","edge":"识别影响只是第一步。判断是否值得办、如何安排，还需要知道影响范围、持续时间和替代方案。","ask":"若把结束时间提前一小时，谁的处境可能变化？","answer":"住户受到的晚间影响可能变小，观众和主办方也要调整安排。可以逐方检查，而不只看售票数。","choices":[["只看现场","主办方、表演者和观众","这张表里只有直接参与者。即使人人满意，也还缺了周围居民的视角。"],["再看街区","周围居民和路过的行人","有人受到噪声干扰，也有人偶然欣赏到音乐。把这两种感受都放进讨论。"]],"source":["国际货币基金组织 · 外部性","https://www.imf.org/en/publications/fandd/issues/series/back-to-basics/externalities"]},
    ],
    [
    {"id":"middle","term":"平均数与中位数","title":"平均工资涨了，为什么四个人都没涨薪？","scene":"假设一个五人小组月薪依次为 4,000、5,000、6,000、7,000 和 8,000 元。现在只有最高薪的那个人涨薪。","idea":"平均数把五人的钱合在一起再平分。中位数先排队，取正中间那个人的数值。这两个指标回答的是不同问题。","why":"试着把最高薪拉到 28,000 元。总额多了两万元，五人平均数增加 4,000 元，排第三的人依然拿 6,000 元。","edge":"中位数也不能代表每个人。要判断普遍涨薪，还需逐个对照同一批人涨薪前后的变化。","ask":"只知道平均值从 6,000 涨到 10,000，能说多数人涨薪了吗？","answer":"不能。刚才只有一人涨薪也能得到同样结果。","choices":[],"source":["美国国家标准与技术研究院 · 集中趋势","https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm"]},
    {"id":"axis","term":"图表的起点","title":"两根柱子差了一倍，销量也翻倍了吗？","scene":"一家小店上周卖了 98 杯咖啡，这周卖了 100 杯。两张图使用完全相同的数据，观察柱子有多长。","idea":"柱状图靠长度表示数量。如果把起点设成 96，柱子实际画的是 2 和 4。这样看起来第二根是第一根的两倍。","why":"把起点换为零，再读一次标签。增长率是多卖的 2 杯除以上周的 98 杯，约 2.04%。","edge":"这里谈的是用柱子长度比较总量。展示小幅波动的折线图可以有不同起点，但要清楚标注范围。","ask":"要比较两家店各自增加了几杯，该怎么画？","answer":"可以改画变化量，标签写清“新增杯数”，以零为起点。","choices":[],"source":["英国国家统计局 · 坐标轴","https://service-manual.ons.gov.uk/data-visualisation/guidance/axes-and-gridlines"]},
    {"id":"survey","term":"抽样与代表性","title":"问了一千人，结论就能代表全校吗？","scene":"食堂想知道全校学生是否喜欢夜宵，晚上十点在夜宵窗口发问卷。一千人里有九百人表示喜欢。","idea":"样本是实际问到的人，总体是想了解的全部人。只问来买夜宵的人，会系统性地漏掉不来的人。人数增加，选人的偏差仍可能存在。","why":"先问谁有机会被选中，再问一共收到了多少份。换个抽样办法，结果可能不同。","edge":"即使随机邀请，也要留意哪些人没有回答，以及问题的问法是否引导答案。","ask":"这份问卷能不能对食堂有用？","answer":"能。它可以帮助理解当时愿意回答的顾客，但别把这个比例直接写成全校偏好。","choices":[["夜宵窗口","900 / 1,000 人喜欢","这里聚集了已经来买夜宵的人。很少吃夜宵的同学很可能没有被问到。"],["从全校名单随机邀请","先让全校同学都有被抽中的机会","这能改善覆盖面。还要看实际回复的人是否集中在特定群体，不能提前假设结果。"]],"source":["国家统计局 · 抽样调查","https://www.stats.gov.cn/zs/tjws/tjdc/202301/t20230101_1903786.html"]},
    ],
    [
    {"id":"probation","term":"劳动合同","title":"签两年合同，试用期能有半年吗？","scene":"第一份工作的合同写着固定期限两年，前六个月试用。先看期限，再核条款。","idea":"试用期包含在合同期限内。同一单位和同一劳动者只能约定一次试用期。","edge":"不满三个月或以完成一定工作任务为期限的劳动合同不得约定试用期。先确认属于劳动关系。","why":"","ask":"只签一份试用期合同呢？","answer":"只约定试用期的，试用期不成立，该期限为劳动合同期限。","choices":[["签两年","最多两个月","两年属于满一年、不满三年这一档。"],["签三年","最多六个月","恰好三年进入另一档。上限不代表一定要约满。"]],"source":["劳动合同法第十九条","https://www.samr.gov.cn/zw/zfxxgk/fdzdgknr/bgt/art/2023/art_0abfdd261c03417b949df19d869add8d.html"]},
    {"id":"deposit","term":"租房押金","title":"退房时，押金到底哪天还？","scene":"房东说“押一付三，退房再算”。先看看你能否从合同找到三个答案。","idea":"出租人收取押金时，合同应约定这三类事项。交接清单、照片和转账凭证有助于还原当时情况。","edge":"适用于中国大陆城镇国有土地上的住房租赁。例子中的金额和天数由双方约定。","why":"","ask":"房东说“有损坏”就一定能扣全部吗？","answer":"还要核对合同、实际损坏、依据与金额。约定情形以外，出租人无正当理由不得扣减押金。","choices":[["只写金额","押金 1,500 元","能确定交多少，却无法仅凭这句话知道何时退、怎样扣。"],["写清条件","金额、返还时间、扣减情形","例如写明交接后几天退、哪些损坏可以扣，并约定交接时怎么核对。"]],"source":["住房租赁条例第十条","https://www.mee.gov.cn/zcwj/gwywj/202507/t20250722_1123995.shtml"]},
    {"id":"returns","term":"消费维权","title":"网购的东西都能七天无理由退吗？","scene":"收到一件不合身的普通外套和一盒新鲜草莓，都是今天签收。","idea":"先区分不想要与质量不达标。无理由退货还存在定作等其他法定例外，退回运费一般由消费者承担，另有约定从约定。","edge":"保留订单、签收时间、沟通和商品状态。实体店购买不当然适用这一网购规则。","why":"","ask":"草莓到货时已经腐烂呢？","answer":"这是质量问题的线索。保留到货证据，依据质量责任主张权利，不能只看无理由退货的例外。","choices":[["普通外套","先核对商品是否完好","符合条件的网购商品，自收到之日起七日内可以无理由退货。"],["新鲜草莓","鲜活易腐商品属于例外","不能只凭“刚收到”就套用无理由退货。"]],"source":["消费者权益保护法第二十四、二十五条","https://www.samr.gov.cn/zt/ndzt/2019n/bjspjsqjxcjwljxyjsckpxc/zcfg/art/2023/art_5004b2b0f4154c76acfca499fe9c737a.html"]},
    ],
    [
    {"id":"sleep","term":"睡眠","title":"躺在床上八小时，就睡够了吗？","scene":"晚上十一点上床，早上七点起床。两个人的起床时间一样，实际睡眠可能不同。","idea":"美国疾控中心建议 18～60 岁成年人每天睡眠至少 7 小时，也要看睡眠是否连续、醒来是否恢复精神。","edge":"示例是粗略估计。持续睡不好、白天明显困倦或影响生活时，应向医务人员咨询。","why":"","ask":"想看一周的规律，记什么？","answer":"记录上床、入睡、夜醒、起床和白天状态，比只记上床时间更有用。","choices":[["很快入睡","约睡 7 小时 45 分","假设入睡用了 15 分钟，中间没醒。"],["夜里多次醒来","约睡 6 小时 30 分","入睡用了 40 分钟，夜里清醒合计 50 分钟，要从八小时里扣掉。"]],"source":["CDC睡眠","https://www.cdc.gov/sleep/about/index.html"]},
    {"id":"move","term":"运动","title":"只有去健身房才算运动吗？","scene":"把一周的通勤快走也放进来算。假设下列快走都达到了中等强度。","idea":"世卫组织给成年人的一般建议包括每周至少 150 分钟中等强度身体活动。少量活动也有益处。","edge":"这里只比较时长。强度、力量练习和个人身体情况也重要，不能仅按分钟判断适合自己的运动量。","why":"","ask":"只完成一半就白做了吗？","answer":"没有。可以从力所能及的活动开始，逐渐增加。","choices":[["集中安排","每周五次，每次 30 分钟","合计 150 分钟。"],["分开安排","每天两次，每次 15 分钟，每周五天","合计也是 150 分钟，出行也可以贡献活动量。"]],"source":["世卫组织身体活动","https://www.who.int/zh/news-room/fact-sheets/detail/physical-activity"]},
    {"id":"sugar","term":"营养","title":"无添加糖的果汁为什么仍然甜？","scene":"包装上写着“未添加糖”。这几个字说的是加工过程，能告诉你总糖量吗？","idea":"世卫组织把果汁中天然存在的糖也计入游离糖。完整水果中的天然糖和果汁中的糖在这一分类里不同。","edge":"示例数字是虚构的。碳水化合物还包括糖以外的成分，不能直接把它当作总糖。","why":"","ask":"同一瓶只喝一半呢？","answer":"按均匀混合计算，摄入约 10 克糖。浓度没有变，喝下的量变了。","choices":[["看宣传语","没有额外加入糖","水果原有的糖仍可能在饮料中。"],["算一整瓶","假设每 100 毫升含糖 8 克","250 毫升就有 20 克糖。先看数值对应多少毫升。"]],"source":["世卫组织健康饮食","https://www.who.int/zh/news-room/fact-sheets/detail/healthy-diet"]},
    {"id":"resist","term":"健康知识","title":"人会对抗生素“免疫”吗？","scene":"听到“出现耐药”，先问一句，发生变化的是谁？","idea":"抗微生物药物耐药性描述微生物对药物的反应变化。抗生素耐药讨论的是细菌与抗生素之间的关系。","edge":"没有好转的原因很多，不能自行判断耐药或换药。用药问题请咨询医生或药师。","why":"","ask":"一次治疗效果不明显能证明耐药吗？","answer":"不能。症状本身不能确定病因或者药物是否适用。","choices":[["常见说法","“我的身体习惯了这种药。”","这句话容易把药物作用的对象弄反。"],["更准确的表达","某些细菌对某种抗生素产生耐药性","药物更难对付这些细菌，感染治疗可能变得困难。"]],"source":["世卫组织耐药性","https://www.who.int/zh/news-room/fact-sheets/detail/antimicrobial-resistance"]},
    ],
    [
    {"id":"space","term":"亲密关系","title":"想独处，怎样让对方知道你还在意？","scene":"下班后想安静一会儿，伴侣正想聊聊今天的事。","idea":"亲近和保有个人空间可以同时存在。边界可以说明自己能做什么，双方也能协商相处方式。","edge":"时间是示例。对方不必接受你提出的安排，紧急情况也要另外处理。","why":"","ask":"如果八点对方没空呢？","answer":"一起找双方可行的时间，约好后尽量兑现。","choices":[["只说拒绝","“现在别来烦我。”","表达了想停下，却没说明自己的状态和什么时候愿意聊。"],["说明边界","“我想先休息半小时，八点再聊可以吗？”","给出具体需要和可商量的时间，也留出对方回答的空间。"]],"source":["健康关系","https://www.loveisrespect.org/resources/green-flags-in-relationships/"]},
    {"id":"homechat","term":"家庭沟通","title":"家人总替我做决定，怎么开口？","scene":"亲人没问你就安排了周末聚会，你已经有约。","idea":"用第一人称描述自己的体验，减少对他人动机的猜测。也要给对方解释和回应的机会。","edge":"表达方式只能改善沟通条件，无法保证对方同意。","why":"","ask":"“我觉得你很自私”算是在说感受吗？","answer":"它主要在评价对方。可以试试“我有点失望，希望这次也能一起商量”。","choices":[["评价对方","“你们从来不尊重我。”","话题容易变成争论过去到底有没有尊重过你。"],["说清一件事","“周六我已有约，临时改动让我很为难。下次能先问我吗？”","对方能听到具体事件、你的感受和可执行的请求。"]],"source":["USU家庭沟通","https://extension.usu.edu/relationships/research/effective-communication-skills-i-message-and-beyond"]},
    {"id":"pause","term":"情绪管理","title":"生气时，怎样给回复留一点余地？","scene":"收到一句刺耳的评价，你已经在输入框里写了一长段反驳。","idea":"注意并说出当下的感受，有助于把注意力带回此刻，给下一步选择留出空间。","edge":"这是日常压力管理示例，持续强烈痛苦或生活受到明显影响时应寻求专业支持。","why":"","ask":"暂停就是放弃表达吗？","answer":"可以稍后明确表达自己的异议。暂停只是让回复时机和措辞变得可选择。","choices":[["跟着念头走","“他看不起我，我必须马上回。”","脑中对动机的解释和下一步行动连在了一起。"],["给情绪命名","“我注意到自己有点生气，也在猜他的用意。”","先留意脚下的触感和周围的声音，再决定是否现在回复。"]],"source":["世卫组织压力应对","https://www.who.int/publications/i/item/9789240003927"]},
    ],
    [
    {"id":"model","term":"商业模式","title":"一杯饮料卖 15 元，店主就赚 15 元吗？","scene":"假设一家饮品店每月固定成本 6,000 元，每杯材料和包装 5 元。","idea":"保本销量等于固定成本除以每件售价减去单位变动成本的差额。分析生意时，先看谁付钱、按什么收费，再看每单留下多少。","edge":"简化为单一商品，未计税费、额外人工等。真实销量也会随价格变化。","why":"","ask":"降价后销量从 600 涨到 800，够吗？","answer":"按促销价只留下 4,800 元，离覆盖固定成本还差 1,200 元。","choices":[["单卖 15 元","每杯留下 10 元分摊固定成本","卖 600 杯刚好覆盖这两类成本。"],["促销卖 11 元","每杯只留下 6 元","要卖 1,000 杯才能覆盖同样的固定成本。"]],"source":["SBA保本点","https://www.sba.gov/counseling/plan-your-business/break-even-point-calculator/"]},
    {"id":"talk","term":"谈判","title":"一个人要周五，一个人要下周，怎么谈？","scene":"客户要求周五交付，团队估计周三才能做完，指的是下周三。","idea":"立场是提出的要求，利益是要求背后想解决的事。了解双方约束，可能发现有多个条件可以交换。","edge":"分段交付要获得双方认可。不能把样例说成已经完成的产品。","why":"","ask":"如果对方周五必须正式使用呢？","answer":"这个方案就不合适，需要重新核对范围、资源或能否承诺。","choices":[["只谈日期","双方各退一天","仍可能错过周五的会议，也未解决完整版本来不及的问题。"],["问清用途","周五是内部演示，下周才正式使用","可以协商周五交可演示样例，下周三再交完整版本。"]],"source":["哈佛谈判项目","https://www.pon.harvard.edu/daily/negotiation-skills-daily/principled-negotiation-focus-interests-create-value/"]},
    {"id":"team","term":"管理","title":"为什么群里人人都说收到，却没人交付？","scene":"三个人一起准备活动，群里只留下一句“大家整理一下报名表”。","idea":"团队协作中的结构和清晰度，包括目标、角色以及完成工作的具体计划。","edge":"分工清晰不能解决所有问题，还要确认时间和资源是否足够。","why":"","ask":"临时换人时最容易漏掉哪条信息？","answer":"除了交付日期，还要说明已完成到哪、剩下什么以及谁来验收。","choices":[["只有目标","整理好报名表","谁负责合并、什么时候交、什么算整理好，都没有说。"],["明确交接","小林周四前合并名单，小陈核对重复项","再约定交付位置和完成标准，接手的人能判断自己何时开始。"]],"source":["Google团队协作","https://rework.withgoogle.com/intl/en/guides/understand-team-effectiveness/"]},
    {"id":"career","term":"职业发展","title":"没有实习，怎样讲清一次项目经历？","scene":"你参与过一次小组项目。面试官想知道其中哪件事是你做的。","idea":"把经历拆成具体动作，再与岗位要求对应。课程、志愿活动和个人项目也能展示可迁移能力。","edge":"这里是虚构示例。仅写自己的真实贡献，别把团队成果全部算成个人成果。","why":"","ask":"没有可靠的提升百分比怎么办？","answer":"写可以复核的过程和结果，如前后样例、测试记录或被采纳的改动。","choices":[["罗列名词","“熟悉数据分析，团队合作能力强。”","听者不知道你遇到了什么问题，如何判断结果。"],["给出证据","“我核对两份名单，发现同名误合并，改用编号并抽查结果。”","问题、个人动作和验证方法都可追问。"]],"source":["CareerOneStop经历描述","https://cloudfront.careeronestop.org/JobSearch/Resumes/ResumeGuide/work-experience.aspx"]},
    ],
    [
    {"id":"silk","term":"文明交流","title":"丝绸之路是一条路吗？","scene":"想象一匹丝绸从产地运往远方。","idea":"丝路包含多条陆上和海上路线。交流贯穿不同年代，各段的繁荣时间也有差异。","edge":"","why":"","ask":"为什么要看中间的城市？","answer":"它们既是中转点，也可能是文化相遇和变化的地方。","choices":[["单线地图","单线地图","只画起点和终点，容易以为同一个商人走完全程。"],["贸易网络","贸易网络","货物可以在绿洲、城市和港口多次转手，消息和技艺也随人传播。"]],"source":["UNESCO丝路","https://www.unesco.org/en/silk-roads/about-silk-roads?hub=196704"]},
    {"id":"ritual","term":"儒家思想","title":"礼貌只是把动作做对吗？","scene":"两个人都给长辈让座。","idea":"从孔子讨论礼与仁的角度看，外在规范与内在敬意值得一起考察。","edge":"","why":"","ask":"能从一次动作看透动机吗？","answer":"不能。例子用来区分两个层面，不足以给真实人物定性。","choices":[["只看动作","只看动作","两人都做了同一件事。"],["再看态度","再看态度","一人耐心询问需要，另一人只想得到旁观者称赞。"]],"source":["斯坦福哲学百科·孔子","https://plato.stanford.edu/entries/Confucius/"]},
    {"id":"control","term":"人生选择","title":"努力了却没被录用，如何复盘？","scene":"一次面试结束后，你一直在想录用结果。","idea":"斯多葛学派的爱比克泰德区分由自己掌握的判断和选择，以及不能完全支配的外部结果。","edge":"","why":"","ask":"不控制结果就不必争取吗？","answer":"仍可努力影响结果，同时承认它没有保证。","choices":[["结果","结果","岗位数量和其他候选人的表现不由你决定。"],["行动","行动","可以回忆哪道问题没说清，下次准备一个更具体的例子。"]],"source":["斯坦福哲学百科·爱比克泰德","https://plato.stanford.edu/entries/epictetus/"]},
    ],
    [
    {"id":"kitchen","term":"烹饪","title":"切完生肉，能直接切凉拌菜吗？","scene":"备餐时生肉和黄瓜要先后处理。","idea":"交叉污染可能发生在食物没有直接接触的情况下。","edge":"","why":"","ask":"装过生肉的盘子能直接装熟菜吗？","answer":"应换用干净盘子，避免熟食重新受污染。","choices":[["共用未洗工具","共用未洗工具","生肉汁液可能经刀和砧板转移到不再加热的蔬菜上。"],["生熟分开","生熟分开","为生肉和即食食物分开使用刀具、砧板和容器，处理生肉后洗手。"]],"source":["世卫组织食品安全","https://www.who.int/docs/default-source/infographics-pdf/food-safety/five-keys-to-safer-food.pdf#page=1"]},
    {"id":"shutter","term":"摄影","title":"流水怎样拍成丝带？","scene":"在同一位置拍一条小溪。","idea":"快门控制记录光线的时间。长曝光时要稳住相机，也要考虑进光量。","edge":"","why":"","ask":"为什么石头也糊了？","answer":"可以先检查相机抖动和对焦位置。","choices":[["快门 1/1000 秒","快门 1/1000 秒","短时间记录的位移小，更容易看清水滴。"],["快门 1/4 秒","快门 1/4 秒","水在曝光期间移动更远，可能留下柔和轨迹。"]],"source":["Adobe快门","https://helpx.adobe.com/cn/lightroom/mobile/add-and-capture-photos/capture-photos/capture-photos-in-pro-mode.html"]},
    {"id":"trip","term":"旅行","title":"车程短的路线一定先到吗？","scene":"用同一出发时间比较两条虚构路线。","idea":"先统一比较范围，从出门算到目的地，再把换乘和行李负担作为独立条件。","edge":"","why":"","ask":"赶车时还要考虑什么？","answer":"换乘等待可能波动，应看错过一班会增加多久。","choices":[["直达","直达","车程 55 分钟，步行 5 分钟，共 60 分钟。"],["换乘","换乘","车程 40 分钟，步行 12 分钟，等车 15 分钟，共 67 分钟。"]],"source":["ASQ方案比较","https://asq.org/quality-resources/decision-matrix"]},
    {"id":"layers","term":"穿搭","title":"一天温差大，衣服怎么搭？","scene":"早晨有风，中午要走很远。","idea":"分层的好处是按功能调整。具体需要几层取决于环境和个人体感。","edge":"","why":"","ask":"天气转暖还刮风怎么办？","answer":"可考虑减薄保温层，保留合适的防风层。","choices":[["贴身层","贴身层","主要考虑把汗湿从皮肤附近带走。"],["中层和外层","中层和外层","中层负责保温，外层主要挡风雨。活动量变化时可单独增减。"]],"source":["REI分层穿搭","https://www.rei.com/learn/expert-advice/layering-basics.html"]},
    ],
    [
    {"id":"bias","term":"认知偏差","title":"为什么越查越觉得自己选对了？","scene":"你已经看中一款耳机。","idea":"确认偏差可能影响我们寻找和解释证据的方式。","edge":"","why":"","ask":"看一条差评就够了吗？","answer":"同样要核对证据质量和重复出现的频率。","choices":[["只搜好评","只搜好评","容易收集到符合原有看法的材料。"],["主动找反例","主动找反例","查找长时间佩戴不舒服的情况，再看使用者条件与你是否相似。"]],"source":["Noba确认偏差","https://nobaproject.com/blog/2018-12-05-helping-students-overcome-confirmation-bias"]},
    {"id":"cause","term":"批判性思维","title":"卖伞多的日子路更堵，卖伞导致堵车吗？","scene":"两组数字同涨同跌。","idea":"相关描述共同变化，因果判断还需排除其他合理解释。","edge":"","why":"","ask":"下一步比较什么？","answer":"可比较雨量、时段和路况相近的日子，仍需警惕遗漏因素。","choices":[["直接归因","直接归因","仅凭同时变化，无法推出一方造成另一方。"],["寻找第三个因素","寻找第三个因素","下雨可能同时增加买伞需求并影响交通。"]],"source":["加拿大统计局","https://www.statcan.gc.ca/en/wtc/data-literacy/catalogue/892000062021002"]},
    {"id":"matrix","term":"决策方法","title":"同样两套房，为什么会选出不同答案？","scene":"甲房通勤得 5 分、安静 2 分，乙房通勤 3 分、安静 5 分。","idea":"把每项得分乘权重再相加。排名反映了你的取舍，不代表唯一正确答案。","edge":"","why":"","ask":"预算绝不能超怎么办？","answer":"先剔除超预算选项，再比较其余条件。","choices":[["看重通勤","看重通勤","权重 8 比 2，甲得 44 分，乙得 34 分。"],["看重安静","看重安静","权重 2 比 8，甲得 26 分，乙得 46 分。"]],"source":["ASQ决策矩阵","https://asq.org/quality-resources/decision-matrix"]},
    ],
    [
    {"id":"aicheck","term":"人工智能","title":"AI 给出的论文标题很完整，就可信吗？","scene":"一段回答列出了作者、年份和标题。","idea":"生成模型有时会流畅地给出错误内容，引用本身也需要验证。","edge":"","why":"","ask":"搜到同名论文就够了吗？","answer":"还要核对具体段落、研究对象与结论范围。","choices":[["看格式","看格式","格式正确也可能引用了不存在的文章。"],["查原文","查原文","核对出版方页面、作者和正文，再看结论是否支持那句话。"]],"source":["NIST生成式AI","https://nvlpubs.nist.gov/nistpubs/ai/NIST.AI.600-1.pdf#page=10"]},
    {"id":"power","term":"能源","title":"功率更大的电器一定更费电吗？","scene":"假设设备全程以标注功率运行。","idea":"功率表示用能快慢，耗电量还取决于使用时间。","edge":"","why":"","ask":"实际耗电为什么会不同？","answer":"设备可能间歇运行或改变功率，额定功率不等于全程平均功率。","choices":[["2 千瓦用 15 分钟","2 千瓦用 15 分钟","2 × 0.25 = 0.5 千瓦时，即半度电。"],["0.1 千瓦用 8 小时","0.1 千瓦用 8 小时","0.1 × 8 = 0.8 千瓦时，反而更多。"]],"source":["EIA电能","https://www.eia.gov/energyexplained/electricity/measuring-electricity.php?src=about"]},
    {"id":"orbit","term":"航天","title":"空间站里漂浮，是因为没有引力吗？","scene":"宇航员松开一支笔。","idea":"共同自由下落使人缺少平时地板施加的支撑，产生失重体验。","edge":"","why":"","ask":"引力还有作用吗？","answer":"它持续改变运动方向，让空间站沿轨道运行。","choices":[["站内视角","站内视角","笔和人几乎一起运动，看上去漂浮在身旁。"],["地球视角","地球视角","空间站、人和笔一起在地球引力作用下绕地球自由下落。"]],"source":["NASA微重力","https://www.nasa.gov/learning-resources/for-kids-and-students/what-is-microgravity-2/"]},
    {"id":"device","term":"前沿技术","title":"手机离线也能用 AI，计算在哪里发生？","scene":"同一个摘要按钮可能采用不同架构。","idea":"端侧指计算发生在用户设备上。混合应用可能按任务切换。","edge":"","why":"","ask":"断网能用就证明从不上传吗？","answer":"不能。还要核对联网后的同步行为与产品说明。","choices":[["端侧模型","端侧模型","模型已经在设备上，部分功能可本地运行，但受内存和算力限制。"],["云端模型","云端模型","请求通过网络交给服务器计算，还要考虑传输等待。"]],"source":["Google端侧模型","https://research.google/blog/accelerating-gemini-nano-models-on-pixel-with-frozen-multi-token-prediction/"]}
    ],
  ];
  if(typeof LifeAdditions!=='undefined')LifeAdditions.extend(sections,chapters);
  // Interleave topics so the full library also shows shorter subjects near the top.
  const cards=Array.from({length:Math.max(...sections.map(s=>s.length))},
    (_,i)=>sections.map(section=>section[i]).filter(Boolean)).flat();
  const category=c=>sections.findIndex(section=>section.includes(c));
  const url=c=>'#read-'+c.id;
  const find=id=>cards.find(c=>c.id===id);
  const stride=cards.length%7?7:1;
  const featured=()=>cards[Math.floor(Date.parse(day())/86400000)*stride%cards.length];
  const saved=c=>active().find(r=>r.article===c.id);
  let alternate=null;
  function home(){
    const c=alternate||featured();
    const hero=el(main,'section','','hero feature');
    const top=el(hero,'div','','row');
    el(top,'p',Number(day().slice(5,7))+' 月 '+Number(day().slice(8))+' 日　·　'+groups[category(c)]);
    btn(top,'换一篇 ↻',()=>{
      alternate=cards[(cards.indexOf(c)+stride)%cards.length];render();
    },'swap');
    el(hero,'h1',c.title);
    link(hero,'读一读　→',url(c),'read-now');
    const bar=heading('生活通识','全部 '+cards.length+' 篇',()=>location.hash='explore');
    bar.classList.add('shelf-head');
    const tiles=el(main,'div','','shelf');
    groups.forEach((title,i)=>{
      const a=link(tiles,title,'#field-'+i);
      symbols['field'+i]=paths[i];icon(a,'field'+i);
    });
  }
  function financeIndex(){
    let last;
    try{last=finance.find(c=>c.id===localStorage.getItem('life.finance.last'));}catch{}
    const lead=el(main,'section','','money-lead');
    el(lead,'small','生活通识　/　'+finance.length+' 篇互动小课');
    el(lead,'h1','金融与理财');
    el(lead,'p','从一副耳机的预算开始，学会看收支、算成本、辨风险。只用虚构数字，不读取账本。');
    link(lead,(last?'上次读到 · ':'开始第一课 · ')+(last||finance[0]).term+'　→',url(last||finance[0]),'read-now');
    let number=0;
    for(const chapter of chapters){
      el(main,'h2',chapter.name);
      const group=el(main,'div','','lessons card');
      for(const c of chapter.lessons){
        const a=link(group,'',url(c));
        el(a,'span',String(++number).padStart(2,'0'));
        const info=el(a,'div');
        el(info,'small',c.term+(saved(c)?'　★ 已收藏':''));
        el(info,'strong',c.title);
        el(a,'span','›');
      }
    }
    el(main,'p','金额和收益率仅用于演算。每篇附有延伸阅读，内容仅供学习，不推荐具体产品。');
  }
  function library(key){
    const g=groups.findIndex((name,i)=>key==='field-'+i);
    const title=g>=0?groups[g]:key==='saved'?'我的收藏':'生活通识';
    if(g===0){
      const head=el(main,'div','','row');
      link(head,'‹ 全部通识','#explore','link');link(head,'回到今天','#today','link');
      financeIndex();return;
    }
    heading(title,'回到今天',()=>location.hash='today');
    link(main,'知识地图 · 跨领域、工程与 AI →','atlas.html','secondary');
    const tabs=el(main,'div','','subjects');
    [['全部','#explore'],['收藏','#saved'],...groups.map((x,i)=>[x,'#field-'+i])].forEach(([name,u])=>{
      const a=link(tabs,name,u);
      if(u==='#'+key)a.setAttribute('aria-current','page');
    });
    const list=cards.filter(c=>(g<0||category(c)===g)&&(key!=='saved'||saved(c)));
    if(!list.length)el(main,'p','读到想留下的内容，点文章下方的「收藏到知识笔记」，就可以在这里找到它。');
    for(const c of list){
      const a=link(main,'',url(c),'entry card');
      el(a,'small',groups[category(c)]+' · '+c.term+(saved(c)?'　★ 已收藏':''));
      el(a,'strong',c.title);
    }
  }
  function switcher(box,items,fn){
    const group=el(box,'div','','subjects');
    const out=el(box,'div','','demo-out');out.setAttribute('aria-live','polite');
    const buttons=items.map((s,i)=>btn(group,s,()=>choose(i)));
    function choose(i){
      buttons.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)));
      out.replaceChildren();fn(out,i);
    }
    choose(0);
  }
  function range(box,name,min,max,step,start,fn){
    const l=el(box,'label',name);l.htmlFor='dial';
    const input=el(box,'input');input.id='dial';input.type='range';
    Object.assign(input,{min,max,step,value:start});
    const out=el(box,'div','','demo-out');out.setAttribute('aria-live','polite');
    input.oninput=()=>{out.replaceChildren();fn(out,+input.value);};
    input.oninput();
  }
  function bar(out,label,value,max){
    const line=el(out,'div','','row');el(line,'small',label);el(line,'b',value.toFixed(2)+' 元');
    const p=el(out,'progress');p.max=max;p.value=value;p.setAttribute('aria-label',label);
  }
  function figure(box,html,alt){
    const pic=el(box,'div','','illustration');
    // Geometry is generated solely from controls with fixed ranges. No user notes.
    pic.innerHTML='<svg viewBox="0 0 320 130" role="img" aria-label="'+alt+'">'+html+'</svg>';
  }
  function demo(box,c){
    if(c.id==='budget')range(box,'耳机价格（元）',0,900,50,600,(o,n)=>{
      const net=900-400-n;
      el(o,'b','耳机 '+n+' 元 · '+(net<0?'还差 '+(-net)+' 元':net?'还剩 '+net+' 元':'刚好用完'));
      const strip=el(o,'div','','allocation');
      for(let x=0;x<900;x+=50)el(strip,'span','',x<n?'spent':x<n+400?'needed':'free');
      strip.setAttribute('aria-hidden','true');
      el(o,'p','买完还剩 '+(900-n)+' 元，其中要留 400 元过日子。');
      el(o,'small','每格 50 元 · 橙色买耳机，绿色留生活费，空格是结余。');
    });
    else if(c.id==='reserve')range(box,'维修费（元）',0,3000,100,1200,(o,n)=>{
      el(o,'b','修电脑花 '+n+' 元 · 余下可用 '+(3000-n)+' 元');
      bar(o,'剩余应急金',3000-n,3000);
      el(o,'p','按每月 1,500 元计算，还可支撑约 '+Number(((3000-n)/1500).toFixed(2))+' 个月。');
    });
    else if(c.id==='goal')range(box,'出发前还能存几次？',1,12,1,4,(o,n)=>{
      const need=Math.ceil(1800/n),gap=Math.max(0,1800-400*n);
      el(o,'b','还剩 '+n+' 次 · 每次至少存 '+need+' 元');
      bar(o,'每次存 400 元',600+n*400,5400);
      bar(o,'旅行目标',2400,5400);
      el(o,'p',gap?'离 2,400 元还差 '+gap+' 元。':'可以达到目标。每次所需金额按整元向上取整。');
    });
    else if(c.id==='recovery')range(box,'先跌再涨的幅度（%）',0,80,5,20,(o,n)=>{
      const low=1000*(100-n)/100,final=low*(100+n)/100;
      el(o,'b','还差 '+Number((1000-final).toFixed(2))+' 元回到原点');
      bar(o,'起点',1000,1000);bar(o,'先跌 '+n+'%',low,1000);bar(o,'再涨 '+n+'%',final,1000);
      el(o,'p','从 '+low+' 元回到 1,000 元，需上涨约 '+Number((100*n/(100-n)).toFixed(2))+'%。');
    });
    else if(c.id==='fees')range(box,'比较多少年？',1,30,1,10,(o,n)=>{
      const balance=fee=>10000*(1.04*(1-fee))**n;
      const a=balance(.002),b=balance(.012);
      el(o,'b','第 '+n+' 年末 · 相差 '+(a-b).toFixed(2)+' 元');
      bar(o,'费率 0.2%',a,a);bar(o,'费率 1.2%',b,a);
    });
    else if(c.id==='grow')range(box,'存多少年？',1,30,1,10,(o,n)=>{
      el(o,'b','第 '+n+' 年末');
      const simple=10000+500*n,compound=10000*1.05**n;
      bar(o,'利息另放',simple,compound);bar(o,'利息留存',compound,compound);
      el(o,'p','相差 '+(compound-simple).toFixed(2)+' 元');
    });
    else if(c.id==='buy')range(box,'今年一份早餐的价格（元）',9,13,0.1,10.3,(o,x)=>{
      el(o,'b',x.toFixed(1)+' 元一份 · 等值 '+(103/x).toFixed(2)+' 份');
      el(o,'p','按整份买，能买 '+Math.floor(1030/Math.round(10*x))+' 份。去年是 10 份。');
    });
    else if(c.id==='loan')switcher(box,['12 期','24 期','36 期'],(o,i)=>{
      const n=(i+1)*12,pay=60/(1-1.005**(-n));
      el(o,'b','每月约还 '+pay.toFixed(2)+' 元');
      el(o,'p','总利息约 '+(n*pay-12000).toFixed(2)+' 元 · 合计约 '+(n*pay).toFixed(2)+' 元');
      el(o,'p','首月还本金约 '+(pay-60).toFixed(2)+' 元。总额按未舍入月供计算。');
    });
    else if(c.id==='middle')range(box,'最高的月薪（元）',8000,38000,1000,28000,(o,x)=>{
      el(o,'b','最高薪 '+x+' 元');
      const mean=(22000+x)/5;
      bar(o,'平均数',mean,12000);bar(o,'中位数',6000,12000);
    });
    else if(c.id==='axis')switcher(box,['从 96 开始','从 0 开始'],(o,i)=>{
      const base=i?0:96;
      figure(o,'<path d="M54 12v88h254" fill="none" stroke="currentColor"/><text x="18" y="106" fill="currentColor">'+base+'</text>'+[98,100].map((v,k)=>{
        const w=215*(v-base)/(100-base),y=18+k*43;
        return '<rect x="55" y="'+y+'" width="'+w+'" height="25" rx="4" fill="'+(k?'#ce803b':'#339681')+'"/><text x="'+(61+w)+'" y="'+(y+18)+'" fill="currentColor">'+v+'</text>';
      }).join(''),'从 '+base+' 起画的 98 杯与 100 杯');
      el(o,'p',i?'从零开始，长度接近，实际只多 2 杯。':'故意截断坐标轴。画出来的长度比是 1 比 2。');
    });
    else switcher(box,c.choices.map(x=>x[0]),(o,i)=>{
      const [,title,description]=c.choices[i];
      if(title!==c.choices[i][0])el(o,'b',title);el(o,'p',description);
    });
  }
  // Options, index of the correct choice, and a hint for a second attempt.
  const checks={
    budget:[['500 元','380 元'],1,'先从可用的 500 元里扣掉新增网费。'],
    timing:[['1,000 元','400 元'],0,'400 元是还缺的钱。题目问的是月初一共要留多少。'],
    reserve:[['今天就能用','不能算进去'],1,'对照付款日和可取款日。'],
    goal:[['1,800 元','1,200 元'],0,'别漏掉已经存下来的 600 元。'],
    loan:[['仍会增加','总额不变'],1,'没有利息和其他费用时，只需把本金分成几份。'],
    grow:[['10,000 元','10,500 元'],0,'利息已经花掉了，看看账户还剩多少。'],
    buy:[['翻倍','不变'],1,'想一想，200 元能买几份 20 元的早餐？'],
    insured:[['没有超限','超出 2,000 元'],1,'限额计算需要同时看利息和本金。'],
    fund:[['跌 2%','跌 10%'],0,'先算 200 元跌 10% 会少多少钱，再除以总额。'],
    spread:[['各剩 900 元','第二种剩 1,000 元'],0,'这次假设所有资产一起跌，另一只基金也不例外。'],
    recovery:[['够了','还不够'],1,'这次的 50% 要乘 500 元。'],
    fees:[['不用再扣','还要再扣'],0,'核对收益数据里已包含的扣费项目。'],
    fraud:[['可以证明','还不能证明'],1,'想想冒用真实机构名称的可能。']
  };
  function check(page,c){
    const [options,right,hint]=c.check||checks[c.id];
    const box=el(page,'section','','card self-check');
    el(box,'small','换个情况，试试判断');
    el(box,'strong',c.ask);
    const choices=el(box,'div','','subjects');
    const feedback=el(box,'p');
    feedback.setAttribute('aria-live','polite');
    const buttons=options.map((label,i)=>btn(choices,label,()=>{
      buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
      feedback.textContent=i===right?'答对了。'+c.answer:'再想一下。'+hint;
    }));
  }
  function article(c,trail){
    const g=category(c),group=sections[g],index=group.indexOf(c);
    if(g===0){
      try{localStorage.setItem('life.finance.last',c.id);}catch{}
    }
    const head=el(main,'div','','row');
    if(trail){
      link(head,'‹ '+trail.label,trail.back,'link');
      el(head,'small','组合路线　'+trail.at+' / '+trail.total);
    }else{
      link(head,'‹ '+groups[g],'#field-'+g,'link');link(head,'全部通识','#explore','link');
    }
    const page=el(main,'article','','reader');
    el(page,'small',(g===0&&!trail?'第 '+(index+1)+' / '+group.length+' 课　·　':'')+c.term);
    if(g===0&&!trail){
      const progress=el(page,'progress','','chapter-progress');
      progress.max=group.length;progress.value=index+1;progress.setAttribute('aria-label','当前篇目位置');
    }
    el(page,'h1',c.title);el(page,'p',c.scene);
    const box=el(page,'section','','demo card');
    demo(box,c);
    el(page,'h2','为什么会这样？');el(page,'p',c.idea);if(c.why)el(page,'p',c.why);
    if(c.edge)el(page,'p',c.edge,'limit');if(g===4)el(page,'small','适用范围：中国大陆。仅作普法，具体情况请核对现行规定。');
    if(g===0||c.check)check(page,c);
    else {
      const d=el(page,'details','','card');el(d,'summary',c.ask);el(d,'p',c.answer);
    }
    if(g===0)el(page,'small','教学示例 · 资料核对于 2026 年 12 月');
    const ref=link(page,'延伸阅读 · '+c.source[0]+' ↗',c.source[1],'link');
    ref.target='_blank';ref.rel='noreferrer noopener';
    if(c.related)link(page,c.related[0]+' →',c.related[1],'link');
    const action=el(page,'div','','filter');
    const note=saved(c);
    btn(action,note?'看我的笔记':'收藏到知识笔记',async e=>{
      if(note){editor('note',note);return;}
      e.currentTarget.disabled=true;
      const ok=await commit([{id:crypto.randomUUID(),article:c.id,type:'note',area:'兴趣',date:day(),title:c.title,
        detail:[c.idea,c.edge,c.source.join('　')].join('\n\n'),marks:[],completed:'',cents:0,modified:0,deleted:false}]);
      if(ok)tell('已收藏，可在记录中写下自己的想法');
      else render();
    },'secondary');
    if(trail){
      const next=trail.nextId?.startsWith('life-')&&find(trail.nextId.slice(5));
      link(action,trail.next?'下一例 · '+(next?.term||trail.label):'写下这次判断 →',trail.next||trail.finish,'primary');
      link(page,'回到「'+trail.label+'」路线',trail.back,'link');
    }else{
      const next=group[index+1];
      link(action,next?'下一篇 · '+next.term:'回到专题目录',next?url(next):'#field-'+g,'primary');
    }
  }
  function show(key){
    if(key.startsWith('read-')){
      const [id,route]=key.slice(5).split('~'),c=find(id);
      if(c){article(c,window.AtlasPaths?.resolve('life-'+id,Number(route)));return;}
    }
    library(key);
  }
  return {home,show,find,catalog:cards,groups,category};
})();
