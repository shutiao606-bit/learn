// 离线缓存：网络优先，断网时用缓存。
// 改版本号可以让旧缓存失效（每次大改内容时 +1）。
const CACHE = 'learn-reader1-v21-experience';
const PLAYER = 'maic-path.html';

const CORE = [
  './experience.html','./experience.css','./experience.js','./experience-store.js','./decision-cases.js',
  './evidence-lab.js','./evidence-lab.css','./atlas-paths.js',
  './atlas.html','./atlas.css','./atlas-store.js','./atlas.js','./world.js','./ai.js','./engineering.js','./life-additions.js',
  './classroom.html', './bench.html', './bench.css', './bench-engine.js', './bench-ui.js', './bench-page.js',
  './reader.html', './reader.css', './reader.js', './guides.js',
  './',
  './life.html', './life.js', './career.js', './job-fit.js', './pocket.js', './explore.js', './life.css', './lake.svg', './app-192.png', './app-512.png', './app-180.png',
  './assess.html', './assessbank.js', './diag.html', './glossary.html', './levels.html', './oral.html', './report.html', './weekly.html',
  './index.html', './daily-content.js', './daily-route.js', './daily-lab.js', './daily-guide.js', './daily-field.js', './daily.js', './daily.css', './journey.js', './journey.css', './try.html', './try.js', './map.js',
  './style.css', './home.css', './home.js', './checkpoints.js', './checkpoints.css', './coach.js', './ask.html', './flight.svg', './quizbank.js',
  './quiz.html', './exam.html', './exambank.js', './submit.js',
  './w1a.html', './w1.html', './w1b.html', './w1b2.html', './w1c.html', './w1d.html', './w1e.html', './w1z.html',
  './lessons.js', './lessons.css', './nav.js', './practice.js', './studio.html', './studio.css', './studio.js', './icon.svg', './review.html', './papers.html',
  './config.js',
  './net.js',
  './questions.js',
  './manifest.json'
];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) {
      return c.addAll(CORE.map(path=>new Request(new URL(path,self.location.href),{cache:'reload'})));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (k) {
        if (k.startsWith('learn-') && k !== CACHE) return caches.delete(k);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  var req = e.request;
  if (req.method !== 'GET') return;

  var url;
  try { url = new URL(req.url); } catch (err) { return; }
  // 只管本站静态资源；提交答案的接口一律走网络
  if (url.origin !== location.origin || !url.href.startsWith(self.registration.scope)) return;
  // 大课件只在第一次进入时下载，缓存完成后支持离线重开。
  if (url.href === new URL(PLAYER, self.registration.scope).href) {
    e.respondWith((async () => {
      const cache = await caches.open(CACHE).catch(()=>null);
      const hit = cache && await cache.match(req);
      if (hit) return hit;
      try {
        const res=await fetch(req);
        if (res.ok && cache) await cache.put(req,res.clone()).catch(()=>{});
        return res;
      } catch {
        return new Response('<html lang="zh-CN"><meta charset="utf-8"><p>这节课还没下载。联网后刷新一次，再试试离线播放。</p></html>',{headers:{'Content-Type':'text/html; charset=utf-8'}});
      }
    })());
    return;
  }

  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      const page=req.mode==='navigate' && url.pathname.endsWith('.html');
      return caches.open(CACHE).then(c=>c.match(req,{ignoreSearch:page})).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error());
      });
    })
  );
});
