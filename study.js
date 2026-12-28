// Shared practice log. Only short, structured events are synced, never prompts or credentials.
(function () {
  'use strict';
  const app = document.currentScript.dataset.subject;
  const key = 'study_events_v1_' + app;
  const reasons = {
    math: ['公式忘记','方法选错','计算失误','遗漏条件','步骤不全'],
    cpp: ['语法规则','指针与内存','边界条件','执行顺序','审题失误'],
    'ds-algo': ['概念混淆','步骤推演','边界条件','复杂度','审题失误'],
    english: ['词义混淆','拼写错误','听辨困难','搭配不熟','记不起来']
  }[app];
  const limit = 600;
  // Keep three daily restore points locally, isolated from API and cloud settings.
  let savedDay='', busy=false;
  function getBackup() {
    const get=(k,fallback={})=>JSON.parse(localStorage.getItem(k)||'null') || fallback;
    const studyLog=events;
    switch(app) {
      case 'cpp': return {version:2,studyLog,state:get('cpp_drill_state_v1'),extraBank:get('cpp_drill_extra_bank_v1',[])};
      case 'math': return {...get('tongji_math_pro_state_v2'),studyLog,onlineBank:get('tongji_math_pro_online_bank_v2',[])};
      case 'ds-algo': return {...get('ds_anim_study_v1'),studyLog,aiCfg:undefined};
      case 'english': return {...get('lexicon_en_state_v1'),studyLog,onlinePack:get('lexicon_en_online_pack_v1',{})};
    }
  }
  function openDB() {
    return new Promise((resolve,reject)=>{
      const req=indexedDB.open('study_backups_'+app,1);
      req.onupgradeneeded=()=>req.result.createObjectStore('days');
      req.onerror=()=>reject(req.error);
      req.onsuccess=()=>resolve(req.result);
    });
  }
  async function snapshot() {
    const day=new Date().toLocaleDateString('sv-SE');
    if (savedDay===day || busy || !window.indexedDB) return;
    busy=true;
    let db;
    try {
      db=await openDB();
      const data=JSON.stringify(getBackup(), (k,v)=>/^(apiKey|token|aiCfg|password)$/i.test(k)?undefined:v);
      await new Promise((resolve,reject)=>{
        const tx=db.transaction('days','readwrite'), store=tx.objectStore('days');
        const keys=store.getAllKeys();
        keys.onsuccess=()=>{
          if (!keys.result.includes(day)) {
            store.put(data,day);
            for (const old of keys.result.slice(0,-2)) store.delete(old);
          }
        };
        tx.oncomplete=resolve;
        tx.onabort=()=>reject(tx.error);
      });
      savedDay=day;
      if (root?.querySelector('details').open) listBackups(root.querySelector('.study-backups'));
    } catch { warning='本机自动备份不可用，请手动导出'; }
    finally { db?.close(); busy=false; }
  }
  async function listBackups(el) {
    let db;
    try {
      db=await openDB();
      const req=db.transaction('days').objectStore('days').openCursor(null,'prev');
      el.replaceChildren();
      req.onsuccess=()=>{
        const cursor=req.result;
        if (!cursor) {
          if (!el.childElementCount) el.textContent='本机首次练习后生成备份';
          return;
        }
        const data=cursor.value, day=cursor.key;
        const link=document.createElement('a');
        link.href='#'; link.textContent='下载 '+day;
        link.onclick=e=>{
          e.preventDefault();
          const a=document.createElement('a');
          a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));
          a.download=app+'-'+day+'.json'; a.click();
          setTimeout(()=>URL.revokeObjectURL(a.href),30000);
        };
        el.append(link); cursor.continue();
      };
    } catch { el.textContent='无法读取本机备份'; }
    finally { db?.close(); }
  }

  function decode(buffer) {
    const b = new Uint8Array(buffer);
    const utf16 = b[0]===255 && b[1]===254 ? 'utf-16le' : b[0]===254 && b[1]===255 ? 'utf-16be' : '';
    let text;
    try { text = new TextDecoder(utf16 || 'utf-8', {fatal:true}).decode(b); }
    catch (e) {
      if (utf16 || (b[0]===239 && b[1]===187 && b[2]===191)) throw e;
      text = new TextDecoder('gb18030', {fatal:true}).decode(b);
    }
    if (/[\u0000\ufffd]|锟斤拷/.test(text)) throw Error('文件含已损坏的文字，请使用原始备份');
    return text;
  }
  function rich(el, raw) {
    el.replaceChildren();
    const input = String(raw ?? '').replace(/\r\n/g,'\n');
    for (const part of input.split(/(\x60{3}[^\n]*\n[\s\S]*?\x60{3}|\x60[^\n\x60]+\x60)/g)) {
      if (!part) continue;
      const block = part.startsWith('\x60\x60\x60');
      if (block || part.startsWith('\x60') && part.endsWith('\x60')) {
        const code = document.createElement(block ? 'pre' : 'code');
        code.textContent = block ? part.slice(part.indexOf('\n')+1,-3) : part.slice(1,-1);
        el.append(code);
        continue;
      }
      const span = document.createElement('span');
      // Preserve TeX commands inside delimiters and C/C++ escapes inside code.
      const clean = part.replace(/^#{1,6}[ \t]+/gm,'')
        .split(/(\$\$[\s\S]*?\$\$|\$[^$\n]+\$|\\\([\s\S]*?\\\)|\\\[[\s\S]*?\\\])/g)
        .map((t,i)=>i%2 ? t.replace(/\x0crac/g,'\\frac').replace(/\x08(eta|egin|inom)\b/g,'\\b$1')
          .replace(/\t(imes|heta|ext)\b/g,'\\t$1').replace(/\right\b/g,'\\right')
          : t.replace(/\\(times|leq?|geq?|neq?|rightarrow|to|div|infty|cdot|log|Theta|Omega)\b/g,
            (_,x)=>({times:'×',le:'≤',leq:'≤',ge:'≥',geq:'≥',ne:'≠',neq:'≠',rightarrow:'→',to:'→',div:'÷',infty:'∞',cdot:'·',log:'log',Theta:'Θ',Omega:'Ω'})[x]))
        .join('');
      clean.split(/\*\*([^\n*]+)\*\*/g).forEach((t,i)=>{
        if (i%2) { const b=document.createElement('strong'); b.textContent=t; span.append(b); }
        else span.append(t);
      });
      el.append(span);
      window.renderMathInElement?.(span,{delimiters:[
        {left:'$$',right:'$$',display:true},{left:'$',right:'$',display:false},
        {left:'\\(',right:'\\)',display:false},{left:'\\[',right:'\\]',display:true}
      ],throwOnError:false,trust:false,maxExpand:500,maxSize:12});
    }
    el.classList.add('study-rich');
  }
  function merge(...sets) {
    const map=new Map();
    for (const list of sets) if (Array.isArray(list)) for (const e of list) {
      if (!e || typeof e.id!=='string' || typeof e.q!=='string' || !Number.isFinite(e.at) || !Number.isFinite(e.edit)) continue;
      const old=map.get(e.id);
      if (!old || e.edit>old.edit || (e.edit===old.edit && JSON.stringify(e)>JSON.stringify(old))) map.set(e.id,e);
    }
    return [...map.values()].sort((a,b)=>b.at-a.at || b.id.localeCompare(a.id)).slice(0,limit);
  }
  function read() {
    try { return merge(JSON.parse(localStorage.getItem(key)||'[]')); } catch { return []; }
  }
  let hinted=false;
  let events=read(), current='', confidence='', last=null, root, warning='';
  function persist(other) {
    events=merge(events,read(),other);
    try { localStorage.setItem(key,JSON.stringify(events)); warning=''; }
    catch { warning='浏览器存储已满，本次记录仅在当前页面有效'; }
    draw();
  }
  function level(list) {
    let high=0, first, distinct=false;
    for (const e of [...list].reverse()) {
      if (e.deleted) continue;
      if (!e.ok || e.conf==='纯猜') { high=1; first=null; distinct=false; continue; }
      if (e.conf==='犹豫' || e.conf==='提示') { high=2; first=null; distinct=false; continue; }
      if (!first) first=e;
      if (e.q!==first.q || (app==='english' && e.mode!==first.mode && [e.mode,first.mode].includes('spell'))) distinct=true;
      high=distinct ? (e.at-first.at>=86400000 ? 5 : 4) : 3;
    }
    return high;
  }
  function draw() {
    if (!root) return;
    const group=events.filter(e=>!e.deleted && (e.group||e.q)===current);
    const n=level(group);
    root.querySelector('summary').textContent=['学习记录','待复习','需巩固','独立答对','通过变式','跨天掌握'][n];
    const visible=events.filter(e=>!e.deleted);
    const counts=reasons.map(r=>[r,visible.filter(e=>e.reason===r).length]).filter(x=>x[1]).sort((a,b)=>b[1]-a[1]);
    const stat=root.querySelector('.study-stat');
    stat.textContent='最近 '+visible.length+' 次练习 · 猜对 '+visible.filter(e=>e.ok&&e.conf==='纯猜').length+' 次\n'+
      (counts.map(([r,c])=>r+' '+c+' 次').join(' · ') || '答错后可标记原因')+
      '\n'+(app==='english'?'同一单词在拼写和另一模式中答对，隔至少 24 小时再成功可升至跨天掌握。':'用「举一反三」练不同题，距首次独立答对至少 24 小时再答对可升至跨天掌握。')+
      (group[0]?.reason ? '\n上次错因 · '+group[0].reason : '');
    root.querySelector('.study-info').textContent=warning || (last && !last.deleted && last.ok && ['提示','纯猜','犹豫'].includes(last.conf) ? '已安排巩固复习' : '');
    const select=root.querySelector('select');
    select.hidden=!last || last.deleted || (last.ok && !['纯猜','提示','犹豫'].includes(last.conf));
    select.value=last?.reason || '';
    root.querySelectorAll('button').forEach(b=>{
      b.setAttribute('aria-pressed', String(b.textContent===confidence));
      b.disabled=!!last;
    });
  }
  function start(q,anchor,exam=false) {
    if (!q) return;
    current=String(q.studyParent || q.id);
    confidence=''; hinted=false; last=null;
    if (!root) {
      root=document.createElement('div');
      root.className='study-bar';
      root.innerHTML='<details><summary></summary><div class="study-stat"></div><div class="study-backups"></div></details><div class="study-buttons" role="group" aria-label="答题把握，可不选"></div><select aria-label="标记错因"><option value="">标记错因</option></select><small class="study-info" role="status"></small>';
      root.querySelector('details').ontoggle=e=>{ if(e.target.open) listBackups(root.querySelector('.study-backups')); };
      for (const val of ['确定','犹豫','纯猜']) {
        const b=document.createElement('button'); b.type='button'; b.textContent=val;
        b.onclick=()=>{ confidence=confidence===val?'':val; draw(); };
        root.querySelector('.study-buttons').append(b);
      }
      const select=root.querySelector('select');
      reasons.forEach(r=>select.add(new Option(r,r)));
      select.onchange=()=>{
        if (!last) return;
        last.reason=select.value;
        last.edit=Math.max(Date.now(),last.edit+1);
        persist(); window.SuiteCloudSync?.notifyLocalChange?.();
      };
    }
    root.hidden=exam;
    document.getElementById(anchor)?.before(root);
    draw();
  }
  function record(q,ok,mode='',previous=null) {
    const now=Date.now(), id=previous || crypto.randomUUID?.() || now+'-'+Math.random();
    const old=events.find(e=>e.id===id);
    last={id,at:old?.at||now,edit:Math.max(now,(old?.edit||0)+1),q:String(q.id),group:current,mode,
      ok:!!ok,conf:hinted && confidence!=='纯猜'?'提示':confidence,reason:old?.reason||''};
    events.unshift(last);
    if (window.indexedDB) setTimeout(snapshot, 0);
    persist();
    return id;
  }
  function undo(id) {
    const e=events.find(r=>r.id===id);
    if (e) {e.deleted=true; e.edit=Math.max(e.edit+1,Date.now());persist();}
  }
  window.addEventListener?.('storage', e=>{ if (e.key===key) { events=merge(events,read()); draw(); } });
  // 同一标签页的临时试卷，仅存题目、选择、位置和截止时间，不写入云端。
  const exam = (() => {
    const name = 'study_exam_v1_' + app;
    let active, timer;
    function stop() {
      clearInterval(timer);
      active = null;
      try { sessionStorage.removeItem(name); } catch {}
    }
    function save() {
      if (!active) return;
      const { paper, deadline } = active;
      try { sessionStorage.setItem(name, JSON.stringify({ paper, deadline })); } catch {}
    }
    function tick() {
      if (!active) return;
      const { deadline, finish, label } = active;
      const left = Math.max(0, Math.ceil((deadline - Date.now()) / 1000));
      label.textContent = [Math.floor(left / 60), left % 60].map(n => String(n).padStart(2, '0')).join(':');
      if (!left) finish();
    }
    function run(paper, seconds, finish, deadline = Date.now() + seconds * 1000) {
      clearInterval(timer);
      const label = document.getElementById(app === 'english' ? 'quizTimer' : 'examTimer');
      active = { paper, deadline, finish, label };
      save();
      timer = setInterval(tick, 1000);
      tick();
    }
    function restore() {
      try {
        const saved = JSON.parse(sessionStorage.getItem(name));
        if (!saved || !Number.isFinite(saved.deadline)) return null;
        const p = saved.paper;
        const list = app === 'cpp' ? p.items : p.questions;
        const index = app === 'ds-algo' ? p.idx : p.index;
        if (!Array.isArray(list) || !list.length || !Number.isInteger(index) || !list[index] || p.finished) return null;
        if (app !== 'cpp' && (!Array.isArray(p.answers) || p.answers.length !== list.length)) return null;
        if (app === 'cpp' && !list.every(it => it?.q && Array.isArray(it.opts))) return null;
        if (app !== 'cpp' && !list.every(q => Array.isArray(q?.options))) return null;
        return saved;
      } catch { return null; }
    }
    function canAnswer() {
      if (!active) return false;
      if (Date.now() < active.deadline) return true;
      tick();
      return false;
    }
    document.addEventListener?.('visibilitychange', tick);
    window.addEventListener?.('pageshow', tick);
    return { run, save, stop, restore, canAnswer };
  })();
  window.Study={exam,hint(){if (!last) hinted=true;},variant(q,parent){return q && {...q,studyParent:parent.studyParent || parent.id};},start,record,undo,decode,rich,merge,level,get confidence(){return hinted && confidence!=='纯猜'?'提示':confidence;},
    exportLog:()=>events,importLog:persist};
})();
