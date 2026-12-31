/* The terminal: blocks that run as you scroll, a prompt with suggestions and typo fixes,
   the vipernox agent states, the side panel, the palette, the quiz and the themes. */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const root = document.documentElement;

  const SECTIONS = [
    { id: 'whoami', cmd: 'vt whoami', hint: 'who I am' },
    { id: 'projects', cmd: 'vt projects', hint: 'what I built' },
    { id: 'agentic', cmd: 'vt agentic', hint: 'how I work with AI agents' },
    { id: 'career', cmd: 'vt career', hint: '8+ years, one git log' },
    { id: 'java', cmd: 'vt java', hint: 'backend depth' },
    { id: 'workshops', cmd: 'vt workshops', hint: 'workshops, plus a quiz' },
    { id: 'fun', cmd: 'vt fun', hint: 'matrix, snow, snake' },
    { id: 'contact', cmd: 'vt contact', hint: 'your turn' },
  ];
  const ALIASES = {
    me: 'whoami', about: 'whoami', bio: 'whoami',
    jobs: 'career', cv: 'career', resume: 'career', experience: 'career', history: 'career',
    work: 'projects', portfolio: 'projects', ls: 'projects', repos: 'projects',
    ai: 'agentic', agents: 'agentic', agent: 'agentic', mcp: 'agentic', harness: 'agentic', evals: 'agentic',
    backend: 'java', stack: 'java', spring: 'java', kafka: 'java', jvm: 'java', aws: 'java', skills: 'java',
    workshop: 'workshops', mentor: 'workshops', teaching: 'workshops',
    games: 'fun', play: 'fun', themes: 'fun',
    hire: 'contact', email: 'contact', mail: 'contact', talk: 'contact',
  };
  const THEMES = ['viper', 'graphite', 'matrix', 'daylight', 'midnight'];
  const THEME_META = { viper: ['#0b100d', '#3ddc84', 0.06], graphite: ['#232323', null, 0], matrix: ['#000000', '#39ff6a', 0.06], daylight: ['#f6f8f4', '#1f8f55', 0.09], midnight: ['#141923', null, 0] };
  const FILTERS = ['all', 'agentic', 'products', 'systems', 'games', 'oss'];

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const state = {
    anim: localStorage.getItem('vtp-motion') ? localStorage.getItem('vtp-motion') === 'on' : !reduce,
    trace: localStorage.getItem('vtp-trace') === 'on',
    current: 'boot',
    history: JSON.parse(localStorage.getItem('vtp-history') || '[]'),
    hIdx: -1,
    pendingFix: null,
    completion: '',
  };
  root.classList.toggle('anim', state.anim);

  /* ───────── small things first ───────── */
  $('#last-login').textContent = new Date().toLocaleString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });

  const chips = $('#chips');
  chips.innerHTML = SECTIONS.map((s) => `<button class="chip" data-run="${s.cmd}" data-chip="${s.id}" title="${esc(s.hint)}">${s.cmd}</button>`).join('');

  /* ───────── projects ───────── */
  const P = window.PROJECTS;
  const catalog = [window.VIPER, ...P];
  const statusClass = (s) => ({ 'open source': 's-open', 'public demo': 's-demo', 'client work': 's-client', private: 's-private', founder: 's-founder', prototype: 's-proto' }[s] || '');
  function renderProjects() {
    const featured = P.filter((p) => p.featured);
    const main = P.filter((p) => !p.featured && (!p.cats.includes('oss') || p.summary));
    const oss = P.filter((p) => p.cats.includes('oss') && !p.summary);
    const row = (p) => `<button class="row" role="listitem" data-open="${p.id}" data-cats="${p.cats.join(' ')}" title="vt open ${p.id}">
        <span class="r-status ${statusClass(p.status)}">${esc(p.status)}</span>
        <span class="r-year">${esc(p.year)}</span>
        <span class="r-name ${p.featured ? 'feat' : ''}">${esc(p.name)}</span>
        <span class="r-line">${esc(p.tagline)}</span></button>`;
    $('#project-list').innerHTML = featured.map(row).join('');
    $('#project-rest').innerHTML = main.map(row).join('') + `<p class="ls-sep" data-sep>── smaller repos ──</p>` + oss.map(row).join('');
    filterProjects('all', true);
  }
  function filterProjects(f, quiet) {
    if (!FILTERS.includes(f)) return false;
    let n = 0;
    $$('#project-rest .row').forEach((r) => {
      const show = f === 'all' || r.dataset.cats.split(' ').includes(f);
      r.classList.toggle('hide', !show);
      if (show) n++;
    });
    const sep = $('[data-sep]');
    if (sep) sep.classList.toggle('hidden', !$$('#project-rest .row').some((r) => !r.classList.contains('hide') && r.dataset.cats.includes('oss') && !P.find((p) => p.id === r.dataset.open).summary));
    $$('.filters .filter').forEach((b) => b.classList.toggle('on', b.dataset.filter === f));
    if (!quiet) print(`<span class="o-ok">vt projects --${f}</span> → ${n} projects`);
    return true;
  }
  renderProjects();

  /* ───────── blocks that run themselves ───────── */
  const blocks = $$('.block').filter((b) => $('.typed', b));
  blocks.forEach((b) => {
    $$('.trace li, .answer > *, .steps li, .gitlog li, #project-list > *', b).forEach((el) => el.classList.add('rv'));
  });
  if (state.anim) blocks.forEach((b) => (b.dataset.pending = ''));

  function setAgent(s, label = '') {
    const tab = $('#tab-main');
    tab.dataset.state = s;
    $('.dot', tab).dataset.state = s;
    $('.tab-state', tab).textContent = { working: 'working', turn: 'your turn', needs: 'needs you' }[s];
    $('#sb-dot').dataset.state = s;
    $('#sb-state').textContent = `vipernox · ${{ working: 'working', turn: 'your turn', needs: 'needs you' }[s]}${label ? ': ' + label : ''}`;
    document.title = (s === 'needs' ? '● needs you · ' : '') + 'petar@viperterm — Petar Nojner, Software Engineer & Tech Lead';
  }
  function agentTab(s) {
    const tab = $('#tab-agent');
    if (tab.classList.contains('hidden')) { tab.classList.remove('hidden'); tab.classList.add('pop'); }
    tab.dataset.state = s;
    $('.dot', tab).dataset.state = s;
    $('.tab-state', tab).textContent = { working: 'working', turn: 'your turn', needs: 'needs you' }[s];
    const head = $('.pane-head .dot');
    if (head) head.dataset.state = s;
  }

  function finish(b) {
    if (!('pending' in b.dataset) && b.dataset.state === 'done') return;
    delete b.dataset.pending;
    const t = $('.typed', b);
    t.textContent = t.dataset.text;
    t.classList.remove('typing');
    $$('.rv', b).forEach((el) => el.classList.add('in'));
    const tr = $('.trace', b);
    if (tr) { $('summary', tr).textContent = $('summary', tr).dataset.done; tr.open = state.trace; }
    const st = $('.agent-state', b);
    if (st) { const c = b.id === 'contact'; st.textContent = c ? 'needs you' : 'done'; st.className = 'agent-state' + (c ? ' needs' : ''); }
    $$('.steps li', b).forEach((li) => li.classList.add('passed'));
    if (b.id === 'agentic') agentTab('turn');
    if (b.id === 'whoami') portrait(true);
    $$('[data-count]', b).forEach((el) => (el.textContent = el.dataset.count + (el.dataset.suffix || '')));
    b.dataset.state = 'done';
  }

  let running = 0;
  async function runBlock(b) {
    if (!('pending' in b.dataset)) return;
    running++;
    try { await runBlockInner(b); } finally { running--; }
  }
  async function runBlockInner(b) {
    delete b.dataset.pending;
    b.dataset.state = 'running';
    const contact = b.id === 'contact';
    const typed = $('.typed', b);
    const text = typed.dataset.text;
    setAgent('working', text);
    // finish() may complete this block early (the reader scrolled past it): stop animating then.
    const alive = () => b.dataset.state === 'running';
    typed.textContent = '';
    typed.classList.add('typing');
    for (const ch of text) { typed.textContent += ch; await sleep(30 + Math.random() * 30); if (!alive()) return; }
    await sleep(240);
    if (!alive()) return;
    typed.classList.remove('typing');

    if (b.dataset.fx) {
      if (b.dataset.fx === 'snow') FX.snow(11000);
      if (b.dataset.fx === 'matrix') FX.matrix(4200);
      b.dataset.state = 'done';
      setAgent('turn');
      return;
    }

    const st = $('.agent-state', b) || document.createElement('span');
    st.textContent = 'working…';
    st.className = 'agent-state working';
    const tr = $('.trace', b);
    const sum = $('summary', tr);
    tr.open = true;
    const items = $$('.trace li', b);
    for (let i = 0; i < items.length; i++) {
      await sleep(190);
      if (!alive()) return;
      items[i].classList.add('in');
      sum.textContent = `working… ${i + 1}/${items.length}`;
      if (items[i].dataset.tab) agentTab(items[i].dataset.tab);
    }
    await sleep(260);
    if (!alive()) return;
    sum.textContent = sum.dataset.done;
    tr.open = state.trace;
    st.textContent = contact ? 'needs you' : 'done';
    st.className = 'agent-state' + (contact ? ' needs' : '');

    if (b.id === 'whoami') portrait(false);
    if (b.id === 'fun') loadPromo();
    const answer = $('.answer', b);
    for (const el of $$('.rv', answer)) {
      el.classList.add('in');
      if (el.dataset.tab) {
        agentTab(el.dataset.tab);
        if (el.dataset.tab === 'needs') { setAgent('needs', 'Claude Code asks you'); await sleep(1500); if (!alive()) return; el.classList.add('passed'); setAgent('working', text); }
      }
      $$('[data-count]', el).forEach(countUp);
      await sleep(el.closest('.steps') ? 420 : el.matches('.row, .gitlog li') ? 22 : 80);
      if (!alive()) return;
    }
    b.dataset.state = 'done';
    setAgent(contact ? 'needs' : 'turn');
  }

  let chain = Promise.resolve();
  const visible = new Set();
  function enqueue(b) {
    if (!('pending' in b.dataset) || b.dataset.queued) return;
    b.dataset.queued = '1';
    chain = chain.then(() => runBlock(b)).catch(console.error);
  }
  const runIO = new IntersectionObserver((entries) => {
    for (const e of entries) {
      const b = e.target;
      if (e.isIntersecting) visible.add(b); else visible.delete(b);
      if (!e.isIntersecting || !('pending' in b.dataset)) continue;
      // Blocks above that the reader skipped are scrollback: complete them at once so this one runs now.
      for (const a of blocks) {
        if (a === b) break;
        if (!visible.has(a) && ('pending' in a.dataset || a.dataset.state === 'running')) finish(a);
      }
      enqueue(b);
    }
  }, { rootMargin: '0px 0px -22% 0px' });

  function countUp(el) {
    const to = Number(el.dataset.count), suf = el.dataset.suffix || '';
    const t0 = performance.now();
    const step = (t) => {
      const k = Math.min(1, (t - t0) / 900);
      el.textContent = Math.round(to * (1 - Math.pow(1 - k, 3))) + suf;
      if (k < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  /* ───────── portrait: ASCII first, then the real photo ───────── */
  const fig = $('#portrait');
  const pre = $('.ascii', fig);
  function sizeAscii() { pre.style.fontSize = (fig.clientWidth / (76 * 0.602)).toFixed(2) + 'px'; }
  addEventListener('resize', sizeAscii);
  let asciiReady = false;
  function ensureAscii() {
    if (asciiReady || !window.PORTRAIT_ASCII) return asciiReady;
    pre.innerHTML = FX.asciiHTML();
    sizeAscii();
    asciiReady = true;
    return true;
  }
  // ASCII is the default look; the reader can switch to the photo or the anime portrait.
  ensureAscii();
  if (state.anim) $$('.row-a', pre).forEach((r) => (r.style.opacity = 0));
  async function portrait(instant) {
    if (!asciiReady) { if (!window.PORTRAIT_ASCII) setPortrait('photo'); return; }
    const rows = $$('.row-a', pre);
    if (instant || !state.anim) { rows.forEach((r) => (r.style.opacity = 1)); return; }
    for (const r of rows) { r.style.opacity = 1; await sleep(16); }
  }
  const PORTRAITS = {
    photo: ['assets/portrait.jpg', 'Petar Nojner, smiling, in a navy blazer, arms crossed'],
    anime: ['assets/petar-anime-crop.png', 'Anime illustration of Petar pointing at you'],
  };
  function setPortrait(mode) {
    if (!['ascii', 'photo', 'anime'].includes(mode)) return false;
    if (mode === 'ascii' && !ensureAscii()) return false;
    if (mode === 'ascii') $$('.row-a', pre).forEach((r) => (r.style.opacity = 1));
    else {
      const img = $('img', fig);
      img.src = PORTRAITS[mode][0];
      img.alt = PORTRAITS[mode][1];
      if (state.anim) { fig.classList.remove('scan'); void fig.offsetWidth; fig.classList.add('scan'); setTimeout(() => fig.classList.remove('scan'), 1500); }
    }
    fig.dataset.mode = mode;
    fig.classList.toggle('ascii-mode', mode === 'ascii');
    $$('[data-portrait]').forEach((b) => b.classList.toggle('on', b.dataset.portrait === mode));
    return true;
  }

  function loadPromo() {
    const img = $('.promo img');
    if (img && !img.src) img.src = img.dataset.src;
  }
  new IntersectionObserver((es, io) => { if (es.some((e) => e.isIntersecting)) { loadPromo(); io.disconnect(); } }, { rootMargin: '600px' }).observe($('.promo'));

  if (state.anim) blocks.forEach((b) => runIO.observe(b));
  else blocks.forEach(finish);

  /* ───────── where the reader is ───────── */
  const order = ['boot', ...SECTIONS.map((s) => s.id)];
  const secIO = new IntersectionObserver((entries) => {
    for (const e of entries) if (e.isIntersecting) setCurrent(e.target.dataset.section);
  }, { rootMargin: '-38% 0px -58% 0px' });
  $$('[data-section]').forEach((s) => secIO.observe(s));

  function nextSection() {
    const i = order.indexOf(state.current);
    return SECTIONS[i] || null; // order has boot at 0, so SECTIONS[i] is the one after current
  }
  function setCurrent(id) {
    state.current = id;
    const i = order.indexOf(id);
    $$('.chip').forEach((c) => { c.classList.toggle('current', c.dataset.chip === id); c.classList.remove('next'); });
    const nx = nextSection();
    if (nx) { const c = $(`.chip[data-chip="${nx.id}"]`); if (c) c.classList.add('next'); }
    if (!running) {
      const contactDone = $('#contact').dataset.state === 'done';
      if (id === 'contact' && contactDone) setAgent('needs');
      else if (id !== 'contact' && $('#tab-main').dataset.state === 'needs') setAgent('turn');
    }
    $('#sb-section').textContent = id === 'boot' ? 'start' : `${id} ${i}/${SECTIONS.length}`;
    $('#sb-bar').style.width = `${(i / SECTIONS.length) * 100}%`;
    const cur = $('.chip.current');
    if (cur) chips.scrollTo({ left: cur.offsetLeft - 40, behavior: state.anim ? 'smooth' : 'auto' });
    updateGhost();
  }

  function goTo(id, { quiet } = {}) {
    const el = document.getElementById(id);
    if (!el) return;
    // Everything above the target is history: finish it at once, as a terminal's scrollback would.
    if (blocks.includes(el)) for (const b of blocks) {
      if (b === el) break;
      finish(b);
    }
    el.scrollIntoView({ behavior: state.anim ? 'smooth' : 'auto', block: 'start' });
    if (blocks.includes(el)) enqueue(el);
    if (!quiet) history.replaceState(null, '', '#' + id);
  }

  /* ───────── the prompt ───────── */
  const input = $('#cmd');
  const ghost = $('#ghost');
  const hint = $('#hint');
  const out = $('#out');
  let outTimer = 0;

  const CANDIDATES = [
    ...SECTIONS.map((s) => s.cmd),
    'vt whoami --anime', 'vt whoami --photo', 'vt whoami --ascii', 'vt help', 'startx', 'vt web',
    ...FILTERS.slice(1).map((f) => `vt projects --${f}`),
    ...catalog.map((p) => `vt open ${p.id}`),
    'vt matrix', 'vt snow', 'vt snake', 'vt quiz', ...THEMES.map((t) => `vt theme ${t}`),
    'vt trace on', 'vt trace off', 'vt motion on', 'vt motion off',
    'help', 'clear', 'whoami', 'git log', 'ls', 'sudo hire petar', 'java -version',
  ];

  function print(html, sticky) {
    out.innerHTML = html;
    out.classList.add('show');
    clearTimeout(outTimer);
    if (!sticky) outTimer = setTimeout(() => out.classList.remove('show'), 7000);
  }
  out.addEventListener('mouseenter', () => clearTimeout(outTimer));
  out.addEventListener('mouseleave', () => (outTimer = setTimeout(() => out.classList.remove('show'), 3000)));

  function updateGhost() {
    const v = input.value;
    state.completion = '';
    if (state.pendingFix && !v) {
      ghost.innerHTML = '';
      hint.innerHTML = '<kbd>y</kbd> yes · <kbd>n</kbd> no';
      return;
    }
    if (!v) {
      const nx = nextSection();
      const cmd = nx ? nx.cmd : 'vt snake';
      state.completion = cmd;
      ghost.innerHTML = esc(cmd);
      hint.innerHTML = `<kbd>↵</kbd> ${esc(nx ? 'next: ' + nx.hint : 'one more game?')}`;
      return;
    }
    const low = v.toLowerCase();
    const hit = CANDIDATES.find((c) => c.startsWith(low) && c.length > low.length);
    if (hit) {
      state.completion = hit;
      ghost.innerHTML = `<span class="pre">${esc(v)}</span>${esc(hit.slice(v.length))}`;
      hint.innerHTML = '<kbd>→</kbd> accept';
    } else {
      ghost.innerHTML = '';
      hint.innerHTML = '<kbd>↵</kbd> run';
    }
  }
  input.addEventListener('input', () => { state.hIdx = -1; updateGhost(); });
  input.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      let line = input.value.trim();
      if (!line && !state.pendingFix) line = state.completion;
      input.value = '';
      execute(line, true);
      updateGhost();
    } else if ((e.key === 'Tab' || (e.key === 'ArrowRight' && input.selectionStart === input.value.length)) && input.value && state.completion) {
      e.preventDefault();
      input.value = state.completion;
      updateGhost();
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      if (!state.history.length) return;
      e.preventDefault();
      state.hIdx = Math.max(-1, Math.min(state.history.length - 1, state.hIdx + (e.key === 'ArrowUp' ? 1 : -1)));
      input.value = state.hIdx < 0 ? '' : state.history[state.hIdx];
      updateGhost();
    } else if (e.key === 'Escape') {
      input.value = '';
      input.blur();
      updateGhost();
    }
  });

  /* ───────── commands ───────── */
  function lev(a, b) {
    const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
    for (let j = 1; j <= b.length; j++) d[0][j] = j;
    for (let i = 1; i <= a.length; i++) for (let j = 1; j <= b.length; j++)
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[a.length][b.length];
  }
  function suggest(line) {
    const low = line.toLowerCase();
    let best = null, score = Infinity;
    for (const c of CANDIDATES) {
      const s = lev(low, c);
      if (s < score) { score = s; best = c; }
    }
    // also try with a missing "vt "
    for (const c of CANDIDATES) {
      if (!c.startsWith('vt ')) continue;
      const s = lev(low, c.slice(3)) + 0.5;
      if (s < score) { score = s; best = c; }
    }
    return score <= Math.max(2, Math.floor(low.length / 4)) ? best : null;
  }

  function findProject(q) {
    if (!q) return null;
    const k = q.toLowerCase().replace(/[^a-z0-9]/g, '');
    const norm = (s) => s.toLowerCase().replace(/[^a-z0-9]/g, '');
    return catalog.find((p) => norm(p.id) === k || norm(p.name) === k) || P.find((p) => norm(p.id).startsWith(k) || norm(p.name).startsWith(k)) || P.find((p) => norm(p.name).includes(k));
  }

  function helpText() {
    return `<span class="o-ok">vt — portfolio commands</span>\n` +
      SECTIONS.map((s) => `  ${s.cmd.padEnd(16)}${esc(s.hint)}`).join('\n') +
      `\n  ${'vt open <name>'.padEnd(16)}open a project in the side panel\n  ${'vt theme <name>'.padEnd(16)}${THEMES.join(' | ')}\n  ${'vt matrix · vt snow · vt snake · vt quiz'}\n  ${'vt trace on'.padEnd(16)}show every agent tool call (for engineers)\n  ${'⌘P'.padEnd(16)}go to anything\n  ${'startx'.padEnd(16)}open the web view (the classic portfolio)`;
  }

  function execute(raw, typed) {
    const line = (raw || '').trim();
    if (state.pendingFix) {
      const fix = state.pendingFix;
      state.pendingFix = null;
      if (/^(y|yes|)$/i.test(line)) return execute(fix, true);
      if (/^(n|no)$/i.test(line)) return print('<span class="dim">ok, not changed</span>');
    }
    if (!line) return;
    if (typed) {
      state.history = [line, ...state.history.filter((h) => h !== line)].slice(0, 40);
      localStorage.setItem('vtp-history', JSON.stringify(state.history));
      state.hIdx = -1;
    }
    const echo = `<span class="o-cmd">% ${esc(line)}</span>\n`;
    let t = line.split(/\s+/);
    let head = t[0].toLowerCase();
    if (head === 'viperterm') head = 'vt';
    const ok = (msg) => print(echo + msg);

    if (head !== 'vt') {
      // a few shell habits
      switch (head) {
        case 'help': case '?': case 'man': return print(echo + helpText(), true);
        case 'whoami': return execute('vt whoami');
        case 'ls': return execute(t[1] && /contact/.test(t[1]) ? 'vt contact' : 'vt projects');
        case 'cd': { const s = (t[1] || '').replace(/[~/.]/g, ''); return s ? execute('vt ' + s) : execute('clear'); }
        case 'git': return /log|shortlog|blame/.test(t[1] || '') ? execute('vt career') : ok(`git: try <b>git log</b> — it shows the career`);
        case 'clear': case 'reset': case 'top': window.scrollTo({ top: 0, behavior: state.anim ? 'smooth' : 'auto' }); return ok('<span class="dim">back to the top. The scrollback stays — it’s a portfolio.</span>');
        case 'startx': case 'gui': case 'web': return openWeb(echo);
        case 'open': return /web/.test(line) ? openWeb(echo) : execute('vt ' + line);
        case 'exit': case 'logout': case 'quit': case ':q': case ':wq': return ok('There is no exit. Only <b>vt contact</b> — or <b>startx</b> for the web view. 🐍');
        case 'sudo': return /hire/.test(line) ? (ok('[sudo] password for visitor: ********\n<span class="o-ok">permission granted.</span> Opening a channel to Petar…'), setTimeout(() => goTo('contact'), 700)) : ok('visitor is not in the sudoers file. This incident will be reported to Petar. 🙂');
        case 'rm': return ok('<span class="o-err">nice try.</span> Nothing here is deletable, not even the bugs.');
        case 'vim': case 'vi': case 'nano': case 'emacs': case 'code': return ok('This is a portfolio, not an editor. <span class="dim">(:q works, though)</span>');
        case 'java': return ok('openjdk version "21" · petar: 8+ years on the JVM · <a href="#java" data-run="vt java">vt java</a>');
        case 'mvn': case 'gradle': case './mvnw': case './gradlew': return ok('[INFO] Tests run: 128, Failures: 0\n<span class="o-ok">[INFO] BUILD SUCCESS</span> <span class="dim">(ViperTerm’s 128 unit tests, to be fair — they’re TypeScript)</span>');
        case 'npm': case 'pnpm': case 'yarn': return ok('> petar@8.0.0 dev\n<span class="o-ok">ready</span> on http://localhost:portfolio');
        case 'echo': return ok(esc(t.slice(1).join(' ')));
        case 'date': return ok(new Date().toString());
        case 'pwd': return ok('/Users/visitor/petar/portfolio');
        case 'cat': return /readme/i.test(line) ? execute('vt whoami') : ok('cat: try <b>cat README.md</b>');
        case 'claude': case 'codex': case 'cursor': case 'gemini': return execute('vt agentic');
        case 'matrix': case 'snow': case 'snake': case 'quiz': case 'theme': case 'projects': case 'trace': case 'motion':
          return execute('vt ' + line);
      }
      const plain = head.replace(/^-+/, '');
      if (SECTIONS.some((s) => s.id === plain) || ALIASES[plain]) return execute('vt ' + plain);
      const fix = suggest(line);
      if (fix) { state.pendingFix = fix; updateGhost(); return print(echo + `<span class="o-ask">zsh: correct '${esc(line)}' to '${esc(fix)}'? [y/n]</span>`, true); }
      return ok(`<span class="o-err">zsh: command not found: ${esc(head)}</span> · try <b>vt help</b> or <kbd>⌘P</kbd>`);
    }

    const sub = (t[1] || 'help').toLowerCase().replace(/^-+/, '');
    const args = t.slice(2);
    const arg = (args[0] || '').toLowerCase().replace(/^-+/, '');
    const id = SECTIONS.some((s) => s.id === sub) ? sub : ALIASES[sub];

    if (sub === 'projects' && arg) {
      $('#projects-more').open = true;
      goTo('projects');
      if (!filterProjects(arg)) ok(`<span class="o-err">unknown filter ${esc(arg)}</span> · ${FILTERS.map((f) => '--' + f).join(' ')}`);
      return;
    }
    if (sub === 'whoami' && setPortrait(arg)) { goTo('whoami'); return ok(`portrait → <span class="o-ok">${arg}</span>`); }
    if (sub === 'quiz') { goTo('workshops'); setTimeout(() => { const b = $('#quiz .q-opt'); if (b) b.focus({ preventScroll: true }); }, 900); return ok('quiz ready · keys 1–4 or click'); }
    if (id) {
      goTo(id);
      return typed ? ok(`<span class="dim">→ ${esc(SECTIONS.find((s) => s.id === id).hint)}</span>`) : undefined;
    }
    switch (sub) {
      case 'help': case 'guide': return print(echo + helpText(), true);
      case 'open': case 'link': case 'skills': {
        const p = findProject(sub === 'skills' ? 'speedx' : args.join(' '));
        if (!p) return ok(`<span class="o-err">vt open: no project matches '${esc(args.join(' '))}'</span> · try ${P.slice(0, 6).map((x) => x.id).join(', ')}…`);
        openPanel(p);
        return ok(`<span class="o-ok">opened</span> ${esc(p.name)} in the side panel · <kbd>esc</kbd> closes`);
      }
      case 'matrix': FX.matrix(6000); return ok('<span class="o-ok">wake up, visitor…</span> <span class="dim">(6 s)</span>');
      case 'snow': return ok(FX.snow() ? '❄ snow on · <b>vt snow</b> again to stop' : 'snow off');
      case 'snake': FX.snake(); return ok('🐍 arrows / WASD · esc leaves');
      case 'theme': {
        if (!THEMES.includes(arg)) return ok(`themes: ${THEMES.map((x) => (x === root.dataset.theme ? `<b>${x}</b>` : x)).join(' · ')} · <b>vt theme matrix</b>`);
        setTheme(arg);
        return ok(`theme → <span class="o-ok">${arg}</span>`);
      }
      case 'trace': setTrace(arg ? arg === 'on' : !state.trace); return ok(`trace ${state.trace ? 'on: every tool call is visible' : 'off'}`);
      case 'motion': setMotion(arg ? arg === 'on' : !state.anim); return ok(`motion ${state.anim ? 'on' : 'off: everything appears at once'}`);
      case 'env': setTimeout(() => goTo('contact'), 600); return ok('In ViperTerm, <b>vt env prod payments-api</b> opens Argo CD, logs or the app.\nHere: <span class="o-ok">production-ready Petar</span> →');
      case 'notify': return ok(`🔔 ${esc(args.join(' ') || 'migration done')} <span class="dim">(ViperTerm sends this as a desktop notification)</span>`);
      case 'web': case 'ext': case 'gui': case 'startx': return openWeb(echo);
      case 'sprint': return ok('⌨️ Type sprint lives in the real app · <a href="#fun" data-run="vt fun">download ViperTerm</a>');
      case 'clear': return execute('clear');
    }
    const fix = suggest(line);
    if (fix) { state.pendingFix = fix; updateGhost(); return print(echo + `<span class="o-ask">vt: correct '${esc(line)}' to '${esc(fix)}'? [y/n]</span>`, true); }
    return ok(`<span class="o-err">vt: unknown command '${esc(sub)}'</span> · try <b>vt help</b>`);
  }

  /* ───────── web view ───────── */
  function openWeb(echo = '') {
    print(echo + 'starting X server… <span class="o-ok">✓</span>\nopening the web view →', true);
    setTimeout(() => { location.href = 'web/'; }, state.anim ? 650 : 0);
  }

  /* ───────── panel ───────── */
  const panel = $('#panel');
  let lastFocus = null;
  function openPanel(p) {
    const first = p.links && p.links[0];
    const addr = first ? new URL(first.href, location.href).href.replace(/^https?:\/\//, '') : `nokibuzz.github.io/petarnojner/#${p.id}`;
    $('#panel-addr').textContent = addr;
    const ext = $('#panel-ext');
    ext.href = first ? first.href : window.LINKS.classic;
    $('#panel-body').innerHTML = `
      <p class="p-kind">${esc(p.kind)} · ${esc(p.status)}</p>
      <h2>${p.icon ? `<img src="${esc(p.icon)}" alt="" width="40" height="40"> ` : ''}${esc(p.name)}</h2>
      ${p.members ? '' : `<p class="p-tag">${esc(p.tagline)}</p>`}
      ${p.media ? `<figure><img src="${p.media.src}" alt="${esc(p.media.alt)}" loading="lazy"><figcaption>${esc(p.media.label)}</figcaption></figure>` : ''}
      ${p.summary ? `<p>${esc(p.summary)}</p>` : ''}
      ${p.did ? `<h3>what I did</h3><ul>${p.did.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
      ${p.facts ? `<h3>measured</h3><ul class="facts">${p.facts.map((d) => `<li>${esc(d)}</li>`).join('')}</ul>` : ''}
      ${p.members ? `<div class="viper-projects">${p.members.map((id) => {
        const project = P.find((item) => item.id === id);
        return `<button data-open="${esc(id)}"><strong>${esc(project.name)} →</strong>
          <span>${esc(project.tagline)}</span></button>`;
      }).join('')}</div>` : ''}
      ${p.stack ? `<h3>stack</h3><div class="stack">${p.stack.map((s) => `<span>${esc(s)}</span>`).join('')}</div>` : ''}
      ${p.note ? `<p class="p-note">${esc(p.note)}</p>` : ''}
      ${p.links.length ? `<div class="p-links">${p.links.map((l, i) => `<a class="btn ${i === 0 ? 'primary' : ''}" href="${l.href}" target="_blank" rel="noopener">${esc(l.label)} ↗</a>`).join('')}</div>` : ''}
      <p class="p-cmd">% vt open ${esc(p.id)} · <kbd>esc</kbd> closes · <a href="#" data-run="vt projects">all projects</a></p>`;
    $('#panel-body').scrollTop = 0;
    if (!document.body.classList.contains('panel-open')) lastFocus = document.activeElement;
    document.body.classList.add('panel-open');
    panel.setAttribute('aria-hidden', 'false');
    $('[data-panel="close"]').focus({ preventScroll: true });
  }
  function closePanel() {
    if (!document.body.classList.contains('panel-open')) return false;
    document.body.classList.remove('panel-open');
    panel.setAttribute('aria-hidden', 'true');
    if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
    return true;
  }

  /* ───────── palette ───────── */
  const pal = $('#palette');
  const palInput = $('#pal-input');
  const palList = $('#pal-list');
  let palItems = [], palSel = 0;
  const PAL_ALL = [
    ...SECTIONS.map((s) => ({ g: 'go', label: s.cmd, hint: s.hint, run: s.cmd })),
    ...catalog.map((p) => ({ g: 'project', label: p.name, hint: p.tagline, run: `vt open ${p.id}` })),
    { g: 'fun', label: 'vt matrix', hint: 'green rain', run: 'vt matrix' },
    { g: 'fun', label: 'vt snow', hint: 'toggle snow', run: 'vt snow' },
    { g: 'fun', label: 'vt snake', hint: 'the viper mini game', run: 'vt snake' },
    { g: 'fun', label: 'vt quiz', hint: 'three interview questions', run: 'vt quiz' },
    ...THEMES.map((t) => ({ g: 'theme', label: `vt theme ${t}`, hint: 'change the colors', run: `vt theme ${t}` })),
    { g: 'view', label: 'vt trace on/off', hint: 'show every agent tool call', run: 'vt trace' },
    { g: 'view', label: 'vt motion on/off', hint: 'animations', run: 'vt motion' },
    { g: 'link', label: 'Email Petar', hint: window.LINKS.email, href: 'mailto:' + window.LINKS.email },
    { g: 'link', label: 'LinkedIn', hint: 'full history', href: window.LINKS.linkedin },
    { g: 'link', label: 'GitHub', hint: 'github.com/nokibuzz', href: window.LINKS.github },
    { g: 'link', label: 'Intro video', hint: 'YouTube · 1:37', href: window.LINKS.video },
    { g: 'web', label: 'startx · open web view', hint: 'the classic portfolio', run: 'startx' },
  ];
  function openPalette() {
    pal.hidden = false;
    palInput.value = '';
    renderPalette();
    palInput.focus();
  }
  function closePalette() { if (pal.hidden) return false; pal.hidden = true; return true; }
  function renderPalette() {
    const q = palInput.value.toLowerCase().trim();
    const match = (it) => {
      if (!q) return 1;
      const label = it.label.toLowerCase();
      if (label.includes(q)) return 3;
      if (`${it.hint} ${it.g}`.toLowerCase().includes(q)) return 2;
      let i = 0;
      for (const ch of label) if (ch === q[i]) i++;
      return i === q.length ? 1 : 0;
    };
    let scored = PAL_ALL.map((it) => [match(it), it]).filter(([m]) => m);
    if (scored.some(([m]) => m > 1)) scored = scored.filter(([m]) => m > 1); // loose matches only when nothing better
    palItems = scored.sort((a, b) => b[0] - a[0]).map(([, it]) => it).slice(0, 40);
    palSel = 0;
    palList.innerHTML = palItems.map((it, i) => `<li role="option" data-i="${i}" class="${i === 0 ? 'sel' : ''}"><span><span class="pl-group">${it.g}</span><span class="pl-label">${esc(it.label)}</span></span><span class="pl-hint">${esc(it.hint)}</span></li>`).join('') || '<li class="dim">nothing matches</li>';
  }
  function palRun(i) {
    const it = palItems[i];
    if (!it) return;
    closePalette();
    if (it.href) window.open(it.href, it.href.startsWith('mailto') ? '_self' : '_blank', 'noopener');
    else execute(it.run, true);
  }
  palInput.addEventListener('input', renderPalette);
  palInput.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      palSel = (palSel + (e.key === 'ArrowDown' ? 1 : -1) + palItems.length) % Math.max(1, palItems.length);
      $$('li', palList).forEach((li, i) => li.classList.toggle('sel', i === palSel));
      const sel = $('li.sel', palList);
      if (sel) sel.scrollIntoView({ block: 'nearest' });
    } else if (e.key === 'Enter') { e.preventDefault(); palRun(palSel); }
    else if (e.key === 'Escape') { e.preventDefault(); closePalette(); }
  });
  palList.addEventListener('click', (e) => { const li = e.target.closest('li[data-i]'); if (li) palRun(Number(li.dataset.i)); });
  pal.addEventListener('mousedown', (e) => { if (e.target === pal) closePalette(); });

  /* ───────── quiz ───────── */
  const Q = window.QUIZ;
  let qi = 0, qScore = 0;
  function renderQuiz() {
    const body = $('#quiz-body');
    if (qi >= Q.length) {
      $('#quiz-score').textContent = `${qScore} / ${Q.length}`;
      body.innerHTML = `<p class="q-text">${qScore === Q.length ? '3 / 3 — you’d do well in my workshop. 🐍' : `${qScore} / ${Q.length} — that’s what workshops are for.`}</p>
        <p class="q-why">ViperTerm has 123 of these across 8 topics: <code>vt quiz java | spring | react | ts | devops | sql | design | git</code></p>
        <p class="q-next"><button class="btn" data-quiz="again">again</button></p>`;
      return;
    }
    const q = Q[qi];
    $('#quiz-score').textContent = `question ${qi + 1} / ${Q.length} · score ${qScore}`;
    body.innerHTML = `<p class="q-text">${esc(q.q)}</p><div class="q-opts">${q.options.map((o, i) => `<button class="q-opt" data-opt="${i}"><span class="kn">${i + 1}</span>${esc(o)}</button>`).join('')}</div><div class="q-after"></div>`;
  }
  function pickQuiz(n) {
    const q = Q[qi];
    const opts = $$('#quiz .q-opt');
    if (!q || !opts.length || opts[0].disabled) return;
    opts.forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('right'); else if (i === n) b.classList.add('wrong'); });
    if (n === q.answer) qScore++;
    $('#quiz .q-after').innerHTML = `<p class="q-why">${n === q.answer ? '<span class="ok">✓ right.</span>' : '<span class="bad">✗ not quite.</span>'} ${esc(q.why)}</p><p class="q-next"><button class="btn primary" data-quiz="next">next ↵</button></p>`;
    $('#quiz [data-quiz="next"]').focus({ preventScroll: true });
  }
  $('#quiz').addEventListener('click', (e) => {
    const o = e.target.closest('[data-opt]');
    if (o) return pickQuiz(Number(o.dataset.opt));
    const a = e.target.closest('[data-quiz]');
    if (!a) return;
    if (a.dataset.quiz === 'again') { qi = 0; qScore = 0; } else qi++;
    renderQuiz();
    const first = $('#quiz .q-opt, #quiz [data-quiz]');
    if (first) first.focus({ preventScroll: true });
  });
  $('#quiz').addEventListener('keydown', (e) => {
    if (/^[1-4]$/.test(e.key)) { e.preventDefault(); e.stopPropagation(); pickQuiz(Number(e.key) - 1); }
  });
  renderQuiz();

  /* ───────── contact topics ───────── */
  $$('[data-topic]').forEach((b) => b.addEventListener('click', () => {
    $$('[data-topic]').forEach((x) => x.classList.toggle('on', x === b));
    $('#mail-btn').href = `mailto:${window.LINKS.email}?subject=${encodeURIComponent(b.dataset.topic)}`;
  }));

  /* ───────── settings ───────── */
  function scalesSVG(color, opacity) {
    return `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' width='44' height='38'><path d='M0 19 Q11 0 22 19 Q33 0 44 19 M-22 38 Q-11 19 0 38 Q11 19 22 38 Q33 19 44 38 Q55 19 66 38' fill='none' stroke='${color}' stroke-opacity='${opacity}' stroke-width='1.2'/></svg>`)}")`;
  }
  function setTheme(name) {
    if (!THEMES.includes(name)) name = 'viper';
    root.dataset.theme = name;
    const [bg, scale, op] = THEME_META[name];
    root.style.setProperty('--scales', scale ? scalesSVG(scale, op) : 'none');
    $('meta[name="theme-color"]').setAttribute('content', bg);
    $('#sb-theme').textContent = `theme: ${name}`;
    $$('.theme-sw').forEach((b) => b.classList.toggle('on', b.dataset.run === `vt theme ${name}`));
    localStorage.setItem('vtp-theme', name);
  }
  function setTrace(on) {
    state.trace = on;
    localStorage.setItem('vtp-trace', on ? 'on' : 'off');
    const tb = $('#sb-trace'); if (tb) tb.textContent = `trace: ${on ? 'on' : 'off'}`;
    blocks.forEach((b) => { const tr = $('.trace', b); if (tr && b.dataset.state === 'done') tr.open = on; });
  }
  function setMotion(on) {
    state.anim = on;
    localStorage.setItem('vtp-motion', on ? 'on' : 'off');
    root.classList.toggle('anim', on);
    $('#sb-motion').textContent = `motion: ${on ? 'on' : 'off'}`;
    if (!on) { blocks.forEach(finish); FX.stop(); setAgent('turn'); }
  }
  setTheme(localStorage.getItem('vtp-theme') || 'viper');
  $('#sb-motion').textContent = `motion: ${state.anim ? 'on' : 'off'}`;

  /* ───────── clicks and keys ───────── */
  document.addEventListener('click', (e) => {
    const r = e.target.closest('[data-run]');
    if (r) {
      e.preventDefault();
      const cmd = r.dataset.run;
      if (cmd === 'palette') return openPalette();
      return execute(cmd, false);
    }
    const o = e.target.closest('[data-open]');
    if (o) { const p = findProject(o.dataset.open); if (p) { openPanel(p); print(`<span class="o-cmd">% vt open ${esc(p.id)}</span>`); } return; }
    const f = e.target.closest('[data-filter]');
    if (f) return filterProjects(f.dataset.filter);
    if (e.target.closest('[data-panel="close"]')) return closePanel();
    const pm = e.target.closest('[data-portrait]');
    if (pm) return setPortrait(pm.dataset.portrait);
    const w = e.target.closest('[data-web]');
    if (w && !(e.metaKey || e.ctrlKey || e.shiftKey || e.button === 1)) { e.preventDefault(); return openWeb('<span class="o-cmd">% startx</span>\n'); }
  });
  $('.prompt').addEventListener('click', () => input.focus());

  document.addEventListener('keydown', (e) => {
    const mod = e.metaKey || e.ctrlKey;
    if (mod && e.key.toLowerCase() === 'p') { e.preventDefault(); return pal.hidden ? openPalette() : closePalette(); }
    if (e.key === 'Escape') { if (closePalette() || closePanel()) return; }
    if (mod || e.altKey || !pal.hidden || !$('#snake').hidden) return;
    const tag = (document.activeElement && document.activeElement.tagName) || '';
    if (tag === 'INPUT' || tag === 'TEXTAREA') return;
    if (e.key.length === 1 && /[a-z/?:.]/i.test(e.key)) {
      if (e.key === '/') e.preventDefault();
      input.focus({ preventScroll: true });
    }
  });

  /* ───────── start ───────── */
  setAgent('turn');
  setCurrent('boot');
  const start = location.hash.slice(1);
  if (start && document.getElementById(start) && order.includes(start)) setTimeout(() => goTo(start, { quiet: true }), 50);
  window.vt = execute; // for the curious: vt('vt matrix') in the console
})();
