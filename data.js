/* ===== 多语种课程数据与分级体系 ===== */

// 语言元数据
const LANGUAGES = {
    en: { name:'英语', enName:'English', flag:'🇬🇧', color:'#7c5cff', greeting:'Hello!' },
    ja: { name:'日语', enName:'日本語', flag:'🇯🇵', color:'#ff5c8a', greeting:'こんにちは！' },
    ko: { name:'韩语', enName:'한국어', flag:'🇰🇷', color:'#34e0a1', greeting:'안녕하세요!' },
    fr: { name:'法语', enName:'Français', flag:'🇫🇷', color:'#22d3ee', greeting:'Bonjour!' },
    es: { name:'西班牙语', enName:'Español', flag:'🇪🇸', color:'#ff8c42', greeting:'¡Hola!' }
};

// CEFR 分级体系
const LEVELS = [
    { code:'A1', name:'入门级', desc:'掌握基础发音与日常问候，能进行简单自我介绍。', lessons:8 },
    { code:'A2', name:'初级', desc:'理解常用表达，能应对日常基本交流场景。', lessons:10 },
    { code:'B1', name:'中级', desc:'能就熟悉话题连贯表达观点，处理旅行中大部分情境。', lessons:12 },
    { code:'B2', name:'中高级', desc:'能与母语者流畅互动，能撰写详细的文章。', lessons:12 },
    { code:'C1', name:'高级', desc:'灵活有效运用语言，能进行复杂的学术与职业交流。', lessons:10 },
    { code:'C2', name:'精通级', desc:'毫不费力地理解几乎所有内容，表达精准流畅。', lessons:8 }
];

