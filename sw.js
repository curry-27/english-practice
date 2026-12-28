// 语境英语 · PWA 离线缓存服务 v7（异步秒开 + 原子离线全词库 + 联网后台静默更新，断网/飞行模式/弱网 100% 可用）
const CACHE_NAME = 'lexicon-english-pwa-v13';
const CORE_ASSETS = [
  './study.js',
  './study.css',
  './vendor/katex/auto-render.min.js',
  './vendor/katex/katex.min.css',
  './vendor/katex/katex.min.js',
  './vendor/katex/fonts/KaTeX_AMS-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Caligraphic-Bold.woff2',
  './vendor/katex/fonts/KaTeX_Caligraphic-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Fraktur-Bold.woff2',
  './vendor/katex/fonts/KaTeX_Fraktur-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Main-Bold.woff2',
  './vendor/katex/fonts/KaTeX_Main-BoldItalic.woff2',
  './vendor/katex/fonts/KaTeX_Main-Italic.woff2',
  './vendor/katex/fonts/KaTeX_Main-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Math-BoldItalic.woff2',
  './vendor/katex/fonts/KaTeX_Math-Italic.woff2',
  './vendor/katex/fonts/KaTeX_SansSerif-Bold.woff2',
  './vendor/katex/fonts/KaTeX_SansSerif-Italic.woff2',
  './vendor/katex/fonts/KaTeX_SansSerif-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Script-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size1-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size2-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size3-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Size4-Regular.woff2',
  './vendor/katex/fonts/KaTeX_Typewriter-Regular.woff2',
  './',
  './index.html',
  './styles.css',
  './data.js',
  './packs/cet4-full.js',
  './packs/cet6-full.js',
  './cloud_sync.js',
  './app.js',
  './remote_pack_sample.json',
  './app_icon.png',
  './app_icon_192.png',
  './manifest.json'
];

// 安装阶段：把应用本体 + 6,500+ 四六级词书一次性原子写入本机离线缓存
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME).then(async cache => {
      // 先缓存界面。词包与页面并行下载时，优先复用同一份 HTTP 缓存。
      const isPack = path => path.startsWith('./packs/');
      const shell = CORE_ASSETS.filter(path => !isPack(path));
      await cache.addAll(shell.map(path => new Request(path, {cache:'reload'})));
      await cache.addAll(CORE_ASSETS.filter(isPack).map(path => new Request(path, {cache:'default'})));
    }).then(() => self.skipWaiting())
  );
});

// 激活阶段：清理旧版本缓存并立刻接管所有打开页面
self.addEventListener('activate', event => {
  event.waitUntil(
    caches.keys().then(keys =>
      Promise.all(keys.filter(k => k.startsWith('lexicon-english-pwa-v') && k !== CACHE_NAME).map(k => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

function isCacheableHtmlOrAsset(resp, reqUrl) {
  if (!resp || resp.status !== 200) return false;
  // 防止校园网认证跳转页面覆盖 JS/JSON 资源
  const ct = (resp.headers.get('content-type') || '').toLowerCase();
  if (reqUrl.pathname.endsWith('.js') && ct.includes('text/html')) return false;
  if (reqUrl.pathname.endsWith('.json') && ct.includes('text/html')) return false;
  return true;
}

self.addEventListener('fetch', event => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);

  // 1. 字体 CDN：缓存优先
  if (url.hostname.includes('fonts.googleapis.com') || url.hostname.includes('fonts.gstatic.com')) {
    event.respondWith(
      caches.match(req).then(cached => {
        if (cached) return cached;
        return fetch(req).then(resp => {
          if (resp && resp.status === 200) {
            const copy = resp.clone();
            caches.open(CACHE_NAME).then(c => c.put(req, copy));
          }
          return resp;
        }).catch(() => cached || new Response('', { status: 200 }));
      })
    );
    return;
  }

  if (url.origin !== self.location.origin) return;

  // 2. 轻量在线扩充包（remote_pack_sample.json）：网络优先，失败或非 200 自动回退本地缓存
  if (url.pathname.endsWith('remote_pack_sample.json')) {
    event.respondWith(
      fetch(req)
        .then(resp => {
          if (!isCacheableHtmlOrAsset(resp, url)) throw new Error('non-200');
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put('./remote_pack_sample.json', copy));
          return resp;
        })
        .catch(() => caches.match('./remote_pack_sample.json', { ignoreSearch: true }))
    );
    return;
  }

  // 3. 应用本体 + 6,500+ 四六级词书（./packs/*.js）：
  //    本地缓存优先（1ms 秒开，断网/飞行模式/502/校园网均 100% 成功）+ 联网后台静默检查更新
  event.respondWith(
    caches.match(req, { ignoreSearch: true }).then(cached => {
      const bgUpdate = fetch(req)
        .then(resp => {
          if (!isCacheableHtmlOrAsset(resp, url)) throw new Error('non-200');
          const copy = resp.clone();
          caches.open(CACHE_NAME).then(c => c.put(req, copy));
          return resp;
        })
        .catch(() => null);

      if (cached) {
        event.waitUntil(bgUpdate);
        return cached;
      }

      return bgUpdate.then(netResp => {
        if (netResp) return netResp;
        if (req.mode === 'navigate') {
          return caches.match('./index.html');
        }
        return caches.match(req, { ignoreSearch: true });
      });
    })
  );
});
