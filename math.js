/* מנוע השאלות. כל תרגיל נכתב משמאל לימין בתוך עמוד שכיוונו מימין לשמאל. */
(function (root) {
let rnd = Math.random;
const R = (a, b) => a + Math.floor(rnd() * (b - a + 1));
const pick = a => a[R(0, a.length - 1)];
const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = R(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const gcd = (a, b) => b ? gcd(b, a % b) : a;
const red = (n, d) => { const g = gcd(n, d) || 1; return { n: n / g, d: d / g }; };
const near = (a, b) => Math.abs(a - b) < 1e-9;
const num = v => v === undefined || v === '' || v === '.' ? null : Number(v);

/* ---- תצוגה ---- */
const fr = (n, d) => `<span class="fr"><span>${n}</span><span>${d}</span></span>`;
const mx = (w, n, d) => n ? `<span class="mx">${w ? `<b>${w}</b>` : ''}${fr(n, d)}</span>` : `<b>${w}</b>`;
const val = (n, d) => { const r = red(n, d); return r.d === 1 ? `<b>${r.n}</b>` : mx(Math.floor(r.n / r.d), r.n % r.d, r.d); };
const eq = (...p) => `<span class="eq" dir="ltr">${p.map(x => /^[×=−+:]$/.test(x) ? `<i>${x}</i>` : x).join('')}</span>`;
const nis = x => `<span class="nis">${x}&nbsp;₪</span>`;
const f = id => `{{${id}}}`;
const fld = (id, max = 3, opt = false, dec = false) => ({ id, max, opt, dec });

/* ---- בדיקות ---- */
function fracCheck(v, ids, T, o = {}) {
  const [wi, ni, di] = ids, w = wi ? num(v[wi]) : null, n = num(v[ni]), d = num(v[di]);
  const all = ids.filter(Boolean);
  if (w === null && n === null && d === null) return { bad: all };
  if ((n === null) !== (d === null)) return { miss: [n === null ? ni : di] };
  if (d === 0) return { miss: [di], nudge: 'המכנה לא יכול להיות 0. תקנו אותו ונסו שוב.' };
  const N = (w || 0) * (d || 1) + (n || 0), D = d || 1;
  if (N * T.d !== T.n * D) {
    const m = red(T.n, T.d), tw = Math.floor(m.n / m.d);
    if (wi && o.mixed && w === tw && n !== null) return { bad: [ni, di] };
    return { bad: all };
  }
  if (o.any) return {};
  if (o.mixed && d && n >= d) return { nudge: 'הערך נכון! עכשיו הוציאו את השלמים וכתבו מספר מעורב.' };
  if (d && n && gcd(n, d) > 1) return { nudge: 'הערך נכון! אבל אפשר לצמצם עוד.' };
  return {};
}
const numCheck = (v, m) => ({ bad: Object.keys(m).filter(k => num(v[k]) === null || !near(num(v[k]), m[k])) });
function join(...rs) {
  const bad = [].concat(...rs.map(r => r.bad || [])), nd = rs.find(r => r.nudge);
  return { bad, miss: [].concat(...rs.map(r => r.miss || [])), nudge: nd && nd.nudge };
}

/* ---- 1. שבר מדומה ומספר מעורב ---- */
function gMixed(L) {
  const d = R(2, [6, 9, 12][L - 1]), w = R(1, [3, 6, 12][L - 1]);
  let n; do n = R(1, d - 1); while (gcd(n, d) > 1);
  const N = w * d + n;
  if (rnd() < .5) return {
    kind: 'toMixed', title: 'הפכו את השבר המדומה למספר מעורב', body: eq(fr(N, d), '=', `<span class="mx">${f('w')}<span class="fr">${f('n')}${f('d')}</span></span>`),
    fields: [fld('w', 2), fld('n', 2), fld('d', 2)], ans: { w, n, d },
    check: v => fracCheck(v, ['w', 'n', 'd'], { n: N, d }, { mixed: true }),
    hint: `כמה פעמים שלמות נכנס ${d} בתוך ${N}? השארית היא המונה.`,
    steps: [`מחלקים: ${eq(N, ':', d, '=', w)} ושארית ${n}`, `${w === 1 ? 'יש שלם אחד' : `יש ${w} שלמים`}, ונשאר ${n} למעלה.`, 'התשובה: ' + eq(fr(N, d), '=', mx(w, n, d))], pow: 5
  };
  return {
    kind: 'toImp', title: 'הפכו את המספר המעורב לשבר מדומה', body: eq(mx(w, n, d), '=', `<span class="fr">${f('n')}${f('d')}</span>`),
    fields: [fld('n'), fld('d', 2)], ans: { n: N, d },
    check: v => fracCheck(v, [null, 'n', 'd'], { n: N, d }, { any: true }),
    hint: `כפלו את השלמים במכנה, והוסיפו את המונה.`,
    steps: [`כופלים את השלמים במכנה: ${eq(w, '×', d, '=', w * d)}`, `מוסיפים את המונה: ${eq(w * d, '+', n, '=', N)}`, `המכנה נשאר ${d}: ${eq(mx(w, n, d), '=', fr(N, d))}`], pow: 5
  };
}

/* ---- 2. כפל שברים ---- */
const proper = m => { let n, d; do { d = R(2, m); n = R(1, d - 1); } while (gcd(n, d) > 1); return { n, d, w: 0 }; };
const mixedN = (m, wm) => { const p = proper(m), w = R(1, wm); return { n: p.n, d: p.d, w }; };
const imp = a => a.w * a.d + a.n;
const show = a => a.d === 1 ? `<b>${a.w}</b>` : mx(a.w, a.n, a.d);
function gMul(L) {
  const whole = () => ({ w: R(2, 9), n: 0, d: 1 });
  let a, b;
  const kind = L === 1 ? pick(['ff', 'wf']) : L === 2 ? pick(['ff', 'mf', 'wm']) : pick(['mf', 'mm', 'mm']);
  if (kind === 'ff') { a = proper(L === 1 ? 6 : 10); b = proper(L === 1 ? 6 : 10); }
  if (kind === 'wf') { a = whole(); b = proper(8); }
  if (kind === 'wm') { a = whole(); b = mixedN(6, 3); }
  if (kind === 'mf') { a = mixedN(L === 2 ? 5 : 8, 3); b = proper(L === 2 ? 6 : 9); }
  if (kind === 'mm') { a = mixedN(5, 3); b = mixedN(5, 3); }
  if (rnd() < .5) [a, b] = [b, a];
  const N = imp(a) * imp(b), D = a.d * b.d, r = red(N, D), w = Math.floor(r.n / r.d), n = r.n % r.d;
  const steps = [];
  if ((a.w && a.d > 1) || (b.w && b.d > 1)) steps.push(`הופכים לשברים: ${eq(fr(imp(a), a.d), '×', fr(imp(b), b.d))}`);
  else if (a.d === 1 || b.d === 1) steps.push(`כותבים את השלם כשבר: ${eq(fr(imp(a), a.d), '×', fr(imp(b), b.d))}`);
  steps.push(`כופלים: ${eq(fr(imp(a) + '×' + imp(b), a.d + '×' + b.d), '=', fr(N, D))}`);
  if (r.d !== D) steps.push(`מצמצמים ב־${D / r.d}: ${eq(fr(N, D), '=', r.d === 1 ? `<b>${r.n}</b>` : fr(r.n, r.d))}`);
  if (w && n) steps.push(`מוציאים שלמים: ${eq(fr(r.n, r.d), '=', mx(w, n, r.d))}`);
  return {
    kind: (a.w && a.d > 1) || (b.w && b.d > 1) ? 'mulMixed' : a.d === 1 || b.d === 1 ? 'mulWhole' : 'mul', title: 'פתרו וצמצמו ככל האפשר', note: 'אם יש שלמים, כתבו מספר שלם או מעורב. משבצת שלא צריך משאירים ריקה.',
    body: eq(show(a), '×', show(b), '=', `<span class="mx">${f('w')}<span class="fr">${f('n')}${f('d')}</span></span>`),
    fields: [fld('w', 3, true), fld('n', 3, true), fld('d', 3, true)], ans: { w: w || '', n: n || '', d: n ? r.d : '' },
    check: v => fracCheck(v, ['w', 'n', 'd'], r, { mixed: true }),
    hint: (a.w && a.d > 1) || (b.w && b.d > 1) ? 'קודם הפכו כל מספר מעורב לשבר מדומה, ורק אז כפלו.' : 'מונה כפול מונה, מכנה כפול מכנה. ואז בודקים אם אפשר לצמצם.',
    steps, pow: L === 1 ? 5 : L === 2 ? 6 : 7
  };
}

/* ---- 3. צמצום אחרי כפל ---- */
function gReduce(L) {
  let a, b, N, D, g, t = 0;
  do { const m = [7, 11, 14][L - 1]; a = proper(m); b = proper(m); N = a.n * b.n; D = a.d * b.d; g = gcd(N, D); t++; }
  while ((g < 2 || (L === 3 && g < 3) || D > [60, 120, 180][L - 1]) && t < 900);
  const r = red(N, D), two = L > 1;
  return {
    kind: 'reduce', title: two ? 'כפלו, ואז צמצמו עד הסוף' : 'צמצמו את התוצאה עד הסוף',
    body: eq(fr(a.n, a.d), '×', fr(b.n, b.d), '=', two ? `<span class="fr">${f('p')}${f('q')}</span>` : fr(N, D), '=', `<span class="fr">${f('n')}${f('d')}</span>`),
    fields: [...(two ? [fld('p'), fld('q')] : []), fld('n'), fld('d')], ans: { ...(two ? { p: N, q: D } : {}), n: r.n, d: r.d },
    check: v => join(two ? fracCheck(v, [null, 'p', 'q'], { n: N, d: D }, { any: true }) : {}, fracCheck(v, [null, 'n', 'd'], r)),
    hint: `חפשו מספר שמחלק גם את המונה וגם את המכנה. ${g % 2 === 0 ? 'שניהם זוגיים!' : g % 3 === 0 ? 'נסו 3.' : g % 5 === 0 ? 'נסו 5.' : 'נסו ' + g + '.'}`,
    idea: 'כופלים, ואז מחלקים למעלה ולמטה באותו מספר.',
    steps: [`כופלים: ${eq(fr(a.n, a.d), '×', fr(b.n, b.d), '=', fr(N, D))}`, `גם ${N} וגם ${D} מתחלקים ב־${g}.`, `מחלקים: ${eq(fr(N + ':' + g, D + ':' + g), '=', fr(r.n, r.d))}`], pow: two ? 6 : 5
  };
}

/* ---- 4. טבלת המרות ---- */
const C1 = [[1, 2], [1, 4], [3, 4], [1, 5], [2, 5], [3, 5], [4, 5], [1, 10], [3, 10], [7, 10], [9, 10]];
const C2 = [[1, 20], [3, 20], [7, 20], [9, 20], [11, 20], [1, 25], [2, 25], [4, 25], [6, 25], [1, 50], [3, 50], [9, 50], [1, 100], [7, 100], [37, 100]];
const C3 = [[1, 8], [3, 8], [5, 8], [7, 8], [13, 20], [17, 20], [12, 25], [21, 25], [31, 50], [1, 40], [19, 100], [3, 2], [5, 4], [6, 5]];
const dec = (n, d) => String(+(n / d).toFixed(6)), pct = (n, d) => String(+(n / d * 100).toFixed(6));
function gConvert(L) {
  const rows = shuffle(L === 1 ? C1 : L === 2 ? C2.concat(C1.slice(1, 7)) : C3.concat(C2)).slice(0, L === 1 ? 2 : 3), given = shuffle(['f', 'd', 'p']);
  const fields = [], ans = {}, chk = [], steps = [];
  const body = `<table class="tb conv"><thead><tr><th>שבר פשוט</th><th>שבר עשרוני</th><th>אחוזים</th></tr></thead><tbody>` + rows.map(([n, d], i) => {
    const g = given[i], D = dec(n, d), P = pct(n, d), c = [];
    if (g === 'f') c.push(eq(fr(n, d))); else {
      c.push(`<span class="eq" dir="ltr"><span class="fr">${f('n' + i)}${f('d' + i)}</span></span>`);
      fields.push(fld('n' + i), fld('d' + i)); ans['n' + i] = n; ans['d' + i] = d;
      chk.push(v => fracCheck(v, [null, 'n' + i, 'd' + i], { n, d }));
    }
    if (g === 'd') c.push(eq(D)); else { c.push(eq(f('x' + i))); fields.push(fld('x' + i, 5, false, true)); ans['x' + i] = D; chk.push(v => numCheck(v, { ['x' + i]: +D })); }
    if (g === 'p') c.push(eq(P + '%')); else { c.push(eq(f('p' + i) + '%')); fields.push(fld('p' + i, 4, false, true)); ans['p' + i] = P; chk.push(v => numCheck(v, { ['p' + i]: +P })); }
    const k = 100 / d, ext = Number.isInteger(k) ? eq(fr(n, d), '=', fr(n * k, 100), '=', D, '=', P + '%') : eq(fr(n, d), '=', fr(n * 1000 / d, 1000), '=', D, '=', P + '%');
    steps.push(ext);
    return `<tr>${c.map(x => `<td>${x}</td>`).join('')}</tr>`;
  }).join('') + '</tbody></table>';
  return { kind: 'convert', title: 'השלימו את טבלת ההמרות', note: rows.some(r => r[0] > r[1]) ? 'את השבר הפשוט כתבו מצומצם. שבר שגדול מ־1 כתבו כשבר מדומה.' : 'את השבר הפשוט כתבו מצומצם.', body, fields, ans, check: v => join(...chk.map(c => c(v))),
    hint: `אחוז הוא חלק ממאה: ${eq('25%', '=', fr(25, 100), '=', '0.25')}. משבר פשוט: מרחיבים למכנה ${rows.some(r => 100 % r[1]) ? '100 או 1000' : '100'}.`, rows: true, steps, pow: L === 1 ? 6 : 8 };
}

/* ---- 5. טבלת מוצרים ---- */
const ITEMS = ['אופניים', 'קורקינט', 'אוזניות', 'כדורגל', 'סקייטבורד', 'תיק גב', 'חולצה', 'משחק מחשב', 'רמקול', 'מקלדת', 'כובע', 'שעון', 'נעליים', 'גלגיליות'];
const PC = [[10, 20, 25, 50], [5, 10, 15, 20, 25, 30, 40, 60], [5, 12, 15, 35, 45, 65, 70, 75, 80]];
function price(p, L) { let P; const max = [200, 400, 600][L - 1], s = L === 1 ? 20 : L === 2 ? 10 : 5; do P = R(4, max / s) * s; while (P * p % 100); return P; }
function gDiscount(L) {
  if (rnd() < .5) {
    const p = pick(PC[L - 1]), P = price(p, L), D = P * p / 100, it = pick(ITEMS);
    return {
      kind: 'full', title: 'כתבו תרגיל מלא וחשבו את המחיר החדש',
      body: `<table class="tb"><thead><tr><th>מוצר</th><th>מחיר</th><th>הנחה</th></tr></thead><tbody><tr><td>${it}</td><td>${nis(P)}</td><td>${p}%</td></tr></tbody></table>
<div class="ln"><span>ההנחה בשקלים</span>${eq(`<span class="fr">${f('a')}${f('b')}</span>`, '×', f('c'), '=', f('v'))}</div><div class="ln"><span>המחיר החדש</span>${eq(f('e'), '−', f('g'), '=', f('h'))}</div>`,
      fields: [fld('a'), fld('b'), fld('c'), fld('v', 5, false, true), fld('e'), fld('g', 5, false, true), fld('h', 5, false, true)], ans: { a: p, b: 100, c: P, v: D, e: P, g: D, h: P - D },
      check: v => join(fracCheck(v, [null, 'a', 'b'], { n: p, d: 100 }, { any: true }), numCheck(v, { c: P, v: D, e: P, g: D, h: P - D })),
      hint: `${p}% הם ${eq(fr(p, 100))}. כופלים את החלק הזה במחיר ${nis(P)}, ואז מחסרים.`,
      rows: true, steps: [`כמה הם ${p}% מתוך ${P}? ${eq(fr(p, 100), '×', P, '=', D)}`, `המחיר החדש: ${eq(P, '−', D, '=', P - D)}`], pow: 8
    };
  }
  const rows = shuffle(ITEMS).slice(0, L === 1 ? 2 : 3).map(it => { const p = pick(PC[L - 1]), P = price(p, L); return { it, p, P, D: P * p / 100 }; });
  const fields = [], ans = {}; rows.forEach((r, i) => { fields.push(fld('v' + i, 5, false, true), fld('h' + i, 5, false, true)); ans['v' + i] = r.D; ans['h' + i] = r.P - r.D; });
  return {
    kind: 'table', title: 'מבצע בחנות! השלימו את הטבלה',
    body: `<table class="tb"><thead><tr><th>מוצר</th><th>מחיר</th><th>אחוז הנחה</th><th>הנחה ב־₪</th><th>מחיר חדש</th></tr></thead><tbody>${rows.map((r, i) => `<tr><td>${r.it}</td><td>${nis(r.P)}</td><td>${r.p}%</td><td>${eq(f('v' + i))}</td><td>${eq(f('h' + i))}</td></tr>`).join('')}</tbody></table>`,
    fields, ans, check: v => numCheck(v, ans), hint: 'טריק: 10% זה המחיר חלקי 10. מכאן אפשר להגיע ל־20%, ל־5% ועוד.',
    rows: true, steps: rows.map(r => `<b>${r.it}:</b> ${eq(fr(r.p, 100), '×', r.P, '=', r.D)} ואז ${eq(r.P, '−', r.D, '=', r.P - r.D)}`), pow: L === 1 ? 6 : 8
  };
}

/* ---- 6. בעיות מילוליות ---- */
function gWord(L) {
  const p = pick(PC[L - 1]), P = price(p, L), D = P * p / 100, it = pick(ITEMS), up = rnd() < .5, N = up ? P + D : P - D;
  const s1 = `כמה הם ${p}% מתוך ${P}? ${eq(fr(p, 100), '×', P, '=', D)}`, s2 = `המחיר החדש: ${eq(P, up ? '+' : '−', D, '=', N)}`;
  const T = {
    amount: () => ({ q: up ? `המחיר של ${it} היה ${nis(P)}, והוא התייקר ב־${p}%. בכמה שקלים עלה המחיר?` : `המחיר של ${it} הוא ${nis(P)}. במבצע יש הנחה של ${p}%. כמה שקלים חוסכים?`, a: D, h: `מצאו כמה הם ${p}% מתוך ${P}.`, s: [s1, `${up ? 'המחיר עלה ב־' : 'חוסכים '}${nis(D)}`] }),
    fresh: () => ({ q: up ? `המחיר של ${it} היה ${nis(P)}. לפני החג המחיר עלה ב־${p}%. מה המחיר החדש?` : `המחיר של ${it} היה ${nis(P)}. בסוף העונה יש הנחה של ${p}%. מה המחיר אחרי ההנחה?`, a: N, h: `קודם חשבו כמה שקלים הם ${p}% מתוך ${P}. אחר כך ${up ? 'הוסיפו למחיר' : 'הורידו מהמחיר'}.`, s: [s1, s2] }),
    percent: () => ({ q: up ? `המחיר של ${it} עלה מ־${nis(P)} ל־${nis(N)}. בכמה אחוזים התייקר המחיר?` : `המחיר של ${it} ירד מ־${nis(P)} ל־${nis(N)}. מה אחוז ההנחה?`, a: p, u: '%', h: 'מצאו את השינוי בשקלים, ובדקו איזה חלק הוא מהמחיר המקורי.', s: [`בכמה המחיר השתנה? ${up ? eq(N, '−', P, '=', D) : eq(P, '−', N, '=', D)}`, `איזה חלק זה מהמחיר הישן? ${eq(fr(D, P), '×', 100, '=', p)}`, `התשובה: ${p}%`] }),
    pair: () => {
      const it2 = pick(ITEMS.filter(x => x !== it)), Q = R(2, 15) * 10;
      return { q: `בקנייה אחת קונים ${it} במחיר ${nis(P)} וגם ${it2} במחיר ${nis(Q)}. ההנחה של ${p}% היא רק על המוצר הראשון (${it}). כמה משלמים בסך הכול?`, a: P - D + Q, h: `חשבו קודם את המחיר של ${it} אחרי ההנחה.`, s: [`כמה הם ${p}% מתוך ${P}? ${eq(fr(p, 100), '×', P, '=', D)}`, `${it} אחרי ההנחה: ${eq(P, '−', D, '=', P - D)}`, `שני המוצרים ביחד: ${eq(P - D, '+', Q, '=', P - D + Q)}`] };
    },
    chain: () => {
      let a, b, X, A, Z; do { a = pick([10, 20, 25, 50]); b = pick([10, 20, 25, 50]); X = R(2, 20) * 20; A = X * a / 100; Z = (X + A) * b / 100; } while (A % 1 || Z % 1);
      return { q: `המחיר של ${it} היה ${nis(X)}. קודם הוא התייקר ב־${a}%, ואחר כך ניתנה הנחה של ${b}% על המחיר החדש. מה המחיר הסופי?`, a: X + A - Z, h: 'שימו לב: ההנחה מחושבת מהמחיר שאחרי ההתייקרות, לא מהמחיר המקורי.', s: [`כמה נוסף? ${eq(fr(a, 100), '×', X, '=', A)}`, `המחיר אחרי שעלה: ${eq(X, '+', A, '=', X + A)}`, `כמה יורד מ־${X + A}? ${eq(fr(b, 100), '×', X + A, '=', Z)}`, `המחיר הסופי: ${eq(X + A, '−', Z, '=', X + A - Z)}`] };
    },
    compare: () => {
      let a, b, X, Y, A, B; do { a = pick([10, 20, 25, 50]); b = pick([10, 20, 25, 30, 40]); X = R(4, 20) * 20; Y = X + pick([20, 40, 60]); A = X - X * a / 100; B = Y - Y * b / 100; } while (A % 1 || B % 1 || A === B || a === b);
      return { q: `${it}: בחנות א׳ המחיר ${nis(X)} עם הנחה של ${a}%. בחנות ב׳ המחיר ${nis(Y)} עם הנחה של ${b}%. מה המחיר הסופי בחנות הזולה יותר?`, a: Math.min(A, B), h: 'חשבו את המחיר הסופי בכל חנות, ורק אז השוו.', s: [`חנות א׳: יורד ${eq(fr(a, 100), '×', X, '=', X - A)}, נשאר ${eq(X, '−', X - A, '=', A)}`, `חנות ב׳: יורד ${eq(fr(b, 100), '×', Y, '=', Y - B)}, נשאר ${eq(Y, '−', Y - B, '=', B)}`, `הזול יותר: ${nis(Math.min(A, B))}`] };
    }
  };
  const kind = pick(L === 1 ? ['amount', 'fresh', 'fresh'] : L === 2 ? ['fresh', 'percent', 'pair'] : ['percent', 'pair', 'chain', 'compare']), w = T[kind]();
  return { kind, up, title: 'פתרו את הבעיה', body: `<p class="wp">${w.q}</p><div class="ln"><span>תשובה</span>${w.u ? eq(f('x') + '%') : `<span class="nis">${f('x')}&nbsp;₪</span>`}</div>`,
    fields: [fld('x', 6, false, true)], ans: { x: w.a }, check: v => numCheck(v, { x: w.a }), hint: w.h, steps: w.s, pow: L === 1 ? 6 : L === 2 ? 7 : 9 };
}

const TOPICS = [
  { id: 'mixed', name: 'מדומה ומעורב', place: 'מפעל השברים', gen: gMixed },
  { id: 'mul', name: 'כפל שברים', place: 'מגדל הכפל', gen: gMul },
  { id: 'reduce', name: 'צמצום אחרי כפל', place: 'מחנה הצמצום', gen: gReduce },
  { id: 'convert', name: 'שבר, עשרוני, אחוז', place: 'מעבדת ההמרות', gen: gConvert },
  { id: 'discount', name: 'הנחות ומחיר חדש', place: 'קניון ההנחות', gen: gDiscount },
  { id: 'word', name: 'בעיות מילוליות', place: 'שוק הבעיות', gen: gWord }
];
/* מאגר קבוע: 1000 שאלות שונות לכל נושא, מחולקות לשלוש רמות. שומרים רק מספר לכל שאלה, ובונים ממנו את השאלה כשצריך */
const PER_TOPIC = 1000, QUOTA = [300, 350, PER_TOPIC], banks = [], decks = {};
const seeded = s => () => { s = s + 0x6D2B79F5 | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const build = (i, L, seed) => { rnd = seeded(seed); const q = TOPICS[i].gen(L); rnd = Math.random; return Object.assign(q, { t: i, L }); };
function bank(i) {
  if (banks[i]) return banks[i]; const seen = new Set(), out = [[], [], []]; let seed = (i + 1) * 1e6;
  for (let L = 1; L <= 3; L++) for (let dry = 0; dry < 800 && seen.size < PER_TOPIC && out[L - 1].length < QUOTA[L - 1];) { const b = build(i, L, ++seed).body; if (seen.has(b)) dry++; else { dry = 0; seen.add(b); out[L - 1].push(seed); } }
  return banks[i] = out;
}
/* מחלקים את השאלות כמו חפיסת קלפים: שאלה לא חוזרת עד שכל החפיסה נגמרת */
function make(i, L) { const k = i + '-' + L; if (!decks[k] || !decks[k].length) decks[k] = shuffle(bank(i)[L - 1]); return build(i, L, decks[k].pop()); }
/* ---- בדיקה חוזרת של תרגיל שדווח: מחשבים מחדש כל שוויון שכתוב בו, בלי להסתמך על מי שיצר אותו ---- */
function calc(s) {
  const t = s.replace(/×/g, '*').replace(/−/g, '-').replace(/:/g, '/').match(/\d+(\.\d+)?|[-+*\/()%]|[^\s]/g) || []; let i = 0;
  const atom = () => { let v; if (t[i] === '(') { i++; v = sum(); if (t[i++] !== ')') return NaN; } else v = /^\d/.test(t[i] || '') ? Number(t[i++]) : NaN; if (t[i] === '%') { i++; v /= 100; } return v; };
  const mul = () => { let v = atom(); while (t[i] === '*' || t[i] === '/') v = t[i++] === '*' ? v * atom() : v / atom(); return v; };
  const sum = () => { let v = mul(); while (t[i] === '+' || t[i] === '-') v = t[i++] === '+' ? v + mul() : v - mul(); return v; };
  const v = sum(); return i === t.length ? v : NaN;
}
const filled = q => q.body.replace(/\{\{(\w+)\}\}/g, (_, id) => q.ans[id] === '' ? '' : `<span>${q.ans[id]}</span>`).replace('<span class="fr"></span>', '');
const plain = h => h.replace(/<span class="mx">(?:<b>|<span>)(\d+)(?:<\/b>|<\/span>)<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span><\/span>/g, '($1+($2)/($3))').replace(/<span class="fr"><span>([^<]*)<\/span><span>([^<]*)<\/span><\/span>/g, '(($1)/($2))').replace(/<[^>]+>/g, '');
/* פותר עצמאי: קורא את הנתונים מתוך התרגיל כפי שהוא מופיע על המסך, פותר מהתחלה ומשווה לתשובת המשחק */
const text = h => h.replace(/&nbsp;/g, ' ').replace(/<[^>]+>/g, '');
function solve(q) {
  const b = filled(q), cells = (b.split('<tbody>')[1] || '').split('<tr>').slice(1).map(r => r.split('<td>').slice(1).map(c => c.split('</td>')[0])), n = h => parseFloat(text(h));
  if (q.t < 3) return true; /* כאן התרגיל עצמו הוא שוויון, והוא נבדק ב־verify */
  if (q.t === 3) return cells.length > 0 && cells.every(r => { const v = r.map(c => calc(plain(c))); return v.length === 3 && v.every(x => near(x, v[0])); });
  if (q.t === 4) {
    if (!b.includes('class="ln"')) return cells.length > 0 && cells.every(r => near(n(r[1]) * n(r[2]) / 100, n(r[3])) && near(n(r[1]) - n(r[3]), n(r[4])));
    const P = n(cells[0][1]), D = P * n(cells[0][2]) / 100, l = b.split('<div class="ln">').slice(1).map(x => plain(x.slice(x.indexOf('<span class="eq"'))).split('='));
    return near(calc(l[0][0]), D) && near(calc(l[0][1]), D) && near(parseFloat(l[1][0]), P) && near(calc(l[1][0]), P - D) && near(calc(l[1][1]), P - D);
  }
  const s = text(b.split('</p>')[0]), m = (s.match(/[\d.]+(?= ₪)/g) || []).map(Number), p = (s.match(/[\d.]+(?=%)/g) || []).map(Number), a = parseFloat(text(b.split('<span>תשובה</span>')[1])), off = (x, y) => x - x * y / 100; let w;
  if (s.includes('בחנות ב׳')) w = Math.min(off(m[0], p[0]), off(m[1], p[1]));
  else if (s.includes('רק על המוצר הראשון')) w = off(m[0], p[0]) + m[1];
  else if (s.includes('ואחר כך')) w = off(m[0] + m[0] * p[0] / 100, p[1]);
  else if (/אחוז ההנחה|בכמה אחוזים/.test(s)) w = Math.abs(m[1] - m[0]) / m[0] * 100;
  else if (/כמה שקלים/.test(s)) w = m[0] * p[0] / 100;
  else w = /עלה|התייקר/.test(s) ? m[0] + m[0] * p[0] / 100 : off(m[0], p[0]);
  return near(w, a);
}
function verify(q) {
  const v = {}; q.fields.forEach(x => v[x.id] = String(q.ans[x.id])); const r = q.check(v); let n = 0, ok = !(r.bad || []).length && !r.nudge && !(r.miss || []).length;
  for (const s of [filled(q), ...q.steps]) { if (s.includes('ושארית')) continue; for (const part of s.split('<span class="eq" dir="ltr">').slice(1)) {
    let d = 1, e = 0; const re = /<(\/?)span[^>]*>/g; for (let m; d && (m = re.exec(part));) { d += m[1] ? -1 : 1; e = m.index; }
    const a = plain(part.slice(0, e)).split('='); if (a.length < 2) continue; n++; const w = a.map(calc); if (!w.every(x => near(x, w[0]))) ok = false;
  } }
  try { ok = ok && solve(q); } catch (e) { ok = false; }
  return { ok, n };
}

/* ---- הסברים: why מפרט למה פותרים כך, easy מסביר בשפה פשוטה, ex הוא תרגיל דומה פתור עם מספרים אחרים ---- */
function lesson(q) {
  const k = q.kind, up = q.up, own = ' ' + text(q.body.replace(/<\/span><span>/g, ' ')).replace(/[^\d.]+/g, ' ') + ' ' + Object.values(q.ans).join(' ') + ' ', free = (list, key) => list.find(x => !key(x).every(v => own.includes(` ${v} `))) || list[list.length - 1];
  const [P, p] = free([[50, 10], [30, 20], [80, 50]], x => x), D = P * p / 100, part = eq(fr(p, 100), '×', P, '=', D), sign = up ? '+' : '−', N = up ? P + D : P - D;
  const pz = free([[2, 3, 1], [3, 2, 1], [1, 4, 3]], ([w, d, n]) => [w, d, n]), [w, d, n] = pz, M = w * d + n;
  const L = {
    toMixed: () => ({ why: 'בודקים כמה שלמים מסתתרים בשבר.', easy: 'חשבו על משולשי פיצה. כמה פיצות שלמות אפשר להרכיב מהם?', ex: eq(fr(M, d), '=', '?'), s: [`יש ${M} משולשים, ובכל פיצה ${d}.`, `${w === 1 ? 'פיצה שלמה אחת' : w + ' פיצות שלמות'}: ${eq(w, '×', d, '=', w * d)}`, `נשארים: ${eq(M, '−', w * d, '=', n)}`, `התשובה: ${eq(fr(M, d), '=', mx(w, n, d))}`] }),
    toImp: () => ({ why: 'סופרים כמה חלקים יש בסך הכול.', easy: 'חשבו על פיצות: יש כמה שלמות ועוד כמה משולשים. כמה משולשים יש ביחד?', ex: eq(mx(w, n, d), '=', '?'), s: [`בפיצות השלמות: ${eq(w, '×', d, '=', w * d)} משולשים.`, `מוסיפים את מה שליד: ${eq(w * d, '+', n, '=', M)}`, `התשובה: ${eq(mx(w, n, d), '=', fr(M, d))}`] }),
    mul: () => ({ why: 'כופלים למעלה עם למעלה, ולמטה עם למטה.', easy: 'כופלים למעלה עם למעלה, ולמטה עם למטה. זה הכול!', ...free([{ k: [1, 2, 3], ex: eq(fr(1, 2), '×', fr(2, 3), '=', '?'), s: [`למעלה: ${eq(1, '×', 2, '=', 2)}`, `למטה: ${eq(2, '×', 3, '=', 6)}`, `מצמצמים: ${eq(fr(2, 6), '=', fr(1, 3))}`] }, { k: [3, 4, 5], ex: eq(fr(3, 4), '×', fr(1, 5), '=', '?'), s: [`למעלה: ${eq(3, '×', 1, '=', 3)}`, `למטה: ${eq(4, '×', 5, '=', 20)}`, `התשובה: ${eq(fr(3, 4), '×', fr(1, 5), '=', fr(3, 20))}`] }], x => x.k) }),
    mulWhole: () => ({ why: 'כותבים את השלם כשבר, ואז כופלים.', easy: 'לוקחים את השבר כמה פעמים. כופלים רק את המספר שלמעלה.', ...free([{ k: [2, 3, 7], ex: eq(2, '×', fr(3, 7), '=', '?'), s: [`לוקחים 3 שביעיות, פעמיים.`, `למעלה: ${eq(2, '×', 3, '=', 6)}`, `התשובה: ${eq(2, '×', fr(3, 7), '=', fr(6, 7))}`] }, { k: [4, 1, 5], ex: eq(4, '×', fr(1, 5), '=', '?'), s: [`לוקחים חמישית אחת, 4 פעמים.`, `למעלה: ${eq(4, '×', 1, '=', 4)}`, `התשובה: ${eq(4, '×', fr(1, 5), '=', fr(4, 5))}`] }], x => x.k) }),
    mulMixed: () => ({ why: 'קודם הופכים לשברים, ורק אז כופלים.', easy: 'יש שלם ליד השבר? קודם הופכים את שניהם לשבר אחד. אחר כך כופלים.', ...free([{ k: [1, 2, 4], ex: eq(mx(1, 1, 2), '×', fr(1, 4), '=', '?'), s: [`הופכים לשבר אחד: ${eq(mx(1, 1, 2), '=', fr(3, 2))}`, `למעלה: ${eq(3, '×', 1, '=', 3)}. למטה: ${eq(2, '×', 4, '=', 8)}`, `התשובה: ${eq(fr(3, 2), '×', fr(1, 4), '=', fr(3, 8))}`] }, { k: [1, 3, 5], ex: eq(mx(1, 1, 3), '×', fr(1, 5), '=', '?'), s: [`הופכים לשבר אחד: ${eq(mx(1, 1, 3), '=', fr(4, 3))}`, `למעלה: ${eq(4, '×', 1, '=', 4)}. למטה: ${eq(3, '×', 5, '=', 15)}`, `התשובה: ${eq(fr(4, 3), '×', fr(1, 5), '=', fr(4, 15))}`] }], x => x.k) }),
    reduce: () => ({ why: 'מחלקים למעלה ולמטה באותו מספר.', easy: `לצמצם זה לכתוב את אותו שבר במספרים קטנים: ${eq(fr(2, 4), '=', fr(1, 2))}`, ...free([{ k: [2, 3, 4, 6, 12], ex: eq(fr(2, 3), '×', fr(3, 4), '=', '?'), s: [`כופלים: ${eq(fr(2, 3), '×', fr(3, 4), '=', fr(6, 12))}`, `גם 6 וגם 12 מתחלקים ב־6.`, `מחלקים: ${eq(fr('6:6', '12:6'), '=', fr(1, 2))}`] }, { k: [], ex: eq(fr(2, 5), '×', fr(1, 4), '=', '?'), s: [`כופלים: ${eq(fr(2, 5), '×', fr(1, 4), '=', fr(2, 20))}`, `גם 2 וגם 20 מתחלקים ב־2.`, `מחלקים: ${eq(fr('2:2', '20:2'), '=', fr(1, 10))}`] }], x => x.k.length ? x.k : [-1]) }),
    convert: () => { const [a, b] = C1.find(([a, b]) => b > 2 && !q.body.includes(`<span>${a}</span><span>${b}</span>`) && !own.includes(` ${pct(a, b)} `) && !own.includes(` ${dec(a, b)} `)) || [1, 5], c = 100 / b, h = a * c; return { why: 'אחוז אומר כמה יש מתוך 100.', easy: 'אחוז אומר כמה יש מתוך 100. לכן רוצים להגיע ל־100 למטה.', ex: eq(fr(a, b), '=', '?%'), s: [`כמה פעמים ${b} נכנס ב־100? ${eq(100, ':', b, '=', c)}`, `כופלים: ${eq(fr(`${a}×${c}`, `${b}×${c}`), '=', fr(h, 100))}`, `${h} מתוך 100: ${eq(h + '%', '=', dec(a, b))}`, `ובחזרה, מאחוז לשבר: ${eq(h + '%', '=', fr(h, 100), '=', fr(a, b))}`] }; },
    full: () => ({ why: 'מוצאים כמה יורד, ומחסרים מהמחיר.', easy: 'בשורה הראשונה: כמה שקלים יורדים? בשורה השנייה: כמה נשאר לשלם?', ex: `כדור עולה ${nis(P)}, ויש עליו ${p}% הנחה. מה המחיר החדש?`, s: [`כמה יורד? ${part}`, `כמה נשאר? ${eq(P, '−', D, '=', P - D)}`] }),
    table: () => ({ why: 'בכל שורה: מוצאים כמה יורד, ומחסרים מהמחיר.', easy: 'פותרים כל שורה לבד. קודם כמה יורד, ואז כמה נשאר.', ex: `כדור עולה ${nis(P)}, ויש עליו ${p}% הנחה. מה ההנחה ומה המחיר החדש?`, s: [`כמה יורד? ${part}`, `כמה נשאר? ${eq(P, '−', D, '=', P - D)}`] }),
    amount: () => ({ why: 'שואלים רק בכמה המחיר השתנה.', easy: `שואלים רק כמה שקלים ${up ? 'נוספו' : 'ירדו'}. לא מה המחיר החדש!`, ex: up ? `המחיר של כדור היה ${nis(P)}, והוא עלה ב־${p}%. בכמה שקלים?` : `כדור עולה ${nis(P)}, עם ${p}% הנחה. כמה חוסכים?`, s: [`כמה הם ${p}% מתוך ${P}? ${part}`, `התשובה: ${nis(D)}`] }),
    fresh: () => ({ why: up ? 'מוצאים כמה נוסף, ומוסיפים למחיר.' : 'מוצאים כמה יורד, ומחסרים מהמחיר.', easy: up ? 'קודם מוצאים כמה שקלים נוספו. אחר כך מוסיפים למחיר הישן.' : 'קודם מוצאים כמה שקלים ירדו. אחר כך מורידים מהמחיר הישן.', ex: up ? `המחיר של כדור היה ${nis(P)}, והוא עלה ב־${p}%. מה המחיר החדש?` : `המחיר של כדור היה ${nis(P)}, ויש ${p}% הנחה. מה המחיר החדש?`, s: [`${up ? 'כמה נוסף' : 'כמה יורד'}? ${part}`, `המחיר החדש: ${eq(P, sign, D, '=', N)}`] }),
    percent: () => ({ why: 'בודקים איזה חלק השינוי הוא מהמחיר הישן.', easy: `קודם: בכמה שקלים המחיר ${up ? 'עלה' : 'ירד'}? אחר כך: איזה חלק זה מהמחיר הישן?`, ex: `המחיר של כדור ${up ? 'עלה' : 'ירד'} מ־${nis(P)} ל־${nis(N)}. בכמה אחוזים?`, s: [`בכמה השתנה? ${up ? eq(N, '−', P, '=', D) : eq(P, '−', N, '=', D)}`, `איזה חלק מהמחיר הישן? ${eq(fr(D, P), '×', 100, '=', p)}`, `התשובה: ${p}%`] }),
    pair: () => ({ why: 'ההנחה היא רק על המוצר הראשון.', easy: 'רק הדבר הראשון בהנחה. את השני מוסיפים במחיר הרגיל.', ex: `כדור ב־${nis(P)} עם ${p}% הנחה, ומשרוקית ב־${nis(20)} בלי הנחה. כמה משלמים?`, s: [`כמה יורד מהכדור? ${part}`, `הכדור עולה עכשיו: ${eq(P, '−', D, '=', P - D)}`, `מוסיפים את המשרוקית: ${eq(P - D, '+', 20, '=', P - D + 20)}`] }),
    chain: () => ({ why: 'ההנחה היא מהמחיר החדש, לא מהישן.', easy: 'המחיר משתנה פעמיים, אז פותרים פעמיים. את ההנחה מחשבים מהמחיר החדש.', ex: `המחיר של כדור היה ${nis(100)}. הוא עלה ב־10%, ואז ירד ב־50%. מה המחיר עכשיו?`, s: [`כמה נוסף? ${eq(fr(10, 100), '×', 100, '=', 10)}, ולכן ${eq(100, '+', 10, '=', 110)}`, `כמה יורד מ־110? ${eq(fr(50, 100), '×', 110, '=', 55)}`, `המחיר עכשיו: ${eq(110, '−', 55, '=', 55)}`] }),
    compare: () => ({ why: 'מוצאים את המחיר בכל חנות, ואז משווים.', easy: 'מוצאים כמה משלמים בכל חנות, ובוחרים את המספר הקטן.', ex: `כדור: חנות א׳ ${nis(50)} עם 10% הנחה. חנות ב׳ ${nis(60)} עם 50% הנחה. מה המחיר בזולה יותר?`, s: [`חנות א׳: ${eq(fr(10, 100), '×', 50, '=', 5)}, ולכן ${eq(50, '−', 5, '=', 45)}`, `חנות ב׳: ${eq(fr(50, 100), '×', 60, '=', 30)}, ולכן ${eq(60, '−', 30, '=', 30)}`, `30 קטן מ־45, ולכן התשובה: ${nis(30)}`] })
  };
  return L[k]();
}
root.MathGen = { TOPICS, make, bank, build, num, gcd, verify, filled, lesson };
})(typeof window === 'undefined' ? globalThis : window);
