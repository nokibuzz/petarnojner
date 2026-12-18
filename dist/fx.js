/* Visual effects: ported from viperterm/src/renderer/Fun.tsx (snow, matrix, snake) plus the banner and ASCII portrait. */
(() => {
  const canvas = document.getElementById('fx');
  const ctx = canvas.getContext('2d');
  let raf = 0;
  let mode = null; // 'snow' | 'matrix' | null
  let stopAt = 0;
  let last = 0;

  function resize() {
    const dpr = window.devicePixelRatio || 1;
    canvas.width = innerWidth * dpr;
    canvas.height = innerHeight * dpr;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }
  addEventListener('resize', resize);
  resize();

  const flakes = Array.from({ length: 150 }, () => ({ x: Math.random(), y: Math.random() - 1, r: 1 + Math.random() * 2.6, s: 0.25 + Math.random() * 0.8, d: Math.random() * Math.PI * 2 }));
  let cols = [];

  function drawSnow(w, h, t) {
    ctx.clearRect(0, 0, w, h);
    ctx.fillStyle = document.documentElement.dataset.theme === 'daylight' ? 'rgba(120,150,180,0.7)' : 'rgba(255,255,255,0.85)';
    for (const f of flakes) {
      f.y += (f.s * 1.6) / h;
      f.x += Math.sin(t / 1400 + f.d) * 0.0006;
      if (f.y > 1.02) { f.y = -0.02; f.x = Math.random(); }
      if (f.y < 0) continue;
      ctx.beginPath();
      ctx.arc(f.x * w, f.y * h, f.r, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawMatrix(w, h) {
    const size = 15;
    const n = Math.ceil(w / size);
    if (cols.length !== n) cols = Array.from({ length: n }, () => Math.random() * -50);
    ctx.globalCompositeOperation = 'destination-out';
    ctx.fillStyle = 'rgba(0,0,0,0.12)';
    ctx.fillRect(0, 0, w, h);
    ctx.globalCompositeOperation = 'source-over';
    ctx.font = `${size}px Menlo, monospace`;
    const glyphs = 'アイウエオカキクケコサシスセソタチツテトナニヌネノ0123456789$>_{}[]JAVA';
    cols.forEach((y, i) => {
      const ch = glyphs[Math.floor(Math.random() * glyphs.length)];
      ctx.fillStyle = Math.random() > 0.96 ? '#d6ffe0' : '#39ff6a';
      ctx.fillText(ch, i * size, y * size);
      cols[i] = y * size > h && Math.random() > 0.975 ? 0 : y + 1;
    });
  }

  function loop(t) {
    raf = requestAnimationFrame(loop);
    const fps = mode === 'matrix' ? 22 : 40;
    if (t - last < 1000 / fps) return;
    last = t;
    if (stopAt && t > stopAt) return stop();
    if (mode === 'snow') drawSnow(innerWidth, innerHeight, t);
    else if (mode === 'matrix') drawMatrix(innerWidth, innerHeight);
  }

  function start(next, ms) {
    cancelAnimationFrame(raf);
    canvas.classList.remove('fade');
    ctx.clearRect(0, 0, innerWidth, innerHeight);
    if (next === 'matrix') cols = [];
    if (next === 'snow') flakes.forEach((f) => { f.y = Math.random() - 1; });
    mode = next;
    stopAt = ms ? performance.now() + ms : 0;
    raf = requestAnimationFrame(loop);
  }

  function stop() {
    const was = mode;
    canvas.classList.add('fade');
    setTimeout(() => {
      if (mode !== was) return;
      cancelAnimationFrame(raf);
      ctx.clearRect(0, 0, innerWidth, innerHeight);
      mode = null;
      canvas.classList.remove('fade');
    }, 800);
    stopAt = 0;
  }

  /* ── snake: the viper mini game ── */
  const W = 24, H = 16, C = 20;
  const sc = document.getElementById('snake-canvas');
  const sctx = sc.getContext('2d');
  sc.width = W * C; sc.height = H * C;
  const FOOD = ['☕', '⚙', '✦', 'J', '{}'];
  let game = null, timer = 0;

  function newGame() {
    return { body: [[8, 8], [7, 8], [6, 8]], dir: [1, 0], next: [1, 0], food: spawn([[8, 8], [7, 8], [6, 8]]), score: 0, over: false, paused: false, glyph: FOOD[0] };
  }
  function spawn(body) {
    for (;;) {
      const p = [Math.floor(Math.random() * W), Math.floor(Math.random() * H)];
      if (!body.some(([x, y]) => x === p[0] && y === p[1])) return p;
    }
  }
  function css(name) { return getComputedStyle(document.documentElement).getPropertyValue(name).trim(); }
  function best() { return Number(localStorage.getItem('vtp-snake-best') || 0); }
  function drawSnake() {
    const g = game;
    sctx.fillStyle = css('--chrome'); sctx.fillRect(0, 0, sc.width, sc.height);
    sctx.font = `${C - 4}px Menlo, monospace`; sctx.textAlign = 'center'; sctx.textBaseline = 'middle';
    sctx.fillStyle = css('--eye'); sctx.fillText(g.glyph, g.food[0] * C + C / 2, g.food[1] * C + C / 2 + 1);
    g.body.forEach(([x, y], i) => {
      sctx.fillStyle = i === 0 ? css('--accent') : css('--accent-deep');
      sctx.beginPath(); sctx.roundRect(x * C + 1, y * C + 1, C - 2, C - 2, i === 0 ? 6 : 4); sctx.fill();
    });
    const [hx, hy] = g.body[0];
    sctx.fillStyle = css('--eye');
    sctx.beginPath(); sctx.arc(hx * C + C / 2 + g.dir[0] * 4 - g.dir[1] * 4, hy * C + C / 2 + g.dir[1] * 4 - g.dir[0] * 4, 2, 0, 7); sctx.fill();
    if (g.over || g.paused) {
      sctx.fillStyle = 'rgba(0,0,0,.55)'; sctx.fillRect(0, 0, sc.width, sc.height);
      sctx.fillStyle = css('--accent'); sctx.font = '20px Menlo, monospace';
      sctx.fillText(g.over ? `game over · ${g.score}` : 'paused', sc.width / 2, sc.height / 2 - 10);
      sctx.font = '13px Menlo, monospace'; sctx.fillStyle = '#ccc';
      sctx.fillText(g.over ? 'space to play again · esc to leave' : 'space to continue', sc.width / 2, sc.height / 2 + 16);
    }
    document.getElementById('snake-score').textContent = `score ${g.score} · best ${best()}`;
  }
  function tick() {
    const g = game;
    if (g.over || g.paused) return;
    g.dir = g.next;
    const head = [g.body[0][0] + g.dir[0], g.body[0][1] + g.dir[1]];
    if (head[0] < 0 || head[1] < 0 || head[0] >= W || head[1] >= H || g.body.some(([x, y]) => x === head[0] && y === head[1])) {
      g.over = true;
      if (g.score > best()) localStorage.setItem('vtp-snake-best', String(g.score));
    } else {
      g.body.unshift(head);
      if (head[0] === g.food[0] && head[1] === g.food[1]) {
        g.score += 1; g.food = spawn(g.body); g.glyph = FOOD[g.score % FOOD.length];
      } else g.body.pop();
    }
    drawSnake();
  }
  function turn(d) {
    const v = { up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0] }[d];
    if (!v || !game) return;
    if (v[0] === -game.dir[0] && v[1] === -game.dir[1]) return;
    game.next = v;
  }
  const overlay = document.getElementById('snake');
  function openSnake() {
    overlay.hidden = false;
    game = newGame();
    drawSnake();
    clearInterval(timer);
    timer = setInterval(tick, 110);
  }
  function closeSnake() {
    overlay.hidden = true;
    clearInterval(timer);
    game = null;
  }
  addEventListener('keydown', (e) => {
    if (overlay.hidden) return;
    const k = e.key.toLowerCase();
    const map = { arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down', arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right' };
    if (map[k]) { turn(map[k]); e.preventDefault(); }
    else if (k === ' ') { e.preventDefault(); if (game.over) game = newGame(); else game.paused = !game.paused; drawSnake(); }
    else if (k === 'escape') closeSnake();
    e.stopPropagation();
  }, true);
  overlay.addEventListener('mousedown', (e) => { if (e.target === overlay) closeSnake(); });
  overlay.querySelectorAll('[data-dir]').forEach((b) => b.addEventListener('click', () => turn(b.dataset.dir)));
  let touch = null;
  sc.addEventListener('touchstart', (e) => { touch = [e.touches[0].clientX, e.touches[0].clientY]; }, { passive: true });
  sc.addEventListener('touchend', (e) => {
    if (!touch) return;
    const dx = e.changedTouches[0].clientX - touch[0], dy = e.changedTouches[0].clientY - touch[1];
    if (Math.max(Math.abs(dx), Math.abs(dy)) > 20) turn(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 'right' : 'left') : (dy > 0 ? 'down' : 'up'));
    else if (game && game.over) { game = newGame(); drawSnake(); }
  });

  /* ── banner: a tiny 5-row bitmap font ── */
  const FONT = {
    P: ['████ ', '█   █', '████ ', '█    ', '█    '],
    E: ['█████', '█    ', '████ ', '█    ', '█████'],
    T: ['█████', '  █  ', '  █  ', '  █  ', '  █  '],
    A: [' ███ ', '█   █', '█████', '█   █', '█   █'],
    R: ['████ ', '█   █', '████ ', '█  █ ', '█   █'],
    N: ['█   █', '██  █', '█ █ █', '█  ██', '█   █'],
    O: [' ███ ', '█   █', '█   █', '█   █', ' ███ '],
    J: ['  ███', '    █', '    █', '█   █', ' ███ '],
    ' ': ['   ', '   ', '   ', '   ', '   '],
  };
  function banner(text) {
    return text.split('|').map((line) => {
      const rows = ['', '', '', '', ''];
      for (const ch of line) {
        const g = FONT[ch] || FONT[' '];
        for (let r = 0; r < 5; r++) rows[r] += g[r].replace(/█/g, '██').replace(/ /g, '  ') + '  ';
      }
      return rows.join('\n');
    }).join('\n\n');
  }
  document.querySelectorAll('[data-banner]').forEach((el) => { el.textContent = banner(el.dataset.banner); });

  /* ── ASCII portrait ── */
  function asciiHTML() {
    const a = window.PORTRAIT_ASCII;
    if (!a) return '';
    const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    return a.lines.map((line, y) => {
      let out = '', run = '', lv = null;
      for (let x = 0; x < line.length; x++) {
        const l = a.levels[y][x];
        if (l !== lv && run) { out += `<span class="l${lv}">${esc(run)}</span>`; run = ''; }
        lv = l; run += line[x];
      }
      if (run) out += `<span class="l${lv}">${esc(run)}</span>`;
      return `<span class="row-a" style="opacity:0">${out}</span>`;
    }).join('');
  }

  window.FX = {
    snow(ms) { if (mode === 'snow' && !ms) { stop(); return false; } start('snow', ms); return true; },
    matrix(ms = 6000) { start('matrix', ms); },
    stop,
    get mode() { return mode; },
    snake: openSnake,
    closeSnake,
    asciiHTML,
  };
})();
