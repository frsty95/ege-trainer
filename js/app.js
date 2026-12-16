/* ЕГЭ-тренажёр: простое одностраничное приложение без зависимостей. */
(function () {
  'use strict';

  const SUBJECTS = [window.SUBJECT_RUSSIAN, window.SUBJECT_MATH, window.SUBJECT_INFORMATICS].filter(Boolean);
  const byId = Object.fromEntries(SUBJECTS.map(s => [s.id, s]));
  const app = document.getElementById('app');
  const nav = document.getElementById('subjectNav');

  // ---------- Утилиты ----------
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const h = (html) => { const t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  function normalize(s) {
    return String(s).toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, '').replace(/,/g, '.').replace(/^\+/, '');
  }
  function checkAnswer(problem, given) {
    if (problem.options) return String(given) === String(Array.isArray(problem.answer) ? problem.answer[0] : problem.answer);
    const accepted = Array.isArray(problem.answer) ? problem.answer : [problem.answer];
    const g = normalize(given);
    if (!g) return false;
    return accepted.some(a => {
      const n = normalize(a);
      if (problem.anyOrder) return n.split('').sort().join('') === g.split('').sort().join('');
      if (n === g) return true;
      const x = Number(n), y = Number(g);
      return !isNaN(x) && !isNaN(y) && Math.abs(x - y) < 1e-9;
    });
  }

  // ---------- Статистика (localStorage) ----------
  const KEY = 'ege-trainer-stats-v1';
  let stats;
  try { stats = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { stats = {}; }
  const save = () => { try { localStorage.setItem(KEY, JSON.stringify(stats)); } catch (e) {} };
  function sstat(subj) {
    stats[subj] = stats[subj] || { tasks: {}, quiz: { ok: 0, all: 0 }, cards: {} };
    return stats[subj];
  }
  function recordTask(subj, n, ok) {
    const t = sstat(subj).tasks; t[n] = t[n] || { ok: 0, all: 0 };
    t[n].all++; if (ok) t[n].ok++; save();
  }
  function recordQuiz(subj, ok) { const q = sstat(subj).quiz; q.all++; if (ok) q.ok++; save(); }

  // ---------- Навигация ----------
  function renderNav(active) {
    nav.innerHTML = SUBJECTS.map(s => `<a href="#/${s.id}" class="${s.id === active ? 'active' : ''}">${s.icon} ${esc(s.short)}</a>`).join('');
  }

  const SECTIONS = [
    ['overview', 'Обзор'],
    ['theory', 'Теория'],
    ['cards', 'Карточки'],
    ['quiz', 'Тестер теории'],
    ['tasks', 'Тестер задач'],
    ['sources', 'Материалы'],
  ];

  function route() {
    const parts = location.hash.replace(/^#\/?/, '').split('/').filter(Boolean).map(decodeURIComponent);
    const [sid, section = 'overview', arg] = parts;
    window.scrollTo(0, 0);
    if (!sid || !byId[sid]) { renderNav(null); return renderHome(); }
    const s = byId[sid];
    renderNav(sid);
    app.innerHTML = '';
    app.appendChild(h(`<div><h1>${s.icon} ${esc(s.name)}</h1><p class="muted">${esc(s.subtitle)}</p></div>`));
    app.appendChild(h(`<div class="tabs">${SECTIONS.map(([k, t]) => `<a href="#/${sid}/${k}" class="${k === section ? 'active' : ''}">${t}</a>`).join('')}</div>`));
    const root = document.createElement('div');
    app.appendChild(root);
    ({ overview: renderOverview, theory: renderTheory, cards: renderCards, quiz: renderQuiz, tasks: renderTasks, sources: renderSources }[section] || renderOverview)(s, root, arg);
  }
  window.addEventListener('hashchange', route);

  // ---------- Главная ----------
  function renderHome() {
    const cards = SUBJECTS.map(s => {
      const st = sstat(s.id);
      const solved = Object.values(st.tasks).reduce((a, t) => a + t.all, 0);
      const ok = Object.values(st.tasks).reduce((a, t) => a + t.ok, 0);
      return `<a class="card link subject-card" href="#/${s.id}">
        <div class="bar" style="background:${s.color}"></div>
        <div class="badge">${s.exam.tasks.length} заданий · ${esc(s.exam.time)}</div>
        <h2>${s.icon} ${esc(s.name)}</h2>
        <p class="muted small">${esc(s.subtitle)}</p>
        <p class="small">Теория: <b>${s.theory.length}</b> тем · Карточки: <b>${s.cards.length}</b> · Вопросы: <b>${s.quiz.length}</b> · Задачи: <b>${s.problems.length}</b>${(window.GENERATORS[s.id] || []).length ? ' + генератор' : ''}</p>
        <p class="small muted">Решено задач: ${solved}${solved ? `, верно ${Math.round(ok / solved * 100)}%` : ''}</p>
      </a>`;
    }).join('');
    app.innerHTML = `
      <h1>Подготовка к ЕГЭ</h1>
      <p class="muted">Русский язык, профильная математика и информатика. Теория по номерам заданий, карточки для запоминания, тест по теории и тренажёр задач с проверкой и решениями. Прогресс сохраняется в браузере.</p>
      <div class="grid grid-3" style="margin-top:20px">${cards}</div>
      <div class="card" style="margin-top:20px">
        <h3 style="margin-top:0">Как заниматься</h3>
        <ol>
          <li>Открой <b>Обзор</b> предмета и посмотри структуру экзамена: какие номера сколько баллов дают.</li>
          <li>Читай <b>Теорию</b> по одному номеру задания, затем закрепляй её <b>Карточками</b>.</li>
          <li>Проверь себя в <b>Тестере теории</b>, затем решай задачи этого номера в <b>Тестере задач</b>.</li>
          <li>Раз в неделю собирай <b>Вариант</b> в тестере задач и смотри слабые номера в Обзоре.</li>
          <li>Для полноценных вариантов используй официальный открытый банк ФИПИ и сайты из раздела <b>Материалы</b>.</li>
        </ol>
      </div>`;
  }

  // ---------- Обзор ----------
  function renderOverview(s, root) {
    const st = sstat(s.id);
    const rows = s.exam.tasks.map(t => {
      const r = st.tasks[t.n];
      const acc = r && r.all ? Math.round(r.ok / r.all * 100) : null;
      const color = acc === null ? 'transparent' : acc >= 80 ? 'var(--ok)' : acc >= 50 ? '#f59f00' : 'var(--bad)';
      const theory = s.theory.find(th => (th.tasks || []).includes(t.n));
      return `<tr>
        <td><b>${t.n}</b></td>
        <td>${esc(t.topic)}${theory ? ` · <a href="#/${s.id}/theory/${theory.id}">теория</a>` : ''}</td>
        <td>${t.points}</td>
        <td>${r ? `${r.ok}/${r.all}` : '<span class="muted">—</span>'}</td>
        <td><div class="acc-bar"><div style="width:${acc || 0}%;background:${color}"></div></div></td>
      </tr>`;
    }).join('');
    const totalAll = Object.values(st.tasks).reduce((a, t) => a + t.all, 0);
    const totalOk = Object.values(st.tasks).reduce((a, t) => a + t.ok, 0);
    const known = Object.keys(st.cards).length;
    root.innerHTML = `
      <div class="grid grid-3">
        <div class="card"><div class="muted small">Решено задач</div><div class="stat">${totalAll}</div><div class="small muted">верно: ${totalOk}</div></div>
        <div class="card"><div class="muted small">Тест по теории</div><div class="stat">${st.quiz.all ? Math.round(st.quiz.ok / st.quiz.all * 100) + '%' : '—'}</div><div class="small muted">ответов: ${st.quiz.all}</div></div>
        <div class="card"><div class="muted small">Выучено карточек</div><div class="stat">${known}/${s.cards.length}</div><div class="small muted">отмечено «Знаю»</div></div>
      </div>
      <h2>Структура экзамена</h2>
      <p class="muted">${esc(s.exam.note)}</p>
      <div class="card" style="overflow-x:auto"><table>
        <thead><tr><th>№</th><th>Что проверяется</th><th>Баллы</th><th>Решено</th><th>Точность</th></tr></thead>
        <tbody>${rows}</tbody>
      </table></div>
      <div class="row" style="margin-top:16px">
        <button class="btn" id="resetStats">Сбросить прогресс по предмету</button>
      </div>`;
    root.querySelector('#resetStats').onclick = () => {
      if (confirm('Удалить статистику по предмету «' + s.name + '»?')) { delete stats[s.id]; save(); route(); }
    };
  }

  // ---------- Теория ----------
  function renderTheory(s, root, arg) {
    const current = s.theory.find(t => t.id === arg) || s.theory[0];
    root.innerHTML = `
      <div class="theory-layout">
        <div class="card toc">${s.theory.map(t => `<a href="#/${s.id}/theory/${t.id}" class="${t === current ? 'active' : ''}">${esc(t.title)}<br><span class="tn">${t.tasks && t.tasks.length ? 'Задания № ' + t.tasks.join(', ') : ''}</span></a>`).join('')}</div>
        <div class="card theory-body">
          <h2>${esc(current.title)}</h2>
          ${current.tasks && current.tasks.length ? `<p><span class="badge">Задания № ${current.tasks.join(', ')}</span></p>` : ''}
          ${current.html}
          <hr style="border:none;border-top:1px solid var(--line);margin:24px 0">
          <div class="row">
            <a class="btn" href="#/${s.id}/cards/${current.id}">Карточки по теме</a>
            <a class="btn" href="#/${s.id}/quiz/${current.id}">Тест по теме</a>
            ${current.tasks && current.tasks.length ? `<a class="btn primary" href="#/${s.id}/tasks/${current.tasks[0]}">Решать задачи № ${current.tasks[0]}</a>` : ''}
          </div>
        </div>
      </div>`;
  }

  // ---------- Карточки ----------
  function renderCards(s, root, arg) {
    const topics = [...new Set(s.cards.map(c => c.topic))];
    const st = sstat(s.id);
    let topic = topics.includes(arg) ? arg : (s.theory.find(t => t.id === arg) ? (s.theory.find(t => t.id === arg).cardTopic || s.theory.find(t => t.id === arg).title) : '');
    if (topic && !topics.includes(topic)) topic = '';
    let onlyUnknown = false;
    let deck = [], idx = 0, flipped = false;

    const cardId = c => s.id + ':' + c.topic + ':' + c.q;

    function build() {
      deck = shuffle(s.cards.filter(c => (!topic || c.topic === topic) && (!onlyUnknown || !st.cards[cardId(c)])));
      idx = 0; flipped = false; draw();
    }
    function draw() {
      const total = deck.length;
      const controls = `
        <div class="row" style="margin-bottom:16px">
          <select id="topicSel"><option value="">Все темы (${s.cards.length})</option>${topics.map(t => `<option ${t === topic ? 'selected' : ''} value="${esc(t)}">${esc(t)} (${s.cards.filter(c => c.topic === t).length})</option>`).join('')}</select>
          <label class="small"><input type="checkbox" id="onlyUnk" ${onlyUnknown ? 'checked' : ''}> только невыученные</label>
          <span class="spacer"></span>
          <button class="btn" id="reshuffle">Перемешать</button>
        </div>`;
      if (!total) {
        root.innerHTML = controls + `<div class="card">В этой колоде нет карточек. ${onlyUnknown ? 'Все выучены — отличная работа!' : ''}</div>`;
        bind(); return;
      }
      if (idx >= total) {
        root.innerHTML = controls + `<div class="card" style="text-align:center"><h2>Колода пройдена!</h2><p class="muted">Карточки с «Повторить» вернулись в конец колоды и пройдены снова.</p><button class="btn primary" id="again">Ещё раз</button></div>`;
        bind(); root.querySelector('#again').onclick = build; return;
      }
      const c = deck[idx];
      root.innerHTML = controls + `
        <div class="flash-wrap">
          <div class="muted small">Карточка ${idx + 1} из ${total} · выучено ${Object.keys(st.cards).filter(k => k.startsWith(s.id + ':')).length}</div>
          <div class="flash ${flipped ? 'flipped' : ''}" id="flash">
            <div class="flash-inner">
              <div class="flash-face front"><span class="topic">${esc(c.topic)}</span><div>${c.q}</div><span class="hint">нажми, чтобы перевернуть (пробел)</span></div>
              <div class="flash-face back"><span class="topic">${esc(c.topic)}</span><div>${c.a}</div></div>
            </div>
          </div>
          <div class="row">
            <button class="btn bad" id="again1">↺ Повторить</button>
            <button class="btn ok" id="know">✓ Знаю</button>
          </div>
          <div class="muted small">Клавиши: пробел — перевернуть, ← — повторить, → — знаю</div>
        </div>`;
      bind();
      const flash = root.querySelector('#flash');
      flash.onclick = () => { flipped = !flipped; flash.classList.toggle('flipped', flipped); };
      root.querySelector('#again1').onclick = () => { deck.push(deck[idx]); next(); };
      root.querySelector('#know').onclick = () => { st.cards[cardId(c)] = 1; save(); next(); };
    }
    function next() { idx++; flipped = false; draw(); }
    function bind() {
      const sel = root.querySelector('#topicSel');
      if (sel) sel.onchange = e => { topic = e.target.value; build(); };
      const ou = root.querySelector('#onlyUnk');
      if (ou) ou.onchange = e => { onlyUnknown = e.target.checked; build(); };
      const rs = root.querySelector('#reshuffle');
      if (rs) rs.onclick = build;
    }
    const keyHandler = e => {
      if (!root.isConnected) { document.removeEventListener('keydown', keyHandler); return; }
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') return;
      if (e.code === 'Space') { e.preventDefault(); const f = root.querySelector('#flash'); if (f) f.click(); }
      if (e.code === 'ArrowLeft') { const b = root.querySelector('#again1'); if (b) b.click(); }
      if (e.code === 'ArrowRight') { const b = root.querySelector('#know'); if (b) b.click(); }
    };
    document.addEventListener('keydown', keyHandler);
    build();
  }

  // ---------- Тестер теории ----------
  function renderQuiz(s, root, arg) {
    const topics = [...new Set(s.quiz.map(q => q.topic))];
    let topic = topics.includes(arg) ? arg : (s.theory.find(t => t.id === arg) ? (s.theory.find(t => t.id === arg).cardTopic || s.theory.find(t => t.id === arg).title) : '');
    if (topic && !topics.includes(topic)) topic = '';
    let count = 10;

    function setup() {
      root.innerHTML = `
        <div class="card">
          <h3 style="margin-top:0">Тест по теории</h3>
          <p class="muted">Вопросы с выбором ответа по правилам и формулам. После каждого ответа — пояснение.</p>
          <div class="row">
            <select id="tSel"><option value="">Все темы (${s.quiz.length})</option>${topics.map(t => `<option ${t === topic ? 'selected' : ''} value="${esc(t)}">${esc(t)} (${s.quiz.filter(q => q.topic === t).length})</option>`).join('')}</select>
            <select id="cSel">${[5, 10, 20, 50].map(n => `<option ${n === count ? 'selected' : ''} value="${n}">${n} вопросов</option>`).join('')}<option value="999">все</option></select>
            <button class="btn primary" id="start">Начать</button>
          </div>
        </div>`;
      root.querySelector('#tSel').onchange = e => topic = e.target.value;
      root.querySelector('#cSel').onchange = e => count = +e.target.value;
      root.querySelector('#start').onclick = start;
    }
    function start() {
      const qs = shuffle(s.quiz.filter(q => !topic || q.topic === topic)).slice(0, count);
      let i = 0, ok = 0; const mistakes = [];
      function show() {
        if (i >= qs.length) return finish();
        const q = qs[i];
        const order = shuffle(q.options.map((o, k) => k));
        root.innerHTML = `
          <div class="card">
            <div class="row small muted"><span>Вопрос ${i + 1} из ${qs.length}</span><span class="spacer"></span><span>${esc(q.topic)}</span></div>
            <div class="progress" style="margin:8px 0 16px"><div style="width:${i / qs.length * 100}%"></div></div>
            <div class="task-text">${q.q}</div>
            <div class="options">${order.map(k => `<button class="option" data-k="${k}">${q.options[k]}</button>`).join('')}</div>
            <div id="fb"></div>
          </div>`;
        root.querySelectorAll('.option').forEach(btn => btn.onclick = () => {
          const k = +btn.dataset.k, right = k === q.correct;
          recordQuiz(s.id, right);
          if (right) ok++; else mistakes.push(q);
          root.querySelectorAll('.option').forEach(b => { b.disabled = true; if (+b.dataset.k === q.correct) b.classList.add('correct'); });
          if (!right) btn.classList.add('wrong');
          root.querySelector('#fb').innerHTML = `<div class="feedback ${right ? 'ok' : 'bad'}"><b>${right ? 'Верно!' : 'Неверно.'}</b> ${q.explain || ''}</div>
            <button class="btn primary" id="nx">${i + 1 < qs.length ? 'Дальше →' : 'Результат'}</button>`;
          const nx = root.querySelector('#nx'); nx.focus(); nx.onclick = () => { i++; show(); };
        });
      }
      function finish() {
        root.innerHTML = `
          <div class="card" style="text-align:center">
            <h2>Результат: ${ok} из ${qs.length}</h2>
            <div class="stat">${Math.round(ok / qs.length * 100)}%</div>
            <div class="row" style="justify-content:center;margin-top:12px">
              <button class="btn primary" id="again">Новый тест</button>
              <a class="btn" href="#/${s.id}/theory">К теории</a>
            </div>
          </div>
          ${mistakes.length ? `<h3>Разбор ошибок</h3>${mistakes.map(q => `<div class="card" style="margin-bottom:10px"><div>${q.q}</div><div class="feedback ok"><b>Ответ:</b> ${q.options[q.correct]}<br>${q.explain || ''}</div></div>`).join('')}` : ''}`;
        root.querySelector('#again').onclick = setup;
      }
      show();
    }
    setup();
  }

  // ---------- Тестер задач ----------
  function getProblem(s, n) {
    const bank = s.problems.filter(p => n === 'all' || String(p.n) === String(n));
    const gens = (window.GENERATORS[s.id] || []).filter(g => n === 'all' || String(g.n) === String(n));
    const pool = bank.length + gens.length;
    if (!pool) return null;
    // Генераторы дают бесконечный поток, но банк задач тоже не забываем: 50/50, если есть оба.
    if (gens.length && (!bank.length || Math.random() < 0.5)) {
      const g = pick(gens); const p = g.fn(); p.n = g.n; p.generated = true; return p;
    }
    return pick(bank);
  }

  function problemHTML(p, idPrefix) {
    const input = p.options
      ? `<div class="options">${shuffle(p.options).map(o => `<button class="option" data-v="${esc(o)}">${o}</button>`).join('')}</div>`
      : `<div class="row" style="margin-top:12px"><input type="text" id="${idPrefix}in" placeholder="Ответ" autocomplete="off"></div>`;
    return `<div class="task-text">${p.text}</div>${input}`;
  }

  function renderTasks(s, root, arg) {
    const nums = [...new Set([...s.problems.map(p => p.n), ...(window.GENERATORS[s.id] || []).map(g => g.n)])].sort((a, b) => a - b);
    let n = arg && nums.map(String).includes(String(arg)) ? arg : 'all';
    let mode = 'single';

    function header() {
      return `<div class="card" style="margin-bottom:16px">
        <div class="row">
          <div class="row">
            <button class="btn ${mode === 'single' ? 'primary' : ''}" id="mSingle">По одной задаче</button>
            <button class="btn ${mode === 'variant' ? 'primary' : ''}" id="mVariant">Вариант</button>
          </div>
          <span class="spacer"></span>
          ${mode === 'single' ? `<select id="nSel"><option value="all">Все номера</option>${nums.map(k => {
            const t = s.exam.tasks.find(t => t.n === k);
            return `<option value="${k}" ${String(k) === String(n) ? 'selected' : ''}>№ ${k}${t ? ' — ' + esc(t.topic) : ''}</option>`;
          }).join('')}</select>` : ''}
        </div>
        <p class="small muted" style="margin-bottom:0">${s.answerHint}</p>
      </div>`;
    }
    function bindHeader() {
      root.querySelector('#mSingle').onclick = () => { mode = 'single'; draw(); };
      root.querySelector('#mVariant').onclick = () => { mode = 'variant'; draw(); };
      const sel = root.querySelector('#nSel');
      if (sel) sel.onchange = e => { n = e.target.value; draw(); };
    }
    function draw() { mode === 'single' ? single() : variant(); }

    function single() {
      const p = getProblem(s, n);
      if (!p) { root.innerHTML = header() + '<div class="card">Для этого номера пока нет задач.</div>'; bindHeader(); return; }
      const t = s.exam.tasks.find(t => t.n === p.n);
      root.innerHTML = header() + `
        <div class="card">
          <div class="row small muted"><span class="badge">№ ${p.n}</span><span>${t ? esc(t.topic) : ''}</span><span class="spacer"></span>${p.generated ? '<span class="tag-gen">сгенерировано</span>' : ''}${p.source ? `<span class="small">${esc(p.source)}</span>` : ''}</div>
          <div style="margin-top:10px">${problemHTML(p, 's')}</div>
          <div class="row" style="margin-top:12px">
            ${p.options ? '' : '<button class="btn primary" id="check">Проверить</button>'}
            <button class="btn" id="showSol">Показать решение</button>
            <span class="spacer"></span>
            <button class="btn" id="next">Следующая →</button>
          </div>
          <div id="fb"></div>
        </div>`;
      bindHeader();
      let answered = false;
      const fb = root.querySelector('#fb');
      const sol = () => `<div class="solution"><b>Ответ:</b> ${esc(Array.isArray(p.answer) ? p.answer[0] : p.answer)}${p.solution ? '<br>' + p.solution : ''}</div>`;
      function done(ok) {
        if (!answered) recordTask(s.id, p.n, ok);
        answered = true;
        fb.innerHTML = `<div class="feedback ${ok ? 'ok' : 'bad'}"><b>${ok ? 'Верно!' : 'Неверно.'}</b></div>` + (ok ? (p.solution ? `<div class="solution">${p.solution}</div>` : '') : sol());
      }
      if (p.options) {
        root.querySelectorAll('.option').forEach(b => b.onclick = () => {
          const ok = checkAnswer(p, b.dataset.v);
          root.querySelectorAll('.option').forEach(x => { x.disabled = true; if (checkAnswer(p, x.dataset.v)) x.classList.add('correct'); });
          if (!ok) b.classList.add('wrong');
          done(ok);
        });
      } else {
        const inp = root.querySelector('#sin');
        inp.focus();
        const check = () => { if (inp.value.trim()) done(checkAnswer(p, inp.value)); };
        root.querySelector('#check').onclick = check;
        inp.onkeydown = e => { if (e.key === 'Enter') { answered ? single() : check(); } };
      }
      root.querySelector('#showSol').onclick = () => { if (!answered) recordTask(s.id, p.n, false); answered = true; fb.innerHTML = sol(); };
      root.querySelector('#next').onclick = single;
    }

    function variant() {
      const list = [];
      for (const k of nums) { const p = getProblem(s, k); if (p && !p.options) list.push(p); else if (p) list.push(p); }
      root.innerHTML = header() + `
        <div class="card"><p class="muted" style="margin-top:0">По одной задаче на каждый номер, для которого есть задачи (${list.length} шт.). Номера с развёрнутым ответом здесь даны в формате «только ответ». Заполни ответы и нажми «Проверить вариант» внизу.</p></div>
        ${list.map((p, i) => `<div class="card" style="margin-top:12px" data-i="${i}">
          <div class="row small muted"><span class="badge">№ ${p.n}</span><span class="spacer"></span>${p.generated ? '<span class="tag-gen">сгенерировано</span>' : ''}</div>
          <div style="margin-top:8px">${problemHTML(p, 'v' + i)}</div>
          <div class="vfb"></div>
        </div>`).join('')}
        <div class="row" style="margin-top:16px"><button class="btn primary" id="checkAll">Проверить вариант</button><button class="btn" id="newVar">Новый вариант</button></div>
        <div id="vres"></div>`;
      bindHeader();
      const chosen = {};
      list.forEach((p, i) => {
        if (p.options) {
          const box = root.querySelector(`[data-i="${i}"]`);
          box.querySelectorAll('.option').forEach(b => b.onclick = () => {
            box.querySelectorAll('.option').forEach(x => x.style.borderColor = '');
            b.style.borderColor = 'var(--accent)'; chosen[i] = b.dataset.v;
          });
        }
      });
      root.querySelector('#newVar').onclick = variant;
      root.querySelector('#checkAll').onclick = () => {
        let ok = 0;
        list.forEach((p, i) => {
          const box = root.querySelector(`[data-i="${i}"]`);
          const val = p.options ? (chosen[i] || '') : box.querySelector('input').value;
          const right = checkAnswer(p, val);
          if (right) ok++;
          recordTask(s.id, p.n, right);
          box.querySelector('.vfb').innerHTML = `<div class="feedback ${right ? 'ok' : 'bad'}"><b>${right ? 'Верно' : 'Неверно'}</b>. Ответ: ${esc(Array.isArray(p.answer) ? p.answer[0] : p.answer)}</div>${p.solution ? `<details><summary class="small">Решение</summary><div class="solution">${p.solution}</div></details>` : ''}`;
        });
        root.querySelector('#checkAll').disabled = true;
        root.querySelector('#vres').innerHTML = `<div class="card" style="margin-top:16px;text-align:center"><h2>Верно ${ok} из ${list.length}</h2><p class="muted">Статистика по номерам обновлена — загляни в «Обзор».</p></div>`;
      };
    }
    draw();
  }

  // ---------- Материалы ----------
  function renderSources(s, root) {
    const common = window.SOURCES.common;
    const own = window.SOURCES[s.id] || [];
    const list = items => `<ul class="links">${items.map(x => `<li><a href="${x.url}" target="_blank" rel="noopener">${esc(x.title)}</a>${x.note ? ` — <span class="muted">${esc(x.note)}</span>` : ''}</li>`).join('')}</ul>`;
    root.innerHTML = `
      <div class="card"><h3 style="margin-top:0">Материалы по предмету</h3>${list(own)}</div>
      <div class="card" style="margin-top:16px"><h3 style="margin-top:0">Официальные и общие ресурсы</h3>${list(common)}</div>
      <div class="card" style="margin-top:16px"><h3 style="margin-top:0">Телеграм-каналы</h3>
        <p class="small muted">Каналы из открытых подборок. Содержимое каналов меняется — проверяй актуальность сам.</p>${list(window.SOURCES.telegram.filter(t => !t.subj || t.subj === s.id))}</div>
      <p class="small muted">Задачи в тренажёре составлены в формате заданий ЕГЭ по открытым спецификациям и кодификаторам ФИПИ; часть задач генерируется автоматически. Тексты официальных вариантов здесь не копируются — для них есть открытый банк ФИПИ.</p>`;
  }

  route();
})();
