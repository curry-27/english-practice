const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync('app.js', 'utf8').replaceAll('\r\n', '\n');

// 从应用脚本提取具名函数，浏览器接口由测试桩提供。
function functions(names, context) {
  for (const name of names.split(' ')) {
    const start = source.indexOf('  function ' + name + '(');
    assert.notEqual(start, -1, name);
    const end = source.indexOf('\n  }', start);
    vm.runInNewContext(source.slice(start, end + 4), context);
  }
  return context;
}

test('缓存升级保留其他科目', async () => {
  const events = {}, removed = [];
  const code = fs.readFileSync('sw.js', 'utf8');
  const name = code.match(/CACHE_NAME = '([^']+)'/)[1];
  const old = name.replace(/\d+$/, '0');
  vm.runInNewContext(code, {
    self: { addEventListener: (key, fn) => events[key] = fn, clients: { claim() {} } },
    caches: { keys: async () => [name, old, 'other-pwa-v3'], delete: key => removed.push(key) }
  });
  let done;
  events.activate({ waitUntil: p => done = p });
  await done;
  assert.deepEqual(removed, [old]);
});

test('断网、存档不可读和公开存档均不写入，恢复后只更新本科目', async () => {
  const window = { addEventListener() {} };
  const storage = new Map();
  const writes = [];
  let status = 404, isPublic = false;
  const navigator = { onLine: false };
  const ctx = {
    window, navigator, setInterval() {}, clearTimeout() {},
    localStorage: { getItem: k => storage.get(k), setItem: (k, v) => storage.set(k, v) },
    document: { readyState: 'loading', getElementById: () => null, addEventListener() {} },
    async fetch(url, opts) {
      if (opts.method) writes.push(JSON.parse(opts.body));
      return { status, ok: status === 200, json: async () => ({ id: 'existing', public: isPublic, files: {} }) };
    }
  };
  vm.runInNewContext(fs.readFileSync('cloud_sync.js', 'utf8'), ctx);
  const api = window.SuiteCloudSync;
  const key = 'curry_suite_gh_sync_v1';
  const auth = JSON.stringify({ token: 'mock-only', gistId: 'existing', autoSync: false });
  storage.set(key, auth);
  api.register({ appId: 'test', fileName: 'subject.json', exportPayload: () => ({ total: 7 }) });
  await api.syncSaved();
  navigator.onLine = true;
  await api.syncSaved();
  status = 200;
  isPublic = true;
  await api.syncSaved();
  assert.equal(storage.get(key), auth);
  assert.equal(writes.length, 0);
  isPublic = false;
  await api.syncSaved();
  assert.equal(writes.length, 1);
  assert.deepEqual(Object.keys(writes[0].files), ['subject.json']);
  assert.equal(JSON.parse(writes[0].files['subject.json'].content).total, 7);
  assert.ok(!JSON.stringify(writes).includes('mock-only'));
  assert.equal(storage.get(key), auth);
});

function device(id) {
  return functions('dayParts sumDay recordDailyStudy mergeDays', {
    state: { dailyHistory: { today: 7 }, dailyParts: {}, dailyReset: 0 },
    window: { SuiteCloudSync: { getDeviceId: () => id } }, todayKey: () => 'today'
  });
}

test('两端共用旧版打卡基数，离线新增、撤销和重复同步', () => {
  const a = device('desktop'), b = device('phone');
  a.recordDailyStudy(50);
  b.recordDailyStudy(30);
  a.mergeDays(b.state);
  a.mergeDays(b.state);
  assert.equal(a.state.dailyHistory.today, 87);
  b.recordDailyStudy(-1);
  a.mergeDays(b.state);
  b.mergeDays(a.state);
  assert.equal(b.state.dailyHistory.today, 86);
  a.mergeDays({ dailyReset: 1, dailyHistory: {} });
  a.mergeDays(b.state);
  assert.equal(a.state.dailyHistory.today, undefined);
});

