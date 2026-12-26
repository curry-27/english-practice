// 语境英语 · 科学背词与地道口语台（离线可用 + 联网词库/查词/AI/GitHub 跨设备同步）
(function () {
  const STATE_KEY = 'lexicon_en_state_v1';
  const PACK_KEY = 'lexicon_en_online_pack_v1';
  const AI_KEY = 'lexicon_en_ai_v1';
  const GH_KEY = 'lexicon_en_gh_sync_v1';
  const THEME_KEY = 'lexicon_en_theme_v1';

  const DAY_MS = 24 * 60 * 60 * 1000;

  const state = {
    view: 'vocab',
    vocabCategory: 'smart',
    vocabMode: 'flashcard', // flashcard | choice | listen | spell
    currentWord: null,
    wordRevealed: false,
    wordAnswered: false,
    requeueIds: [],
    recentWordIds: [],

    // 持久化学习状态
    srs: {}, // { [wordId]: { reps, interval, ease, dueAt, lastReviewed, lapses } }
    hardIds: [],
    favWordIds: [],
    favSpokenIds: [],
    notes: {},
    speakingScores: {},
    dailyHistory: {}, // { 'YYYY-MM-DD': number }
    combo: 0,
    settings: {
      dailyGoal: 20,
      stage: 'freshman-cet4',
      accent: 'en-US',
      rate: 0.95,
      voiceURI: 'auto',
      autoSpeak: true,
      enabledPacks: ['cet4-full', 'cet6-full']
    },

    // 联网扩充词包 & 查词收录（仅保存用户查词、AI扩词和轻量远程包，大词库走独立缓存）
    onlinePack: {
      version: window.EnglishBank.PACK_VERSION,
      lastSync: '',
      sourceUrl: './remote_pack_sample.json',
      words: [],
      spoken: []
    },

    // 口语视图状态
    speakingSub: 'expressions',
    spokenCat: 'all',
    currentDialogueId: 'dlg-campus',
    dialoguePlaying: false,
    dialogueCancelToken: 0,
    recorderTargetText: '',
    recorderTargetKey: '',
    chatScenario: 'cet4',
    chatHistory: [],
    offlineChatStep: 0,

    // 测验与四级笔试状态
    quizSub: 'vocab',
    clozeList: [],
    clozeIndex: 0,
    transList: [],
    transIndex: 0,
    dictMode: 'single',
    quiz: {
      questions: [],
      answers: [],
      index: 0,
      timerId: null,
      secondsLeft: 0
    },

    // 词本与宝典状态
    notebookTab: 'hard',
    guideTab: 'methods'
  };

  const PACK_CATALOG = {
    'cet4-full': { name: '四级全量词库 (CET-4)' },
    'cet6-full': { name: '六级进阶词库 (CET-6)' }
  };

  const loadedPacks = {};
  let allWordsCache = null;

  let mediaRecorder = null;
  let recChunks = [];
  let isRecording = false;
  let activeRecognition = null;
  let availableVoices = [];

  const $ = id => document.getElementById(id);

  // ==================== 工具函数 ====================
  function todayKey(offsetDays = 0) {
    const d = new Date(Date.now() + offsetDays * DAY_MS);
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function sampleRandom(arr, k, excludeId = null) {
    const n = arr.length;
    if (n === 0 || k <= 0) return [];
    const picked = [];
    const seen = new Set();
    if (excludeId !== null) seen.add(excludeId);
    const maxAttempts = Math.min(n * 4, k * 14 + 30);
    let attempts = 0;
    while (picked.length < k && attempts < maxAttempts) {
      attempts++;
      const item = arr[Math.floor(Math.random() * n)];
      if (item && !seen.has(item.id)) {
        seen.add(item.id);
        picked.push(item);
      }
    }
    if (picked.length < k) {
      for (let i = 0; i < n && picked.length < k; i++) {
        if (!seen.has(arr[i].id)) {
          seen.add(arr[i].id);
          picked.push(arr[i]);
        }
      }
    }
    return picked;
  }

  function showToast(msg, duration = 2400) {
    const container = $('toastContainer');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s';
      setTimeout(() => el.remove(), 260);
    }, duration);
  }

  function downloadFile(name, content, mime) {
    const blob = new Blob([content], { type: mime });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  }

  // ==================== 数据池、分包大词库与持久化 ====================
  function invalidateWordCache() {
    allWordsCache = null;
  }

  function hydrateCompactWord(raw) {
    const levelLabel = raw.cat === 'cet6' ? '六级大纲' : '四级大纲';
    const parts = raw.a || raw.r || (raw.e ? `英文原释：${raw.e}` : '大纲核心词汇');
    const explain = raw.e
      ? `英文原释：${raw.e}`
      : (raw.r ? '结合词根词缀拆解与语境例句记忆，告别死记硬背。' : '建议大声跟读例句并结合高频搭配组块记忆。');
    const mnemonic = raw.r
      ? `核心记忆法：${raw.r}`
      : (raw.a
        ? `构词联想：${raw.a}。结合下方例句大声朗读 2 遍，激活声音+语境双通道记忆！`
        : `主动回忆提示：遮住释义读出 “${raw.w}”，试着用它自己口头造一个简短生活句（费曼造句法）。`);

    return {
      id: raw.i,
      word: raw.w,
      phoneticUS: raw.us || '',
      phoneticUK: raw.uk || raw.us || '',
      pos: raw.p || '',
      meaning: raw.m || '',
      category: raw.cat || 'cet4',
      level: levelLabel,
      etymology: {
        parts,
        explain,
        family: Array.isArray(raw.f) ? raw.f : []
      },
      mnemonic,
      collocations: Array.isArray(raw.c) ? raw.c.map(pair => ({ en: pair[0], zh: pair[1] })) : [],
      examples: Array.isArray(raw.x) ? raw.x.map(pair => ({ en: pair[0], zh: pair[1] })) : [],
      confusable: raw.s || '',
      isPackWord: true
    };
  }

  function getAllWords() {
    if (allWordsCache) return allWordsCache;
    const byId = new Map();
    const seenWordText = new Set();

    // 1. 内置精讲旗舰词（手写高浓记忆法，优先级最高）
    window.EnglishBank.WORDS.forEach(w => {
      byId.set(w.id, w);
      seenWordText.add(w.word.toLowerCase());
    });

    // 2. 用户联网查词 / AI 扩词 / 轻量远程包
    (state.onlinePack.words || []).forEach(w => {
      if (w && w.id && w.word && !seenWordText.has(w.word.toLowerCase())) {
        byId.set(w.id, { ...w, isOnline: true });
        seenWordText.add(w.word.toLowerCase());
      }
    });

    // 3. 已启用的全量四六级分包词库（6,400+ 词）
    const enabled = state.settings.enabledPacks || ['cet4-full', 'cet6-full'];
    enabled.forEach(packId => {
      const list = loadedPacks[packId];
      if (!Array.isArray(list)) return;
      for (let i = 0; i < list.length; i++) {
        const w = list[i];
        const lw = w.word.toLowerCase();
        if (!seenWordText.has(lw) && !byId.has(w.id)) {
          byId.set(w.id, w);
          seenWordText.add(lw);
        }
      }
    });

    allWordsCache = Array.from(byId.values());
    return allWordsCache;
  }

  const IDB_NAME = 'LexiconEnglishOfflineDB';
  const IDB_STORE = 'wordPacks';

  function openPackDb() {
    return new Promise((resolve, reject) => {
      if (!('indexedDB' in window)) return reject(new Error('No IndexedDB'));
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) db.createObjectStore(IDB_STORE);
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => reject(req.error);
    });
  }

  async function idbSavePack(packId, rawWords) {
    try {
      const db = await openPackDb();
      await new Promise((resolve, reject) => {
        const tx = db.transaction(IDB_STORE, 'readwrite');
        tx.objectStore(IDB_STORE).put({ savedAt: Date.now(), words: rawWords }, packId);
        tx.oncomplete = resolve;
        tx.onerror = () => reject(tx.error);
      });
    } catch (_) {}
  }

  async function idbGetPack(packId) {
    try {
      const db = await openPackDb();
      return await new Promise(resolve => {
        const tx = db.transaction(IDB_STORE, 'readonly');
        const req = tx.objectStore(IDB_STORE).get(packId);
        req.onsuccess = () => resolve(req.result || null);
        req.onerror = () => resolve(null);
      });
    } catch (_) {
      return null;
    }
  }

  function hydrateBuiltinGlobalPacks() {
    const mapping = [
      ['cet4-full', window.CET4_PACK],
      ['cet6-full', window.CET6_PACK]
    ];
    let anyLoaded = false;
    mapping.forEach(([packId, packObj]) => {
      if (packObj && Array.isArray(packObj.words) && packObj.words.length > 0) {
        loadedPacks[packId] = packObj.words.map(hydrateCompactWord);
        anyLoaded = true;
        // 后台异步备份一份到本机 IndexedDB，双重保险永不丢失
        idbSavePack(packId, packObj.words);
      }
    });
    if (anyLoaded) invalidateWordCache();
    return anyLoaded;
  }

  async function loadWordbookPack(packId, silent = true) {
    const meta = PACK_CATALOG[packId];
    if (!meta) return 0;

    // 1. 优先直接使用随页面本地打包内置的全局词库（0ms 零延迟，纯离线/file:// 皆可用）
    const globalObj = packId === 'cet4-full' ? window.CET4_PACK : (packId === 'cet6-full' ? window.CET6_PACK : null);
    if (globalObj && Array.isArray(globalObj.words) && globalObj.words.length > 0) {
      if (!loadedPacks[packId] || loadedPacks[packId].length === 0) {
        loadedPacks[packId] = globalObj.words.map(hydrateCompactWord);
        invalidateWordCache();
        idbSavePack(packId, globalObj.words);
      }
      updateCounters();
      if (!silent) {
        showToast(`${meta.name} 已内置本地（${loadedPacks[packId].length.toLocaleString('en-US')} 词），断网永久可用！`, 2400);
      }
      return loadedPacks[packId].length;
    }

    // 2. 兜底读取本机 IndexedDB 离线备份
    const cached = await idbGetPack(packId);
    if (cached && Array.isArray(cached.words) && cached.words.length > 0) {
      loadedPacks[packId] = cached.words.map(hydrateCompactWord);
      invalidateWordCache();
      updateCounters();
      if (!silent) {
        showToast(`已从本机离线库加载 ${meta.name}（${loadedPacks[packId].length.toLocaleString('en-US')} 词）`, 2400);
      }
      return loadedPacks[packId].length;
    }

    const badgeEl = packId === 'cet4-full' ? $('badgePackCet4') : $('badgePackCet6');
    if (badgeEl) badgeEl.textContent = '待联网首次加载';
    if (!silent) showToast(`请先联网刷新一次以写入 ${meta.name} 到本地离线存储`);
    return 0;
  }

  async function loadAllEnabledPacks(silent = true) {
    hydrateBuiltinGlobalPacks();
    const enabled = state.settings.enabledPacks || ['cet4-full', 'cet6-full'];
    if (enabled.length === 0) {
      updateCounters();
      return;
    }
    const counts = await Promise.all(enabled.map(id => loadWordbookPack(id, true)));
    const totalLoaded = counts.reduce((a, b) => a + b, 0);
    if (totalLoaded > 0 && !silent) {
      showToast(`全部词库已就绪并写入本地（共 ${getAllWords().length.toLocaleString('en-US')} 词），断网随时可用！`, 2600);
    }
  }

  function getAllSpoken() {
    const map = new Map();
    window.EnglishBank.SPOKEN_EXPRESSIONS.forEach(s => map.set(s.id, s));
    (state.onlinePack.spoken || []).forEach(s => {
      if (s && s.id && s.native) map.set(s.id, { ...s, isOnline: true });
    });
    return Array.from(map.values());
  }

  function getAllDialogues() {
    const list = [...window.EnglishBank.DIALOGUES];
    // 把大一校园与四级口语模拟排在最前面，方便大一新生直接上手
    const priority = ['dlg-campus', 'dlg-cet4-oral', 'dlg-coffee', 'dlg-smalltalk'];
    return list.sort((a, b) => {
      const ia = priority.indexOf(a.id);
      const ib = priority.indexOf(b.id);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return 0;
    });
  }

  function loadAll() {
    try {
      const saved = JSON.parse(localStorage.getItem(STATE_KEY) || '{}');
      if (saved.srs) state.srs = saved.srs;
      if (Array.isArray(saved.hardIds)) state.hardIds = saved.hardIds;
      if (Array.isArray(saved.favWordIds)) state.favWordIds = saved.favWordIds;
      if (Array.isArray(saved.favSpokenIds)) state.favSpokenIds = saved.favSpokenIds;
      if (saved.notes) state.notes = saved.notes;
      if (saved.speakingScores) state.speakingScores = saved.speakingScores;
      if (saved.dailyHistory) state.dailyHistory = saved.dailyHistory;
      if (saved.settings) state.settings = { ...state.settings, ...saved.settings };
      if (!Array.isArray(state.settings.enabledPacks)) {
        state.settings.enabledPacks = ['cet4-full', 'cet6-full'];
      }
    } catch (_) {}

    try {
      const pk = JSON.parse(localStorage.getItem(PACK_KEY) || '{}');
      if (pk && typeof pk === 'object') {
        state.onlinePack = {
          ...state.onlinePack,
          ...pk,
          words: Array.isArray(pk.words) ? pk.words : [],
          spoken: Array.isArray(pk.spoken) ? pk.spoken : []
        };
      }
    } catch (_) {}

    const theme = localStorage.getItem(THEME_KEY) || 'light';
    applyTheme(theme);

    // 回填设置表单
    $('dailyGoalSelect').value = String(state.settings.dailyGoal || 20);
    $('studyStageSelect').value = state.settings.stage || 'freshman-cet4';
    $('speechRateRange').value = String(state.settings.rate || 0.95);
    $('speechRateVal').textContent = `${Number(state.settings.rate || 0.95).toFixed(2)}x`;
    $('chkAutoSpeak').checked = state.settings.autoSpeak !== false;
    $('remotePackUrl').value = state.onlinePack.sourceUrl || './remote_pack_sample.json';

    const enabledSet = new Set(state.settings.enabledPacks || ['cet4-full', 'cet6-full']);
    if ($('chkPackCet4')) $('chkPackCet4').checked = enabledSet.has('cet4-full');
    if ($('chkPackCet6')) $('chkPackCet6').checked = enabledSet.has('cet6-full');

    document.querySelectorAll('#accentGroup .seg-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.accent === state.settings.accent);
    });

    const ai = getAiConfig();
    $('aiBaseUrl').value = ai.baseUrl || 'https://generativelanguage.googleapis.com/v1beta';
    $('aiModel').value = ai.model || 'gemini-2.5-flash';
    $('aiApiKey').value = ai.apiKey || '';

    const gh = getGhConfig();
    $('ghTokenInput').value = gh.token || '';
    $('ghGistIdInput').value = gh.gistId || '';
  }

  function saveState() {
    localStorage.setItem(
      STATE_KEY,
      JSON.stringify({
        srs: state.srs,
        hardIds: state.hardIds,
        favWordIds: state.favWordIds,
        favSpokenIds: state.favSpokenIds,
        notes: state.notes,
        speakingScores: state.speakingScores,
        dailyHistory: state.dailyHistory,
        settings: state.settings
      })
    );
    updateCounters();
  }

  function saveOnlinePack() {
    invalidateWordCache();
    localStorage.setItem(PACK_KEY, JSON.stringify(state.onlinePack));
    updateCounters();
  }

  function getAiConfig() {
    try {
      return JSON.parse(localStorage.getItem(AI_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  function getGhConfig() {
    try {
      return JSON.parse(localStorage.getItem(GH_KEY) || '{}');
    } catch (_) {
      return {};
    }
  }

  // ==================== 艾宾浩斯 SM-2 核心算法 ====================
  function getWordSrs(wordId) {
    return state.srs[wordId] || {
      reps: 0,
      interval: 0,
      ease: 2.5,
      dueAt: 0,
      lastReviewed: 0,
      lapses: 0
    };
  }

  function computeNextSrs(cur, grade) {
    const now = Date.now();
    let { reps, interval, ease, lapses } = cur;
    ease = ease || 2.5;

    if (grade === 1) {
      // 完全陌生：重置并安排 1 分钟后本轮重现
      reps = 0;
      interval = 0;
      ease = Math.max(1.3, +(ease - 0.2).toFixed(2));
      lapses = (lapses || 0) + 1;
      return { reps, interval, ease, dueAt: now + 60 * 1000, lastReviewed: now, lapses };
    }

    if (grade === 2) {
      // 有点模糊：较短间隔强化
      reps = Math.max(1, reps);
      interval = reps <= 1 ? 1 : Math.max(1, Math.round(interval * 1.2));
      ease = Math.max(1.3, +(ease - 0.12).toFixed(2));
    } else if (grade === 3) {
      // 想起来了：标准艾宾浩斯 1 -> 3 -> 7 -> interval*ease
      if (reps === 0) interval = 1;
      else if (reps === 1) interval = 3;
      else if (reps === 2) interval = 7;
      else interval = Math.round(interval * ease);
      reps += 1;
    } else {
      // 秒懂太熟：加速拉长间隔
      if (reps === 0) interval = 4;
      else if (reps === 1) interval = 7;
      else interval = Math.round(interval * ease * 1.3);
      ease = Math.min(2.8, +(ease + 0.12).toFixed(2));
      reps += 1;
    }

    return {
      reps,
      interval,
      ease,
      dueAt: now + interval * DAY_MS,
      lastReviewed: now,
      lapses: lapses || 0
    };
  }

  function formatIntervalLabel(intervalDays) {
    if (!intervalDays || intervalDays <= 0) return '本轮重现';
    if (intervalDays === 1) return '1 天后';
    if (intervalDays < 30) return `${intervalDays} 天后`;
    const months = Math.round(intervalDays / 30);
    return `${months} 个月后`;
  }

  function getStageLabel(srs) {
    if (!srs || !srs.lastReviewed) return '新词 · 待首学';
    if (srs.reps === 0) return '刚遗忘 · 需强化';
    if (srs.interval >= 14) return `已掌握 · 间隔 ${srs.interval} 天`;
    return `艾宾浩斯 第 ${srs.reps} 阶 · ${srs.interval} 天`;
  }

  function isWordDue(wordId) {
    const s = state.srs[wordId];
    return Boolean(s && s.lastReviewed && s.dueAt <= Date.now());
  }

  function isWordMastered(wordId) {
    const s = state.srs[wordId];
    return Boolean(s && s.reps >= 2 && s.interval >= 7);
  }

  function computeStreakDays() {
    let streak = 0;
    const hasToday = (state.dailyHistory[todayKey(0)] || 0) > 0;
    let offset = hasToday ? 0 : -1;
    while (true) {
      const count = state.dailyHistory[todayKey(offset)] || 0;
      if (count > 0) {
        streak += 1;
        offset -= 1;
      } else {
        break;
      }
    }
    return streak;
  }

  function recordDailyStudy(amount = 1) {
    const k = todayKey(0);
    state.dailyHistory[k] = (state.dailyHistory[k] || 0) + amount;
  }

  function updateCounters() {
    const words = getAllWords();
    const spoken = getAllSpoken();
    const dueCount = words.filter(w => isWordDue(w.id)).length;
    const masteredCount = words.filter(w => isWordMastered(w.id)).length;
    const todayCount = state.dailyHistory[todayKey(0)] || 0;
    const goal = Number(state.settings.dailyGoal || 20);
    const pct = Math.min(100, Math.round((todayCount / goal) * 100));
    const streak = computeStreakDays();

    $('statDue').textContent = `${dueCount} 词`;
    $('statDue').classList.toggle('has-due', dueCount > 0);
    $('statToday').textContent = `${todayCount} / ${goal}`;
    $('todayProgressFill').style.width = `${pct}%`;
    $('statMastered').textContent = `${masteredCount} / ${words.length.toLocaleString('en-US')}`;
    $('statStreak').textContent = `${streak} 天`;

    const hardCount = state.hardIds.length;
    $('hardBadge').textContent = hardCount;
    const mBadge = $('hardBadgeMobile');
    if (mBadge) {
      mBadge.textContent = hardCount;
      mBadge.classList.toggle('hidden', hardCount === 0);
    }
    $('nbHardCount').textContent = hardCount;
    $('nbFavCount').textContent = state.favWordIds.length + state.favSpokenIds.length;

    const stageLabelMap = {
      'freshman-cet4': '大一四级路线',
      'cet4-sprint': '四级冲刺路线',
      'cet6-advance': '六级与口语进阶'
    };
    const stageText = stageLabelMap[state.settings.stage] || '大一四级路线';
    $('bankMetaInfo').textContent = `${stageText} · ${words.length.toLocaleString('en-US')} 词库 · 离线可用`;

    const cet4Loaded = (loadedPacks['cet4-full'] || []).length;
    const cet6Loaded = (loadedPacks['cet6-full'] || []).length;
    const enabled = new Set(state.settings.enabledPacks || ['cet4-full', 'cet6-full']);
    const b4 = $('badgePackCet4');
    if (b4) {
      const ok4 = enabled.has('cet4-full') && cet4Loaded > 0;
      b4.textContent = !enabled.has('cet4-full') ? '未启用' : (ok4 ? `✓ 本地离线 ${cet4Loaded.toLocaleString('en-US')} 词` : '待加载');
      b4.className = 'badge ' + (ok4 ? 'badge-online' : 'badge-soft');
    }
    const b6 = $('badgePackCet6');
    if (b6) {
      const ok6 = enabled.has('cet6-full') && cet6Loaded > 0;
      b6.textContent = !enabled.has('cet6-full') ? '未启用' : (ok6 ? `✓ 本地离线 ${cet6Loaded.toLocaleString('en-US')} 词` : '待加载');
      b6.className = 'badge ' + (ok6 ? 'badge-online' : 'badge-soft');
    }

    $('syncVersion').textContent = state.onlinePack.version || window.EnglishBank.PACK_VERSION;
    $('syncWordCount').textContent = `${words.length.toLocaleString('en-US')} 词（精讲 ${window.EnglishBank.WORDS.length} + 四六级本地内置 ${(cet4Loaded + cet6Loaded).toLocaleString('en-US')} + 扩充/查词 ${state.onlinePack.words.length}）`;
    $('syncSpokenCount').textContent = `${spoken.length} 组地道表达 · ${window.EnglishBank.DIALOGUES.length} 套情景对话`;
    $('syncLastTime').textContent = state.onlinePack.lastSync || '已全部内置本地，断网可用';
  }

  function updateNetBadge() {
    const online = navigator.onLine;
    const el = $('netStatus');
    el.textContent = online ? '● 在线' : '● 离线可用';
    el.classList.toggle('offline', !online);
  }

  function applyTheme(theme) {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem(THEME_KEY, theme);
    $('btnThemeToggle').textContent = theme === 'dark' ? '浅色' : '深色';
  }

  // ==================== 语音合成 TTS 与发音人 ====================
  function populateVoices() {
    if (!('speechSynthesis' in window)) return;
    availableVoices = window.speechSynthesis.getVoices() || [];
    const enVoices = availableVoices.filter(v => /^en[-_]/i.test(v.lang));
    const sel = $('voiceSelect');
    if (!sel) return;
    const currentVal = state.settings.voiceURI || 'auto';
    sel.innerHTML = '<option value="auto">自动优选当前口音最佳语音</option>';
    enVoices.forEach(v => {
      const opt = document.createElement('option');
      opt.value = v.voiceURI;
      opt.textContent = `${v.name} (${v.lang})`;
      sel.appendChild(opt);
    });
    if (Array.from(sel.options).some(o => o.value === currentVal)) {
      sel.value = currentVal;
    }
  }

  function pickVoice(accent) {
    if (!availableVoices.length && 'speechSynthesis' in window) {
      availableVoices = window.speechSynthesis.getVoices() || [];
    }
    if (state.settings.voiceURI && state.settings.voiceURI !== 'auto') {
      const exact = availableVoices.find(v => v.voiceURI === state.settings.voiceURI);
      if (exact) return exact;
    }
    const langPrefix = (accent || state.settings.accent || 'en-US').toLowerCase();
    const candidates = availableVoices.filter(v => v.lang.toLowerCase().replace('_', '-') === langPrefix);
    const preferred = candidates.find(v => /natural|google|samantha|daniel|ava|allison|serena|aria|jenny/i.test(v.name));
    if (preferred) return preferred;
    if (candidates[0]) return candidates[0];
    return availableVoices.find(v => /^en/i.test(v.lang)) || null;
  }

  function stopSpeaking() {
    if ('speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
    state.dialoguePlaying = false;
    state.dialogueCancelToken++;
    $('btnPlayDialogue')?.classList.remove('hidden');
    $('btnStopDialogue')?.classList.add('hidden');
    document.querySelectorAll('.dlg-line.speaking-now').forEach(el => el.classList.remove('speaking-now'));
  }

  function speakText(text, opts = {}) {
    if (!text) return Promise.resolve();
    if (!('speechSynthesis' in window)) {
      showToast('当前浏览器不支持语音朗读功能');
      return Promise.resolve();
    }
    return new Promise(resolve => {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      const accent = opts.accent || state.settings.accent || 'en-US';
      utter.lang = accent;
      utter.rate = opts.slow ? 0.72 : (opts.rate || Number(state.settings.rate || 0.95));
      utter.pitch = opts.pitch || 1.0;
      const v = pickVoice(accent);
      if (v) utter.voice = v;
      utter.onend = () => resolve();
      utter.onerror = () => resolve();
      window.speechSynthesis.speak(utter);
    });
  }

  // ==================== 语音识别（跟读打分）与自听录音机 ====================
  function getSpeechRecognitionCtor() {
    return window.SpeechRecognition || window.webkitSpeechRecognition || null;
  }

  function normalizeWords(str) {
    return String(str || '')
      .toLowerCase()
      .replace(/[’']/g, "'")
      .replace(/[^a-z0-9'\s]/g, ' ')
      .split(/\s+/)
      .filter(Boolean);
  }

  function lcsLength(a, b) {
    const m = a.length, n = b.length;
    if (!m || !n) return 0;
    const dp = Array.from({ length: m + 1 }, () => new Array(n + 1).fill(0));
    for (let i = 1; i <= m; i++) {
      for (let j = 1; j <= n; j++) {
        const eq = a[i - 1] === b[j - 1] || (a[i - 1].length >= 4 && b[j - 1].length >= 4 && a[i - 1].slice(0, 4) === b[j - 1].slice(0, 4));
        dp[i][j] = eq ? dp[i - 1][j - 1] + 1 : Math.max(dp[i - 1][j], dp[i][j - 1]);
      }
    }
    return dp[m][n];
  }

  function evaluateTranscript(targetText, spokenText, confidence = 0.85) {
    const rawTokens = targetText.split(/\s+/).filter(Boolean);
    const targetNorm = normalizeWords(targetText);
    const spokenArr = normalizeWords(spokenText);
    const spokenSet = new Set(spokenArr);
    let hits = 0;
    const htmlTokens = rawTokens.map(tok => {
      const norm = normalizeWords(tok)[0] || '';
      if (!norm) return escapeHtml(tok);
      const matched = spokenSet.has(norm) || spokenArr.some(s => s.length >= 4 && (s.startsWith(norm.slice(0, 4)) || norm.startsWith(s.slice(0, 4))));
      if (matched) {
        hits++;
        return `<span class="word-hit">${escapeHtml(tok)}</span>`;
      }
      return `<span class="word-miss">${escapeHtml(tok)}</span>`;
    });
    const total = Math.max(1, targetNorm.length);
    const coverage = Math.min(100, Math.round((hits / total) * 100));
    const orderScore = Math.min(100, Math.round((lcsLength(targetNorm, spokenArr) / total) * 100));
    const clarityScore = Math.min(100, Math.max(40, Math.round((confidence || 0.82) * 100)));
    const score = Math.min(100, Math.round(coverage * 0.45 + orderScore * 0.35 + clarityScore * 0.2));
    return { score, coverage, orderScore, clarityScore, html: htmlTokens.join(' ') };
  }

  function runSpeechShadowing(targetText, onResult, onStatus) {
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) {
      showToast('当前浏览器不支持实时转文字快测，请直接点旁边的「✨ AI 听音评」录真声打分（iPhone/Android 全兼容）！', 3800);
      return;
    }
    if (activeRecognition) {
      try { activeRecognition.stop(); } catch (_) {}
      activeRecognition = null;
    }
    const rec = new Ctor();
    activeRecognition = rec;
    rec.lang = state.settings.accent || 'en-US';
    rec.interimResults = false;
    rec.maxAlternatives = 1;

    if (onStatus) onStatus('🎙️ 正在聆听，请大声读出英文...');
    rec.onresult = e => {
      const alt = e.results?.[0]?.[0];
      const heard = alt?.transcript || '';
      const conf = typeof alt?.confidence === 'number' && alt.confidence > 0 ? alt.confidence : 0.85;
      const evalRes = evaluateTranscript(targetText, heard, conf);
      if (onResult) onResult({ heard, ...evalRes });
    };
    rec.onerror = e => {
      const msg = e.error === 'not-allowed'
        ? '未获取到麦克风权限，请在浏览器地址栏允许麦克风访问'
        : e.error === 'no-speech'
          ? '没有检测到声音，请靠近麦克风再试一次'
          : `语音识别中断 (${e.error})`;
      showToast(msg, 3000);
      if (onStatus) onStatus(msg);
    };
    rec.onend = () => {
      activeRecognition = null;
    };
    try {
      rec.start();
    } catch (_) {
      showToast('无法启动麦克风识别，请稍后重试');
    }
  }

  // 跨端录音格式自适应（iPhone Safari 用 audio/mp4，Android/PC Chrome 用 audio/webm;codecs=opus）
  function pickSupportedAudioMime() {
    const candidates = [
      'audio/webm;codecs=opus',
      'audio/webm',
      'audio/mp4',
      'audio/ogg;codecs=opus'
    ];
    for (const mime of candidates) {
      if (typeof MediaRecorder !== 'undefined' && typeof MediaRecorder.isTypeSupported === 'function' && MediaRecorder.isTypeSupported(mime)) {
        return mime;
      }
    }
    return '';
  }

  function blobToBase64(blob) {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const str = String(reader.result || '');
        const idx = str.indexOf(',');
        resolve(idx >= 0 ? str.slice(idx + 1) : str);
      };
      reader.onerror = () => reject(new Error('音频编码失败'));
      reader.readAsDataURL(blob);
    });
  }

  let lastRecordedBlob = null;
  let lastRecordedUrl = '';
  let recTimerId = null;
  let quickRecSession = null;
  const quickAudioUrls = new Map();
  let chatAudioUrls = [];

  function revokeChatAudioUrls() {
    chatAudioUrls.forEach(u => {
      try { URL.revokeObjectURL(u); } catch (_) {}
    });
    chatAudioUrls = [];
  }

  function createMediaRecorderForStream(stream) {
    const mime = pickSupportedAudioMime();
    const opts = { audioBitsPerSecond: 32000 };
    if (mime) opts.mimeType = mime;
    try {
      return { recorder: new MediaRecorder(stream, opts), mime: mime || 'audio/webm' };
    } catch (_) {
      return { recorder: new MediaRecorder(stream), mime: mime || 'audio/webm' };
    }
  }

  async function toggleQuickAiRecording(btnEl, { idleText = '✨ AI 听音评', maxSeconds = 45, urlKey = null, keepUrl = false, onRecorded }) {
    // 若当前按钮正在录音，则停止并送去评测
    if (quickRecSession && quickRecSession.btn === btnEl) {
      quickRecSession.stop();
      return;
    }
    // 若其他按钮正在录音，先停止它
    if (quickRecSession) {
      quickRecSession.cancel();
    }
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('当前环境不支持麦克风录音（请用手机 Safari / Chrome 在 HTTPS 网页打开）', 3600);
      return;
    }

    stopSpeaking();
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const { recorder, mime } = createMediaRecorderForStream(stream);
      const chunks = [];
      let cancelled = false;
      let secs = 0;

      const cleanupUi = () => {
        if (timer) clearInterval(timer);
        btnEl.classList.remove('btn-recording');
        btnEl.textContent = idleText;
        stream.getTracks().forEach(t => t.stop());
        if (quickRecSession && quickRecSession.btn === btnEl) quickRecSession = null;
      };

      recorder.ondataavailable = e => { if (e.data && e.data.size > 0) chunks.push(e.data); };
      recorder.onstop = () => {
        cleanupUi();
        if (cancelled) return;
        const actualMime = (recorder.mimeType || mime || 'audio/webm').split(';')[0];
        const blob = new Blob(chunks, { type: actualMime });
        const audioUrl = URL.createObjectURL(blob);
        if (keepUrl) {
          chatAudioUrls.push(audioUrl);
        } else {
          const mapKey = urlKey || btnEl;
          const prevUrl = quickAudioUrls.get(mapKey);
          if (prevUrl) {
            try { URL.revokeObjectURL(prevUrl); } catch (_) {}
          }
          quickAudioUrls.set(mapKey, audioUrl);
        }
        if (onRecorded) onRecorded(blob, audioUrl);
      };

      btnEl.classList.add('btn-recording');
      btnEl.textContent = '⏹ 0:00 停并评分';
      const timer = setInterval(() => {
        secs += 1;
        const mm = Math.floor(secs / 60);
        const ss = String(secs % 60).padStart(2, '0');
        btnEl.textContent = `⏹ ${mm}:${ss} 停并评分`;
        if (secs >= maxSeconds) {
          showToast(`已达单次最长 ${maxSeconds} 秒上限，自动停止并提交评分`);
          if (recorder.state === 'recording') recorder.stop();
        }
      }, 1000);

      quickRecSession = {
        btn: btnEl,
        stop: () => { if (recorder.state === 'recording') recorder.stop(); },
        cancel: () => { cancelled = true; if (recorder.state === 'recording') recorder.stop(); else cleanupUi(); }
      };

      recorder.start();
    } catch (_) {
      showToast('未获得麦克风权限，请在浏览器设置中允许访问麦克风', 3200);
    }
  }

  async function toggleAudioRecorder() {
    const btn = $('btnRecToggle');
    const status = $('recStatusText');
    const player = $('recAudioPlayer');
    const aiGradeBtn = $('btnRecAiGrade');

    if (isRecording && mediaRecorder) {
      if (recTimerId) { clearInterval(recTimerId); recTimerId = null; }
      mediaRecorder.stop();
      isRecording = false;
      btn.classList.remove('btn-recording');
      btn.textContent = '● 重新录音';
      status.textContent = '录音已就绪！可先回放自听，或点「✨ 发给 AI 听音打分」由 Gemini 精批';
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia || typeof MediaRecorder === 'undefined') {
      showToast('当前浏览器不支持麦克风录音（需在 HTTPS 或 localhost 下使用）');
      return;
    }
    try {
      stopSpeaking();
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      recChunks = [];
      const { recorder, mime } = createMediaRecorderForStream(stream);
      mediaRecorder = recorder;
      mediaRecorder.ondataavailable = e => { if (e.data && e.data.size > 0) recChunks.push(e.data); };
      mediaRecorder.onstop = () => {
        const actualMime = (recorder.mimeType || mime || 'audio/webm').split(';')[0];
        lastRecordedBlob = new Blob(recChunks, { type: actualMime });
        if (lastRecordedUrl) URL.revokeObjectURL(lastRecordedUrl);
        lastRecordedUrl = URL.createObjectURL(lastRecordedBlob);
        player.src = lastRecordedUrl;
        player.classList.remove('hidden');
        aiGradeBtn?.classList.remove('hidden');
        stream.getTracks().forEach(t => t.stop());
      };
      mediaRecorder.start();
      isRecording = true;
      let secs = 0;
      btn.classList.add('btn-recording');
      btn.textContent = '■ 停止录音 (0:00)';
      status.textContent = state.recorderTargetText
        ? `正在跟读：“${state.recorderTargetText.slice(0, 48)}${state.recorderTargetText.length > 48 ? '...' : ''}”`
        : '正在录音中……跟着台词大声说出来吧！';
      recTimerId = setInterval(() => {
        secs += 1;
        const mm = Math.floor(secs / 60);
        const ss = String(secs % 60).padStart(2, '0');
        btn.textContent = `■ 停止录音 (${mm}:${ss})`;
        if (secs >= 45 && isRecording) toggleAudioRecorder();
      }, 1000);
    } catch (_) {
      showToast('麦克风权限被拒绝或设备无麦克风');
    }
  }

  async function gradeLastRecorderBlob() {
    if (!lastRecordedBlob) return showToast('请先点「● 开始录音」录下你的跟读再评分');
    const reportBox = $('aiAudioReportBox');
    const btn = $('btnRecAiGrade');
    const target = state.recorderTargetText || '';
    btn.disabled = true;
    reportBox.classList.remove('hidden');
    reportBox.innerHTML = '<div style="font-size:14px;color:var(--primary);">✨ Gemini 外教正在细听你的录音，生成四维口语评分卡...</div>';
    reportBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
    try {
      const res = await callGeminiAudioEval({ targetText: target, audioBlob: lastRecordedBlob });
      if (state.recorderTargetKey) saveBestSpeakingScore(state.recorderTargetKey, res.overall);
      renderAiAudioReport(reportBox, res, lastRecordedUrl, '录音机 · Gemini 听音精评');
      showToast(`AI 听音评分完成：${res.overall} 分！`);
    } catch (err) {
      reportBox.innerHTML = `<div style="font-size:13.5px;color:var(--danger);">评测失败：${escapeHtml(err.message)}</div>`;
    } finally {
      btn.disabled = false;
    }
  }

  // ==================== 视图切换 ====================
  function switchView(viewName) {
    state.view = viewName;
    stopSpeaking();
    document.querySelectorAll('.main-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.m-tab').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });
    document.querySelectorAll('.view-panel').forEach(sec => {
      sec.classList.toggle('active', sec.id === `view-${viewName}`);
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (viewName === 'speaking') {
      renderSpokenExpressions();
      renderDialogueSidebar();
      renderActiveDialogue();
      if (state.chatHistory.length === 0) initSpeakingChat();
    }
    if (viewName === 'quiz') {
      renderClozeView();
      renderTransView();
    }
    if (viewName === 'notebook') {
      renderNotebookView();
    }
  }

  // ==================== 视图 1：科学背词引擎 ====================
  function getFilteredWords(cat) {
    const all = getAllWords();
    if (cat === 'hard') {
      const hardList = all.filter(w => state.hardIds.includes(w.id));
      return hardList;
    }
    if (cat === 'smart') return all;
    return all.filter(w => w.category === cat);
  }

  function pickNextWord() {
    const all = getAllWords();

    // 若本轮有标为“完全陌生”的词，优先在 2-3 个词后重现
    if (state.requeueIds.length > 0 && state.recentWordIds.length >= 2) {
      const reqId = state.requeueIds[0];
      if (!state.recentWordIds.slice(-1).includes(reqId)) {
        state.requeueIds.shift();
        const found = all.find(w => w.id === reqId);
        if (found) return found;
      }
    }

    let pool = getFilteredWords(state.vocabCategory);
    if (pool.length === 0) {
      if (state.vocabCategory === 'hard') {
        showToast('太棒了！难词本已经清空，自动切回智能复习！');
        state.vocabCategory = 'smart';
        document.querySelectorAll('#vocabCatPills .unit-pill').forEach(b => {
          b.classList.toggle('active', b.dataset.cat === 'smart');
        });
        pool = all;
      } else {
        pool = all;
      }
    }

    // 智能复习模式：到期词 > 大一四级优先新词 > 其他新词 > 间隔最短词
    if (state.vocabCategory === 'smart') {
      const due = pool
        .filter(w => isWordDue(w.id) && w.id !== state.currentWord?.id)
        .sort((a, b) => getWordSrs(a.id).dueAt - getWordSrs(b.id).dueAt);
      if (due.length > 0) return due[0];

      const unlearned = pool.filter(w => !state.srs[w.id]?.lastReviewed && !state.recentWordIds.includes(w.id));
      if (unlearned.length > 0) {
        if (state.settings.stage === 'freshman-cet4' || state.settings.stage === 'cet4-sprint') {
          const cet4First = unlearned.filter(w => w.category === 'cet4' || w.category === 'daily');
          if (cet4First.length > 0) return cet4First[0];
        }
        return unlearned[0];
      }
    }

    // 其他分类：优先到期词 -> 未学高频词（按大纲频次推进）-> 随机复习
    const dueInCat = pool.filter(w => isWordDue(w.id) && w.id !== state.currentWord?.id);
    if (dueInCat.length > 0) return dueInCat[0];

    const unseenInCat = pool.filter(w => !state.srs[w.id]?.lastReviewed && !state.recentWordIds.includes(w.id));
    if (unseenInCat.length > 0) {
      return unseenInCat[0];
    }

    const fresh = pool.filter(w => !state.recentWordIds.includes(w.id));
    const candidates = fresh.length > 0 ? fresh : pool;
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function highlightWordInSentence(sentence, word) {
    const safeSentence = escapeHtml(sentence);
    const stem = String(word || '').split(/[\s-]/)[0];
    if (!stem || stem.length < 3) return safeSentence;
    const re = new RegExp(`\\b(${stem.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[a-z]*)\\b`, 'gi');
    return safeSentence.replace(re, '<mark>$1</mark>');
  }

  function formatPosMeaning(w) {
    const m = (w?.meaning || '').trim();
    const p = (w?.pos || '').trim();
    if (!p || /^[a-z]{1,5}\.\s/i.test(m)) return m;
    return `${p} ${m}`;
  }

  function loadWord(targetWord) {
    const w = targetWord || pickNextWord();
    if (!w) return;
    state.currentWord = w;
    state.wordRevealed = false;
    state.wordAnswered = false;

    state.recentWordIds.push(w.id);
    if (state.recentWordIds.length > 12) state.recentWordIds.shift();

    const srs = getWordSrs(w.id);
    const catInfo = window.EnglishBank.VOCAB_CATEGORIES[w.category] || { short: '核心词汇' };

    $('wCatTag').textContent = catInfo.short;
    $('wLevelTag').textContent = w.level || '高频';
    $('wStageTag').textContent = getStageLabel(srs);
    $('wOnlineTag').classList.toggle('hidden', !w.isOnline);

    const phonetic = state.settings.accent === 'en-GB'
      ? (w.phoneticUK || w.phoneticUS || '')
      : (w.phoneticUS || w.phoneticUK || '');

    $('wWord').textContent = w.word;
    $('wPhonetic').textContent = phonetic;
    $('wPos').textContent = w.pos || '';
    $('spellMeaningBig').textContent = formatPosMeaning(w);
    $('spellHintLine').textContent = '';

    // 详情区填充（多词性词条已内置词性标签时不重复拼接）
    const hasInlinePos = /^[a-z]{1,5}\.\s/i.test((w.meaning || '').trim());
    $('wDetailPos').textContent = hasInlinePos ? '' : (w.pos || '');
    $('wDetailPos').classList.toggle('hidden', hasInlinePos || !w.pos);
    $('wDetailMeaning').textContent = w.meaning || '';
    $('wEtymParts').textContent = w.etymology?.parts || '常用高频核心词';
    $('wEtymExplain').textContent = w.etymology?.explain || '建议结合下方高频搭配和语境例句整体吸收。';

    const famBox = $('wEtymFamily');
    famBox.innerHTML = '';
    (w.etymology?.family || []).forEach(item => {
      const span = document.createElement('span');
      span.className = 'family-chip';
      span.textContent = item;
      famBox.appendChild(span);
    });

    $('wMnemonic').textContent = w.mnemonic || '结合发音节奏与生活场景大声朗读 3 遍，形成声音肌肉记忆。';
    $('wConfusable').textContent = w.confusable || '';
    $('wConfusable').classList.toggle('hidden', !w.confusable);

    const collocBox = $('wCollocations');
    collocBox.innerHTML = '';
    (w.collocations || []).forEach(c => {
      const chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'colloc-chip';
      chip.title = '点击朗读搭配';
      chip.innerHTML = `<strong>${escapeHtml(c.en)}</strong><span>${escapeHtml(c.zh)}</span>`;
      chip.addEventListener('click', () => speakText(c.en));
      collocBox.appendChild(chip);
    });

    const exBox = $('wExamples');
    exBox.innerHTML = '';
    (w.examples || []).forEach(ex => {
      const row = document.createElement('div');
      row.className = 'example-item';
      row.innerHTML = `
        <div>
          <div class="example-en">${highlightWordInSentence(ex.en, w.word)}</div>
          <div class="example-zh">${escapeHtml(ex.zh)}</div>
        </div>
        <button class="audio-btn audio-btn-soft" type="button" title="朗读例句">🔊</button>
      `;
      row.querySelector('button').addEventListener('click', () => speakText(ex.en));
      exBox.appendChild(row);
    });

    // 预计算 SM-2 四个按钮的下次复习间隔文案
    $('srsMetaInfo').textContent = `已复习 ${srs.reps || 0} 次 · 遗忘 ${srs.lapses || 0} 次 · 记忆系数 ${(srs.ease || 2.5).toFixed(2)}`;
    [1, 2, 3, 4].forEach(g => {
      const sim = computeNextSrs(srs, g);
      $(`srsInt${g}`).textContent = formatIntervalLabel(sim.interval);
    });
    document.querySelectorAll('.srs-btn').forEach(b => b.classList.remove('picked'));

    // 笔记与 AI 回复重置
    $('wordNoteInput').value = state.notes[w.id] || '';
    $('aiWordInput').value = '';
    $('aiWordReply').classList.add('hidden');
    $('aiWordReply').textContent = '';
    $('vocabResultBanner').classList.add('hidden');
    $('spellInput').value = '';
    $('spellDiffBox').classList.add('hidden');

    updateWordActionChips();
    renderVocabModeUI();

    if (state.settings.autoSpeak) {
      setTimeout(() => speakText(w.word), 120);
    }
  }

  function updateWordActionChips() {
    const id = state.currentWord?.id;
    const isHard = state.hardIds.includes(id);
    const isFav = state.favWordIds.includes(id);
    const btnHard = $('btnToggleHard');
    btnHard.textContent = isHard ? '✓ 已在难词本' : '+ 难词本';
    btnHard.classList.toggle('in-hard', isHard);
    const btnFav = $('btnToggleFav');
    btnFav.textContent = isFav ? '★ 已收藏' : '☆ 收藏';
    btnFav.classList.toggle('faved', isFav);
  }

  function renderVocabModeUI() {
    const mode = state.vocabMode;
    const w = state.currentWord;

    $('wWord').classList.toggle('hidden', mode === 'listen' || mode === 'spell');
    $('listenPlaceholder').classList.toggle('hidden', mode !== 'listen');
    $('spellPromptStage').classList.toggle('hidden', mode !== 'spell');
    $('wPhonetic').classList.toggle('hidden', mode === 'listen');
    $('wPos').classList.toggle('hidden', mode === 'listen' || mode === 'spell');

    $('flashcardFront').classList.toggle('hidden', mode !== 'flashcard');
    $('vocabOptionsArea').classList.toggle('hidden', !(mode === 'choice' || mode === 'listen'));
    $('spellArea').classList.toggle('hidden', mode !== 'spell');
    $('wordDetails').classList.add('hidden');

    if (mode === 'choice' || mode === 'listen') {
      buildVocabChoiceOptions(w);
    }
    if (mode === 'spell') {
      setTimeout(() => $('spellInput')?.focus(), 80);
    }
  }

  function buildVocabChoiceOptions(targetWord) {
    const distractors = sampleRandom(getAllWords(), 3, targetWord.id);
    const options = [targetWord, ...distractors].sort(() => Math.random() - 0.5);
    const letters = ['A', 'B', 'C', 'D'];
    const box = $('vocabOptionsArea');
    box.innerHTML = '';

    options.forEach((opt, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn';
      btn.dataset.wordId = opt.id;
      btn.innerHTML = `<span class="option-key">${letters[idx]}</span><span>${escapeHtml(formatPosMeaning(opt))}</span>`;
      btn.addEventListener('click', () => handleVocabOptionPick(opt.id === targetWord.id, btn, targetWord.id));
      box.appendChild(btn);
    });
  }

  function handleVocabOptionPick(isCorrect, clickedBtn, correctId) {
    if (state.wordAnswered) return;
    state.wordAnswered = true;

    const buttons = Array.from($('vocabOptionsArea').querySelectorAll('.option-btn'));
    buttons.forEach(b => {
      b.disabled = true;
      if (b.dataset.wordId === correctId) b.classList.add('correct');
    });
    if (!isCorrect && clickedBtn) clickedBtn.classList.add('wrong');

    // 听音模式下答题后立刻揭晓拼写与音标
    $('wWord').classList.remove('hidden');
    $('listenPlaceholder').classList.add('hidden');
    $('wPhonetic').classList.remove('hidden');
    $('wPos').classList.remove('hidden');

    const banner = $('vocabResultBanner');
    banner.classList.remove('hidden');
    if (isCorrect) {
      state.combo += 1;
      banner.className = 'result-banner ok';
      banner.textContent = `✓ 回答正确！当前连胜 ${state.combo} 题 — 可点击下方艾宾浩斯评分微调下次复习间隔`;
      applySrsGrade(state.currentWord.id, 3, false);
    } else {
      state.combo = 0;
      banner.className = 'result-banner err';
      banner.textContent = '✗ 记混啦！已自动加入「难词本」，看看下方的词根与谐音记忆法加深印象吧';
      addHardWord(state.currentWord.id);
      applySrsGrade(state.currentWord.id, 1, false);
    }

    revealWordDetails();
  }

  function handleSpellCheck() {
    if (state.wordAnswered || !state.currentWord) return;
    const raw = $('spellInput').value.trim();
    if (!raw) {
      showToast('请先输入英文拼写再核对');
      return;
    }
    const target = state.currentWord.word.trim();
    const isExact = raw.toLowerCase() === target.toLowerCase();
    state.wordAnswered = true;

    // 逐字母对比高亮
    const diffBox = $('spellDiffBox');
    diffBox.classList.remove('hidden');
    let diffHtml = '你的拼写：';
    const maxLen = Math.max(raw.length, target.length);
    for (let i = 0; i < maxLen; i++) {
      const ch = raw[i] || '_';
      const ok = (raw[i] || '').toLowerCase() === (target[i] || '').toLowerCase();
      diffHtml += `<span class="${ok ? 'char-ok' : 'char-err'}">${escapeHtml(ch)}</span>`;
    }
    diffHtml += ` &nbsp;｜&nbsp; 正确拼写：<strong>${escapeHtml(target)}</strong>`;
    diffBox.innerHTML = diffHtml;

    $('wWord').classList.remove('hidden');
    $('spellPromptStage').classList.add('hidden');
    $('wPos').classList.remove('hidden');

    const banner = $('vocabResultBanner');
    banner.classList.remove('hidden');
    if (isExact) {
      state.combo += 1;
      banner.className = 'result-banner ok';
      banner.textContent = `✓ 拼写完全正确！主动回忆记忆强度 +1（连胜 ${state.combo}）`;
      applySrsGrade(state.currentWord.id, 3, false);
    } else {
      state.combo = 0;
      banner.className = 'result-banner err';
      banner.textContent = '拼写还有一点偏差，已收入「难词本」并安排稍后重现巩固！';
      addHardWord(state.currentWord.id);
      applySrsGrade(state.currentWord.id, 1, false);
    }

    speakText(target);
    revealWordDetails();
  }

  function revealWordDetails() {
    state.wordRevealed = true;
    $('flashcardFront').classList.add('hidden');
    $('wordDetails').classList.remove('hidden');
  }

  function addHardWord(wordId) {
    if (!wordId) return;
    if (!state.hardIds.includes(wordId)) {
      state.hardIds.unshift(wordId);
      updateWordActionChips();
    }
  }

  function applySrsGrade(wordId, grade, autoAdvance = true) {
    const cur = getWordSrs(wordId);
    const next = computeNextSrs(cur, grade);
    state.srs[wordId] = next;
    recordDailyStudy(1);

    if (grade === 1) {
      addHardWord(wordId);
      if (!state.requeueIds.includes(wordId)) state.requeueIds.push(wordId);
    } else if (grade === 4 && state.hardIds.includes(wordId)) {
      // 秒懂太熟自动移出难词本
      state.hardIds = state.hardIds.filter(id => id !== wordId);
    }

    saveState();
    $('wStageTag').textContent = getStageLabel(next);
    updateWordActionChips();

    document.querySelectorAll('.srs-btn').forEach(b => {
      b.classList.toggle('picked', Number(b.dataset.grade) === grade);
    });

    if (autoAdvance) {
      const tipMap = {
        1: '已记为陌生，加入难词本并稍后重现',
        2: `已安排 ${formatIntervalLabel(next.interval)} 强化复习`,
        3: `记忆巩固！下次复习：${formatIntervalLabel(next.interval)}`,
        4: `已加速掌握！下次复习：${formatIntervalLabel(next.interval)}`
      };
      showToast(tipMap[grade], 1800);
      setTimeout(() => loadWord(), 240);
    }
  }

  // ==================== 视图 2：地道口语 Studio ====================
  function renderSpokenExpressions() {
    const grid = $('spokenGrid');
    if (!grid) return;
    let list = getAllSpoken();
    if (state.spokenCat !== 'all') {
      list = list.filter(item => item.category === state.spokenCat);
    }
    grid.innerHTML = '';

    list.forEach(item => {
      const isFav = state.favSpokenIds.includes(item.id);
      const best = state.speakingScores[item.id] || 0;
      const card = document.createElement('article');
      card.className = 'card spoken-card';
      card.innerHTML = `
        <div class="spoken-card-head">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="badge badge-primary">${escapeHtml(item.scene)}</span>
            <span class="best-score-badge ${best ? '' : 'hidden'}" data-score-key="${escapeHtml(item.id)}">${best ? `最高 ${best} 分` : ''}</span>
          </div>
          <div class="chip-actions">
            <button class="audio-btn" type="button" data-act="speak">🔊 原速</button>
            <button class="audio-btn audio-btn-soft" type="button" data-act="slow">🐢 慢速</button>
            <button class="action-chip" type="button" data-act="shadow">🎙️ 快测</button>
            <button class="action-chip chip-accent" type="button" data-act="ai-grade">✨ AI 听音评</button>
            <button class="action-chip ${isFav ? 'faved' : ''}" type="button" data-act="fav">${isFav ? '★ 已藏' : '☆ 收藏'}</button>
          </div>
        </div>
        <div class="contrast-stack">
          <div class="contrast-row contrast-chinglish">
            <span class="contrast-label">✗ 常见中式直译</span>
            <span>${escapeHtml(item.chinglish)}</span>
          </div>
          <div class="contrast-row contrast-native">
            <span class="contrast-label">✓ 母语者地道口语</span>
            <div class="contrast-native-en">${escapeHtml(item.native)}</div>
          </div>
        </div>
        <div class="variant-pair">
          <div class="variant-item"><span>随性朋友版</span>${escapeHtml(item.casual || '')}</div>
          <div class="variant-item"><span>正式礼貌版</span>${escapeHtml(item.formal || '')}</div>
        </div>
        <div class="pron-tip"><strong>连读/弱读技巧：</strong>${escapeHtml(item.pronunciationTip || '')}</div>
        <div class="spoken-example">
          <strong>实用例句：</strong>${escapeHtml(item.exampleEn || '')}
          <button class="action-chip" type="button" data-act="speak-ex" style="margin-left:6px;padding:2px 7px;">🔊</button>
          <div style="color:var(--muted);margin-top:2px;">${escapeHtml(item.exampleZh || '')}</div>
        </div>
        <div class="spoken-note">💡 ${escapeHtml(item.note || '')}</div>
        <div class="inline-shadow-res hidden" data-shadow-box></div>
        <div class="ai-audio-report hidden" data-ai-report></div>
      `;

      card.querySelector('[data-act="speak"]').addEventListener('click', () => speakText(item.native));
      card.querySelector('[data-act="slow"]').addEventListener('click', () => speakText(item.native, { slow: true }));
      card.querySelector('[data-act="speak-ex"]').addEventListener('click', () => speakText(item.exampleEn));
      card.querySelector('[data-act="fav"]').addEventListener('click', e => {
        const idx = state.favSpokenIds.indexOf(item.id);
        if (idx >= 0) state.favSpokenIds.splice(idx, 1);
        else state.favSpokenIds.unshift(item.id);
        saveState();
        const faved = state.favSpokenIds.includes(item.id);
        e.currentTarget.textContent = faved ? '★ 已藏' : '☆ 收藏';
        e.currentTarget.classList.toggle('faved', faved);
      });
      card.querySelector('[data-act="shadow"]').addEventListener('click', () => {
        const box = card.querySelector('[data-shadow-box]');
        box.classList.remove('hidden');
        runSpeechShadowing(
          item.native,
          res => {
            saveBestSpeakingScore(item.id, res.score);
            box.innerHTML = `<strong>免费快测 ${res.score} 分</strong>（词序 ${res.orderScore}% · 清晰度 ${res.clarityScore}%）：${res.html}<div style="color:var(--muted);font-size:12px;margin-top:4px;">识别到：“${escapeHtml(res.heard)}”</div>`;
          },
          st => {
            box.textContent = st;
          }
        );
      });
      card.querySelector('[data-act="ai-grade"]').addEventListener('click', e => {
        const aiBtn = e.currentTarget;
        const repBox = card.querySelector('[data-ai-report]');
        toggleQuickAiRecording(aiBtn, {
          idleText: '✨ AI 听音评',
          urlKey: `spoken-${item.id}`,
          onRecorded: async (blob, audioUrl) => {
            repBox.classList.remove('hidden');
            repBox.innerHTML = '<div style="font-size:13.5px;color:var(--primary);">✨ Gemini 外教正在细听你的发音、重音与连读，请稍候...</div>';
            try {
              const res = await callGeminiAudioEval({ targetText: item.native, audioBlob: blob });
              saveBestSpeakingScore(item.id, res.overall);
              renderAiAudioReport(repBox, res, audioUrl, 'Gemini 听音精评');
              showToast(`AI 听音评分完成：${res.overall} 分！`);
            } catch (err) {
              repBox.innerHTML = `<div style="font-size:13.5px;color:var(--danger);">评测失败：${escapeHtml(err.message)}</div>`;
            }
          }
        });
      });

      grid.appendChild(card);
    });
  }

  function renderDialogueSidebar() {
    const listEl = $('dialogueList');
    if (!listEl) return;
    const dialogues = getAllDialogues();
    listEl.innerHTML = '';
    dialogues.forEach(d => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dlg-item-btn' + (d.id === state.currentDialogueId ? ' active' : '');
      btn.innerHTML = `<span class="dlg-item-title">${escapeHtml(d.title)}</span><span class="dlg-item-meta">${escapeHtml(d.scene)}</span>`;
      btn.addEventListener('click', () => {
        stopSpeaking();
        state.currentDialogueId = d.id;
        $('aiAudioReportBox')?.classList.add('hidden');
        renderDialogueSidebar();
        renderActiveDialogue();
      });
      listEl.appendChild(btn);
    });
  }

  function renderActiveDialogue() {
    const dialogues = getAllDialogues();
    const dlg = dialogues.find(d => d.id === state.currentDialogueId) || dialogues[0];
    if (!dlg) return;

    $('dlgTitle').textContent = dlg.title;
    $('dlgDesc').textContent = dlg.desc;
    $('dlgSceneBadge').textContent = dlg.scene;

    // 默认把录音机目标指向本对话的第一句“你”的台词
    const defaultB = dlg.lines.find(l => l.speaker === 'B') || dlg.lines[0];
    state.recorderTargetText = defaultB?.en || '';
    state.recorderTargetKey = `${dlg.id}-0`;

    const roleplay = $('chkRoleplay').checked;
    const hideZh = $('chkHideZh').checked;

    const container = $('dialogueLines');
    container.innerHTML = '';
    dlg.lines.forEach((line, idx) => {
      const isB = line.speaker === 'B';
      const roleLabel = dlg.roles[line.speaker] || line.speaker;
      const lineKey = `${dlg.id}-${idx}`;
      const best = state.speakingScores[lineKey] || 0;
      const div = document.createElement('div');
      div.className = `dlg-line ${isB ? 'role-b' : 'role-a'}`;
      div.dataset.lineIdx = idx;
      div.innerHTML = `
        <div class="dlg-line-top">
          <div style="display:flex;align-items:center;gap:6px;flex-wrap:wrap;">
            <span class="dlg-role-name">${escapeHtml(roleLabel)}</span>
            <span class="best-score-badge ${best ? '' : 'hidden'}" data-score-key="${escapeHtml(lineKey)}">${best ? `最高 ${best} 分` : ''}</span>
          </div>
          <div class="chip-actions">
            <button class="audio-btn audio-btn-soft" type="button" data-act="play">🔊 听这句</button>
            <button class="action-chip" type="button" data-act="shadow">🎙️ 快测</button>
            <button class="action-chip chip-accent" type="button" data-act="ai-grade">✨ AI 听音评</button>
          </div>
        </div>
        <div class="dlg-en ${roleplay && isB ? 'masked' : ''}" title="${roleplay && isB ? '点击偷看英文台词' : ''}">${escapeHtml(line.en)}</div>
        <div class="dlg-zh ${hideZh ? 'hidden' : ''}">${escapeHtml(line.zh)}</div>
        <div class="dlg-tip">连读提示：${escapeHtml(line.tip)}</div>
      `;

      const enEl = div.querySelector('.dlg-en');
      if (roleplay && isB) {
        enEl.addEventListener('click', () => enEl.classList.toggle('masked'));
      }
      div.querySelector('[data-act="play"]').addEventListener('click', () => {
        state.recorderTargetText = line.en;
        state.recorderTargetKey = lineKey;
        speakText(line.en, { slow: $('chkDlgSlow').checked, pitch: isB ? 1.05 : 0.94 });
      });
      div.querySelector('[data-act="shadow"]').addEventListener('click', () => {
        state.recorderTargetText = line.en;
        state.recorderTargetKey = lineKey;
        const evalBox = $('shadowEvalBox');
        evalBox.classList.remove('hidden');
        $('shadowEvalTitle').textContent = `免费快测第 ${idx + 1} 句`;
        $('shadowEvalScore').textContent = '聆听中';
        $('shadowEvalTarget').textContent = line.en;
        $('shadowEvalHeard').textContent = '请大声读出上面的英文句子...';

        runSpeechShadowing(
          line.en,
          res => {
            saveBestSpeakingScore(lineKey, res.score);
            $('shadowEvalTitle').textContent = res.score >= 80 ? '太棒了！发音非常清晰' : res.score >= 55 ? '不错！可以再慢速练一遍标红的词' : '继续加油！点“听这句”再跟读一遍';
            $('shadowEvalScore').textContent = `${res.score} 分`;
            $('shadowEvalTarget').innerHTML = res.html;
            $('shadowEvalHeard').textContent = `识别到：“${res.heard}” ｜ 词序准确 ${res.orderScore}% · 清晰度 ${res.clarityScore}%`;
          },
          st => {
            $('shadowEvalHeard').textContent = st;
          }
        );
      });
      div.querySelector('[data-act="ai-grade"]').addEventListener('click', e => {
        state.recorderTargetText = line.en;
        state.recorderTargetKey = lineKey;
        const aiBtn = e.currentTarget;
        const reportBox = $('aiAudioReportBox');
        toggleQuickAiRecording(aiBtn, {
          idleText: '✨ AI 听音评',
          urlKey: `dlg-${lineKey}`,
          onRecorded: async (blob, audioUrl) => {
            reportBox.classList.remove('hidden');
            reportBox.innerHTML = `<div style="font-size:14px;color:var(--primary);">✨ Gemini 外教正在细听第 ${idx + 1} 句的发音、重音与连读，请稍候...</div>`;
            reportBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            try {
              const res = await callGeminiAudioEval({ targetText: line.en, audioBlob: blob });
              saveBestSpeakingScore(lineKey, res.overall);
              renderAiAudioReport(reportBox, res, audioUrl, `第 ${idx + 1} 句 · Gemini 听音精评`);
              showToast(`第 ${idx + 1} 句评分完成：${res.overall} 分！`);
            } catch (err) {
              reportBox.innerHTML = `<div style="font-size:13.5px;color:var(--danger);">评测失败：${escapeHtml(err.message)}</div>`;
            }
          }
        });
      });

      container.appendChild(div);
    });
  }

  async function playFullDialogue() {
    const dialogues = getAllDialogues();
    const dlg = dialogues.find(d => d.id === state.currentDialogueId) || dialogues[0];
    if (!dlg) return;

    stopSpeaking();
    state.dialoguePlaying = true;
    const myToken = state.dialogueCancelToken;
    $('btnPlayDialogue').classList.add('hidden');
    $('btnStopDialogue').classList.remove('hidden');

    for (let i = 0; i < dlg.lines.length; i++) {
      if (myToken !== state.dialogueCancelToken) break;
      const line = dlg.lines[i];
      const el = document.querySelector(`.dlg-line[data-line-idx="${i}"]`);
      document.querySelectorAll('.dlg-line.speaking-now').forEach(n => n.classList.remove('speaking-now'));
      if (el) {
        el.classList.add('speaking-now');
        el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      }
      await speakText(line.en, {
        slow: $('chkDlgSlow').checked,
        pitch: line.speaker === 'B' ? 1.06 : 0.94
      });
      await new Promise(r => setTimeout(r, 320));
    }

    if (myToken === state.dialogueCancelToken) {
      stopSpeaking();
    }
  }

  // ==================== AI 口语陪练（带离线情景演练降级） ====================
  const CHAT_SCENARIOS = {
    cet4: {
      name: '四级口语考官模拟',
      opening: 'Good morning! Welcome to the CET-4 speaking warm-up. Could you briefly introduce yourself and tell me how you like college life so far?',
      zh: '早上好！欢迎来到四级口语热身。能简单介绍一下自己，并说说目前感觉大学生活怎么样吗？',
      suggestions: [
        'Hi! I’m a freshman, and college life has been super exciting so far.',
        'Good morning! I’m really into learning English and tech.',
        'Honestly, I’m still adapting to the new schedule, but I love the freedom!'
      ],
      offlineReplies: [
        { reply: 'Nice introduction! You sound friendly and clear. How do you usually balance studying with relaxing on weekends?', zh: '介绍得不错！你平时周末怎么平衡学习和放松呢？', tip: '地道升级：可以用 “recharge my batteries（充电回血）” 和 “prioritize（排优先级）” 来让考官眼前一亮！' },
        { reply: 'That makes total sense! What is one English skill you want to improve most before taking CET-4?', zh: '很有道理！考四级前你最想提升哪一项英语技能？', tip: '地道升级：说“提升口语”可以用 “build spoken fluency” 或 “sound more natural”。' },
        { reply: 'You’ve got a really solid goal. Keep practicing 10 minutes a day and you’ll definitely nail CET-4!', zh: '目标很清晰！每天坚持练10分钟，你一定能稳稳拿下四级！', tip: '提示：在「同步与设置」填入免费 Gemini Key 后，就能和真正智能的 AI 无限自由对话并逐句纠错啦！' }
      ]
    },
    campus: {
      name: '大学外教自由聊天',
      opening: 'Hey there! Glad to bump into you on campus. Have you discovered any cozy study spots or good food around here yet?',
      zh: '嗨！很高兴在校园里偶遇。你最近有发现啥舒服的自习宝地或者好吃的吗？',
      suggestions: [
        'Hey! The third floor of the library is super quiet and cozy.',
        'Honestly, I’ve been craving spicy noodles from the south canteen!',
        'Not yet—do you have any recommendations?'
      ],
      offlineReplies: [
        { reply: 'Ooh, great choice! By the way, are you joining any campus clubs this semester?', zh: '哇选得真好！顺便问下，这学期你有参加什么校园社团吗？', tip: '表达加分：表达“超喜欢某个爱好”可以用 “I’m really into...”。' },
        { reply: 'Awesome! Making friends through clubs is such a fun way to unwind after class.', zh: '太棒了！通过社团交朋友是课后放松的绝佳方式。', tip: '高频口语词：unwind = 放松卸下疲惫。' }
      ]
    },
    coffee: {
      name: '咖啡馆点单与闲聊',
      opening: 'Hi there! Welcome in—what can I get started for you today?',
      zh: '你好欢迎光临！今天想喝点什么呀？',
      suggestions: [
        'Could I get a medium iced latte with light ice, please?',
        'What’s your most popular drink here?',
        'Just a hot Americano to go, please.'
      ],
      offlineReplies: [
        { reply: 'Sure thing! Would you like regular milk or oat milk? And will that be for here or to go?', zh: '没问题！要普通牛奶还是燕麦奶？堂食还是带走呀？', tip: '点单记得用 “Could I get...” 和 “Easy on the ice（少冰）” 更像母语者！' },
        { reply: 'Got it! That’ll be $4.50—you can tap your phone right here whenever you’re ready.', zh: '收到！一共4.5美元，您直接手机碰一下这里就能付。', tip: '完成演练！想开启自由开放式 AI 点单挑战，可在「同步与设置」绑定 AI Key。' }
      ]
    },
    travel: {
      name: '海外机场与酒店实战',
      opening: 'Good afternoon! Welcome to Harbor Hotel. Are you checking in today?',
      zh: '下午好！欢迎入住海港酒店。您是今天办理入住吗？',
      suggestions: [
        'Yes, I have a reservation under my name for two nights.',
        'Hi! Could I possibly get a quiet room on a higher floor?',
        'Yes! By the way, what time is breakfast served?'
      ],
      offlineReplies: [
        { reply: 'Found your booking right away! I’ve placed you on a quiet high floor. Would you like a city view or harbor view?', zh: '马上查到您的预订了！已安排安静的高楼层，您想要城景还是海景？', tip: '出行常用：under the name ...（登记在……名下）。' },
        { reply: 'All set! Here are your key cards, and the Wi-Fi password is right inside the sleeve. Enjoy your stay!', zh: '全办好啦！这是您的房卡，Wi-Fi 密码就在房卡套里面。祝您入住愉快！', tip: '礼貌收尾可以说 “Awesome, thank you so much!”' }
      ]
    },
    slang: {
      name: '美剧日常轻松聊天',
      opening: 'Hey! Long week, huh? What are you up to tonight—binge-watching anything good lately?',
      zh: '嗨！这周够累的吧？今晚打算干啥——最近在狂刷什么好剧吗？',
      suggestions: [
        'Tell me about it! I’m completely wiped out today.',
        'Nothing much, just chilling at home and recharging.',
        'I’ve been binge-watching a sci-fi show—every episode ends on a cliffhanger!'
      ],
      offlineReplies: [
        { reply: 'No way! Don’t give me any spoilers, I’m totally adding that to my weekend watchlist!', zh: '真的假的！千万别剧透，我马上把它加进我的周末片单！', tip: '地道表达：Tell me about it!（可不是嘛！）和 wiped out（累瘫了）你用得超棒！' },
        { reply: 'Alright, let’s call it a night soon and get some real rest. Catch you later!', zh: '行，咱们待会儿也早点收工好好休息。回见！', tip: '地道收尾：Let’s call it a night!（今晚就到这吧！）' }
      ]
    }
  };

  function initSpeakingChat() {
    revokeChatAudioUrls();
    const sc = CHAT_SCENARIOS[state.chatScenario] || CHAT_SCENARIOS.cet4;
    state.chatHistory = [{
      role: 'assistant',
      text: sc.opening,
      zh: sc.zh,
      coach: ''
    }];
    state.offlineChatStep = 0;
    renderChatMessages();
    renderChatSuggestions(sc.suggestions);
  }

  function renderChatSuggestions(items) {
    const box = $('chatSuggestions');
    if (!box) return;
    box.innerHTML = '';
    (items || []).forEach(txt => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'action-chip';
      btn.textContent = `💬 ${txt}`;
      btn.addEventListener('click', () => {
        $('chatInput').value = txt;
        sendChatMessage();
      });
      box.appendChild(btn);
    });
  }

  function renderChatMessages() {
    const box = $('chatMessages');
    if (!box) return;
    box.innerHTML = '';
    state.chatHistory.forEach(msg => {
      const wrap = document.createElement('div');
      wrap.className = `chat-bubble-wrap ${msg.role}`;

      const bubble = document.createElement('div');
      bubble.className = 'chat-bubble';
      bubble.innerHTML = `<div>${escapeHtml(msg.text)}</div>` +
        (msg.zh ? `<div style="font-size:12.5px;opacity:0.75;margin-top:4px;">${escapeHtml(msg.zh)}</div>` : '');
      wrap.appendChild(bubble);

      if (msg.audioReport) {
        const rep = document.createElement('div');
        rep.className = 'ai-audio-report';
        rep.style.width = '100%';
        rep.style.margin = '6px 0 0';
        renderAiAudioReport(rep, msg.audioReport, msg.audioUrl || '', '四级考官听音评分');
        wrap.appendChild(rep);
      }

      if (msg.role === 'assistant') {
        const actions = document.createElement('div');
        actions.className = 'chip-actions';
        const playBtn = document.createElement('button');
        playBtn.type = 'button';
        playBtn.className = 'action-chip';
        playBtn.textContent = '🔊 听这句';
        playBtn.addEventListener('click', () => speakText(msg.text));
        actions.appendChild(playBtn);
        wrap.appendChild(actions);
      }

      if (msg.coach) {
        const note = document.createElement('div');
        note.className = 'chat-coach-note';
        note.textContent = `✨ 润色与点评：${msg.coach}`;
        wrap.appendChild(note);
      }
      box.appendChild(wrap);
    });
    box.scrollTop = box.scrollHeight;
  }

  function toggleChatAudioGrading() {
    const btn = $('btnChatAudioGrade');
    const sc = CHAT_SCENARIOS[state.chatScenario] || CHAT_SCENARIOS.cet4;
    toggleQuickAiRecording(btn, {
      idleText: '🎙️ 录音交考官评',
      keepUrl: true,
      onRecorded: async (blob, audioUrl) => {
        const historyText = state.chatHistory
          .slice(-6)
          .map(m => `${m.role === 'user' ? 'Student' : 'Examiner'}: ${m.text}`)
          .join('\n');

        const pendingUserMsg = { role: 'user', text: '🎙️ [已发送语音回答，Gemini 考官正在听录音并评分...]' };
        state.chatHistory.push(pendingUserMsg);
        renderChatMessages();

        try {
          const res = await callGeminiAudioEval({
            audioBlob: blob,
            scenarioName: sc.name,
            freeTalk: true,
            conversationContext: historyText
          });
          pendingUserMsg.text = res.transcript ? `🎙️ "${res.transcript}"` : '🎙️ [语音回答]';
          pendingUserMsg.audioReport = res;
          pendingUserMsg.audioUrl = audioUrl;

          if (res.examinerReply) {
            state.chatHistory.push({
              role: 'assistant',
              text: res.examinerReply,
              zh: res.examinerZh || '',
              coach: res.nativeTip || ''
            });
            if (Array.isArray(res.suggestions) && res.suggestions.length) {
              renderChatSuggestions(res.suggestions);
            }
            if ($('chkChatAutoSpeak').checked) speakText(res.examinerReply);
          }
          renderChatMessages();
          showToast(`考官评分完成：总分 ${res.overall} 分！`, 2600);
        } catch (err) {
          pendingUserMsg.text = `录音评分未完成：${err.message}`;
          renderChatMessages();
        }
      }
    });
  }

  async function sendChatMessage() {
    const input = $('chatInput');
    const text = input.value.trim();
    if (!text) return;
    input.value = '';

    state.chatHistory.push({ role: 'user', text });
    renderChatMessages();

    const aiCfg = getAiConfig();
    const sc = CHAT_SCENARIOS[state.chatScenario] || CHAT_SCENARIOS.cet4;

    if (!aiCfg.apiKey) {
      // 离线引导模式（无需 API Key 也能完整体验多轮互动）
      const replies = sc.offlineReplies || [];
      const item = replies[Math.min(state.offlineChatStep, replies.length - 1)] || {
        reply: 'That sounds great! Tell me a little more about that.',
        zh: '听起来真棒！多跟我聊聊细节吧。',
        tip: '在「同步与设置」填入免费 Gemini Key 可解锁 AI 逐句润色与无限情景陪练。'
      };
      state.offlineChatStep += 1;
      setTimeout(() => {
        state.chatHistory.push({
          role: 'assistant',
          text: item.reply,
          zh: item.zh,
          coach: item.tip
        });
        renderChatMessages();
        if ($('chkChatAutoSpeak').checked) speakText(item.reply);
      }, 380);
      return;
    }

    $('btnChatSend').disabled = true;
    state.chatHistory.push({ role: 'assistant', text: '正在思考自然回复并润色你的表达...', zh: '' });
    renderChatMessages();

    try {
      const historyText = state.chatHistory
        .slice(0, -1)
        .slice(-8)
        .map(m => `${m.role === 'user' ? 'Student' : 'Partner'}: ${m.text}`)
        .join('\n');

      const raw = await callAI([
        {
          role: 'system',
          content: `你是一位亲切地道的英语母语口语陪练老师（场景：${sc.name}，学生是大一新生正在备考四级并练口语）。
请严格只输出合法 JSON（不要 Markdown 代码块）：
{"reply":"用自然地道、长度适中(1-3句)的英文接话并顺势追问","zh":"reply的中文翻译","coach":"用简短中文指出学生刚说那句的语法小瑕疵或给出1句更像母语者的地道润色表达","suggestions":["给学生下一轮可参考的简短英文回复1","回复2"]}`
        },
        {
          role: 'user',
          content: `对话记录：\n${historyText}\n\n请回应学生最后一句。`
        }
      ]);
      const match = raw.match(/\{[\s\S]*\}/);
      state.chatHistory.pop();
      if (match) {
        const parsed = JSON.parse(match[0]);
        state.chatHistory.push({
          role: 'assistant',
          text: parsed.reply || raw,
          zh: parsed.zh || '',
          coach: parsed.coach || ''
        });
        if (Array.isArray(parsed.suggestions) && parsed.suggestions.length) {
          renderChatSuggestions(parsed.suggestions);
        }
        if ($('chkChatAutoSpeak').checked && parsed.reply) speakText(parsed.reply);
      } else {
        state.chatHistory.push({ role: 'assistant', text: raw, zh: '', coach: '' });
      }
      renderChatMessages();
    } catch (err) {
      state.chatHistory.pop();
      state.chatHistory.push({ role: 'assistant', text: 'AI 连接失败：' + err.message, zh: '' });
      renderChatMessages();
    } finally {
      $('btnChatSend').disabled = false;
    }
  }

  // ==================== 视图 3：综合限时测验 ====================
  function buildQuizQuestions(scope, count) {
    const words = getAllWords();
    const spoken = getAllSpoken();
    const qs = [];

    const makeVocabQ = (w, isListen = false) => {
      const others = sampleRandom(words, 3, w.id);
      const opts = [w, ...others].sort(() => Math.random() - 0.5);
      return {
        kind: isListen ? 'listen' : 'vocab',
        badge: isListen ? '听音辨义' : (window.EnglishBank.VOCAB_CATEGORIES[w.category]?.short || '核心词汇'),
        wordId: w.id,
        audioText: w.word,
        prompt: isListen ? '点击下方播放按钮听读音，选出对应的中文释义：' : `${w.word}  ${w.phoneticUS || ''}`,
        options: opts.map(o => formatPosMeaning(o)),
        correctIndex: opts.findIndex(o => o.id === w.id),
        explain: `${w.word} (${formatPosMeaning(w)}) — ${w.mnemonic || w.etymology?.explain || ''}`
      };
    };

    const makeSpokenQ = sp => {
      const others = sampleRandom(spoken, 3, sp.id);
      const opts = [sp, ...others].sort(() => Math.random() - 0.5);
      return {
        kind: 'spoken',
        badge: `地道口语 · ${sp.scene}`,
        audioText: sp.native,
        prompt: `场景【${sp.scene}】：告别中式直译 “${sp.chinglish}”，母语者最地道会怎么说？`,
        options: opts.map(o => o.native),
        correctIndex: opts.findIndex(o => o.id === sp.id),
        explain: `地道表达：${sp.native}（${sp.note}）`
      };
    };

    let vocabPool = words;
    if (scope === 'cet4') vocabPool = words.filter(w => w.category === 'cet4');
    else if (scope === 'cet6') vocabPool = words.filter(w => w.category === 'cet6');
    else if (scope === 'hard') {
      const hardPool = words.filter(w => state.hardIds.includes(w.id));
      vocabPool = hardPool.length >= 3 ? hardPool : words;
    }

    const pickedVocab = sampleRandom(vocabPool, Math.min(count, vocabPool.length));
    const pickedSpoken = sampleRandom(spoken, Math.min(count, spoken.length));

    for (let i = 0; i < count; i++) {
      if (scope === 'spoken') {
        qs.push(makeSpokenQ(pickedSpoken[i % pickedSpoken.length]));
      } else if (scope === 'listen') {
        qs.push(makeVocabQ(pickedVocab[i % pickedVocab.length], true));
      } else if (scope === 'mixed') {
        if (i % 3 === 2) qs.push(makeSpokenQ(pickedSpoken[Math.floor(i / 3) % pickedSpoken.length]));
        else if (i % 3 === 1) qs.push(makeVocabQ(pickedVocab[i % pickedVocab.length], true));
        else qs.push(makeVocabQ(pickedVocab[i % pickedVocab.length], false));
      } else {
        qs.push(makeVocabQ(pickedVocab[i % pickedVocab.length], false));
      }
    }
    return qs;
  }

  function startQuiz() {
    const scope = $('quizScope').value;
    const count = Number($('quizCount').value || 10);
    if (scope === 'hard' && state.hardIds.length < 3) {
      showToast('难词本不足 3 词，已自动混合核心词库组卷');
    }
    state.quiz.questions = buildQuizQuestions(scope, count);
    state.quiz.answers = new Array(count).fill(-1);
    state.quiz.index = 0;
    state.quiz.secondsLeft = count * 60;

    $('quizSetupCard').classList.add('hidden');
    $('quizResultCard').classList.add('hidden');
    $('quizRunningCard').classList.remove('hidden');

    if (state.quiz.timerId) clearInterval(state.quiz.timerId);
    updateQuizTimerDisplay();
    state.quiz.timerId = setInterval(() => {
      state.quiz.secondsLeft--;
      updateQuizTimerDisplay();
      if (state.quiz.secondsLeft <= 0) finishQuiz();
    }, 1000);

    renderQuizQuestion();
  }

  function updateQuizTimerDisplay() {
    const m = String(Math.floor(Math.max(0, state.quiz.secondsLeft) / 60)).padStart(2, '0');
    const s = String(Math.max(0, state.quiz.secondsLeft) % 60).padStart(2, '0');
    $('quizTimer').textContent = `${m}:${s}`;
  }

  function renderQuizQuestion() {
    const qz = state.quiz;
    const item = qz.questions[qz.index];
    $('quizProgressText').textContent = `第 ${qz.index + 1} / ${qz.questions.length} 题`;
    $('quizTypeBadge').textContent = item.badge;
    $('quizPromptText').textContent = item.prompt;

    const audioBtn = $('btnQuizAudio');
    audioBtn.classList.toggle('hidden', item.kind !== 'listen');
    if (item.kind === 'listen') {
      setTimeout(() => speakText(item.audioText), 150);
    }

    const optsBox = $('quizOptions');
    optsBox.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];
    item.options.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'option-btn' + (qz.answers[qz.index] === i ? ' selected' : '');
      btn.innerHTML = `<span class="option-key">${letters[i]}</span><span>${escapeHtml(opt)}</span>`;
      btn.addEventListener('click', () => {
        qz.answers[qz.index] = i;
        renderQuizQuestion();
      });
      optsBox.appendChild(btn);
    });

    const dots = $('quizDots');
    dots.innerHTML = '';
    qz.questions.forEach((_, i) => {
      const d = document.createElement('button');
      d.type = 'button';
      d.className = 'quiz-dot' + (qz.answers[i] !== -1 ? ' done' : '') + (i === qz.index ? ' current' : '');
      d.textContent = i + 1;
      d.addEventListener('click', () => {
        qz.index = i;
        renderQuizQuestion();
      });
      dots.appendChild(d);
    });

    $('btnQuizNext').textContent = qz.index === qz.questions.length - 1 ? '提交交卷' : '下一题';
  }

  function finishQuiz() {
    if (state.quiz.timerId) {
      clearInterval(state.quiz.timerId);
      state.quiz.timerId = null;
    }
    const qz = state.quiz;
    let right = 0;
    const breakdown = $('quizBreakdown');
    breakdown.innerHTML = '';

    qz.questions.forEach((item, idx) => {
      const picked = qz.answers[idx];
      const ok = picked === item.correctIndex;
      if (ok) {
        right++;
        if (item.wordId) applySrsGrade(item.wordId, 3, false);
      } else if (item.wordId) {
        addHardWord(item.wordId);
        applySrsGrade(item.wordId, 1, false);
      }

      const row = document.createElement('div');
      row.className = 'breakdown-item';
      row.innerHTML = `
        <div style="display:flex;justify-content:space-between;gap:8px;margin-bottom:4px;">
          <strong>第 ${idx + 1} 题 · ${escapeHtml(item.badge)}</strong>
          <span class="badge ${ok ? 'badge-online' : 'badge-stage'}">${ok ? '✓ 正确' : '✗ 错题已收录'}</span>
        </div>
        <div style="margin-bottom:4px;">${escapeHtml(item.prompt)}</div>
        <div style="font-size:13px;color:var(--muted);">你的选择：${picked >= 0 ? escapeHtml(item.options[picked]) : '未作答'} ｜ 正确答案：<strong>${escapeHtml(item.options[item.correctIndex])}</strong></div>
        <div style="font-size:13px;color:var(--primary);margin-top:4px;">${escapeHtml(item.explain)}</div>
      `;
      breakdown.appendChild(row);
    });

    saveState();
    const score = Math.round((right / Math.max(1, qz.questions.length)) * 100);
    $('quizScoreNum').textContent = score;
    $('quizScoreTitle').textContent = score >= 90 ? '表现惊艳！四级势在必得' : score >= 70 ? '基础扎实，把错词巩固一下就稳了' : '查漏补缺很及时！错词已全部收进难词本';
    $('quizScoreSub').textContent = `共 ${qz.questions.length} 题，答对 ${right} 题，正确率 ${score}%`;

    $('quizRunningCard').classList.add('hidden');
    $('quizResultCard').classList.remove('hidden');
  }

  // ==================== 视图 3 扩展：四级选词填空 & 四级段落翻译 ====================
  function ensureCet4DrillLists() {
    if (!state.clozeList.length && Array.isArray(window.EnglishBank?.CET4_CLOZE)) {
      state.clozeList = window.EnglishBank.CET4_CLOZE.map(x => ({ ...x }));
    }
    if (!state.transList.length && Array.isArray(window.EnglishBank?.CET4_TRANSLATIONS)) {
      state.transList = window.EnglishBank.CET4_TRANSLATIONS.map(x => ({ ...x }));
    }
  }

  function updateClozeBankUsedState() {
    const usedKeys = new Set();
    document.querySelectorAll('#clozePassageBox .cloze-select').forEach(sel => {
      if (sel.value) usedKeys.add(sel.value);
    });
    document.querySelectorAll('#clozeBankGrid .cloze-bank-item').forEach(el => {
      el.classList.toggle('used', usedKeys.has(el.dataset.key));
    });
  }

  function renderClozeView() {
    ensureCet4DrillLists();
    const list = state.clozeList;
    if (!list.length || !$('clozePassageBox')) return;
    if (state.clozeIndex >= list.length) state.clozeIndex = 0;
    const item = list[state.clozeIndex];

    const pills = $('clozeTopicPills');
    pills.innerHTML = '';
    list.forEach((c, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'unit-pill' + (idx === state.clozeIndex ? ' active' : '');
      btn.textContent = `${idx + 1}. ${c.title.replace(/^真题风\s*·\s*/, '')}`;
      btn.addEventListener('click', () => {
        state.clozeIndex = idx;
        renderClozeView();
      });
      pills.appendChild(btn);
    });

    $('clozeTitle').textContent = item.title;
    $('clozeTag').textContent = item.tag || '四级高频';
    $('clozeScoreSummary').textContent = '';
    $('clozeExplainBox').classList.add('hidden');
    $('clozeExplainBox').innerHTML = '';

    const bankGrid = $('clozeBankGrid');
    bankGrid.innerHTML = '';
    (item.wordBank || []).forEach(b => {
      const div = document.createElement('div');
      div.className = 'cloze-bank-item';
      div.dataset.key = b.key;
      div.innerHTML = `<span class="cb-key">${escapeHtml(b.key)}.</span><span class="cb-word">${escapeHtml(b.word)}</span><span class="cb-pos">${escapeHtml(b.pos || '')}</span>`;
      bankGrid.appendChild(div);
    });

    const passageBox = $('clozePassageBox');
    passageBox.innerHTML = '';
    const segs = item.segments || [];
    const ansCount = (item.answers || []).length;
    segs.forEach((seg, i) => {
      passageBox.appendChild(document.createTextNode(seg));
      if (i < ansCount) {
        const sel = document.createElement('select');
        sel.className = 'cloze-select';
        sel.dataset.blankIdx = String(i);
        sel.setAttribute('aria-label', `第 ${i + 1} 空`);
        const defOpt = document.createElement('option');
        defOpt.value = '';
        defOpt.textContent = `(${i + 1}) 选词`;
        sel.appendChild(defOpt);
        (item.wordBank || []).forEach(b => {
          const opt = document.createElement('option');
          opt.value = b.key;
          opt.textContent = `${b.key}. ${b.word}`;
          sel.appendChild(opt);
        });
        sel.addEventListener('change', () => {
          sel.classList.remove('ok', 'err');
          updateClozeBankUsedState();
        });
        passageBox.appendChild(sel);
      }
    });
  }

  function gradeCloze() {
    ensureCet4DrillLists();
    const item = state.clozeList[state.clozeIndex];
    if (!item) return;
    const selects = Array.from(document.querySelectorAll('#clozePassageBox .cloze-select'));
    const bankMap = new Map((item.wordBank || []).map(b => [b.key, b]));
    let right = 0;
    const expHtml = [];

    selects.forEach((sel, idx) => {
      const userKey = sel.value;
      const ansKey = item.answers[idx];
      const ok = userKey === ansKey;
      sel.classList.remove('ok', 'err');
      sel.classList.add(ok ? 'ok' : 'err');
      if (ok) right++;

      const ansObj = bankMap.get(ansKey);
      const userObj = bankMap.get(userKey);
      const expText = (item.explanations && item.explanations[idx]) || `正确答案：${ansKey}. ${ansObj?.word || ''}`;
      expHtml.push(`
        <div class="cloze-explain-item ${ok ? 'ok' : 'err'}">
          <strong>${ok ? '✓' : '✗'} 第 ${idx + 1} 空</strong>：
          你选 ${userObj ? `${escapeHtml(userObj.key)}. ${escapeHtml(userObj.word)}` : '（未作答）'} ｜
          正解 <strong>${escapeHtml(ansKey)}. ${escapeHtml(ansObj?.word || '')}</strong>（${escapeHtml(ansObj?.pos || '')} ${escapeHtml(ansObj?.zh || '')}）
          <div style="margin-top:3px;">${escapeHtml(expText)}</div>
        </div>
      `);
    });

    const total = Math.max(1, selects.length);
    const pct = Math.round((right / total) * 100);
    $('clozeScoreSummary').textContent = `本次得分：${right} / ${total} 空（正确率 ${pct}%）`;
    const expBox = $('clozeExplainBox');
    expBox.innerHTML = `<div class="sec-label" style="margin-bottom:6px;">逐空词性与语境精讲</div>${expHtml.join('')}`;
    expBox.classList.remove('hidden');

    recordDailyStudy(Math.max(1, right));
    saveState();
    showToast(right === total ? '全对！四级选词填空稳稳拿捏！' : `批改完成：答对 ${right} / ${total} 空，看看下方词性解析！`);
  }

  async function aiGenerateCloze() {
    const btn = $('btnAiGenCloze');
    btn.disabled = true;
    btn.textContent = '✨ 正在命题中...';
    try {
      const raw = await callAI([
        {
          role: 'system',
          content: `你是大学英语四级 (CET-4) 选词填空命题专家。请出一道适合中国大一新生的全新 6 空选词填空题（8 选 6，含 2 个干扰项），严格只输出合法 JSON（不要 Markdown 代码块）：
{
  "title": "真题风 · 简短中文主题(8-14字)",
  "tag": "AI 命题 · 四级仿真",
  "wordBank": [
    {"key":"A","word":"单词","pos":"v./n./adj.","zh":"中文释义"}
  ],
  "segments": ["第1段文字", "第2段文字", "...共7段文字对应6个空"],
  "answers": ["A","C","...共6个大写字母"],
  "explanations": ["第1空词性与语境解析", "...共6条中文解析"]
}
要求：wordBank 必须是 A-H 共 8 个四级高频词，segments 数组长度必须严格等于 answers.length + 1（即 7 段对应 6 空）。`
        },
        {
          role: 'user',
          content: '请围绕当代大学校园生活、数字阅读、心理健康、文化传承或人工智能主题，生成一套全新的四级选词填空题。'
        }
      ]);
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error('AI 返回格式不是合法 JSON');
      const parsed = JSON.parse(match[0]);
      if (!Array.isArray(parsed.wordBank) || !Array.isArray(parsed.segments) || !Array.isArray(parsed.answers) || parsed.segments.length !== parsed.answers.length + 1) {
        throw new Error('题目空格数量校验未通过，请重试一次');
      }
      parsed.id = `cloze-ai-${Date.now()}`;
      ensureCet4DrillLists();
      state.clozeList.unshift(parsed);
      state.clozeIndex = 0;
      renderClozeView();
      showToast('已生成全新四级选词填空题，快来挑战！');
    } catch (err) {
      showToast(`生成失败：${err.message}`, 3200);
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ AI 生成全新选词填空';
    }
  }

  function updateTransWordCount() {
    const val = ($('transInput')?.value || '').trim();
    const count = val ? val.split(/\s+/).filter(Boolean).length : 0;
    const el = $('transWordCount');
    if (el) el.textContent = `已写 ${count} 词 · 四级建议 60–95 词`;
  }

  function renderTransView() {
    ensureCet4DrillLists();
    const list = state.transList;
    if (!list.length || !$('transZhText')) return;
    if (state.transIndex >= list.length) state.transIndex = 0;
    const item = list[state.transIndex];

    const pills = $('transTopicPills');
    pills.innerHTML = '';
    list.forEach((t, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'unit-pill' + (idx === state.transIndex ? ' active' : '');
      btn.textContent = `${idx + 1}. ${t.title.replace(/（.*?）$/, '')}`;
      btn.addEventListener('click', () => {
        state.transIndex = idx;
        renderTransView();
      });
      pills.appendChild(btn);
    });

    $('transTitle').textContent = item.title;
    $('transTag').textContent = item.tag || '四级真题风';
    $('transZhText').textContent = item.zh;

    const hintsBox = $('transHintsBox');
    hintsBox.classList.add('hidden');
    hintsBox.innerHTML = `<strong>高频采分词组提示：</strong><ul>${(item.hints || []).map(h => `<li>${escapeHtml(h)}</li>`).join('')}</ul>`;
    $('btnToggleTransHints').textContent = '💡 显示高频词组提示';

    $('transInput').value = '';
    updateTransWordCount();
    $('transRefBox').classList.add('hidden');
    $('transRefBox').innerHTML = '';
    $('transAiBox').classList.add('hidden');
    $('transAiBox').textContent = '';
  }

  function revealTransRef() {
    ensureCet4DrillLists();
    const item = state.transList[state.transIndex];
    if (!item) return;
    const box = $('transRefBox');
    box.classList.remove('hidden');
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
        <strong style="color:var(--primary);">四级高分参考译文</strong>
        <button class="audio-btn audio-btn-soft" type="button" id="btnSpeakTransRef">🔊 朗读范文</button>
      </div>
      <div class="trans-ref-en">${escapeHtml(item.reference || '')}</div>
      <div class="sec-label">核心采分点与避坑拆解</div>
      <ul class="trans-points-list">${(item.scoringPoints || []).map(p => `<li>${escapeHtml(p)}</li>`).join('')}</ul>
    `;
    $('btnSpeakTransRef')?.addEventListener('click', () => speakText(item.reference));
  }

  async function aiGradeTranslation() {
    ensureCet4DrillLists();
    const item = state.transList[state.transIndex];
    const userEn = ($('transInput')?.value || '').trim();
    if (!item) return;
    if (userEn.length < 12) {
      showToast('请先写完你的英文译文再交给 AI 批改！');
      return;
    }
    const btn = $('btnAiGradeTrans');
    const aiBox = $('transAiBox');
    btn.disabled = true;
    aiBox.classList.remove('hidden');
    aiBox.textContent = '✨ AI 正在按大学英语四级 15 分制评分标准逐句精批，请稍候...';

    try {
      const reply = await callAI([
        {
          role: 'system',
          content: '你是大学英语四级 (CET-4) 阅卷组翻译批改专家。请严格按照官方四级 15 分制评分档次（14分档/11分档/8分档/5分档/2分档）批改大一新生的英文译文。输出清晰分点，不要使用 Markdown 标题符号：1. 预计得分（X / 15 分）与档次评定；2. 逐句语法/时态/中式表达纠错（指出原句问题并给改法）；3. 用词亮点肯定；4. 基于学生思路润色后的 14 分冲刺升级版译文。'
        },
        {
          role: 'user',
          content: `【中文原题】\n${item.zh}\n\n【学生英文译文】\n${userEn}`
        }
      ]);
      aiBox.textContent = reply;
      recordDailyStudy(2);
      saveState();
      showToast('四级翻译 AI 15 分制精批完成！');
    } catch (err) {
      aiBox.textContent = `批改失败：${err.message}`;
    } finally {
      btn.disabled = false;
    }
  }

  async function aiGenerateTranslation() {
    const btn = $('btnAiGenTrans');
    btn.disabled = true;
    btn.textContent = '✨ 正在出题...';
    try {
      const raw = await callAI([
        {
          role: 'system',
          content: `你是大学英语四级 (CET-4) 段落翻译命题专家。请出一道全新的四级仿真汉译英段落题（中文 90-120 字），严格只输出合法 JSON（不要 Markdown 代码块）：
{
  "title": "主题名称（如：中国茶文化与青年社交）",
  "tag": "AI 命题 · 四级翻译",
  "zh": "一段 90-120 字的四级真题风格中文段落",
  "hints": ["中文词组：地道英文1 / 英文2", "中文词组2：英文", "中文词组3：英文", "中文词组4：英文"],
  "reference": "地道流畅的四级 14 分档英文参考译文",
  "scoringPoints": ["采分点1（时态/句型/词汇）", "采分点2", "采分点3"]
}`
        },
        {
          role: 'user',
          content: '请围绕中国传统文化、数字科技、大学生活、生态环保或城市发展，生成一道全新的四级汉译英真题。'
        }
      ]);
      const match = raw.match(/\{[\s\S]*\}/);
      if (!match) throw new Error('AI 返回格式不是合法 JSON');
      const parsed = JSON.parse(match[0]);
      if (!parsed.zh || !parsed.reference) throw new Error('题目字段不完整，请重试');
      parsed.id = `trans-ai-${Date.now()}`;
      ensureCet4DrillLists();
      state.transList.unshift(parsed);
      state.transIndex = 0;
      renderTransView();
      showToast('已生成全新四级段落翻译题！');
    } catch (err) {
      showToast(`出题失败：${err.message}`, 3200);
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ AI 出新翻译真题';
    }
  }

  // ==================== 视图 4：词本、记忆曲线与方法宝典 ====================
  function renderNotebookView() {
    const tab = state.notebookTab;
    $('notebookListPanel').classList.toggle('hidden', !(tab === 'hard' || tab === 'fav'));
    $('notebookListActions').classList.toggle('hidden', !(tab === 'hard' || tab === 'fav'));
    $('notebookStatsPanel').classList.toggle('hidden', tab !== 'stats');
    $('notebookGuidesPanel').classList.toggle('hidden', tab !== 'guides');

    if (tab === 'hard' || tab === 'fav') renderNotebookList();
    if (tab === 'stats') renderAnalytics();
    if (tab === 'guides') renderGuides();
  }

  function renderNotebookList() {
    const box = $('notebookList');
    box.innerHTML = '';
    const allWords = getAllWords();
    const allSpoken = getAllSpoken();

    if (state.notebookTab === 'hard') {
      const list = state.hardIds.map(id => allWords.find(w => w.id === id)).filter(Boolean);
      if (list.length === 0) {
        box.innerHTML = '<div class="card empty-state">目前难词本空空如也！背词或测验时遇到拿不准的词会自动收录到这里。</div>';
        return;
      }
      list.forEach(w => {
        const card = document.createElement('div');
        card.className = 'card review-item';
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;">
            <span class="review-item-word">${escapeHtml(w.word)}</span>
            <span class="badge badge-soft">${escapeHtml(getStageLabel(getWordSrs(w.id)))}</span>
          </div>
          <div style="font-size:13px;color:var(--muted);">${escapeHtml(w.phoneticUS || '')} · ${escapeHtml(w.pos || '')} <strong>${escapeHtml(w.meaning)}</strong></div>
          <div style="font-size:13px;color:var(--text-secondary);">💡 ${escapeHtml(w.mnemonic || w.etymology?.explain || '')}</div>
          ${state.notes[w.id] ? `<div style="font-size:12.5px;color:var(--primary);">笔记：${escapeHtml(state.notes[w.id])}</div>` : ''}
          <div class="btn-row" style="margin-top:6px;">
            <button class="audio-btn audio-btn-soft" type="button" data-act="speak">🔊 朗读</button>
            <button class="action-chip" type="button" data-act="study">去闪卡精学</button>
            <button class="action-chip" type="button" data-act="remove">已掌握移除</button>
          </div>
        `;
        card.querySelector('[data-act="speak"]').addEventListener('click', () => speakText(w.word));
        card.querySelector('[data-act="study"]').addEventListener('click', () => {
          switchView('vocab');
          loadWord(w);
        });
        card.querySelector('[data-act="remove"]').addEventListener('click', () => {
          state.hardIds = state.hardIds.filter(id => id !== w.id);
          saveState();
          renderNotebookList();
        });
        box.appendChild(card);
      });
    } else {
      const favWords = state.favWordIds.map(id => allWords.find(w => w.id === id)).filter(Boolean);
      const favSpoken = state.favSpokenIds.map(id => allSpoken.find(s => s.id === id)).filter(Boolean);
      if (favWords.length === 0 && favSpoken.length === 0) {
        box.innerHTML = '<div class="card empty-state">收藏夹还是空的，遇到喜欢的词汇或地道口语点右上角「☆ 收藏」即可随时复习！</div>';
        return;
      }
      favWords.forEach(w => {
        const card = document.createElement('div');
        card.className = 'card review-item';
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <span class="review-item-word">${escapeHtml(w.word)}</span>
            <span class="badge badge-primary">收藏词汇</span>
          </div>
          <div style="font-size:13.5px;">${escapeHtml(w.pos || '')} ${escapeHtml(w.meaning)}</div>
          <div style="font-size:13px;color:var(--muted);">${escapeHtml(w.mnemonic || '')}</div>
          <div class="btn-row">
            <button class="audio-btn audio-btn-soft" type="button" data-act="speak">🔊 朗读</button>
            <button class="action-chip" type="button" data-act="study">去复习</button>
            <button class="action-chip" type="button" data-act="unfav">取消收藏</button>
          </div>
        `;
        card.querySelector('[data-act="speak"]').addEventListener('click', () => speakText(w.word));
        card.querySelector('[data-act="study"]').addEventListener('click', () => { switchView('vocab'); loadWord(w); });
        card.querySelector('[data-act="unfav"]').addEventListener('click', () => {
          state.favWordIds = state.favWordIds.filter(id => id !== w.id);
          saveState();
          renderNotebookList();
        });
        box.appendChild(card);
      });
      favSpoken.forEach(s => {
        const card = document.createElement('div');
        card.className = 'card review-item';
        card.innerHTML = `
          <div style="display:flex;justify-content:space-between;align-items:center;">
            <strong>${escapeHtml(s.scene)}</strong>
            <span class="badge badge-stage">地道口语</span>
          </div>
          <div style="font-size:15.5px;font-weight:700;color:var(--primary);">${escapeHtml(s.native)}</div>
          <div style="font-size:13px;color:var(--muted);">替代中式：${escapeHtml(s.chinglish)}</div>
          <div class="btn-row">
            <button class="audio-btn audio-btn-soft" type="button" data-act="speak">🔊 朗读</button>
            <button class="action-chip" type="button" data-act="unfav">取消收藏</button>
          </div>
        `;
        card.querySelector('[data-act="speak"]').addEventListener('click', () => speakText(s.native));
        card.querySelector('[data-act="unfav"]').addEventListener('click', () => {
          state.favSpokenIds = state.favSpokenIds.filter(id => id !== s.id);
          saveState();
          renderNotebookList();
        });
        box.appendChild(card);
      });
    }
  }

  function exportNotebookMarkdown() {
    const allWords = getAllWords();
    const allSpoken = getAllSpoken();
    const lines = ['# 语境英语 · 个人复习讲义', `> 导出时间：${new Date().toLocaleString('zh-CN')}`, ''];
    lines.push('## 一、难词与错词强化清单', '');
    const hards = state.hardIds.map(id => allWords.find(w => w.id === id)).filter(Boolean);
    if (hards.length === 0) lines.push('（暂无难词，继续保持！）', '');
    hards.forEach((w, i) => {
      lines.push(`### ${i + 1}. ${w.word} ${w.phoneticUS || ''} (${w.pos} ${w.meaning})`);
      if (w.etymology?.parts) lines.push(`- **词根拆解**：${w.etymology.parts} — ${w.etymology.explain}`);
      if (w.mnemonic) lines.push(`- **记忆钩子**：${w.mnemonic}`);
      if (w.examples?.[0]) lines.push(`- **例句**：${w.examples[0].en}（${w.examples[0].zh}）`);
      if (state.notes[w.id]) lines.push(`- **个人笔记**：${state.notes[w.id]}`);
      lines.push('');
    });

    const favSp = state.favSpokenIds.map(id => allSpoken.find(s => s.id === id)).filter(Boolean);
    if (favSp.length > 0) {
      lines.push('## 二、收藏的地道口语表达', '');
      favSp.forEach((s, i) => {
        lines.push(`${i + 1}. **${s.scene}**：${s.native}（替代：${s.chinglish}）`);
      });
    }
    downloadFile(`语境英语复习讲义_${todayKey(0)}.md`, lines.join('\n'), 'text/markdown;charset=utf-8');
    showToast('已导出 Markdown 复习讲义！');
  }

  function renderAnalytics() {
    const words = getAllWords();
    const total = Math.max(1, words.length);
    let mastered = 0, reviewing = 0, learning = 0, fresh = 0;

    // 近 30 天学习打卡热力图
    const hmGrid = $('heatmapGrid');
    if (hmGrid) {
      const goal = Number(state.settings.dailyGoal || 20);
      let sum30 = 0;
      let activeDays = 0;
      hmGrid.innerHTML = '';
      for (let i = -29; i <= 0; i++) {
        const k = todayKey(i);
        const count = state.dailyHistory[k] || 0;
        sum30 += count;
        if (count > 0) activeDays++;
        let lv = 'lv0';
        if (count >= goal) lv = 'lv4';
        else if (count >= Math.max(10, Math.round(goal * 0.65))) lv = 'lv3';
        else if (count >= Math.max(5, Math.round(goal * 0.3))) lv = 'lv2';
        else if (count > 0) lv = 'lv1';

        const cell = document.createElement('button');
        cell.type = 'button';
        cell.className = `hm-cell ${lv}${i === 0 ? ' is-today' : ''}`;
        cell.textContent = k.slice(8);
        cell.title = `${k}：学习 ${count} 词`;
        cell.setAttribute('aria-label', `${k} 学习 ${count} 词`);
        cell.addEventListener('click', () => {
          const tip = $('heatmapActiveTip');
          if (tip) {
            tip.textContent = `${k}${i === 0 ? '（今天）' : ''}：完成 ${count} 词学习${count >= goal ? ' · 已达标 ✓' : ''}`;
          }
        });
        hmGrid.appendChild(cell);
      }
      const sumEl = $('heatmapSummary');
      if (sumEl) {
        sumEl.textContent = `近 30 天共学习 ${sum30} 词 · 累计打卡 ${activeDays} 天`;
      }
      const todayC = state.dailyHistory[todayKey(0)] || 0;
      const tipEl = $('heatmapActiveTip');
      if (tipEl) {
        tipEl.textContent = `今日（${todayKey(0)}）：已学习 ${todayC} 词 · 点击任意格子可查看当日明细`;
      }
    }

    words.forEach(w => {
      const s = state.srs[w.id];
      if (!s || !s.lastReviewed) fresh++;
      else if (s.reps >= 2 && s.interval >= 7) mastered++;
      else if (s.reps >= 1) reviewing++;
      else learning++;
    });

    const stageCopy = {
      'freshman-cet4': '当前阶段：大一打基础 · 首战稳过四级 (CET-4)。建议每天先清「智能复习」到期词，再推进「四级核心」+ 1 段口语跟读。',
      'cet4-sprint': '当前阶段：四级考前冲刺。建议高频刷「易混辨析」与「听音辨义」，每周做 2 次综合限时测验。',
      'cet6-advance': '当前阶段：六级进阶 + 实用口语。重点突破「六级进阶」词库，并用「AI 口语陪练」高频输出。'
    };
    $('stageAdviceText').textContent = stageCopy[state.settings.stage] || stageCopy['freshman-cet4'];

    $('masteryStackBar').innerHTML = `
      <div class="m-seg m-seg-mastered" style="width:${(mastered / total) * 100}%"></div>
      <div class="m-seg m-seg-reviewing" style="width:${(reviewing / total) * 100}%"></div>
      <div class="m-seg m-seg-learning" style="width:${(learning / total) * 100}%"></div>
      <div class="m-seg m-seg-new" style="width:${(fresh / total) * 100}%"></div>
    `;
    $('masteryLegend').innerHTML = `
      <span><i class="legend-dot" style="background:var(--success)"></i>已掌握 ${mastered}</span>
      <span><i class="legend-dot" style="background:var(--primary)"></i>巩固中 ${reviewing}</span>
      <span><i class="legend-dot" style="background:var(--accent)"></i>初学/强化 ${learning}</span>
      <span><i class="legend-dot" style="background:var(--border-strong)"></i>未学新词 ${fresh}</span>
    `;

    // 未来 7 天到期复习预测
    const now = Date.now();
    const forecastCounts = [0, 0, 0, 0, 0, 0, 0];
    words.forEach(w => {
      const s = state.srs[w.id];
      if (!s || !s.lastReviewed) return;
      const diffDays = Math.floor((s.dueAt - now) / DAY_MS);
      if (diffDays <= 0) forecastCounts[0]++;
      else if (diffDays < 7) forecastCounts[diffDays]++;
    });
    const maxF = Math.max(1, ...forecastCounts);
    const dayLabels = ['今天', '明天', '+2天', '+3天', '+4天', '+5天', '+6天'];
    $('forecastChart').innerHTML = forecastCounts.map((c, idx) => `
      <div class="bar-col">
        <span class="bar-num">${c}</span>
        <div class="bar-fill ${idx === 0 ? 'warm' : ''}" style="height:${Math.max(6, Math.round((c / maxF) * 95))}px"></div>
        <span class="bar-lbl">${dayLabels[idx]}</span>
      </div>
    `).join('');

    // 近 7 天学习打卡
    const histItems = [];
    for (let i = -6; i <= 0; i++) {
      const k = todayKey(i);
      histItems.push({ label: i === 0 ? '今天' : k.slice(5), count: state.dailyHistory[k] || 0 });
    }
    const maxH = Math.max(1, ...histItems.map(x => x.count));
    $('historyChart').innerHTML = histItems.map(item => `
      <div class="bar-col">
        <span class="bar-num">${item.count}</span>
        <div class="bar-fill" style="height:${Math.max(6, Math.round((item.count / maxH) * 95))}px"></div>
        <span class="bar-lbl">${item.label}</span>
      </div>
    `).join('');

    // 各分类进度
    const cats = ['cet4', 'cet6', 'daily', 'media', 'confusable'];
    $('catProgressList').innerHTML = cats.map(c => {
      const group = words.filter(w => w.category === c);
      const learned = group.filter(w => state.srs[w.id]?.lastReviewed).length;
      const pct = group.length ? Math.round((learned / group.length) * 100) : 0;
      const label = window.EnglishBank.VOCAB_CATEGORIES[c]?.short || c;
      return `
        <div class="cat-prog-row">
          <div class="cat-prog-top">
            <strong>${label}</strong>
            <span style="color:var(--muted)">已学 ${learned} / ${group.length} (${pct}%)</span>
          </div>
          <div class="mini-progress-track"><div class="mini-progress-fill" style="width:${pct}%"></div></div>
        </div>
      `;
    }).join('');
  }

  function renderGuides() {
    const box = $('guideContent');
    const G = window.EnglishBank.GUIDES;
    const sub = state.guideTab;

    if (sub === 'methods') {
      box.innerHTML = `<div class="guide-cards-grid">${G.methods.map(m => `
        <div class="card guide-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:8px;">
            <h3 style="margin:0;">${escapeHtml(m.title)}</h3>
            <span class="badge badge-stage">${escapeHtml(m.tag)}</span>
          </div>
          <p>${escapeHtml(m.body)}</p>
          <div class="guide-tip">💡 ${escapeHtml(m.tip)}</div>
        </div>
      `).join('')}</div>`;
    } else if (sub === 'roots') {
      box.innerHTML = `
        <table class="roots-table">
          <thead><tr><th>词根 / 前缀</th><th>核心含义</th><th>高频连串词族</th></tr></thead>
          <tbody>${G.roots.map(r => `
            <tr>
              <td class="root-code">${escapeHtml(r.root)}</td>
              <td><strong>${escapeHtml(r.meaning)}</strong></td>
              <td>${escapeHtml(r.examples)}</td>
            </tr>
          `).join('')}</tbody>
        </table>`;
    } else if (sub === 'phonetics') {
      box.innerHTML = `<div class="guide-cards-grid">${G.phonetics.map(p => `
        <div class="card guide-card">
          <h3>${escapeHtml(p.rule)}</h3>
          <p>${escapeHtml(p.desc)}</p>
          <div class="guide-tip"><strong>示范：</strong>${escapeHtml(p.sample)}</div>
        </div>
      `).join('')}</div>`;
    } else {
      box.innerHTML = `<div class="guide-cards-grid">${G.tenses.map(t => `
        <div class="card guide-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <h3 style="margin:0;">${escapeHtml(t.name)}</h3>
            <span class="badge badge-primary" style="font-family:var(--font-mono)">${escapeHtml(t.formula)}</span>
          </div>
          <p>${escapeHtml(t.usage)}</p>
          <div class="guide-tip" style="display:flex;justify-content:space-between;align-items:center;gap:8px;">
            <span>${escapeHtml(t.example)}</span>
            <button class="action-chip" type="button" data-speak-tense="${escapeHtml(t.example)}">🔊</button>
          </div>
        </div>
      `).join('')}</div>`;
      box.querySelectorAll('[data-speak-tense]').forEach(btn => {
        btn.addEventListener('click', () => speakText(btn.dataset.speakTense));
      });
    }
  }

  // ==================== 本地 6,500+ 词库秒搜 & 联网查词入库 ====================
  function renderLiveDictMatches() {
    const q = $('dictSearchInput').value.trim().toLowerCase();
    const resBox = $('dictResult');
    if (!q) {
      resBox.innerHTML = '<p class="section-desc" style="margin: 12px 0 0;">打字即可秒搜内置 6,500+ 四六级与口语词库；若遇到更生僻的词，点「联网查词」自动抓取音标、音频、释义并一键加入离线艾宾浩斯词库。</p>';
      return;
    }
    const all = getAllWords();
    const exact = [];
    const prefix = [];
    const partial = [];
    for (let i = 0; i < all.length; i++) {
      const w = all[i];
      const lw = w.word.toLowerCase();
      if (lw === q) exact.push(w);
      else if (lw.startsWith(q)) prefix.push(w);
      else if (lw.includes(q) || (w.meaning && w.meaning.toLowerCase().includes(q))) partial.push(w);
      if (exact.length + prefix.length >= 12 && partial.length >= 8) break;
    }
    const hits = [...exact, ...prefix, ...partial].slice(0, 8);
    if (hits.length === 0) {
      resBox.innerHTML = `<div class="dict-card-inner">本地词库未匹配到 “<strong>${escapeHtml(q)}</strong>”，点击右侧「联网查词」可在线抓取并收入你的离线词库！</div>`;
      return;
    }
    const list = document.createElement('div');
    list.className = 'dict-live-list';
    hits.forEach(w => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dict-live-item';
      btn.innerHTML = `
        <span><span class="dict-live-word">${escapeHtml(w.word)}</span> <span style="font-size:12px;color:var(--muted);">${escapeHtml(w.phoneticUS || '')}</span></span>
        <span class="dict-live-meaning">${escapeHtml(formatPosMeaning(w))}</span>
      `;
      btn.addEventListener('click', () => {
        $('dictModal').classList.add('hidden');
        switchView('vocab');
        loadWord(w);
      });
      list.appendChild(btn);
    });
    resBox.innerHTML = '';
    resBox.appendChild(list);
  }

  async function lookupOnlineWord() {
    const raw = $('dictSearchInput').value.trim().toLowerCase();
    const resBox = $('dictResult');
    if (!raw) return;

    // 1. 先查本地词库
    const localHit = getAllWords().find(w => w.word.toLowerCase() === raw);
    if (localHit) {
      resBox.innerHTML = `
        <div class="dict-card-inner">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;">
            <strong style="font-family:var(--font-serif);font-size:24px;">${escapeHtml(localHit.word)}</strong>
            <span class="badge badge-online">已在你的本地词库中</span>
          </div>
          <div style="color:var(--muted);margin-bottom:8px;">${escapeHtml(localHit.phoneticUS || '')} · ${escapeHtml(localHit.pos || '')} <strong>${escapeHtml(localHit.meaning)}</strong></div>
          <div style="font-size:13.5px;margin-bottom:10px;">💡 ${escapeHtml(localHit.mnemonic || localHit.etymology?.explain || '')}</div>
          <div class="btn-row">
            <button class="audio-btn" type="button" id="btnDictSpeakLocal">🔊 朗读</button>
            <button class="btn btn-primary" type="button" id="btnDictJumpLocal">立即跳到卡片学习</button>
          </div>
        </div>
      `;
      $('btnDictSpeakLocal').addEventListener('click', () => speakText(localHit.word));
      $('btnDictJumpLocal').addEventListener('click', () => {
        $('dictModal').classList.add('hidden');
        switchView('vocab');
        loadWord(localHit);
      });
      return;
    }

    if (!navigator.onLine) {
      resBox.innerHTML = '<div class="dict-card-inner">当前处于离线状态，且本地词库未收录该词。联网后即可在线抓取词典并永久存入离线词库！</div>';
      return;
    }

    resBox.innerHTML = '<div class="dict-card-inner">正在联网检索权威词典与中文释义，请稍候...</div>';
    try {
      const [dictResp, zhResp] = await Promise.all([
        fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(raw)}`),
        fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(raw)}&langpair=en|zh-CN`).catch(() => null)
      ]);
      if (!dictResp.ok) throw new Error('未在在线英文词典中查到该词，请检查拼写');
      const data = await dictResp.json();
      const entry = data[0];
      const phonetic = entry.phonetic || (entry.phonetics || []).find(p => p.text)?.text || '';
      const audioUrl = (entry.phonetics || []).find(p => p.audio)?.audio || '';
      const firstMeaning = entry.meanings?.[0];
      const pos = firstMeaning?.partOfSpeech ? firstMeaning.partOfSpeech.slice(0, 4) + '.' : 'n./v.';
      const enDef = firstMeaning?.definitions?.[0]?.definition || '';
      const enEx = firstMeaning?.definitions?.[0]?.example || `Try making a sentence with "${entry.word}" today.`;

      let zhMeaning = '';
      if (zhResp && zhResp.ok) {
        const zhData = await zhResp.json().catch(() => null);
        zhMeaning = zhData?.responseData?.translatedText || '';
      }

      const newWordObj = {
        id: `custom-${entry.word.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now()}`,
        word: entry.word,
        phoneticUS: phonetic,
        phoneticUK: phonetic,
        pos,
        meaning: zhMeaning || enDef,
        category: 'cet4',
        level: '自主查词',
        etymology: {
          parts: `英文原版释义：${enDef}`,
          explain: '来自联网权威词典收录，建议点击「AI 记忆法」为其生成专属记忆口诀。',
          family: (firstMeaning?.synonyms || []).slice(0, 4)
        },
        mnemonic: `自主查询收录的新词！大声读 3 遍 ${entry.word} 并结合例句建立语境印象。`,
        collocations: (firstMeaning?.synonyms || []).slice(0, 3).map(s => ({ en: s, zh: '近义表达' })),
        examples: [{ en: enEx, zh: '（在线词典原声例句）' }],
        confusable: '',
        isOnline: true
      };

      resBox.innerHTML = `
        <div class="dict-card-inner">
          <div style="display:flex;justify-content:space-between;align-items:baseline;gap:8px;margin-bottom:6px;">
            <strong style="font-family:var(--font-serif);font-size:24px;">${escapeHtml(entry.word)}</strong>
            <span class="phonetic-text">${escapeHtml(phonetic)}</span>
          </div>
          <div style="font-size:15px;font-weight:700;margin-bottom:4px;">${escapeHtml(pos)} ${escapeHtml(zhMeaning || '（可点加入后自行补充中文）')}</div>
          <div style="font-size:13.5px;color:var(--text-secondary);margin-bottom:8px;">英释：${escapeHtml(enDef)}</div>
          <div style="font-size:13px;color:var(--muted);margin-bottom:12px;">例句：${escapeHtml(enEx)}</div>
          <div class="btn-row">
            <button class="audio-btn" type="button" id="btnDictPlayOnline">🔊 听发音</button>
            <button class="btn btn-primary" type="button" id="btnDictAddBank">+ 收入我的离线词库并学习</button>
          </div>
        </div>
      `;

      $('btnDictPlayOnline').addEventListener('click', () => {
        if (audioUrl) {
          new Audio(audioUrl).play().catch(() => speakText(entry.word));
        } else {
          speakText(entry.word);
        }
      });

      $('btnDictAddBank').addEventListener('click', () => {
        state.onlinePack.words.unshift(newWordObj);
        state.onlinePack.lastSync = new Date().toLocaleString('zh-CN');
        saveOnlinePack();
        showToast(`已将 “${entry.word}” 收入你的离线艾宾浩斯词库！`);
        $('dictModal').classList.add('hidden');
        switchView('vocab');
        loadWord(newWordObj);
      });
    } catch (err) {
      resBox.innerHTML = `<div class="dict-card-inner" style="color:var(--danger);">查询失败：${escapeHtml(err.message)}</div>`;
    }
  }

  const BATCH_STOPWORDS = new Set([
    'the', 'and', 'for', 'with', 'that', 'this', 'these', 'those', 'from', 'have', 'has', 'had',
    'been', 'being', 'were', 'are', 'was', 'you', 'your', 'yours', 'they', 'them', 'their', 'theirs',
    'our', 'ours', 'she', 'her', 'hers', 'his', 'him', 'its', 'not', 'but', 'can', 'cannot', 'will',
    'would', 'could', 'should', 'shall', 'may', 'might', 'must', 'about', 'into', 'onto', 'over',
    'under', 'after', 'before', 'between', 'through', 'during', 'without', 'within', 'along', 'across',
    'behind', 'beyond', 'around', 'near', 'above', 'below', 'more', 'most', 'less', 'least', 'some',
    'many', 'much', 'very', 'just', 'also', 'only', 'then', 'than', 'when', 'where', 'what', 'which',
    'who', 'whom', 'whose', 'why', 'how', 'all', 'any', 'both', 'each', 'every', 'few', 'other',
    'another', 'such', 'own', 'same', 'too', 'here', 'there', 'now', 'out', 'off', 'down', 'back',
    'again', 'once', 'still', 'even', 'ever', 'never', 'always', 'often', 'well', 'yes', 'because',
    'while', 'since', 'until', 'unless', 'though', 'although', 'whether', 'either', 'neither', 'nor',
    'yet', 'get', 'got', 'make', 'made', 'take', 'took', 'come', 'came', 'give', 'gave', 'went',
    'see', 'saw', 'know', 'knew', 'say', 'said', 'use', 'used', 'one', 'two', 'three', 'four', 'five'
  ]);

  function switchDictMode(mode) {
    state.dictMode = mode === 'batch' ? 'batch' : 'single';
    document.querySelectorAll('#dictModeTabs .seg-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.dtab === state.dictMode);
    });
    $('dictSinglePanel')?.classList.toggle('hidden', state.dictMode !== 'single');
    $('dictBatchPanel')?.classList.toggle('hidden', state.dictMode !== 'batch');
    setTimeout(() => {
      if (state.dictMode === 'batch') $('dictBatchInput')?.focus();
      else $('dictSearchInput')?.focus();
    }, 50);
  }

  function matchLocalWordWithLemma(token, wordMap) {
    if (wordMap.has(token)) return wordMap.get(token);
    const stems = [];
    if (token.endsWith('ies') && token.length > 4) stems.push(token.slice(0, -3) + 'y');
    if (token.endsWith('es') && token.length > 4) stems.push(token.slice(0, -2));
    if (token.endsWith('s') && token.length > 3) stems.push(token.slice(0, -1));
    if (token.endsWith('ied') && token.length > 4) stems.push(token.slice(0, -3) + 'y');
    if (token.endsWith('ed') && token.length > 4) {
      stems.push(token.slice(0, -2), token.slice(0, -1));
    }
    if (token.endsWith('ing') && token.length > 5) {
      stems.push(token.slice(0, -3), token.slice(0, -3) + 'e');
    }
    for (const s of stems) {
      if (wordMap.has(s)) return wordMap.get(s);
    }
    return null;
  }

  function scheduleWordForPriorityReview(wordId) {
    if (!wordId) return;
    if (!state.hardIds.includes(wordId)) {
      state.hardIds.unshift(wordId);
    }
    const cur = getWordSrs(wordId);
    const now = Date.now();
    if (!cur.lastReviewed || cur.dueAt > now) {
      state.srs[wordId] = {
        ...cur,
        dueAt: now - 1000,
        lastReviewed: cur.lastReviewed || (now - DAY_MS)
      };
    }
  }

  async function fetchOnlineWordObject(rawWord) {
    const clean = String(rawWord || '').trim().toLowerCase();
    const [dictResp, zhResp] = await Promise.all([
      fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(clean)}`),
      fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(clean)}&langpair=en|zh-CN`).catch(() => null)
    ]);
    if (!dictResp.ok) throw new Error('在线词典未收录');
    const data = await dictResp.json();
    const entry = data[0];
    const phonetic = entry.phonetic || (entry.phonetics || []).find(p => p.text)?.text || '';
    const firstMeaning = entry.meanings?.[0];
    const pos = firstMeaning?.partOfSpeech ? firstMeaning.partOfSpeech.slice(0, 4) + '.' : 'n./v.';
    const enDef = firstMeaning?.definitions?.[0]?.definition || '';
    const enEx = firstMeaning?.definitions?.[0]?.example || `Try using "${entry.word}" in a sentence today.`;
    let zhMeaning = '';
    if (zhResp && zhResp.ok) {
      const zhData = await zhResp.json().catch(() => null);
      zhMeaning = zhData?.responseData?.translatedText || '';
    }
    return {
      id: `custom-${entry.word.toLowerCase().replace(/[^a-z0-9]/g, '')}-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
      word: entry.word,
      phoneticUS: phonetic,
      phoneticUK: phonetic,
      pos,
      meaning: zhMeaning || enDef,
      category: 'cet4',
      level: '批量导入',
      etymology: {
        parts: `英文原释：${enDef}`,
        explain: '来自批量生词导入联网补录，可点卡片右上角「AI 记忆法」定制专属口诀。',
        family: (firstMeaning?.synonyms || []).slice(0, 4)
      },
      mnemonic: `批量导入的重点生词！大声读 3 遍 ${entry.word} 并结合例句形成语境印象。`,
      collocations: (firstMeaning?.synonyms || []).slice(0, 3).map(s => ({ en: s, zh: '近义表达' })),
      examples: [{ en: enEx, zh: '（在线词典例句）' }],
      confusable: '',
      isOnline: true
    };
  }

  function runBatchWordImport() {
    const raw = ($('dictBatchInput')?.value || '').trim();
    const out = $('dictBatchResult');
    if (!out) return;
    if (!raw) {
      showToast('请先粘贴英文单词表或四级阅读段落');
      return;
    }

    const tokens = raw.match(/[a-zA-Z]{3,}/g) || [];
    const uniqueTokens = [];
    const seenTok = new Set();
    for (const t of tokens) {
      const lw = t.toLowerCase();
      if (BATCH_STOPWORDS.has(lw) || seenTok.has(lw)) continue;
      seenTok.add(lw);
      uniqueTokens.push(lw);
    }

    if (uniqueTokens.length === 0) {
      out.innerHTML = '<div class="dict-card-inner">未提取到有效英文实词（请至少输入 3 个字母以上的英文单词）。</div>';
      return;
    }

    const allWords = getAllWords();
    const wordMap = new Map();
    allWords.forEach(w => {
      const lw = w.word.toLowerCase();
      if (!wordMap.has(lw)) wordMap.set(lw, w);
    });

    const matched = [];
    const matchedIds = new Set();
    const unmatched = [];

    uniqueTokens.forEach(tok => {
      const hit = matchLocalWordWithLemma(tok, wordMap);
      if (hit) {
        if (!matchedIds.has(hit.id)) {
          matchedIds.add(hit.id);
          matched.push(hit);
          scheduleWordForPriorityReview(hit.id);
        }
      } else {
        unmatched.push(tok);
      }
    });

    if (matched.length > 0) {
      saveState();
    }

    const matchedChipsHtml = matched.slice(0, 30).map(w =>
      `<span class="batch-word-chip"><strong>${escapeHtml(w.word)}</strong><span>${escapeHtml((w.meaning || '').slice(0, 14))}</span></span>`
    ).join('');

    const unmatchedRowsHtml = unmatched.slice(0, 15).map(tok => `
      <div class="batch-miss-row" data-miss-word="${escapeHtml(tok)}">
        <strong>${escapeHtml(tok)}</strong>
        <button class="action-chip" type="button" data-fetch-word="${escapeHtml(tok)}">联网查并入库</button>
      </div>
    `).join('');

    out.innerHTML = `
      <div class="dict-card-inner">
        <div style="font-size:14.5px;font-weight:700;margin-bottom:6px;color:var(--primary);">
          解析完成：匹配本地词库 ${matched.length} 词${unmatched.length ? ` · 词库外超纲词 ${unmatched.length} 个` : ''}
        </div>
        ${matched.length ? `
          <div style="font-size:12.5px;color:var(--muted);margin-bottom:4px;">已全部加入「难词本」并设为今日立即到期复习：</div>
          <div class="batch-chip-wrap">${matchedChipsHtml}${matched.length > 30 ? `<span class="batch-word-chip">… 等共 ${matched.length} 词</span>` : ''}</div>
          <div class="btn-row" style="margin-bottom:${unmatched.length ? '12px' : '0'};">
            <button class="btn btn-primary" type="button" id="btnBatchDrillNow">立即去专攻这 ${matched.length} 个词</button>
          </div>
        ` : ''}
        ${unmatched.length ? `
          <div class="sec-label" style="margin-top:8px;margin-bottom:6px;">词库外超纲词（联网一键补录到离线艾宾浩斯词库）</div>
          <div class="btn-row" style="margin-bottom:8px;">
            <button class="btn btn-primary-soft" type="button" id="btnBatchFetchTop5">一键联网抓取前 ${Math.min(5, unmatched.length)} 个入库</button>
          </div>
          <div id="batchMissList">${unmatchedRowsHtml}</div>
        ` : ''}
      </div>
    `;

    $('btnBatchDrillNow')?.addEventListener('click', () => {
      $('dictModal').classList.add('hidden');
      state.vocabCategory = 'hard';
      document.querySelectorAll('#vocabCatPills .unit-pill').forEach(b => {
        b.classList.toggle('active', b.dataset.cat === 'hard');
      });
      switchView('vocab');
      if (matched[0]) loadWord(matched[0]);
      else loadWord();
    });

    const handleSingleFetch = async (tok, btnEl) => {
      if (!navigator.onLine) {
        showToast('当前离线，联网后即可抓取词库外超纲词');
        return false;
      }
      if (btnEl) { btnEl.disabled = true; btnEl.textContent = '抓取中...'; }
      try {
        const obj = await fetchOnlineWordObject(tok);
        state.onlinePack.words.unshift(obj);
        state.onlinePack.lastSync = new Date().toLocaleString('zh-CN');
        saveOnlinePack();
        scheduleWordForPriorityReview(obj.id);
        saveState();
        if (btnEl) { btnEl.textContent = '✓ 已入库'; btnEl.classList.add('in-hard'); }
        return true;
      } catch (_) {
        if (btnEl) { btnEl.disabled = false; btnEl.textContent = '未查到'; }
        return false;
      }
    };

    out.querySelectorAll('[data-fetch-word]').forEach(btn => {
      btn.addEventListener('click', () => handleSingleFetch(btn.dataset.fetchWord, btn));
    });

    $('btnBatchFetchTop5')?.addEventListener('click', async e => {
      const btn = e.currentTarget;
      btn.disabled = true;
      btn.textContent = '正在批量抓取...';
      const targetBtns = Array.from(out.querySelectorAll('[data-fetch-word]')).slice(0, 5);
      let okCount = 0;
      for (const b of targetBtns) {
        if (b.textContent.startsWith('✓')) continue;
        const ok = await handleSingleFetch(b.dataset.fetchWord, b);
        if (ok) okCount++;
      }
      btn.textContent = `✓ 已补录 ${okCount} 个超纲词`;
      showToast(`已联网补录 ${okCount} 个生词并安排优先复习！`);
    });

    if (matched.length > 0) {
      showToast(`成功匹配 ${matched.length} 词，已批量加入难词本与今日优先复习！`, 2600);
    }
  }

  // ==================== 联网词库同步 & GitHub Gist 云同步 ====================
  async function pullRemotePack(silent = false) {
    const url = ($('remotePackUrl').value || './remote_pack_sample.json').trim();
    state.onlinePack.sourceUrl = url;
    if (!navigator.onLine) {
      if (!silent) $('syncPackLog').textContent = '当前离线，已自动使用本地缓存词库。';
      return;
    }
    if (!silent) $('syncPackLog').textContent = '正在联网拉取在线词包...';
    try {
      const resp = await fetch(url + (url.includes('?') ? '&' : '?') + 't=' + Date.now(), { cache: 'no-store' });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();

      const existWordIds = new Set(getAllWords().map(w => w.id));
      const existWordTexts = new Set(getAllWords().map(w => w.word.toLowerCase()));
      let addedWords = 0;
      (data.words || []).forEach(w => {
        if (w && w.id && w.word && !existWordIds.has(w.id) && !existWordTexts.has(w.word.toLowerCase())) {
          state.onlinePack.words.push({ ...w, isOnline: true });
          existWordIds.add(w.id);
          existWordTexts.add(w.word.toLowerCase());
          addedWords++;
        }
      });

      const existSpokenIds = new Set(getAllSpoken().map(s => s.id));
      let addedSpoken = 0;
      (data.spoken || []).forEach(s => {
        if (s && s.id && s.native && !existSpokenIds.has(s.id)) {
          state.onlinePack.spoken.push({ ...s, isOnline: true });
          existSpokenIds.add(s.id);
          addedSpoken++;
        }
      });

      state.onlinePack.version = data.version || state.onlinePack.version;
      state.onlinePack.lastSync = new Date().toLocaleString('zh-CN');
      saveOnlinePack();

      const msg = addedWords > 0 || addedSpoken > 0
        ? `同步成功！新增 ${addedWords} 个四六级词 + ${addedSpoken} 组地道口语，断网也可永久学习。`
        : `已是最新词包（${state.onlinePack.version}），本地词库已同步完毕。`;
      $('syncPackLog').textContent = msg;
      if (!silent) showToast(msg, 2800);
    } catch (err) {
      const msg = `同步失败：${err.message}`;
      if (!silent) {
        $('syncPackLog').textContent = msg;
        showToast(msg);
      }
    }
  }

  function buildFullSyncPayload() {
    return {
      app: 'lexicon-english-studio',
      syncedAt: new Date().toISOString(),
      srs: state.srs,
      hardIds: state.hardIds,
      favWordIds: state.favWordIds,
      favSpokenIds: state.favSpokenIds,
      notes: state.notes,
      speakingScores: state.speakingScores,
      dailyHistory: state.dailyHistory,
      settings: state.settings,
      onlinePack: state.onlinePack
    };
  }

  function applyImportedPayload(d) {
    if (!d || typeof d !== 'object') throw new Error('无效的数据格式');
    if (d.srs) state.srs = { ...state.srs, ...d.srs };
    if (Array.isArray(d.hardIds)) state.hardIds = Array.from(new Set([...d.hardIds, ...state.hardIds]));
    if (Array.isArray(d.favWordIds)) state.favWordIds = Array.from(new Set([...d.favWordIds, ...state.favWordIds]));
    if (Array.isArray(d.favSpokenIds)) state.favSpokenIds = Array.from(new Set([...d.favSpokenIds, ...state.favSpokenIds]));
    if (d.notes) state.notes = { ...state.notes, ...d.notes };
    if (d.speakingScores) {
      Object.entries(d.speakingScores).forEach(([k, v]) => {
        state.speakingScores[k] = Math.max(state.speakingScores[k] || 0, Number(v) || 0);
      });
    }
    if (d.dailyHistory) {
      Object.entries(d.dailyHistory).forEach(([k, v]) => {
        state.dailyHistory[k] = Math.max(state.dailyHistory[k] || 0, Number(v) || 0);
      });
    }
    if (d.settings) state.settings = { ...state.settings, ...d.settings };
    if (d.onlinePack && Array.isArray(d.onlinePack.words)) {
      const existing = new Set(state.onlinePack.words.map(w => w.id));
      d.onlinePack.words.forEach(w => { if (!existing.has(w.id)) state.onlinePack.words.push(w); });
    }
    saveState();
    saveOnlinePack();
  }

  async function pushToGithubGist() {
    const token = $('ghTokenInput').value.trim();
    const gistId = $('ghGistIdInput').value.trim();
    if (!token) {
      showToast('请先填入带 gist 权限的 GitHub Token');
      return;
    }
    localStorage.setItem(GH_KEY, JSON.stringify({ token, gistId }));
    $('ghSyncLog').textContent = '正在加密上传学习进度到 GitHub 私有 Gist...';
    try {
      const payload = JSON.stringify(buildFullSyncPayload(), null, 2);
      const endpoint = gistId ? `https://api.github.com/gists/${encodeURIComponent(gistId)}` : 'https://api.github.com/gists';
      const resp = await fetch(endpoint, {
        method: gistId ? 'PATCH' : 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          description: '语境英语 · 个人学习进度与艾宾浩斯词库同步存档',
          public: false,
          files: {
            'lexicon-english-sync.json': { content: payload }
          }
        })
      });
      if (!resp.ok) {
        const txt = await resp.text().catch(() => '');
        throw new Error(`HTTP ${resp.status} ${txt.slice(0, 90)}`);
      }
      const data = await resp.json();
      if (data.id) {
        $('ghGistIdInput').value = data.id;
        localStorage.setItem(GH_KEY, JSON.stringify({ token, gistId: data.id }));
      }
      $('ghSyncLog').textContent = `✓ 已成功同步到 GitHub 私有 Gist！Gist ID：${data.id}（在另一台设备填入相同 Token 与 ID 即可拉取）`;
      showToast('学习进度已同步到 GitHub！');
    } catch (err) {
      $('ghSyncLog').textContent = `上传失败：${err.message}`;
    }
  }

  async function pullFromGithubGist() {
    const token = $('ghTokenInput').value.trim();
    const gistId = $('ghGistIdInput').value.trim();
    if (!token || !gistId) {
      showToast('请同时填入 GitHub Token 和 Gist ID');
      return;
    }
    localStorage.setItem(GH_KEY, JSON.stringify({ token, gistId }));
    $('ghSyncLog').textContent = '正在从 GitHub 拉取并合并学习进度...';
    try {
      const resp = await fetch(`https://api.github.com/gists/${encodeURIComponent(gistId)}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/vnd.github+json'
        }
      });
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const data = await resp.json();
      const raw = data.files?.['lexicon-english-sync.json']?.content;
      if (!raw) throw new Error('该 Gist 中未找到学习存档文件');
      applyImportedPayload(JSON.parse(raw));
      $('ghSyncLog').textContent = `✓ 已从 GitHub 合并最新进度（存档时间：${new Date(data.updated_at).toLocaleString('zh-CN')}）`;
      showToast('GitHub 云端进度合并成功！');
      loadWord(state.currentWord);
    } catch (err) {
      $('ghSyncLog').textContent = `拉取失败：${err.message}`;
    }
  }

  // ==================== AI 接口（沿用经实测可靠的 Gemini 原生自动探活 + OpenAI 兼容） ====================
  function rankGeminiModel(name) {
    const lower = String(name || '').toLowerCase();
    const verMatch = lower.match(/gemini-(\d+)(?:\.(\d+))?/);
    const major = verMatch ? Number(verMatch[1]) : 1;
    const minor = verMatch && verMatch[2] ? Number(verMatch[2]) : 0;
    let score = major * 40 + minor * 4;
    if (/flash-lite/i.test(lower)) score += 18;
    else if (/flash/i.test(lower)) score += 24;
    else if (/pro/i.test(lower)) score += 8;
    if (/exp|preview|experimental/i.test(lower)) score -= 4;
    if (/latest/i.test(lower)) score -= 1;
    return score;
  }

  async function listGeminiCandidates(apiKey) {
    const resp = await fetch(`https://generativelanguage.googleapis.com/v1beta/models?key=${encodeURIComponent(apiKey)}`);
    if (!resp.ok) throw new Error(`无法获取模型列表 (HTTP ${resp.status})`);
    const data = await resp.json();
    const list = (data.models || [])
      .filter(m => Array.isArray(m.supportedGenerationMethods) && m.supportedGenerationMethods.includes('generateContent'))
      .map(m => (m.name || '').replace(/^models\//, ''))
      .filter(name => name.startsWith('gemini-') && !/image|tts|audio|embedding|aqa|vision|veo|imagen|gemma/i.test(name));
    return Array.from(new Set(list)).sort((a, b) => rankGeminiModel(b) - rankGeminiModel(a));
  }

  async function invokeGeminiNative(apiKey, model, messages, isProbe = false) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const sysMsg = messages.find(m => m.role === 'system')?.content || '';
    const userText = messages.filter(m => m.role !== 'system').map(m => m.content).join('\n\n');
    const body = {
      contents: [{ role: 'user', parts: [{ text: userText }] }],
      generationConfig: { temperature: 0.5 }
    };
    if (sysMsg) body.systemInstruction = { parts: [{ text: sysMsg }] };

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      const raw = await resp.text().catch(() => '');
      const err = new Error(`HTTP ${resp.status}`);
      err.status = resp.status;
      err.raw = raw;
      throw err;
    }
    const data = await resp.json();
    if (isProbe) {
      if (Array.isArray(data.candidates) && data.candidates.length > 0) return 'OK';
      throw new Error('探测响应异常');
    }
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
    if (!text) throw new Error('模型返回为空');
    return text;
  }

  // Gemini 原生音频评测调用（默认关闭 thinking 省 60-80% 额度，不兼容模型自动降级重试）
  async function invokeGeminiAudioRaw(apiKey, model, systemText, userText, mimeType, base64Audio, tryDisableThinking = true) {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${encodeURIComponent(apiKey)}`;
    const genCfg = {
      temperature: 0.25,
      responseMimeType: 'application/json'
    };
    if (tryDisableThinking && /2\.5|3\./i.test(model)) {
      genCfg.thinkingConfig = { thinkingBudget: 0 };
    }
    const body = {
      systemInstruction: { parts: [{ text: systemText }] },
      contents: [
        {
          role: 'user',
          parts: [
            { text: userText },
            { inlineData: { mimeType: mimeType || 'audio/webm', data: base64Audio } }
          ]
        }
      ],
      generationConfig: genCfg
    };

    const resp = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(body)
    });
    if (!resp.ok) {
      const raw = await resp.text().catch(() => '');
      // 某些型号不支持 thinkingBudget: 0，自动去掉 thinkingConfig 重试一次
      if (resp.status === 400 && tryDisableThinking && /thinking/i.test(raw)) {
        return invokeGeminiAudioRaw(apiKey, model, systemText, userText, mimeType, base64Audio, false);
      }
      const err = new Error(`HTTP ${resp.status}`);
      err.status = resp.status;
      err.raw = raw;
      throw err;
    }
    const data = await resp.json();
    const text = data.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('') || '';
    if (!text) throw new Error('Gemini 音频评测返回为空');
    return text;
  }

  async function callGeminiAudioEval({ targetText = '', audioBlob, scenarioName = '', freeTalk = false, conversationContext = '' }) {
    const cfg = getAiConfig();
    const baseUrl = (cfg.baseUrl || 'https://generativelanguage.googleapis.com/v1beta').trim();
    let model = (cfg.model || 'gemini-2.5-flash').trim();
    const apiKey = (cfg.apiKey || '').trim();

    if (!apiKey) {
      showToast('请先在「同步与设置」填入 Google Gemini API Key 以开启 AI 听录音打分', 3400);
      switchView('sync');
      throw new Error('未配置 Gemini API Key（可在「同步与设置」粘贴你高数台同一个 Key）');
    }
    if (!baseUrl.includes('generativelanguage.googleapis.com')) {
      throw new Error('原生听录音打分仅支持 Google Gemini 官方接口，请在「同步与设置」点选 Google Gemini 预设');
    }
    if (!audioBlob || audioBlob.size < 200) {
      throw new Error('录音时间过短或未采集到声音，请靠近麦克风重新录制');
    }

    const mimeType = (audioBlob.type || 'audio/webm').split(';')[0] || 'audio/webm';
    const base64Audio = await blobToBase64(audioBlob);
    const accentLabel = state.settings.accent === 'en-GB' ? '英式英语 (UK)' : '美式英语 (US)';

    const systemText = freeTalk
      ? `你是大学英语四级口语考官兼亲切母语外教（当前场景：${scenarioName}，偏好口音：${accentLabel}）。
请认真听用户的真实英语录音，先按四级口语标准客观打分并指出具体发音/连读/语法改进点，再以考官/搭档身份自然回应继续对话。
严格只输出合法 JSON（不要 Markdown 代码块）：
{
  "overall": 0到100整数,
  "grade": "简短等级评语，如 A- · 接近四级口语优秀",
  "scores": { "pronunciation": 0-100, "intonation": 0-100, "fluency": 0-100, "completeness": 0-100 },
  "transcript": "准确听写用户实际说出的英文",
  "wordChecks": [{"word":"关键单词","status":"ok或warn或miss","tip":"简短中文发音点拨(6-14字)"}],
  "highlights": "1句具体鼓励：哪里发音或表达最好",
  "improvements": ["具体纠音或表达升级建议1（点出具体单词和口型/重音/连读）", "具体建议2"],
  "nativeTip": "1句更像母语者的地道润色改写",
  "examinerReply": "1-3句自然地道的英文接话并顺势追问",
  "examinerZh": "examinerReply 的中文翻译",
  "suggestions": ["下一轮学生可参考的简短英文回复1", "回复2"]
}`
      : `你是专业的大学英语四六级口语考官与美/英发音教练（偏好口音：${accentLabel}）。
请仔细听用户跟读目标句的真实录音，从「发音准确度、连读与语调、流利度、完整度」四个维度严格客观打分（没说话或乱说请给低分，读得自然连贯请大方给高分）。
严格只输出合法 JSON（不要 Markdown 代码块）：
{
  "overall": 0到100整数,
  "grade": "简短等级评语，如 A · 发音自然地道",
  "scores": { "pronunciation": 0-100, "intonation": 0-100, "fluency": 0-100, "completeness": 0-100 },
  "transcript": "准确听写你从录音中实际听到的英文",
  "wordChecks": [{"word":"目标句中的核心词(最多6个)","status":"ok或warn或miss","tip":"4-12字中文点拨(如重音准/咬舌不足/漏读)"}],
  "highlights": "1句真诚具体的亮点表扬",
  "improvements": ["最关键的1-2条可落地纠音建议（精确到具体单词+舌位/口型/连读技巧）"],
  "nativeTip": "1句简短的四级口语加分或连读小贴士"
}`;

    const userText = freeTalk
      ? `对话上下文：\n${conversationContext}\n\n请仔细听附件里的用户英文录音，给出真实音频评分报告并自然回复下一轮。`
      : `目标跟读原句：\n"${targetText}"\n\n请仔细听附件里的用户跟读录音，对照目标句给出精准的四维发音评分与具体纠音建议。`;

    let raw;
    try {
      raw = await invokeGeminiAudioRaw(apiKey, model, systemText, userText, mimeType, base64Audio, true);
    } catch (e) {
      if (e.status === 404 || e.status === 429) {
        const { model: working } = await findWorkingGeminiModel(apiKey, null, null, model);
        model = working;
        localStorage.setItem(AI_KEY, JSON.stringify({ baseUrl, model, apiKey }));
        if ($('aiModel')) $('aiModel').value = model;
        raw = await invokeGeminiAudioRaw(apiKey, model, systemText, userText, mimeType, base64Audio, true);
      } else {
        throw new Error(`Gemini 音频评测失败 (${e.status || '网络错误'})：${(e.raw || e.message || '').slice(0, 120)}`);
      }
    }

    const match = raw.match(/\{[\s\S]*\}/);
    if (!match) throw new Error('AI 评分结果解析失败，请再试一次');
    const parsed = JSON.parse(match[0]);
    parsed.overall = Math.max(0, Math.min(100, Math.round(Number(parsed.overall) || 0)));
    parsed.scores = {
      pronunciation: Math.max(0, Math.min(100, Math.round(Number(parsed.scores?.pronunciation) || parsed.overall))),
      intonation: Math.max(0, Math.min(100, Math.round(Number(parsed.scores?.intonation) || parsed.overall))),
      fluency: Math.max(0, Math.min(100, Math.round(Number(parsed.scores?.fluency) || parsed.overall))),
      completeness: Math.max(0, Math.min(100, Math.round(Number(parsed.scores?.completeness) || parsed.overall)))
    };
    return parsed;
  }

  function saveBestSpeakingScore(scoreKey, score) {
    if (!scoreKey || !Number.isFinite(score)) return;
    const prev = state.speakingScores[scoreKey] || 0;
    if (score > prev) {
      state.speakingScores[scoreKey] = score;
      saveState();
      document.querySelectorAll('[data-score-key]').forEach(el => {
        if (el.dataset.scoreKey === scoreKey) {
          el.textContent = `最高 ${score} 分`;
          el.classList.remove('hidden');
        }
      });
    }
  }

  function renderAiAudioReport(containerEl, res, audioUrl = '', titlePrefix = 'Gemini 外教听音精评') {
    if (!containerEl) return;
    const overall = res.overall || 0;
    const ringClass = overall >= 80 ? '' : overall >= 60 ? 'mid' : 'low';
    const dims = [
      ['发音准确度', res.scores?.pronunciation ?? overall],
      ['连读与语调', res.scores?.intonation ?? overall],
      ['流利度', res.scores?.fluency ?? overall],
      ['完整度', res.scores?.completeness ?? overall]
    ];

    const checksHtml = Array.isArray(res.wordChecks) && res.wordChecks.length
      ? `<div class="sec-label" style="margin-bottom:6px;">核心词发音诊断</div>
         <div class="audio-word-pills">${res.wordChecks.slice(0, 8).map(c => {
           const st = ['ok', 'warn', 'miss'].includes(c.status) ? c.status : 'ok';
           const sym = st === 'ok' ? '✓' : st === 'warn' ? '!' : '✗';
           return `<span class="aw-pill ${st}"><strong>${sym} ${escapeHtml(c.word)}</strong>${c.tip ? `<small>${escapeHtml(c.tip)}</small>` : ''}</span>`;
         }).join('')}</div>`
      : '';

    const imps = Array.isArray(res.improvements) ? res.improvements.filter(Boolean) : [];
    const tipsHtml = `
      <div class="ai-report-tips">
        ${res.highlights ? `<div><strong>🌟 亮点：</strong>${escapeHtml(res.highlights)}</div>` : ''}
        ${imps.length ? `<div style="margin-top:6px;"><strong>🎯 重点改进建议：</strong><ul>${imps.map(x => `<li>${escapeHtml(x)}</li>`).join('')}</ul></div>` : ''}
        ${res.nativeTip ? `<div style="margin-top:6px;"><strong>💡 地道/考场加分：</strong>${escapeHtml(res.nativeTip)}</div>` : ''}
      </div>
    `;

    containerEl.classList.remove('hidden');
    containerEl.innerHTML = `
      <div class="ai-report-top">
        <div class="ai-score-summary">
          <div class="ai-score-ring ${ringClass}">${overall}</div>
          <div>
            <div class="ai-score-grade">${escapeHtml(titlePrefix)} · ${escapeHtml(res.grade || (overall >= 85 ? '优秀' : overall >= 70 ? '良好' : '继续打磨'))}</div>
            <div class="ai-score-sub">AI 听到的内容：“${escapeHtml(res.transcript || '（未清晰识别到完整语句）')}”</div>
          </div>
        </div>
        ${audioUrl ? `<audio controls src="${audioUrl}" class="rec-player"></audio>` : ''}
      </div>
      <div class="audio-dim-grid">
        ${dims.map(([lbl, val]) => `
          <div class="audio-dim-item">
            <div class="audio-dim-head"><span>${lbl}</span><strong>${val}</strong></div>
            <div class="mini-progress-track"><div class="mini-progress-fill" style="width:${val}%"></div></div>
          </div>
        `).join('')}
      </div>
      ${checksHtml}
      ${tipsHtml}
    `;
  }

  async function findWorkingGeminiModel(apiKey, preferredModel, onProgress, skipModel = null) {
    const candidates = await listGeminiCandidates(apiKey);
    if (!candidates.length) throw new Error('该 API Key 下未查到可用 Gemini 文本模型');
    const ordered = [];
    if (preferredModel && preferredModel !== skipModel && candidates.includes(preferredModel)) ordered.push(preferredModel);
    candidates.forEach(c => { if (c !== skipModel && !ordered.includes(c)) ordered.push(c); });

    const maxTry = Math.min(ordered.length, 8);
    for (let i = 0; i < maxTry; i++) {
      const m = ordered[i];
      if (onProgress) onProgress(`正在实测 (${i + 1}/${maxTry})：${m} ...`);
      try {
        await invokeGeminiNative(apiKey, m, [{ role: 'user', content: 'Reply OK' }], true);
        return { model: m };
      } catch (e) {
        if (e.status === 400 || e.status === 401 || e.status === 403) {
          throw new Error(`API Key 无效或当前节点地区受限 (HTTP ${e.status})`);
        }
      }
    }
    throw new Error('已实测候选模型均不可用（可能配额受限），请检查代理节点或 API Key。');
  }

  async function callAI(messages) {
    const cfg = getAiConfig();
    const baseUrl = (cfg.baseUrl || 'https://generativelanguage.googleapis.com/v1beta').trim();
    let model = (cfg.model || 'gemini-2.5-flash').trim();
    const apiKey = (cfg.apiKey || '').trim();
    if (!apiKey) {
      switchView('sync');
      throw new Error('请先在「同步与设置」中填入 Gemini 或兼容 AI 接口的 API Key');
    }

    if (baseUrl.includes('generativelanguage.googleapis.com')) {
      try {
        return await invokeGeminiNative(apiKey, model, messages);
      } catch (e) {
        if (e.status === 404 || e.status === 429) {
          const { model: working } = await findWorkingGeminiModel(apiKey, null, null, model);
          model = working;
          localStorage.setItem(AI_KEY, JSON.stringify({ baseUrl, model, apiKey }));
          $('aiModel').value = model;
          return await invokeGeminiNative(apiKey, model, messages);
        }
        throw new Error(`Gemini 调用失败 (${e.status || '网络错误'})：${(e.raw || e.message || '').slice(0, 100)}`);
      }
    }

    const resp = await fetch(baseUrl.replace(/\/+$/, '') + '/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + apiKey },
      body: JSON.stringify({ model, messages, temperature: 0.5 })
    });
    if (!resp.ok) {
      const t = await resp.text().catch(() => '');
      throw new Error(`AI 接口错误 (HTTP ${resp.status})：${t.slice(0, 100)}`);
    }
    const data = await resp.json();
    return data.choices?.[0]?.message?.content || '';
  }

  async function runAiWordAssist(customQuestion) {
    const w = state.currentWord;
    if (!w) return;
    const ask = customQuestion || $('aiWordInput').value.trim();
    if (!ask) return;

    $('btnAiWordAsk').disabled = true;
    $('btnAiWordDeep').disabled = true;
    $('aiWordReply').classList.remove('hidden');
    $('aiWordReply').textContent = 'AI 英语助教正在为你定制讲解，请稍候...';

    try {
      const reply = await callAI([
        {
          role: 'system',
          content: '你是专为中国大一新生（备考四六级+练地道口语）服务的金牌英语助教。回答简洁、有画面感、分点清晰，禁止啰嗦。'
        },
        {
          role: 'user',
          content: `当前单词：${w.word} (${w.pos} ${w.meaning})\n学生需求：${ask}`
        }
      ]);
      $('aiWordReply').textContent = reply;
    } catch (e) {
      $('aiWordReply').textContent = '请求失败：' + e.message;
    } finally {
      $('btnAiWordAsk').disabled = false;
      $('btnAiWordDeep').disabled = false;
    }
  }

  async function aiBatchExpandWords() {
    const btn = $('btnAiExpandWords');
    btn.disabled = true;
    $('syncPackLog').textContent = '正在调用 AI 为你生成 5 个大一四级高频记忆法新词...';
    const existingList = getAllWords().map(w => w.word).slice(0, 60).join(', ');
    try {
      const raw = await callAI([
        {
          role: 'system',
          content: `你是大学英语四级词汇命题与记忆法专家。只输出合法 JSON 数组（长度5，不要任何 Markdown 包裹），每项格式：
{"word":"","phoneticUS":"","phoneticUK":"","pos":"","meaning":"","category":"cet4","level":"AI扩充","etymology":{"parts":"","explain":"","family":[""]},"mnemonic":"极具画面感或谐音趣味的中文记忆法","collocations":[{"en":"","zh":""},{"en":"","zh":""}],"examples":[{"en":"","zh":""}],"confusable":""}`
        },
        {
          role: 'user',
          content: `请生成 5 个大一备考四级超高频且不在以下列表中的新词：${existingList}`
        }
      ]);
      const match = raw.match(/\[[\s\S]*\]/);
      if (!match) throw new Error('AI 返回格式不是合法 JSON 数组');
      const arr = JSON.parse(match[0]);
      let added = 0;
      arr.forEach((w, idx) => {
        if (w && w.word && w.meaning) {
          w.id = `ai-word-${Date.now()}-${idx}`;
          w.isOnline = true;
          state.onlinePack.words.unshift(w);
          added++;
        }
      });
      state.onlinePack.lastSync = new Date().toLocaleString('zh-CN');
      saveOnlinePack();
      $('syncPackLog').textContent = `✓ 已成功生成并离线保存 ${added} 个全新四级记忆法词汇！`;
      showToast(`已新增 ${added} 个 AI 记忆法词卡！`);
    } catch (err) {
      $('syncPackLog').textContent = `AI 扩词失败：${err.message}`;
    } finally {
      btn.disabled = false;
    }
  }

  // ==================== 绑定全部事件 ====================
  function bindEvents() {
    // 顶部 & 手机底部主导航
    $('mainTabs').addEventListener('click', e => {
      const btn = e.target.closest('.main-tab');
      if (btn) switchView(btn.dataset.view);
    });
    $('mobileTabbar').addEventListener('click', e => {
      const btn = e.target.closest('.m-tab');
      if (btn) switchView(btn.dataset.view);
    });

    $('btnQuickSync').addEventListener('click', async () => {
      await loadAllEnabledPacks(false);
      await pullRemotePack(false);
    });
    $('btnThemeToggle').addEventListener('click', () => {
      const cur = document.documentElement.getAttribute('data-theme');
      applyTheme(cur === 'dark' ? 'light' : 'dark');
    });

    // 在线查词与批量导入弹窗（支持瞬时联想 6,500+ 词库、联网查生词与整段批量导入）
    $('btnOpenDict').addEventListener('click', () => {
      $('dictModal').classList.remove('hidden');
      switchDictMode(state.dictMode || 'single');
    });
    $('btnCloseDict').addEventListener('click', () => $('dictModal').classList.add('hidden'));
    $('dictModal').addEventListener('click', e => {
      if (e.target === $('dictModal')) $('dictModal').classList.add('hidden');
    });
    $('dictModeTabs')?.addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (btn) switchDictMode(btn.dataset.dtab);
    });
    $('btnDictLookup').addEventListener('click', lookupOnlineWord);
    $('dictSearchInput').addEventListener('input', renderLiveDictMatches);
    $('dictSearchInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') lookupOnlineWord();
    });
    $('btnBatchImport')?.addEventListener('click', runBatchWordImport);
    $('btnBatchClear')?.addEventListener('click', () => {
      if ($('dictBatchInput')) $('dictBatchInput').value = '';
      if ($('dictBatchResult')) $('dictBatchResult').innerHTML = '';
    });

    // 视图 1：背词筛选与模式
    $('vocabCatPills').addEventListener('click', e => {
      const btn = e.target.closest('.unit-pill');
      if (!btn) return;
      $('vocabCatPills').querySelectorAll('.unit-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.vocabCategory = btn.dataset.cat;
      loadWord();
    });

    $('vocabModeGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      $('vocabModeGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.vocabMode = btn.dataset.mode;
      loadWord(state.currentWord);
    });

    $('accentGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      $('accentGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.settings.accent = btn.dataset.accent;
      saveState();
      if (state.currentWord) {
        $('wPhonetic').textContent = state.settings.accent === 'en-GB'
          ? (state.currentWord.phoneticUK || state.currentWord.phoneticUS || '')
          : (state.currentWord.phoneticUS || state.currentWord.phoneticUK || '');
        speakText(state.currentWord.word);
      }
    });

    $('chkAutoSpeak').addEventListener('change', e => {
      state.settings.autoSpeak = e.target.checked;
      saveState();
    });

    $('btnSpeakNormal').addEventListener('click', () => state.currentWord && speakText(state.currentWord.word));
    $('btnSpeakSlow').addEventListener('click', () => state.currentWord && speakText(state.currentWord.word, { slow: true }));
    $('btnRevealWord').addEventListener('click', revealWordDetails);

    $('srsButtons').addEventListener('click', e => {
      const btn = e.target.closest('.srs-btn');
      if (!btn || !state.currentWord) return;
      applySrsGrade(state.currentWord.id, Number(btn.dataset.grade), true);
    });

    $('btnCheckSpell').addEventListener('click', handleSpellCheck);
    $('spellInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') handleSpellCheck();
    });
    $('btnSpellHint').addEventListener('click', () => {
      if (!state.currentWord) return;
      const w = state.currentWord.word;
      const masked = w.split('').map((ch, i) => (i === 0 || i === w.length - 1 || ch === ' ' || ch === '-') ? ch : '_').join(' ');
      $('spellHintLine').textContent = masked;
    });
    $('btnSpellGiveUp').addEventListener('click', () => {
      if (!state.currentWord) return;
      $('spellInput').value = '';
      state.wordAnswered = true;
      $('wWord').classList.remove('hidden');
      $('spellPromptStage').classList.add('hidden');
      $('wPos').classList.remove('hidden');
      addHardWord(state.currentWord.id);
      applySrsGrade(state.currentWord.id, 1, false);
      speakText(state.currentWord.word);
      revealWordDetails();
    });

    $('btnToggleHard').addEventListener('click', () => {
      const id = state.currentWord?.id;
      if (!id) return;
      if (state.hardIds.includes(id)) {
        state.hardIds = state.hardIds.filter(x => x !== id);
        showToast('已移出难词本');
      } else {
        state.hardIds.unshift(id);
        showToast('已加入难词本');
      }
      saveState();
      updateWordActionChips();
    });

    $('btnToggleFav').addEventListener('click', () => {
      const id = state.currentWord?.id;
      if (!id) return;
      if (state.favWordIds.includes(id)) {
        state.favWordIds = state.favWordIds.filter(x => x !== id);
        showToast('已取消收藏');
      } else {
        state.favWordIds.unshift(id);
        showToast('已加入收藏夹');
      }
      saveState();
      updateWordActionChips();
    });

    $('btnSaveWordNote').addEventListener('click', () => {
      if (!state.currentWord) return;
      state.notes[state.currentWord.id] = $('wordNoteInput').value.trim();
      saveState();
      showToast('个人记忆笔记已保存！');
    });

    $('btnAiMnemonic').addEventListener('click', () =>
      runAiWordAssist('请用最有画面感、脑洞大又好记的“谐音+场景+词根”帮我 3 秒记住这个词，并给 1 句地道大学生活口语例句。')
    );
    $('btnAiWordAsk').addEventListener('click', () => runAiWordAssist());
    $('aiWordInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') runAiWordAssist();
    });
    $('btnAiWordDeep').addEventListener('click', () =>
      runAiWordAssist('请面向大一备考四级学生精讲这个词：核心词根、四六级常考搭配、口语怎么自然用出来、以及容易混淆的近义词对比。')
    );

    $('btnSkipWord').addEventListener('click', () => loadWord());
    $('btnNextWord').addEventListener('click', () => loadWord());

    // 视图 2：地道口语
    $('speakingSubTabs').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      stopSpeaking();
      $('speakingSubTabs').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.speakingSub = btn.dataset.sub;
      document.querySelectorAll('#view-speaking .sub-panel').forEach(p => {
        p.classList.toggle('active', p.id === `sub-${state.speakingSub}`);
      });
      if (state.speakingSub === 'aichat' && state.chatHistory.length === 0) initSpeakingChat();
    });

    $('spokenCatPills').addEventListener('click', e => {
      const btn = e.target.closest('.unit-pill');
      if (!btn) return;
      $('spokenCatPills').querySelectorAll('.unit-pill').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.spokenCat = btn.dataset.scat;
      renderSpokenExpressions();
    });

    $('btnPlayDialogue').addEventListener('click', playFullDialogue);
    $('btnStopDialogue').addEventListener('click', stopSpeaking);
    $('chkRoleplay').addEventListener('change', renderActiveDialogue);
    $('chkHideZh').addEventListener('change', renderActiveDialogue);
    $('btnRecToggle').addEventListener('click', toggleAudioRecorder);
    if ($('btnRecAiGrade')) {
      $('btnRecAiGrade').addEventListener('click', gradeLastRecorderBlob);
    }

    $('chatScenarioSelect').addEventListener('change', e => {
      state.chatScenario = e.target.value;
      initSpeakingChat();
    });
    $('btnResetChat').addEventListener('click', initSpeakingChat);
    $('btnChatSend').addEventListener('click', sendChatMessage);
    if ($('btnChatAudioGrade')) {
      $('btnChatAudioGrade').addEventListener('click', toggleChatAudioGrading);
    }
    $('chatInput').addEventListener('keydown', e => {
      if (e.key === 'Enter') sendChatMessage();
    });
    $('btnChatMic').addEventListener('click', () => {
      const Ctor = getSpeechRecognitionCtor();
      if (!Ctor) return showToast('当前浏览器不支持语音转文字，可直接打字练习！');
      const rec = new Ctor();
      rec.lang = state.settings.accent || 'en-US';
      showToast('🎙️ 请说英文，识别后自动填入输入框...');
      rec.onresult = e => {
        const heard = e.results?.[0]?.[0]?.transcript || '';
        if (heard) {
          $('chatInput').value = heard;
          $('chatInput').focus();
        }
      };
      rec.onerror = () => showToast('未检测到语音或权限未开启');
      rec.start();
    });

    // 视图 3：综合测验与四级笔试实战
    $('quizSubTabs')?.addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      stopSpeaking();
      $('quizSubTabs').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.quizSub = btn.dataset.qsub;
      document.querySelectorAll('#view-quiz .sub-panel').forEach(p => {
        p.classList.toggle('active', p.id === `qsub-${state.quizSub}`);
      });
      if (state.quizSub === 'cloze') renderClozeView();
      if (state.quizSub === 'trans') renderTransView();
    });

    $('btnStartQuiz').addEventListener('click', startQuiz);
    $('btnSubmitQuiz').addEventListener('click', finishQuiz);
    $('btnQuizAudio').addEventListener('click', () => {
      const item = state.quiz.questions[state.quiz.index];
      if (item) speakText(item.audioText);
    });
    $('btnQuizPrev').addEventListener('click', () => {
      if (state.quiz.index > 0) { state.quiz.index--; renderQuizQuestion(); }
    });
    $('btnQuizNext').addEventListener('click', () => {
      if (state.quiz.index < state.quiz.questions.length - 1) { state.quiz.index++; renderQuizQuestion(); }
      else finishQuiz();
    });
    $('btnRestartQuiz').addEventListener('click', () => {
      $('quizResultCard').classList.add('hidden');
      $('quizSetupCard').classList.remove('hidden');
    });

    $('btnGradeCloze')?.addEventListener('click', gradeCloze);
    $('btnResetCloze')?.addEventListener('click', renderClozeView);
    $('btnAiGenCloze')?.addEventListener('click', aiGenerateCloze);

    $('btnToggleTransHints')?.addEventListener('click', () => {
      const box = $('transHintsBox');
      if (!box) return;
      const nowHidden = box.classList.toggle('hidden');
      $('btnToggleTransHints').textContent = nowHidden ? '💡 显示高频词组提示' : '💡 收起高频词组提示';
    });
    $('transInput')?.addEventListener('input', updateTransWordCount);
    $('btnShowTransRef')?.addEventListener('click', revealTransRef);
    $('btnAiGradeTrans')?.addEventListener('click', aiGradeTranslation);
    $('btnAiGenTrans')?.addEventListener('click', aiGenerateTranslation);
    $('btnClearTrans')?.addEventListener('click', () => {
      if ($('transInput')) $('transInput').value = '';
      updateTransWordCount();
      $('transAiBox')?.classList.add('hidden');
    });

    // 视图 4：词本与方法宝典
    $('notebookTabGroup').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      $('notebookTabGroup').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.notebookTab = btn.dataset.ntab;
      renderNotebookView();
    });
    $('guideSubTabs').addEventListener('click', e => {
      const btn = e.target.closest('.seg-btn');
      if (!btn) return;
      $('guideSubTabs').querySelectorAll('.seg-btn').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      state.guideTab = btn.dataset.guide;
      renderGuides();
    });
    $('btnDrillHard').addEventListener('click', () => {
      if (state.hardIds.length === 0) return showToast('难词本目前为空，先去背词吧！');
      state.vocabCategory = 'hard';
      document.querySelectorAll('#vocabCatPills .unit-pill').forEach(b => {
        b.classList.toggle('active', b.dataset.cat === 'hard');
      });
      switchView('vocab');
      loadWord();
    });
    $('btnExportMd').addEventListener('click', exportNotebookMarkdown);
    $('btnPrintNotebook')?.addEventListener('click', () => {
      const hasCards = Boolean($('notebookList')?.querySelector('.review-item'));
      if (!hasCards) {
        showToast('当前列表暂无词卡，先添加几个难词或收藏词再打印吧！');
        return;
      }
      window.print();
    });

    // 视图 5：同步与设置
    const togglePack = async (packId, enabled) => {
      const cur = new Set(state.settings.enabledPacks || ['cet4-full', 'cet6-full']);
      if (enabled) cur.add(packId);
      else cur.delete(packId);
      state.settings.enabledPacks = Array.from(cur);
      saveState();
      if (enabled) {
        await loadWordbookPack(packId, false);
      } else {
        invalidateWordCache();
        updateCounters();
        showToast('已关闭该词书，可随时重新开启');
      }
    };
    if ($('chkPackCet4')) {
      $('chkPackCet4').addEventListener('change', e => togglePack('cet4-full', e.target.checked));
    }
    if ($('chkPackCet6')) {
      $('chkPackCet6').addEventListener('change', e => togglePack('cet6-full', e.target.checked));
    }
    $('btnPullPack').addEventListener('click', async () => {
      await loadAllEnabledPacks(false);
      await pullRemotePack(false);
    });
    $('btnAiExpandWords').addEventListener('click', aiBatchExpandWords);
    $('btnGhPush').addEventListener('click', pushToGithubGist);
    $('btnGhPull').addEventListener('click', pullFromGithubGist);
    $('btnGhSave').addEventListener('click', () => {
      localStorage.setItem(GH_KEY, JSON.stringify({
        token: $('ghTokenInput').value.trim(),
        gistId: $('ghGistIdInput').value.trim()
      }));
      $('ghSyncLog').textContent = '✓ GitHub 同步配置已保存在本机浏览器！';
      showToast('GitHub 配置已保存');
    });

    $('studyStageSelect').addEventListener('change', e => {
      state.settings.stage = e.target.value;
      saveState();
      showToast('备考阶段路线已更新');
    });
    $('dailyGoalSelect').addEventListener('change', e => {
      state.settings.dailyGoal = Number(e.target.value);
      saveState();
      showToast(`每日目标已调整为 ${state.settings.dailyGoal} 词`);
    });
    $('speechRateRange').addEventListener('input', e => {
      state.settings.rate = Number(e.target.value);
      $('speechRateVal').textContent = `${state.settings.rate.toFixed(2)}x`;
      saveState();
    });
    $('voiceSelect').addEventListener('change', e => {
      state.settings.voiceURI = e.target.value;
      saveState();
    });
    $('btnTestVoice').addEventListener('click', () => {
      speakText('Practice makes progress. You are going to nail CET-4!');
    });

    $('aiPresetRow').addEventListener('click', e => {
      const btn = e.target.closest('[data-preset]');
      if (!btn) return;
      const p = btn.dataset.preset;
      if (p === 'gemini') {
        $('aiBaseUrl').value = 'https://generativelanguage.googleapis.com/v1beta';
        $('aiModel').value = 'gemini-2.5-flash';
      } else if (p === 'qwen') {
        $('aiBaseUrl').value = 'https://dashscope.aliyuncs.com/compatible-mode/v1';
        $('aiModel').value = 'qwen-plus';
      } else {
        $('aiBaseUrl').value = '';
        $('aiModel').value = '';
        $('aiBaseUrl').focus();
      }
    });

    $('btnSaveAi').addEventListener('click', () => {
      localStorage.setItem(AI_KEY, JSON.stringify({
        baseUrl: $('aiBaseUrl').value.trim(),
        model: $('aiModel').value.trim(),
        apiKey: $('aiApiKey').value.trim()
      }));
      $('aiTestLog').textContent = '✓ AI 配置已保存（仅存本机浏览器）';
      showToast('AI 配置已保存');
    });

    $('btnDetectModel').addEventListener('click', async () => {
      const apiKey = $('aiApiKey').value.trim();
      const preferred = $('aiModel').value.trim();
      if (!apiKey) return showToast('请先粘入你的 Gemini API Key');
      $('btnDetectModel').disabled = true;
      $('aiTestLog').textContent = '正在拉取模型列表并逐个实测可用性...';
      try {
        const { model: working } = await findWorkingGeminiModel(apiKey, preferred, msg => {
          $('aiTestLog').textContent = msg;
        });
        $('aiBaseUrl').value = 'https://generativelanguage.googleapis.com/v1beta';
        $('aiModel').value = working;
        localStorage.setItem(AI_KEY, JSON.stringify({
          baseUrl: 'https://generativelanguage.googleapis.com/v1beta',
          model: working,
          apiKey
        }));
        $('aiTestLog').textContent = `✓ 实测通过！已锁定可用模型：${working}`;
        showToast(`实测通过：${working}`);
      } catch (err) {
        $('aiTestLog').textContent = err.message;
      } finally {
        $('btnDetectModel').disabled = false;
      }
    });

    $('btnClearAi').addEventListener('click', () => {
      localStorage.removeItem(AI_KEY);
      $('aiBaseUrl').value = '';
      $('aiModel').value = '';
      $('aiApiKey').value = '';
      $('aiTestLog').textContent = '已清空 AI 配置';
      showToast('已清空 AI 配置');
    });

    $('btnExportJson').addEventListener('click', () => {
      downloadFile(`语境英语备份_${todayKey(0)}.json`, JSON.stringify(buildFullSyncPayload(), null, 2), 'application/json');
      showToast('已导出全量 JSON 备份！');
    });
    $('inputImportJson').addEventListener('change', e => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          applyImportedPayload(JSON.parse(reader.result));
          showToast('备份导入并合并成功！');
          loadWord(state.currentWord);
        } catch (_) {
          showToast('JSON 备份文件格式不正确');
        }
      };
      reader.readAsText(file);
    });
    $('btnResetStats').addEventListener('click', () => {
      if (!confirm('确认重置每日打卡记录吗？（你的词库、难词本和收藏会保留）')) return;
      state.dailyHistory = {};
      state.combo = 0;
      saveState();
      showToast('打卡统计已重置');
    });

    // 桌面快捷键
    document.addEventListener('keydown', e => {
      const dictOpen = $('dictModal') && !$('dictModal').classList.contains('hidden');
      if (dictOpen) {
        if (e.key === 'Escape') $('dictModal').classList.add('hidden');
        return;
      }
      if (state.view !== 'vocab') return;
      if (['INPUT', 'TEXTAREA', 'SELECT'].includes(document.activeElement.tagName)) return;
      if (e.code === 'Space' && state.vocabMode === 'flashcard' && !state.wordRevealed) {
        e.preventDefault();
        revealWordDetails();
      } else if (e.key.toLowerCase() === 'r' && state.currentWord) {
        speakText(state.currentWord.word);
      } else if (['1', '2', '3', '4'].includes(e.key)) {
        const idx = Number(e.key) - 1;
        if (state.vocabMode === 'flashcard' && state.wordRevealed) {
          applySrsGrade(state.currentWord.id, idx + 1, true);
        } else if ((state.vocabMode === 'choice' || state.vocabMode === 'listen') && !state.wordAnswered) {
          const btn = $('vocabOptionsArea').querySelectorAll('.option-btn')[idx];
          if (btn) btn.click();
        }
      } else if (e.key === 'Enter' && (state.wordRevealed || state.wordAnswered)) {
        loadWord();
      }
    });

    window.addEventListener('online', updateNetBadge);
    window.addEventListener('offline', updateNetBadge);
  }

  // ==================== 初始化 ====================
  window.addEventListener('DOMContentLoaded', () => {
    loadAll();
    // 立刻同步加载内置本地的四六级全量词库（0ms，纯离线与双击 file:// 皆可用）
    hydrateBuiltinGlobalPacks();
    updateNetBadge();
    updateCounters();
    populateVoices();
    if ('speechSynthesis' in window) {
      window.speechSynthesis.onvoiceschanged = populateVoices;
    }

    const hasRec = Boolean(getSpeechRecognitionCtor());
    $('speechSupportStatus').textContent = hasRec
      ? '✓ 已支持标准读音、麦克风实时跟读打分与自听录音'
      : '✓ 已支持美/英标准读音与自听录音对比（Chrome/Edge 支持实时打分）';

    bindEvents();
    loadWord();

    // 兜底检查 IndexedDB + 联网时静默同步轻量扩充包
    loadAllEnabledPacks(true);
    if (navigator.onLine && location.protocol.startsWith('http')) {
      pullRemotePack(true);
    }

    // 注册离线优先 Service Worker v6（原子缓存应用与四六级本地词包）
    if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
      navigator.serviceWorker.register('./sw.js').catch(() => {});
    }
  });
})();