// 各语种词汇库（单词记忆模块）
const VOCAB = {
    en: [
        { word:'serendipity', phonetic:'/ˌserənˈdɪpəti/', meaning:'n. 意外的美好发现', example:'Meeting her was pure serendipity.' },
        { word:'resilient', phonetic:'/rɪˈzɪliənt/', meaning:'adj. 有韧性的；能恢复的', example:'Children are remarkably resilient.' },
        { word:'eloquent', phonetic:'/ˈeləkwənt/', meaning:'adj. 雄辩的；有说服力的', example:'An eloquent speech moved everyone.' },
        { word:'meticulous', phonetic:'/məˈtɪkjələs/', meaning:'adj. 一丝不苟的', example:'He is meticulous about details.' },
        { word:'epiphany', phonetic:'/ɪˈpɪfəni/', meaning:'n. 顿悟；灵光一现', example:'I had an epiphany about my career.' },
        { word:'ubiquitous', phonetic:'/juːˈbɪkwɪtəs/', meaning:'adj. 无处不在的', example:'Smartphones are ubiquitous today.' },
        { word:'nostalgia', phonetic:'/nɒˈstældʒə/', meaning:'n. 怀旧；乡愁', example:'Old photos bring nostalgia.' },
        { word:'pragmatic', phonetic:'/præɡˈmætɪk/', meaning:'adj. 务实的', example:'A pragmatic approach to problems.' }
    ],
    ja: [
        { word:'木漏れ日', phonetic:'こもれび', meaning:'n. 阳光透过树叶的缝隙', example:'森の中で木漏れ日を浴びる。' },
        { word:'侘寂', phonetic:'わびさび', meaning:'n. 朴素寂静之美', example:'茶道に侘寂を感じる。' },
        { word:'一生懸命', phonetic:'いっしょうけんめい', meaning:'拼命地；全力以赴', example:'一生懸命勉強する。' },
        { word:'ありがとうございます', phonetic:'ありがとう', meaning:'非常感谢', example:'ご親切にありがとうございます。' },
        { word:'おはようございます', phonetic:'おはよう', meaning:'早上好', example:'毎朝おはようございます。' },
        { word:'桜', phonetic:'さくら', meaning:'n. 樱花', example:'春に桜が咲く。' }
    ],
    ko: [
        { word:'안녕하세요', phonetic:'annyeonghaseyo', meaning:'你好', example:'처음 뵙겠습니다, 안녕하세요.' },
        { word:'사랑해요', phonetic:'saranghaeyo', meaning:'我爱你', example:'엄마, 사랑해요!' },
        { word:'감사합니다', phonetic:'gamsahamnida', meaning:'谢谢', example:'도와주셔서 감사합니다.' },
        { word:'맛있어요', phonetic:'masisseoyo', meaning:'好吃', example:'이 음식 정말 맛있어요.' },
        { word:'예쁘다', phonetic:'yeppeuda', meaning:'漂亮', example:'꽃이 정말 예쁘다.' },
        { word:'행복하다', phonetic:'haengbokhada', meaning:'幸福', example:'오늘 너무 행복하다.' }
    ],
    fr: [
        { word:'Bonjour', phonetic:'/bɔ̃.ʒuʁ/', meaning:'你好；早上好', example:'Bonjour, comment allez-vous ?' },
        { word:'Merci', phonetic:'/mɛʁ.si/', meaning:'谢谢', example:'Merci beaucoup !' },
        { word:'Liberté', phonetic:'/li.bɛʁ.te/', meaning:'n. 自由', example:'Liberté, égalité, fraternité.' },
        { word:'Étoile', phonetic:'/e.twal/', meaning:'n. 星星', example:'Les étoiles brillent la nuit.' },
        { word:'Château', phonetic:'/ʃa.to/', meaning:'n. 城堡', example:'Visiter un château royal.' },
        { word:'Déjà vu', phonetic:'/de.ʒa vy/', meaning:'既视感', example:'Un sentiment de déjà vu.' }
    ],
    es: [
        { word:'Hola', phonetic:'/ˈo.la/', meaning:'你好', example:'¡Hola! ¿Cómo estás?' },
        { word:'Gracias', phonetic:'/ˈɡɾa.θjas/', meaning:'谢谢', example:'Muchas gracias por todo.' },
        { word:'Sobremesa', phonetic:'/so.βɾeˈme.sa/', meaning:'饭后闲聊时光', example:'Disfrutar la sobremesa.' },
        { word:'Corazón', phonetic:'/ko.ɾaˈθon/', meaning:'n. 心；心形', example:'Mi corazón late por ti.' },
        { word:'Sueño', phonetic:'/ˈswe.ɲo/', meaning:'n. 梦；睡意', example:'Tengo un sueño bonito.' },
        { word:'Ojalá', phonetic:'/o.xaˈla/', meaning:'但愿', example:'¡Ojalá llueva mañana!' }
    ]
};

