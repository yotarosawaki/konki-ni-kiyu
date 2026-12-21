// ===== 聖夜版（期間限定）の共通部品 =====
// ゲームとLPの 両方で つかう。期間・雪・イルミネーション・カウントダウン。
'use strict';
(function () {
  // 期間（日本時間）：2026-12-21 00:00 〜 12-25 23:59:59。過ぎると 自動で 通常版に もどる。
  var START = Date.UTC(2026, 11, 20, 15, 0, 0);    // 12/21 00:00 JST
  var END = Date.UTC(2026, 11, 25, 14, 59, 59);    // 12/25 23:59:59 JST
  var EVE = Date.UTC(2026, 11, 23, 15, 0, 0);      // 12/24 00:00 JST（聖夜のはじまり）

  // ?xmas=1 で 期間外でも 聖夜版、?xmas=0 で 期間中でも 通常版（確認用）
  var param = null;
  try { param = new URLSearchParams(location.search).get('xmas'); } catch (e) { }

  window.xmasOn = function () {
    if (param === '1') return true;
    if (param === '0') return false;
    var t = Date.now();
    return t >= START && t <= END;
  };
  // 聖夜（12/24 0:00）までの のこり ミリ秒。すぎていれば 0
  window.xmasMsToEve = function () { return Math.max(0, EVE - Date.now()); };
  window.xmasIsEve = function () { var t = Date.now(); return t >= EVE && t <= END; };
  // 別ページへの リンクに、確認用の ?xmas=… を 引きつぐ
  window.xmasQuery = function () { return param === null ? '' : '?xmas=' + param; };

  // ---- 雪 + イルミネーションを、重ねた キャンバスに 描く ----
  // canvas は 192x128 など 小さい解像度。ドットを 大きく 見せる ため、拡大は CSS に まかせる。
  window.xmasFx = function (canvas, opt) {
    opt = opt || {};
    if (!canvas) return;
    var g = canvas.getContext('2d'); g.imageSmoothingEnabled = false;
    var W = canvas.width, H = canvas.height;
    var n = opt.flakes || 46, garland = opt.garland !== false;
    var reduce = false;
    try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }
    var seed = 7; var rnd = function () { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
    var flakes = [];
    for (var i = 0; i < n; i++) flakes.push({ x: rnd() * W, y: rnd() * H, v: 0.35 + rnd() * 0.9, p: rnd() * 6.28, big: rnd() > 0.78 });
    var COL = ['#f83800', '#f8b800', '#58d854', '#3cbcfc', '#f878f8'];
    var frame = 0;

    function draw() {
      g.clearRect(0, 0, W, H);
      if (garland) {
        // 電線（たるんだ 弧）と 電球
        var seg = Math.round(W / 4);
        for (var x = 0; x < W; x++) {
          var y = 2 + Math.round(4 * Math.sin(Math.PI * ((x % seg) / seg)));
          g.fillStyle = '#0c3a18'; g.fillRect(x, y, 1, 1);
        }
        for (var b = 0, x2 = 4; x2 < W; x2 += 8, b++) {
          var y2 = 2 + Math.round(4 * Math.sin(Math.PI * ((x2 % seg) / seg)));
          var on = reduce ? true : (((frame >> 2) + b) % 3 !== 0);
          g.fillStyle = on ? COL[b % COL.length] : '#3a3a3a';
          g.fillRect(x2, y2 + 1, 2, 3);
          if (on) { g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x2, y2 + 1, 1, 1); }
        }
      }
      for (var k = 0; k < flakes.length; k++) {
        var f = flakes[k];
        if (!reduce) { f.y += f.v; f.x += Math.sin(frame * 0.08 + f.p) * 0.35; }
        if (f.y > H) { f.y = -2; f.x = rnd() * W; }
        if (f.x < 0) f.x += W; if (f.x >= W) f.x -= W;
        g.fillStyle = f.big ? '#ffffff' : 'rgba(255,255,255,.85)';
        g.fillRect(Math.round(f.x), Math.round(f.y), f.big ? 2 : 1, f.big ? 2 : 1);
      }
      frame++;
    }
    draw();
    if (!reduce) return setInterval(draw, 100);   // 10fps：ファミコンらしい カクカクした 雪
  };
})();
