// 语境英语 · 核心词库、科学记忆法、地道口语表达与情景对话库（100% 离线可用）
window.EnglishBank = (function () {
  const PACK_VERSION = '2026.12.25-v1';

  const VOCAB_CATEGORIES = {
    smart: { name: '今日智能复习（艾宾浩斯优先）', short: '智能复习' },
    cet4: { name: '大一首战 · 四级核心 (CET-4)', short: '四级核心' },
    cet6: { name: '稳步冲刺 · 六级进阶 (CET-6)', short: '六级进阶' },
    daily: { name: '校园与日常口语高频', short: '日常口语' },
    media: { name: '美剧影视地道表达', short: '美剧地道' },
    confusable: { name: '四六级易混词辨析', short: '易混辨析' }
  };

  const WORDS = [
    // ==================== 1. 核心高频 (core) ====================
    {
      id: 'w-procrastinate',
      word: 'procrastinate',
      phoneticUS: '/prəˈkræstɪneɪt/',
      phoneticUK: '/prəˈkræstɪneɪt/',
      pos: 'v.',
      meaning: '拖延；耽搁',
      category: 'cet4',
      level: '高频',
      etymology: {
        parts: 'pro- (向前) + crastin- (明天) + -ate (动词后缀)',
        explain: '把事情一直“向前推到明天”做 → 拖延。',
        family: ['procrastination (n. 拖延症)', 'procrastinator (n. 拖延者)']
      },
      mnemonic: '画面联想：Pro（专业级）+ crastin（谐音“快死停”）→ 专业拖延症，不到死线“快死”绝不启动！',
      collocations: [
        { en: 'procrastinate on a project', zh: '拖延一个项目' },
        { en: 'stop procrastinating', zh: '别再拖延了' },
        { en: 'chronic procrastination', zh: '习惯性拖延症' }
      ],
      examples: [
        { en: 'I always procrastinate when I have to write a long report.', zh: '一到要写长报告的时候，我就忍不住拖延。' },
        { en: 'Stop procrastinating and just finish the first five minutes.', zh: '别拖了，先动手做完前五分钟再说。' }
      ],
      confusable: '辨析：postpone / delay 指“主动决定推迟（如会议改期）”；procrastinate 专指“明知该做却因懒散或焦虑而磨蹭拖延”。'
    },
    {
      id: 'w-ubiquitous',
      word: 'ubiquitous',
      phoneticUS: '/juːˈbɪkwɪtəs/',
      phoneticUK: '/juːˈbɪkwɪtəs/',
      pos: 'adj.',
      meaning: '无处不在的；到处都是的',
      category: 'cet4',
      level: '进阶',
      etymology: {
        parts: 'ubique (拉丁语：到处) + -ous (形容词后缀)',
        explain: '字面即“遍及各处的”，常用来形容手机、咖啡馆、二维码等无所不在的事物。',
        family: ['ubiquity (n. 无处不在)', 'ubiquitously (adv. 普遍地)']
      },
      mnemonic: '谐音联想：“优必快特死” → 像便利店和 Wi-Fi 一样“到处都是”，想躲都躲不掉。或者记“U-bi-quit”：你（U）去哪都（bi）退不掉（quit）→ 无处不在！',
      collocations: [
        { en: 'become ubiquitous', zh: '变得随处可见' },
        { en: 'ubiquitous smartphones', zh: '无处不在的智能手机' },
        { en: 'ubiquitous presence', zh: '到处可见的身影' }
      ],
      examples: [
        { en: 'QR codes have become ubiquitous in daily life.', zh: '二维码在日常生活中已经无处不在。' },
        { en: 'Coffee shops are ubiquitous on almost every street corner here.', zh: '这儿几乎每个街角都有咖啡店。' }
      ],
      confusable: '辨析：common 只表示“常见”；ubiquitous 程度更强，强调“几乎抬头低头哪哪都是”。'
    },
    {
      id: 'w-resilient',
      word: 'resilient',
      phoneticUS: '/rɪˈzɪliənt/',
      phoneticUK: '/rɪˈzɪliənt/',
      pos: 'adj.',
      meaning: '有韧性的；能迅速恢复元气的',
      category: 'cet4',
      level: '高频',
      etymology: {
        parts: 're- (回) + sil- (跳，来自 salire) + -ient (形容词)',
        explain: '被压下去之后能“弹跳回来”的 → 有弹性的、抗打击恢复力强的。',
        family: ['resilience (n. 韧性；复原力)', 'resiliently (adv. 坚韧地)']
      },
      mnemonic: '画面联想：弹簧被踩扁后 re（再次）弹起 → 真正打不倒的人，摔倒后能迅速反弹！',
      collocations: [
        { en: 'emotionally resilient', zh: '心理韧性强的' },
        { en: 'build resilience', zh: '培养抗挫力' },
        { en: 'a resilient economy', zh: '富有韧性的经济' }
      ],
      examples: [
        { en: 'Kids are often much more resilient than adults think.', zh: '孩子的复原力往往比大人想象的要强得多。' },
        { en: 'A resilient mindset helps you bounce back from failure.', zh: '有韧性的心态能帮你从失败中快速振作。' }
      ],
      confusable: '辨析：tough 侧重“硬扛、皮实”；resilient 侧重“受伤/受挫后能灵活复原、越挫越勇”。'
    },
    {
      id: 'w-ambiguous',
      word: 'ambiguous',
      phoneticUS: '/æmˈbɪɡjuəs/',
      phoneticUK: '/æmˈbɪɡjuəs/',
      pos: 'adj.',
      meaning: '模棱两可的；含糊不清的',
      category: 'cet4',
      level: '高频',
      etymology: {
        parts: 'ambi- (两面，双) + ag- (走、驱使) + -uous',
        explain: '往“两边”都可以走、两边都能解释得通 → 含糊其辞、模棱两可。',
        family: ['ambiguity (n. 歧义；模棱两可)', 'unambiguous (adj. 毫不含糊的)']
      },
      mnemonic: '拆解记忆：ambi- 表示“双/两”（联想 amphibian 两栖动物）→ 一句话有两种解读，让人猜不透！',
      collocations: [
        { en: 'an ambiguous answer', zh: '模棱两可的回答' },
        { en: 'ambiguous ending', zh: '开放式/含糊的结局' },
        { en: 'avoid ambiguity', zh: '避免歧义' }
      ],
      examples: [
        { en: 'His reply was deliberately ambiguous, so I still do not know if he agrees.', zh: '他的回复故意含糊其辞，所以我还是不知道他同不同意。' },
        { en: 'The movie ends on an ambiguous note.', zh: '这部电影留了一个意味深长的开放式结局。' }
      ],
      confusable: '辨析：vague 指“模糊、不够具体（如模糊记忆）”；ambiguous 指“存在两种以上解读、容易产生歧义”。'
    },
    {
      id: 'w-inevitable',
      word: 'inevitable',
      phoneticUS: '/ɪnˈevɪtəbl/',
      phoneticUK: '/ɪnˈevɪtəbl/',
      pos: 'adj.',
      meaning: '不可避免的；必然发生的',
      category: 'cet4',
      level: '高频',
      etymology: {
        parts: 'in- (不) + e- (出) + vit- (躲避) + -able (能…的)',
        explain: '无法逃避出去的 → 必然发生的、注定的。',
        family: ['inevitably (adv. 不可避免地)', 'inevitability (n. 必然性)']
      },
      mnemonic: '趣味拆词：in（不）+ evit（谐音“一味逃”）+ able（能）→ 一味逃也逃不掉的 → 不可避免的！',
      collocations: [
        { en: 'an inevitable result', zh: '必然的结果' },
        { en: 'seem inevitable', zh: '似乎在所难免' },
        { en: 'accept the inevitable', zh: '接受无法改变的现实' }
      ],
      examples: [
        { en: 'Mistakes are an inevitable part of learning a new language.', zh: '犯错是学习一门新语言不可避免的一部分。' },
        { en: 'With so many cars on the road, traffic jams are inevitable.', zh: '路上车这么多，堵车是必然的。' }
      ],
      confusable: '辨析：unavoidable 偏日常口语“没法避免”；inevitable 更具“命中注定、大势所趋”的书面与强调感。'
    },
    {
      id: 'w-pragmatic',
      word: 'pragmatic',
      phoneticUS: '/præɡˈmætɪk/',
      phoneticUK: '/præɡˈmætɪk/',
      pos: 'adj.',
      meaning: '务实的；讲究实效的',
      category: 'cet4',
      level: '进阶',
      etymology: {
        parts: 'pragma (希腊语：实际行动、事务) + -tic (形容词)',
        explain: '以实际行动和结果为核心，而不空谈理论的 → 务实的。',
        family: ['pragmatism (n. 实用主义)', 'pragmatist (n. 务实派)']
      },
      mnemonic: '词形联想：跟 practice（实践）长得很像（都是 pra- 开头）→ 看重实践与落地，不画大饼！',
      collocations: [
        { en: 'a pragmatic approach', zh: '务实的方法' },
        { en: 'pragmatic solution', zh: '切实可行的解决方案' },
        { en: 'stay pragmatic', zh: '保持务实' }
      ],
      examples: [
        { en: 'We need a pragmatic solution that works within our budget.', zh: '我们需要一个在预算内切实可行的方案。' },
        { en: 'She is very pragmatic and focuses on what can actually be done today.', zh: '她非常务实，只关注今天真正能落地的事情。' }
      ],
      confusable: '辨析：practical 指事物“实用好用”（如 practical tool）；pragmatic 多指人或决策“务实、不理想主义”。'
    },
    {
      id: 'w-eloquent',
      word: 'eloquent',
      phoneticUS: '/ˈeləkwənt/',
      phoneticUK: '/ˈeləkwənt/',
      pos: 'adj.',
      meaning: '雄辩的；口才流利的；富有表现力的',
      category: 'cet4',
      level: '进阶',
      etymology: {
        parts: 'e- (出) + loqu- (说话) + -ent (形容词)',
        explain: '话语如泉水般顺畅“说出来” → 出口成章、口才极佳。',
        family: ['eloquence (n. 口才；雄辩)', 'colloquial (adj. 口语的)']
      },
      mnemonic: '词根串联：loqu- = 说话（记住它就串起 eloquent 雄辩、colloquial 口语化的、soliloquy 独白）！',
      collocations: [
        { en: 'an eloquent speaker', zh: '口才出众的演讲者' },
        { en: 'eloquent speech', zh: '极具感染力的演讲' },
        { en: 'eloquent silence', zh: '此时无声胜有声' }
      ],
      examples: [
        { en: 'She gave an eloquent speech that moved the entire audience.', zh: '她发表了一场极富感染力的演讲，打动了全场听众。' },
        { en: 'You do not need big words to be eloquent; clarity matters more.', zh: '好口才不需要堆砌生僻词，表达清晰更重要。' }
      ],
      confusable: '辨析：fluent 指语言“流利不卡顿”；eloquent 更高一级，指不仅流利而且“有文采、有说服力”。'
    },
    {
      id: 'w-meticulous',
      word: 'meticulous',
      phoneticUS: '/məˈtɪkjələs/',
      phoneticUK: '/məˈtɪkjələs/',
      pos: 'adj.',
      meaning: '一丝不苟的；极其细致的',
      category: 'cet4',
      level: '进阶',
      etymology: {
        parts: 'metus (拉丁语：害怕出错) + -iculous',
        explain: '因为“生怕漏掉任何细节”而反复核对 → 一丝不苟、精益求精。',
        family: ['meticulously (adv. 极其细致地)', 'meticulousness (n. 严谨)']
      },
      mnemonic: '谐音画面：“每踢哭了死” → 每一脚（每一步）都要反复挑剔检查到极致，一丝不苟！',
      collocations: [
        { en: 'meticulous attention to detail', zh: '对细节一丝不苟的关注' },
        { en: 'meticulous planning', zh: '周密细致的策划' },
        { en: 'meticulously crafted', zh: '精雕细琢的' }
      ],
      examples: [
        { en: 'He keeps meticulous notes of every experiment he runs.', zh: '他对每一次实验都做了极其详尽的笔记。' },
        { en: 'Her meticulous preparation paid off during the presentation.', zh: '她一丝不苟的准备在汇报时得到了回报。' }
      ],
      confusable: '辨析：careful 是一般的“小心”；meticulous 是褒义强词，强调“对细微之处极度严谨”。'
    },
    {
      id: 'w-catalyst',
      word: 'catalyst',
      phoneticUS: '/ˈkætəlɪst/',
      phoneticUK: '/ˈkætəlɪst/',
      pos: 'n.',
      meaning: '催化剂；促成变化的因素',
      category: 'cet4',
      level: '高频',
      etymology: {
        parts: 'cata- (向下/彻底) + lys- (松开、分解，同 analyze)',
        explain: '化学里加速反应的“催化剂”，引申为推动变革的关键导火索。',
        family: ['catalyze (v. 催化；促使)', 'catalytic (adj. 催化的)']
      },
      mnemonic: '画面联想：cat（猫）+ a list（清单）→ 一只猫冲进房间打翻了清单，瞬间引发连锁反应（催化剂）！',
      collocations: [
        { en: 'act as a catalyst for', zh: '成为……的催化剂' },
        { en: 'catalyst for change', zh: '变革的催化剂' },
        { en: 'serve as a catalyst', zh: '起到催化推动作用' }
      ],
      examples: [
        { en: 'That trip abroad was the catalyst for my decision to master English.', zh: '那次出国旅行成了我下定决心学好英语的催化剂。' },
        { en: 'New AI tools are acting as a catalyst for faster learning.', zh: '新的人工智能工具正在加速人们的学习进程。' }
      ],
      confusable: '辨析：trigger 多指瞬间触发（如触发警报或情绪）；catalyst 侧重持续“加速促成重大改变”。'
    },
    {
      id: 'w-dilemma',
      word: 'dilemma',
      phoneticUS: '/dɪˈlemə/',
      phoneticUK: '/daɪˈlemə/',
      pos: 'n.',
      meaning: '进退两难的困境；左右为难',
      category: 'cet4',
      level: '高频',
      etymology: {
        parts: 'di- (二，双) + lemma (前提、论题)',
        explain: '面对“两个”都不容易选的前提条件 → 左右为难的困境。',
        family: ['moral dilemma (道德困境)', 'in a dilemma (陷入两难)']
      },
      mnemonic: '谐音记忆：“弟来嘛” → 弟弟发消息问“来不来嘛”，去吧没钱，不去吧伤感情，真让人进退两难！',
      collocations: [
        { en: 'face a dilemma', zh: '面临两难选择' },
        { en: 'in a dilemma', zh: '处于进退两难之中' },
        { en: 'ethical dilemma', zh: '伦理困境' }
      ],
      examples: [
        { en: 'I am in a dilemma: should I take the higher-paying job or stay close to family?', zh: '我左右为难：是选高薪工作，还是留在家人身边？' },
        { en: 'Every student faces the dilemma of balancing study and rest.', zh: '每个学生都面临平衡学习与休息的两难。' }
      ],
      confusable: '辨析：problem 是广义“问题”；dilemma 必须是“二选一且各有代价的两难处境”。'
    },
    {
      id: 'w-fluctuate',
      word: 'fluctuate',
      phoneticUS: '/ˈflʌktʃueɪt/',
      phoneticUK: '/ˈflʌktʃueɪt/',
      pos: 'v.',
      meaning: '波动；起伏不定',
      category: 'cet4',
      level: '高频',
      etymology: {
        parts: 'fluctu- (波浪，来自 flu- 流动) + -ate (动词)',
        explain: '像海浪一样忽高忽低地“流动起伏” → 波动。',
        family: ['fluctuation (n. 波动)', 'fluent (adj. 流利的，同词根 flu-)']
      },
      mnemonic: '词根联想：flu- = 流动（fluid 流体、fluent 流利、influence 流入影响）→ 像波浪一样上下起伏！',
      collocations: [
        { en: 'fluctuate wildly', zh: '剧烈波动' },
        { en: 'fluctuate between A and B', zh: '在 A 与 B 之间浮动' },
        { en: 'price fluctuations', zh: '价格波动' }
      ],
      examples: [
        { en: 'Flight prices fluctuate dramatically during the holiday season.', zh: '节假日期间机票价格波动非常大。' },
        { en: 'My energy levels fluctuate throughout the day.', zh: '我一整天的精力起起伏伏。' }
      ],
      confusable: '辨析：change 是笼统变化；fluctuate 一定包含“上上下下反复摇摆”的画面。'
    },
    {
      id: 'w-plausible',
      word: 'plausible',
      phoneticUS: '/ˈplɔːzəbl/',
      phoneticUK: '/ˈplɔːzəbl/',
      pos: 'adj.',
      meaning: '看似合理的；说得通的',
      category: 'cet4',
      level: '进阶',
      etymology: {
        parts: 'plaus- (鼓掌，同 applause 掌声) + -ible (能够…的)',
        explain: '听起来“值得让人点头鼓掌”的 → 听着挺有道理的、可信的。',
        family: ['plausibility (n. 合理性)', 'implausible (adj. 难以置信的)']
      },
      mnemonic: '词根关联：applause（鼓掌）→ plausible 就是“能赢得掌声的解释”，听起来合情合理！',
      collocations: [
        { en: 'a plausible excuse', zh: '看似合理的借口' },
        { en: 'sound plausible', zh: '听起来说得通' },
        { en: 'plausible explanation', zh: '合理解释' }
      ],
      examples: [
        { en: 'That sounds like a completely plausible explanation.', zh: '这个解释听起来完全说得通。' },
        { en: 'He came up with a plausible excuse for being late.', zh: '他为迟到找了一个听起来很像样的借口。' }
      ],
      confusable: '辨析：reasonable 是客观合理；plausible 常带有一点“表面听起来挺可信（但不一定百分之百证实）”的微妙语感。'
    },
    {
      id: 'w-cet4-significant',
      word: 'significant',
      phoneticUS: '/sɪɡˈnɪfɪkənt/',
      phoneticUK: '/sɪɡˈnɪfɪkənt/',
      pos: 'adj.',
      meaning: '显著的；重大的；有深远意义的',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'sign (记号、标志) + fic (做) + -ant',
        explain: '重要到“必须做个大记号标出来”的 → 显著的、重大的。',
        family: ['significance (n. 重要意义)', 'significantly (adv. 显著地)']
      },
      mnemonic: '四级真题出现率 Top 5！把 sign（记号）想象成用荧光笔标红 → 显著重大！写作里代替 big / important 立刻提档。',
      collocations: [
        { en: 'make significant progress', zh: '取得显著进步' },
        { en: 'a significant impact', zh: '深远重大的影响' },
        { en: 'statistically significant', zh: '统计学上显著的' }
      ],
      examples: [
        { en: 'Reviewing 15 minutes every day leads to significant progress in one semester.', zh: '每天复习15分钟，一个学期下来就能取得显著进步。' },
        { en: 'Technology has brought significant changes to how students learn.', zh: '科技给大学生的学习方式带来了重大改变。' }
      ],
      confusable: '辨析：important 侧重“重要”；significant 同时强调“幅度大、明显可见、有深远意义”。'
    },
    {
      id: 'w-cet4-contribute',
      word: 'contribute',
      phoneticUS: '/kənˈtrɪbjuːt/',
      phoneticUK: '/kənˈtrɪbjuːt/',
      pos: 'v.',
      meaning: '贡献；促成；投稿（常配介词 to）',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'con- (共同) + tribut- (给予、分配，同 distribute)',
        explain: '大家一起往池子里“给出”自己的一份力 → 贡献；共同促成某个结果。',
        family: ['contribution (n. 贡献)', 'contributor (n. 贡献者；促成因素)']
      },
      mnemonic: '词根全家桶：tribut = 给 → contribute（一起给=贡献/促成）、distribute（分开给=分发）、attribute（归给=归因于）！四级必考三兄弟！',
      collocations: [
        { en: 'contribute to success', zh: '促成成功' },
        { en: 'make a contribution to', zh: '为……做出贡献' },
        { en: 'contribute factors', zh: '促成因素' }
      ],
      examples: [
        { en: 'Good sleep and active recall both contribute to strong memory.', zh: '充足睡眠和主动回忆都有助于牢固记忆。' },
        { en: 'Everyone in the study group contributed great ideas.', zh: '学习小组里的每个人都贡献了超棒的点子。' }
      ],
      confusable: '辨析：四级阅读超高频考点！contribute to 不仅表示“正面贡献”，还可以表示“导致某种问题”（Stress contributes to poor sleep）！'
    },
    {
      id: 'w-cet4-approach',
      word: 'approach',
      phoneticUS: '/əˈproʊtʃ/',
      phoneticUK: '/əˈprəʊtʃ/',
      pos: 'n. / v.',
      meaning: '方法/途径；靠近；着手处理',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'ap- (向) + proach (接近，同 approximate)',
        explain: '一步步“靠近”目标的路线 → 引申为解决问题的“方法、切入方式”（后常接介词 to！）。',
        family: ['approachable (adj. 平易近人好相处的)']
      },
      mnemonic: '四级高频陷阱：way of doing / method of doing 用 of，唯独 approach to doing（……的方法）必须配介词 to！',
      collocations: [
        { en: 'a scientific approach to learning', zh: '科学的学习方法' },
        { en: 'approach a problem', zh: '着手处理一个问题' },
        { en: 'as exams approach', zh: '随着考试临近' }
      ],
      examples: [
        { en: 'We need a more scientific approach to memorizing English vocabulary.', zh: '我们需要一种更科学的方法来背英语单词。' },
        { en: 'Don’t panic as the CET-4 exam approaches—just follow your daily plan.', zh: '四级考试临近别慌，照着每日计划走就行。' }
      ],
      confusable: '辨析：记住黄金搭配 an approach to + 名词/动名词（如 approach to English speaking），写作翻译直接套用！'
    },
    {
      id: 'w-cet4-demonstrate',
      word: 'demonstrate',
      phoneticUS: '/ˈdemənstreɪt/',
      phoneticUK: '/ˈdemənstreɪt/',
      pos: 'v.',
      meaning: '证明；演示；展现（能力/态度）',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'de- (彻底) + monstr- (展示，同 monster 奇观展示)',
        explain: '彻彻底底“摆出来给大家看” → 演示说明、用证据证明。',
        family: ['demonstration (n. 演示；证明)', 'demo (n. 演示样板)']
      },
      mnemonic: '秒懂联系：程序员和产品常说的 “Demo”（演示版）就是 demonstrate 的缩写！在四级阅读里高频替身 show / prove！',
      collocations: [
        { en: 'demonstrate how it works', zh: '演示它是如何运转的' },
        { en: 'studies demonstrate that', zh: '研究表明……' },
        { en: 'demonstrate confidence', zh: '展现出自信' }
      ],
      examples: [
        { en: 'Numerous studies demonstrate that spaced repetition beats rote memorization.', zh: '大量研究表明，间隔重复法远胜死记硬背。' },
        { en: 'Let me demonstrate the shadowing technique with one short sentence.', zh: '我用一句短句来演示一下影子跟读法。' }
      ],
      confusable: '辨析：四级阅读和作文中，用 demonstrate 替换低级词 show，表达更学术精准。'
    },
    {
      id: 'w-cet4-perspective',
      word: 'perspective',
      phoneticUS: '/pərˈspektɪv/',
      phoneticUK: '/pəˈspektɪv/',
      pos: 'n.',
      meaning: '视角；观点；透视看法',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'per- (穿透) + spect- (看，同 inspect / respect) + -ive',
        explain: '站在这个角度“看穿”整件事 → 观察视角、立意格局。',
        family: ['from my perspective (从我的视角来看)', 'gain perspective (开阔眼界)']
      },
      mnemonic: '词根记忆：per（穿透）+ spect（看）→ 看穿事情的角度 = 视角！口语和作文替换 “In my opinion” 用 “From my perspective” 瞬间高级！',
      collocations: [
        { en: 'from a fresh perspective', zh: '从一个全新的视角' },
        { en: 'broaden one’s perspective', zh: '拓宽视野' },
        { en: 'put things into perspective', zh: '客观全面地看待事情' }
      ],
      examples: [
        { en: 'Learning a foreign language gives you a completely new perspective on the world.', zh: '学一门外语能让你用全新的视角看世界。' },
        { en: 'From my perspective, daily speaking practice is just as important as reading.', zh: '在我看来，每天练口语和练阅读一样重要。' }
      ],
      confusable: '辨析：prospective 是“未来的、潜在的”（pro- 向前看）；perspective 是“视角、观点”（per- 穿透看），四六级极易看混！'
    },
    {
      id: 'w-cet4-maintain',
      word: 'maintain',
      phoneticUS: '/meɪnˈteɪn/',
      phoneticUK: '/meɪnˈteɪn/',
      pos: 'v.',
      meaning: '维持；保持；保养；坚持主张',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'main- (手，法语 main) + tain- (握住，同 contain/obtain)',
        explain: '用“手牢牢握住”不让它掉下去 → 维持、维护、坚持认为。',
        family: ['maintenance (n. 维护；保养，注意拼写变 main-ten-ance!)']
      },
      mnemonic: '词根串烧：tain = 拿住 → contain（拿在里面=包含）、obtain（拿到手=获得）、maintain（用手扶住=保持/维护）！',
      collocations: [
        { en: 'maintain a daily habit', zh: '维持每天的好习惯' },
        { en: 'maintain a healthy balance', zh: '保持健康平衡' },
        { en: 'maintain eye contact', zh: '保持眼神交流' }
      ],
      examples: [
        { en: 'It is much easier to maintain a 10-minute daily streak than a 2-hour one.', zh: '坚持每天10分钟打卡比每天2小时容易维持得多。' },
        { en: 'Regular review helps you maintain long-term vocabulary memory.', zh: '定期复习能帮你维持词汇的长期记忆。' }
      ],
      confusable: '辨析：四级阅读熟词僻义！maintain 除了“维持/保养”，后接 that 从句时意思是“坚称、主张”（Experts maintain that...）。'
    },
    {
      id: 'w-cet4-consequence',
      word: 'consequence',
      phoneticUS: '/ˈkɑːnsəkwens/',
      phoneticUK: '/ˈkɒnsɪkwəns/',
      pos: 'n.',
      meaning: '后果；结果（常偏负面或重要影响）',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'con- (一起) + sequ- (跟随，同 sequence 顺序) + -ence',
        explain: '紧紧“跟在某个行为后面发生”的事 → 后果、结果。',
        family: ['consequently (adv. 因此，结果)', 'as a consequence (结果/因此)']
      },
      mnemonic: '词根关联：sequ = 跟随（sequence 序列、sequel 电影续集）→ 紧跟你的选择而来的就是 consequence（后果）！',
      collocations: [
        { en: 'as a consequence', zh: '结果；因此' },
        { en: 'face the consequences', zh: '承担后果' },
        { en: 'unintended consequences', zh: '意想不到的后果' }
      ],
      examples: [
        { en: 'Staying up late every night has serious consequences for your focus.', zh: '天天熬夜对你的专注力会有严重后果。' },
        { en: 'He ignored review reminders; consequently, he forgot half the list.', zh: '他忽略了复习提醒，结果把一半单词都忘了。' }
      ],
      confusable: '辨析：result 是中性“结果”（考试成绩）；consequence 强调“某种选择或失误引发的连锁后果”。'
    },
    {
      id: 'w-cet4-promote',
      word: 'promote',
      phoneticUS: '/prəˈmoʊt/',
      phoneticUK: '/prəˈməʊt/',
      pos: 'v.',
      meaning: '促进；推广宣传；升职提拔',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'pro- (向前) + mot- (移动，同 motion / motivate)',
        explain: '用力“向前推动” → 推动发展（促进）、推向市场（推广）、推到更高职位（晋升）。',
        family: ['promotion (n. 升职；促销推广)', 'motivate (v. 激励)']
      },
      mnemonic: '一词三义全打通：pro（向前）+ mot（动）→ 推知识往前=促进，推商品往前=促销，推员工往前=升职！',
      collocations: [
        { en: 'promote active learning', zh: '促进主动学习' },
        { en: 'get promoted', zh: '升职加薪' },
        { en: 'promote a healthy lifestyle', zh: '倡导健康生活方式' }
      ],
      examples: [
        { en: 'Interactive quizzes promote deeper understanding than passive reading.', zh: '互动测验比被动看书更能促进深度理解。' },
        { en: 'Campus clubs held an event to promote cross-cultural communication.', zh: '校园社团举办了一场促进跨文化交流的活动。' }
      ],
      confusable: '辨析：记住被动语态 get promoted = 升职；promote + 理念/健康/交流 = 促进、倡导。'
    },
    {
      id: 'w-cet4-tendency',
      word: 'tendency',
      phoneticUS: '/ˈtendənsi/',
      phoneticUK: '/ˈtendənsi/',
      pos: 'n.',
      meaning: '趋势；倾向；老爱……的习惯',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'tend (倾向于、伸展，同 attend / extend) + -ency',
        explain: '心理或事物自然朝某个方向“倾斜伸展” → 倾向、趋势。',
        family: ['tend to do (往往会；倾向于)', 'trend (n. 潮流趋势)']
      },
      mnemonic: '四级写作绝杀句型：have a tendency to do = tend to do（往往容易……），比 always 客观高级一万倍！',
      collocations: [
        { en: 'have a tendency to', zh: '有……的倾向/老容易……' },
        { en: 'a growing tendency', zh: '日益增长的趋势' },
        { en: 'natural tendency', zh: '天生的倾向' }
      ],
      examples: [
        { en: 'Beginners have a tendency to translate every word from Chinese.', zh: '初学者往往习惯把每个词都从中文直译成英文。' },
        { en: 'There is a growing tendency among freshmen to learn via mobile apps.', zh: '大一新生用手机应用学习的趋势越来越明显。' }
      ],
      confusable: '辨析：trend 多指社会、时尚或数据的“大趋势潮流”；tendency 更常指人或事物的“内在习性与倾向”。'
    },
    {
      id: 'w-cet4-distinct',
      word: 'distinct',
      phoneticUS: '/dɪˈstɪŋkt/',
      phoneticUK: '/dɪˈstɪŋkt/',
      pos: 'adj.',
      meaning: '截然不同的；清晰明显的；独具特色的',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'dis- (分开) + stinct- (刺、标记，同 instinct 本能)',
        explain: '用标记清晰地“分开刺刻出来” → 界限分明、截然不同、极具辨识度。',
        family: ['distinction (n. 差别；卓越)', 'distinguish (v. 区分辨别)']
      },
      mnemonic: '词族一起收：distinct（截然不同的）→ distinction（区别）→ distinguish（区分）！四六级阅读常客。',
      collocations: [
        { en: 'a distinct advantage', zh: '明显的独特优势' },
        { en: 'distinct from', zh: '与……截然不同' },
        { en: 'a distinct accent', zh: '辨识度很高的口音' }
      ],
      examples: [
        { en: 'American and British English have distinct pronunciation patterns.', zh: '美式英语和英式英语有着明显不同的发音规律。' },
        { en: 'Each memory technique serves a distinct purpose.', zh: '每种记忆法都发挥着各自独特的作用。' }
      ],
      confusable: '辨析：别和 extinct（灭绝的，ex- 出去+刺灭）混了！dis- 分开=distinct（不同的）；ex- 没了=extinct（灭绝的）。'
    },
    {
      id: 'w-cet4-available',
      word: 'available',
      phoneticUS: '/əˈveɪləbl/',
      phoneticUK: '/əˈveɪləbl/',
      pos: 'adj.',
      meaning: '可用的；能买到的；有空的',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'a- + vail (价值、力量，同 value) + -able',
        explain: '随时能发挥“效用”供你调度的 → 可获取的、人有空的。',
        family: ['availability (n. 可用性；空闲时间)', 'unavailable (adj. 暂不可用的)']
      },
      mnemonic: '生活+考试双神词：问人有空吗 Are you available?；说功能离线可用 Available offline!；问商品有货吗 Is this size available?！',
      collocations: [
        { en: 'available offline', zh: '离线可用' },
        { en: 'widely available', zh: '随处可得/广泛普及' },
        { en: 'be available for a chat', zh: '有空聊一聊' }
      ],
      examples: [
        { en: 'All built-in flashcards are available offline on your phone.', zh: '所有内置闪卡在你的手机上都可以离线使用。' },
        { en: 'Are you available tomorrow afternoon to practice speaking together?', zh: '明天下午你有空一起练口语吗？' }
      ],
      confusable: '辨析：记住主语既可以是物（seats available 有空座），也可以是人（I’m available after 5 五点后我有空）。'
    },
    {
      id: 'w-cet4-participate',
      word: 'participate',
      phoneticUS: '/pɑːrˈtɪsɪpeɪt/',
      phoneticUK: '/pɑːˈtɪsɪpeɪt/',
      pos: 'v.',
      meaning: '参与；参加（必须配介词 in！）',
      category: 'cet4',
      level: '四级必考',
      etymology: {
        parts: 'part (部分) + cip- (抓、拿，同 accept/capture) + -ate',
        explain: '伸手去“拿走其中属于自己的一份（part）” → 积极参与其中。',
        family: ['participant (n. 参与者)', 'participation (n. 参与度)']
      },
      mnemonic: '字面秒记：part（一份）+ cip（拿）→ 进来分一杯羹积极参加！比 join 更正式，配介词 in（participate in）。',
      collocations: [
        { en: 'participate in class discussions', zh: '积极参与课堂讨论' },
        { en: 'active participation', zh: '积极参与' },
        { en: 'study participants', zh: '实验受试者/参与者' }
      ],
      examples: [
        { en: 'Don’t be shy—participate in group discussions to boost your fluency.', zh: '别害羞，多参与小组讨论来提升你的口语流利度。' },
        { en: 'Over two hundred freshmen participated in the campus English corner.', zh: '两百多名大一新生参加了校园英语角。' }
      ],
      confusable: '辨析：attend 是出席到场（attend a lecture 听讲座）；participate in 强调“深度互动参与其中”。'
    },

    // ==================== 2. 日常高频实用 (daily) ====================
    {
      id: 'w-spontaneous',
      word: 'spontaneous',
      phoneticUS: '/spɑːnˈteɪniəs/',
      phoneticUK: '/spɒnˈteɪniəs/',
      pos: 'adj.',
      meaning: '即兴的；自发的；说走就走的',
      category: 'daily',
      level: '高频',
      etymology: {
        parts: 'sponte (拉丁语：出于自愿) + -aneous',
        explain: '没提前计划、完全出于当下兴致的 → 即兴的、自发的。',
        family: ['spontaneously (adv. 自发地)', 'spontaneity (n. 率性自然)']
      },
      mnemonic: '场景记忆：spontaneous trip = 说走就走的旅行！发音前半段像“死棒”，临时起意的旅行往往死棒！',
      collocations: [
        { en: 'a spontaneous trip', zh: '说走就走的旅行' },
        { en: 'spontaneous applause', zh: '自发的掌声' },
        { en: 'be more spontaneous', zh: '随性一点' }
      ],
      examples: [
        { en: 'We took a spontaneous road trip to the coast this weekend.', zh: '这个周末我们临时起意去海边自驾游了。' },
        { en: 'Sometimes the best memories come from spontaneous plans.', zh: '有时候最棒的回忆恰恰来自临时起意的计划。' }
      ],
      confusable: '辨析：impulsive 偏贬义“冲动不顾后果”；spontaneous 偏褒义“随性洒脱、充满生活惊喜感”。'
    },
    {
      id: 'w-overwhelmed',
      word: 'overwhelmed',
      phoneticUS: '/ˌoʊvərˈwelmd/',
      phoneticUK: '/ˌəʊvəˈwelmd/',
      pos: 'adj.',
      meaning: '不知所措的；压力山大的；被淹没的',
      category: 'daily',
      level: '高频',
      etymology: {
        parts: 'over- (完全覆盖) + whelm (淹没、压倒)',
        explain: '像巨浪从头顶“完全淹没”过来 → 忙不过来、情绪满溢、不知所措。',
        family: ['overwhelm (v. 压倒)', 'overwhelming (adj. 压倒性的)']
      },
      mnemonic: '画面记忆：over（漫过头顶）+ whelm（巨浪）→ 作业和消息像海浪漫过头顶，快喘不过气了！口语里说“压力太大快崩溃”最地道就是 I feel overwhelmed。',
      collocations: [
        { en: 'feel overwhelmed by', zh: '被……压得喘不过气' },
        { en: 'overwhelmed with joy', zh: '喜出望外' },
        { en: 'overwhelming majority', zh: '压倒性多数' }
      ],
      examples: [
        { en: 'I am a bit overwhelmed with work this week.', zh: '这周工作多得我有点喘不过气来。' },
        { en: 'Break big goals into tiny steps so you do not get overwhelmed.', zh: '把大目标拆成小步骤，这样就不会觉得无从下手。' }
      ],
      confusable: '辨析：busy 只是“忙”；overwhelmed 精准表达“事情堆太多，脑子快超载了”的感受。'
    },
    {
      id: 'w-authentic',
      word: 'authentic',
      phoneticUS: '/ɔːˈθentɪk/',
      phoneticUK: '/ɔːˈθentɪk/',
      pos: 'adj.',
      meaning: '地道的；正宗的；真实不造作的',
      category: 'daily',
      level: '基础',
      etymology: {
        parts: 'auto- (自己) + hentes (执行者)',
        explain: '出自原作者或当地人“亲手”所作 → 正宗的、原汁原味的。',
        family: ['authenticity (n. 真实性)', 'authenticate (v. 验证真伪)']
      },
      mnemonic: '联想法：前面 auth- 和 author（作者）同源 → “作者亲笔原版”的，就是正宗地道的！点菜夸地道、学地道英语都用它。',
      collocations: [
        { en: 'authentic Sichuan food', zh: '正宗川菜' },
        { en: 'authentic spoken English', zh: '地道英语口语' },
        { en: 'stay authentic', zh: '保持真实的自我' }
      ],
      examples: [
        { en: 'This tiny restaurant serves the most authentic ramen in town.', zh: '这家小店做的是全城最正宗的拉面。' },
        { en: 'Listening to podcasts helps you pick up authentic expressions.', zh: '听播客能帮你学到原汁原味的地道表达。' }
      ],
      confusable: '辨析：real 指“不是假的”；authentic 强调“正宗、有原味、不山寨、不做作”。'
    },
    {
      id: 'w-nostalgic',
      word: 'nostalgic',
      phoneticUS: '/nɑːˈstældʒɪk/',
      phoneticUK: '/nɒˈstældʒɪk/',
      pos: 'adj.',
      meaning: '怀旧的；令人怀念往昔的',
      category: 'daily',
      level: '高频',
      etymology: {
        parts: 'nostos (希腊语：回家) + algos (疼痛，想念到心痛)',
        explain: '字面是“想家想到心痛” → 怀旧、思乡、回忆杀。',
        family: ['nostalgia (n. 怀旧；回忆杀)']
      },
      mnemonic: '趣味记忆：no（不）+ stal（像 stay 留不住）→ 留不住的旧时光让人怀旧！听老歌看旧照片发朋友圈必备词。',
      collocations: [
        { en: 'feel nostalgic about', zh: '对……感到怀念' },
        { en: 'a nostalgic song', zh: '一首充满回忆杀的老歌' },
        { en: 'hit of nostalgia', zh: '一波回忆杀' }
      ],
      examples: [
        { en: 'That old song always makes me feel nostalgic about high school.', zh: '那首老歌总让我无比怀念高中时光。' },
        { en: 'Walking past my old neighborhood brought back so many nostalgic feelings.', zh: '走过以前住的街区，涌起了好多怀旧的情绪。' }
      ],
      confusable: '辨析：homesick 专指“想家”；nostalgic 泛指怀念任何美好的过去时光（童年、大学、旧电影等）。'
    },
    {
      id: 'w-versatile',
      word: 'versatile',
      phoneticUS: '/ˈvɜːrsətl/',
      phoneticUK: '/ˈvɜːsətaɪl/',
      pos: 'adj.',
      meaning: '多才多艺的；多功能的；百搭的',
      category: 'daily',
      level: '高频',
      etymology: {
        parts: 'vers- (转动、切换，同 reverse / convert) + -atile',
        explain: '能灵活“转向”各种场景的 → 多面手、百搭神器。',
        family: ['versatility (n. 多功能性；多才多艺)']
      },
      mnemonic: '词根记忆：vers- 表示“转”（像 universe 旋转的宇宙）→ 什么角色都能转得开 → 全能百搭！',
      collocations: [
        { en: 'a versatile actor', zh: '戏路很宽的全能演员' },
        { en: 'versatile jacket', zh: '百搭外套' },
        { en: 'versatile ingredient', zh: '百搭食材' }
      ],
      examples: [
        { en: 'Eggs are one of the most versatile ingredients in any kitchen.', zh: '鸡蛋是厨房里最百搭的食材之一。' },
        { en: 'A white shirt is super versatile—you can dress it up or down.', zh: '白衬衫特别百搭，正式和休闲都能穿。' }
      ],
      confusable: '辨析：useful 只说“有用”；versatile 夸奖“一专多能、各种场合都 hold 住”。'
    },
    {
      id: 'w-recharge',
      word: 'recharge',
      phoneticUS: '/ˌriːˈtʃɑːrdʒ/',
      phoneticUK: '/ˌriːˈtʃɑːdʒ/',
      pos: 'v.',
      meaning: '充电；养精蓄锐；恢复精力',
      category: 'daily',
      level: '基础',
      etymology: {
        parts: 're- (重新) + charge (充能、装载)',
        explain: '不仅指给手机充电，老外口语中超高频用来指人“休息回血”。',
        family: ['rechargeable (adj. 可充电的)', 'recharge one’s batteries (养精蓄锐)']
      },
      mnemonic: '生活联想：人就像手机一样，周末独处睡觉叫 recharge my batteries（给自己充充电回血）！',
      collocations: [
        { en: 'recharge my batteries', zh: '好好休息回回血' },
        { en: 'need a weekend to recharge', zh: '需要一个周末恢复元气' },
        { en: 'rechargeable battery', zh: '充电电池' }
      ],
      examples: [
        { en: 'I really need a quiet Sunday at home to recharge my batteries.', zh: '我真需要一个安静的周日在家宅着回回血。' },
        { en: 'Taking a short walk after lunch helps me recharge for the afternoon.', zh: '午饭后散散步能帮我为下午充好电。' }
      ],
      confusable: '辨析：rest 比较平淡；recharge 更有“把消耗掉的电量重新满格”的生动感。'
    },
    {
      id: 'w-awkward',
      word: 'awkward',
      phoneticUS: '/ˈɔːkwərd/',
      phoneticUK: '/ˈɔːkwəd/',
      pos: 'adj.',
      meaning: '尴尬的；笨拙的；别扭的',
      category: 'daily',
      level: '基础',
      etymology: {
        parts: 'awk (古北欧语：反方向、走歪) + -ward (方向)',
        explain: '朝“别扭的反方向”发展 → 尴尬、社死、不顺手。',
        family: ['awkwardly (adv. 尴尬地)', 'awkwardness (n. 尴尬)']
      },
      mnemonic: '谐音联想：“奥克我的” → 读起来就像卡喉咙一样别扭！口语中说“好尴尬/冷场了”直接说 That was so awkward!。',
      collocations: [
        { en: 'awkward silence', zh: '尴尬的冷场' },
        { en: 'socially awkward', zh: '社恐；不善交际的' },
        { en: 'an awkward moment', zh: '社死瞬间' }
      ],
      examples: [
        { en: 'There was an awkward silence after he forgot her name.', zh: '他忘了她的名字后，现场陷入了一阵尴尬的沉默。' },
        { en: 'Sorry, is this an awkward time to call?', zh: '抱歉，现在打电话是不是不太方便？' }
      ],
      confusable: '辨析：embarrassed 侧重“自己丢脸脸红”；awkward 侧重“氛围怪怪的、冷场、手脚没处放”。'
    },
    {
      id: 'w-picky',
      word: 'picky',
      phoneticUS: '/ˈpɪki/',
      phoneticUK: '/ˈpɪki/',
      pos: 'adj.',
      meaning: '挑剔的；挑食的',
      category: 'daily',
      level: '基础',
      etymology: {
        parts: 'pick (挑拣) + -y (形容词：爱…的)',
        explain: '吃东西或买东西老是“挑挑拣拣” → 挑剔的、挑食的。',
        family: ['picky eater (挑食的人)']
      },
      mnemonic: '直接拆解：pick（挑）+ y → 爱挑三拣四！比 choosy / fussy 在美式日常口语中更常用。',
      collocations: [
        { en: 'a picky eater', zh: '挑食的人' },
        { en: 'be picky about', zh: '对……很挑剔' },
        { en: 'I’m not picky', zh: '我不挑（吃啥都行）' }
      ],
      examples: [
        { en: 'You pick the restaurant—I am not picky at all.', zh: '你来选餐厅吧，我一点都不挑。' },
        { en: 'My little brother is such a picky eater; he refuses to touch greens.', zh: '我弟弟超级挑食，绿叶菜一口都不碰。' }
      ],
      confusable: '辨析：说“我吃啥都行，不挑”，不要只说 Anything is OK，说 I’m not picky 特别自然地道！'
    },
    {
      id: 'w-crave',
      word: 'crave',
      phoneticUS: '/kreɪv/',
      phoneticUK: '/kreɪv/',
      pos: 'v.',
      meaning: '极度渴望；嘴馋想吃',
      category: 'daily',
      level: '高频',
      etymology: {
        parts: '古英语 crafian (强烈要求、渴求)',
        explain: '发自内心的强烈想念，日常最常用来形容“馋某种美食”。',
        family: ['craving (n. 强烈的渴望；嘴馋)']
      },
      mnemonic: '画面联想：c（像张大的嘴）+ rave（狂热）→ 张大嘴狂热地想吃！“好馋火锅”就说 I’m craving hotpot!。',
      collocations: [
        { en: 'be craving coffee', zh: '超想喝咖啡' },
        { en: 'midnight craving', zh: '半夜嘴馋' },
        { en: 'crave attention', zh: '渴望被关注' }
      ],
      examples: [
        { en: 'I have been craving spicy noodles all afternoon.', zh: '我整个下午都馋辣面馋得不行。' },
        { en: 'After a busy month, all I crave is a good night’s sleep.', zh: '忙了一个月，我现在最渴望的就是好好睡一觉。' }
      ],
      confusable: '辨析：want 太普通；crave 带有“馋得流口水、心痒难耐”的强烈情绪。'
    },
    {
      id: 'w-commute',
      word: 'commute',
      phoneticUS: '/kəˈmjuːt/',
      phoneticUK: '/kəˈmjuːt/',
      pos: 'v. / n.',
      meaning: '通勤；上下班往返路程',
      category: 'daily',
      level: '基础',
      etymology: {
        parts: 'com- (共同/反复) + mut- (交换位置，同 mutual / mutate)',
        explain: '每天在家和公司之间反复“互换位置” → 通勤。',
        family: ['commuter (n. 通勤族)', 'daily commute (日常通勤)']
      },
      mnemonic: '词根记忆：mut- = 变化/交换（联想 mutant 变种人）→ 早晚来回切换地点就是 commute！',
      collocations: [
        { en: 'a 40-minute commute', zh: '40分钟的通勤路程' },
        { en: 'commute to work', zh: '通勤上班' },
        { en: 'listen to audio on my commute', zh: '通勤路上听音频' }
      ],
      examples: [
        { en: 'I review English flashcards during my morning commute.', zh: '我每天早上通勤路上都会刷英语闪卡。' },
        { en: 'How long is your daily commute?', zh: '你每天上班通勤要多久？' }
      ],
      confusable: '辨析：不要说 “go to work road time”，老外问上下班耗时直接说 How long is your commute?。'
    },
    {
      id: 'w-hesitate',
      word: 'hesitate',
      phoneticUS: '/ˈhezɪteɪt/',
      phoneticUK: '/ˈhezɪteɪt/',
      pos: 'v.',
      meaning: '犹豫；迟疑；顾虑',
      category: 'daily',
      level: '基础',
      etymology: {
        parts: 'haes- (拉丁语：粘住不动) + -itate (反复动作)',
        explain: '脚像“粘在原地”一样迈不开步 → 犹豫不决。',
        family: ['hesitation (n. 犹豫)', 'hesitant (adj. 犹豫的)', 'without hesitation (毫不犹豫)']
      },
      mnemonic: '谐音画面：“黑子抬腿” → 抬起腿又放下来，迈不出去 → 犹豫！记住万能客套句：Don’t hesitate to ask（尽管问，别客气）。',
      collocations: [
        { en: 'without hesitation', zh: '毫不犹豫地' },
        { en: 'don’t hesitate to reach out', zh: '有事随时联系我' },
        { en: 'hesitate before speaking', zh: '开口前迟疑了一下' }
      ],
      examples: [
        { en: 'Please do not hesitate to let me know if you need any help.', zh: '如果需要任何帮助，请随时告诉我，别客气。' },
        { en: 'She hesitated for a second before hitting send.', zh: '按下发送键前，她犹豫了一秒。' }
      ],
      confusable: '辨析：doubt 是“怀疑真假”；hesitate 是“拿不定主意要不要做”。'
    },
    {
      id: 'w-cozy',
      word: 'cozy',
      phoneticUS: '/ˈkoʊzi/',
      phoneticUK: '/ˈkəʊzi/',
      pos: 'adj.',
      meaning: '温馨舒适的；暖洋洋惬意的',
      category: 'daily',
      level: '基础',
      etymology: {
        parts: '苏格兰语 cosie (温暖遮风的)',
        explain: '特别用来形容小小却充满暖意、让人想窝着的空间或氛围。',
        family: ['coziness (n. 温馨感)', 'cozy up (舒适地窝起来)']
      },
      mnemonic: '画面记忆：下雨天窝在温暖灯光的小咖啡馆里，手里捧着热可可，那种松弛感就叫 cozy！',
      collocations: [
        { en: 'a cozy café', zh: '一家温馨的小咖啡馆' },
        { en: 'get cozy on the couch', zh: '舒服地窝在沙发上' },
        { en: 'cozy atmosphere', zh: '暖洋洋的氛围' }
      ],
      examples: [
        { en: 'This little bookstore feels so warm and cozy on a rainy day.', zh: '下雨天待在这家小书店里感觉特别温暖惬意。' },
        { en: 'I love getting cozy under a blanket with a good series.', zh: '我超喜欢裹着毯子舒服地追部好剧。' }
      ],
      confusable: '辨析：comfortable 偏物理上的“舒服（椅子不硬）”；cozy 带有强烈“温暖、小巧、有安全感”的氛围美。'
    },

    // ==================== 3. 职场商务沟通 (business) ====================
    {
      id: 'w-prioritize',
      word: 'prioritize',
      phoneticUS: '/praɪˈɔːrətaɪz/',
      phoneticUK: '/praɪˈɒrətaɪz/',
      pos: 'v.',
      meaning: '按优先级排序；优先处理',
      category: 'cet6',
      level: '高频',
      etymology: {
        parts: 'prior (在前的、更重要的) + -ity + -ize (动词：使…化)',
        explain: '把最重要的事排到“最前面”去做 → 确定优先级、优先处理。',
        family: ['priority (n. 优先事项)', 'top priority (头等大事)']
      },
      mnemonic: '词族串记：prior（先前的）→ priority（优先级）→ prioritize（排优先级）。职场开会说“先做最重要的”必用！',
      collocations: [
        { en: 'prioritize tasks', zh: '给任务排优先级' },
        { en: 'top priority', zh: '最高优先级/头等大事' },
        { en: 'prioritize user experience', zh: '把用户体验放在首位' }
      ],
      examples: [
        { en: 'Let’s prioritize the bugs that affect mobile users first.', zh: '咱们先优先修影响手机端用户的 bug。' },
        { en: 'Learning how to prioritize saves hours every week.', zh: '学会区分轻重缓急每周能省下好几个小时。' }
      ],
      confusable: '辨析：职场英语中直接用动词 prioritize，比 “put ... in the first place” 简洁专业得多。'
    },
    {
      id: 'w-streamline',
      word: 'streamline',
      phoneticUS: '/ˈstriːmlaɪn/',
      phoneticUK: '/ˈstriːmlaɪn/',
      pos: 'v.',
      meaning: '精简流程；使高效顺畅',
      category: 'cet6',
      level: '进阶',
      etymology: {
        parts: 'stream (水流) + line (流线型)',
        explain: '把物体做成减少阻力的“流线型” → 引申为砍掉繁琐步骤、让工作流程丝滑高效。',
        family: ['streamlined (adj. 精简高效的)']
      },
      mnemonic: '画面联想：高铁车头做成 stream-line（流线型）就能减少风阻飞速前进 → 优化精简工作流！',
      collocations: [
        { en: 'streamline the workflow', zh: '精简工作流程' },
        { en: 'streamline operations', zh: '优化运营效率' },
        { en: 'a streamlined process', zh: '丝滑精简的流程' }
      ],
      examples: [
        { en: 'The new tool helped us streamline the entire onboarding process.', zh: '这个新工具帮我们把整个入职流程精简顺畅了。' },
        { en: 'We should streamline our weekly meetings to under 20 minutes.', zh: '我们应该把周会精简到20分钟以内。' }
      ],
      confusable: '辨析：simplify 只是“变简单”；streamline 强调“去冗余、提效率、更丝滑”，汇报利器！'
    },
    {
      id: 'w-align',
      word: 'align',
      phoneticUS: '/əˈlaɪn/',
      phoneticUK: '/əˈlaɪn/',
      pos: 'v.',
      meaning: '对齐（目标/认知）；保持一致',
      category: 'cet6',
      level: '高频',
      etymology: {
        parts: 'a- (向) + line (一条线)',
        explain: '排到“同一条线”上 → 互联网与外企最高频词“对齐一下”！',
        family: ['alignment (n. 对齐；一致)', 'misaligned (adj. 没对齐的)']
      },
      mnemonic: '字面秒记：a + line（一条线）→ 大家站到同一条线上，也就是职场最常说的“对齐预期”！',
      collocations: [
        { en: 'align on the goal', zh: '就目标达成对齐' },
        { en: 'in alignment with', zh: '与……保持一致' },
        { en: 'get everyone aligned', zh: '让所有人步调一致' }
      ],
      examples: [
        { en: 'Let’s have a quick 10-minute chat to align on the timeline.', zh: '咱们快聊10分钟，把时间线对齐一下。' },
        { en: 'Make sure the design aligns with our brand tone.', zh: '确保设计和我们的品牌调性保持一致。' }
      ],
      confusable: '辨析：agree 是“同意某个观点”；align 强调“各方在方向、标准、节奏上步调一致”。'
    },
    {
      id: 'w-feasible',
      word: 'feasible',
      phoneticUS: '/ˈfiːzəbl/',
      phoneticUK: '/ˈfiːzəbl/',
      pos: 'adj.',
      meaning: '可行的；行得通的',
      category: 'cet6',
      level: '高频',
      etymology: {
        parts: 'feas- (做，法语 faire) + -ible (能够…的)',
        explain: '现实中“能够做得到”的 → 具备可行性的。',
        family: ['feasibility (n. 可行性)', 'infeasible (adj. 不可行的)']
      },
      mnemonic: '谐音记忆：“非做不可” → 仔细评估过成本和时间，觉得能做成 → 可行的！',
      collocations: [
        { en: 'technically feasible', zh: '技术上可行的' },
        { en: 'feasibility study', zh: '可行性研究' },
        { en: 'economically feasible', zh: '经济上划算可行的' }
      ],
      examples: [
        { en: 'Is it feasible to launch the first version by Friday?', zh: '周五前上线第一版现实可行吗？' },
        { en: 'The idea sounds exciting, but we need to check if it is feasible.', zh: '这想法听着很棒，但得核实一下是否落地可行。' }
      ],
      confusable: '辨析：possible 只要有1%的理论可能就能用；feasible 强调“结合现实时间、成本、人力真的做得到”。'
    },
    {
      id: 'w-leverage',
      word: 'leverage',
      phoneticUS: '/ˈlevərɪdʒ/',
      phoneticUK: '/ˈliːvərɪdʒ/',
      pos: 'v. / n.',
      meaning: '充分利用（优势/资源）；杠杆作用',
      category: 'cet6',
      level: '进阶',
      etymology: {
        parts: 'lever (杠杆) + -age (名词/动作用法)',
        explain: '用一根杠杆撬动重物 → 巧用现有资源或优势去放大成果（撬动、赋能）。',
        family: ['lever (n. 杠杆)']
      },
      mnemonic: '物理画面：阿基米德的杠杆（lever）→ 职场里不要总说 use，用 leverage 代表“借力打力、放大价值”！',
      collocations: [
        { en: 'leverage existing data', zh: '充分利用现有数据' },
        { en: 'leverage AI tools', zh: '借助 AI 工具提效' },
        { en: 'have leverage in negotiation', zh: '在谈判中手握筹码' }
      ],
      examples: [
        { en: 'You can leverage spaced repetition to remember twice as many words.', zh: '你可以借助间隔重复法，记住两倍的单词。' },
        { en: 'Our team leveraged open-source tools to ship faster.', zh: '我们团队借助开源工具加快了交付速度。' }
      ],
      confusable: '辨析：use 是普通“使用”；leverage 带有“借力放大效果”的战略感。'
    },
    {
      id: 'w-bottleneck',
      word: 'bottleneck',
      phoneticUS: '/ˈbɑːtlnek/',
      phoneticUK: '/ˈbɒtlnek/',
      pos: 'n.',
      meaning: '瓶颈；卡壳环节',
      category: 'cet6',
      level: '高频',
      etymology: {
        parts: 'bottle (瓶子) + neck (瓶颈)',
        explain: '瓶子最细的那一截脖子会限制倒水速度 → 整个流程中被卡住的环节。',
        family: ['resolve a bottleneck (打通瓶颈)']
      },
      mnemonic: '最直观的合成词：bottle（瓶）+ neck（脖子）= 瓶颈！讨论项目延期或学习卡壳都能用。',
      collocations: [
        { en: 'identify the bottleneck', zh: '找出瓶颈所在' },
        { en: 'create a bottleneck', zh: '造成流程拥堵卡壳' },
        { en: 'break through a bottleneck', zh: '突破瓶颈' }
      ],
      examples: [
        { en: 'Vocabulary is no longer my bottleneck—speaking fluency is.', zh: '词汇量不再是我的瓶颈，口语流利度才是。' },
        { en: 'Manual approval has become the main bottleneck in delivery.', zh: '人工审批成了交付环节最大的瓶颈。' }
      ],
      confusable: '辨析：obstacle 是挡路的“障碍物”；bottleneck 特指“系统里最窄、拖慢整体节奏的那一环”。'
    },
    {
      id: 'w-delegate',
      word: 'delegate',
      phoneticUS: '/ˈdelɪɡeɪt/',
      phoneticUK: '/ˈdelɪɡeɪt/',
      pos: 'v. / n.',
      meaning: '委派任务；授权；代表',
      category: 'cet6',
      level: '进阶',
      etymology: {
        parts: 'de- (向下) + leg- (派遣、法律代表) + -ate',
        explain: '把任务和权限“向下派发”给合适的人 → 授权委派。',
        family: ['delegation (n. 授权；代表团)']
      },
      mnemonic: '拆解记忆：de（向下）+ leg（腿）→ 派跑腿的去办 → 委派任务给别人分担！',
      collocations: [
        { en: 'delegate tasks effectively', zh: '高效地委派任务' },
        { en: 'delegate authority', zh: '下放权限' },
        { en: 'learn to delegate', zh: '学会放手授权' }
      ],
      examples: [
        { en: 'A good manager knows when to delegate instead of doing everything alone.', zh: '好管理者懂得何时授权，而不是事事亲力亲为。' },
        { en: 'We delegated the testing phase to the QA lead.', zh: '我们把测试阶段的工作委派给了测试负责人。' }
      ],
      confusable: '辨析：注意发音！作动词“委派”读 /ˈdelɪɡeɪt/；作名词“与会代表”结尾轻读 /ˈdelɪɡət/。'
    },
    {
      id: 'w-consensus',
      word: 'consensus',
      phoneticUS: '/kənˈsensəs/',
      phoneticUK: '/kənˈsensəs/',
      pos: 'n.',
      meaning: '共识；一致意见',
      category: 'cet6',
      level: '高频',
      etymology: {
        parts: 'con- (共同) + sens- (感觉、想法，同 sense)',
        explain: '大家拥有“共同的想法和感受” → 达成共识。',
        family: ['reach a consensus (达成共识)', 'general consensus (普遍共识)']
      },
      mnemonic: '词根速记：con（一起）+ sens（感受/sense）→ 想到一块儿去了 = 共识！',
      collocations: [
        { en: 'reach a consensus', zh: '达成共识' },
        { en: 'build consensus', zh: '凝聚共识' },
        { en: 'growing consensus', zh: '越来越多的共识' }
      ],
      examples: [
        { en: 'After an hour of debate, the team finally reached a consensus.', zh: '讨论了一小时后，团队终于达成了共识。' },
        { en: 'There is a general consensus that daily practice beats cramming.', zh: '大家普遍认同：每天坚持练胜过考前突击。' }
      ],
      confusable: '辨析：agreement 常指双方签合同或口头答应；consensus 指“群体中多数人形成的共同看法”。'
    },
    {
      id: 'w-concise',
      word: 'concise',
      phoneticUS: '/kənˈsaɪs/',
      phoneticUK: '/kənˈsaɪs/',
      pos: 'adj.',
      meaning: '简明扼要的；凝练的',
      category: 'cet6',
      level: '高频',
      etymology: {
        parts: 'con- (全部) + cis- (切，同 scissors 剪刀 / precise 精确)',
        explain: '把废话“全部剪掉”剩下的 → 简明扼要、字字珠玑。',
        family: ['concisely (adv. 简洁地)', 'conciseness (n. 简洁)']
      },
      mnemonic: '词根关联：cis- = 切（scissors 剪刀、precise 提前切准=精确、concise 全切多余=简明）！',
      collocations: [
        { en: 'keep it concise', zh: '说得简短精炼点' },
        { en: 'a concise summary', zh: '简明扼要的总结' },
        { en: 'clear and concise', zh: '清晰简洁' }
      ],
      examples: [
        { en: 'Please keep your email clear and concise.', zh: '邮件请写得清晰简练一些。' },
        { en: 'She gave a concise two-minute overview of the whole plan.', zh: '她用两分钟简明扼要地概括了整个计划。' }
      ],
      confusable: '辨析：short 只指字数少；concise 是大赞词，指“言简意赅、信息密度高”。'
    },
    {
      id: 'w-feedback',
      word: 'constructive',
      phoneticUS: '/kənˈstrʌktɪv/',
      phoneticUK: '/kənˈstrʌktɪv/',
      pos: 'adj.',
      meaning: '建设性的；有帮助的',
      category: 'cet6',
      level: '高频',
      etymology: {
        parts: 'con- (一起) + struct- (建造，同 structure) + -ive',
        explain: '不是为了拆台批评，而是为了“一起把事情建得更好” → 建设性的。',
        family: ['construct (v. 建造)', 'destructive (adj. 破坏性的)']
      },
      mnemonic: '对比记忆：constructive（一起建=建设性的）↔ destructive（往下拆=破坏性的）！',
      collocations: [
        { en: 'constructive feedback', zh: '有建设性的反馈意见' },
        { en: 'constructive criticism', zh: '善意且有帮助的批评' },
        { en: 'a constructive discussion', zh: '富有成效的讨论' }
      ],
      examples: [
        { en: 'I really appreciate your constructive feedback on my draft.', zh: '非常感谢你对我的草稿提出的建设性意见。' },
        { en: 'Try to keep criticism constructive rather than personal.', zh: '提批评时尽量就事论事、有建设性，不要针对个人。' }
      ],
      confusable: '辨析：职场夸别人提的建议好，说 constructive feedback 立刻显得专业高情商。'
    },
    {
      id: 'w-milestone',
      word: 'milestone',
      phoneticUS: '/ˈmaɪlstoʊn/',
      phoneticUK: '/ˈmaɪlstəʊn/',
      pos: 'n.',
      meaning: '里程碑；重要阶段节点',
      category: 'cet6',
      level: '基础',
      etymology: {
        parts: 'mile (英里) + stone (石头路碑)',
        explain: '古时路边每隔一英里立的刻字石碑 → 人生或项目中的重要节点。',
        family: ['key milestone (关键里程碑)']
      },
      mnemonic: '画面秒懂：mile（英里）+ stone（石头）= 里程碑！背完第一个1000词就是超棒的 milestone！',
      collocations: [
        { en: 'reach a milestone', zh: '达成一个里程碑' },
        { en: 'major milestone', zh: '重大里程碑' },
        { en: 'celebrate a milestone', zh: '庆祝阶段性成就' }
      ],
      examples: [
        { en: 'Finishing 30 straight days of English study is a huge milestone.', zh: '连续坚持学30天英语是一个巨大的里程碑。' },
        { en: 'We hit our first product milestone ahead of schedule.', zh: '我们提前达成了首个产品节点。' }
      ],
      confusable: '辨析：deadline 是“最后截止期限”（催命符）；milestone 是“值得庆祝的阶段性进展节点”。'
    },
    {
      id: 'w-initiative',
      word: 'initiative',
      phoneticUS: '/ɪˈnɪʃətɪv/',
      phoneticUK: '/ɪˈnɪʃətɪv/',
      pos: 'n.',
      meaning: '主动性；新举措；倡议',
      category: 'cet6',
      level: '高频',
      etymology: {
        parts: 'in- (进入) + it- (走) + -iative (同 initial 最初的)',
        explain: '不用别人推、自己“迈出第一步” → 主动权、积极主动性。',
        family: ['initial (adj. 最初的)', 'initiate (v. 发起；启动)']
      },
      mnemonic: '词族串记：initial（最初的）→ initiate（发起第一步）→ take the initiative（迈出主动第一步）！',
      collocations: [
        { en: 'take the initiative', zh: '主动采取行动' },
        { en: 'show initiative', zh: '展现出积极主动性' },
        { en: 'a green initiative', zh: '一项环保新举措' }
      ],
      examples: [
        { en: 'Don’t wait for perfection—take the initiative and start speaking.', zh: '别等完美了才开口，主动迈出第一步去说。' },
        { en: 'Managers love teammates who show initiative.', zh: '管理者很欣赏有主动性的队友。' }
      ],
      confusable: '辨析：active 指人“活跃好动”；show initiative 指“不用催就会主动发现并解决问题”。'
    },

    // ==================== 4. 美剧影视地道词 (media) ====================
    {
      id: 'w-binge',
      word: 'binge-watch',
      phoneticUS: '/ˈbɪndʒ wɑːtʃ/',
      phoneticUK: '/ˈbɪndʒ wɒtʃ/',
      pos: 'v.',
      meaning: '一口气狂刷剧；连看好几集',
      category: 'media',
      level: '高频',
      etymology: {
        parts: 'binge (放纵、一口气狂做某事) + watch (看)',
        explain: '流媒体时代爆红词，形容停不下来一集接一集狂追剧。',
        family: ['binge (n./v. 狂欢；放纵)', 'binge-worthy (adj. 值得一口气刷完的)']
      },
      mnemonic: '谐音画面：binge 读音像“冰激” → 抱着冰激凌一口气把整季美剧刷完！',
      collocations: [
        { en: 'binge-watch a whole season', zh: '一口气刷完一整季' },
        { en: 'a binge-worthy show', zh: '让人停不下来的下饭神剧' },
        { en: 'go on a binge', zh: '放纵狂吃/狂刷' }
      ],
      examples: [
        { en: 'I accidentally binge-watched six episodes until 2 a.m.', zh: '我一不小心狂刷了六集，看到凌晨两点。' },
        { en: 'Do you have any binge-worthy English shows to recommend?', zh: '你有什么值得一口气刷完的英文剧推荐吗？' }
      ],
      confusable: '辨析：watch TV 只是“看电视”；binge-watch 精准表达“一集接一集停不下来地狂追剧”。'
    },
    {
      id: 'w-vibe',
      word: 'vibe',
      phoneticUS: '/vaɪb/',
      phoneticUK: '/vaɪb/',
      pos: 'n. / v.',
      meaning: '氛围感；气场；感觉很合拍',
      category: 'media',
      level: '基础',
      etymology: {
        parts: 'vibration (振动、共鸣) 的口语缩写',
        explain: '一个人或一个地方散发出的“频率和气场” → 氛围、感觉。',
        family: ['good vibes (好氛围/正能量)', 'vibe with sb. (跟某人很投缘)']
      },
      mnemonic: '秒懂联想：vibration（震动频率）缩短就是 vibe → “同频共振”的感觉！美剧和 TikTok 上每天能听一百遍。',
      collocations: [
        { en: 'good vibes only', zh: '只留好心情/满满正能量' },
        { en: 'get a weird vibe from', zh: '觉得某人/某地气场怪怪的' },
        { en: 'really vibe with someone', zh: '跟某人特别合拍投缘' }
      ],
      examples: [
        { en: 'I love the chill vibe of this coffee shop.', zh: '我超爱这家咖啡馆松弛惬意的氛围。' },
        { en: 'We met yesterday and instantly vibed with each other.', zh: '我们昨天刚认识，瞬间就特别聊得来。' }
      ],
      confusable: '辨析：atmosphere 偏正式书面；口语里夸氛围好、气场合拍，用 vibe 地道十倍！'
    },
    {
      id: 'w-nail',
      word: 'nail it',
      phoneticUS: '/neɪl ɪt/',
      phoneticUK: '/neɪl ɪt/',
      pos: 'phr.',
      meaning: '完美搞定；表现太棒了；正中红心',
      category: 'media',
      level: '基础',
      etymology: {
        parts: 'nail (钉子，一锤定音把钉子精准钉进去)',
        explain: '一锤就把钉子稳稳钉准 → 完美拿下考试、面试、发音或演出！',
        family: ['hit the nail on the head (一针见血)']
      },
      mnemonic: '画面记忆：一锤子稳稳把钉子（nail）敲进木头里 → 干净利落完美搞定！夸朋友“你太牛了完美拿下”直接喊 You nailed it!。',
      collocations: [
        { en: 'You nailed it!', zh: '你完美搞定了！/太精准了！' },
        { en: 'nail the interview', zh: '稳稳拿下这场面试' },
        { en: 'nail the pronunciation', zh: '把发音拿捏得死死的' }
      ],
      examples: [
        { en: 'Your pronunciation on that sentence—you totally nailed it!', zh: '你刚才那句话的发音，简直拿捏得太准了！' },
        { en: 'She was nervous at first, but she nailed the presentation.', zh: '她一开始挺紧张，但汇报完成得极其出色。' }
      ],
      confusable: '辨析：不要每次夸人都只会说 Good job!，换成 You nailed it! 瞬间像母语者。'
    },
    {
      id: 'w-ghost',
      word: 'ghost',
      phoneticUS: '/ɡoʊst/',
      phoneticUK: '/ɡəʊst/',
      pos: 'v.',
      meaning: '玩消失；已读不回彻底断联',
      category: 'media',
      level: '基础',
      etymology: {
        parts: 'ghost (幽灵) 动词化',
        explain: '像幽灵一样凭空蒸发、消息全不回 → 玩失踪、冷暴力断联。',
        family: ['ghosting (n. 玩消失行为)', 'get ghosted (被放鸽子/被断联)']
      },
      mnemonic: '画面秒记：聊得好好的突然像鬼（ghost）一样人间蒸发，发微信永远不回！',
      collocations: [
        { en: 'get ghosted by someone', zh: '被某人已读不回玩消失' },
        { en: 'ghost a recruiter', zh: '彻底不回猎头消息' },
        { en: 'don’t ghost me', zh: '别玩消失不回我啊' }
      ],
      examples: [
        { en: 'We had a great chat, and then he completely ghosted me.', zh: '我们聊得挺开心，结果他突然人间蒸发不回消息了。' },
        { en: 'It is better to say no politely than to ghost people.', zh: '礼貌拒绝总比直接玩消失好。' }
      ],
      confusable: '辨析：ignore 是当下不理；ghost 特指“毫无解释地彻底断联消失”。'
    },
    {
      id: 'w-cringe',
      word: 'cringe',
      phoneticUS: '/krɪndʒ/',
      phoneticUK: '/krɪndʒ/',
      pos: 'v. / adj.',
      meaning: '脚趾抠地的；尬得浑身发麻；社死',
      category: 'media',
      level: '高频',
      etymology: {
        parts: '古英语 cringan (蜷缩、倒下)',
        explain: '看到太尬的场面忍不住“浑身蜷缩、脚趾抠出三室一厅” → 太尬了！',
        family: ['cringey / cringy (adj. 尬到不行的)', 'cringe-worthy (adj. 令人社死的)']
      },
      mnemonic: '动作记忆：看到三年前自己发的非主流朋友圈，瞬间缩起肩膀打冷颤——这就是 cringe！',
      collocations: [
        { en: 'so cringe', zh: '太尬了/脚趾抠地' },
        { en: 'cringe at old photos', zh: '看旧照片尬得不行' },
        { en: 'cringe-worthy joke', zh: '冷到社死的笑话' }
      ],
      examples: [
        { en: 'I still cringe whenever I read my old messages from middle school.', zh: '每次翻到初中发的消息，我都还是尬得脚趾抠地。' },
        { en: 'That pickup line was honestly so cringe.', zh: '那句搭讪台词说实话太油腻太尬了。' }
      ],
      confusable: '辨析：awkward 是普通冷场尴尬；cringe 带有“替人尴尬到起鸡皮疙瘩”的强烈生理反应。'
    },
    {
      id: 'w-chill',
      word: 'chill',
      phoneticUS: '/tʃɪl/',
      phoneticUK: '/tʃɪl/',
      pos: 'adj. / v.',
      meaning: '随和松弛的；放松歇会儿；冷静',
      category: 'media',
      level: '基础',
      etymology: {
        parts: '原意“冰凉、凉爽” → 引申为心态凉快不焦虑',
        explain: '美剧第一高频生活词：形容人好相处、地方松弛，或者在家躺平放松。',
        family: ['chill out (冷静/放松)', 'Netflix and chill (在家放松追剧)']
      },
      mnemonic: '感觉联想：大热天喝一口冰镇饮料浑身凉爽松弛下来 → chill！说人“心态超松弛好说话”就是 He’s super chill。',
      collocations: [
        { en: 'chill out', zh: '放松点/别急躁' },
        { en: 'just chilling at home', zh: '就在家躺着放松呢' },
        { en: 'a really chill person', zh: '一个特别随和好相处的人' }
      ],
      examples: [
        { en: 'Nothing much, just chilling at home with some music.', zh: '没干嘛，就在家听听歌歇着呢。' },
        { en: 'Don’t worry about being five minutes late—our boss is super chill.', zh: '迟到五分钟没事的，咱们老板人特别随和。' }
      ],
      confusable: '辨析：relax 是标准词；chill 是地道日常口语里形容“松弛感、随和”的万能词。'
    },
    {
      id: 'w-legit',
      word: 'legit',
      phoneticUS: '/ləˈdʒɪt/',
      phoneticUK: '/ləˈdʒɪt/',
      pos: 'adj. / adv.',
      meaning: '靠谱的；正经真实的；真心/确实',
      category: 'media',
      level: '高频',
      etymology: {
        parts: 'legitimate (合法的、正统的) 的口语缩写',
        explain: '既可以表示“这网站/这理由靠谱不是骗人的”，也能当副词表示“真的太…了”。',
        family: ['legitimate (adj. 合法的；正当的)']
      },
      mnemonic: '缩写关联：legitimate（合法正规）→ 砍掉尾巴变成 legit，口语里既夸“靠谱正经”又当“真心/确实（literally）”用！',
      collocations: [
        { en: 'a legit reason', zh: '正当靠谱的理由' },
        { en: 'Is this site legit?', zh: '这网站靠谱吗？' },
        { en: 'legit amazing', zh: '真心太绝了' }
      ],
      examples: [
        { en: 'That coffee shop is legit the best one in the neighborhood.', zh: '那家咖啡馆真心是这片儿最好喝的。' },
        { en: 'Before buying online, always check if the seller is legit.', zh: '网购前一定要先看看卖家靠不靠谱。' }
      ],
      confusable: '辨析：正式论文写 legitimate；日常跟朋友聊天直接说 legit，自然又地道。'
    },
    {
      id: 'w-sarcastic',
      word: 'sarcastic',
      phoneticUS: '/sɑːrˈkæstɪk/',
      phoneticUK: '/sɑːˈkæstɪk/',
      pos: 'adj.',
      meaning: '阴阳怪气的；说反话讽刺的',
      category: 'media',
      level: '高频',
      etymology: {
        parts: 'sarkazein (希腊语：咬嘴唇冷笑、割肉般尖刻)',
        explain: '用正话反说的方式挖苦或调侃（美剧《老友记》钱德勒的招牌技能！）。',
        family: ['sarcasm (n. 反话；冷嘲热讽)', 'sarcastically (adv. 讽刺地)']
      },
      mnemonic: '美剧联想：下雨忘带伞还笑着说“今天天气真棒啊！”——这种说反话就叫 being sarcastic！',
      collocations: [
        { en: 'be sarcastic', zh: '说反话/阴阳怪气' },
        { en: 'a sarcastic remark', zh: '一句讽刺的话' },
        { en: 'heavy sarcasm', zh: '满满的反讽' }
      ],
      examples: [
        { en: 'Wait, are you being serious or just sarcastic?', zh: '等等，你是认真的还是在说反话？' },
        { en: 'Sarcasm does not always translate well over text messages.', zh: '发文字消息时，说反话很容易让人误会。' }
      ],
      confusable: '辨析：ironic 指“事情本身充满巧合反差（如消防局着火）”；sarcastic 特指“人故意说反话嘲讽”。'
    },
    {
      id: 'w-spoil',
      word: 'spoiler',
      phoneticUS: '/ˈspɔɪlər/',
      phoneticUK: '/ˈspɔɪlə/',
      pos: 'n.',
      meaning: '剧透；扫兴的人或物',
      category: 'media',
      level: '基础',
      etymology: {
        parts: 'spoil (破坏、宠坏、变质) + -er',
        explain: '提前把结局说出来“破坏”别人观影乐趣的东西 → 剧透！',
        family: ['spoil (v. 剧透；宠坏；变质)', 'spoiler alert (剧透预警)']
      },
      mnemonic: '影迷必会：spoil = 毁掉兴致 → No spoilers please!（千万别剧透！）Spoiler alert!（前方剧透预警！）',
      collocations: [
        { en: 'Spoiler alert!', zh: '前方剧透预警！' },
        { en: 'no spoilers', zh: '别剧透' },
        { en: 'spoil the ending', zh: '把结局给剧透了' }
      ],
      examples: [
        { en: 'Don’t tell me what happens—I hate spoilers!', zh: '别告诉我后面发生了啥，我最讨厌剧透了！' },
        { en: 'Spoiler alert: the detective turns out to be the main suspect.', zh: '剧透预警：那个侦探最后竟然是头号嫌疑人。' }
      ],
      confusable: '辨析：spoil 还有“食物变质”（Milk spoils fast）和“溺爱孩子”（spoil a child）两个高频义，一词三收！'
    },
    {
      id: 'w-plot-twist',
      word: 'cliffhanger',
      phoneticUS: '/ˈklɪfhæŋər/',
      phoneticUK: '/ˈklɪfhæŋə/',
      pos: 'n.',
      meaning: '悬念结尾；吊胃口的卡点',
      category: 'media',
      level: '高频',
      etymology: {
        parts: 'cliff (悬崖) + hanger (挂着的人)',
        explain: '一集演到主角正“挂在悬崖边”突然黑屏出字幕，让你抓心挠肝等下一集 → 悬念卡点！',
        family: ['end on a cliffhanger (留悬念结尾)']
      },
      mnemonic: '画面秒记：cliff（悬崖）+ hang（挂着）→ 把主角挂在悬崖上就“下集待续”，简直急死人！',
      collocations: [
        { en: 'end on a cliffhanger', zh: '停在一个超级吊胃口的悬念上' },
        { en: 'a huge cliffhanger', zh: '巨大的悬念' },
        { en: 'leave viewers hanging', zh: '把观众胃口吊得足足的' }
      ],
      examples: [
        { en: 'I cannot believe they ended the season on such a crazy cliffhanger!', zh: '真不敢相信他们这季停在这么疯狂的悬念上！' },
        { en: 'Every chapter of this thriller finishes with a cliffhanger.', zh: '这本悬疑小说每一章结尾都留着钩子。' }
      ],
      confusable: '辨析：plot twist 是“剧情惊天反转”；cliffhanger 是“在最紧张的时刻戛然而止吊胃口”。'
    },
    {
      id: 'w-hyped',
      word: 'hyped',
      phoneticUS: '/haɪpt/',
      phoneticUK: '/haɪpt/',
      pos: 'adj.',
      meaning: '超级兴奋期待的；被炒热的',
      category: 'media',
      level: '高频',
      etymology: {
        parts: 'hype (造势、热炒、让人亢奋) + -ed',
        explain: '被期待感点燃到“热血沸腾” → 超级期待、嗨起来了。',
        family: ['hype (n. 炒作热度)', 'overhyped (adj. 被吹过头的)']
      },
      mnemonic: '谐音联想：hype 谐音“嗨爆” → I’m so hyped!（我期待得嗨爆了！）相反，overhyped 就是“被吹过头、名不副实”。',
      collocations: [
        { en: 'be hyped for the concert', zh: '超期待这场演唱会' },
        { en: 'live up to the hype', zh: '名副其实/不负期待' },
        { en: 'a bit overhyped', zh: '有点被吹过头了' }
      ],
      examples: [
        { en: 'Everyone is super hyped for the new season dropping next week.', zh: '大家都在超兴奋地期待下周开播的新一季。' },
        { en: 'Honestly, that viral café totally lived up to the hype.', zh: '说实话，那家网红咖啡馆真的名不虚传。' }
      ],
      confusable: '辨析：excited 很标准；跟年轻人或朋友聊电影/游戏/球赛，说 I’m so hyped! 更有感染力。'
    },
    {
      id: 'w-relatable',
      word: 'relatable',
      phoneticUS: '/rɪˈleɪtəbl/',
      phoneticUK: '/rɪˈleɪtəbl/',
      pos: 'adj.',
      meaning: '有共鸣的；太真实了（演我本人）',
      category: 'media',
      level: '高频',
      etymology: {
        parts: 'relate (产生联系/共情) + -able (能够…的)',
        explain: '看完觉得“这不就是我本人吗”、能产生强烈代入感 → 太有共鸣了。',
        family: ['relate to (感同身受)', 'relatability (n. 共鸣感)']
      },
      mnemonic: '刷评论必见：看到搞笑段子吐槽周一不想起床，外国网友弹幕刷屏就三个词：So relatable!（太真实了，简直演我！）',
      collocations: [
        { en: 'so relatable', zh: '太真实了/深有共鸣' },
        { en: 'a relatable character', zh: '接地气让人有共鸣的角色' },
        { en: 'I can totally relate', zh: '我太懂这种感受了' }
      ],
      examples: [
        { en: 'Her comedy sketches about working from home are painfully relatable.', zh: '她拍的那些居家办公搞笑短剧真实到扎心。' },
        { en: 'Good stories work because the struggles feel relatable.', zh: '好故事动人，是因为里面的挣扎让人感同身受。' }
      ],
      confusable: '辨析：similar 只是客观“相似”；relatable 专指情感和生活体验上的“太真实、戳中我了”。'
    },

    // ==================== 5. 易混词深度辨析 (confusable) ====================
    {
      id: 'w-adapt-adopt',
      word: 'adapt',
      phoneticUS: '/əˈdæpt/',
      phoneticUK: '/əˈdæpt/',
      pos: 'v.',
      meaning: '适应；改编（注意区分 adopt）',
      category: 'confusable',
      level: '高频',
      etymology: {
        parts: 'ad- (去) + apt (合适的，如 apt 恰当的)',
        explain: '让自己变得“合适”新环境 → 适应；改得合适银幕 → 改编。',
        family: ['adaptable (adj. 适应力强的)', 'adaptation (n. 适应；改编版)']
      },
      mnemonic: '黄金字母法：adApt 里有个 A → A = Adjust（调整适应）；adOpt 里有个 O → O = Option（挑选收养/采纳方案）！一秒再也不混！',
      collocations: [
        { en: 'adapt to a new environment', zh: '适应新环境' },
        { en: 'adapted from a novel', zh: '改编自一部小说' },
        { en: 'highly adaptable', zh: '适应能力极强' }
      ],
      examples: [
        { en: 'It took me a few weeks to adapt to the fast pace of the city.', zh: '我花了几周才适应这座城市的快节奏。' },
        { en: 'The hit series was adapted from a best-selling sci-fi book.', zh: '这部热播剧改编自一本畅销科幻小说。' }
      ],
      confusable: '高频易混三兄弟：adapt (A=调整适应/改编) vs adopt (O=选择收养/采纳) vs adept (E=老练精通的, Expert)！'
    },
    {
      id: 'w-affect-effect',
      word: 'affect',
      phoneticUS: '/əˈfekt/',
      phoneticUK: '/əˈfekt/',
      pos: 'v.',
      meaning: '影响（动词！区分 effect）',
      category: 'confusable',
      level: '基础',
      etymology: {
        parts: 'af- (向) + fect- (做、产生作用)',
        explain: '对某事物“施加作用” → 影响（99% 的场景作动词）。',
        family: ['effect (n. 效果、影响)', 'effective (adj. 有效的)']
      },
      mnemonic: 'RAVEN 记忆法则：A = Action（动词 affect 影响）；E = End result（名词 effect 最终效果）！例：Sleep affects (动词) your memory; it has a huge effect (名词).',
      collocations: [
        { en: 'directly affect', zh: '直接影响' },
        { en: 'affect one’s mood', zh: '影响情绪' },
        { en: 'be deeply affected by', zh: '深受……影响/触动' }
      ],
      examples: [
        { en: 'Lack of sleep can seriously affect your ability to memorize words.', zh: '睡眠不足会严重影响你记单词的能力。' },
        { en: 'How will the weather affect our weekend hiking plan?', zh: '天气会影响我们周末的徒步计划吗？' }
      ],
      confusable: '辨析：affect 几乎总作动词（vt. 影响）；effect 几乎总作名词（n. 影响/效果，常用 have an effect on）。'
    },
    {
      id: 'w-compliment',
      word: 'compliment',
      phoneticUS: '/ˈkɑːmplɪmənt/',
      phoneticUK: '/ˈkɒmplɪmənt/',
      pos: 'n. / v.',
      meaning: '赞美；夸奖（区分 complement）',
      category: 'confusable',
      level: '高频',
      etymology: {
        parts: '源自法语 compliment (礼貌致意、夸赞)',
        explain: '表达欣赏的夸奖话，形容词 complimentary 还有“免费赠送的”之意！',
        family: ['complimentary (adj. 赞美的；免费赠送的)']
      },
      mnemonic: '字母秒分：complIment 里有 “I”（我）→ “I like your style!” 夸赞别人！complEment 里有 “E” → Enhance / Complete（互补完善）！',
      collocations: [
        { en: 'pay someone a compliment', zh: '夸奖某人' },
        { en: 'take it as a compliment', zh: '把它当作夸奖' },
        { en: 'complimentary breakfast', zh: '酒店免费早餐' }
      ],
      examples: [
        { en: 'She paid me a really nice compliment on my English accent.', zh: '她狠狠夸了我的英语口音。' },
        { en: 'Hotel guests enjoy complimentary coffee in the lobby.', zh: '住店客人可以在大堂享用免费咖啡。' }
      ],
      confusable: '辨析：compliment (带 i) = 夸奖/免费；complement (带 e) = 互补搭配（如红酒配牛排 complement each other）。'
    },
    {
      id: 'w-stationery',
      word: 'stationery',
      phoneticUS: '/ˈsteɪʃəneri/',
      phoneticUK: '/ˈsteɪʃənəri/',
      pos: 'n.',
      meaning: '文具；信纸（区分 stationary）',
      category: 'confusable',
      level: '进阶',
      etymology: {
        parts: 'stationer (旧时在大学固定摊位卖书纸的商贩) + -y',
        explain: '专指笔、本子、信封等文具用品（不可数名词）。',
        family: ['stationery store (文具店)']
      },
      mnemonic: '神级字母钩子：stationEry 含 E → Envelopes & pEns（信封和笔 = 文具）！stationAry 含 A → stAnding still / pArked（静止不动的）！',
      collocations: [
        { en: 'office stationery', zh: '办公文具' },
        { en: 'a stationery shop', zh: '文具店' },
        { en: 'stationary bike', zh: '健身房固定单车（带 a！）' }
      ],
      examples: [
        { en: 'I can never walk out of a stationery shop empty-handed.', zh: '我每次逛文具店都绝不可能空手出来。' },
        { en: 'She bought new stationery before the semester started.', zh: '开学前她买了些新文具。' }
      ],
      confusable: '辨析：stationery (er = pen/paper 文具) vs stationary (ar = park 静止不动的，如 stationary traffic 纹丝不动的车流)。'
    },
    {
      id: 'w-empathy',
      word: 'empathy',
      phoneticUS: '/ˈempəθi/',
      phoneticUK: '/ˈempəθi/',
      pos: 'n.',
      meaning: '共情；感同身受（区分 sympathy）',
      category: 'confusable',
      level: '高频',
      etymology: {
        parts: 'em- (进入内部) + path- (感受、情感)',
        explain: '走进对方内心深处“亲身体验”对方的感受 → 共情能力。',
        family: ['empathetic (adj. 富有共情力的)', 'empathize (v. 产生共情)']
      },
      mnemonic: '词根对比：em-（进入里面）+ pathy（感受）= 设身处地共情；sym-（一起/旁观）+ pathy = sympathy（同情、可怜对方）。',
      collocations: [
        { en: 'show empathy', zh: '展现共情力' },
        { en: 'lack of empathy', zh: '缺乏共情能力' },
        { en: 'empathize with someone', zh: '对某人感同身受' }
      ],
      examples: [
        { en: 'Good communication starts with listening and empathy.', zh: '好的沟通始于倾听与共情。' },
        { en: 'She has deep empathy for people learning a new language.', zh: '她对正在学一门新语言的人特别能感同身受。' }
      ],
      confusable: '辨析：sympathy 是站在岸上说“你好可怜啊（同情）”；empathy 是跳进水里陪你感受“我懂你有多难（共情）”。'
    },
    {
      id: 'w-desert-dessert',
      word: 'dessert',
      phoneticUS: '/dɪˈzɜːrt/',
      phoneticUK: '/dɪˈzɜːt/',
      pos: 'n.',
      meaning: '甜点；餐后甜品（区分 desert）',
      category: 'confusable',
      level: '基础',
      etymology: {
        parts: '法语 desservir (撤掉主菜盘子之后端上的点心)',
        explain: '重音在第二音节！拼写有两个 s。',
        family: ['dessert menu (甜品单)', 'have room for dessert (还有胃口吃甜点)']
      },
      mnemonic: '全网最管用记忆法：deSSert 有两个 S → 好吃的甜点你总是想要“双份”（Double S = Strawberry Shortcake / Sweet）！而 deSert 沙漠荒凉得只有一个 S！',
      collocations: [
        { en: 'save room for dessert', zh: '留点肚子吃甜点' },
        { en: 'skip dessert', zh: '不吃甜点了' },
        { en: 'for dessert', zh: '作为餐后甜品' }
      ],
      examples: [
        { en: 'I am pretty full, but I always have room for dessert.', zh: '我已经挺饱了，但我永远有第二个胃留给甜点。' },
        { en: 'What would you like for dessert—cheesecake or ice cream?', zh: '甜点你想吃点啥，芝士蛋糕还是冰淇淋？' }
      ],
      confusable: '辨析：dessert /dɪˈzɜːrt/ (两s=甜点) vs desert /ˈdezərt/ (一s名词=沙漠) vs desert /dɪˈzɜːrt/ (一s动词=遗弃)！'
    },
    {
      id: 'w-principal',
      word: 'principle',
      phoneticUS: '/ˈprɪnsəpl/',
      phoneticUK: '/ˈprɪnsəpl/',
      pos: 'n.',
      meaning: '原则；基本原理（区分 principal）',
      category: 'confusable',
      level: '高频',
      etymology: {
        parts: 'prim- (第一) + cap- (抓，根源) → 根本法则',
        explain: '道德准则或科学基本原理，永远只作名词！',
        family: ['in principle (原则上)', 'stick to one’s principles (坚守原则)']
      },
      mnemonic: '结尾秒杀法：princiPLE 以 le 结尾 → RuLE（规则/原则）也以 le 结尾！而 princiPAL 以 pal 结尾 → 校长是你的 PAL（好朋友/主要人物）！',
      collocations: [
        { en: 'in principle', zh: '原则上；大体上' },
        { en: 'basic principles', zh: '基本原理' },
        { en: 'a person of principle', zh: '有原则的人' }
      ],
      examples: [
        { en: 'Spaced repetition works on a simple scientific principle.', zh: '间隔重复法基于一个简洁的科学原理。' },
        { en: 'We agree in principle, though we still need to work out the details.', zh: '我们原则上同意，不过细节还得再敲定。' }
      ],
      confusable: '辨析：principle (le=rule 原则/原理) vs principal (pal=校长；主要的；本金)。'
    },
    {
      id: 'w-sensible',
      word: 'sensible',
      phoneticUS: '/ˈsensəbl/',
      phoneticUK: '/ˈsensəbl/',
      pos: 'adj.',
      meaning: '明智的；理智务实的（区分 sensitive）',
      category: 'confusable',
      level: '高频',
      etymology: {
        parts: 'sens- (理智、常识，同 common sense) + -ible',
        explain: '具有“常识和判断力”的 → 懂事的、明智的、合情理的。',
        family: ['common sense (常识)', 'sensibly (adv. 明智地)']
      },
      mnemonic: '避坑提醒：千万别把 sensible 翻译成“感性的/敏感的”！记住：sensible = has common sense（有常识、明智）；sensitive 才是“敏感的”！',
      collocations: [
        { en: 'a sensible decision', zh: '明智的决定' },
        { en: 'sensible advice', zh: '中肯理智的建议' },
        { en: 'wear sensible shoes', zh: '穿双实用好走路的鞋' }
      ],
      examples: [
        { en: 'Bringing an umbrella today turned out to be a very sensible move.', zh: '今天带伞结果证明是个非常明智的举动。' },
        { en: 'She is very sensible about managing her time and money.', zh: '她在规划时间和花钱方面非常理智。' }
      ],
      confusable: '辨析：中国学生头号陷阱！sensible = 明智理智的；sensitive = 敏感的（易过敏/易玻璃心/对细节敏锐）。'
    },
    {
      id: 'w-ensure',
      word: 'ensure',
      phoneticUS: '/ɪnˈʃʊr/',
      phoneticUK: '/ɪnˈʃʊə/',
      pos: 'v.',
      meaning: '确保；保证（区分 assure / insure）',
      category: 'confusable',
      level: '高频',
      etymology: {
        parts: 'en- (使) + sure (确定)',
        explain: '使某件事“确定发生或万无一失” → 确保。',
        family: ['assure (v. 向某人担保宽慰)', 'insure (v. 买保险)']
      },
      mnemonic: '三兄弟一口气拿下：Ensure = make sure（确保事情发生）；Assure = 向“人(A person)”打保票让对方安心；Insure = 买“Insurance 保险”！',
      collocations: [
        { en: 'ensure safety', zh: '确保安全' },
        { en: 'ensure that everything runs smoothly', zh: '确保一切顺利进行' },
        { en: 'ensure high quality', zh: '保证高质量' }
      ],
      examples: [
        { en: 'Reviewing words before bed helps ensure better retention.', zh: '睡前复习单词有助于确保更好的记忆留存。' },
        { en: 'Please double-check the address to ensure timely delivery.', zh: '请再核对一下地址，确保准时送达。' }
      ],
      confusable: '辨析：ensure + 事情（确保某事）；assure + 人（向某人保证，如 I assure you）；insure + 财产/人（投保）。'
    },
    {
      id: 'w-immigrate',
      word: 'immigrate',
      phoneticUS: '/ˈɪmɪɡreɪt/',
      phoneticUK: '/ˈɪmɪɡreɪt/',
      pos: 'v.',
      meaning: '移居入境（区分 emigrate / migrate）',
      category: 'confusable',
      level: '进阶',
      etymology: {
        parts: 'im- (进入 in) + migr- (迁徙) + -ate',
        explain: '从外面“迁进来”定居 → 移居入境（常配介词 to）。',
        family: ['immigrant (n. 外来移民)', 'emigrate (v. 移出国外)', 'migrate (v. 迁徙)']
      },
      mnemonic: '首字母神钩：Immigrate = I（In 移进来，配 to）；Emigrate = E（Exit 移出去，配 from）；Migrate = 候鸟或人口周期性“迁徙”！',
      collocations: [
        { en: 'immigrate to Canada', zh: '移民到加拿大' },
        { en: 'emigrate from one’s homeland', zh: '从祖国移居海外' },
        { en: 'seasonal migration', zh: '季节性迁徙' }
      ],
      examples: [
        { en: 'Her grandparents immigrated to the US in the 1970s.', zh: '她的祖父母在1970年代移民到了美国。' },
        { en: 'Many birds migrate south every autumn.', zh: '每年秋天许多鸟类都会南迁。' }
      ],
      confusable: '辨析：方向决定前缀：in -> immigrate to (迁入)；exit -> emigrate from (迁出)。'
    },
    {
      id: 'w-lose-loose',
      word: 'loose',
      phoneticUS: '/luːs/',
      phoneticUK: '/luːs/',
      pos: 'adj.',
      meaning: '宽松的；松动的（区分 lose）',
      category: 'confusable',
      level: '基础',
      etymology: {
        parts: '古北欧语 lauss (松开的、未绑紧的)',
        explain: '注意尾音读清辅音 /s/，不要和动词 lose /luːz/ 混读！',
        family: ['loosen (v. 松开)', 'loosely (adv. 宽松地；大致地)']
      },
      mnemonic: '字母数量法：lose 丢了一个 o（丢了 = 失去/输掉）；loose 有两个松松垮垮的 oo（裤腰带太松 = 宽松）！',
      collocations: [
        { en: 'loose-fitting clothes', zh: '宽松版型的衣服' },
        { en: 'a loose tooth', zh: '一颗松动的牙齿' },
        { en: 'lose track of time', zh: '忘了时间（动词 lose！）' }
      ],
      examples: [
        { en: 'I prefer wearing loose T-shirts when studying at home.', zh: '在家学习时我更喜欢穿宽松的 T 恤。' },
        { en: 'Watch out, the door handle is a little loose.', zh: '小心点，门把手有点松了。' }
      ],
      confusable: '辨析：loose /luːs/ (形容词：松的，两个o) vs lose /luːz/ (动词：丢失、输掉，一个o)。'
    },
    {
      id: 'w-economic',
      word: 'economical',
      phoneticUS: '/ˌekəˈnɑːmɪkl/',
      phoneticUK: '/ˌiːkəˈnɒmɪkl/',
      pos: 'adj.',
      meaning: '省钱的；实惠节能的（区分 economic）',
      category: 'confusable',
      level: '高频',
      etymology: {
        parts: 'economy (经济、节约) + -ical',
        explain: '带 -al 尾巴特指“省钱、省油、性价比高”；不带 -al 的 economic 指宏观“经济领域的”。',
        family: ['economic (adj. 经济的)', 'economy (n. 经济；经济舱)']
      },
      mnemonic: '后缀口诀：economic 是国家大“经济”（economic growth 经济增长）；多了一个 al 的 economical 记住 “AL = 精打细算 ALL 省钱”！',
      collocations: [
        { en: 'an economical car', zh: '一辆很省油的车' },
        { en: 'economical way to travel', zh: '省钱实惠的旅行方式' },
        { en: 'economic development', zh: '经济发展（不带 al！）' }
      ],
      examples: [
        { en: 'Cooking at home is much more economical than ordering takeout every day.', zh: '在家做饭比天天点外卖划算省钱得多。' },
        { en: 'Electric cars are becoming more economical for daily commuting.', zh: '电动车在日常通勤上越来越省钱了。' }
      ],
      confusable: '辨析：四六级考研常考陷阱！economic = 经济学的/经济上的；economical = 节约的/省钱省资源的。'
    }
  ];

  // ==================== 地道口语对比库（中式 vs 母语者） ====================
  const SPOKEN_CATEGORIES = {
    all: '全部场景',
    greeting: '日常寒暄',
    dining: '点餐出行',
    work: '职场沟通',
    emotion: '情绪表达',
    slang: '美剧俚语',
    connector: '万能过渡词'
  };

  const SPOKEN_EXPRESSIONS = [
    {
      id: 'sp-1',
      category: 'greeting',
      scene: '好久不见打招呼',
      chinglish: 'Long time no see. How are you? I’m fine, thank you, and you?',
      native: 'Hey! It’s been ages—how’ve you been?',
      casual: 'What’s up! Haven’t seen you in forever!',
      formal: 'It’s wonderful to see you again. How have things been going?',
      pronunciationTip: 'how’ve you been 连读成 /haʊvjə bɪn/，have 弱读，语调尾部自然上扬显得热情。',
      exampleEn: 'Hey Alex! It’s been ages—how’ve you been? Still loving the new job?',
      exampleZh: '嗨 Alex！好久不见啦，最近怎么样？新工作还喜欢吗？',
      note: '教科书式的 “I’m fine, thank you, and you?” 老外几乎不说，回一句 “Pretty good, thanks! How about you?” 或 “Can’t complain!” 就非常自然。'
    },
    {
      id: 'sp-2',
      category: 'greeting',
      scene: '别人说谢谢时的自然回应',
      chinglish: 'You are welcome. (每次都只说这一句)',
      native: 'No worries! Anytime.',
      casual: 'Sure thing! / Don’t mention it.',
      formal: 'My pleasure. Happy to help.',
      pronunciationTip: 'No worries 里的 worries 轻快带过；My pleasure 中间不要停顿太久。',
      exampleEn: 'Thanks so much for sending those notes! — No worries, anytime!',
      exampleZh: '太感谢你把笔记发给我了！——没事儿，随时找我！',
      note: '帮了小忙说 No worries / No problem；帮了正经忙或客户说 My pleasure / Happy to help 更有温度。'
    },
    {
      id: 'sp-3',
      category: 'greeting',
      scene: '准备告别散场',
      chinglish: 'I have to go home now. Bye-bye.',
      native: 'I’d better get going. Catch you later!',
      casual: 'I’m gonna head out. Text me when you get home!',
      formal: 'It was great catching up. I should get going now.',
      pronunciationTip: 'gonna = going to（弱读 /ˈɡənə/）；head out 连读成 /he-daʊt/，d 轻拍成闪音。',
      exampleEn: 'Look at the time—I’d better get going. Catch you next week!',
      exampleZh: '哎呀都这么晚了，我得先走了。下周见！',
      note: 'head out / take off 是母语者表示“先撤了、出发了”的超高频口语动词短语。'
    },
    {
      id: 'sp-4',
      category: 'greeting',
      scene: '没听清想让对方再说一遍',
      chinglish: 'What? Say it again. / Pardon?',
      native: 'Sorry, I didn’t quite catch that—could you say that again?',
      casual: 'Sorry, missed that. Come again?',
      formal: 'Excuse me, would you mind repeating that last part?',
      pronunciationTip: 'didn’t quite catch 的 t 失去爆破（几乎不发出清晰 t 音），直接滑向 quite。',
      exampleEn: 'Sorry, it’s a bit noisy in here—I didn’t quite catch that.',
      exampleZh: '抱歉，这儿有点吵，我刚才没太听清。',
      note: '单独说 “What?” 或 “Say it again” 听起来有点冲；用 didn’t quite catch that 礼貌又地道！'
    },
    {
      id: 'sp-5',
      category: 'greeting',
      scene: '约朋友有空出来玩',
      chinglish: 'Do you have time this weekend? Let’s play together.',
      native: 'Are you free this weekend? Wanna grab coffee and catch up?',
      casual: 'Down to hang out on Saturday?',
      formal: 'Would you happen to be free for lunch sometime next week?',
      pronunciationTip: 'Wanna = Want to（/ˈwɑːnə/）；catch up 连读成 /kæ-tʃʌp/。',
      exampleEn: 'Are you free this Saturday? Wanna grab coffee and catch up?',
      exampleZh: '这周六有空吗？要不要一起喝杯咖啡叙叙旧？',
      note: '避坑！成年人约玩绝不要说 play together（那是小朋友过家家），要说 hang out / grab coffee / catch up！'
    },
    {
      id: 'sp-6',
      category: 'dining',
      scene: '在咖啡馆/餐厅点单',
      chinglish: 'I want an iced latte. Give me less ice.',
      native: 'Could I get an iced latte with light ice, please?',
      casual: 'Can I do a medium iced latte, easy on the ice?',
      formal: 'May I have an iced latte with less ice, please?',
      pronunciationTip: 'Could I get 连读成 /kʊ-daɪ ɡet/，语气轻柔上扬。',
      exampleEn: 'Hi there! Could I get a medium iced oat latte with light ice, please?',
      exampleZh: '你好！我可以要一杯中杯冰燕麦拿铁，少冰，谢谢！',
      note: '用 “Could I get...” 或 “I’ll have...” 代替命令式的 “I want / Give me”；少冰地道说法是 light ice / easy on the ice，去冰是 no ice！'
    },
    {
      id: 'sp-7',
      category: 'dining',
      scene: '打包带走还是堂食',
      chinglish: 'Eat here or take away? I want to take out.',
      native: 'For here or to go? — To go, please.',
      casual: 'I’ll take it to go, thanks.',
      formal: 'Could we have the leftovers packed to go?',
      pronunciationTip: 'to go 的 to 弱读成 /tə ɡoʊ/，干脆利落。',
      exampleEn: 'Will that be for here or to go? — To go, please, and could I get a napkin?',
      exampleZh: '堂食还是带走？——带走谢谢，能给我拿张纸巾吗？',
      note: '北美餐厅99%问 “For here or to go?”（英式常用 eat in or takeaway）；打包剩菜说 “Could I get a box / to-go box?”。'
    },
    {
      id: 'sp-8',
      category: 'dining',
      scene: '餐厅买单结账',
      chinglish: 'Waiter, pay money! / Give me the bill.',
      native: 'Excuse me, could we get the check when you have a moment?',
      casual: 'Ready for the check whenever you are!',
      formal: 'Could we have the bill, please?',
      pronunciationTip: 'could we get 连读流畅，when you 轻读成 /wenjə/。',
      exampleEn: 'Everything was delicious! Could we get the check when you have a sec?',
      exampleZh: '菜都超好吃！你方便的时候能帮我们买下单吗？',
      note: '千万别喊 “Waiter!”（显得不礼貌），眼神示意挥挥手说 Excuse me；美式用 check，英式用 bill。'
    },
    {
      id: 'sp-9',
      category: 'dining',
      scene: '问路与确认方向',
      chinglish: 'Where is the subway station? Tell me how to go.',
      native: 'Excuse me, could you point me toward the nearest subway station?',
      casual: 'Hey, do you happen to know where the nearest metro is?',
      formal: 'Pardon me, could you tell me the best way to get to the station?',
      pronunciationTip: 'do you happen to 连读成 /dʒə ˈhæpən tə/，极其自然的软化语气。',
      exampleEn: 'Excuse me, do you happen to know if this train stops at Central Station?',
      exampleZh: '打扰一下，请问您知道这趟车停中央车站吗？',
      note: '加上 “do you happen to know...” 瞬间显得礼貌又体贴，对方就算不知道也不会尴尬。'
    },
    {
      id: 'sp-10',
      category: 'dining',
      scene: '夸东西超级好吃',
      chinglish: 'It is very delicious. (只会用 delicious)',
      native: 'Oh wow, this hits the spot!',
      casual: 'This is insanely good! / So tasty!',
      formal: 'This dish is absolutely phenomenal.',
      pronunciationTip: 'hits the spot 的 t 轻微吞音，重音落在 hits 和 spot 上更有满足感。',
      exampleEn: 'A hot bowl of noodle soup on a cold night—man, this really hits the spot!',
      exampleZh: '大冷天来一碗热汤面——天哪，太舒坦太对胃口了！',
      note: 'hit the spot 形容吃喝到了刚好解馋解渴的东西，“正中下怀、太舒坦了”！'
    },
    {
      id: 'sp-11',
      category: 'work',
      scene: '礼貌催进度 / 跟进进展',
      chinglish: 'Did you finish it? Hurry up, I am waiting.',
      native: 'Just checking in on this—any updates on your end?',
      casual: 'Hey, quick ping! How’s that coming along?',
      formal: 'I wanted to follow up on the timeline and see if you need anything from my side.',
      pronunciationTip: 'checking in on 连续辅元连读：/ˈtʃekɪŋ-ɪ-nɑːn/。',
      exampleEn: 'Hey Sam, just checking in on the design draft—let me know if you’re blocked on anything.',
      exampleZh: '嗨 Sam，顺便跟进下设计稿进展——有啥卡住的地方随时跟我说。',
      note: '外企沟通黄金句式：“Just checking in...” + “let me know if you need anything”，既催了进度又显体贴！'
    },
    {
      id: 'sp-12',
      category: 'work',
      scene: '手头很忙，稍后处理',
      chinglish: 'I am very busy now. Wait a minute, I do it later.',
      native: 'I have a lot on my plate right now—I’ll get back to you by 3 p.m.',
      casual: 'Kinda swamped at the moment, can I circle back in an hour?',
      formal: 'I’m currently tied up with a deadline; I will follow up this afternoon.',
      pronunciationTip: 'lot on my plate 连读 /lɑː-tɑːn/（美式闪音 Flap T，听起来像轻 d）。',
      exampleEn: 'I’ve got a lot on my plate this morning, so let’s touch base after lunch.',
      exampleZh: '我今早手里活堆满了，咱们午饭后再碰一下吧。',
      note: 'have a lot on my plate（盘子装满了）和 be swamped（忙淹了）比 I’m busy 形象专业得多！'
    },
    {
      id: 'sp-13',
      category: 'work',
      scene: '委婉表达不同意见',
      chinglish: 'No, I don’t agree with you. Your idea is wrong.',
      native: 'I see where you’re coming from, though I have a slightly different take.',
      casual: 'Fair point, but what if we look at it this way?',
      formal: 'That’s a valid perspective; however, I wonder if we should consider...',
      pronunciationTip: 'where you’re coming from 流畅连读，重音落在 see 和 slightly 上。',
      exampleEn: 'I see where you’re coming from, though I think launching a smaller version first is safer.',
      exampleZh: '我理解你的出发点，不过我觉得先发一个小版本会更稳妥。',
      note: '先肯定对方立场（I see where you’re coming from / Fair point），再引出自己的观点（different take），高情商必杀技！'
    },
    {
      id: 'sp-14',
      category: 'work',
      scene: '开会听不懂想确认细节',
      chinglish: 'I don’t understand what you mean.',
      native: 'Just to make sure we’re on the same page, do you mean...?',
      casual: 'Hold on, just so I’m following—we’re shipping on Friday, right?',
      formal: 'Could I clarify one detail to ensure we’re fully aligned?',
      pronunciationTip: 'make sure we’re 紧凑连读，语调平稳专业。',
      exampleEn: 'Just to make sure we’re on the same page, are we targeting mobile users first?',
      exampleZh: '为了确保咱们理解一致，你的意思是咱们先重点做手机端用户对吧？',
      note: 'on the same page（翻到同一页上）= 信息对齐、想法一致，每天开会都会用到！'
    },
    {
      id: 'sp-15',
      category: 'work',
      scene: '表示完全赞同',
      chinglish: 'Yes, I totally agree. Good idea.',
      native: 'That makes total sense. I’m 100% on board.',
      casual: 'Spot on! Count me in.',
      formal: 'I completely concur with that approach.',
      pronunciationTip: 'makes total sense 的 s 和 t 衔接紧凑，on board 饱满收尾。',
      exampleEn: 'Focusing on speaking plus spaced repetition? That makes total sense—I’m all in.',
      exampleZh: '把口语和间隔重复结合起来？太有道理了，我举双手赞成！',
      note: 'makes sense（有道理）和 on board（上船/支持加入）是职场肯定别人最自然的说法。'
    },
    {
      id: 'sp-16',
      category: 'emotion',
      scene: '今天累瘫了',
      chinglish: 'I am very, very tired today.',
      native: 'I’m completely wiped out today.',
      casual: 'I’m dead tired / totally beat.',
      formal: 'It’s been a really long day; I’m quite exhausted.',
      pronunciationTip: 'wiped out 连读成 /waɪp-taʊt/，d 轻化。',
      exampleEn: 'After three meetings back-to-back, I’m completely wiped out.',
      exampleZh: '连着开了三个会，我现在彻底累瘫了。',
      note: 'wiped out / beat / drained 精准表达“电量归零累瘫”的感觉，别总只说 very tired！'
    },
    {
      id: 'sp-17',
      category: 'emotion',
      scene: '安慰焦虑的朋友',
      chinglish: 'Don’t worry. Everything will be OK.',
      native: 'Take it easy—you’ve got this, one step at a time.',
      casual: 'Deep breath! You’re gonna crush it.',
      formal: 'Please don’t stress too much; you are very well prepared.',
      pronunciationTip: 'Take it easy 连读 /teɪ-kɪ-diːzi/（两次闪音+辅元连读，经典必练句！）。',
      exampleEn: 'Don’t sweat the small mistakes—you’ve got this!',
      exampleZh: '别太纠结那些小失误，你绝对没问题的！',
      note: 'You’ve got this!（你行的/拿捏得住！）是欧美最暖心、最常用的加油打气句。'
    },
    {
      id: 'sp-18',
      category: 'emotion',
      scene: '极度惊喜/太开心了',
      chinglish: 'I am very happy to hear that!',
      native: 'No way! I’m thrilled for you!',
      casual: 'Shut up—seriously?! That’s awesome!',
      formal: 'Congratulations! I’m genuinely delighted to hear the news.',
      pronunciationTip: 'No way! 语调先降后扬表示难以置信的惊喜；thrilled 注意咬舌音 /θ/。',
      exampleEn: 'You passed the exam on the first try? No way—I’m so thrilled for you!',
      exampleZh: '你一次就考过了？不是吧——真替你高兴！',
      note: '注意！熟人聊八卦听见惊人好消息喊 “Shut up!” 不是让你闭嘴，而是“别逗了！真的假的！”。'
    },
    {
      id: 'sp-19',
      category: 'emotion',
      scene: '很纠结拿不定主意',
      chinglish: 'I cannot decide. I don’t know which one to choose.',
      native: 'I’m kind of torn between the two options.',
      casual: 'I’m on the fence about this one.',
      formal: 'I’m still weighing the pros and cons.',
      pronunciationTip: 'kind of 口语常缩读为 kinda /ˈkaɪndə/。',
      exampleEn: 'I’m torn between staying in tonight and going to the gym.',
      exampleZh: '我正纠结今晚是在家宅着还是去健身房呢。',
      note: 'be torn between A and B（像被拉扯成两半）和 be on the fence（骑墙观望）超级传神！'
    },
    {
      id: 'sp-20',
      category: 'emotion',
      scene: '太尴尬 / 搞砸了自嘲',
      chinglish: 'Oh no, I made a big mistake. So bad.',
      native: 'My bad! I totally spaced out for a second.',
      casual: 'Oops, I messed up—that’s on me.',
      formal: 'Apologies for the oversight; I will fix it right away.',
      pronunciationTip: 'spaced out 连读成 /speɪs-taʊt/；that’s on me 重音在 me 上显担当。',
      exampleEn: 'Oh, my bad! I forgot to attach the file—sending it now.',
      exampleZh: '哎呀我的锅！忘了加附件了，现在马上发。',
      note: 'My bad（我的锅）和 That’s on me（算我头上/我负责）既爽快又显得有担当；space out = 走神放空。'
    },
    {
      id: 'sp-21',
      category: 'slang',
      scene: '说人太懂了 / 说到心坎里了',
      chinglish: 'You are right, I think so too.',
      native: 'Tell me about it! You took the words right out of my mouth.',
      casual: 'Preach! / Literally what I was thinking!',
      formal: 'You’ve articulated my exact thoughts.',
      pronunciationTip: 'Tell me about it 连读 /tel-mi-ə-baʊ-dɪt/（不要按字面翻译成“告诉我”，意思是“可不是嘛，我太懂了”！）。',
      exampleEn: 'Monday mornings are brutal. — Tell me about it! I needed two coffees just to wake up.',
      exampleZh: '周一早上太折磨人了。——可不是嘛！我喝了两杯咖啡才清醒。',
      note: '高频反直觉习语！“Tell me about it!” 绝对不是让你展开说说，而是强烈附和“谁说不是呢！太有同感了！”。'
    },
    {
      id: 'sp-22',
      category: 'slang',
      scene: '今天先到这儿，收工吧',
      chinglish: 'Let’s finish work and rest today.',
      native: 'Let’s call it a day!',
      casual: 'Let’s wrap it up and call it a night.',
      formal: 'I think we’ve made solid progress; shall we wrap up for today?',
      pronunciationTip: 'call it a day 连读神句：/kɔː-lɪ-də deɪ/，练熟这一句立刻有美音味！',
      exampleEn: 'We’ve reviewed 30 words and practiced two dialogues—let’s call it a day!',
      exampleZh: '咱们已经复习了30个词、练了两段对话，今天就先收工吧！',
      note: '晚上收工或聚会散场把 day 换成 night：Let’s call it a night!。'
    },
    {
      id: 'sp-23',
      category: 'slang',
      scene: '别放鸽子 / 临时变卦',
      chinglish: 'Don’t cancel our plan suddenly.',
      native: 'Don’t bail on me last minute!',
      casual: 'You better not flake on us tonight!',
      formal: 'Please let me know in advance if your plans change.',
      pronunciationTip: 'bail on 连读 /beɪ-lɑːn/；last minute 的 t 吞音读 /læs ˈmɪnɪt/。',
      exampleEn: 'He promised to come to the study group, then bailed on us at the last minute.',
      exampleZh: '他答应来参加学习小组的，结果最后一刻放了我们鸽子。',
      note: 'bail on sb. / flake on sb. 就是“放鸽子、爽约”，爱爽约的人叫 a flaky friend。'
    },
    {
      id: 'sp-24',
      category: 'slang',
      scene: '顺其自然 / 走一步看一步',
      chinglish: 'Let’s see what happens later without a plan.',
      native: 'Let’s just play it by ear.',
      casual: 'Let’s just wing it and see how it goes.',
      formal: 'Let’s stay flexible and adjust as we go.',
      pronunciationTip: 'play it by ear 连读 /pleɪ-jɪt baɪ-jɪr/，注意 y-滑音衔接自然。',
      exampleEn: 'The weather forecast is uncertain, so let’s play it by ear on Sunday.',
      exampleZh: '天气预报不准，咱们周日就看情况临时定吧。',
      note: 'play it by ear 原指不看乐谱“凭耳朵即兴弹奏”，引申为“见机行事、走一步看一步”；wing it = 临场发挥。'
    },
    {
      id: 'sp-25',
      category: 'slang',
      scene: '话到嘴边突然忘了',
      chinglish: 'I know the word, it is in my mouth, I forgot.',
      native: 'Ugh, it’s right on the tip of my tongue!',
      casual: 'My brain just froze—it’s on the tip of my tongue!',
      formal: 'The exact word escapes me for the moment.',
      pronunciationTip: 'tip of my tongue 中 of 弱读成 /əv/ 或 /ə/，节奏轻快。',
      exampleEn: 'What’s that actor’s name? It’s right on the tip of my tongue!',
      exampleZh: '那个演员叫啥来着？话就在我嘴边偏偏想不起来！',
      note: '背单词想不起来或者聊天卡壳时用这句，地道到老外会给你点赞！'
    },
    {
      id: 'sp-26',
      category: 'connector',
      scene: '思考争取时间（别总嗯…呃…）',
      chinglish: 'Um... er... uh... (尴尬停顿)',
      native: 'That’s a good question—let me think for a second.',
      casual: 'Well, off the top of my head, I’d say...',
      formal: 'To put it briefly, there are two main aspects to consider.',
      pronunciationTip: 'off the top of my head 连贯一气呵成，显得从容自信。',
      exampleEn: 'Off the top of my head, I think consistency matters way more than talent.',
      exampleZh: '凭我第一反应来说，我觉得坚持比天赋重要得多。',
      note: '口语卡壳时用填充衔接句（fillers）给自己争取2秒组织语言：off the top of my head（不假思索/凭印象）、to be honest、actually。'
    },
    {
      id: 'sp-27',
      category: 'connector',
      scene: '总结一句话 / 长话短说',
      chinglish: 'In a word / In conclusion (口语显得太像作文)',
      native: 'Long story short, we ended up taking the train instead.',
      casual: 'Basically, it all comes down to daily habits.',
      formal: 'To sum up, the key takeaway is consistency.',
      pronunciationTip: 'Long story short 节奏短促有力，short 尾音微降。',
      exampleEn: 'Long story short, I missed the bus and walked 40 minutes in the rain.',
      exampleZh: '长话短说，我没赶上公交，在雨里走了四十分钟。',
      note: '日常聊天别背作文连接词 In conclusion / Furthermore，换成 Long story short / Basically / Plus 自然十倍！'
    },
    {
      id: 'sp-28',
      category: 'connector',
      scene: '话锋一转 / 顺便提一句',
      chinglish: 'By the way (每次都只用这一个)',
      native: 'Speaking of which, did you try that new app yet?',
      casual: 'Oh, that reminds me—have you booked the tickets?',
      formal: 'On a related note, I wanted to share an update.',
      pronunciationTip: 'Speaking of which 连读 /ˈspiːkɪŋ-əv wɪtʃ/。',
      exampleEn: 'We were talking about podcasts—speaking of which, what are you listening to lately?',
      exampleZh: '说到播客——对了，你最近都在听啥节目呀？',
      note: '顺着刚聊的话题自然过渡，用 Speaking of which...（说到这个…）衔接得天衣无缝！'
    },
    {
      id: 'sp-29',
      category: 'connector',
      scene: '坦白讲 / 说句实在话',
      chinglish: 'To tell you the truth (略显生硬)',
      native: 'To be honest, I used to dread speaking English out loud.',
      casual: 'Honestly, it’s way easier once you start.',
      formal: 'Frankly speaking, daily 15-minute sessions work best.',
      pronunciationTip: 'To be honest 的 t 和 h 轻化，日常也常说 Honestly...。',
      exampleEn: 'To be honest, shadowing short dialogues helped me way more than memorizing grammar rules.',
      exampleZh: '说实话，跟读短对话比死背语法规则管用太多了。',
      note: 'To be honest (TBH) / Honestly 是让口语听起来真诚、拉近距离的百搭开场白。'
    },
    {
      id: 'sp-30',
      category: 'connector',
      scene: '换句话说解释清楚',
      chinglish: 'In other words (稍书面)',
      native: 'What I mean is, you don’t need to sound perfect to communicate well.',
      casual: 'Put it this way—fluency comes from mileage, not perfection.',
      formal: 'In essence, active recall strengthens long-term memory.',
      pronunciationTip: 'What I mean is 连读 /wʌ-daɪ miː-nɪz/，流畅自然。',
      exampleEn: 'Put it this way: ten minutes every day beats two hours once a month.',
      exampleZh: '这么说吧：每天坚持十分钟，完胜一个月突击两小时。',
      note: '当对方表情有点疑惑时，用 “What I mean is...” 或 “Put it this way...” 重新换个简单说法解释，立刻化解沟通障碍！'
    }
  ];

  // ==================== 场景实战对话库（支持整段播放、角色扮演遮挡、跟读语音评分） ====================
  const DIALOGUES = [
    {
      id: 'dlg-coffee',
      title: '咖啡馆点单与定制饮品',
      scene: '日常出行 · 难度：基础',
      desc: '掌握礼貌点单、换奶、少冰、堂食/带走等最高频真实对话。',
      roles: { A: '店员 Barista', B: '你 Customer' },
      lines: [
        { speaker: 'A', en: 'Hi there! What can I get started for you today?', zh: '你好！今天想点些什么？', tip: 'What can I 连读轻快：/wʌt kə-naɪ/' },
        { speaker: 'B', en: 'Hey! Could I get a medium iced oat latte, please?', zh: '嗨！我可以要一杯中杯冰燕麦拿铁吗？', tip: 'Could I get 连读 /kʊ-daɪ ɡet/' },
        { speaker: 'A', en: 'Sure thing. Would you like any syrup or less ice in that?', zh: '没问题。需要加糖浆或者少冰吗？', tip: 'Would you 连读成 /wʊdʒə/' },
        { speaker: 'B', en: 'Easy on the ice, please, and no syrup—I like it unsweetened.', zh: '请少冰，不用糖浆，我喜欢不加糖的。', tip: 'Easy on the ice = 少冰的地道表达' },
        { speaker: 'A', en: 'Got it. Will that be for here or to go?', zh: '收到。堂食还是打包带走？', tip: 'Got it 闪音 /ˈɡɑːdɪt/' },
        { speaker: 'B', en: 'To go, please. Can I tap my phone to pay?', zh: '带走谢谢。可以刷手机支付吗？', tip: 'tap my phone = 手机碰一碰支付（Apple Pay等）' },
        { speaker: 'A', en: 'Of course! Go right ahead. Your drink will be ready at the end of the bar.', zh: '当然可以，直接刷就行。您的饮品稍后在吧台尽头取。', tip: 'right ahead 连读 /raɪ-də-hed/' }
      ]
    },
    {
      id: 'dlg-standup',
      title: '职场晨会与进度同步',
      scene: '职场沟通 · 难度：进阶',
      desc: '外企/跨国远程团队每天必用的 Standup 英文汇报模板。',
      roles: { A: '项目负责人 Lead', B: '你 Developer' },
      lines: [
        { speaker: 'A', en: 'Morning everyone! Ready to kick off our quick standup?', zh: '大家早！准备好开始咱们简短的晨会了吗？', tip: 'kick off = 开始启动，连读 /kɪ-kɔːf/' },
        { speaker: 'B', en: 'Morning! Yesterday I wrapped up the mobile layout and fixed two login bugs.', zh: '早！昨天我收尾了移动端布局，还修了两个登录 bug。', tip: 'wrapped up = 完成收尾，连读 /ræp-tʌp/' },
        { speaker: 'A', en: 'Nice work. What’s on your plate for today?', zh: '干得漂亮。今天手头主要安排什么？', tip: 'on your plate = 你手头的任务' },
        { speaker: 'B', en: 'Today I’m prioritizing the offline sync feature so we can test it by four.', zh: '今天我会优先攻克离线同步功能，争取四点前能测起来。', tip: 'prioritizing 重音在第二音节 /praɪˈɔːrətaɪzɪŋ/' },
        { speaker: 'A', en: 'Sounds solid. Are you blocked on anything right now?', zh: '听起来很稳。现在有什么卡住的地方吗？', tip: 'blocked on = 被某件事卡住进度' },
        { speaker: 'B', en: 'Not really, though I’d love to align with Sarah on the icon colors after this.', zh: '暂时没有，不过会后我想和 Sarah 对齐一下图标配色。', tip: 'align with = 与某人对齐' }
      ]
    },
    {
      id: 'dlg-smalltalk',
      title: '和外国同事茶水间闲聊破冰',
      scene: '日常社交 · 难度：基础',
      desc: '摆脱尬聊！学母语者如何自然聊周末、追剧和推荐好物。',
      roles: { A: '同事 Maya', B: '你 You' },
      lines: [
        { speaker: 'A', en: 'Hey! How was your weekend? Do anything fun?', zh: '嗨！周末过得咋样？干啥好玩的没？', tip: 'Do anything 省略了 Did you，美式日常超高频' },
        { speaker: 'B', en: 'Pretty chill, actually. I caught up on sleep and binge-watched a new thriller.', zh: '其实挺放松的。补了补觉，还一口气刷了部新的悬疑剧。', tip: 'caught up on = 补上（觉/进度）' },
        { speaker: 'A', en: 'Oh nice! Is it any good? I’ve been looking for something new to watch.', zh: '哦不错呀！好看吗？我最近正好剧荒想找新剧看。', tip: 'looking for 弱读成 /ˈlʊkɪŋ fər/' },
        { speaker: 'B', en: 'It’s legit addictive—every episode ends on a crazy cliffhanger!', zh: '真心上头——每一集结尾都停在疯狂吊胃口的悬念上！', tip: 'ends on a 连读 /end-zɑː-nə/' },
        { speaker: 'A', en: 'No spoilers! Text me the title later, I’ll check it out tonight.', zh: '千万别剧透！待会儿把剧名发我，我今晚就去看看。', tip: 'check it out 经典连读 /tʃe-kɪ-daʊt/' },
        { speaker: 'B', en: 'Will do! Let me know what you think once you start it.', zh: '没问题！你开始看了记得告诉我感觉咋样。', tip: 'Will do = 好的这就办，干脆地道' }
      ]
    },
    {
      id: 'dlg-airport',
      title: '机场值机与托运行李',
      scene: '出国旅行 · 难度：基础',
      desc: '覆盖护照托运、选靠窗/过道座位、询问登机口与登机时间。',
      roles: { A: '地勤 Agent', B: '你 Traveler' },
      lines: [
        { speaker: 'A', en: 'Good afternoon! May I see your passport and booking confirmation?', zh: '下午好！请出示您的护照和预订确认单。', tip: 'May I see 礼貌清晰' },
        { speaker: 'B', en: 'Sure, here you go. I’d like to check this suitcase and keep my backpack as a carry-on.', zh: '好的给您。我想托运这个行李箱，双肩包随身带上飞机。', tip: 'carry-on = 随身登机行李' },
        { speaker: 'A', en: 'No problem. Go ahead and place it on the scale. Any seat preference?', zh: '没问题，请把箱子放到秤上。座位有偏好吗？', tip: 'seat preference = 座位偏好' },
        { speaker: 'B', en: 'A window seat if one is still available, please.', zh: '如果还有的话，麻烦给我安排个靠窗的座位。', tip: 'aisle seat /aɪl siːt/ 过道座（s 不发音！）' },
        { speaker: 'A', en: 'You’re in luck—I got you 18A. Boarding starts at 4:15 from Gate B12.', zh: '您运气不错，给您留了 18A。4点15在 B12 登机口开始登机。', tip: 'You’re in luck = 您真走运' },
        { speaker: 'B', en: 'Awesome, thank you so much! Have a great shift.', zh: '太棒了，非常感谢！祝您值班顺利。', tip: 'Have a great shift 很暖心的收尾' }
      ]
    },
    {
      id: 'dlg-interview',
      title: '英文面试：核心自我介绍与优势',
      scene: '求职面试 · 难度：进阶',
      desc: '告别背稿感！结构化、自信、有亮点地回答“Tell me about yourself”。',
      roles: { A: '面试官 Interviewer', B: '你 Candidate' },
      lines: [
        { speaker: 'A', en: 'Thanks for joining us today. To kick things off, could you tell me a bit about yourself?', zh: '感谢今天来面试。咱们先热热身，能简单介绍一下你自己吗？', tip: 'a bit about 连读 /ə bɪ-də-baʊt/' },
        { speaker: 'B', en: 'Glad to be here! I’m a pragmatic problem-solver who loves turning complex ideas into clean, user-friendly products.', zh: '很高兴来参加面试！我是一个务实的解决者，喜欢把复杂想法做成简洁好用的产品。', tip: '语速放稳，在 pragmatic 和 clean 上稍加重音' },
        { speaker: 'A', en: 'What would you say is your biggest strength when facing a tight deadline?', zh: '面对紧张截止日期时，你觉得自己最大的优势是什么？', tip: 'tight deadline = 很赶的截止期' },
        { speaker: 'B', en: 'I stay calm and prioritize ruthlessly—I break big tasks into clear milestones so the whole team stays aligned.', zh: '我能保持冷静并果断排优先级——把大任务拆成清晰节点，让整个团队步调一致。', tip: 'break ... into = 拆解为' },
        { speaker: 'A', en: 'That’s exactly the mindset we value. Do you have any questions for us?', zh: '这正是我们非常看重的心态。你有什么想问我们的吗？', tip: 'value 在这作动词“重视”' },
        { speaker: 'B', en: 'Yes! What does success look like for someone in this role during the first ninety days?', zh: '有的！您觉得这个岗位入职前90天做到什么程度算非常成功？', tip: '超高分反问面试官问题，直接背下来！' }
      ]
    },
    {
      id: 'dlg-restaurant',
      title: '西餐厅点菜与反馈忌口',
      scene: '海外美食 · 难度：基础',
      desc: '轻松看懂服务员推荐、说明过敏忌口、要免费冰水以及礼貌买单。',
      roles: { A: '服务员 Server', B: '你 Diner' },
      lines: [
        { speaker: 'A', en: 'Welcome in! Can I start you off with some drinks while you look over the menu?', zh: '欢迎光临！您看菜单的时候，要先点些喝的吗？', tip: 'start you off = 先给您上点（饮料/前菜）' },
        { speaker: 'B', en: 'Just tap water for now, thanks. By the way, what do you recommend here?', zh: '先来点普通饮用水就行，谢谢。顺便问下，这儿有什么招牌推荐？', tip: 'tap water = 免费过滤直饮水；sparkling water = 气泡水' },
        { speaker: 'A', en: 'Our grilled salmon is super popular, and the spicy pasta is a crowd favorite.', zh: '我们的香煎三文鱼超受欢迎，香辣意面也是大家的必点款。', tip: 'crowd favorite = 人气招牌' },
        { speaker: 'B', en: 'I’ll go with the grilled salmon. Just a heads-up, I’m allergic to peanuts.', zh: '那我点香煎三文鱼吧。顺便提前说一下，我对花生过敏。', tip: 'heads-up = 提前提醒一下' },
        { speaker: 'A', en: 'Thanks for letting me know—I’ll make a note for the kitchen right away.', zh: '谢谢告知，我马上给后厨备注好。', tip: 'make a note = 记下来备注' },
        { speaker: 'B', en: 'Really appreciate it!', zh: '太感谢啦！', tip: '地道简洁感谢语' }
      ]
    },
    {
      id: 'dlg-hotel',
      title: '酒店办理入住与沟通需求',
      scene: '出国旅行 · 难度：基础',
      desc: '确认预订、询问免费 Wi-Fi 与早餐时间、申请高楼层安静房间。',
      roles: { A: '前台 Receptionist', B: '你 Guest' },
      lines: [
        { speaker: 'A', en: 'Welcome to Harbor Hotel! Are you checking in today?', zh: '欢迎入住海港酒店！您是今天办理入住吗？', tip: 'checking in 连读 /ˈtʃekɪŋ-ɪn/' },
        { speaker: 'B', en: 'Yes, I have a reservation under the name Lin for two nights.', zh: '是的，我以 Lin 的名字订了两晚房间。', tip: 'under the name ... = 登记在……名下' },
        { speaker: 'A', en: 'Found it! May I have an ID and a credit card for incidentals?', zh: '查到了！请出示一下证件和用于押金/杂费的信用卡。', tip: 'incidentals = 酒店押金/潜在额外消费' },
        { speaker: 'B', en: 'Here you go. If possible, could I get a quiet room on a higher floor?', zh: '给您。如果方便的话，能帮我安排一间高楼层安静点的房间吗？', tip: 'If possible 礼貌前置' },
        { speaker: 'A', en: 'Certainly—I’ve put you on the twelfth floor. Breakfast is served from seven to ten.', zh: '当然可以，给您安排在12楼了。早餐供应时间是7点到10点。', tip: 'twelfth 注意尾音咬舌清晰' },
        { speaker: 'B', en: 'Perfect! And is the Wi-Fi password on the key card holder?', zh: '太完美了！Wi-Fi 密码是写在房卡套上吗？', tip: 'key card holder = 房卡纸套' }
      ]
    },
    {
      id: 'dlg-doctor',
      title: '海外看诊：清晰描述身体不适',
      scene: '应急生活 · 难度：进阶',
      desc: '万一在海外感冒发烧或肠胃不适，准确跟医生描述症状与用药。',
      roles: { A: '医生 Doctor', B: '你 Patient' },
      lines: [
        { speaker: 'A', en: 'Hi, what brings you in today? How have you been feeling?', zh: '你好，今天是哪儿不舒服？感觉怎么样？', tip: 'what brings you in = 看诊开场固定问候' },
        { speaker: 'B', en: 'I’ve had a sore throat and a mild fever since yesterday evening.', zh: '从昨晚开始我就喉咙痛，还有点低烧。', tip: 'sore throat 喉咙痛；mild fever 低烧' },
        { speaker: 'A', en: 'Any cough, body aches, or trouble breathing?', zh: '有咳嗽、浑身酸痛或者呼吸困难吗？', tip: 'body aches = 浑身肌肉酸痛' },
        { speaker: 'B', en: 'Just a dry cough and I feel pretty drained, no trouble breathing.', zh: '就有点干咳，感觉特别没力气，呼吸倒是正常。', tip: 'drained = 精力耗尽虚弱的' },
        { speaker: 'A', en: 'It looks like a common viral bug. Get plenty of rest and stay hydrated.', zh: '看起来是普通病毒性感冒。多休息，多喝水补液。', tip: 'stay hydrated = 保持水分充足（多喝水地道说法！）' },
        { speaker: 'B', en: 'Got it. Should I take this medicine before or after meals?', zh: '明白了。这个药是饭前吃还是饭后吃？', tip: 'before or after meals 非常实用' }
      ]
    },
    {
      id: 'dlg-campus',
      title: '大学英文课堂 · 小组讨论 (Group Discussion)',
      scene: '大一校园 · 难度：四级核心',
      desc: '大学英语课或外教课高频情景：发表看法、礼貌接话、总结小组观点。',
      roles: { A: '搭档 Partner', B: '你 Freshman' },
      lines: [
        { speaker: 'A', en: 'So for today’s topic, do you think AI tools help college students learn better?', zh: '关于今天的讨论主题，你觉得 AI 工具能帮大学生学得更好吗？', tip: 'do you think 轻快连读，重音落在 AI tools 和 better 上' },
        { speaker: 'B', en: 'Honestly, I think it depends on how we use them. They’re awesome for practicing speaking and organizing notes.', zh: '说实话，我觉得取决于怎么用。拿来练口语和整理笔记简直太香了。', tip: 'depends on 连读 /dɪˈpend-zɑːn/' },
        { speaker: 'A', en: 'True! But some people worry students might rely on them too much and stop thinking independently.', zh: '确实！不过也有人担心学生会过度依赖，不再独立思考。', tip: 'rely on = 依赖，连读 /rɪˈlaɪ-jɑːn/' },
        { speaker: 'B', en: 'That’s a really fair point. That’s why we should treat AI as a tutor, not a shortcut to skip homework.', zh: '说得很有道理。所以我们该把 AI 当成助教，而不是偷懒逃作业的捷径。', tip: 'That’s a really fair point = 课堂讨论高分接话金句' },
        { speaker: 'A', en: 'Love that phrasing! Should we summarize both sides before the professor calls on us?', zh: '这表达太赞了！趁教授点名之前，咱们把正反两面总结一下吧？', tip: 'calls on us = 老师课堂点名提问' },
        { speaker: 'B', en: 'Sounds good—I can share the benefits, and you can wrap up with the balanced conclusion.', zh: '好呀——我来讲好处，你来收尾讲平衡结论。', tip: 'wrap up = 总结收尾' }
      ]
    },
    {
      id: 'dlg-cet4-oral',
      title: '四级口语模拟 · 自我介绍与生活问答',
      scene: '四级备考 · 难度：四级必练',
      desc: '模拟 CET-SET 四级口语第一环节：从容自我介绍 + 聊校园生活与学习习惯。',
      roles: { A: '考官 Examiner', B: '你 Candidate' },
      lines: [
        { speaker: 'A', en: 'Good morning! Could you briefly introduce yourself and tell me your major?', zh: '早上好！能简单自我介绍一下，说说你的专业吗？', tip: 'briefly introduce = 简短介绍' },
        { speaker: 'B', en: 'Good morning! I’m a freshman majoring in computer science, and I’m really into building practical apps.', zh: '早上好！我是一名大一新生，主修计算机（可换成你的专业），平时很喜欢做实用小应用。', tip: 'I’m really into... = 我超喜欢……（比 I like 更地道！）' },
        { speaker: 'A', en: 'How do you usually balance your coursework with your free time at university?', zh: '你在大学里平时怎么平衡课业和课余时间呢？', tip: 'coursework = 大学功课与作业' },
        { speaker: 'B', en: 'I try to prioritize my main assignments during weekdays so I can recharge and hang out with friends on weekends.', zh: '我平时尽量在工作日优先搞定核心作业，这样周末就能好好充电、跟朋友聚聚。', tip: '连用四级高频词 prioritize + recharge，考官瞬间眼前一亮！' },
        { speaker: 'A', en: 'What is one skill you hope to improve most before you graduate?', zh: '毕业前你最想提升哪一项技能？', tip: 'hope to improve 语调自然平稳' },
        { speaker: 'B', en: 'Definitely fluent spoken English—it opens doors to global resources and helps me communicate with confidence.', zh: '绝对是流利的英语口语——它能打开全球资源的视野，也让我能自信沟通。', tip: 'opens doors to... = 为……打开大门（四六级满分表达）' }
      ]
    }
  ];

  // ==================== 科学学习法、词根与口语语音宝典 ====================
  const GUIDES = {
    methods: [
      {
        title: '1. 艾宾浩斯遗忘曲线 & SM-2 间隔重复（核心引擎）',
        tag: '防遗忘最科学',
        body: '大脑天生会遗忘只看一遍的信息。本平台内置 SM-2 科学间隔算法：每次背完词按你的真实回忆程度评分（陌生 / 有印象 / 想起来 / 秒懂），系统自动把复习点精准卡在你“快要忘记的前一刻”（1天 → 3天 → 7天 → 15天 → 30天），用最少的时间把短期记忆固化为长期记忆。',
        tip: '实操建议：每天先清空「今日智能复习」里的到期词，再学 10–20 个新词，比一口气背 200 个新词有效 5 倍。'
      },
      {
        title: '2. 词根词缀“基因解码”法（Etymology）',
        tag: '背1个串10个',
        body: '英语中 70% 以上的高阶词都是由拉丁/希腊词根像乐高一样拼出来的。比如记住 dict = 说，就能一网打尽 predict（预先说=预测）、contradict（反着说=反驳）、dictate（口述听写）、verdict（说真话=裁决）。',
        tip: '实操建议：在闪卡背面优先扫一眼「词根拆解」，看懂逻辑就不再死记字母拼写。'
      },
      {
        title: '3. 画面联想 & 谐音情感钩子（Mnemonic Hook）',
        tag: '首次见面秒记住',
        body: '大脑对枯燥抽象符号极不敏感，但对荒诞、有画面感、带情绪的故事过目不忘。例如记 dessert（甜点，两个 s）想到“好吃的甜点想要双份”，记 cliffhanger 脑补主角挂在悬崖边突然出字幕。',
        tip: '实操建议：点击闪卡上的「✨ AI 定制记忆法」，还能让 AI 结合你的兴趣给你编专属脑洞口诀！'
      },
      {
        title: '4. 主动回忆与测试效应（Active Recall）',
        tag: '提取比重复看强3倍',
        body: '认知心理学证明：反复盯着单词表看只是“眼熟错觉”，真正让神经突触变粗的动作是“遮住答案，努力从脑子里把意思或拼写掏出来”。',
        tip: '实操建议：先用「闪卡精学」建印象，再切到「听音辨义」和「拼写听写」强迫大脑主动提取！'
      },
      {
        title: '5. 语境组块 & 影子跟读法（Chunking & Shadowing）',
        tag: '打通听说的秘诀',
        body: '母语者不是按单个词说话，而是整块调用词组（如 hit the spot / on the same page / call it a day）。配合「地道口语」的 0.75x 慢速拆解 + 原速跟读录音，把耳朵、嘴巴和语境绑在一起记，开口才不卡壳。',
        tip: '实操建议：每天挑 1 组「实战对话」，开启“遮挡我的台词”角色扮演，张嘴大声说 3 遍！'
      }
    ],
    roots: [
      { root: 'pro- / pre-', meaning: '向前 / 提前', examples: 'procrastinate（推到明天）、predict（预测）、progress（进步）' },
      { root: 're-', meaning: '再次 / 回 / 反', examples: 'resilient（弹回=有韧性）、recharge（重新充电）、reflect（反射）' },
      { root: 'con- / com-', meaning: '共同 / 一起 / 彻底', examples: 'consensus（共识）、concise（剪尽=简明）、commute（往返通勤）' },
      { root: 'vis- / vid-', meaning: '看', examples: 'visible（可见）、vision（视野）、evidence（看得见的证据）' },
      { root: 'dict-', meaning: '说', examples: 'predict（预测）、contradict（反驳）、addict（沉迷）' },
      { root: 'loqu- / loc-', meaning: '说话', examples: 'eloquent（雄辩）、colloquial（口语的）、soliloquy（独白）' },
      { root: 'flu- / flux-', meaning: '流动', examples: 'fluctuate（波动）、fluent（流利）、influence（影响）' },
      { root: 'vers- / vert-', meaning: '转 / 改变方向', examples: 'versatile（全能百搭）、convert（转换）、reverse（反转）' },
      { root: 'struct-', meaning: '建造', examples: 'constructive（建设性的）、structure（结构）、instruct（指导）' },
      { root: 'cis- / cid-', meaning: '切 / 杀', examples: 'concise（简明）、precise（精确）、decide（切下决定）' },
      { root: 'sens- / sent-', meaning: '感觉 / 想法', examples: 'consensus（共识）、sensible（明智）、sensitive（敏感）' },
      { root: 'path-', meaning: '情感 / 痛苦', examples: 'empathy（共情）、sympathy（同情）、apathy（冷漠）' },
      { root: 'ambi- / di-', meaning: '双 / 两', examples: 'ambiguous（模棱两可）、dilemma（两难）、ambivalent（矛盾的）' },
      { root: 'spect-', meaning: '看 / 观察', examples: 'perspective（视角）、respect（尊重）、inspect（检查）' },
      { root: 'tract-', meaning: '拉 / 拖', examples: 'attract（吸引）、distract（分心）、extract（提取）' },
      { root: 'fer-', meaning: '带 / 拿', examples: 'prefer（更喜欢）、refer（提及）、transfer（转移）' }
    ],
    phonetics: [
      {
        rule: '1. 辅音 + 元音连读（Linking）',
        desc: '前一个词以辅音结尾，后一个词以元音开头，直接把它们拼成一个音节滑过去！',
        sample: 'check it out → che-ki-dout ｜ call it a day → caw-li-da day ｜ pick it up → pi-ki-dup'
      },
      {
        rule: '2. 美式闪音 Flap T（t 变轻 d）',
        desc: '美音中 t 夹在两个元音中间且不在重读音节开头时，舌尖轻弹上颚，听起来像轻快的 /d/。',
        sample: 'water → wa-der ｜ better → be-der ｜ got it → go-dit ｜ a lot of → a lo-dov'
      },
      {
        rule: '3. 爆破音“失去爆破”（Stop Reduction）',
        desc: 'p, b, t, d, k, g 六个爆破音后面紧跟另一个辅音时，只摆口型蓄力不喷气爆破，省力又地道！',
        sample: 'good morning → goo(d) morning ｜ last time → las(t) time ｜ sit down → si(t) down'
      },
      {
        rule: '4. 高频口语缩读（Contractions）',
        desc: '老外日常说话不是字字清晰，而是把高频虚词高度压缩（听力听不懂90%因为这个！）。',
        sample: 'going to → gonna ｜ want to → wanna ｜ got to → gotta ｜ kind of → kinda ｜ out of → outta'
      },
      {
        rule: '5. 功能词弱读（Weak Forms）',
        desc: 'to, for, of, at, and, can 在句中不重读，元音几乎全弱化为轻短的 /ə/（中央元音）。',
        sample: 'cup of coffee → cup-ə coffee ｜ wait for me → wait fər me ｜ rock and roll → rock ’n’ roll'
      },
      {
        rule: '6. 实词重读与节奏感（Stress & Intonation）',
        desc: '把音量和时长留给传递核心意思的“名词、动词、形容词”，虚词一笔带过，句子立刻抑扬顿挫！',
        sample: 'I NEED a QUIET WEEKEND to RECHARGE. （大写重读，小写轻快带过）'
      }
    ],
    tenses: [
      { name: '一般现在时', formula: 'do / does', usage: '日常习惯、事实、高频口语陈述', example: 'I review flashcards every morning.' },
      { name: '现在进行时', formula: 'am/is/are + doing', usage: '此刻正在做，或近期安排计划', example: 'I’m craving hotpot right now.' },
      { name: '一般过去时', formula: 'did / -ed', usage: '过去某刻已经结束的事（最常用！）', example: 'We took a spontaneous trip last weekend.' },
      { name: '现在完成时', formula: 'have/has + done', usage: '过去到现在的影响、人生经历、刚完成', example: 'I’ve been learning English for two months.' },
      { name: '一般将来时', formula: 'will / be going to', usage: '临时决定（will）或提前打算（gonna）', example: 'I’m gonna nail this interview!' },
      { name: '过去进行时', formula: 'was/were + doing', usage: '描述背景画面“当时正做着某事”', example: 'I was commuting when you called.' },
      { name: '虚拟/委婉语气', formula: 'Could / Would / I’d love to', usage: '日常点单、职场请求必备软化剂', example: 'Could I get an iced latte, please?' },
      { name: '现在完成进行时', formula: 'have/has been + doing', usage: '从过去一直持续到现在还没停', example: 'I’ve been waiting for ten minutes.' }
    ]
  };

  // ==================== 四级笔试专项：选词填空 (Banked Cloze) ====================
  const CET4_CLOZE = [
    {
      id: 'cloze-ai-campus',
      title: '真题风 · 校园里的 AI 工具与自主学习',
      tag: '大一四级高频 · 科技教育',
      wordBank: [
        { key: 'A', word: 'efficient', pos: 'adj.', zh: '高效的' },
        { key: 'B', word: 'rely', pos: 'v.', zh: '依赖' },
        { key: 'C', word: 'perspective', pos: 'n.', zh: '视角/观点' },
        { key: 'D', word: 'acquire', pos: 'v.', zh: '习得/获得' },
        { key: 'E', word: 'significant', pos: 'adj.', zh: '显著的' },
        { key: 'F', word: 'hesitate', pos: 'v.', zh: '犹豫' },
        { key: 'G', word: 'maintain', pos: 'v.', zh: '维持/保持' },
        { key: 'H', word: 'crucial', pos: 'adj.', zh: '至关重要的' }
      ],
      segments: [
        'In recent years, artificial intelligence has brought ',
        ' changes to university campuses. Many freshmen now use smart learning apps to practice speaking and ',
        ' new vocabulary in a much more ',
        ' way. However, educators warn that students should not ',
        ' blindly on AI to finish essays. Instead, it is ',
        ' to treat technology as a supportive partner while continuing to ',
        ' independent thinking.'
      ],
      answers: ['E', 'D', 'A', 'B', 'H', 'G'],
      explanations: [
        '第 1 空修饰复数名词 changes，需填形容词，结合语境“带来显著变化”，选 E (significant)。',
        '第 2 空由 and 与前文动词 practice 并列，搭配名词 vocabulary（习得词汇），选 D (acquire)。',
        '第 3 空前有 more、后有名词 way，需填形容词表示“更高效的方式”，选 A (efficient)。',
        '第 4 空前有 should not（后接动词原形）、后有介词 on，固定搭配 rely on（依赖），选 B (rely)。',
        '第 5 空经典四级句型 It is + adj. + to do，表示“至关重要的”，选 H (crucial)。',
        '第 6 空位于 continue to 之后需填动词原形，搭配 independent thinking（保持独立思考），选 G (maintain)。'
      ]
    },
    {
      id: 'cloze-memory',
      title: '真题风 · 科学记忆与艾宾浩斯遗忘曲线',
      tag: '四级必考 · 心理与学习',
      wordBank: [
        { key: 'A', word: 'consistent', pos: 'adj.', zh: '持续稳定的' },
        { key: 'B', word: 'enhance', pos: 'v.', zh: '增强/提升' },
        { key: 'C', word: 'inevitable', pos: 'adj.', zh: '不可避免的' },
        { key: 'D', word: 'approach', pos: 'n.', zh: '方法/途径' },
        { key: 'E', word: 'tendency', pos: 'n.', zh: '倾向' },
        { key: 'F', word: 'demonstrate', pos: 'v.', zh: '证明/表明' },
        { key: 'G', word: 'fluctuate', pos: 'v.', zh: '波动' },
        { key: 'H', word: 'context', pos: 'n.', zh: '语境/上下文' }
      ],
      segments: [
        'Forgetting new English words soon after reading them is completely natural and almost ',
        '. Cognitive studies clearly ',
        ' that cramming the night before an exam rarely works. A far better ',
        ' to long-term retention is spaced repetition combined with learning words in real ',
        '. Spending just fifteen ',
        ' minutes every day will steadily ',
        ' both your vocabulary and your confidence.'
      ],
      answers: ['C', 'F', 'D', 'H', 'A', 'B'],
      explanations: [
        '第 1 空与 natural 并列作表语，需填形容词表示“几乎不可避免”，选 C (inevitable)。',
        '第 2 空缺句子主谓动词，主语 Cognitive studies 为复数，“研究表明”四级高频词选 F (demonstrate)。',
        '第 3 空后紧跟介词 to（…的方法），固定搭配 an approach to...，选 D (approach)。',
        '第 4 空前有 real，搭配 in real context（在真实语境中），选 H (context)。',
        '第 5 空修饰名词 minutes，强调每天坚持不间断的15分钟，选 A (consistent)。',
        '第 6 空位于 will steadily 后需填动词原形，表示“稳步提升词汇与自信”，选 B (enhance)。'
      ]
    },
    {
      id: 'cloze-green-campus',
      title: '真题风 · 低碳校园与绿色生活方式',
      tag: '四级常考 · 环保社会',
      wordBank: [
        { key: 'A', word: 'participate', pos: 'v.', zh: '参与' },
        { key: 'B', word: 'promote', pos: 'v.', zh: '倡导/推广' },
        { key: 'C', word: 'economical', pos: 'adj.', zh: '省钱实惠的' },
        { key: 'D', word: 'available', pos: 'adj.', zh: '可用的/方便的' },
        { key: 'E', word: 'consequence', pos: 'n.', zh: '后果' },
        { key: 'F', word: 'contribute', pos: 'v.', zh: '促成/贡献' },
        { key: 'G', word: 'awkward', pos: 'adj.', zh: '尴尬的' },
        { key: 'H', word: 'potential', pos: 'n./adj.', zh: '潜力/潜在的' }
      ],
      segments: [
        'More universities are launching green initiatives to ',
        ' low-carbon habits among college students. Shared bicycles are widely ',
        ' outside dormitories and lecture halls, offering a fast and ',
        ' way to commute across campus. When thousands of students actively ',
        ' in small daily actions like bringing reusable cups, these efforts ',
        ' directly to a cleaner environment for everyone.'
      ],
      answers: ['B', 'D', 'C', 'A', 'F'],
      explanations: [
        '第 1 空位于不定式 to 后，“倡导低碳习惯”选动词 B (promote)。',
        '第 2 空位于 are widely 后需填形容词，widely available（随处可得/广泛提供）为四级核心搭配，选 D (available)。',
        '第 3 空与 fast 并列修饰 way，表示“快捷又省钱”，注意不要误用 economic，选 C (economical)。',
        '第 4 空后紧跟介词 in，固定搭配 participate in（积极参与），选 A (participate)。',
        '第 5 空后紧跟介词 to（直接促成更洁净的环境），固定搭配 contribute to，选 F (contribute)。'
      ]
    },
    {
      id: 'cloze-college-balance',
      title: '真题风 · 大学兼职与学业平衡',
      tag: '大一生活 · 成长规划',
      wordBank: [
        { key: 'A', word: 'prioritize', pos: 'v.', zh: '排优先级' },
        { key: 'B', word: 'overwhelmed', pos: 'adj.', zh: '压力山大的' },
        { key: 'C', word: 'adapt', pos: 'v.', zh: '适应' },
        { key: 'D', word: 'sensible', pos: 'adj.', zh: '明智理智的' },
        { key: 'E', word: 'resilient', pos: 'adj.', zh: '有韧性的' },
        { key: 'F', word: 'dilemma', pos: 'n.', zh: '两难困境' },
        { key: 'G', word: 'recharge', pos: 'v.', zh: '充电回血' },
        { key: 'H', word: 'loose', pos: 'adj.', zh: '宽松的' }
      ],
      segments: [
        'Many college freshmen face a common ',
        ': should they take a part-time job or focus purely on coursework? Without careful planning, it is easy to feel ',
        ' during exam weeks. A ',
        ' solution is to ',
        ' core classes first while keeping weekends free enough to rest and ',
        '. Over time, learning to ',
        ' to a busy schedule builds real independence.'
      ],
      answers: ['F', 'B', 'D', 'A', 'G', 'C'],
      explanations: [
        '第 1 空前有 a common，后有冒号引出二选一问题，“常见两难困境”选名词 F (dilemma)。',
        '第 2 空在感官动词 feel 后需填形容词，表示“考试周压力山大喘不过气”，选 B (overwhelmed)。',
        '第 3 空修饰名词 solution，“明智理智的解决办法”选 D (sensible)。',
        '第 4 空在不定式 to 后，“优先处理核心课程”选 A (prioritize)。',
        '第 5 空与 rest 并列，“休息并充电回血”选 G (recharge)。',
        '第 6 空后紧跟介词 to，固定搭配 adapt to（适应忙碌的日程），选 C (adapt)。'
      ]
    }
  ];

  // ==================== 四级笔试专项：段落汉译英 (15分制) ====================
  const CET4_TRANSLATIONS = [
    {
      id: 'trans-campus-lib',
      title: '大学图书馆与移动学习（校园类高频）',
      tag: '四级预测 · 校园学习',
      zh: '如今，越来越多的中国大学生习惯在手机上利用碎片时间学习英语。除了传统的纸质课本外，许多校园图书馆还提供免费的无线网络和安静的讨论区。通过合理安排每天的学习计划，大一新生不仅能够稳步扩大词汇量，还能在轻松的环境中提升口语自信。',
      hints: [
        '利用碎片时间：make use of fragmented time / spare moments',
        '除了……之外：in addition to / apart from',
        '合理安排计划：arrange a reasonable study plan / schedule wisely',
        '稳步扩大词汇量：steadily expand one’s vocabulary'
      ],
      reference: 'Nowadays, an increasing number of Chinese college students are accustomed to learning English on their smartphones during fragmented time. In addition to traditional printed textbooks, many campus libraries also provide free Wi-Fi and quiet discussion areas. By arranging a reasonable daily study plan, freshmen can not only steadily expand their vocabulary, but also build confidence in spoken English in a relaxed environment.',
      scoringPoints: [
        '主语升级：用 an increasing number of 替代低级的 more and more；',
        '高分短语：be accustomed to doing（习惯于做某事，注意 to 后加动名词！）；',
        '并列结构：not only ... but also ... 连接两个核心动词短语（expand vocabulary / build confidence）；',
        '避坑提醒：“无线网络”直接写 Wi-Fi 或 wireless network，“大一新生”用地道词 freshmen。'
      ]
    },
    {
      id: 'trans-hsr',
      title: '中国高铁与便捷出行（科技民生高频）',
      tag: '四级真题风 · 交通科技',
      zh: '中国的高速铁路网络在过去十多年里取得了显著发展，已成为人们日常出行的首选方式之一。高铁不仅速度快、准点率高，而且乘坐体验非常舒适。如今，大学生只需在手机上轻轻一点，就能轻松买票，在几小时内往返于校园和家乡之间。',
      hints: [
        '取得显著发展：make significant progress / achieve remarkable development',
        '首选方式之一：one of the top choices / preferred means of travel',
        '准点率高：highly punctual / high punctuality',
        '往返于……之间：travel back and forth between A and B'
      ],
      reference: 'China’s high-speed railway network has achieved remarkable development over the past decade, becoming one of the preferred ways for daily travel. High-speed trains are not only fast and highly punctual, but also offer a very comfortable riding experience. Today, college students can easily buy tickets with just a tap on their phones and travel back and forth between campus and home within a few hours.',
      scoringPoints: [
        '时态采分点：“在过去十多年里”必用现在完成时 has achieved ... over the past decade；',
        '非谓语加分：用现在分词 becoming ... 作结果状语，避免全是短碎句；',
        '地道表达：“手机轻轻一点”译成 with just a tap on their phones 比 click 更贴合手机端语境！'
      ]
    },
    {
      id: 'trans-midautumn',
      title: '中秋节与家庭团聚（传统文化必考）',
      tag: '四级必考 · 传统文化',
      zh: '中秋节是中国最重要的传统节日之一，通常在农历八月十五庆祝。这一天，无论离家多远，人们都会尽量赶回家与家人团聚，一起赏月、吃月饼。对于离家求学的大学生而言，即使不能亲自回家，一通温暖的视频通话也能传递深深的思念与祝福。',
      hints: [
        '农历八月十五：the 15th day of the eighth lunar month',
        '无论多远：no matter how far away ...',
        '赏月：admire the full moon',
        '传递思念与祝福：convey deep longing and best wishes'
      ],
      reference: 'The Mid-Autumn Festival is one of China’s most important traditional holidays, usually celebrated on the 15th day of the eighth lunar month. On this day, no matter how far away they are from home, people try their best to reunite with their families, admiring the full moon and sharing mooncakes together. For college students studying away from home, even if they cannot return in person, a warm video call can still convey deep longing and heartfelt wishes.',
      scoringPoints: [
        '日期介词：具体到某一天必须用介词 on（on the 15th day...）；',
        '被动简化：usually celebrated on... 过去分词作定语非常地道；',
        '让步状语：no matter how far away... + even if... 两个经典从句撑起高分骨架。'
      ]
    },
    {
      id: 'trans-mobile-pay',
      title: '移动支付与智慧生活（社会热点高频）',
      tag: '四级真题风 · 数字生活',
      zh: '如今，移动支付在中国已经无处不在，从校园食堂到街边小店几乎都能扫码付款。这种便捷的支付方式大大节省了结账时间，也让人们出门不再需要随身携带大量现金。与此同时，越来越多人也开始重视个人隐私与支付安全。',
      hints: [
        '无处不在：ubiquitous / everywhere',
        '扫码付款：pay by scanning a QR code',
        '随身携带现金：carry a lot of cash around',
        '重视……：attach great importance to / pay close attention to'
      ],
      reference: 'Today, mobile payment has become ubiquitous across China, allowing people to pay by scanning a QR code everywhere from campus canteens to small street shops. This convenient approach saves checkout time significantly and frees people from having to carry large amounts of cash around. Meanwhile, an increasing number of users are also attaching great importance to personal privacy and payment security.',
      scoringPoints: [
        '亮点词活用：正好用上刚才背过的四级高频词 ubiquitous（无处不在）、approach（方式）、significantly（显著地）！',
        '动词升级：“让人们不再需要”用 frees people from having to... 表达超高级；',
        '固定搭配：attach great importance to（高度重视）是四六级翻译写作金牌句型。'
      ]
    },
    {
      id: 'trans-volunteer',
      title: '大学生志愿服务与个人成长（青年主题）',
      tag: '大一四级 · 社会实践',
      zh: '越来越多的大学生在课余时间积极参与志愿服务活动，例如支教、环保宣传或社区帮扶。参与志愿工作不仅能为社会贡献一份力量，还能帮助年轻人拓宽视野、学会与不同背景的人合作。这些宝贵的经历往往会成为大学生活中难忘的里程碑。',
      hints: [
        '课余时间：in one’s spare time / outside of class',
        '积极参与：actively participate in',
        '拓宽视野：broaden one’s perspective / horizons',
        '难忘的里程碑：an unforgettable milestone'
      ],
      reference: 'More and more college students actively participate in volunteer services in their spare time, such as tutoring, environmental campaigns, or community support. Taking part in volunteer work not only contributes to society, but also helps young people broaden their perspectives and learn to cooperate with people from diverse backgrounds. These valuable experiences often become unforgettable milestones in college life.',
      scoringPoints: [
        '动名词作主语：Taking part in volunteer work ... 后接单数谓语 contributes / helps，语法零失误；',
        '高频词汇连用：participate in / contribute to / broaden perspectives / milestones 全是本平台核心四级词！'
      ]
    }
  ];

  // ==================== 四级听力精听模拟库 (占分 35%) ====================
  const CET4_LISTENING = [
    {
      id: 'lis-news-library',
      title: '四级短新闻 · 校园 24 小时智慧自习室启用',
      tag: 'Section A · 新闻听力',
      type: '新闻听力',
      script: [
        {
          speaker: 'N',
          role: '新闻主播',
          en: 'A major university in eastern China has converted an old storage building into a 24-hour smart study hub for freshmen and exam takers.',
          zh: '华东地区一所重点大学将一栋旧储物楼改造成了面向大一新生与备考学生的 24 小时智慧自习中心。',
          tip: '高频新闻开头套路：首句交代主体与核心事件（converted A into B = 把 A 改造成 B）。'
        },
        {
          speaker: 'N',
          role: '新闻主播',
          en: 'Students can reserve seats through a mobile mini-program and borrow noise-canceling headphones free of charge at the entrance.',
          zh: '学生可以通过手机小程序预约座位，并在入口处免费借用降噪耳机。',
          tip: '抓细节考点：free of charge（免费）和 mobile mini-program 常在细节题中被同义替换。'
        },
        {
          speaker: 'N',
          role: '新闻主播',
          en: 'According to campus officials, average daily visits have doubled since midterms began, and two more quiet zones will open before the CET-4 exam in June.',
          zh: '校方表示，自期中考试以来日均访问量已经翻倍，六月四级考试前还将新增两个静音学习区。',
          tip: '数字与趋势考点：doubled（翻倍）+ before the CET-4 exam in June（时间节点）。'
        }
      ],
      questions: [
        {
          q: '1. What is the news report mainly about?',
          options: [
            'A. The construction of a new dormitory building.',
            'B. The opening of a 24-hour smart study hub on campus.',
            'C. A new rule banning mobile phones in libraries.',
            'D. The cancellation of midterm exams for freshmen.'
          ],
          answer: 1,
          explain: '新闻听力第一句即主旨句（首句出主旨法则）：把旧楼改造成 24-hour smart study hub，选 B。'
        },
        {
          q: '2. What can students borrow for free at the entrance?',
          options: [
            'A. Printed CET-4 past papers.',
            'B. Portable laptop chargers.',
            'C. Noise-canceling headphones.',
            'D. Reusable coffee mugs.'
          ],
          answer: 2,
          explain: '原文第二句明确提到 borrow noise-canceling headphones free of charge，free of charge = for free，选 C。'
        },
        {
          q: '3. What do campus officials plan to do before June?',
          options: [
            'A. Open two additional quiet study zones.',
            'B. Charge a small fee for seat reservations.',
            'C. Shorten the hub’s overnight opening hours.',
            'D. Close the old library for renovation.'
          ],
          answer: 0,
          explain: '原文末句提到 two more quiet zones will open before the CET-4 exam in June，two more 同义替换为 two additional，选 A。'
        }
      ]
    },
    {
      id: 'lis-conv-cet4prep',
      title: '四级长对话 · 备考四级与口语打卡计划',
      tag: 'Section B · 校园长对话',
      type: '长对话',
      script: [
        {
          speaker: 'M',
          role: '男同学 Liam',
          en: 'Hey Mia, you look really focused today. Are you preparing for the math quiz next Monday?',
          zh: '嗨 Mia，你今天看起来特别专注啊，是在准备下周一的高数小测吗？',
          tip: '注意语调：一般疑问句尾音上扬，注意听转折后的真正话题。'
        },
        {
          speaker: 'F',
          role: '女同学 Mia',
          en: 'Actually, I finished my math review yesterday. Right now I’m working on CET-4 vocabulary and listening because I want to pass on my first try.',
          zh: '其实我昨天就把高数复习完了。现在在攻四级词汇和听力，我想大一一次过。',
          tip: '四级长对话第一高频考点：Actually 转折引出说话人当前真正做的事！'
        },
        {
          speaker: 'M',
          role: '男同学 Liam',
          en: 'That’s smart. I bought a thick vocabulary book last month, yet I always get stuck on letter A and end up procrastinating.',
          zh: '真明智。我上个月买了本厚词汇书，结果老卡在字母 A，最后就拖延放弃了。',
          tip: '连读注意：stuck on /stʌ-kɑːn/；end up doing（结果沦落到/最终变成……）。'
        },
        {
          speaker: 'F',
          role: '女同学 Mia',
          en: 'I used to do the exact same thing! Now I spend just fifteen minutes every morning reviewing twenty due words with spaced repetition, then shadow one short dialogue.',
          zh: '我以前也一模一样！现在我每天早上只花 15 分钟用间隔重复清 20 个到期词，再跟读一段短对话。',
          tip: '数字信息记笔记：15 minutes every morning / 20 due words / shadow one short dialogue。'
        },
        {
          speaker: 'M',
          role: '男同学 Liam',
          en: 'Fifteen minutes sounds totally manageable. Mind if I join your study group after class so we can practice speaking together?',
          zh: '15 分钟听起来完全能坚持。介意我下课后加入你们学习小组，一起练口语吗？',
          tip: 'Mind if I... = 你介意我……吗？回答不介意常说 Not at all! / Of course not!'
        },
        {
          speaker: 'F',
          role: '女同学 Mia',
          en: 'Not at all! We meet on the third floor of the library every Wednesday and Friday at four.',
          zh: '完全不介意！我们每周三和周五下午四点在图书馆三楼集合。',
          tip: '地点+时间终极考点：third floor of the library / Wednesday and Friday at four。'
        }
      ],
      questions: [
        {
          q: '1. What is the woman currently studying for?',
          options: [
            'A. Next Monday’s math quiz.',
            'B. The upcoming CET-4 exam.',
            'C. A computer programming contest.',
            'D. A campus debate competition.'
          ],
          answer: 1,
          explain: '干扰项是男同学猜的 math quiz，女同学用 Actually 纠正说已复习完高数，现在在准备 CET-4，选 B。'
        },
        {
          q: '2. Why did the man fail to finish his vocabulary book?',
          options: [
            'A. He lent the book to his roommate.',
            'B. The book had too many printing mistakes.',
            'C. He kept getting stuck at the beginning and procrastinated.',
            'D. He had to work two part-time jobs every night.'
          ],
          answer: 2,
          explain: '男生说 always get stuck on letter A and end up procrastinating（总卡在开头并拖延），选 C。'
        },
        {
          q: '3. When and where does the study group meet?',
          options: [
            'A. Monday and Thursday at the south canteen.',
            'B. Every morning in the dormitory lobby.',
            'C. Weekends at a coffee shop off campus.',
            'D. Wednesday and Friday afternoon on the 3rd floor of the library.'
          ],
          answer: 3,
          explain: '末句明确说明 third floor of the library every Wednesday and Friday at four，选 D。'
        }
      ]
    },
    {
      id: 'lis-conv-parttime',
      title: '四级长对话 · 校园咖啡馆兼职面试',
      tag: 'Section B · 职场与生活',
      type: '长对话',
      script: [
        {
          speaker: 'F',
          role: '店长 Sarah',
          en: 'Thanks for coming in today, Kevin. I noticed from your application that you’re a freshman majoring in computer science.',
          zh: '感谢你今天来面试，Kevin。看你的申请表，你是计算机专业的大一新生。',
          tip: '专有名词与背景：freshman majoring in computer science。'
        },
        {
          speaker: 'M',
          role: '大一学生 Kevin',
          en: 'Yes, that’s right. I’m looking for a campus job for around eight hours a week so it won’t interfere with my core lectures.',
          zh: '是的。我找一份每周大约 8 小时的校内兼职，这样不会影响我的专业核心课。',
          tip: '高频动词搭配：interfere with（妨碍、干扰）。'
        },
        {
          speaker: 'F',
          role: '店长 Sarah',
          en: 'We definitely put classes first here. Most student baristas work two afternoon shifts, either Tuesday and Thursday or over the weekend.',
          zh: '我们这儿绝对把上课放第一位。大多数学生咖啡师每周排两班下午班，周二周四或者周末都行。',
          tip: 'put classes first（学业优先）；afternoon shifts（下午班次）。'
        },
        {
          speaker: 'M',
          role: '大一学生 Kevin',
          en: 'Weekend afternoons would be ideal for me. I haven’t used an espresso machine before, though—will there be paid training?',
          zh: '周末下午对我来说最合适。不过我以前没操作过意式咖啡机——会有带薪培训吗？',
          tip: '考点词：paid training（带薪培训）与 ideal（最理想的）。'
        },
        {
          speaker: 'F',
          role: '店长 Sarah',
          en: 'Of course! Every new hire gets a six-hour paid training session, plus one free drink during every shift. We’ll text you the final decision by Thursday evening.',
          zh: '当然！每位新员工都有 6 小时带薪培训，外加每班一杯免费饮品。我们周四晚上前会发短信通知最终结果。',
          tip: '细节连击：six-hour paid training / free drink / Thursday evening。'
        }
      ],
      questions: [
        {
          q: '1. Why does Kevin want to limit his work to about eight hours a week?',
          options: [
            'A. He wants to avoid interfering with his core classes.',
            'B. He already has another job at the gym.',
            'C. The campus rule forbids working more than five hours.',
            'D. He lives far away from the university.'
          ],
          answer: 0,
          explain: 'Kevin 明确说 so it won’t interfere with my core lectures（避免耽误核心课），选 A。'
        },
        {
          q: '2. Which shifts suit Kevin best?',
          options: [
            'A. Early weekday mornings.',
            'B. Late Friday nights.',
            'C. Weekend afternoons.',
            'D. Tuesday and Thursday mornings.'
          ],
          answer: 2,
          explain: '男生回答 Weekend afternoons would be ideal for me，选 C。'
        },
        {
          q: '3. What benefit does the café offer to new hires?',
          options: [
            'A. Free textbooks every semester.',
            'B. Paid training and one free drink per shift.',
            'C. Double pay on rainy days.',
            'D. A private study room upstairs.'
          ],
          answer: 1,
          explain: '店长最后说明 a six-hour paid training session, plus one free drink during every shift，选 B。'
        }
      ]
    },
    {
      id: 'lis-passage-sleep',
      title: '四级短文理解 · 睡眠如何帮你巩固英语记忆',
      tag: 'Section C · 科普短文',
      type: '短文理解',
      script: [
        {
          speaker: 'F',
          role: '女播音员',
          en: 'Many university students pull all-nighters before exams, believing extra study hours guarantee higher scores.',
          zh: '许多大学生考前会熬通宵，以为多学几小时就能保证考高分。',
          tip: '地道短语：pull an all-nighter（熬通宵赶工/复习）。'
        },
        {
          speaker: 'F',
          role: '女播音员',
          en: 'However, neuroscience research reveals that deep sleep plays a crucial role in transferring new words from short-term memory into long-term storage.',
          zh: '然而，神经科学研究表明，深度睡眠在把新单词从短期记忆转入长期存储中起着至关重要的作用。',
          tip: '转折 However 必出主旨！play a crucial role in（起关键作用）。'
        },
        {
          speaker: 'F',
          role: '女播音员',
          en: 'In one controlled experiment, students who reviewed flashcards for twenty minutes before sleeping remembered nearly thirty percent more vocabulary the next week than those who studied the same list in the morning.',
          zh: '在一项对照实验中，睡前复习 20 分钟闪卡的学生，下周记住的词汇量比早上背同样词表的人高出近 30%。',
          tip: '实验结果句必考：before sleeping 组比 morning 组高出 nearly thirty percent more。'
        },
        {
          speaker: 'F',
          role: '女播音员',
          en: 'Therefore, educators recommend reviewing difficult words briefly before bed and getting at least seven hours of consistent rest.',
          zh: '因此，教育专家建议睡前简短复习难词，并保证至少 7 小时的稳定睡眠。',
          tip: '结尾建议句考点：Therefore + recommend（建议睡前复习难词 + 至少 7 小时睡眠）。'
        }
      ],
      questions: [
        {
          q: '1. According to neuroscience research, what does deep sleep help the brain do?',
          options: [
            'A. Read English novels twice as fast.',
            'B. Transfer new words into long-term memory.',
            'C. Replace the need for classroom lectures.',
            'D. Eliminate exam anxiety completely.'
          ],
          answer: 1,
          explain: '第二句明确提到 transferring new words from short-term memory into long-term storage，选 B。'
        },
        {
          q: '2. What did the controlled experiment find about students who reviewed before bed?',
          options: [
            'A. They fell asleep much more slowly.',
            'B. They remembered nearly 30% more words the next week.',
            'C. They scored lower than the morning study group.',
            'D. They forgot most flashcards within two hours.'
          ],
          answer: 1,
          explain: '第三句实验结论：remembered nearly thirty percent more vocabulary the next week，选 B。'
        },
        {
          q: '3. What is the educators’ advice at the end of the passage?',
          options: [
            'A. Pull all-nighters only on weekends.',
            'B. Memorize 200 new words every morning.',
            'C. Briefly review hard words before bed and sleep at least 7 hours.',
            'D. Stop using flashcards during exam week.'
          ],
          answer: 2,
          explain: '末句 Therefore 给出建议：reviewing difficult words briefly before bed and getting at least seven hours of consistent rest，选 C。'
        }
      ]
    }
  ];

  // ==================== 四级作文实战题库 (15 分制 · 占分 15%) ====================
  const CET4_WRITING = [
    {
      id: 'wrt-ai-study',
      title: '议论文 · 大学生应如何理性使用 AI 学习工具',
      tag: '四级预测 · 科技与学业',
      prompt: 'Directions: For this part, you are allowed 30 minutes to write an essay on how college students should make rational use of AI tools in their studies. You should write at least 120 words but no more than 180 words.',
      outline: [
        '第一段（引出现象 + 亮明观点）：Nowadays, AI tools have become ubiquitous on campus. While they boost efficiency, students should use them wisely rather than rely on them blindly.',
        '第二段（双面论证 / 具体做法）：First, AI works great as a study partner for vocabulary review and speaking practice. However, copying AI-generated essays harms independent thinking. Therefore, we should verify facts and write drafts ourselves.',
        '第三段（总结升华）：In conclusion, technology is meant to empower our minds, not replace them. Only by staying disciplined can college students truly benefit from AI.'
      ],
      sample: 'Nowadays, artificial intelligence tools have become increasingly ubiquitous on university campuses. From clarifying complex concepts to practicing spoken English, these smart assistants offer remarkable convenience. However, college students should adopt a rational attitude toward AI rather than rely on it blindly.\n\nTo begin with, AI is most effective when treated as a supportive learning partner. For instance, students can use it to check grammar mistakes, expand vocabulary, and receive instant feedback on pronunciation. On the other hand, letting AI write entire assignments deprives us of the chance to think independently and build real writing skills. Therefore, we ought to draft our own ideas first and turn to AI only for polishing and inspiration.\n\nIn conclusion, AI should serve as a ladder to sharpen our abilities, not a shortcut to avoid effort. By combining smart tools with consistent self-discipline, freshmen can achieve genuine academic growth.',
      highlights: [
        '高分衔接词：To begin with / For instance / On the other hand / Therefore / In conclusion 逻辑骨架清晰；',
        '亮眼动词短语：adopt a rational attitude toward（采取理性态度）、deprives us of the chance to...（剥夺我们……的机会）、serve as a ladder（充当阶梯）；',
        '字数精准：全篇 159 词，完美落在四级 120–180 词黄金区间！'
      ]
    },
    {
      id: 'wrt-reading-way',
      title: '对比观点 · 纸质阅读 vs 手机电子阅读',
      tag: '四级经典 · 观点对比',
      prompt: 'Directions: Some college students prefer reading printed books, while others favor digital reading on smartphones or tablets. Write an essay comparing the two ways of reading and give your own preference (120–180 words).',
      outline: [
        '第一段（引出争议）：With smartphones everywhere, reading habits among college students have changed dramatically. While digital reading offers portability, printed books remain irreplaceable for deep focus.',
        '第二段（对比优缺点 + 个人选择）：On one hand, digital apps allow us to look up new words instantly during fragmented time. On the other hand, paper books free us from pop-up notifications and protect our eyes during long study sessions. Personally, I prefer combining both.',
        '第三段（收尾点题）：All in all, the medium matters less than the habit itself. Choosing the right format for each situation helps us read more consistently.'
      ],
      sample: 'With smartphones and tablets becoming everyday essentials, college students’ reading habits have undergone a noticeable shift. While digital reading wins praise for its convenience, printed books still hold unique value.\n\nOn one hand, digital reading makes learning far more accessible. Students can carry hundreds of e-books in one device, look up unfamiliar English words instantly, and make good use of spare moments between classes. On the other hand, printed books create a distraction-free environment. Without constant notifications popping up on a screen, it is much easier to stay deeply focused and retain complex ideas.\n\nPersonally, I believe the smartest approach is to combine both formats. I rely on mobile apps for quick daily vocabulary review, yet always choose paper books for serious academic reading. Ultimately, what truly counts is maintaining a lifelong passion for reading.',
      highlights: [
        '对比结构满分模板：On one hand ... On the other hand ... Personally, I believe ...',
        '地道表达：undergone a noticeable shift（经历显著转变）、distraction-free environment（无干扰环境）、what truly counts is...（真正重要的是……）；',
        '字数精准：全篇 146 词，结构匀称，易背易套用。'
      ]
    },
    {
      id: 'wrt-proposal-green',
      title: '应用文 · 倡导绿色低碳校园的倡议书',
      tag: '四级高频 · 应用文/书信',
      prompt: 'Directions: Suppose you are a member of the Student Union. Write a proposal to your fellow students calling for a greener, low-carbon lifestyle on campus (120–180 words).',
      outline: [
        '称呼与开篇目的：Dear Fellow Students, As environmental issues grow more urgent, I am writing on behalf of the Student Union to call for a low-carbon lifestyle across our campus.',
        '具体可行措施（2–3 条）：First, let’s turn off lights and air conditioners whenever leaving dormitories or classrooms. Second, bringing reusable cups and reducing takeout packaging can cut plastic waste significantly. Third, walking or riding shared bikes on campus is both eco-friendly and healthy.',
        '号召结尾 + 落款：Small daily actions make a big difference. Let’s take action together today! Yours sincerely, Li Ming'
      ],
      sample: 'Dear Fellow Students,\n\nWith climate change posing growing challenges to our planet, building a greener campus has become more crucial than ever. On behalf of the Student Union, I am writing to encourage everyone to embrace a low-carbon lifestyle in our daily college life.\n\nTo make a real impact, we can start with three simple habits. First, always remember to switch off lights, computers, and air conditioners before leaving classrooms or dormitories. Second, try carrying a reusable water bottle and refusing unnecessary plastic utensils when ordering food. Third, choose walking or shared bicycles instead of motor vehicles for short trips around campus, which is both economical and refreshing.\n\nEvery small effort counts when thousands of students participate together. Let us take action right now and contribute to a cleaner, more sustainable university.\n\nYours sincerely,\nLi Ming',
      highlights: [
        '应用文格式零扣分：规范称呼（Dear Fellow Students,）+ 落款（Yours sincerely, Li Ming）；',
        '亮眼开篇：With + 宾语 + doing 独立主格结构，四级阅卷老师最爱的加分句型；',
        '全篇 148 词，条理清晰（First / Second / Third）。'
      ]
    },
    {
      id: 'wrt-freshman-balance',
      title: '成长类 · 大一新生如何平衡学业与课外活动',
      tag: '大一必练 · 校园生活',
      prompt: 'Directions: Many college freshmen find it challenging to strike a balance between academic studies and extracurricular activities. Write an essay offering practical advice on this issue (120–180 words).',
      outline: [
        '第一段（背景引入）：Entering college brings exciting freedom alongside a common dilemma: how to balance heavy coursework with colorful campus clubs.',
        '第二段（实用建议）：First, freshmen should prioritize core courses by making a realistic weekly schedule. Second, instead of joining five clubs at once, choose one or two that genuinely match your interests and career goals. Finally, set aside time to rest and recharge.',
        '第三段（积极结语）：When managed wisely, campus activities do not compete with studies—they broaden our perspective and make college life truly rewarding.'
      ],
      sample: 'Stepping onto a university campus brings exciting freedom, yet many freshmen quickly face a common dilemma: how to strike a balance between demanding coursework and vibrant extracurricular activities.\n\nTo handle both smoothly, practical time management is essential. First of all, students should always prioritize their core classes by creating a realistic weekly plan rather than waiting until exam week to cram. Second, quality matters far more than quantity when choosing clubs. Joining one or two societies that genuinely match your passions allows you to make friends and build teamwork skills without feeling overwhelmed. Equally important, remember to keep some free time on weekends to unwind and recharge.\n\nIn short, academic excellence and campus involvement can complement each other. With sensible planning and self-discipline, every freshman can enjoy a fulfilling and productive college journey.',
      highlights: [
        '四级高分短语密集复用：strike a balance between / common dilemma / prioritize / feeling overwhelmed / complement each other / sensible planning；',
        '全篇 145 词，几乎每句都能在校园类作文中直接迁移！'
      ]
    },
    {
      id: 'wrt-consistency',
      title: '名言哲理 · 每日坚持胜过临时突击',
      tag: '四级真题风 · 哲理励志',
      prompt: 'Directions: Write an essay commenting on the saying "Small daily efforts lead to remarkable achievements." Support your view with specific examples from learning or college life (120–180 words).',
      outline: [
        '第一段（解释名言 + 亮明立场）：The saying "Small daily efforts lead to remarkable achievements" reminds us that steady consistency beats last-minute cramming.',
        '第二段（举英语学习/大学生活实例论证）：Learning a foreign language illustrates this truth perfectly. Memorizing 20 words and practicing 10 minutes of speaking every day seems modest, yet over one semester it builds solid fluency and confidence. Conversely, rushing only before deadlines brings stress and rapid forgetting.',
        '第三段（总结号召）：In summary, greatness rarely happens overnight. As college students, turning modest goals into daily habits is the surest path to success.'
      ],
      sample: 'The well-known saying "Small daily efforts lead to remarkable achievements" highlights a timeless truth: steady consistency is far more powerful than occasional bursts of enthusiasm.\n\nLanguage learning provides a convincing example of this principle. Mastering English or passing CET-4 cannot be accomplished by cramming the night before the test. Instead, spending just fifteen focused minutes every day reviewing vocabulary and practicing spoken dialogues may appear modest at first, yet those small steps gradually accumulate into lasting fluency and genuine confidence. The same logic applies to fitness, coding, and nearly every valuable skill we hope to acquire in university.\n\nIn conclusion, meaningful progress rarely happens overnight. If college students stay patient and commit to small, manageable improvements each day, extraordinary results will inevitably follow.',
      highlights: [
        '哲理类万能开篇：The well-known saying "..." highlights a timeless truth: ...',
        '地道升格词汇：occasional bursts of enthusiasm（偶尔的心血来潮）、convincing example（有说服力的例子）、accumulate into（日积月累成为）；',
        '全篇 134 词，干净利落、句式多变。'
      ]
    }
  ];

  return {
    PACK_VERSION,
    VOCAB_CATEGORIES,
    WORDS,
    SPOKEN_CATEGORIES,
    SPOKEN_EXPRESSIONS,
    DIALOGUES,
    GUIDES,
    CET4_CLOZE,
    CET4_TRANSLATIONS,
    CET4_LISTENING,
    CET4_WRITING
  };
})();
