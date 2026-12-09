/* Hero background: a faint wall of code that types itself. */
(function () {
  var host = document.querySelector('.hero-code');
  if (!host) return;

  var SNIPPETS = [
    '# clone search: find similar fragments across repositories',
    'def search_clones(query, index, k=10):',
    '    tokens = normalize(tokenize(query))',
    '    candidates = index.lookup(ngrams(tokens, n=4))',
    '    ranked = sorted(candidates, key=lambda c: similarity(tokens, c), reverse=True)',
    '    return [c for c in ranked[:k] if c.score > 0.8]',
    '',
    'class ProficiencyAnalyzer:',
    '    """Map language constructs to CEFR-style levels."""',
    '    def __init__(self, rules):',
    '        self.rules = rules',
    '',
    '    def level(self, ast_node):',
    '        for rule in self.rules:',
    '            if rule.matches(ast_node):',
    '                return rule.level  # A1 .. C2',
    '        return "A1"',
    '',
    '# evaluate an LLM code reviewer against human judgements',
    'async def evaluate(model, dataset):',
    '    results = []',
    '    for sample in dataset:',
    '        review = await model.review(sample.diff)',
    '        results.append(agreement(review, sample.human_review))',
    '    return mean(results), stdev(results)',
    '',
    'def test_generated_patch(patch, suite):',
    '    repo = checkout(patch.base_commit)',
    '    repo.apply(patch)',
    '    report = suite.run(repo, timeout=300)',
    '    assert report.failed == 0, f"{report.failed} tests failed"',
    '',
    '# orchestrate agents: plan -> implement -> review',
    'pipeline = Orchestrator([',
    '    Planner(model="reasoning"),',
    '    Coder(tools=["edit", "run_tests"]),',
    '    Reviewer(threshold=0.9),',
    '])',
    'for task in backlog:',
    '    result = pipeline.run(task, max_iterations=5)',
    '    log.info("task %s -> %s", task.id, result.status)',
    ''
  ];

  var KW = /^(def|class|return|for|in|if|else|elif|async|await|import|from|assert|lambda|while|with|as|not|and|or|None|True|False)$/;
  var TOKEN = /(#.*$)|("""[^]*?"""|"[^"]*"|'[^']*'|f"[^"]*")|(\b\d+(?:\.\d+)?\b)|([A-Za-z_]\w*)|(\s+)|(.)/g;

  function tokenize(line) {
    var out = [], m;
    TOKEN.lastIndex = 0;
    while ((m = TOKEN.exec(line)) !== null) {
      if (m[0] === '') { TOKEN.lastIndex++; continue; }
      var cls = '';
      if (m[1]) cls = 'c-com';
      else if (m[2]) cls = 'c-str';
      else if (m[3]) cls = 'c-num';
      else if (m[4]) {
        if (KW.test(m[4])) cls = 'c-kw';
        else if (line.charAt(TOKEN.lastIndex) === '(') cls = 'c-fn';
      }
      out.push({ cls: cls, text: m[0] });
    }
    return out;
  }

  var lines = SNIPPETS.map(tokenize);
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var MAX_LINES = 40;

  function newLine() {
    var el = document.createElement('div');
    el.className = 'code-line';
    host.appendChild(el);
    while (host.children.length > MAX_LINES) host.removeChild(host.firstChild);
    return el;
  }

  function renderStatic() {
    lines.forEach(function (toks) {
      var el = newLine();
      toks.forEach(function (t) {
        var s = document.createElement('span');
        if (t.cls) s.className = t.cls;
        s.textContent = t.text;
        el.appendChild(s);
      });
      if (!toks.length) el.textContent = ' ';
    });
  }

  if (reduce) { renderStatic(); return; }

  var caret = document.createElement('span');
  caret.className = 'code-caret';

  var li = 0, ti = 0, ci = 0, lineEl = null, spanEl = null;
  var running = false, timer = null;

  function step() {
    if (!running) return;
    var toks = lines[li];
    if (!lineEl) { lineEl = newLine(); lineEl.appendChild(caret); }

    if (ti >= toks.length) {
      // end of line
      if (!toks.length) lineEl.insertBefore(document.createTextNode(' '), caret);
      li = (li + 1) % lines.length; ti = 0; ci = 0; lineEl = null; spanEl = null;
      timer = setTimeout(step, 120 + Math.random() * 260);
      return;
    }

    var tok = toks[ti];
    if (!spanEl) {
      spanEl = document.createElement('span');
      if (tok.cls) spanEl.className = tok.cls;
      lineEl.insertBefore(spanEl, caret);
    }
    // leading indentation appears at once, like an editor auto-indent
    if (ti === 0 && /^\s+$/.test(tok.text)) {
      spanEl.textContent = tok.text; ci = tok.text.length;
    } else {
      spanEl.textContent += tok.text.charAt(ci++);
    }
    if (ci >= tok.text.length) { ti++; ci = 0; spanEl = null; }

    timer = setTimeout(step, 18 + Math.random() * 45);
  }

  function start() { if (!running) { running = true; step(); } }
  function stop() { running = false; clearTimeout(timer); }

  // Pre-fill some lines so the wall is not empty at first paint.
  var prefill = 30;
  for (var i = 0; i < prefill; i++) {
    var toks = lines[i], el = newLine();
    toks.forEach(function (t) {
      var s = document.createElement('span');
      if (t.cls) s.className = t.cls;
      s.textContent = t.text;
      el.appendChild(s);
    });
    if (!toks.length) el.textContent = ' ';
  }
  li = prefill;

  // Only animate while the hero is on screen and the tab is visible.
  var visible = true;
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(function (entries) {
      visible = entries[0].isIntersecting;
      visible && !document.hidden ? start() : stop();
    }).observe(host);
  }
  document.addEventListener('visibilitychange', function () {
    document.hidden || !visible ? stop() : start();
  });
  start();
})();
