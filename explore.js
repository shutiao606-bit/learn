// Optional reading, independent of courses, scores, and daily timers.
const Explore=(()=>{
  const groups=['金融常识','心理与沟通','经济与社会','数据辨别','自然科学','艺术人文'];
  const paths=[
    'M4 20h16M6 16v-5m6 5V7m6 9v-4M4 7l7-4 6 4 4-3',
    'M20 11a8 8 0 0 1-8 8H5l1-3a8 8 0 1 1 14-5ZM8 10h8m-8 4h5',
    'M3 9h18L12 3 3 9Zm3 3v6m6-6v6m6-6v6M3 21h18',
    'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6M7 12l3-4 3 2',
    'M3 14q14 1 16-11 5 17-10 17L3 21m0 0 11-10',
    'M12 3a9 9 0 0 0 0 18q3 0 2-3t3-4c7 0 4-11-5-11ZM7 11h1m3-4h1m3 2h1'
  ];
  const cards=[
    {"id":"grow","term":"复利","title":"同样存一万元，为什么后来差距越拉越大？","scene":"假设有两笔一万元，每年按 5% 计息。甲把利息放进不生息的信封，乙把利息留在账户里。两人都没有花钱。","idea":"复利指已经得到的利息也参与下次计息。第一年两人都得 500 元。第二年，甲仍用 10,000 元算利息，乙用 10,500 元，多得 25 元。下一年，这 25 元也会参与计算。","why":"把滑块拉回第一年，再慢慢往右拖。两条金额从相同到分开，差距的来源是每次计算的本金变化。","edge":"固定利率只为演示，未计税费、通胀和波动。不能用这个例子推断某项投资能赚多少。","ask":"如果把每年的利息都花了，下一年会按多少钱计息？","answer":"假设本金不动，就仍按 10,000 元算。利息没有留下来，无法继续生息。","choices":[],"source":["美国投资者教育网站 · 复利","https://www.investor.gov/additional-resources/information/youth/teachers-classroom-resources/what-compound-interest"]},
    {"id":"buy","term":"购买力","title":"存款多了，为什么买到的东西反而少了？","scene":"去年有 100 元，一份早餐 10 元，刚好买 10 份。今年余额变成了 103 元。先猜一猜，早餐最多涨到多少钱，你还能买到原来的数量？","idea":"购买力说的是钱能换到多少东西。比较前后变化时，要把余额变化和价格变化一起考虑。把今年余额除以今年单价，就得到等值份数。","why":"在这个例子里，价格上涨 3% 正好抵消余额增长 3%。再往上调，余额虽多了，能换到的早餐却少了。","edge":"早餐只是一个例子。衡量总体物价会看许多商品和服务，一家店涨价不能直接代表整体通胀。","ask":"如果余额和价格都翻倍，购买力也会翻倍吗？","answer":"这份早餐的等值份数不变。分子和分母乘了同一个数。","choices":[],"source":["欧洲中央银行 · 名义与实际利率","https://www.ecb.europa.eu/ecb-and-you/explainers/tell-me/html/nominal_and_real_interest_rates.ok.html"]},
    {"id":"loan","term":"分期与总价","title":"每个月少还一点，真的更便宜吗？","scene":"同一笔 12,000 元的借款，按剩余本金每月计息 0.5%，每月末还相同金额。没有手续费，也不提前还款。","idea":"每月先用未还本金计算当月利息，月供中剩下的部分才减少本金。分得越久，每月要还的本金通常越少，但余额也会更久地留在那里计息。","why":"切换期限，同时看月供和总利息。第一期利息都是 60 元，哪一档在第一期还掉的本金更多？","edge":"这里固定了本金和利率。真实方案可能有首付、服务费、不同计息方式或尾款，不能只比较其中一个数字。","ask":"假设利率为零，也没有任何额外费用，延长期限还会增加总额吗？","answer":"不会。只是把同样的本金分到更多个月，说明上面增加的金额来自利息。","choices":[],"source":["美国消费者金融保护局 · 比较贷款成本","https://www.consumerfinance.gov/ask-cfpb/how-do-i-compare-auto-loan-offers-what-should-i-look-at-besides-the-monthly-payment-en-753/"]},
    {"id":"reply","term":"归因偏差","title":"朋友一直没回消息，是不重视你吗？","scene":"你发了一条对自己很重要的消息，六个小时过去，对方还没回。你第一反应是什么？","idea":"归因就是给一件事找原因。解释别人的行为时，人有时会高估性格、态度的作用，低估当时处境的限制。","why":"知道一条新情况之后，哪些判断值得改？把“六小时没回”和“他不在乎我”分开，前者是观察，后者需要更多信息。","edge":"考虑情境不等于接受反复失约。长期模式、具体约定和这件事给你的感受都值得重视。","ask":"想问清楚又不替对方下结论，可以怎么说？","answer":"“我今天一直没等到回复，有点着急。你现在方便聊吗？”先说观察和感受，再问对方的情况。","choices":[["只看消息","已发出 6 小时 · 未回复","事情到这里为止。你还不知道对方看没看到，也不知道他当时能不能回复。"],["补一条背景","对方刚结束一场不能带手机的活动","这提供了另一个解释。你仍然可以说出等待给你的影响。"]],"source":["OpenStax 心理学 · 社会归因","https://openstax.org/books/psychology-2e/pages/12-1-what-is-social-psychology"]},
    {"id":"listen","term":"主动倾听","title":"朋友说很累，为什么越给建议越聊不下去？","scene":"朋友说：“这周每天都在加班，回家还要处理一大堆事。”你想帮忙，但还不知道他现在需要什么。","idea":"主动倾听的一种方法是用自己的话简短复述，再请对方纠正。这样对方有机会告诉你哪里听对了，哪里想偏了。","why":"比较两种回应给下一句话留下的空间。对方明确想一起想办法时，具体建议也可能很受欢迎。","edge":"这两句是沟通示例。没有一句话能保证别人感到被理解，关键是听对方接下来怎么回应。","ask":"如果朋友纠正你：“其实我最难受的是没人分担”，下一句呢？","answer":"可以接着说：“原来你希望有人一起扛。你想先聊聊，还是一起看看哪件事可以分出去？”","choices":[["马上出主意","“你试试早点睡，把事情排个优先级。”","建议针对作息和安排。对方如果在意的是孤立无援，你可能还没问到关键。"],["先确认意思","“听起来连回家也歇不下来，我理解得对吗？”","先把听到的内容交回去核对，给对方补充或纠正的机会。"]],"source":["加州大学伯克利分校 · 主动倾听","https://ggia.berkeley.edu/practice/Active_listening"]},
    {"id":"crowd","term":"从众与判断","title":"大家都说好吃，你还会给几分？","scene":"聚餐后，第一位朋友给新餐厅打了满分，其他人也纷纷点头。你原本觉得菜有点咸。","idea":"当多数人的看法影响了自己的判断或表达，就可能出现从众。有时我们相信别人掌握更多信息，有时只是不想显得扫兴。","why":"先各自写下一个具体感受，再讨论，会保留第一轮判断。此后仍然可以根据别人补充的证据改变想法。","edge":"意见相同不代表一定从众。大家也可能确实有相近口味。这里的餐厅情景只是类比。","ask":"在团队选方案时，怎样知道大家是否真的意见相同？","answer":"先分别写下选择和理由，再一起展示。比较理由比只数赞成票多一层信息。","choices":[["轮流公开说","第一位说“满分”，再轮到你","你听到了别人的判断，也能预见自己表达不同看法时的气氛。"],["各自先写下","大家先记下一句话，再同时亮出来","第一轮不会听到其他人的答案，更容易看见原来就存在的分歧。"]],"source":["OpenStax 心理学 · 从众","https://openstax.org/books/psychology-2e/pages/12-4-conformity-compliance-and-obedience"]},
    {"id":"time","term":"机会成本","title":"免费的周末活动，为什么也有成本？","scene":"周六下午有三个互斥安排，去免费展览、和朋友爬山、在家休息。你选择了看展。","idea":"机会成本是因为做了一个选择而放弃的最佳可行替代方案的价值。时间只能用一次，所以要比较你真正会去做的下一件事。","why":"票价都一样，周六的机会成本却会随可选安排改变。关键在于没去看展时，哪一个选择最有价值。","edge":"如果能上午爬山、下午看展，两者就不是完全互斥的选项。先说清时间和现实限制。","ask":"没去爬山又没在家休息，要把两份遗憾都加起来吗？","answer":"若只能三选一，放弃的是最好的那个备选。把不能同时做的事情全部相加，会夸大代价。","choices":[["朋友有空","第二选择是一起爬山","看展占掉了和朋友一起爬山的机会，这个周末它比休息更珍贵。"],["临时下雨封山","爬山不可行，第二选择变成休息","不可行的方案退出比较。看展的时间代价变成那段本可以用来休息的时间。"]],"source":["圣路易斯联储 · 机会成本","https://www.stlouisfed.org/open-vault/2020/january/real-life-examples-opportunity-cost"]},
    {"id":"ticket","term":"沉没成本","title":"电影不好看，票买了就必须看完吗？","scene":"花 60 元买票，看到一半发现自己完全不喜欢。现在还有一个小时，离开或坐下都不退钱。","idea":"已经发生且无法收回的投入叫沉没成本。比较接下来的两个选项时，两边都有这 60 元。真正不同的是未来这一小时怎么过。","why":"如果新条件让一部分钱可以拿回来，那部分就重新成为选择的后果。先区分已经没法改变的部分和仍能改变的部分。","edge":"继续看可能有自己的理由，例如期待结尾、陪同伴看完。单凭留下这个动作，不能判断别人犯了错。","ask":"坚持一个爱好很久之后，怎样决定要不要继续？","answer":"可以问自己：“从今天开始，再花下个月的时间，我能得到什么，又会错过什么？”","choices":[["不能退款","留下或离开，都已支出 60 元","这笔钱不能区分两个选项。可以比较结尾的期待和别的活动。"],["现在可退 20 元","留下支出 60 元，离开净支出 40 元","现在离开可以得到 20 元。这 20 元应该纳入比较，剩下的 40 元仍无法收回。"]],"source":["The Decision Lab · 沉没成本","https://thedecisionlab.com/biases/the-sunk-cost-fallacy"]},
    {"id":"noise","term":"外部性","title":"一场免费的露天演出，谁还承担了成本？","scene":"一场露天演出让观众很开心，隔壁住户却被音响吵得没法休息。住户没有买票，也没参与约定。","idea":"当一个决定给没有参与这笔交易的人带来额外好处或成本，且影响没有充分反映在价格里，经济学称它为外部性。","why":"把参与者和旁人分开列，就能看到价格之外的影响。同一件事也可能同时产生正面和负面影响。","edge":"识别影响只是第一步。判断是否值得办、如何安排，还需要知道影响范围、持续时间和替代方案。","ask":"若把结束时间提前一小时，谁的处境可能变化？","answer":"住户受到的晚间影响可能变小，观众和主办方也要调整安排。可以逐方检查，而不只看售票数。","choices":[["只看现场","主办方、表演者和观众","这张表里只有直接参与者。即使人人满意，也还缺了周围居民的视角。"],["再看街区","周围居民和路过的行人","有人受到噪声干扰，也有人偶然欣赏到音乐。把这两种感受都放进讨论。"]],"source":["国际货币基金组织 · 外部性","https://www.imf.org/en/publications/fandd/issues/series/back-to-basics/externalities"]},
    {"id":"middle","term":"平均数与中位数","title":"平均工资涨了，为什么四个人都没涨薪？","scene":"假设一个五人小组月薪依次为 4,000、5,000、6,000、7,000 和 8,000 元。现在只有最高薪的那个人涨薪。","idea":"平均数把五人的钱合在一起再平分。中位数先排队，取正中间那个人的数值。这两个指标回答的是不同问题。","why":"试着把最高薪拉到 28,000 元。总额多了两万元，五人平均数增加 4,000 元，排第三的人依然拿 6,000 元。","edge":"中位数也不能代表每个人。要判断普遍涨薪，还需逐个对照同一批人涨薪前后的变化。","ask":"只知道平均值从 6,000 涨到 10,000，能说多数人涨薪了吗？","answer":"不能。刚才只有一人涨薪也能得到同样结果。","choices":[],"source":["美国国家标准与技术研究院 · 集中趋势","https://www.itl.nist.gov/div898/handbook/eda/section3/eda351.htm"]},
    {"id":"axis","term":"图表的起点","title":"两根柱子差了一倍，销量也翻倍了吗？","scene":"一家小店上周卖了 98 杯咖啡，这周卖了 100 杯。两张图使用完全相同的数据，观察柱子有多长。","idea":"柱状图靠长度表示数量。如果把起点设成 96，柱子实际画的是 2 和 4。这样看起来第二根是第一根的两倍。","why":"把起点换为零，再读一次标签。增长率是多卖的 2 杯除以上周的 98 杯，约 2.04%。","edge":"这里谈的是用柱子长度比较总量。展示小幅波动的折线图可以有不同起点，但要清楚标注范围。","ask":"要比较两家店各自增加了几杯，该怎么画？","answer":"可以改画变化量，标签写清“新增杯数”，以零为起点。","choices":[],"source":["英国国家统计局 · 坐标轴","https://service-manual.ons.gov.uk/data-visualisation/guidance/axes-and-gridlines"]},
    {"id":"survey","term":"抽样与代表性","title":"问了一千人，结论就能代表全校吗？","scene":"食堂想知道全校学生是否喜欢夜宵，晚上十点在夜宵窗口发问卷。一千人里有九百人表示喜欢。","idea":"样本是实际问到的人，总体是想了解的全部人。只问来买夜宵的人，会系统性地漏掉不来的人。人数增加，选人的偏差仍可能存在。","why":"先问谁有机会被选中，再问一共收到了多少份。换个抽样办法，结果可能不同。","edge":"即使随机邀请，也要留意哪些人没有回答，以及问题的问法是否引导答案。","ask":"这份问卷能不能对食堂有用？","answer":"能。它可以帮助理解当时愿意回答的顾客，但别把这个比例直接写成全校偏好。","choices":[["夜宵窗口","900 / 1,000 人喜欢","这里聚集了已经来买夜宵的人。很少吃夜宵的同学很可能没有被问到。"],["从全校名单随机邀请","先让全校同学都有被抽中的机会","这能改善覆盖面。还要看实际回复的人是否集中在特定群体，不能提前假设结果。"]],"source":["国家统计局 · 抽样调查","https://www.stats.gov.cn/zs/tjws/tjdc/202301/t20230101_1903786.html"]},
    {"id":"moon","term":"月相","title":"弯弯的月牙，是地球挡住了阳光吗？","scene":"同一个月亮，有时像圆盘，有时只剩一弯。想象你站在地球上，看一个被远处台灯照亮的球。","idea":"通常太阳照亮月球约一半。月球绕地球运行时，朝着我们的那一面与被照亮的半球重合多少，决定我们看到多大的亮面。","why":"切换月相，比较同样大小的圆里亮的部分。上弦月看见半个亮圆，不代表太阳只照亮了整个月球的四分之一。","edge":"地球的影子落到月球上是月食。这里画的是月相示意，亮面朝向会随观察地点和时间改变。","ask":"满月时，月球背面也同时被太阳照亮吗？","answer":"大部分背面处在夜晚。随着月球继续运行，背面同样会迎来白天。","choices":[],"source":["美国航天局 · 月相","https://science.nasa.gov/moon/moon-phases/"]},
    {"id":"season","term":"地轴倾斜","title":"银川过冬时，为什么悉尼却在过夏天？","scene":"两个城市在同一颗地球上，几乎同时处在同样的日地距离，却迎来相反的季节。","idea":"地球自转轴相对公转轨道面的垂线有倾角。绕太阳运行时，地轴在一年中大体朝向同一方向。倾向太阳的半球通常白昼更长，阳光也更直射。","why":"把一束光想成手电筒的光斑。斜着照时，能量铺在更大的面积上。再加上白天长短不同，两边一天得到的太阳能会有差别。","edge":"季节解释的是大尺度变化。某天冷暖还受天气、海拔和海洋等因素影响。","ask":"如果只用离太阳远近解释季节，哪条观察说不通？","answer":"同一时刻南北半球季节相反。地球整体的日地距离无法单独解释这件事。","choices":[["六月前后","银川白昼较长，悉尼白昼较短","北半球倾向太阳。北半球进入夏季，南半球进入冬季。"],["十二月前后","银川白昼较短，悉尼白昼较长","南半球倾向太阳。两地昼长的关系反过来。"]],"source":["美国航天局 · 季节","https://spaceplace.nasa.gov/seasons/en/"]},
    {"id":"sky","term":"光的散射","title":"白天的天空是蓝色，晚霞为什么偏红？","scene":"太阳光看上去接近白色，里面混合了不同波长的光。空气分子会把部分光改变方向，这个过程叫散射。","idea":"较短波长的蓝光比红光更容易被空气分子散射。白天从天空各个方向进入眼睛的散射光里，蓝光很显眼。","why":"日落时，阳光斜穿大气，经过的路更长。较多蓝光已经散向其他方向，沿原方向传来的光就更偏橙红。","edge":"这幅配色图只演示变化趋势。实际晚霞还受云、尘埃等影响，不能只看颜色就判断空气质量。","ask":"白天看蓝天和日落看橙红色的天边，关注的是同一束光吗？","answer":"前者关注从别的方向散射过来的光，后者还要考虑长距离传播后剩下的光。区分光走的路线，就能把两种颜色连起来。","choices":[],"source":["美国航天局 · 天空的颜色","https://spaceplace.nasa.gov/blue-sky/en/"]},
    {"id":"scroll","term":"手卷的时间感","title":"为什么一幅中国手卷要慢慢展开？","scene":"如果你把一幅长卷当作手机里的横幅，一眼扫过去，就会错过一种特别的观看方式。","idea":"传统手卷通常从右往左逐段展开。看过的部分逐渐收起，新的部分才出现。你得带着对上一段的记忆，理解下一段与它的关系。","why":"试试下方原创小景。先看右侧渡口，再向左展开。对比最后的全景，想想自己何时才发现远处还有一座桥。","edge":"这是观看方式的示意。中国画也有立轴、册页等形式，不都按手卷的方式观看。","ask":"为什么有人把看手卷比作散步？","answer":"你能控制速度，遇到有趣的地方停下来。画面的先后次序和观看的时间一起构成体验。","choices":[],"source":["大都会艺术博物馆 · 中国手卷","https://www.metmuseum.org/essays/chinese-handscrolls"]},
    {"id":"light","term":"印象派与光","title":"画里的水面，为什么近看只是一堆色块？","scene":"试着想象傍晚的湖面。每道波纹都在动，如果要把每条边界描得很准，光线可能早就变了。","idea":"许多印象派画家关注短暂的光色变化。他们使用短而分离的笔触，让冷暖色并置。远看时，相邻笔触会一起构成水面闪动的感觉。","why":"切换下面这组原创色块的观察距离。留意金色短线在一起时，怎样让你感觉到一条反光带。","edge":"看似随意的笔触也可以来自精心安排的构图。仅凭笔触短，不能确认一幅画的流派。","ask":"下次站在一幅画前，可以带着什么问题看？","answer":"先远看哪里最亮，再靠近看亮处用了哪几种颜色。看看明暗和冷暖分别起了什么作用。","choices":[],"source":["大都会艺术博物馆 · 印象派","https://www.metmuseum.org/essays/impressionism-art-and-modernity"]},
    {"id":"inscription","term":"诗书画","title":"古画上的字，会不会挡住风景？","scene":"一幅画，远山下有一条小船，大片天空留白。试着给它加上两种不同的题句。","idea":"在一些中国文人画里，诗、书法与绘画共同构成作品。题句引导你联想画外的时间与心情，字的形状和位置也参与画面布局。","why":"下面两句都是为这个例子写的。画面不变，文字却可能让你想象出不同的来路和去处。","edge":"画上文字还可能是后来收藏者或观者的题跋。解读前应先核对谁写的、何时写的。","ask":"题字为什么值得单独看一遍？","answer":"它既传递语言含义，也像线条和色块一样安排疏密。可以分两遍看，一遍读文字，一遍只看它在画中的位置。","choices":[["读第一句","“船过青山，归来恰好。”","你也许会注意靠岸的方向，把小舟看成归家的人。"],["读第二句","“江面起风，前路还长。”","同一条船又可能像刚刚出发。两种解释都需要结合原画和真实落款来检验。"]],"source":["大都会艺术博物馆 · 中国绘画","https://www.metmuseum.org/essays/chinese-painting"]}
  ];
  const category=c=>Math.floor(cards.indexOf(c)/3);
  const url=c=>'#read-'+c.id;
  const find=id=>cards.find(c=>c.id===id);
  const featured=()=>{const n=Math.floor(Date.parse(day())/86400000);return cards[(n%6)*3+Math.floor(n/6)%3];};
  const saved=c=>active().find(r=>r.article===c.id);
  let alternate=null;
  function home(){
    const c=alternate||featured();
    const hero=el(main,'section','','hero feature');
    const top=el(hero,'div','','row');
    el(top,'p',Number(day().slice(5,7))+' 月 '+Number(day().slice(8))+' 日　·　'+groups[category(c)]);
    btn(top,'换一篇 ↻',()=>{
      alternate=cards[(cards.indexOf(c)+7)%cards.length];render();
    },'swap');
    el(hero,'h1',c.title);
    link(hero,'读一读　→',url(c),'read-now');
    const bar=heading('生活通识','全部 18 篇',()=>location.hash='explore');
    bar.classList.add('shelf-head');
    const tiles=el(main,'div','','shelf');
    groups.forEach((title,i)=>{
      const a=link(tiles,title,'#field-'+i);
      symbols['field'+i]=paths[i];icon(a,'field'+i);
    });
  }
  function library(key){
    const g=groups.findIndex((name,i)=>key==='field-'+i);
    const title=g>=0?groups[g]:key==='saved'?'我的收藏':'生活通识';
    heading(title,'回到今天',()=>location.hash='today');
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
    if(c.id==='grow')range(box,'存多少年？',1,30,1,10,(o,n)=>{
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
    else if(c.id==='moon')switcher(box,['新月','上弦月','满月','下弦月'],(o,i)=>{
      const shape=['','<path d="M160 15a50 50 0 0 1 0 100Z"/>','<circle cx="160" cy="65" r="50"/>','<path d="M160 15a50 50 0 0 0 0 100Z"/>'][i];
      figure(o,'<rect width="320" height="130" rx="16" fill="#19283e"/><circle cx="160" cy="65" r="50" fill="#35455c"/><g fill="#ffe9ae">'+shape+'</g>','月球可见圆面亮区示意');
      el(o,'p',['亮面朝向背离地球的一侧，通常看不见。','可见圆面的一半亮着，接下来亮面增大。','亮面几乎全部朝向地球。','又只见一半亮面，这一次亮面正在缩小。'][i]);
    });
    else if(c.id==='sky')switcher(box,['太阳高时','接近日落'],(o,i)=>{
      const x=i?35:229,y=i?78:25;
      const sky=i?'#d97552':'#629cd4';
      figure(o,'<rect width="320" height="130" fill="'+sky+'" rx="12"/><path d="M0 110Q140 90 320 107V130H0Z" fill="#234853"/><path d="M'+x+' '+y+'L244 98" stroke="#ffe8a2" stroke-width="4" stroke-dasharray="7 3"/><circle cx="'+x+'" cy="'+y+'" r="15" fill="#fff3bc"/><circle cx="244" cy="98" r="5" fill="white"/>','阳光到达地面的路径长短示意');
      el(o,'p',i?'接近日落，光线斜穿更长一段大气。':'太阳较高时，阳光穿过大气的路相对短。');
    });
    else if(c.id==='scroll')switcher(box,['渡口','江心','山桥','全景'],(o,i)=>{
      const scene='<path fill="#aec1aa" d="M0 75 40 17 80 66 119 34 158 77 194 46 232 79 289 26 320 76Z"/><path fill="#628c82" d="M0 49 55 71 99 59 180 83 232 60 320 70V84H0Z"/><path stroke="#669589" d="M28 105h60m49 7h51m-80-14h41m105 5h48"/><path fill="#624730" d="M146 89h36l-7 6h-23zM163 67v20h15zM270 84h50v6h-50zM284 70h4v33h-4Z"/><path d="M0 89Q45 29 94 89" stroke="#614f3f" stroke-width="5" fill="none"/>';
      figure(o,'<rect width="320" height="130" fill="#f5e9cc"/><g transform="'+(i===3?'scale(1)':'translate('+(-640+320*i)+' -65) scale(3 2)')+'">'+scene+'</g>','从右往左展开的渡口、小舟和山桥');
      el(o,'p',['从右端的渡口出发，还看不见桥。','展开中段，一只小船进入视野。','展开左端，才出现山桥。','把三段连起来，比较一眼看完和逐段展开的体验。'][i]);
    });
    else if(c.id==='light')switcher(box,['看近处','退后看'],(o,i)=>{
      let strokes='';
      for(let n=0;n<340;n++){
        const x=(n*139)%320,y=(n*61)%130;
        const warm=Math.abs(x-145)<(15+y*.3)&&n%3;
        strokes+='<path d="M'+x+' '+y+'l'+(9+n%15)+' '+(n%5-2)+'" stroke="'+(warm?['#f4d584','#eda865','#ffedbb'][n%3]:['#639599','#416781','#a0b8c0','#c1bfdc'][n%4])+'" stroke-width="4"/>';
      }
      figure(o,'<rect width="320" height="130" fill="#446579"/><g transform="'+(i?'scale(1)':'translate(-302 -126) scale(3)')+'">'+strokes+'</g>','同一片水面的局部和全景');
      el(o,'p',i?'金色笔触连成水上的反光。':'一条一条看，颜色和方向并不完全一样。');
    });
    else switcher(box,c.choices.map(x=>x[0]),(o,i)=>{
      const [,title,description]=c.choices[i];
      el(o,'b',title);el(o,'p',description);
    });
  }
  function article(c){
    const g=category(c);
    const head=el(main,'div','','row');
    link(head,'‹ '+groups[g],'#field-'+g,'link');link(head,'全部通识','#explore','link');
    const page=el(main,'article','','reader');
    el(page,'small',c.term+'　·　随手读');
    el(page,'h1',c.title);el(page,'p',c.scene);
    const box=el(page,'section','','demo card');
    demo(box,c);
    el(page,'h2','为什么会这样？');el(page,'p',c.idea);el(page,'p',c.why);
    el(page,'p',c.edge,'limit');
    const d=el(page,'details','','card');el(d,'summary',c.ask);el(d,'p',c.answer);
    const ref=link(page,'延伸阅读 · '+c.source[0]+' ↗',c.source[1],'link');
    ref.target='_blank';ref.rel='noreferrer noopener';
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
    const next=cards[g*3+(cards.indexOf(c)+1)%3];
    link(action,'同主题下一篇',url(next),'primary');
  }
  function show(key){
    if(key.startsWith('read-')){
      const c=find(key.slice(5));if(c){article(c);return;}
    }
    library(key);
  }
  return {home,show,find};
})();
