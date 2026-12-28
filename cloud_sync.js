/* =========================================================================
   四科学习助手 · 通用三端私密云同步模块 (cloud_sync.js)
   适用：同济高数 / 语境英语 / C&C++排错 / 数据结构动画
   特性：
   1. 四个软件共用同一个 GitHub Secret Gist（内部拆 4 个独立 JSON 文件互不干扰）
   2. 免抄 Gist ID：新设备只需粘贴 1 串带 gist 权限的 Token，自动识别并绑定存档
   3. 离线防冲突双向合并：CRDT 设备增量计数器 + 增删时间戳合并（错题毕业/删除三端同步）
   4. iOS 桌面图标唤醒自动拉取（visibilitychange）+ 做题后 5 秒后台静默上传
   ========================================================================= */
(function (global) {
  'use strict';

  const SUITE_GH_KEY = 'curry_suite_gh_sync_v1';
  const LEGACY_EN_GH_KEY = 'lexicon_en_gh_sync_v1';
  const DEVICE_ID_KEY = 'curry_suite_device_id_v1';
  const KNOWN_SUITE_FILES = [
    'tongji-math-sync.json',
    'lexicon-english-sync.json',
    'cpp-drill-sync.json',
    'ds-algo-sync.json'
  ];

  function getDeviceId() {
    try {
      let id = localStorage.getItem(DEVICE_ID_KEY);
      if (!id) {
        id = 'dev_' + Math.random().toString(36).slice(2, 10) + '_' + Date.now().toString(36).slice(-4);
        localStorage.setItem(DEVICE_ID_KEY, id);
      }
      return id;
    } catch (_) {
      return 'dev_default';
    }
  }

  function loadAuthConfig() {
    let cfg = { token: '', gistId: '', autoSync: true };
    try {
      const raw = localStorage.getItem(SUITE_GH_KEY);
      if (raw) cfg = Object.assign(cfg, JSON.parse(raw));
    } catch (_) {}
    try {
      const enRaw = localStorage.getItem(LEGACY_EN_GH_KEY);
      if (enRaw) {
        const en = JSON.parse(enRaw);
        if (!cfg.token && en.token) cfg.token = String(en.token).trim();
        if (!cfg.gistId && en.gistId) cfg.gistId = String(en.gistId).trim();
      }
    } catch (_) {}
    return cfg;
  }

  function saveAuthConfig(cfg) {
    const clean = {
      token: String(cfg.token || '').trim(),
      gistId: String(cfg.gistId || '').trim(),
      autoSync: cfg.autoSync !== false
    };
    try {
      localStorage.setItem(SUITE_GH_KEY, JSON.stringify(clean));
      localStorage.setItem(LEGACY_EN_GH_KEY, JSON.stringify({ token: clean.token, gistId: clean.gistId }));
    } catch (_) {}
    // 同步刷新英语软件原有设置框（如果存在）
    const auto = document.getElementById('chkGhAutoSync');
    if (auto) auto.checked = clean.autoSync;
    const enTok = document.getElementById('ghTokenInput');
    const enGist = document.getElementById('ghGistIdInput');
    if (enTok && clean.token) enTok.value = clean.token;
    if (enGist && clean.gistId) enGist.value = clean.gistId;
    return clean;
  }

  function loadAppMeta(appId) {
    const key = 'curry_suite_meta_' + appId;
    try {
      const raw = localStorage.getItem(key);
      if (raw) return JSON.parse(raw);
    } catch (_) {}
    return { counters: {}, lists: {}, lastSyncAt: 0 };
  }

  function saveAppMeta(appId, meta) {
    localStorage.setItem('curry_suite_meta_' + appId, JSON.stringify(meta));
  }

  // ==================== CRDT 无冲突计数器与增删列表合并工具 ====================
  function prepareLocalCounter(meta, name, currentVal) {
    const devId = getDeviceId();
    const num = Math.max(0, Number(currentVal) || 0);
    if (!meta.counters[name]) {
      meta.counters[name] = { resetAt: 0, lastKnown: num, devs: {} };
      meta.counters[name].devs[devId] = num;
    } else {
      const c = meta.counters[name];
      if (!c.devs) c.devs = {};
      if (num === 0 && c.lastKnown > 0) {
        // 用户点击了“清空统计”
        c.resetAt = Date.now();
        c.devs = {};
        c.devs[devId] = 0;
        c.lastKnown = 0;
      } else {
        const delta = Math.max(0, num - (Number(c.lastKnown) || 0));
        c.devs[devId] = (Number(c.devs[devId]) || 0) + delta;
        c.lastKnown = num;
      }
    }
    return { resetAt: meta.counters[name].resetAt || 0, devs: Object.assign({}, meta.counters[name].devs) };
  }

  function mergeCounter(meta, name, currentVal, remoteCounter, remoteRawFallback) {
    const localC = prepareLocalCounter(meta, name, currentVal);
    if (!remoteCounter || typeof remoteCounter !== 'object' || !remoteCounter.devs) {
      const mergedFallback = Math.max(Number(currentVal) || 0, Number(remoteRawFallback) || 0);
      const devId = getDeviceId();
      if (mergedFallback > localC.devs[devId]) {
        meta.counters[name].devs[devId] = mergedFallback;
      }
      meta.counters[name].lastKnown = mergedFallback;
      return mergedFallback;
    }

    const rReset = Number(remoteCounter.resetAt) || 0;
    const lReset = Number(localC.resetAt) || 0;
    let mergedDevs = {};
    let finalReset = Math.max(lReset, rReset);

    if (rReset > lReset + 500) {
      mergedDevs = Object.assign({}, remoteCounter.devs);
    } else if (lReset > rReset + 500) {
      mergedDevs = Object.assign({}, localC.devs);
    } else {
      const allDevs = new Set(Object.keys(localC.devs).concat(Object.keys(remoteCounter.devs)));
      allDevs.forEach(d => {
        mergedDevs[d] = Math.max(Number(localC.devs[d]) || 0, Number(remoteCounter.devs[d]) || 0);
      });
    }

    let sum = 0;
    Object.keys(mergedDevs).forEach(d => { sum += Math.max(0, Number(mergedDevs[d]) || 0); });
    meta.counters[name] = { resetAt: finalReset, lastKnown: sum, devs: mergedDevs };
    return sum;
  }

  function prepareLocalListTrack(meta, slot, currentItems, getId) {
    if (!meta.lists[slot]) {
      meta.lists[slot] = { inited: false, prev: [], added: {}, removed: {} };
    }
    const tr = meta.lists[slot];
    const now = Date.now();
    const curIds = (currentItems || []).map(getId).filter(Boolean);
    const prevSet = new Set(tr.prev || []);
    const curSet = new Set(curIds);

    curIds.forEach(id => {
      if (!prevSet.has(id)) {
        tr.added[id] = tr.inited ? now : (tr.added[id] || 1);
      } else if (!tr.added[id]) {
        tr.added[id] = 1;
      }
    });

    if (tr.inited) {
      (tr.prev || []).forEach(id => {
        if (!curSet.has(id)) {
          tr.removed[id] = now;
        }
      });
    }

    tr.prev = curIds;
    tr.inited = true;
    return { added: Object.assign({}, tr.added), removed: Object.assign({}, tr.removed) };
  }

  function mergeTrackedList(meta, slot, localItems, remoteItems, remoteTrack, getId) {
    const localTr = prepareLocalListTrack(meta, slot, localItems, getId);
    const rAdded = (remoteTrack && remoteTrack.added) || {};
    const rRemoved = (remoteTrack && remoteTrack.removed) || {};

    const mergedAdded = {};
    const mergedRemoved = {};
    new Set(Object.keys(localTr.added).concat(Object.keys(rAdded))).forEach(id => {
      mergedAdded[id] = Math.max(Number(localTr.added[id]) || 0, Number(rAdded[id]) || 0);
    });
    new Set(Object.keys(localTr.removed).concat(Object.keys(rRemoved))).forEach(id => {
      mergedRemoved[id] = Math.max(Number(localTr.removed[id]) || 0, Number(rRemoved[id]) || 0);
    });

    const seen = new Set();
    const combined = [];
    (localItems || []).concat(remoteItems || []).forEach(item => {
      const id = getId(item);
      if (!id || seen.has(id)) return;
      seen.add(id);
      const addTs = Number(mergedAdded[id]) || 1;
      const remTs = Number(mergedRemoved[id]) || 0;
      if (addTs > remTs) {
        combined.push(item);
        if (!mergedAdded[id]) mergedAdded[id] = 1;
      }
    });

    meta.lists[slot] = {
      inited: true,
      prev: combined.map(getId),
      added: mergedAdded,
      removed: mergedRemoved
    };
    return combined;
  }

  // ==================== GitHub Gist API 通信 ====================
  async function ghFetch(url, token, options) {
    const headers = Object.assign({
      Accept: 'application/vnd.github+json',
      Authorization: 'Bearer ' + token
    }, (options && options.headers) || {});
    const resp = await fetch(url, Object.assign({}, options || {}, {
      headers, signal: global.AbortSignal?.timeout?.(25000)
    }));
    return resp;
  }

  async function discoverSuiteGist(token) {
    const resp = await ghFetch('https://api.github.com/gists?per_page=50&_t=' + Date.now(), token);
    if (!resp.ok) {
      if (resp.status === 401 || resp.status === 403) {
        throw new Error('Token 无效或未勾选 gist 权限 (HTTP ' + resp.status + ')');
      }
      throw new Error('连接 GitHub 失败 (HTTP ' + resp.status + ')');
    }
    const list = await resp.json();
    if (!Array.isArray(list)) throw new Error('存档列表格式异常，已暂停写入');
    // 优先找已包含四科任一存档文件的 Gist
    for (const g of list) {
      const files = g && g.files ? Object.keys(g.files) : [];
      if (!g.public && files.some(fn => KNOWN_SUITE_FILES.includes(fn))) {
        return g.id;
      }
    }
    return '';
  }

  // ==================== 核心同步状态机 ====================
  const runtime = {
    adapter: null,
    syncing: false,
    applyingRemote: false,
    debounceTimer: null,
    dirty: false,
    queued: false,
    lastPullTime: 0
  };

  function updateTopButtonStatus(stateText, ok) {
    const btn = document.getElementById('btnSuiteCloudSync');
    if (!btn) return;
    btn.textContent = stateText || '☁️ 云同步';
    if (ok === true) {
      btn.style.borderColor = '#10b981';
    } else if (ok === false) {
      btn.style.borderColor = '#ef4444';
    } else {
      btn.style.borderColor = '';
    }
  }

  function setModalLog(msg, isError) {
    const el = document.getElementById('suiteSyncLog');
    if (el) {
      el.textContent = msg;
      el.style.color = isError ? '#ef4444' : '#0d9488';
    }
    const enLog = document.getElementById('ghSyncLog');
    if (enLog) enLog.textContent = msg;
  }

  async function runTwoWaySync(opts) {
    const { silent = false, mode = 'both' } = opts || {};
    const adapter = runtime.adapter;
    if (!adapter) return;
    if (runtime.syncing) {
      if (mode === 'both') runtime.queued = true;
      if (!silent) setModalLog('正在同步，请稍后检查同步结果');
      return;
    }

    const auth = loadAuthConfig();
    const tokInput = document.getElementById('suiteGhToken');
    const gistInput = document.getElementById('suiteGhGistId');
    const autoInput = document.getElementById('suiteGhAuto');

    const token = silent || opts?.saved ? auth.token : ((tokInput && tokInput.value.trim()) || auth.token || '').trim();
    let gistId = silent || opts?.saved ? auth.gistId : ((gistInput && gistInput.value.trim()) || auth.gistId || '').trim();
    const autoSync = !silent && !opts?.saved && autoInput ? autoInput.checked : auth.autoSync !== false;

    if (silent && autoSync === false) return;
    if (!token) {
      if (!silent) setModalLog('请先粘贴你在 GitHub 生成的 ghp_... 同步口令', true);
      return;
    }
    if (!navigator.onLine) {
      if (!silent) setModalLog('当前设备处于离线状态，刷题进度已保存在本机，联网后会自动合并同步。', true);
      return;
    }

    runtime.syncing = true;
    updateTopButtonStatus('☁️ 同步中...');
    if (!silent) setModalLog('正在连接 GitHub 私密云存档...', false);

    try {
      // 1. 若无 Gist ID，自动在账号下搜索四科共享存档
      if (!gistId) {
        gistId = await discoverSuiteGist(token);
      }

      let gistData = null;
      if (gistId) {
        const getResp = await ghFetch('https://api.github.com/gists/' + encodeURIComponent(gistId) + '?_t=' + Date.now(), token);
        if (getResp.status === 404) {
          throw new Error('原存档暂不可读，请检查账号、权限与 Gist ID。已保留原配置并暂停写入');
        } else if (!getResp.ok) {
          throw new Error('读取云存档失败 (HTTP ' + getResp.status + ')');
        } else {
          gistData = await getResp.json();
        }
      }

      if (gistData && (!gistData.files || gistData.truncated)) throw new Error('存档列表不完整，已暂停写入');
      if (mode === 'pull-only' && !gistData?.files?.[adapter.fileName]) throw new Error('未找到本科目存档');
      if (gistData?.public) throw new Error('请选择非公开的 Gist 存档');
      const meta = loadAppMeta(adapter.appId);

      // 2. 拉取并智能合并云端该科目的存档
      if (mode !== 'push-only' && gistData && gistData.files && gistData.files[adapter.fileName]) {
        let rawContent = gistData.files[adapter.fileName].content;
        if (gistData.files[adapter.fileName].truncated) {
          if (!gistData.files[adapter.fileName].raw_url) throw new Error('存档被截断，已暂停写入');
          const rawResp = await fetch(gistData.files[adapter.fileName].raw_url, { signal: global.AbortSignal?.timeout?.(25000) });
          if (!rawResp.ok) throw new Error('存档下载不完整，已暂停写入');
          rawContent = await rawResp.text();
        }
        if (!rawContent) throw new Error('存档内容为空，已暂停写入');
        if (rawContent) {
          const remoteObj = JSON.parse(rawContent);
          if (!remoteObj || typeof remoteObj !== 'object' || Array.isArray(remoteObj)) throw new Error('存档格式不正确');
          runtime.applyingRemote = true;
          try {
            // 两台设备恰好同时写入时，下一轮检测本机未被远端包含的修改，再合并上传。
            const revisions = remoteObj._revisions || {};
            const mine = getDeviceId();
            if (silent && mode === 'pull-only' && (meta.revisions?.[mine] || 0) > (revisions[mine] || 0)) {
              runtime.queued = true;
            }
            meta.revisions ||= {};
            for (const [id, revision] of Object.entries(revisions)) {
              meta.revisions[id] = Math.max(meta.revisions[id] || 0, Number(revision) || 0);
            }
            adapter.importAndMerge(remoteObj, meta, SuiteSyncHelpers);
            window.Study?.importLog(remoteObj.studyLog);
            saveAppMeta(adapter.appId, meta);
          } finally {
            runtime.applyingRemote = false;
          }
        }
      }

      // 3. 导出合并后的最新本机数据并写回 Gist（不影响其他 3 科的文件）
      if (mode !== 'pull-only') {
        runtime.dirty = false;
        const payloadObj = adapter.exportPayload(meta, SuiteSyncHelpers);
        if (window.Study) payloadObj.studyLog = window.Study.exportLog();
        payloadObj._syncedAt = new Date().toISOString();
        payloadObj._deviceId = getDeviceId();
        meta.revisions ||= {};
        const id = payloadObj._deviceId;
        meta.revisions[id] = (meta.revisions[id] || 0) + 1;
        payloadObj._revisions = meta.revisions;

        const body = {
          description: '四科学习助手 · 三端云同步私密存档 (高数 / 英语 / C++ / 数据结构)',
          public: false,
          files: {}
        };
        body.files[adapter.fileName] = { content: JSON.stringify(payloadObj) };

        const writeUrl = gistId
          ? 'https://api.github.com/gists/' + encodeURIComponent(gistId)
          : 'https://api.github.com/gists';
        const writeResp = await ghFetch(writeUrl, token, {
          method: gistId ? 'PATCH' : 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(body)
        });
        if (!writeResp.ok) {
          const errTxt = await writeResp.text().catch(() => '');
          throw new Error('写入云存档失败 (HTTP ' + writeResp.status + ') ' + errTxt.slice(0, 80));
        }
        const savedGist = await writeResp.json();
        if (savedGist && savedGist.id) gistId = savedGist.id;
      }

      meta.lastSyncAt = Date.now();
      saveAppMeta(adapter.appId, meta);
      if (!gistId) throw new Error('尚未找到云存档，请先在已有进度的设备上保存并立即同步');
      const latest = loadAuthConfig();
      if (latest.token === auth.token && latest.gistId === auth.gistId && latest.autoSync === auth.autoSync) {
        if (!silent || auth.gistId !== gistId) saveAuthConfig({ token, gistId, autoSync });
      }
      if (gistInput && !silent) gistInput.value = gistId;

      runtime.lastPullTime = Date.now();
      if (adapter.openHub) window.dispatchEvent(new Event('suite-sync-ready'));
      const tStr = new Date().toLocaleTimeString('zh-CN', { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      updateTopButtonStatus(runtime.dirty || runtime.queued ? '☁️ 待同步' : '☁️ 已同步', true);
      setModalLog(`✓ 同步成功（${tStr}）· 四科共享存档 ID: ${gistId ? gistId.slice(0, 10) + '...' : '已绑定'}`, false);
    } catch (err) {
      if (mode !== 'pull-only') runtime.dirty = true;
      updateTopButtonStatus('☁️ 同步异常', false);
      setModalLog('✘ ' + (err && err.message ? err.message : '网络异常，请检查网络'), true);
    } finally {
      runtime.syncing = false;
      if (runtime.queued) {
        runtime.queued = false;
        clearTimeout(runtime.debounceTimer);
        runtime.debounceTimer = setTimeout(() => runTwoWaySync({ silent: true, mode: 'both' }), 500);
      }
    }
  }

  const SuiteSyncHelpers = {
    prepareLocalCounter,
    mergeCounter,
    prepareLocalListTrack,
    mergeTrackedList
  };

  // ==================== 注入统一顶部按钮与弹窗 UI ====================
  function injectSyncUI(adapter) {
    if (document.getElementById('suiteSyncModal')) return;

    const style = document.createElement('style');
    style.textContent = `
      .suite-sync-backdrop {
        position: fixed; inset: 0; background: rgba(15, 23, 42, 0.56);
        z-index: 9999; display: flex; align-items: center; justify-content: center; padding: 14px;
      }
      .suite-sync-backdrop.hidden { display: none !important; }
      .suite-sync-box {
        width: 100%; max-width: 480px; background: var(--surface, #ffffff); color: var(--text, #0f172a);
        border: 1px solid var(--border, #e2e8f0); border-radius: 16px; padding: 18px;
        box-shadow: 0 14px 36px rgba(0, 0, 0, 0.28); font-family: inherit;
      }
      .suite-sync-head { display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px; }
      .suite-sync-head h3 { margin: 0; font-size: 16.5px; font-weight: 700; }
      .suite-sync-close {
        border: 1px solid var(--border, #cbd5e1); background: transparent; color: inherit;
        border-radius: 8px; padding: 4px 10px; cursor: pointer; font-size: 13px; font-weight: 600;
      }
      .suite-sync-desc { font-size: 12.5px; color: var(--muted, #64748b); margin: 0 0 12px; line-height: 1.5; }
      .suite-sync-field { display: flex; flex-direction: column; gap: 4px; margin-bottom: 10px; }
      .suite-sync-field label { font-size: 12px; font-weight: 600; color: var(--muted, #64748b); }
      .suite-sync-row { display: flex; gap: 6px; }
      .suite-sync-field input[type="password"], .suite-sync-field input[type="text"] {
        flex: 1; width: 100%; padding: 8px 10px; border-radius: 9px; font-size: 13.5px;
        border: 1px solid var(--border, #cbd5e1); background: var(--surface-2, #f8fafc); color: var(--text, #0f172a);
      }
      .suite-sync-check {
        display: flex; align-items: center; gap: 7px; font-size: 12.5px; margin: 8px 0 12px; cursor: pointer;
      }
      .suite-sync-actions { display: flex; gap: 8px; flex-wrap: wrap; }
      .suite-btn-main {
        flex: 1 1 100%; padding: 10px 14px; border: none; border-radius: 10px; cursor: pointer;
        background: linear-gradient(135deg, #0d9488, #2563eb); color: #fff; font-weight: 700; font-size: 13.5px;
      }
      .suite-btn-sub {
        flex: 1; padding: 8px 10px; border-radius: 9px; cursor: pointer; font-size: 12.5px; font-weight: 600;
        border: 1px solid var(--border, #cbd5e1); background: var(--surface-2, #f8fafc); color: var(--text, #0f172a);
      }
      .suite-sync-log {
        margin-top: 10px; padding: 8px 10px; border-radius: 9px; font-size: 12px; font-weight: 600;
        background: var(--surface-2, #f1f5f9); word-break: break-all; line-height: 1.45;
      }
    `;
    document.head.appendChild(style);

    // 往顶部工具栏插入「☁️ 云同步」按钮
    const navBar = document.querySelector('.nav-utils, .topbar-actions');
    if (navBar) {
      const themeBtn = document.getElementById('btnThemeToggle');
      const btn = document.createElement('button');
      btn.id = 'btnSuiteCloudSync';
      btn.type = 'button';
      btn.className = themeBtn ? themeBtn.className : 'util-btn';
      btn.title = '三端私密云同步（高数 / 英语 / C++ / 数据结构共用同一口令）';
      const auth = loadAuthConfig();
      btn.textContent = auth.token ? '☁️ 已配同步' : '☁️ 云同步';
      if (themeBtn) navBar.insertBefore(btn, themeBtn);
      else navBar.appendChild(btn);
      btn.addEventListener('click', openModal);
    }

    const modal = document.createElement('div');
    modal.id = 'suiteSyncModal';
    modal.className = 'suite-sync-backdrop hidden';
    modal.innerHTML = `
      <div class="suite-sync-box" role="dialog" aria-label="三端云同步设置">
        <div class="suite-sync-head">
          <h3>☁️ 四科三端私密云同步</h3>
          <button type="button" class="suite-sync-close" id="btnSuiteSyncClose">关闭 ✕</button>
        </div>
        <p class="suite-sync-desc">
          当前软件：<strong>${adapter.appName}</strong>（云端文件 <code>${adapter.fileName}</code>）<br/>
          高数、英语、C/C++、数据结构共用同一串 GitHub 口令（仅需 <code>gist</code> 权限）。新设备只粘口令即可自动识别存档，离线刷题联网后自动双向合并。
        </p>
        <div class="suite-sync-field">
          <label for="suiteGhToken">GitHub 同步口令 (Token，仅保存在本机)</label>
          <div class="suite-sync-row">
            <input type="password" id="suiteGhToken" placeholder="ghp_xxxxxxxxxxxxxxxxxxxx" autocomplete="off" />
            <button type="button" class="suite-sync-close" id="btnSuiteToggleTok">显示</button>
          </div>
        </div>
        <div class="suite-sync-field">
          <label for="suiteGhGistId">共享存档 Gist ID（留空自动查找/自动创建）</label>
          <input type="text" id="suiteGhGistId" placeholder="无需手填，首次同步自动绑定" autocomplete="off" />
        </div>
        <label class="suite-sync-check">
          <input type="checkbox" id="suiteGhAuto" checked />
          <span>开启全自动同步（打开软件自动拉取，刷题后自动静默上传）</span>
        </label>
        <div class="suite-sync-actions">
          <button type="button" class="suite-btn-main" id="btnSuiteSyncBoth">💾 保存并立即同步（双向智能合并）</button>
          <button type="button" class="suite-btn-sub" id="btnSuitePullOnly">⬇ 仅拉取云端</button>
          <button type="button" class="suite-btn-sub" id="btnSuitePushOnly">⬆ 仅上传本机</button>
        </div>
        <div class="suite-sync-log" id="suiteSyncLog">准备就绪：填入 Token 点上方按钮即可打通两部手机与电脑。</div>
      </div>
    `;
    document.body.appendChild(modal);

    document.getElementById('btnSuiteSyncClose').onclick = () => modal.classList.add('hidden');
    modal.addEventListener('click', e => { if (e.target === modal) modal.classList.add('hidden'); });
    document.getElementById('btnSuiteToggleTok').onclick = () => {
      const inp = document.getElementById('suiteGhToken');
      const isPwd = inp.type === 'password';
      inp.type = isPwd ? 'text' : 'password';
      document.getElementById('btnSuiteToggleTok').textContent = isPwd ? '隐藏' : '显示';
    };
    document.getElementById('btnSuiteSyncBoth').onclick = () => runTwoWaySync({ silent: false, mode: 'both' });
    document.getElementById('btnSuitePullOnly').onclick = () => runTwoWaySync({ silent: false, mode: 'pull-only' });
    document.getElementById('btnSuitePushOnly').onclick = () => runTwoWaySync({ silent: false, mode: 'push-only' });
  }

  function openModal() {
    const auth = loadAuthConfig();
    const modal = document.getElementById('suiteSyncModal');
    if (!modal) return;
    document.getElementById('suiteGhToken').value = auth.token || '';
    document.getElementById('suiteGhGistId').value = auth.gistId || '';
    document.getElementById('suiteGhAuto').checked = auth.autoSync !== false;
    modal.classList.remove('hidden');
  }

  // ==================== 对外注册接口 ====================
  // A hub link is handled once. A late pull must never replace an answer in progress.
  function enterHubSession(adapter) {
    if (!['#hub-due','#hub-practice'].includes(location.hash) || !adapter.openHub) return;
    const due = location.hash === '#hub-due';
    const bar = document.createElement('div');
    bar.style.cssText = 'display:flex;align-items:center;gap:12px;justify-content:center;padding:9px 12px;background:#104b42;color:#fff;font:14px/1.5 system-ui,sans-serif;flex-wrap:wrap';
    const back = document.createElement('a');
    back.href = '/study-hub/';
    back.textContent = '← 学习中心';
    back.style.cssText = 'color:#ffe1a2;font-weight:bold;text-decoration:none;padding:3px 7px';
    const note = document.createElement('span');
    bar.append(back,note);
    document.body.prepend(bar);
    let started = false;
    function open() {
      if (started) return;
      if (adapter.openHub(due)) {
        started = true;
        note.textContent = due ? '到期复习' : '今日练习';
      } else note.textContent = '暂未找到到期内容，可先自由练习';
    }
    const cfg = loadAuthConfig();
    const online = () => navigator.onLine && cfg.token && cfg.autoSync !== false;
    open();
    if (!started && online()) {
      note.textContent = '正在读取到期记录…';
      const cancel = () => { if (!started) { started=true; note.textContent='自主练习'; } };
      document.addEventListener('pointerdown',cancel,{once:true});
      document.addEventListener('keydown',cancel,{once:true});
      window.addEventListener('suite-sync-ready',open,{once:true});
      setTimeout(cancel,15000);
    }
    back.onclick = async e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || !online() || (!runtime.dirty && !runtime.syncing)) return;
      e.preventDefault();
      if (back.dataset.waiting) return;
      back.dataset.waiting='1';
      note.textContent='正在同步进度…';
      const until = Date.now()+12000;
      const pause = () => new Promise(resolve=>setTimeout(resolve,100));
      while (runtime.syncing && Date.now()<until) await pause();
      if (!runtime.syncing && runtime.dirty && Date.now()<until) {
        clearTimeout(runtime.debounceTimer);
        await Promise.race([runTwoWaySync({silent:true,mode:'both'}),new Promise(resolve=>setTimeout(resolve,until-Date.now()))]);
      }
      if (runtime.dirty || runtime.syncing) {
        note.textContent='已存本机，云同步未完成。再点一次返回';
        back.onclick=null;
        return;
      }
      location.assign(back.href);
    };
  }

  const SuiteCloudSync = {
    getDeviceId,
    register(adapter) {
      runtime.adapter = adapter;
      const boot = () => {
        injectSyncUI(adapter);
        if (adapter.openHub) setTimeout(() => enterHubSession(adapter), 0);
        const auth = loadAuthConfig();
        if (auth.token && auth.autoSync !== false && navigator.onLine) {
          setTimeout(() => runTwoWaySync({ silent: true, mode: 'both' }), 600);
        }
      };
      if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', boot);
      } else {
        boot();
      }

      // 两端同时打开时定期读取远端。只有本机有待上传的变更才写入。
      setInterval(() => {
        const auth = loadAuthConfig();
        if (document.visibilityState !== 'visible' || !navigator.onLine || !auth.token ||
            auth.autoSync === false || runtime.syncing || Date.now() - runtime.lastPullTime < 30000) return;
        runTwoWaySync({ silent: true, mode: runtime.dirty ? 'both' : 'pull-only' });
      }, 60000);

      // iPhone 桌面图标从后台切回前台 / 断网恢复联网时，自动拉取合并其他设备的新进度
      document.addEventListener('visibilitychange', () => {
        if (document.visibilityState === 'hidden' && runtime.dirty && navigator.onLine) {
          clearTimeout(runtime.debounceTimer);
          runTwoWaySync({ silent: true, mode: 'both' });
        }
        if (document.visibilityState === 'visible' && navigator.onLine) {
          const auth = loadAuthConfig();
          if (auth.token && auth.autoSync !== false && (runtime.dirty || Date.now() - runtime.lastPullTime > 3000)) {
            runTwoWaySync({ silent: true, mode: 'both' });
          }
        }
      });
      window.addEventListener('online', () => {
        const auth = loadAuthConfig();
        if (auth.token && auth.autoSync !== false) {
          runTwoWaySync({ silent: true, mode: 'both' });
        }
      });
    },

    notifyLocalChange() {
      if (runtime.applyingRemote) return;
      const auth = loadAuthConfig();
      if (!auth.token || auth.autoSync === false) return;
      runtime.dirty = true;
      updateTopButtonStatus('☁️ 待同步');
      if (!navigator.onLine) return;
      clearTimeout(runtime.debounceTimer);
      runtime.debounceTimer = setTimeout(() => {
        runTwoWaySync({ silent: true, mode: 'both' });
      }, 4500);
    },

    openModal,
    loadAuthConfig,
    saveAuthConfig,
    syncSaved: (mode = 'both') => runTwoWaySync({ saved: true, mode }),
    syncNow: () => runTwoWaySync({ silent: false, mode: 'both' })
  };

  global.SuiteCloudSync = SuiteCloudSync;
})(window);
