(function () {
  if (window.__SISKEUDES_FIRE_HOOK__) return;
  window.__SISKEUDES_FIRE_HOOK__ = true;

  var style = document.createElement('style');
  style.textContent =
    '@keyframes skFireFlicker{0%,100%{transform:scale(1) rotate(-1deg);filter:brightness(1)}25%{transform:scale(1.06) rotate(1.5deg);filter:brightness(1.18)}50%{transform:scale(.97) rotate(-.8deg);filter:brightness(.95)}75%{transform:scale(1.04) rotate(1deg);filter:brightness(1.12)}}' +
    '@keyframes skFirePulse{0%,100%{opacity:.75}50%{opacity:1}}' +
    '@keyframes skBurnText{0%,100%{text-shadow:0 0 8px rgba(251,146,60,.9),0 -4px 16px rgba(239,68,68,.85);opacity:.95}50%{text-shadow:0 0 18px rgba(251,191,36,1),0 -8px 26px rgba(234,88,12,.95);opacity:.7}}' +
    '@keyframes skShimmer{0%{transform:translateX(-100%)}100%{transform:translateX(200%)}}' +
    '#sk-fire-overlay{position:fixed;inset:0;z-index:99999;display:flex;align-items:center;justify-content:center;overflow:hidden;transition:opacity .7s ease;background:radial-gradient(circle at 50% 85%,rgba(124,45,18,.92) 0%,rgba(28,10,5,.96) 55%,rgba(9,4,2,.98) 100%);font-family:system-ui,-apple-system,sans-serif}' +
    '#sk-fire-overlay.sk-fading{opacity:0;pointer-events:none}' +
    '#sk-fire-vignette{position:absolute;inset:0;pointer-events:none;animation:skFirePulse 1.8s ease-in-out infinite;box-shadow:inset 0 0 110px 28px rgba(234,88,12,.45),inset 0 -90px 120px rgba(220,38,38,.55)}' +
    '#sk-fire-card{position:relative;z-index:10;max-width:420px;width:calc(100% - 32px);text-align:center;padding:30px 24px;border-radius:24px;border:1px solid rgba(249,115,22,.45);background:rgba(0,0,0,.58);backdrop-filter:blur(10px);box-shadow:0 0 80px rgba(249,115,22,.45);color:#fff}' +
    '#sk-fire-badge{display:inline-flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:16px;background:linear-gradient(135deg,#fbbf24,#f97316,#dc2626);box-shadow:0 0 35px rgba(249,115,22,.85);font-size:30px;animation:skFireFlicker 1.2s ease-in-out infinite;margin-bottom:14px}' +
    '#sk-fire-sub{font-size:11px;font-weight:900;text-transform:uppercase;letter-spacing:.22em;color:rgba(252,211,77,.92);margin:0 0 8px}' +
    '#sk-fire-years{display:flex;align-items:center;justify-content:center;gap:12px;margin-bottom:14px}' +
    '#sk-fire-from{font-family:ui-monospace,monospace;font-size:28px;font-weight:900;color:#fdba74;animation:skBurnText 1.1s ease-in-out infinite;transition:all .7s ease}' +
    '#sk-fire-to{font-family:ui-monospace,monospace;font-size:34px;font-weight:900;color:#fef3c7;text-shadow:0 0 18px rgba(249,115,22,.85);transition:all .7s ease}' +
    '#sk-fire-status{font-size:12px;font-weight:600;color:rgba(255,237,213,.92);line-height:1.5;margin:0 0 16px}' +
    '#sk-fire-track{width:100%;height:10px;background:rgba(67,20,7,.9);border-radius:999px;overflow:hidden;border:1px solid rgba(249,115,22,.4);padding:2px;box-sizing:border-box}' +
    '#sk-fire-bar{height:100%;width:66%;border-radius:999px;background:linear-gradient(90deg,#dc2626,#f97316,#fcd34d);animation:skShimmer 1.4s ease-in-out infinite;transition:all .7s ease}';
  document.head.appendChild(style);

  var activeOverlay = null;
  var animId = null;
  var phase = 'burning';
  var minBurnUntil = 0;

  function startFireOverlay(fromYear, toYear) {
    if (activeOverlay) return;
    phase = 'burning';
    minBurnUntil = Date.now() + 2000;

    var overlay = document.createElement('div');
    overlay.id = 'sk-fire-overlay';
    overlay.innerHTML =
      '<canvas id="sk-fire-canvas" style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none"></canvas>' +
      '<div id="sk-fire-vignette"></div>' +
      '<div id="sk-fire-card">' +
      '  <div id="sk-fire-badge">🔥</div>' +
      '  <p id="sk-fire-sub">Proses Tutup Buku &amp; Pergantian Tahun</p>' +
      '  <div id="sk-fire-years">' +
      '    <span id="sk-fire-from">TA ' + fromYear + '</span>' +
      '    <span style="font-size:20px">🔥</span>' +
      '    <span id="sk-fire-to">TA ' + toYear + '</span>' +
      '  </div>' +
      '  <p id="sk-fire-status">Mengarsipkan TA ' + fromYear + ', menggabungkan SiLPA, dan menyalakan Tahun Anggaran ' + toYear + '...</p>' +
      '  <div id="sk-fire-track"><div id="sk-fire-bar"></div></div>' +
      '</div>';

    document.body.appendChild(overlay);
    activeOverlay = overlay;

    var canvas = overlay.querySelector('#sk-fire-canvas');
    var ctx = canvas.getContext('2d');
    var width = (canvas.width = window.innerWidth);
    var height = (canvas.height = window.innerHeight);

    function onResize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', onResize);
    overlay._cleanupResize = function () { window.removeEventListener('resize', onResize); };

    var flames = [];
    var embers = [];

    function spawnFlame(burst) {
      var r = burst ? 26 + Math.random() * 44 : 22 + Math.random() * 38;
      flames.push({
        x: Math.random() * width,
        y: height + r * 0.4,
        vx: (Math.random() - 0.5) * 1.4,
        vy: -(2.6 + Math.random() * 4.4),
        radius: r,
        life: 0,
        maxLife: 42 + Math.random() * 45,
        wobble: Math.random() * Math.PI * 2,
        wobbleSpeed: 0.06 + Math.random() * 0.08
      });
    }

    function spawnEmber(fromCenter) {
      embers.push({
        x: fromCenter ? width * 0.5 + (Math.random() - 0.5) * width * 0.45 : Math.random() * width,
        y: fromCenter ? height * 0.5 + (Math.random() - 0.5) * 120 : height - Math.random() * (height * 0.25),
        vx: (Math.random() - 0.5) * (fromCenter ? 5.5 : 2.2),
        vy: -(2.2 + Math.random() * (fromCenter ? 5.5 : 3.8)),
        size: 1.5 + Math.random() * 3.2,
        life: 0,
        maxLife: 65 + Math.random() * 75,
        hue: 22 + Math.random() * 32
      });
    }

    for (var i = 0; i < 65; i++) {
      spawnFlame(true);
      flames[flames.length - 1].y -= Math.random() * (height * 0.35);
    }
    for (var j = 0; j < 45; j++) spawnEmber(false);

    var burstDone = false;
    function render() {
      if (phase === 'ignited' && !burstDone) {
        burstDone = true;
        for (var b = 0; b < 60; b++) spawnEmber(true);
      }

      ctx.globalCompositeOperation = 'source-over';
      ctx.fillStyle = phase === 'fading' ? 'rgba(10,4,2,.38)' : 'rgba(12,4,2,.28)';
      ctx.fillRect(0, 0, width, height);

      var glow = ctx.createLinearGradient(0, height, 0, height * 0.22);
      glow.addColorStop(0, 'rgba(234,88,12,.42)');
      glow.addColorStop(0.35, 'rgba(220,38,38,.18)');
      glow.addColorStop(1, 'rgba(0,0,0,0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      var fRate = phase === 'fading' ? 2 : 6;
      for (var fi = 0; fi < fRate; fi++) if (flames.length < 140) spawnFlame(false);
      var eRate = phase === 'fading' ? 1 : 3;
      for (var ei = 0; ei < eRate; ei++) if (embers.length < 95) spawnEmber(false);

      ctx.globalCompositeOperation = 'lighter';
      for (var k = flames.length - 1; k >= 0; k--) {
        var f = flames[k];
        f.life += 1;
        f.wobble += f.wobbleSpeed;
        f.x += f.vx + Math.sin(f.wobble) * 1.15;
        f.y += f.vy;
        f.vy *= 0.992;
        var p = f.life / f.maxLife;
        if (p >= 1) { flames.splice(k, 1); continue; }
        var r = f.radius * (1 - p * 0.68);
        var a = Math.sin(p * Math.PI) * 0.65;
        var g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, r);
        if (p < 0.3) {
          g.addColorStop(0, 'rgba(255,252,210,' + a + ')');
          g.addColorStop(0.35, 'rgba(251,191,36,' + (a * 0.9) + ')');
          g.addColorStop(0.7, 'rgba(234,88,12,' + (a * 0.55) + ')');
          g.addColorStop(1, 'rgba(185,28,28,0)');
        } else {
          g.addColorStop(0, 'rgba(251,146,60,' + (a * 0.9) + ')');
          g.addColorStop(0.45, 'rgba(220,38,38,' + (a * 0.6) + ')');
          g.addColorStop(1, 'rgba(127,29,29,0)');
        }
        ctx.fillStyle = g;
        ctx.beginPath();
        ctx.arc(f.x, f.y, r, 0, Math.PI * 2);
        ctx.fill();
      }

      for (var m = embers.length - 1; m >= 0; m--) {
        var e = embers[m];
        e.life += 1;
        e.x += e.vx + Math.sin(e.life * 0.12) * 0.8;
        e.y += e.vy;
        e.vx *= 0.99;
        var ep = e.life / e.maxLife;
        if (ep >= 1) { embers.splice(m, 1); continue; }
        var ea = (1 - ep) * (0.65 + Math.random() * 0.35);
        ctx.fillStyle = 'hsla(' + e.hue + ',100%,68%,' + ea + ')';
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.size * (1 - ep * 0.45), 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(render);
    }

    animId = requestAnimationFrame(render);
  }

  function finishFireOverlay(toYear) {
    if (!activeOverlay || phase !== 'burning') return;
    var wait = Math.max(0, minBurnUntil - Date.now());
    setTimeout(function () {
      if (!activeOverlay) return;
      phase = 'ignited';
      var badge = activeOverlay.querySelector('#sk-fire-badge');
      var sub = activeOverlay.querySelector('#sk-fire-sub');
      var fromEl = activeOverlay.querySelector('#sk-fire-from');
      var toEl = activeOverlay.querySelector('#sk-fire-to');
      var status = activeOverlay.querySelector('#sk-fire-status');
      var bar = activeOverlay.querySelector('#sk-fire-bar');

      if (badge) badge.textContent = '✨';
      if (sub) sub.textContent = 'Tahun Anggaran Baru Aktif';
      if (fromEl) {
        fromEl.style.textDecoration = 'line-through';
        fromEl.style.opacity = '0.4';
        fromEl.style.transform = 'scale(0.9)';
        fromEl.style.animation = 'none';
      }
      if (toEl) {
        toEl.style.color = '#fde68a';
        toEl.style.transform = 'scale(1.12)';
        toEl.style.textShadow = '0 0 26px rgba(251,191,36,0.95)';
      }
      if (status) status.textContent = 'Tahun Anggaran ' + toYear + ' resmi dibuka & disinkronkan ke Website Desa!';
      if (bar) {
        bar.style.width = '100%';
        bar.style.animation = 'none';
        bar.style.background = 'linear-gradient(90deg,#fbbf24,#fde047,#34d399)';
      }

      setTimeout(function () {
        if (!activeOverlay) return;
        phase = 'fading';
        activeOverlay.classList.add('sk-fading');
        setTimeout(function () {
          if (animId) cancelAnimationFrame(animId);
          animId = null;
          if (activeOverlay && activeOverlay._cleanupResize) activeOverlay._cleanupResize();
          if (activeOverlay && activeOverlay.parentNode) activeOverlay.parentNode.removeChild(activeOverlay);
          activeOverlay = null;
        }, 700);
      }, 1800);
    }, wait);
  }

  var trackedToYear = '';

  function checkDomForFiscalTransition() {
    var root = document.getElementById('root');
    if (!root) return;
    var text = root.innerText || '';
    var match = text.match(/Mengarsipkan TA\s*(\d{4})\s*&\s*membuka TA\s*(\d{4})/i);
    if (match) {
      trackedToYear = match[2];
      startFireOverlay(match[1], match[2]);
    } else if (activeOverlay && phase === 'burning') {
      // Loading message selesai -> nyalakan fase sukses
      finishFireOverlay(trackedToYear || '');
    }
  }

  // Juga deteksi klik tombol konfirmasi "Buka Tahun Anggaran YYYY?" untuk mode simulasi lokal yang super cepat
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('button') : null;
    if (!btn) return;
    var modal = btn.closest('.fixed');
    if (!modal) return;
    var modalText = modal.innerText || '';
    var titleMatch = modalText.match(/Buka Tahun Anggaran\s*(\d{4})\?/i);
    var btnText = (btn.innerText || '').trim().toLowerCase();
    if (titleMatch && btnText && btnText.indexOf('batal') === -1 && btnText !== '✕') {
      var fromMatch = modalText.match(/Data TA\s*(\d{4})/i);
      var fromYr = fromMatch ? fromMatch[1] : String(Number(titleMatch[1]) - 1);
      trackedToYear = titleMatch[1];
      startFireOverlay(fromYr, titleMatch[1]);
      setTimeout(function () {
        var rootText = (document.getElementById('root') || {}).innerText || '';
        if (!/Mengarsipkan TA\s*\d{4}/i.test(rootText)) {
          finishFireOverlay(trackedToYear);
        }
      }, 600);
    }
  }, true);

  window.addEventListener('DOMContentLoaded', function () {
    var root = document.getElementById('root');
    if (!root) return;
    var observer = new MutationObserver(checkDomForFiscalTransition);
    observer.observe(root, { childList: true, subtree: true, characterData: true });
  });

  // Helper manual jika ingin langsung mengetes di Console: window.testFireYear('2026', '2027')
  window.testFireYear = function (fromYr, toYr) {
    trackedToYear = toYr || '2027';
    startFireOverlay(fromYr || '2026', trackedToYear);
    setTimeout(function () { finishFireOverlay(trackedToYear); }, 2000);
  };
})();