// 语法练习（选择题）
const GRAMMAR = {
    en: [
        { q:'选择正确的句子', hint:'考察主谓一致', opts:['She don\'t like coffee','She doesn\'t likes coffee','She doesn\'t like coffee','She not like coffee'], ans:2 },
        { q:'空格处应填什么：I ___ to Tokyo three times.', hint:'现在完成时', opts:['have been','has been','was','were'], ans:0 },
        { q:'选择正确的被动语态', hint:'被动语态结构', opts:['The cake was baked by mom','The cake baked by mom','The cake is bake by mom','The cake be baked mom'], ans:0 },
        { q:'哪个是正确的条件句？', hint:'虚拟语气', opts:['If I will be rich, I travel','If I were rich, I would travel','If I am rich, I would travel','If I was rich, I travel'], ans:1 },
        { q:'选择正确的介词：I\'m good ___ math.', hint:'介词搭配', opts:['in','on','at','of'], ans:2 }
    ],
    ja: [
        { q:'「私は学生___。」空格处应填', hint:'断定助动词', opts:['だ','の','を','に'], ans:0 },
        { q:'「桜が___。」正确变形', hint:'动词て形', opts:['咲いて','咲いで','咲って','咲いてる'], ans:0 },
        { q:'选择正确的敬语表达', hint:'尊敬语', opts:['先生が言った','先生がおっしゃった','先生が言いました','先生が言っている'], ans:1 },
        { q:'「本を読み___。」表"想读书"', hint:'愿望表达', opts:['たい','たがる','たがっている','たいだ'], ans:0 }
    ],
    ko: [
        { q:'「저는 학생___.」空格处应填', hint:'입니다 断定', opts:['입니다','이에요','예요','입니다/이에요'], ans:3 },
        { q:'选择正确的过去时', hint:'-았/었어요', opts:['먹었어요','먹어요','먹겠어요','먹아요'], ans:0 },
        { q:'哪个是正确的敬语？', hint:'尊敬词根', opts:['밥 먹어','진지 드세요','밥 먹어요','밥 먹는다'], ans:1 }
    ],
    fr: [
        { q:'选择正确的冠词：___ pomme（苹果）', hint:'阴性名词', opts:['le','la','les','un'], ans:1 },
        { q:'"我去"的法语正确形式', hint:'第一人称变位', opts:['Je vais','Je va','J\'allons','Je aller'], ans:0 },
        { q:'选择正确的过去时', hint:'复合过去时', opts:['J\'ai mangé','Je mangé','J\'ai mange','Je suis mangé'], ans:0 }
    ],
    es: [
        { q:'选择正确的动词变位：Yo ___ español.（我说西语）', hint:'hablar变位', opts:['hablo','habla','hablas','hablan'], ans:0 },
        { q:'"是"的正确形式：Ella ___ médica.', hint:'ser第三人称', opts:['es','soy','eres','son'], ans:0 },
        { q:'选择正确的过去时', hint:'-é结尾', opts:['hablé','hablo','hablaré','hablando'], ans:0 }
    ]
};

// 口语跟读素材
const SPEAK = {
    en: [
        { word:'Hello, how are you today?', trans:'你好，今天怎么样？' },
        { word:'I would like a cup of coffee, please.', trans:'请给我一杯咖啡。' },
        { word:'The weather is beautiful today.', trans:'今天天气真好。' },
        { word:'Could you repeat that, please?', trans:'请再说一遍好吗？' }
    ],
    ja: [
        { word:'こんにちは、初めまして。', trans:'你好，初次见面。' },
        { word:'お願いします。', trans:'拜托了。' },
        { word:'ありがとうございます。', trans:'非常感谢。' }
    ],
    ko: [
        { word:'안녕하세요, 만나서 반갑습니다.', trans:'你好，很高兴见到你。' },
        { word:'주문하겠습니다.', trans:'我要点餐。' }
    ],
    fr: [
        { word:'Bonjour, comment allez-vous ?', trans:'你好，您好吗？' },
        { word:'Je voudrais un café, s\'il vous plaît.', trans:'请给我一杯咖啡。' }
    ],
    es: [
        { word:'Hola, ¿cómo estás?', trans:'你好，你怎么样？' },
        { word:'Me gustaría un café, por favor.', trans:'请给我一杯咖啡。' }
    ]
};

// 听力训练素材（用 Web Speech API 朗读）
const LISTEN = {
    en: [
        { text:'Every morning, I take a walk in the park to clear my mind before work.', q:'What does the speaker do every morning?', opts:['Takes a walk','Goes to work','Drinks coffee','Reads a book'], ans:0 },
        { text:'The library is closed on Sundays, but open until nine on weekdays.', q:'When is the library open until nine?', opts:['Sundays','Weekdays','Saturdays','Always'], ans:1 },
        { text:'She decided to learn Japanese because she loves anime and manga.', q:'Why did she learn Japanese?', opts:['For work','For travel','Because of anime','For school'], ans:2 }
    ],
    ja: [
        { text:'毎朝、公園を散歩してから仕事に行きます。', q:'仕事の前に何をしますか？', opts:['散歩する','コーヒーを飲む','新聞を読む','寝る'], ans:0 },
        { text:'図書館は日曜日に休みですが、平日は夜九時まで開いています。', q:'図書館は平日いつまで開いていますか？', opts:['六時','七時','九時','十時'], ans:2 }
    ],
    ko: [
        { text:'저는 매일 아침 공원을 산책해요.', q:'화자는 매일 아침 무엇을 하나요?', opts:['산책','일','공부','커피'], ans:0 }
    ],
    fr: [
        { text:'Chaque matin, je me promène dans le parc avant le travail.', q:'Que fait le locuteur chaque matin ?', opts:['Une promenade','Du travail','Du café','De la lecture'], ans:0 }
    ],
    es: [
        { text:'Cada mañana, camino por el parque antes del trabajo.', q:'¿Qué hace el orador cada mañana?', opts:['Caminar','Trabajar','Café','Leer'], ans:0 }
    ]
};

