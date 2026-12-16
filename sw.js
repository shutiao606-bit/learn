// 离线缓存：网络优先，断网时用缓存。
// 改版本号可以让旧缓存失效（每次大改内容时 +1）。
const CACHE = 'learn-reader1-v15-finance';

const CORE = [
  './reader.html', './reader.css', './reader.js', './guides.js',
  './',
  './life.html', './life.js', './explore.js', './life.css', './lake.svg', './app-192.png', './app-512.png', './app-180.png',
  './assess.html', './assessbank.js', './diag.html', './glossary.html', './levels.html', './oral.html', './report.html', './weekly.html',
  './index.html', './daily-content.js', './daily.js', './daily.css', './journey.js', './journey.css', './try.html', './try.js', './map.js',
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
      return c.addAll(CORE);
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

  e.respondWith(
    fetch(req).then(function (res) {
      if (res && res.status === 200) {
        var copy = res.clone();
        caches.open(CACHE).then(function (c) { c.put(req, copy); });
      }
      return res;
    }).catch(function () {
      return caches.match(req).then(function (hit) {
        return hit || (req.mode === 'navigate' ? caches.match('./index.html') : Response.error());
      });
    })
  );
});
