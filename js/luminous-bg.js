/* ==========================================================================
   LUMINOUS BLUE UNIVERSE ENGINE — 60FPS HIGH-DPI CANVAS
   6 Synchronized Layers:
   1. Silk Caustic Light Ribbons
   2. Multi-Depth Crystal Bokeh Orbs with Rim & Crescent Specular Highlights
   3. Micro Stardust Shimmer Field
   4. Interactive Gossamer Constellation & Cursor Light Aura
   5. 4-Point & 8-Point Faceted Diamond Starbursts
   6. Occasional Ice-Blue Shooting Streaks
   ========================================================================== */

(function () {
  "use strict";

  var canvas = document.getElementById("luminous-canvas");
  if (!canvas) return;
  var ctx = canvas.getContext("2d");
  if (!ctx) return;

  var PALETTES = {
    sapphire: {
      ice: [240, 249, 255],
      primary: [56, 189, 248],
      secondary: [96, 165, 250],
      deep: [37, 99, 235],
      accent: [186, 230, 253],
      line: [125, 211, 252],
    },
    ocean: {
      ice: [236, 254, 255],
      primary: [34, 211, 238],
      secondary: [56, 189, 248],
      deep: [2, 132, 199],
      accent: [94, 234, 212],
      line: [103, 232, 249],
    },
    celestial: {
      ice: [238, 242, 255],
      primary: [96, 165, 250],
      secondary: [129, 140, 248],
      deep: [59, 130, 246],
      accent: [191, 219, 254],
      line: [147, 197, 253],
    },
  };

  var currentTheme = document.documentElement.getAttribute("data-theme") || "sapphire";
  if (!PALETTES[currentTheme]) currentTheme = "sapphire";

  var width = 0;
  var height = 0;
  var dpr = 1;
  var rafId = null;
  var lastTime = 0;
  var scrollY = window.scrollY || 0;

  var pointer = {
    x: -9999,
    y: -9999,
    active: false,
    nx: 0,
    ny: 0,
    smoothNx: 0,
    smoothNy: 0,
  };

  var reducedMotionQuery = window.matchMedia
    ? window.matchMedia("(prefers-reduced-motion: reduce)")
    : { matches: false };

  var bokehOrbs = [];
  var stardust = [];
  var starbursts = [];
  var shootingStreak = null;
  var nextStreakAt = 3200;

  function rgba(rgb, alpha) {
    return "rgba(" + rgb[0] + "," + rgb[1] + "," + rgb[2] + "," + alpha.toFixed(3) + ")";
  }

  function pickColor(palette, index) {
    var pool = [palette.ice, palette.primary, palette.secondary, palette.accent, palette.deep];
    return pool[index % pool.length];
  }

  function rand(min, max) {
    return min + Math.random() * (max - min);
  }

  function createEntities() {
    var compact = width < 768;
    var bokehCount = compact ? 15 : 25;
    var dustCount = compact ? 75 : 138;
    var starCount = compact ? 22 : 38;

    bokehOrbs = [];
    for (var i = 0; i < bokehCount; i++) {
      var depth = rand(0.3, 1);
      bokehOrbs.push({
        x: rand(0, width),
        y: rand(0, height),
        r: rand(16, compact ? 42 : 62) * (0.65 + depth * 0.45),
        vx: rand(-6, 6) * depth,
        vy: rand(-13, -4) * depth,
        depth: depth,
        phase: rand(0, Math.PI * 2),
        colorIdx: i,
        alpha: rand(0.08, 0.2),
        hasRim: Math.random() > 0.25,
      });
    }

    stardust = [];
    for (var j = 0; j < dustCount; j++) {
      stardust.push({
        x: rand(0, width),
        y: rand(0, height),
        r: rand(0.7, 2.2),
        vx: rand(-5, 5),
        vy: rand(-8, 3),
        phase: rand(0, Math.PI * 2),
        speed: rand(1.1, 3.2),
        baseAlpha: rand(0.28, 0.85),
        colorIdx: j,
        connectable: j < (compact ? 32 : 56),
      });
    }

    starbursts = [];
    for (var k = 0; k < starCount; k++) {
      starbursts.push({
        x: rand(width * 0.03, width * 0.97),
        y: rand(height * 0.03, height * 0.97),
        size: rand(7, 21),
        phase: rand(0, Math.PI * 2),
        speed: rand(0.8, 2.2),
        rot: rand(0, Math.PI),
        rotSpeed: rand(-0.18, 0.18),
        eightPoint: k % 3 === 0,
        colorIdx: k,
        driftX: rand(-3, 3),
        driftY: rand(-4, 2),
      });
    }
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.floor(width * dpr);
    canvas.height = Math.floor(height * dpr);
    canvas.style.width = width + "px";
    canvas.style.height = height + "px";
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    createEntities();
  }

  /* Layer 1: Silk Caustic Light Ribbons */
  function drawCausticRibbons(t, palette) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    var ribbons = [
      { yBase: height * 0.24, amp: 58, freq: 0.0024, speed: 0.36, thick: 120, alpha: 0.065, col: palette.primary },
      { yBase: height * 0.56, amp: 74, freq: 0.0019, speed: -0.28, thick: 145, alpha: 0.055, col: palette.secondary },
      { yBase: height * 0.79, amp: 46, freq: 0.0029, speed: 0.44, thick: 98, alpha: 0.05, col: palette.accent },
    ];

    for (var r = 0; r < ribbons.length; r++) {
      var rb = ribbons[r];
      var grad = ctx.createLinearGradient(0, rb.yBase - rb.thick, 0, rb.yBase + rb.thick);
      grad.addColorStop(0, rgba(rb.col, 0));
      grad.addColorStop(0.5, rgba(rb.col, rb.alpha));
      grad.addColorStop(1, rgba(rb.col, 0));

      ctx.beginPath();
      var step = 48;
      var x;
      for (x = 0; x <= width + step; x += step) {
        var wave =
          Math.sin(x * rb.freq + t * rb.speed + r) * rb.amp +
          Math.cos(x * rb.freq * 1.7 - t * rb.speed * 0.8) * (rb.amp * 0.42);
        var y = rb.yBase + wave - rb.thick * 0.45;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      for (x = width + step; x >= 0; x -= step) {
        var waveBot =
          Math.sin(x * rb.freq + t * rb.speed + r) * rb.amp +
          Math.cos(x * rb.freq * 1.7 - t * rb.speed * 0.8) * (rb.amp * 0.42);
        var yBot = rb.yBase + waveBot + rb.thick * 0.55;
        ctx.lineTo(x, yBot);
      }
      ctx.closePath();
      ctx.fillStyle = grad;
      ctx.fill();

      /* Fine glistening caustic filament along ribbon crest */
      ctx.beginPath();
      for (x = 0; x <= width + step; x += step) {
        var crest =
          Math.sin(x * rb.freq + t * rb.speed + r) * rb.amp +
          Math.cos(x * rb.freq * 1.7 - t * rb.speed * 0.8) * (rb.amp * 0.42);
        var cy = rb.yBase + crest;
        if (x === 0) ctx.moveTo(x, cy);
        else ctx.lineTo(x, cy);
      }
      ctx.strokeStyle = rgba(palette.ice, rb.alpha * 1.9);
      ctx.lineWidth = 1;
      ctx.stroke();
    }
    ctx.restore();
  }

  /* Layer 2: Multi-Depth Crystal Bokeh Orbs */
  function drawBokehOrbs(t, dt, palette) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    var parallaxScroll = (scrollY % 1200) * 0.04;

    for (var i = 0; i < bokehOrbs.length; i++) {
      var o = bokehOrbs[i];
      o.x += o.vx * dt;
      o.y += o.vy * dt;

      if (o.y < -o.r * 1.5) o.y = height + o.r * 1.4;
      if (o.y > height + o.r * 1.5) o.y = -o.r * 1.4;
      if (o.x < -o.r * 1.5) o.x = width + o.r * 1.4;
      if (o.x > width + o.r * 1.5) o.x = -o.r * 1.4;

      var px = o.x + pointer.smoothNx * 22 * o.depth;
      var py = o.y + pointer.smoothNy * 18 * o.depth - parallaxScroll * o.depth;
      if (py < -o.r * 1.6) py += height + o.r * 3;

      var pulse = 0.78 + 0.22 * Math.sin(t * 0.9 + o.phase);
      var col = pickColor(palette, o.colorIdx);
      var alpha = o.alpha * pulse;

      var grad = ctx.createRadialGradient(px, py, o.r * 0.08, px, py, o.r);
      grad.addColorStop(0, rgba(palette.ice, alpha * 0.95));
      grad.addColorStop(0.42, rgba(col, alpha * 0.58));
      grad.addColorStop(0.84, rgba(col, alpha * 0.28));
      grad.addColorStop(1, rgba(col, 0));

      ctx.beginPath();
      ctx.arc(px, py, o.r, 0, Math.PI * 2);
      ctx.fillStyle = grad;
      ctx.fill();

      if (o.hasRim) {
        ctx.beginPath();
        ctx.arc(px, py, o.r * 0.88, 0, Math.PI * 2);
        ctx.strokeStyle = rgba(palette.ice, alpha * 0.95);
        ctx.lineWidth = 0.9;
        ctx.stroke();

        /* Crescent crystalline highlight */
        ctx.beginPath();
        ctx.arc(px, py, o.r * 0.74, -Math.PI * 0.85, -Math.PI * 0.35);
        ctx.strokeStyle = rgba(palette.ice, alpha * 1.45);
        ctx.lineWidth = 1.4;
        ctx.lineCap = "round";
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  /* Layer 3 & 4: Micro Stardust + Interactive Gossamer Constellation + Pointer Aura */
  function drawStardustAndConstellations(t, dt, palette) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    if (pointer.active) {
      var aura = ctx.createRadialGradient(pointer.x, pointer.y, 4, pointer.x, pointer.y, 240);
      aura.addColorStop(0, rgba(palette.ice, 0.14));
      aura.addColorStop(0.35, rgba(palette.primary, 0.09));
      aura.addColorStop(1, rgba(palette.primary, 0));
      ctx.fillStyle = aura;
      ctx.beginPath();
      ctx.arc(pointer.x, pointer.y, 240, 0, Math.PI * 2);
      ctx.fill();
    }

    var nodes = [];

    for (var i = 0; i < stardust.length; i++) {
      var d = stardust[i];
      d.x += d.vx * dt;
      d.y += d.vy * dt;

      if (d.x < -10) d.x = width + 10;
      if (d.x > width + 10) d.x = -10;
      if (d.y < -10) d.y = height + 10;
      if (d.y > height + 10) d.y = -10;

      var twinkle = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(t * d.speed + d.phase));
      var alpha = d.baseAlpha * twinkle;
      var col = pickColor(palette, d.colorIdx);

      ctx.beginPath();
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fillStyle = rgba(col, alpha);
      ctx.fill();

      if (d.r > 1.55) {
        ctx.beginPath();
        ctx.arc(d.x, d.y, d.r * 3.2, 0, Math.PI * 2);
        ctx.fillStyle = rgba(col, alpha * 0.16);
        ctx.fill();
      }

      if (d.connectable) {
        nodes.push(d);
      }
    }

    /* Hair-thin gossamer constellation lines */
    var maxDist = 115;
    var maxDistSq = maxDist * maxDist;
    ctx.lineWidth = 0.65;

    for (var a = 0; a < nodes.length; a++) {
      var n1 = nodes[a];
      for (var b = a + 1; b < nodes.length; b++) {
        var n2 = nodes[b];
        var dx = n1.x - n2.x;
        var dy = n1.y - n2.y;
        var dSq = dx * dx + dy * dy;
        if (dSq < maxDistSq) {
          var strength = 1 - Math.sqrt(dSq) / maxDist;
          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(n2.x, n2.y);
          ctx.strokeStyle = rgba(palette.line, strength * 0.15);
          ctx.stroke();
        }
      }

      if (pointer.active) {
        var pdx = n1.x - pointer.x;
        var pdy = n1.y - pointer.y;
        var pdSq = pdx * pdx + pdy * pdy;
        if (pdSq < 155 * 155) {
          var pStrength = 1 - Math.sqrt(pdSq) / 155;
          ctx.beginPath();
          ctx.moveTo(n1.x, n1.y);
          ctx.lineTo(pointer.x, pointer.y);
          ctx.strokeStyle = rgba(palette.ice, pStrength * 0.28);
          ctx.stroke();
        }
      }
    }

    ctx.restore();
  }

  /* Layer 5: 4-Point & 8-Point Faceted Diamond Starbursts */
  function drawStarbursts(t, dt, palette) {
    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    for (var i = 0; i < starbursts.length; i++) {
      var s = starbursts[i];
      s.x += s.driftX * dt;
      s.y += s.driftY * dt;
      s.rot += s.rotSpeed * dt;

      if (s.x < -30) s.x = width + 30;
      if (s.x > width + 30) s.x = -30;
      if (s.y < -30) s.y = height + 30;
      if (s.y > height + 30) s.y = -30;

      var wave = 0.5 + 0.5 * Math.sin(t * s.speed + s.phase);
      var glint = Math.pow(wave, 2.2);
      if (glint < 0.08) continue;

      var sx = s.x + pointer.smoothNx * 10;
      var sy = s.y + pointer.smoothNy * 8;
      var len = s.size * (0.55 + glint * 0.72);
      var col = pickColor(palette, s.colorIdx);

      ctx.save();
      ctx.translate(sx, sy);
      ctx.rotate(s.rot);

      /* Radiant core halo */
      var coreGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, len * 0.72);
      coreGrad.addColorStop(0, rgba(palette.ice, 0.92 * glint));
      coreGrad.addColorStop(0.28, rgba(col, 0.45 * glint));
      coreGrad.addColorStop(1, rgba(col, 0));
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(0, 0, len * 0.72, 0, Math.PI * 2);
      ctx.fill();

      /* Sharp horizontal & vertical crystal spikes */
      drawDiamondSpike(len, 1.35, rgba(palette.ice, 0.9 * glint));
      ctx.rotate(Math.PI / 2);
      drawDiamondSpike(len, 1.35, rgba(palette.ice, 0.9 * glint));

      if (s.eightPoint) {
        ctx.rotate(Math.PI / 4);
        drawDiamondSpike(len * 0.58, 0.9, rgba(col, 0.65 * glint));
        ctx.rotate(Math.PI / 2);
        drawDiamondSpike(len * 0.58, 0.9, rgba(col, 0.65 * glint));
      }

      ctx.restore();
    }

    ctx.restore();
  }

  function drawDiamondSpike(length, halfWidth, fillStyle) {
    ctx.beginPath();
    ctx.moveTo(-length, 0);
    ctx.lineTo(0, -halfWidth);
    ctx.lineTo(length, 0);
    ctx.lineTo(0, halfWidth);
    ctx.closePath();
    ctx.fillStyle = fillStyle;
    ctx.fill();
  }

  /* Layer 6: Occasional Shimmering Ice-Blue Shooting Streak */
  function updateAndDrawShootingStreak(now, dt, palette) {
    if (!shootingStreak && now >= nextStreakAt) {
      shootingStreak = {
        x: rand(width * 0.08, width * 0.65),
        y: rand(height * 0.06, height * 0.35),
        vx: rand(480, 720),
        vy: rand(160, 290),
        life: 0,
        maxLife: rand(0.75, 1.15),
        tail: rand(110, 175),
      };
      nextStreakAt = now + rand(4800, 8200);
    }

    if (!shootingStreak) return;

    var st = shootingStreak;
    st.life += dt;
    if (st.life >= st.maxLife) {
      shootingStreak = null;
      return;
    }

    st.x += st.vx * dt;
    st.y += st.vy * dt;

    var progress = st.life / st.maxLife;
    var fade = Math.sin(progress * Math.PI);
    var mag = Math.hypot(st.vx, st.vy);
    var tx = st.x - (st.vx / mag) * st.tail;
    var ty = st.y - (st.vy / mag) * st.tail;

    ctx.save();
    ctx.globalCompositeOperation = "lighter";

    var grad = ctx.createLinearGradient(tx, ty, st.x, st.y);
    grad.addColorStop(0, rgba(palette.primary, 0));
    grad.addColorStop(0.65, rgba(palette.primary, 0.45 * fade));
    grad.addColorStop(1, rgba(palette.ice, 0.95 * fade));

    ctx.beginPath();
    ctx.moveTo(tx, ty);
    ctx.lineTo(st.x, st.y);
    ctx.strokeStyle = grad;
    ctx.lineWidth = 2;
    ctx.lineCap = "round";
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(st.x, st.y, 2.4, 0, Math.PI * 2);
    ctx.fillStyle = rgba(palette.ice, 0.95 * fade);
    ctx.fill();

    ctx.restore();
  }

  function renderFrame(now) {
    if (!lastTime) lastTime = now;
    var dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;

    pointer.smoothNx += (pointer.nx - pointer.smoothNx) * 0.06;
    pointer.smoothNy += (pointer.ny - pointer.smoothNy) * 0.06;

    var t = now * 0.001;
    var palette = PALETTES[currentTheme] || PALETTES.sapphire;

    ctx.clearRect(0, 0, width, height);

    drawCausticRibbons(t, palette);
    drawBokehOrbs(t, dt, palette);
    drawStardustAndConstellations(t, dt, palette);
    drawStarbursts(t, dt, palette);
    updateAndDrawShootingStreak(now, dt, palette);

    if (!reducedMotionQuery.matches) {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  function start() {
    if (rafId) window.cancelAnimationFrame(rafId);
    lastTime = 0;
    if (reducedMotionQuery.matches) {
      renderFrame(2400);
    } else {
      rafId = window.requestAnimationFrame(renderFrame);
    }
  }

  window.addEventListener("resize", function () {
    resize();
    if (reducedMotionQuery.matches) renderFrame(2400);
  });

  window.addEventListener(
    "scroll",
    function () {
      scrollY = window.scrollY || 0;
    },
    { passive: true }
  );

  window.addEventListener(
    "pointermove",
    function (e) {
      pointer.x = e.clientX;
      pointer.y = e.clientY;
      pointer.active = true;
      pointer.nx = (e.clientX / Math.max(width, 1) - 0.5) * 2;
      pointer.ny = (e.clientY / Math.max(height, 1) - 0.5) * 2;
    },
    { passive: true }
  );

  window.addEventListener("pointerleave", function () {
    pointer.active = false;
  });

  document.addEventListener("visibilitychange", function () {
    if (document.hidden) {
      if (rafId) {
        window.cancelAnimationFrame(rafId);
        rafId = null;
      }
    } else {
      start();
    }
  });

  if (typeof reducedMotionQuery.addEventListener === "function") {
    reducedMotionQuery.addEventListener("change", start);
  }

  window.LuminousBG = {
    setTheme: function (themeName) {
      if (PALETTES[themeName]) {
        currentTheme = themeName;
        if (reducedMotionQuery.matches) {
          renderFrame(2400);
        }
      }
    },
  };

  resize();
  start();
})();