// 成就徽章定义
const ACHIEVEMENTS = [
    { id:'first_step', icon:'🌱', name:'迈出第一步', desc:'完成第一次学习', tier:'铜' },
    { id:'word_master_50', icon:'📚', name:'词汇小达人', desc:'掌握50个单词', tier:'银' },
    { id:'word_master_100', icon:'📖', name:'词汇大师', desc:'掌握100个单词', tier:'金' },
    { id:'streak_7', icon:'🔥', name:'坚持一周', desc:'连续学习7天', tier:'银' },
    { id:'streak_30', icon:'⚡', name:'月度坚持', desc:'连续学习30天', tier:'金' },
    { id:'grammar_pro', icon:'🧠', name:'语法达人', desc:'答对20道语法题', tier:'银' },
    { id:'speak_up', icon:'🎙️', name:'勇于开口', desc:'完成首次口语练习', tier:'铜' },
    { id:'listener', icon:'👂', name:'专注聆听', desc:'完成10次听力训练', tier:'银' },
    { id:'polyglot', icon:'🌍', name:'多语种探索者', desc:'学习2种以上语言', tier:'金' },
    { id:'social', icon:'💬', name:'社区新星', desc:'发布5条社区动态', tier:'银' },
    { id:'level_b1', icon:'🚀', name:'中级突破', desc:'达到B1等级', tier:'金' },
    { id:'perfectionist', icon:'💎', name:'完美主义', desc:'语法练习全对', tier:'金' }
];

// 社区预设动态
const SEED_POSTS = [
    { author:'Mika', avatar:'M', color:'#ff5c8a', lang:'日语', time:'2小时前', body:'今天学会了"木漏れ日"这个词，意境太美了！日语真是充满诗意的语言 🌿', likes:42, liked:false, comments:8 },
    { author:'Carlos', avatar:'C', color:'#ff8c42', lang:'西班牙语', time:'5小时前', body:'分享一个学习小技巧：用目标语言描述你正在做的事，比如"Hago café"，效果出奇地好！', likes:67, liked:false, comments:12 },
    { author:'Yuki', avatar:'Y', color:'#34e0a1', lang:'韩语', time:'昨天', body:'连续打卡第21天！从零基础到现在能听懂简单的对话，坚持真的有回报 ✨', likes:128, liked:true, comments:24 },
    { author:'Sophie', avatar:'S', color:'#22d3ee', lang:'法语', time:'昨天', body:'有人推荐适合法语入门的播客吗？求推荐 🙏', likes:19, liked:false, comments:15 }
];

// 学习路径推荐规则
const PATH_RULES = [
    { id:'daily_vocab', icon:'📝', color:'#7c5cff', title:'每日词汇强化', desc:'根据你的节奏，每天掌握5个新词', match:95 },
    { id:'weak_grammar', icon:'🔧', color:'#22d3ee', title:'语法弱项补强', desc:'检测到语法练习正确率有待提升', match:82 },
    { id:'speak_drill', icon:'🎤', color:'#ff5c8a', title:'口语实战训练', desc:'从日常对话开始突破开口关', match:78 },
    { id:'culture', icon:'🎨', color:'#34e0a1', title:'文化拓展课程', desc:'结合文化背景的沉浸式学习', match:70 }
];
