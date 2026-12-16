/* Генераторы задач: бесконечная практика по типовым номерам.
   Каждый генератор возвращает { text, answer, solution } или { text, options, answer, solution }. */
(function () {
  'use strict';
  const rnd = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = arr => arr[Math.floor(Math.random() * arr.length)];
  const shuffle = arr => { const a = arr.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const fmt = x => { const r = Math.round(x * 1e6) / 1e6; return String(r).replace('.', ','); };
  const par = v => v < 0 ? `(${v})` : String(v);
  const sup = n => String(n).split('').map(c => '⁰¹²³⁴⁵⁶⁷⁸⁹⁻'['0123456789-'.indexOf(c)] || c).join('');
  const sub = n => String(n).split('').map(c => '₀₁₂₃₄₅₆₇₈₉'['0123456789'.indexOf(c)] || c).join('');

  // ================= МАТЕМАТИКА =================
  const math = [
    { n: 2, name: 'Скалярное произведение', fn() {
      const a = [rnd(-6, 6), rnd(-6, 6)], b = [rnd(-6, 6), rnd(-6, 6)];
      const r = a[0] * b[0] + a[1] * b[1];
      return { text: `Даны векторы a(${a[0]}; ${a[1]}) и b(${b[0]}; ${b[1]}). Найдите скалярное произведение a·b.`, answer: String(r), solution: `${par(a[0])}·${par(b[0])} + ${par(a[1])}·${par(b[1])} = ${r}.` };
    } },
    { n: 2, name: 'Длина вектора', fn() {
      const [x, y, l] = pick([[3, 4, 5], [6, 8, 10], [5, 12, 13], [8, 15, 17], [9, 12, 15], [7, 24, 25]]);
      const sx = pick([1, -1]), sy = pick([1, -1]);
      return { text: `Найдите длину вектора a(${sx * x}; ${sy * y}).`, answer: String(l), solution: `√(${x * x} + ${y * y}) = ${l}.` };
    } },
    { n: 3, name: 'Объём цилиндра/конуса', fn() {
      if (Math.random() < 0.5) {
        const r = rnd(2, 9), h = rnd(2, 12);
        return { text: `Радиус основания цилиндра равен ${r}, высота ${h}. Найдите объём цилиндра, делённый на π.`, answer: String(r * r * h), solution: `V = πr²h = ${r * r * h}π.` };
      }
      const r = rnd(2, 9), h = 3 * rnd(1, 5);
      return { text: `Радиус основания конуса равен ${r}, высота ${h}. Найдите объём конуса, делённый на π.`, answer: String(r * r * h / 3), solution: `V = ⅓πr²h = ${r * r * h / 3}π.` };
    } },
    { n: 3, name: 'Подобие тел', fn() {
      const k = rnd(2, 4), v = rnd(2, 15);
      return { text: `Объём тела равен ${v}. Все его линейные размеры увеличили в ${k} раза. Найдите объём нового тела.`, answer: String(v * k ** 3), solution: `Объём увеличивается в ${k}³ = ${k ** 3} раз: ${v}·${k ** 3} = ${v * k ** 3}.` };
    } },
    { n: 4, name: 'Классическая вероятность', fn() {
      const total = pick([10, 20, 25, 40, 50, 100]);
      const good = rnd(1, total - 1);
      const [many, one, prop] = pick([['спортсменов', 'спортсмен', 'из России'], ['билетов', 'билет', 'с вопросом по геометрии'], ['пирожков', 'пирожок', 'с капустой'], ['участников', 'участник', 'из Китая']]);
      return { text: `Всего ${total} ${many}, из них ${good} — ${prop}. Найдите вероятность того, что случайно выбранный ${one} окажется ${prop}.`, answer: fmt(good / total), solution: `${good}/${total} = ${fmt(good / total)}.` };
    } },
    { n: 5, name: 'Независимые события', fn() {
      const p1 = rnd(5, 9) / 10, p2 = rnd(5, 9) / 10;
      const type = rnd(0, 2);
      if (type === 0) return { text: `Два стрелка независимо стреляют по мишени. Вероятность попадания первого ${fmt(p1)}, второго ${fmt(p2)}. Найдите вероятность того, что оба попадут.`, answer: fmt(p1 * p2), solution: `${fmt(p1)}·${fmt(p2)} = ${fmt(p1 * p2)}.` };
      if (type === 1) return { text: `Два стрелка независимо стреляют по мишени. Вероятность попадания первого ${fmt(p1)}, второго ${fmt(p2)}. Найдите вероятность того, что попадёт хотя бы один.`, answer: fmt(1 - (1 - p1) * (1 - p2)), solution: `1 − ${fmt(1 - p1)}·${fmt(1 - p2)} = ${fmt(1 - (1 - p1) * (1 - p2))}.` };
      return { text: `Два стрелка независимо стреляют по мишени. Вероятность попадания первого ${fmt(p1)}, второго ${fmt(p2)}. Найдите вероятность того, что попадёт ровно один.`, answer: fmt(p1 * (1 - p2) + (1 - p1) * p2), solution: `${fmt(p1)}·${fmt(1 - p2)} + ${fmt(1 - p1)}·${fmt(p2)} = ${fmt(p1 * (1 - p2) + (1 - p1) * p2)}.` };
    } },
    { n: 6, name: 'Показательные и логарифмические уравнения', fn() {
      const t = rnd(0, 2);
      if (t === 0) {
        const a = pick([2, 3, 5]), m = rnd(1, a === 2 ? 6 : 4), k = rnd(-5, 5), x = m - k;
        return { text: `Найдите корень уравнения ${a}<sup>x ${k >= 0 ? '+ ' + k : '− ' + (-k)}</sup> = ${a ** m}.`, answer: String(x), solution: `${a ** m} = ${a}${sup(m)} ⇒ x ${k >= 0 ? '+ ' + k : '− ' + (-k)} = ${m} ⇒ x = ${x}.` };
      }
      if (t === 1) {
        const a = pick([2, 3, 5]), m = rnd(1, 3), k = rnd(-5, 5), x = a ** m - k;
        return { text: `Найдите корень уравнения log${sub(a)}(x ${k >= 0 ? '+ ' + k : '− ' + (-k)}) = ${m}.`, answer: String(x), solution: `x ${k >= 0 ? '+ ' + k : '− ' + (-k)} = ${a}${sup(m)} = ${a ** m} ⇒ x = ${x}.` };
      }
      const r = rnd(1, 9), b = rnd(-10, 10), c = r * r - b;
      return { text: `Найдите корень уравнения √(x ${b >= 0 ? '+ ' + b : '− ' + (-b)}) = ${r}.`, answer: String(c), solution: `x ${b >= 0 ? '+ ' + b : '− ' + (-b)} = ${r * r} ⇒ x = ${c}.` };
    } },
    { n: 7, name: 'Логарифмы', fn() {
      const a = pick([2, 3, 5]), k = rnd(1, 4), y = rnd(2, 9), x = y * a ** k;
      if (Math.random() < 0.5) return { text: `Найдите значение выражения log${sub(a)} ${x} − log${sub(a)} ${y}.`, answer: String(k), solution: `log${sub(a)}(${x}/${y}) = log${sub(a)} ${a ** k} = ${k}.` };
      const m = rnd(2, 5);
      return { text: `Найдите значение выражения ${m}<sup>log${sub(m)} ${y}</sup> + log${sub(a)} ${a ** k}.`, answer: String(y + k), solution: `${y} + ${k} = ${y + k}.` };
    } },
    { n: 7, name: 'Степени', fn() {
      const a = pick([2, 3, 5, 7]), p = rnd(1, 9) / 4 + 0.25, q = rnd(1, 3) - p + 0; // p + q — целое
      const s = Math.round(p + q);
      return { text: `Найдите значение выражения ${a}<sup>${fmt(p)}</sup> · ${a}<sup>${fmt(q)}</sup>.`, answer: String(a ** s), solution: `${a}<sup>${fmt(p)} + ${fmt(q)}</sup> = ${a}${sup(s)} = ${a ** s}.` };
    } },
    { n: 8, name: 'Производная в точке', fn() {
      const a = rnd(-3, 3) || 1, b = rnd(-5, 5), c = rnd(-9, 9), d = rnd(-9, 9), x0 = rnd(-3, 3);
      const der = 3 * a * x0 * x0 + 2 * b * x0 + c;
      const term = (k, s, first) => k === 0 ? '' : `${k < 0 ? ' − ' : (first ? '' : ' + ')}${Math.abs(k) === 1 && s ? '' : Math.abs(k)}${s}`;
      const f = (term(a, 'x³', true) + term(b, 'x²') + term(c, 'x') + term(d, '')).trim();
      return { text: `Найдите значение производной функции f(x) = ${f} в точке x₀ = ${x0}.`, answer: String(der), solution: `f′(x) = ${3 * a}x² + ${2 * b}x + ${c}; f′(${x0}) = ${der}.` };
    } },
    { n: 10, name: 'Проценты', fn() {
      const p = pick([10, 15, 20, 25, 30, 40, 50]), x = rnd(2, 40) * 100;
      if (Math.random() < 0.5) return { text: `Цена товара ${x} рублей. Сначала её повысили на ${p}%, затем снизили на ${p}%. Сколько рублей стал стоить товар?`, answer: fmt(x * (1 + p / 100) * (1 - p / 100)), solution: `${x}·${fmt(1 + p / 100)}·${fmt(1 - p / 100)} = ${fmt(x * (1 + p / 100) * (1 - p / 100))}.` };
      const t1 = pick([2, 3, 4, 6, 12]), t2 = pick([3, 4, 6, 12].filter(v => v !== t1));
      const t = t1 * t2 / (t1 + t2);
      return { text: `Первый рабочий выполняет заказ за ${t1} ч, второй — за ${t2} ч. За сколько часов они выполнят заказ, работая вместе?`, answer: fmt(t), solution: `1/${t1} + 1/${t2} = ${t1 + t2}/${t1 * t2}; время ${t1 * t2}/${t1 + t2} = ${fmt(t)} ч.` };
    } },
  ];

  // ================= ИНФОРМАТИКА =================
  function countPrograms(a, b, ops) {
    const f = Array(b + 1).fill(0); f[a] = 1;
    for (let x = a; x <= b; x++) if (f[x]) for (const op of ops) { const y = op(x); if (y <= b) f[y] += f[x]; }
    return f[b];
  }
  const inf = [
    { n: 2, name: 'Подсчёт наборов', fn() {
      const exprs = [
        ['(x → y) ∧ z', (x, y, z) => (!x || y) && z],
        ['¬x ∨ (y ≡ z)', (x, y, z) => !x || (y === z)],
        ['(x ∨ y) → z', (x, y, z) => !(x || y) || z],
        ['x ∧ ¬y ∨ z', (x, y, z) => (x && !y) || z],
        ['(x ≡ y) ∧ (y ∨ z)', (x, y, z) => (x === y) && (y || z)],
        ['¬(x ∧ y) ∧ (y → z)', (x, y, z) => !(x && y) && (!y || z)],
        ['(x → z) ∨ (y ∧ ¬x)', (x, y, z) => (!x || z) || (y && !x)],
      ];
      const [s, f] = pick(exprs); const val = Math.random() < 0.5;
      let cnt = 0; for (let m = 0; m < 8; m++) { const r = !!f(!!(m & 4), !!(m & 2), !!(m & 1)); if (r === val) cnt++; }
      return { text: `Сколько существует наборов значений логических переменных x, y, z, при которых выражение ${s} ${val ? 'истинно' : 'ложно'}?`, answer: String(cnt), solution: `Переберите все 8 наборов (например, itertools.product([0, 1], repeat=3)): подходит ${cnt}.` };
    } },
    { n: 7, name: 'Объём изображения', fn() {
      const w = pick([128, 256, 512, 640, 1024]), h = pick([128, 256, 512, 1024]), i = pick([1, 2, 4, 8, 16]);
      const kb = w * h * i / 8 / 1024;
      return { text: `Растровое изображение размером ${w} × ${h} пикселей использует палитру из ${2 ** i} цветов. Сколько Кбайт занимает изображение без сжатия?`, answer: fmt(kb), solution: `${2 ** i} цветов → ${i} бит на пиксель. ${w}·${h}·${i} бит = ${w * h * i / 8} байт = ${fmt(kb)} Кбайт.` };
    } },
    { n: 8, name: 'Количество слов', fn() {
      const letters = pick(['АБВ', 'КОТ', 'ПРОК', 'ЛЕТО', 'ВЕСНА']), n = rnd(3, 5), k = letters.length;
      if (Math.random() < 0.5) return { text: `Сколько существует слов длины ${n}, составленных из букв ${letters.split('').join(', ')}? Буквы могут повторяться.`, answer: String(k ** n), solution: `${k}${sup(n)} = ${k ** n}.` };
      const L = letters[0], m = rnd(1, n - 1);
      const C = (a, b) => { let r = 1; for (let i = 1; i <= b; i++) r = r * (a - b + i) / i; return r; };
      const ans = C(n, m) * (k - 1) ** (n - m);
      return { text: `Сколько существует слов длины ${n} из букв ${letters.split('').join(', ')} (буквы могут повторяться), в которых буква ${L} встречается ровно ${m} раз(а)?`, answer: String(ans), solution: `C(${n}, ${m})·${k - 1}${sup(n - m)} = ${C(n, m)}·${(k - 1) ** (n - m)} = ${ans}.` };
    } },
    { n: 11, name: 'Пароли', fn() {
      const variants = [[26, 'заглавные латинские буквы'], [36, 'заглавные латинские буквы и цифры'], [52, 'строчные и заглавные латинские буквы'], [62, 'латинские буквы обоих регистров и цифры'], [10, 'десятичные цифры'], [33, 'заглавные русские буквы']];
      const [N, desc] = pick(variants); const L = rnd(7, 20), K = pick([10, 20, 25, 40, 50, 100]);
      const bits = Math.ceil(Math.log2(N)), bytes = Math.ceil(L * bits / 8);
      return { text: `Пароль состоит из ${L} символов, используются только ${desc} (всего ${N} символов). Каждый символ кодируется одинаковым минимально возможным числом бит, а пароль — минимально возможным целым числом байт. Сколько байт нужно для хранения ${K} паролей?`, answer: String(bytes * K), solution: `${bits} бит на символ; ${L}·${bits} = ${L * bits} бит → ${bytes} байт; ${bytes}·${K} = ${bytes * K}.` };
    } },
    { n: 13, name: 'Маски подсети', fn() {
      if (Math.random() < 0.5) {
        const pre = rnd(20, 30);
        const mask = [0, 1, 2, 3].map(i => { const b = Math.max(0, Math.min(8, pre - 8 * i)); return 256 - 2 ** (8 - b); });
        return { text: `Сколько различных IP-адресов допускает маска ${mask.join('.')}?`, answer: String(2 ** (32 - pre)), solution: `Единиц в маске ${pre}, нулей ${32 - pre}: 2${sup(32 - pre)} = ${2 ** (32 - pre)}.` };
      }
      const octet = rnd(1, 254), m = pick([128, 192, 224, 240, 248, 252]);
      const ip = [rnd(10, 223), rnd(0, 255), octet, rnd(1, 254)];
      return { text: `IP-адрес узла ${ip.join('.')}, маска 255.255.${m}.0. Чему равен третий слева байт адреса сети?`, answer: String(octet & m), solution: `${octet} = ${octet.toString(2).padStart(8, '0')}, ${m} = ${m.toString(2)}; AND = ${(octet & m).toString(2).padStart(8, '0')} = ${octet & m}.` };
    } },
    { n: 14, name: 'Системы счисления', fn() {
      const t = rnd(0, 2);
      if (t === 0) { const x = rnd(20, 1000); return { text: `Сколько единиц в двоичной записи числа ${x}?`, answer: String(x.toString(2).split('1').length - 1), solution: `${x} = ${x.toString(2)}₂.` }; }
      if (t === 1) { const b = pick([2, 8, 16]), x = rnd(20, 2000), s = x.toString(b).toUpperCase(); return { text: `Переведите число ${s}${sub(b)} в десятичную систему счисления.`, answer: String(x), solution: `int('${s}', ${b}) = ${x}.` }; }
      const b = pick([3, 5, 7]), x = rnd(30, 500); return { text: `Запишите число ${x} в системе счисления с основанием ${b}.`, answer: x.toString(b), solution: `Деление на ${b} с остатком: ${x.toString(b)}${sub(b)}.` };
    } },
    { n: 16, name: 'Рекурсия', fn() {
      const a = rnd(1, 3), k = rnd(1, 4), n = rnd(6, 12);
      const F = [0, a]; for (let i = 2; i <= n; i++) F[i] = F[i - 1] + k * i;
      return { text: `Функция задана так: F(1) = ${a}; F(n) = F(n − 1) + ${k}·n при n &gt; 1. Чему равно F(${n})?`, answer: String(F[n]), solution: `Считаем по порядку: ${F.slice(1).join(', ')}.` };
    } },
    { n: 23, name: 'Количество программ', fn() {
      const opsSets = [
        ['1. Прибавить 1<br>2. Умножить на 2', [x => x + 1, x => x * 2]],
        ['1. Прибавить 1<br>2. Прибавить 2', [x => x + 1, x => x + 2]],
        ['1. Прибавить 1<br>2. Умножить на 3', [x => x + 1, x => x * 3]],
        ['1. Прибавить 1<br>2. Прибавить 2<br>3. Умножить на 2', [x => x + 1, x => x + 2, x => x * 2]],
      ];
      const [desc, ops] = pick(opsSets);
      const a = rnd(1, 4), b = rnd(a + 8, a + 16);
      return { text: `У исполнителя команды:<br>${desc}<br>Сколько существует программ, которые преобразуют число ${a} в число ${b}?`, answer: String(countPrograms(a, b, ops)), solution: `Динамика: f(x) = сумма f(предыдущих чисел). <pre>f = [0] * (${b} + 1); f[${a}] = 1\nfor x in range(${a}, ${b} + 1): ...</pre>` };
    } },
  ];

  // ================= РУССКИЙ =================
  const R = window.SUBJECT_RUSSIAN ? window.SUBJECT_RUSSIAN.lists : null;
  const VOW = 'аеёиоуыэюя';
  function wrongStress(w) {
    const low = w.toLowerCase();
    const pos = [...w].findIndex(c => c !== c.toLowerCase());
    const cand = [...low].map((c, i) => VOW.includes(c) && i !== pos ? i : -1).filter(i => i >= 0);
    if (!cand.length) return null;
    const i = pick(cand);
    return [...low].map((c, k) => k === i ? (c === 'ё' ? 'Е' : c.toUpperCase()) : (c === 'ё' ? 'е' : c)).join('');
  }
  function letterGen(list, n, what) {
    return { n, name: what, fn() {
      const [w, a] = pick(list);
      return { text: `${what}. Вставьте пропущенную букву: <span class="big-word">${w}</span>`, answer: a, solution: `<b>${w.replace('..', '<u>' + a + '</u>')}</b>` };
    } };
  }
  const rus = R ? [
    { n: 4, name: 'Ударения', fn() {
      const goodFirst = Math.random() < 0.6;
      const words = shuffle(R.stress).slice(0, 4);
      if (goodFirst) {
        const right = words[0];
        const opts = [right, ...words.slice(1).map(wrongStress).filter(Boolean)];
        return { text: 'В каком слове <b>верно</b> выделена буква, обозначающая ударный гласный звук?', options: opts, answer: right, solution: `Верно: <b>${right}</b>. В остальных правильно: ${words.slice(1).join(', ')}.` };
      }
      const wrong = wrongStress(words[0]);
      const opts = [wrong, ...words.slice(1)];
      return { text: 'В каком слове <b>допущена ошибка</b> в постановке ударения?', options: opts, answer: wrong, solution: `Ошибка: ${wrong}. Правильно: <b>${words[0]}</b>.` };
    } },
    { n: 5, name: 'Паронимы', fn() {
      const [s, right, wrong] = pick(R.paronyms);
      return { text: `Выберите слово, которое нужно вставить в предложение:<br><i>${s}</i>`, options: [right, ...wrong], answer: right, solution: `${s.replace('___', '<b>' + right + '</b>')}` };
    } },
    letterGen(R.roots, 9, 'Корни'),
    letterGen(R.prefixes, 10, 'Приставки, Ъ/Ь, Ы/И'),
    letterGen(R.suffixes, 11, 'Суффиксы'),
    letterGen(R.endings, 12, 'Окончания глаголов и суффиксы причастий'),
    { n: 13, name: 'НЕ', fn() {
      const [p, a] = pick(R.ne);
      return { text: `Как пишется НЕ? <span class="big-word" style="font-size:22px">${p}</span>`, options: ['слитно', 'раздельно'], answer: a, solution: `<b>${a === 'слитно' ? p.replace('(не)', 'не') : p.replace('(не)', 'не ')}</b>` };
    } },
    { n: 14, name: 'Слитно / раздельно / дефис', fn() {
      const [p, a] = pick(R.together);
      const fix = p.replace(/\((.+?)\)/, (m, g) => a === 'слитно' ? g : a === 'дефис' ? g + '-' : g + ' ');
      return { text: `Как пишется слово в скобках? <span class="big-word" style="font-size:22px">${p}</span>`, options: ['слитно', 'раздельно', 'дефис'], answer: a, solution: `<b>${fix}</b>` };
    } },
    { n: 15, name: 'Н/НН', fn() {
      const [w, a] = pick(R.nn);
      return { text: `Сколько Н пишется? <span class="big-word" style="font-size:22px">${w}</span>`, options: ['н', 'нн'], answer: a, solution: `<b>${w.replace('..', a)}</b>` };
    } },
  ] : [];

  window.GENERATORS = { math, inf, rus };
})();
