/* ===== LinguaVerse 主应用逻辑 ===== */
(function(){
'use strict';

/* ---------- 状态管理 ---------- */
const STORE_KEY = 'linguaverse_state_v1';
const POSTS_KEY = 'linguaverse_posts_v1';

function defaultState(){
    return {
        user: null,
        currentLang: 'en',
        xp: 0,
        streak: 1,
        lastStudyDate: new Date().toDateString(),
        cal: [1,0,1,1,0,1,1], // 本周打卡
        learnedWords: 0,
        masteredWords: [],
        grammarCorrect: 0,
        grammarTotal: 0,
        speakDone: 0,
        listenDone: 0,
        unlockedAch: ['first_step'],
        levelProgress: {}, // {en: {A1: pct, A2: pct...}}
        perLangXp: { en:0, ja:0, ko:0, fr:0, es:0 },
        studiedLangs: ['en']
    };
}
let state = loadState();
let posts = loadPosts();

function loadState(){
    try{ const s = JSON.parse(localStorage.getItem(STORE_KEY)); return s || defaultState(); }
    catch(e){ return defaultState(); }
}
function saveState(){ localStorage.setItem(STORE_KEY, JSON.stringify(state)); }
function loadPosts(){
    try{ const p = JSON.parse(localStorage.getItem(POSTS_KEY)); return p && p.length ? p : SEED_POSTS.slice(); }
    catch(e){ return SEED_POSTS.slice(); }
}
function savePosts(){ localStorage.setItem(POSTS_KEY, JSON.stringify(posts)); }

/* ---------- DOM 引用 ---------- */
const $ = (s,r=document)=>r.querySelector(s);
const $$ = (s,r=document)=>[...r.querySelectorAll(s)];
const el = (tag,cls,html)=>{ const e=document.createElement(tag); if(cls)e.className=cls; if(html!=null)e.innerHTML=html; return e; };

const authView = $('#authView');
const appView = $('#appView');
const content = $('#content');

/* ---------- Toast ---------- */
let toastTimer;
function toast(msg, type='info'){
    const t = $('#toast');
    t.textContent = msg;
    t.className = 'toast show '+type;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(()=>{ t.className = 'toast'; }, 2600);
}

/* ---------- 认证逻辑 ---------- */
// Tab 切换
$$('.tab-btn').forEach(btn=>{
    btn.addEventListener('click', ()=>{
        $$('.tab-btn').forEach(b=>b.classList.remove('active'));
        btn.classList.add('active');
        $$('.auth-form').forEach(f=>f.classList.remove('active'));
        $('#'+btn.dataset.tab+'Form').classList.add('active');
    });
});

// 演示账号预填
$('#loginEmail').value = 'demo@lingua.world';
$('#loginPwd').value = '123456';

// 登录
$('#loginForm').addEventListener('submit', e=>{
    e.preventDefault();
    const email = $('#loginEmail').value.trim();
    const pwd = $('#loginPwd').value;
    if(!email || !pwd){ toast('请填写完整信息','error'); return; }
    // 演示：任意非空即可登录；演示账号带初始数据
    if(email === 'demo@lingua.world' && pwd === '123456'){
        state.user = { name:'语言探索者', email, lang:'en' };
        state.xp = state.xp || 320;
        state.streak = state.streak || 7;
        state.learnedWords = state.learnedWords || 38;
        state.grammarCorrect = state.grammarCorrect || 14;
        state.grammarTotal = state.grammarTotal || 18;
        state.listenDone = state.listenDone || 6;
        state.speakDone = state.speakDone || 3;
        state.unlockedAch = state.unlockedAch && state.unlockedAch.length>1 ? state.unlockedAch : ['first_step','speak_up','listener','streak_7'];
    } else {
        state.user = { name: email.split('@')[0] || '学习者', email, lang: state.currentLang };
    }
    saveState();
    enterApp();
    toast('欢迎回来，'+state.user.name+'！','success');
});

// 注册
$('#registerForm').addEventListener('submit', e=>{
    e.preventDefault();
    const name = $('#regName').value.trim();
    const email = $('#regEmail').value.trim();
    const pwd = $('#regPwd').value;
    const lang = $('#regLang').value;
    if(!name || !email || pwd.length<6){ toast('请检查：昵称、邮箱、密码(6位以上)','error'); return; }
    // 重置为一个新用户状态但保留成就定义
    const fresh = defaultState();
    fresh.user = { name, email, lang };
    fresh.currentLang = lang;
    fresh.studiedLangs = [lang];
    fresh.unlockedAch = ['first_step'];
    state = fresh;
    saveState();
    enterApp();
    toast('账号创建成功，开启学习之旅！','success');
});

// 退出登录
$('#logoutBtn').addEventListener('click', ()=>{
    state.user = null;
    saveState();
    appView.classList.add('hidden');
    authView.classList.remove('hidden');
});

/* ---------- 进入应用 ---------- */
function enterApp(){
    authView.classList.add('hidden');
    appView.classList.remove('hidden');
    updateUserChip();
    navigate('dashboard');
}
function updateUserChip(){
    if(!state.user) return;
    const name = state.user.name || '用户';
    $('#userName').textContent = name;
    $('#userAvatar').textContent = name.charAt(0).toUpperCase();
    $('#xpTotal').textContent = state.xp || 0;
    $('#streakNum').textContent = state.streak || 0;
}

/* ---------- 路由 ---------- */
const ROUTE_TITLES = { dashboard:'学习中心', courses:'课程体系', learn:'互动学习', progress:'进度追踪', path:'个性路径', community:'学习社区', achievements:'成就激励' };

$$('.nav-item').forEach(item=>{
    item.addEventListener('click', ()=> navigate(item.dataset.route));
});

function navigate(route){
    $$('.nav-item').forEach(n=>n.classList.toggle('active', n.dataset.route===route));
    $('#pageTitle').textContent = ROUTE_TITLES[route] || '';
    // 移动端关闭侧栏
    $('.sidebar').classList.remove('open');
    const pages = { dashboard:renderDashboard, courses:renderCourses, learn:renderLearn, progress:renderProgress, path:renderPath, community:renderCommunity, achievements:renderAchievements };
    (pages[route]||renderDashboard)();
    content.scrollTop = 0;
}

// 移动端菜单
$('#menuToggle').addEventListener('click', ()=> $('.sidebar').classList.toggle('open'));

/* ---------- XP 与成就 ---------- */
function addXp(n, lang){
    state.xp = (state.xp||0) + n;
    if(lang){ state.perLangXp[lang] = (state.perLangXp[lang]||0) + n; }
    $('#xpTotal').textContent = state.xp;
    saveState();
    checkAchievements();
}
function checkAchievements(){
    const u = new Set(state.unlockedAch);
    const add = (id)=>{ if(!u.has(id)){ u.add(id); toast('🏆 解锁成就：'+ACHIEVEMENTS.find(a=>a.id===id).name,'success'); } };
    if(state.learnedWords >= 50) add('word_master_50');
    if(state.learnedWords >= 100) add('word_master_100');
    if(state.streak >= 7) add('streak_7');
    if(state.streak >= 30) add('streak_30');
    if(state.grammarCorrect >= 20) add('grammar_pro');
    if(state.speakDone >= 1) add('speak_up');
    if(state.listenDone >= 10) add('listener');
    if((state.studiedLangs||[]).length >= 2) add('polyglot');
    state.unlockedAch = [...u];
    saveState();
}
function levelByXp(xp){
    if(xp>=2000) return { name:'大师', lv:6, pct:Math.min(100,(xp-2000)/1000*100), icon:'👑' };
    if(xp>=1200) return { name:'专家', lv:5, pct:(xp-1200)/800*100, icon:'💎' };
    if(xp>=700) return { name:'高手', lv:4, pct:(xp-700)/500*100, icon:'🚀' };
    if(xp>=400) return { name:'进阶', lv:3, pct:(xp-400)/300*100, icon:'⭐' };
    if(xp>=150) return { name:'学徒', lv:2, pct:(xp-150)/250*100, icon:'🌟' };
    return { name:'新手', lv:1, pct:xp/150*100, icon:'🌱' };
}

/* ========================================================
   页面 1: 学习中心 Dashboard
   ======================================================== */
function renderDashboard(){
    const lang = state.currentLang;
    const L = LANGUAGES[lang];
    const lvl = levelByXp(state.xp);
    const todayGoal = 5;
    const todayDone = (state.cal||[]).slice(-1)[0] ? Math.min(todayGoal, 3) : 0;

    content.innerHTML = `
    <div class="page">
        <div class="welcome-hero">
            <div class="tag tag-primary">当前语言 · ${L.flag} ${L.name}</div>
            <h1 style="margin-top:12px">${L.greeting}</h1>
            <p>${state.user?.name||'学习者'}，欢迎回来。坚持每日学习，是掌握一门语言最有效的路径。今日目标：完成 ${todayGoal} 项学习任务。</p>
            <div class="hero-stats">
                <div class="hero-stat"><div class="num">${state.xp||0}</div><div class="lbl">总经验 XP</div></div>
                <div class="hero-stat"><div class="num">${state.streak||0}</div><div class="lbl">连续天数</div></div>
                <div class="hero-stat"><div class="num">${state.learnedWords||0}</div><div class="lbl">已学单词</div></div>
                <div class="hero-stat"><div class="num">${state.unlockedAch?.length||0}</div><div class="lbl">成就徽章</div></div>
            </div>
        </div>

        <div class="stat-grid">
            ${statCard('⚡', 'var(--primary)', state.perLangXp?.en||0, '英语 XP')}
            ${statCard('🌸', 'var(--pink)', state.perLangXp?.ja||0, '日语 XP')}
            ${statCard('🇰🇷', 'var(--green)', state.perLangXp?.ko||0, '韩语 XP')}
            ${statCard('🎯', 'var(--accent)', Math.round((state.grammarCorrect/Math.max(1,state.grammarTotal))*100)+'%', '语法正确率')}
        </div>

        <div class="two-col">
            <div class="card">
                <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:16px">
                    <div><div class="section-title" style="font-size:18px">我的语言学习</div><div class="section-sub" style="margin-bottom:0">点击切换当前学习语言</div></div>
                    <button class="btn btn-ghost" onclick="App.navigate('courses')">全部课程 →</button>
                </div>
                <div id="langList"></div>
            </div>
            <div class="card">
                <div class="section-title" style="font-size:18px">本周打卡</div>
                <div class="section-sub">坚持就是胜利</div>
                <div class="mini-cal" id="miniCal"></div>
                <div style="margin-top:18px;padding:14px;background:rgba(52,224,161,.12);border-radius:12px">
                    <div style="display:flex;justify-content:space-between;font-size:13px"><span style="color:var(--green)">本周已打卡</span><strong>${(state.cal||[]).reduce((a,b)=>a+b,0)} / 7 天</strong></div>
                </div>
            </div>
        </div>
    </div>`;

    // 语言列表
    const list = $('#langList');
    Object.entries(LANGUAGES).forEach(([code,info])=>{
        const xp = state.perLangXp?.[code]||0;
        const pct = Math.min(100, xp/15);
        const isCurrent = code===lang;
        const row = el('div','lang-row');
        row.innerHTML = `
            <div class="lang-left">
                <div class="lang-flag" style="background:${info.color}22">${info.flag}</div>
                <div>
                    <div style="font-weight:600">${info.name} <span style="color:var(--text-mute);font-size:12px">${info.enName}</span></div>
                    <div style="font-size:11px;color:var(--text-dim)">${xp} XP</div>
                </div>
            </div>
            <div style="flex:1;max-width:160px;margin-left:14px">
                <div class="progress-bar"><div class="progress-fill" style="width:${pct}%"></div></div>
            </div>
            ${isCurrent?'<span class="tag tag-green">学习中</span>':`<button class="btn btn-ghost" style="padding:6px 12px;font-size:12px" onclick="App.switchLang('${code}')">切换</button>`}
        `;
        list.appendChild(row);
    });

    // 打卡日历
    const days = ['一','二','三','四','五','六','日'];
    const cal = $('#miniCal');
    const todayIdx = (new Date().getDay()+6)%7;
    (state.cal||[]).forEach((v,i)=>{
        const c = el('div','cal-cell'+(v?' active':'')+(i===todayIdx?' today':''));
        c.textContent = days[i];
        cal.appendChild(c);
    });
}
function statCard(icon,color,v,label){
    return `<div class="stat-card"><div class="stat-ic" style="background:${color}22;color:${color}">${icon}</div><div class="stat-info"><div class="v">${v}</div><div class="l">${label}</div></div></div>`;
}

/* ========================================================
   页面 2: 课程体系（分级）
   ======================================================== */
function renderCourses(){
    const lang = state.currentLang;
    const L = LANGUAGES[lang];
    // 初始化该语言等级进度
    if(!state.levelProgress[lang]){ state.levelProgress[lang] = { A1:0, A2:0, B1:0, B2:0, C1:0, C2:0 }; saveState(); }
    const lp = state.levelProgress[lang];

    content.innerHTML = `
    <div class="page">
        <div class="section-title">${L.flag} ${L.name}课程体系</div>
        <div class="section-sub">CEFR 国际标准分级 · 从入门到精通，循序渐进。共6个等级，60+课时。</div>
        <div class="lang-tabs" id="langTabs"></div>
        <div class="level-path" id="levelPath"></div>
    </div>`;

    // 语言切换tab
    const tabs = $('#langTabs');
    Object.entries(LANGUAGES).forEach(([code,info])=>{
        const t = el('button','lang-tab'+(code===lang?' active':''), `${info.flag} ${info.name}`);
        t.onclick = ()=> switchLang(code, 'courses');
        tabs.appendChild(t);
    });

    // 等级路径
    const path = $('#levelPath');
    let cumulative = 0;
    LEVELS.forEach((lv,i)=>{
        const pct = lp[lv.code]||0;
        const done = pct>=100;
        const current = !done && (i===0 || (LEVELS[i-1] && (lp[LEVELS[i-1].code]||0)>=100));
        const status = done?'done':(current?'current':'');
        const node = el('div','level-node '+status);
        node.innerHTML = `
            <div class="level-card">
                <div class="level-head">
                    <div>
                        <span class="lvl-tag">${lv.code}</span>
                        <h4 style="display:inline;margin-left:8px">${lv.name}</h4>
                    </div>
                    <div style="display:flex;gap:8px;align-items:center">
                        ${done?'<span class="tag tag-green">已完成</span>':current?'<span class="tag tag-yellow">进行中</span>':'<span class="tag">未解锁</span>'}
                        <span style="font-size:12px;color:var(--text-dim)">${lv.lessons}课时</span>
                    </div>
                </div>
                <p style="color:var(--text-dim);font-size:13px;line-height:1.6">${lv.desc}</p>
                <div class="progress-bar" style="margin-top:12px"><div class="progress-fill" style="width:${pct}%"></div></div>
                <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:11px;color:var(--text-mute)"><span>${pct}% 完成</span><span>${Math.round(pct/100*lv.lessons)}/${lv.lessons} 课</span></div>
                <div class="lesson-grid">
                    ${Array.from({length:lv.lessons}).map((_,li)=>{
                        const lessonPct = Math.max(0, Math.min(100, (pct - li*100/lv.lessons)/(100/lv.lessons)*100));
                        const lessonDone = li*100/lv.lessons < pct;
                        const locked = !current && !done && cumulative===0;
                        cumulative += done?1:0;
                        return `<div class="lesson-chip ${lessonDone?'done':''} ${(!current&&!lessonDone&&!done)?'locked':''}" onclick="${(current||lessonDone)?`App.startLesson('${lang}','${lv.code}',${li})`:''}">
                            <div class="lesson-icon">${lessonDone?'✅':locked?'🔒':(current?'📘':'📗')}</div>
                            <div>第${li+1}课</div>
                        </div>`;
                    }).join('')}
                </div>
                ${current||done?`<button class="btn btn-accent" style="margin-top:14px" onclick="App.startLesson('${lang}','${lv.code}')">${done?'复习本等级':'继续学习 ${lv.code}'}</button>`.replace('${lv.code}',lv.code):''}
            </div>`;
        path.appendChild(node);
    });
}

// 开始一课 → 跳转互动学习并计进度
window.App = window.App || {};
function startLesson(lang, level, lessonIdx){
    state.currentLang = lang;
    if(!state.studiedLangs.includes(lang)){ state.studiedLangs.push(lang); }
    saveState();
    navigate('learn');
    toast(`进入 ${LANGUAGES[lang].name} ${level} 课程`,'info');
    // 推进一点进度
    const lp = state.levelProgress[lang] || (state.levelProgress[lang]={});
    const cur = lp[level]||0;
    lp[level] = Math.min(100, cur + 15);
    saveState();
    updateUserChip();
}

/* ========================================================
   页面 3: 互动学习
   ======================================================== */
function renderLearn(){
    const lang = state.currentLang;
    content.innerHTML = `
    <div class="page">
        <div class="section-title">互动式学习</div>
        <div class="section-sub">当前语言：${LANGUAGES[lang].flag} ${LANGUAGES[lang].name} · 选择学习模块开始沉浸式训练</div>
        <div class="module-grid">
            <div class="module-card vocab" onclick="App.mod('vocab')">
                <div class="module-ic">📚</div>
                <h3>单词记忆</h3>
                <p>翻卡式记忆训练，结合例句语境，让单词深深印入脑海。已掌握 ${state.learnedWords} 词。</p>
            </div>
            <div class="module-card grammar" onclick="App.mod('grammar')">
                <div class="module-ic">🧠</div>
                <h3>语法练习</h3>
                <p>情景化选择题，强化语法结构与表达逻辑。已练习 ${state.grammarTotal} 题。</p>
            </div>
            <div class="module-card speak" onclick="App.mod('speak')">
                <div class="module-ic">🎙️</div>
                <h3>口语跟读</h3>
                <p>语音识别实时反馈，告别哑巴外语。已开口 ${state.speakDone} 次。</p>
            </div>
            <div class="module-card listen" onclick="App.mod('listen')">
                <div class="module-ic">🎧</div>
                <h3>听力训练</h3>
                <p>纯正语音朗读，听后答题检验理解。已完成 ${state.listenDone} 次。</p>
            </div>
        </div>
        <div class="card" id="moduleStage">
            <div class="empty"><div class="em">🎯</div><p>选择上方任一模块，开始今日学习</p></div>
        </div>
    </div>`;
}

// 模块分发
function openModule(mod){ navigate('learn'); setTimeout(()=>runModule(mod),50); }
window.App.mod = openModule;

function runModule(mod){
    const stage = $('#moduleStage');
    if(mod==='vocab') runVocab(stage);
    else if(mod==='grammar') runGrammar(stage);
    else if(mod==='speak') runSpeak(stage);
    else if(mod==='listen') runListen(stage);
}

/* --- 单词记忆（翻卡） --- */
function runVocab(stage){
    const lang = state.currentLang;
    const list = (VOCAB[lang]||VOCAB.en).slice();
    let idx = 0;
    function render(){
        const card = list[idx];
        stage.innerHTML = `
        <div class="section-title" style="font-size:18px">单词记忆 · ${LANGUAGES[lang].flag} ${LANGUAGES[lang].name}</div>
        <div class="section-sub">点击卡片翻转查看释义，选择掌握程度</div>
        <div class="flashcard-area">
            <div class="flashcard" id="fc" onclick="this.classList.toggle('flipped')">
                <div class="fc-face fc-front">
                    <div class="fc-word">${card.word}</div>
                    <div class="fc-phonetic">${card.phonetic}</div>
                    <div class="fc-hint">点击查看释义 ↻</div>
                </div>
                <div class="fc-face fc-back">
                    <div class="fc-meaning">${card.meaning}</div>
                    <div class="fc-example">${card.example}</div>
                    <div class="fc-hint" style="margin-top:10px">点击翻回 ↻</div>
                </div>
            </div>
            <div style="margin-top:8px;font-size:13px;color:var(--text-dim)">${idx+1} / ${list.length}</div>
            <div class="fc-controls">
                <button class="fc-btn again" onclick="App.vocabRate('again')">没记住</button>
                <button class="fc-btn hard" onclick="App.vocabRate('hard')">困难</button>
                <button class="fc-btn good" onclick="App.vocabRate('good')">良好</button>
                <button class="fc-btn easy" onclick="App.vocabRate('easy')">简单</button>
            </div>
            <button class="btn btn-ghost" style="margin-top:14px" onclick="App.mod('vocab')">🔀 换一批</button>
        </div>`;
    }
    window.App.vocabRate = (rate)=>{
        const xpMap = { again:2, hard:5, good:8, easy:12 };
        addXp(xpMap[rate], lang);
        if(rate!=='again'){
            state.learnedWords = (state.learnedWords||0)+1;
            $('#moduleStage').querySelector('.empty,.fc-controls') && saveState();
        }
        saveState();
        updateUserChip();
        idx = (idx+1)%list.length;
        if(idx===0) toast('🎉 完成本组单词训练！','success');
        render();
    };
    render();
}

/* --- 语法练习（选择题） --- */
function runGrammar(stage){
    const lang = state.currentLang;
    const list = (GRAMMAR[lang]||GRAMMAR.en).slice();
    let idx=0, correct=0;
    function render(){
        if(idx>=list.length){
            const acc = Math.round(correct/list.length*100);
            const allRight = correct===list.length;
            state.grammarCorrect = (state.grammarCorrect||0)+correct;
            state.grammarTotal = (state.grammarTotal||0)+list.length;
            if(allRight) state.unlockedAch = [...new Set([...(state.unlockedAch||[]),'perfectionist'])];
            saveState(); checkAchievements();
            stage.innerHTML = `
            <div class="quiz-area" style="text-align:center;padding:30px 0">
                <div style="font-size:54px;margin-bottom:12px">${acc>=80?'🏆':'💪'}</div>
                <div class="section-title" style="font-size:22px">练习完成！</div>
                <p style="color:var(--text-dim);margin:8px 0 18px">答对 ${correct}/${list.length} · 正确率 ${acc}%</p>
                <div style="display:flex;gap:10px;justify-content:center">
                    <button class="btn btn-ghost" onclick="App.mod('grammar')">再来一组</button>
                    <button class="btn btn-accent" onclick="App.navigate('dashboard')">返回中心</button>
                </div>
            </div>`;
            return;
        }
        const q = list[idx];
        stage.innerHTML = `
        <div class="quiz-area">
            <div class="quiz-progress"><span>第 ${idx+1} / ${list.length} 题</span><span>本轮正确 ${correct}</span></div>
            <div class="quiz-q">
                <div class="q-num">语法题 ${idx+1}</div>
                <div class="q-text">${q.q}</div>
                <div class="q-hint">💡 ${q.hint}</div>
                <div id="opts">
                    ${q.opts.map((o,i)=>`<button class="opt" onclick="App.grammarAns(${i})">${String.fromCharCode(65+i)}. ${o}</button>`).join('')}
                </div>
            </div>
        </div>`;
        window.App.grammarAns = (i)=>{
            const btns = $$('#opts .opt');
            btns.forEach(b=>b.disabled=true);
            if(i===q.ans){
                btns[i].classList.add('correct');
                correct++;
                addXp(10, lang);
                toast('✓ 答对了！+10 XP','success');
            } else {
                btns[i].classList.add('wrong');
                btns[q.ans].classList.add('correct');
                toast('✗ 正确答案：'+q.opts[q.ans],'error');
            }
            setTimeout(()=>{ idx++; render(); }, 1200);
        };
    }
    render();
}

/* --- 口语跟读（Web Speech API） --- */
function runSpeak(stage){
    const lang = state.currentLang;
    const list = (SPEAK[lang]||SPEAK.en).slice();
    let idx=0;
    const srLang = { en:'en-US', ja:'ja-JP', ko:'ko-KR', fr:'fr-FR', es:'es-ES' }[lang] || 'en-US';
    function render(){
        const item = list[idx];
        stage.innerHTML = `
        <div class="section-title" style="font-size:18px">口语跟读 · ${LANGUAGES[lang].flag} ${LANGUAGES[lang].name}</div>
        <div class="section-sub">先听标准发音，再按住麦克风跟读，AI实时评分</div>
        <div class="speak-area">
            <div class="speak-target">
                <div class="word">${item.word}</div>
                <div class="trans">${item.trans}</div>
            </div>
            <button class="btn btn-ghost" id="playBtn" style="margin-bottom:18px">🔊 播放标准发音</button>
            <div class="mic-btn" id="micBtn">🎙️</div>
            <div style="color:var(--text-dim);font-size:13px" id="micHint">点击麦克风开始录音</div>
            <div class="recog-result" id="recogResult" style="display:none">
                <div style="font-size:12px;color:var(--text-dim)">识别结果：</div>
                <div id="recogText" style="font-size:15px;font-weight:600"></div>
                <div style="font-size:12px;color:var(--text-dim);margin-top:6px">匹配度</div>
                <div class="match-meter"><div class="match-fill" id="matchFill" style="width:0%"></div></div>
            </div>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:20px">
                <button class="btn btn-ghost" onclick="App.speakPrev()">上一句</button>
                <button class="btn btn-accent" onclick="App.speakNext()">下一句 →</button>
            </div>
            <div style="font-size:12px;color:var(--text-mute);margin-top:14px">${idx+1} / ${list.length}</div>
        </div>`;
        // 播放发音
        $('#playBtn').onclick = ()=> speak(item.word, srLang);
        // 录音识别
        $('#micBtn').onclick = startRecog;
    }
    function speak(text, l){
        if(!('speechSynthesis' in window)){ toast('浏览器不支持语音合成','error'); return; }
        const u = new SpeechSynthesisUtterance(text);
        u.lang = l; u.rate = 0.9;
        speechSynthesis.speak(u);
    }
    let recog=null, recognizing=false;
    function startRecog(){
        const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
        if(!SR){ toast('浏览器不支持语音识别，请用Chrome','error'); return; }
        if(recognizing) return;
        recog = new SR();
        recog.lang = srLang; recog.interimResults = false; recog.maxAlternatives=1;
        const micBtn = $('#micBtn'), hint = $('#micHint');
        recog.onstart = ()=>{ recognizing=true; micBtn.classList.add('recording'); hint.textContent='正在聆听…请大声朗读'; };
        recog.onerror = ()=>{ recognizing=false; micBtn.classList.remove('recording'); hint.textContent='识别出错，请重试'; };
        recog.onend = ()=>{ recognizing=false; micBtn.classList.remove('recording'); };
        recog.onresult = (e)=>{
            const text = e.results[0][0].transcript;
            const score = similarity(text.toLowerCase().replace(/[^\w\u3040-\u30ff\uac00-\ud7afàâçéèêëîïôûùü]+/g,''), list[idx].word.toLowerCase().replace(/[^\w\u3040-\u30ff\uac00-\ud7afàâçéèêëîïôûùü]+/g,''));
            $('#recogResult').style.display='flex';
            $('#recogText').textContent = text;
            $('#matchFill').style.width = (score*100)+'%';
            state.speakDone = (state.speakDone||0)+1;
            addXp(Math.round(score*20), lang);
            saveState(); checkAchievements(); updateUserChip();
            if(score>=0.8) toast('🎉 发音很棒！','success');
            else toast('匹配度 '+Math.round(score*100)+'%，继续加油','info');
        };
        recog.start();
    }
    function similarity(a,b){
        if(!a||!b) return 0.3;
        if(a===b) return 1;
        // 简单字符重叠度
        const set = new Set(b.split(''));
        let hit=0; for(const ch of a) if(set.has(ch)) hit++;
        return Math.min(1, hit/Math.max(a.length,b.length,1));
    }
    window.App.speakPrev = ()=>{ idx=(idx-1+list.length)%list.length; render(); };
    window.App.speakNext = ()=>{ idx=(idx+1)%list.length; render(); };
    render();
}

/* --- 听力训练（朗读+答题） --- */
function runListen(stage){
    const lang = state.currentLang;
    const list = (LISTEN[lang]||LISTEN.en).slice();
    let idx=0, answered=false;
    const srLang = { en:'en-US', ja:'ja-JP', ko:'ko-KR', fr:'fr-FR', es:'es-ES' }[lang] || 'en-US';
    function render(){
        if(idx>=list.length){
            stage.innerHTML = `
            <div class="listen-area" style="text-align:center;padding:30px 0">
                <div style="font-size:54px;margin-bottom:12px">🎧</div>
                <div class="section-title" style="font-size:22px">听力训练完成！</div>
                <p style="color:var(--text-dim);margin:8px 0 18px">共完成 ${list.length} 段听力练习</p>
                <button class="btn btn-accent" onclick="App.mod('listen')">再来一组</button>
            </div>`;
            return;
        }
        const item = list[idx];
        answered=false;
        stage.innerHTML = `
        <div class="section-title" style="font-size:18px">听力训练 · ${LANGUAGES[lang].flag} ${LANGUAGES[lang].name}</div>
        <div class="section-sub">仔细聆听后回答理解题，可重复播放</div>
        <div class="listen-area">
            <div class="audio-player">
                <button class="play-btn" id="playBtn">▶</button>
                <div class="wave-vis" id="waveVis"></div>
                <div class="audio-meta">点击播放 · 可多次聆听</div>
            </div>
            <div class="quiz-q" style="text-align:left">
                <div class="q-num">理解题</div>
                <div class="q-text">${item.q}</div>
                <div id="opts">
                    ${item.opts.map((o,i)=>`<button class="opt" onclick="App.listenAns(${i})">${String.fromCharCode(65+i)}. ${o}</button>`).join('')}
                </div>
            </div>
            <div style="display:flex;gap:10px;justify-content:center;margin-top:6px">
                <button class="btn btn-ghost" onclick="App.listenPrev()">上一段</button>
                <button class="btn btn-accent" id="nextBtn" onclick="App.listenNext()" disabled>下一段 →</button>
            </div>
            <div style="font-size:12px;color:var(--text-mute);margin-top:14px;text-align:center">${idx+1} / ${list.length}</div>
        </div>`;
        // 波形动画
        const wv = $('#waveVis');
        for(let i=0;i<24;i++){ const b=el('div','wave-bar'); b.style.animationDelay=(i*0.05)+'s'; wv.appendChild(b); }
        let playing=false;
        $('#playBtn').onclick = ()=>{
            if(!('speechSynthesis' in window)){ toast('浏览器不支持语音','error'); return; }
            const u = new SpeechSynthesisUtterance(item.text);
            u.lang = srLang; u.rate=0.95;
            u.onstart = ()=>{ playing=true; $('#playBtn').textContent='⏸'; wv.style.opacity=1; };
            u.onend = ()=>{ playing=false; $('#playBtn').textContent='▶'; wv.style.opacity=.3; };
            speechSynthesis.cancel();
            speechSynthesis.speak(u);
        };
    }
    window.App.listenAns = (i)=>{
        if(answered) return; answered=true;
        const item = list[idx];
        const btns = $$('#opts .opt');
        btns.forEach(b=>b.disabled=true);
        if(i===item.ans){
            btns[i].classList.add('correct');
            addXp(12, lang);
            toast('✓ 答对了！+12 XP','success');
        } else {
            btns[i].classList.add('wrong');
            btns[item.ans].classList.add('correct');
            toast('✗ 正确答案：'+item.opts[item.ans],'error');
        }
        state.listenDone = (state.listenDone||0)+1;
        saveState(); checkAchievements(); updateUserChip();
        $('#nextBtn').disabled=false;
    };
    window.App.listenPrev = ()=>{ idx=(idx-1+list.length)%list.length; render(); };
    window.App.listenNext = ()=>{ idx++; render(); };
    render();
}

/* ========================================================
   页面 4: 进度追踪
   ======================================================== */
function renderProgress(){
    const lang = state.currentLang;
    // 近7日学习时长（模拟+实际）
    const week = [25, 40, 15, 50, 30, 45, Math.min(60, 20+state.xp%40)];
    const acc = state.grammarTotal ? Math.round(state.grammarCorrect/state.grammarTotal*100) : 0;
    const skills = [
        { name:'词汇', val:Math.min(100, state.learnedWords), color:'var(--primary)', icon:'📚' },
        { name:'语法', val:acc, color:'var(--accent)', icon:'🧠' },
        { name:'口语', val:Math.min(100, state.speakDone*15), color:'var(--pink)', icon:'🎙️' },
        { name:'听力', val:Math.min(100, state.listenDone*10), color:'var(--green)', icon:'🎧' }
    ];

    content.innerHTML = `
    <div class="page">
        <div class="section-title">学习进度追踪</div>
        <div class="section-sub">全方位可视化你的学习轨迹，看见每一分努力</div>

        <div class="chart-card">
            <div class="chart-head"><h3>📈 近7日学习时长（分钟）</h3><span class="tag tag-primary">总计 ${week.reduce((a,b)=>a+b,0)} 分钟</span></div>
            <div class="bar-chart" id="barChart"></div>
        </div>

        <div class="chart-card">
            <div class="chart-head"><h3>🎯 核心技能雷达</h3><span class="tag tag-accent">${LANGUAGES[lang].flag} ${LANGUAGES[lang].name}</span></div>
            <div class="skill-grid" id="skillGrid"></div>
        </div>

        <div class="two-col">
            <div class="card">
                <div class="section-title" style="font-size:18px">各语言投入</div>
                <div class="section-sub">XP 分布</div>
                <div id="langXp"></div>
            </div>
            <div class="card">
                <div class="section-title" style="font-size:18px">学习里程碑</div>
                <div class="section-sub">最近达成</div>
                <div id="milestones"></div>
            </div>
        </div>
    </div>`;

    // 柱状图
    const bc = $('#barChart');
    const max = Math.max(...week);
    const days = ['周一','周二','周三','周四','周五','周六','今天'];
    week.forEach((v,i)=>{
        const col = el('div','bar-col');
        col.innerHTML = `<div style="font-size:11px;color:var(--accent);font-weight:700">${v}</div><div class="bar" style="height:0"></div><div class="bar-label">${days[i]}</div>`;
        bc.appendChild(col);
        setTimeout(()=>{ col.querySelector('.bar').style.height = (v/max*100)+'%'; }, 100+i*80);
    });

    // 技能环
    const sg = $('#skillGrid');
    skills.forEach(s=>{
        const c = el('div','skill-card');
        const r = 50, c2=2*Math.PI*r, off = c2*(1-s.val/100);
        c.innerHTML = `
        <div class="ring">
            <svg width="120" height="120">
                <circle class="ring-bg" cx="60" cy="60" r="${r}" fill="none" stroke-width="10"/>
                <circle class="ring-fill" cx="60" cy="60" r="${r}" fill="none" stroke="${s.color}" stroke-width="10"
                    stroke-dasharray="${c2}" stroke-dashoffset="${c2}" id="ring-${s.name}"/>
            </svg>
            <div class="ring-val"><div class="pct">${s.val}%</div><div class="lbl">${s.icon} ${s.name}</div></div>
        </div>`;
        sg.appendChild(c);
        setTimeout(()=>{ const ring=$('#ring-'+s.name); if(ring) ring.style.strokeDashoffset=off; }, 200);
    });

    // 各语言XP
    const lx = $('#langXp');
    Object.entries(LANGUAGES).forEach(([code,info])=>{
        const xp = state.perLangXp?.[code]||0;
        const max2 = Math.max(...Object.values(state.perLangXp||{en:1}),1);
        const row = el('div','lang-row');
        row.innerHTML = `
            <div class="lang-left"><div class="lang-flag" style="background:${info.color}22">${info.flag}</div><div><div style="font-weight:600">${info.name}</div><div style="font-size:11px;color:var(--text-dim)">${xp} XP</div></div></div>
            <div style="flex:1;max-width:140px"><div class="progress-bar"><div class="progress-fill" style="width:${xp/max2*100}%;background:${info.color}"></div></div></div>`;
        lx.appendChild(row);
    });

    // 里程碑
    const ms = $('#milestones');
    const events = [
        { icon:'🏆', text:'达到 '+levelByXp(state.xp).name+' 等级', time:'今天' },
        { icon:'📚', text:'累计掌握 '+state.learnedWords+' 单词', time:'今天' },
        { icon:'🔥', text:'连续学习 '+state.streak+' 天', time:'进行中' },
        { icon:'🎖️', text:'解锁 '+state.unlockedAch.length+' 个成就', time:'本周' }
    ];
    events.forEach(e=>{
        const r = el('div','lang-row');
        r.innerHTML = `<div class="lang-left"><div style="font-size:22px">${e.icon}</div><div><div style="font-weight:600;font-size:13px">${e.text}</div><div style="font-size:11px;color:var(--text-mute)">${e.time}</div></div></div>`;
        ms.appendChild(r);
    });
}

/* ========================================================
   页面 5: 个性化路径推荐
   ======================================================== */
function renderPath(){
    const lang = state.currentLang;
    const L = LANGUAGES[lang];
    const lvl = levelByXp(state.xp);
    const acc = state.grammarTotal ? Math.round(state.grammarCorrect/state.grammarTotal*100) : 0;
    // 动态匹配度
    const recos = PATH_RULES.map(r=>{
        let m = r.match;
        if(r.id==='weak_grammar') m = acc<80 ? 90 : 60;
        if(r.id==='speak_drill') m = state.speakDone<5 ? 88 : 55;
        if(r.id==='daily_vocab') m = 95;
        if(r.id==='culture') m = 72;
        return {...r, match:m};
    }).sort((a,b)=>b.match-a.match);

    content.innerHTML = `
    <div class="page">
        <div class="path-hero">
            <div class="tag tag-primary">为你定制</div>
            <h3 style="margin-top:10px">🎯 个性化学习路径</h3>
            <p>基于你的学习行为、当前水平（${lvl.icon} ${lvl.name}）、薄弱环节与目标，AI为你推荐最优学习路径，让每一分钟都高效。</p>
            <div style="display:flex;gap:14px;flex-wrap:wrap">
                <span class="tag tag-accent">当前语言 ${L.flag} ${L.name}</span>
                <span class="tag tag-yellow">水平 ${lvl.name} · LV${lvl.lv}</span>
                <span class="tag tag-green">已学 ${state.learnedWords} 词</span>
            </div>
        </div>

        <div class="section-title" style="font-size:18px">推荐学习计划</div>
        <div class="section-sub">匹配度越高，越契合你当前阶段</div>
        <div class="reco-list" id="recoList"></div>

        <div class="card" style="margin-top:22px">
            <div class="section-title" style="font-size:18px">🗺️ 阶段性目标</div>
            <div class="section-sub">建议按顺序达成</div>
            <div class="level-path" id="goalPath"></div>
        </div>
    </div>`;

    const rl = $('#recoList');
    recos.forEach(r=>{
        const c = el('div','reco-card');
        c.innerHTML = `
            <div class="reco-ic" style="background:${r.color}22;color:${r.color}">${r.icon}</div>
            <div class="reco-body">
                <h4>${r.title}</h4>
                <p>${r.desc}</p>
                <div style="display:flex;align-items:center;gap:10px;margin-top:6px">
                    <div class="match-bar"><div class="match-bar-fill" style="width:${r.match}%"></div></div>
                    <span style="font-size:12px;color:var(--green);font-weight:700">${r.match}% 匹配</span>
                </div>
            </div>
            <button class="btn btn-accent" style="flex-shrink:0">开始</button>`;
        c.querySelector('button').onclick = ()=>{
            if(r.id==='daily_vocab'||r.id==='weak_grammar') openModule(r.id==='daily_vocab'?'vocab':'grammar');
            else if(r.id==='speak_drill') openModule('speak');
            else toast('已加入你的学习计划','success');
        };
        rl.appendChild(c);
    });

    // 阶段目标
    const gp = $('#goalPath');
    const goals = [
        { t:'短期目标（1-2周）', d:`巩固 ${L.name} ${lvl.name}水平，掌握30个新单词`, done:false, current:true },
        { t:'中期目标（1-2月）', d:`达到下一等级，语法正确率提升至85%+`, done:false, current:false },
        { t:'长期目标（3-6月）', d:`能进行 ${L.name} 日常流畅对话，开启第二门语言`, done:false, current:false }
    ];
    goals.forEach(g=>{
        const n = el('div','level-node '+(g.current?'current':''));
        n.innerHTML = `<div class="level-card"><div class="level-head"><h4>${g.t}</h4>${g.current?'<span class="tag tag-yellow">进行中</span>':''}</div><p style="color:var(--text-dim);font-size:13px">${g.d}</p></div>`;
        gp.appendChild(n);
    });
}

/* ========================================================
   页面 6: 社区
   ======================================================== */
function renderCommunity(){
    content.innerHTML = `
    <div class="page">
        <div class="section-title">学习社区</div>
        <div class="section-sub">与全球语言学习者交流心得，互相激励</div>
        <div class="post-input">
            <div class="avatar" style="background:linear-gradient(135deg,var(--primary),var(--accent))">${(state.user?.name||'U').charAt(0).toUpperCase()}</div>
            <textarea id="postText" placeholder="分享你的学习心得、提问或鼓励他人…"></textarea>
            <button class="btn btn-accent" onclick="App.post()">发布</button>
        </div>
        <div class="post-list" id="postList"></div>
    </div>`;
    renderPosts();
}
function renderPosts(){
    const pl = $('#postList');
    pl.innerHTML='';
    posts.forEach((p,i)=>{
        const c = el('div','post-card');
        c.innerHTML = `
            <div class="post-head">
                <div class="avatar" style="background:${p.color}">${p.avatar}</div>
                <div class="post-author">
                    <div class="name">${p.author} <span class="tag tag-primary" style="margin-left:4px">${p.lang}</span></div>
                    <div class="meta">${p.time}</div>
                </div>
            </div>
            <div class="post-body">${p.body}</div>
            <div class="post-foot">
                <button class="${p.liked?'liked':''}" onclick="App.like(${i})">❤️ ${p.likes}</button>
                <button>💬 ${p.comments}</button>
                <button>🔁 分享</button>
            </div>`;
        pl.appendChild(c);
    });
}
window.App.post = ()=>{
    const ta = $('#postText');
    const text = ta.value.trim();
    if(!text){ toast('请输入内容','error'); return; }
    posts.unshift({
        author: state.user?.name || '学习者',
        avatar: (state.user?.name||'U').charAt(0).toUpperCase(),
        color: 'linear-gradient(135deg,var(--primary),var(--accent))',
        lang: LANGUAGES[state.currentLang].name,
        time: '刚刚',
        body: text,
        likes: 0, liked:false, comments:0
    });
    savePosts();
    ta.value='';
    renderPosts();
    toast('动态已发布','success');
    // 社区成就
    if(!state.unlockedAch.includes('social')){
        const cnt = posts.filter(p=>p.author===(state.user?.name)).length;
        if(cnt>=5){ state.unlockedAch.push('social'); saveState(); checkAchievements(); toast('🏆 解锁成就：社区新星','success'); }
    }
};
window.App.like = (i)=>{
    posts[i].liked = !posts[i].liked;
    posts[i].likes += posts[i].liked?1:-1;
    savePosts();
    renderPosts();
};

/* ========================================================
   页面 7: 成就激励
   ======================================================== */
function renderAchievements(){
    const lvl = levelByXp(state.xp);
    const nextThreshold = [150,400,700,1200,2000,3000][lvl.lv-1] || state.xp+1000;
    const prevThreshold = [0,150,400,700,1200,2000][lvl.lv-1] || 0;
    const pct = Math.min(100, (state.xp-prevThreshold)/(nextThreshold-prevThreshold)*100);

    content.innerHTML = `
    <div class="page">
        <div class="level-banner">
            <div class="badge">${lvl.icon}</div>
            <div class="info">
                <h2>${lvl.name} · LV${lvl.lv}</h2>
                <p>距离下一等级还需 ${Math.max(0,nextThreshold-state.xp)} XP</p>
                <div class="xp-bar"><div class="xp-bar-fill" style="width:0%" id="xpFill"></div></div>
                <div style="display:flex;justify-content:space-between;margin-top:6px;font-size:12px;color:var(--text-dim)"><span>${state.xp} XP</span><span>${nextThreshold} XP</span></div>
            </div>
        </div>

        <div class="section-title">成就徽章墙</div>
        <div class="section-sub">已解锁 ${state.unlockedAch.length} / ${ACHIEVEMENTS.length} 枚徽章</div>
        <div class="ach-grid" id="achGrid"></div>

        <div class="card" style="margin-top:22px">
            <div class="section-title" style="font-size:18px">🏆 排行榜（本周）</div>
            <div class="section-sub">与社区学习者一起比拼</div>
            <div id="rankList"></div>
        </div>
    </div>`;

    setTimeout(()=>{ const f=$('#xpFill'); if(f) f.style.width=pct+'%'; }, 200);

    const ag = $('#achGrid');
    ACHIEVEMENTS.forEach(a=>{
        const unlocked = state.unlockedAch.includes(a.id);
        const c = el('div','ach-card '+(unlocked?'unlocked':'locked'));
        c.innerHTML = `<div class="ach-tier">${a.tier}</div><div class="ach-badge">${unlocked?a.icon:'🔒'}</div><h4>${a.name}</h4><p>${a.desc}</p>`;
        ag.appendChild(c);
    });

    // 排行榜
    const rl = $('#rankList');
    const rankers = [
        { name:'Yuki', xp:1820, lang:'日语', avatar:'Y', color:'#34e0a1' },
        { name:'Carlos', xp:1450, lang:'西班牙语', avatar:'C', color:'#ff8c42' },
        { name:'Sophie', xp:1180, lang:'法语', avatar:'S', color:'#22d3ee' },
        { name: state.user?.name||'你', xp:state.xp, lang:LANGUAGES[state.currentLang].name, avatar:(state.user?.name||'U').charAt(0).toUpperCase(), color:'#7c5cff', me:true }
    ].sort((a,b)=>b.xp-a.xp);
    rankers.forEach((r,i)=>{
        const row = el('div','lang-row');
        row.innerHTML = `
            <div class="lang-left">
                <div style="font-family:Poppins;font-weight:800;font-size:18px;color:${i===0?'var(--yellow)':i<3?'var(--accent)':'var(--text-mute)'};width:24px">#${i+1}</div>
                <div class="avatar" style="background:${r.color}">${r.avatar}</div>
                <div><div style="font-weight:600">${r.name} ${r.me?'<span class="tag tag-pink" style="margin-left:4px">你</span>':''}</div><div style="font-size:11px;color:var(--text-dim)">${r.lang}</div></div>
            </div>
            <strong style="color:var(--yellow);font-family:Poppins">${r.xp} XP</strong>`;
        rl.appendChild(row);
    });
}

/* ---------- 工具：切换语言 ---------- */
function switchLang(code, back){
    state.currentLang = code;
    if(!state.studiedLangs.includes(code)) state.studiedLangs.push(code);
    saveState();
    checkAchievements();
    navigate(back||'courses');
    toast('已切换至 '+LANGUAGES[code].name,'info');
}
window.App.switchLang = switchLang;
window.App.navigate = navigate;
window.App.startLesson = startLesson;

/* ---------- 自动登录检查 ---------- */
if(state.user){ enterApp(); }

})();