test('自动评分后微调仅计一次，撤销恢复难词和连胜', () => {
  const ctx = device('desktop');
  Object.assign(ctx.state, { view: 'vocab', currentWord: { id: 'word' }, combo: 3,
    srs: {}, srsTimes: {}, hardIds: [], requeueIds: [], undoStack: [] });
  Object.assign(ctx, { DAY_MS: 86400000, $: () => ({}), document: { querySelectorAll: () => [] },
    saveState() {}, updateUndoButton() {}, updateWordActionChips() {}, getStageLabel() {},
    loadWord() {}, revealWordDetails() {}, showToast() {}, clearTimeout() {}, setTimeout() {} });
  functions('pushUndoSnapshot beginAttempt restoreMembership addHardWord computeNextSrs applySrsGrade undoLastWordAction formatIntervalLabel', ctx);
  ctx.beginAttempt();
  ctx.state.combo = 0;
  ctx.applySrsGrade('word', 1, false);
  ctx.applySrsGrade('word', 3, true);
  assert.equal(ctx.state.dailyHistory.today, 8);
  assert.equal(ctx.state.srs.word.reps, 1);
  assert.equal(ctx.state.srs.word.interval, 1);
  assert.equal(ctx.state.hardIds.length, 0);
  ctx.undoLastWordAction();
  assert.equal(ctx.state.combo, 3);
  assert.equal(ctx.state.dailyHistory.today, 7);
  assert.equal(ctx.state.srs.word, undefined);
});

test('较新的遗忘记录优先于旧的高熟练度，撤销后不会被旧存档恢复', () => {
  const ctx = device('desktop');
  Object.assign(ctx.state, { srs: { w: { reps: 5, lastReviewed: 10 } }, srsTimes: {}, undoStack: [],
    notes: { w: '本机新笔记' }, noteTimes: { w: 25 } });
  Object.assign(ctx, { saveState() {}, saveOnlinePack() {} });
  functions('applyImportedPayload', ctx);
  ctx.applyImportedPayload({ srs: { w: { reps: 0, lastReviewed: 20, dueAt: 30 } }, notes: { w: '旧笔记' } });
  assert.equal(ctx.state.srs.w.reps, 0);
  assert.equal(ctx.state.notes.w, '本机新笔记');
  ctx.applyImportedPayload({ srsTimes: { w: 40 } });
  ctx.applyImportedPayload({ srs: { w: { reps: 5, lastReviewed: 10 } } });
  assert.equal(ctx.state.srs.w, undefined);
});

test('四六级词库和内置专项练习的完整性',()=>{
  const window={};
  for (const file of ['data.js','packs/cet4-full.js','packs/cet6-full.js'])
    vm.runInNewContext(fs.readFileSync(file,'utf8'),{window});
  for(const pack of [window.CET4_PACK,window.CET6_PACK]){
    assert.equal(pack.words.length,pack.count);
    assert.equal(new Set(pack.words.map(w=>w.i)).size,pack.count);
    assert.equal(new Set(pack.words.map(w=>w.w.trim().toLowerCase())).size,pack.count);
    for(const w of pack.words)assert.ok(w.m.trim() && w.w.trim() && !/[�\x00]/.test(w.w+w.m));
  }
  const {validListening,validCloze}=functions('validListening validCloze',{});
  for(const q of window.EnglishBank.CET4_LISTENING){
    assert.ok(validListening(q));
    assert.ok(!validListening({...q,questions:q.questions.map(x=>({...x,answer:4}))}));
  }
  for(const q of window.EnglishBank.CET4_CLOZE){
    assert.equal(q.segments.length,q.answers.length+1);
    assert.equal(new Set(q.answers).size,q.answers.length);
    assert.ok(q.answers.every(k=>q.wordBank.some(b=>b.key===k)));
    if(q.answers.length===6)assert.ok(validCloze(q));
  }
});
test('小题库不重复、不跨范围组卷，没有口语题时混合组卷不崩溃',()=>{
  const words=['one','two','three','four','ONE'].map((word,id)=>({id:String(id),word,meaning:word}));
  const ctx=functions('sampleRandom formatPosMeaning distinctMeanings buildQuizQuestions',{
    window:{EnglishBank:{VOCAB_CATEGORIES:{}}},state:{hardIds:['0']},getAllWords:()=>words,getAllSpoken:()=>[]
  });
  for(const [scope,count] of [['hard',1],['mixed',4],['spoken',0],['cet4',0]]){
    const qs=ctx.buildQuizQuestions(scope,20);
    assert.equal(qs.length,count);
    assert.equal(new Set(qs.map(q=>q.audioText.toLowerCase())).size,count);
    for(const q of qs)assert.equal(q.options[q.correctIndex],q.audioText);
  }
});
