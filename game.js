(function () {
const $ = s => document.querySelector(s), ui = $('#ui'), hud = $('#hud'), fx = $('#fx'), modal = $('#modal'), W = window.World, { TOPICS, make } = MathGen;
const I = d => `<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="${d}"/></svg>`;
const ICON = { get: I('M10.500 3h3v8h4L12 17l-5.500-6h4zM4 18.500h16V21H4z'), coin: I('M12 2a10 10 0 100 20 10 10 0 000-20zm0 4l1.8 3.9 4.2.5-3.1 2.9.8 4.2-3.7-2.1-3.7 2.1.8-4.2L6 10.4l4.2-.5z'), on: I('M3 9v6h4l5 5V4L7 9zm12.500 3a4 4 0 00-2-3.500v7a4 4 0 002-3.500zM13.500 3.500v2a7 7 0 010 13v2a9 9 0 000-17z'), off: I('M3 9v6h4l5 5V4L7 9zm18.500 1L20 8.500 18 10.600 16 8.500 14.500 10l2.100 2-2.100 2 1.500 1.500 2-2.100 2 2.100 1.500-1.500-2.100-2z'), back: I('M9 5l7 7-7 7-2-2 5-5-5-5z'), pause: I('M6 4h4v16H6zm8 0h4v16h-4z'), bot: I('M11 2h2v3h5v9H6V5h5zM8 8v3h3V8zm5 0v3h3V8zM4 16h16v5H4z'), shop: I('M6 7a6 6 0 0112 0h3l-1 14H4L3 7zm3 0h6a3 3 0 00-6 0z'), flag: I('M5 2h2v1h12l-3 5 3 5H7v9H5z'), list: I('M3 5h3v3H3zm5 0h13v3H8zM3 10.500h3v3H3zm5 0h13v3H8zM3 16h3v3H3zm5 0h13v3H8z'), dance: I('M14 1.500a2.500 2.500 0 110 5 2.500 2.500 0 010-5zM4 4l5 4h6l5-4 1.500 2-5.500 5v4l3 7h-3l-3.500-6L9 22H6l3-8v-3L2.500 6z') };

/* ---- שמירה ---- */
const KEY = 'shever-royale-1', today = () => { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); };
const fresh = () => ({ xp: 0, coins: 100, skins: ['rookie'], skin: 'rookie', dances: ['bounce'], dance: 'bounce', loc: 6, sound: true, seen: false, wins: 0, games: 0, big: 0, topics: TOPICS.map(() => ({ lvl: 1, up: 0, down: 0, ok: 0, n: 0 })), day: '', quests: [] });
let S = fresh(); try { S = clean(JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) {}
/* שמירה פגומה או ישנה לא תמנע מהמשחק להיפתח */
function clean(o) {
  const f = fresh(), n = (v, d, a = 0, b = 1e9) => Number.isFinite(v) ? Math.min(b, Math.max(a, Math.floor(v))) : d, own = (v, all, d) => { const r = Array.isArray(v) ? v.filter(x => all.some(q => q.id === x)) : []; return r.includes(d) ? r : [d, ...r]; }; if (!o || typeof o !== 'object') return f;
  f.xp = n(o.xp, 0); f.coins = n(o.coins, 100); f.wins = n(o.wins, 0); f.games = n(o.games, 0); f.big = n(o.big, 0, 0, 99); f.loc = n(o.loc, 6, 0, 6); f.sound = o.sound !== false; f.seen = !!o.seen;
  f.skins = own(o.skins, W.SKINS, 'rookie'); f.skin = f.skins.includes(o.skin) ? o.skin : 'rookie'; f.dances = own(o.dances, W.DANCES, 'bounce'); f.dance = f.dances.includes(o.dance) ? o.dance : 'bounce';
  f.topics = f.topics.map((t, i) => { const q = (Array.isArray(o.topics) && o.topics[i]) || {}; return { lvl: n(q.lvl, 1, 1, 3), up: n(q.up, 0), down: n(q.down, 0), ok: n(q.ok, 0), n: n(q.n, 0) }; });
  if (Array.isArray(o.quests) && o.quests.length === 3 && o.quests.every(q => q && /^(win|crit|kill|combo|ok|t[0-5])$/.test(q.id) && Number.isFinite(q.v))) { f.day = String(o.day); f.quests = o.quests.map(q => ({ id: q.id, v: q.v, got: !!q.got })); }
  return f;
}
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} };
const need = l => 200 + l * 60, level = () => { let l = 1, x = S.xp; while (x >= need(l)) x -= need(l++); return { l, x, n: need(l) }; };
const Q = [
  { id: 'win', t: 'נצחו בקרב אחד', n: 1 }, { id: 'crit', t: 'פגעו 10 פעמים בול בראש', n: 10 }, { id: 'kill', t: 'הפילו 25 רובוטים', n: 25 }, { id: 'combo', t: 'הגיעו לרצף של 5 תשובות', n: 5, max: true }, { id: 'ok', t: 'ענו נכון על 15 שאלות', n: 15 },
  ...TOPICS.map((t, i) => ({ id: 't' + i, t: `ענו נכון על 5 שאלות של ${t.name}`, n: 5 }))
];
function quests() { if (S.day !== today()) { S.day = today(); const a = Q.slice(0, 5).sort(() => Math.random() - .5).slice(0, 2), b = Q[5 + Math.floor(Math.random() * 6)]; S.quests = [...a, b].map(q => ({ id: q.id, v: 0, got: false })); save(); } return S.quests.map(q => Object.assign({ s: q }, Q.find(x => x.id === q.id))); }
function prog(id, v = 1) { quests().forEach(q => { if (q.id === id && q.s.v < q.n) { q.s.v = Math.min(q.n, q.max ? Math.max(q.s.v, v) : q.s.v + v); if (q.s.v === q.n) say('משימה הושלמה! הפרס מחכה במסך המשימות'); } }); }

/* ---- קול ורטט ---- */
let AC, beat = 0, nextBeat = 0;
const wake = () => { try { AC = AC || new (window.AudioContext || window.webkitAudioContext)(); if (AC.state === 'suspended') AC.resume(); } catch (e) {} };
function tone(f, d, type = 'square', v = .08, to, at = 0) { if (!S.sound || !AC || AC.state !== 'running') return; const t = AC.currentTime + at, o = AC.createOscillator(), g = AC.createGain(); o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + d); g.gain.setValueAtTime(v, t); g.gain.exponentialRampToValueAtTime(.0001, t + d); o.connect(g).connect(AC.destination); o.start(t); o.stop(t + d + .02); }
const SFX = { key: () => tone(520, .05, 'triangle', .07), ok: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, .16, 'triangle', .13, 0, i * .07)), bad: () => { tone(220, .25, 'sawtooth', .07, 110); }, shot: () => { tone(900, .11, 'square', .07, 160); }, hit: () => tone(300, .07, 'square', .06, 180), crit: () => { tone(1200, .12, 'triangle', .13); tone(1600, .16, 'triangle', .1, 0, .06); }, kill: () => [400, 600, 900].forEach((f, i) => tone(f, .12, 'square', .06, f * 1.5, i * .05)), hurt: () => tone(160, .3, 'sawtooth', .1, 60), build: () => [180, 230, 280].forEach((f, i) => tone(f, .07, 'square', .08, 0, i * .07)), win: () => [523, 523, 523, 698, 880, 784, 1047].forEach((f, i) => tone(f, .24, 'triangle', .14, 0, i * .13)) };
/* מוזיקה: בס ומנגינה קצרה, רק בלובי ובשלב הירי */
const BASS = [110, 110, 131, 131, 98, 98, 147, 131], MEL = [440, 0, 523, 587, 0, 523, 659, 0, 587, 0, 523, 440, 0, 392, 440, 0];
function music(dt) { if (!S.sound || !AC || AC.state !== 'running') return; const on = scr === 'home' || scr === 'dances' || (G && G.phase === 'action'); if (!on) return; nextBeat -= dt; if (nextBeat > 0) return; nextBeat += .16; if (nextBeat < 0) nextBeat = .16; const b = beat++ % 64; if (b % 2 === 0) tone(BASS[(b >> 3) % 8], .15, 'triangle', .07); if (b % 4 === 2) tone(6000, .02, 'square', .008); if (b >= 16 && MEL[b % 16]) tone(MEL[b % 16], .12, 'triangle', .035); }
const buzz = n => { try { navigator.vibrate && S.sound && navigator.vibrate(n); } catch (e) {} };

let sayT; function say(t, ms = 2200) { const e = $('#say'); e.textContent = t; e.classList.add('on'); clearTimeout(sayT); sayT = setTimeout(() => e.classList.remove('on'), ms); }
function pop(t, x, y, c = '') { const b = document.createElement('b'); b.className = c; b.textContent = t; b.style.left = x + 'px'; b.style.top = y + 'px'; fx.append(b); setTimeout(() => b.remove(), 850); }
function openModal(h) { modal.innerHTML = `<div class="card" role="dialog" aria-modal="true" aria-label="${(/<h2>(.*?)<\/h2>/.exec(h) || [])[1] || ''}"><div class="fit">${h}</div></div>`; modal.hidden = false; ui.inert = hud.inert = true; fit(); const b = modal.querySelector('button'); b && b.focus({ preventScroll: true }); }
const closeModal = () => { modal.hidden = true; modal.innerHTML = ''; modal.className = ''; ui.inert = hud.inert = false; };

/* ---- פריסה ---- */
let scr = 'home', G = null, ask = null;
/* הכול במסך אחד: אם התוכן גבוה מהמקום שיש לו, מקטינים אותו מעט עד שהוא נכנס */
function fit() {
  document.querySelectorAll('.fit').forEach(e => { const b = e.parentElement; let z = 1; e.style.zoom = ''; while ((b.scrollHeight > b.clientHeight + 1 || b.scrollWidth > b.clientWidth + 1) && z > .5) e.style.zoom = z = Math.round(z * 100 - 3) / 100; });
}
function layout() {
  fit(); const w = innerWidth, h = innerHeight, cv = $('#cv'); let cw = w, ch = h; const p = ui.querySelector('.panel');
  if (p) { if (w >= h) cw = w - p.offsetWidth; else ch = Math.max(150, h - p.offsetHeight + 14); }
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px'; W.resize(cw, ch);
}
addEventListener('resize', layout); if (document.fonts) document.fonts.ready.then(layout);
const btn = (a, t, c = '', x = '') => `<button class="${c}" data-a="${a}" ${x}>${t}</button>`;

const RANK = l => ['ליגת ברונזה', 'ליגת כסף', 'ליגת זהב', 'ליגת יהלום', 'ליגת אלופים'][Math.min(4, Math.floor((l - 1) / 3))];
/* ---- מסכים ---- */
const PLACE = i => i === 6 ? { place: 'כל האי', name: 'ערבוב של כל הנושאים' } : TOPICS[i];
function home() {
  scr = 'home'; G = null; hud.hidden = true; document.body.className = ''; closeModal(); W.reset(); W.storm(0); W.theme(S.loc); W.skin(S.skin); W.weaponColor && W.weaponColor(0xff7a1a); W.setMode('lobby'); W.crew(true);
  const l = level(), p = PLACE(S.loc), ready = quests().filter(q => q.s.v >= q.n && !q.s.got).length;
  ui.innerHTML = `<div class="top"><div class="lvl"><b>${l.l}</b><div>${RANK(l.l)}<div class="bar"><i style="width:${l.x / l.n * 100}%"></i></div></div></div><div class="coin">${ICON.coin}${S.coins}</div>${btn('install', ICON.get + 'התקנה', 'ic ins', ask ? '' : 'hidden')}${reports().length ? btn('reports', ICON.flag, 'ic', `aria-label="דיווחי טעויות: ${reports().length}"`) : ''}${btn('sound', S.sound ? ICON.on : ICON.off, 'ic', `aria-label="צלילים" aria-pressed="${S.sound}"`)}</div>
<h1 class="logo" dir="ltr">MathHero</h1>
<div class="dock"><div class="three">${btn('shop', ICON.shop + 'דמויות')}${btn('dances', ICON.dance + 'ריקודים')}${btn('quests', ICON.list + 'משימות' + (ready ? `<em>${ready}</em>` : ''))}</div>
${btn('map', `<span>נוחתים ב־<b>${p.place}</b>${p.name}</span><u>החלפה</u>`, 'where')}${btn('play', 'לקרב!', 'go')}</div>`; layout();
}
const hd = t => `<div class="hd">${btn('home', ICON.back, 'ic', 'aria-label="חזרה"')}<h1>${t}</h1><div class="coin">${ICON.coin}${S.coins}</div></div>`;
/* מיקום על המפה: במסך עומד, ואחר כך במסך שוכב */
const PINS = [[76, 14, 14, 25], [25, 17, 38, 28], [78, 39, 62, 24], [23, 45, 86, 30], [75, 64, 22, 76], [26, 71, 78, 78], [50, 91, 50, 74]];
const pin = i => `style="--x:${PINS[i][0]}%;--y:${PINS[i][1]}%;--lx:${PINS[i][2]}%;--ly:${PINS[i][3]}%"`;
function map() {
  scr = 'map';
  ui.innerHTML = `<div class="page" style="background:#0c6ea8">${hd('איפה נוחתים?')}<div class="isle"><svg viewBox="0 0 100 122" preserveAspectRatio="none" aria-hidden="true"><path fill="#ffe08a" d="M20 8Q45-3 70 6T97 40Q92 60 98 80T68 116Q44 124 24 112T4 78Q9 58 3 40T20 8z"/><path fill="#62c93a" d="M23 13Q46 3 68 11T91 41Q86 60 92 79T66 110Q45 118 28 107T10 77Q15 58 9 41T23 13z"/><path fill="#8fd95c" d="M30 20Q50 12 62 24T52 48 26 42 30 20zM60 70Q80 66 82 82T62 100 50 86 60 70z"/><path class="road" fill="none" stroke="#fff1bd" stroke-width="2.600" stroke-linecap="round" stroke-dasharray="4 4" d="M76 21Q50 30 25 24Q40 45 78 45Q50 52 22 52Q40 66 74 72Q50 78 27 78"/><path fill="#2b8fe8" d="M44 58q8-6 14 0t-2 9-14 0 2-9z"/></svg>
${TOPICS.map((t, i) => btn('loc', `<b>${t.place}</b>${t.name}<span class="stars">${[1, 2, 3].map(n => `<i class="${S.topics[i].lvl >= n ? 'y' : ''}"></i>`).join('')}</span>`, 'pin' + (S.loc === i ? ' on' : ''), `data-i="${i}" ${pin(i)}`)).join('')}
${btn('loc', '<b>כל האי</b>ערבוב מכל הנושאים', 'pin' + (S.loc === 6 ? ' on' : ''), 'data-i="6" ' + pin(6))}</div><p style="text-align:center">הפסים מראים את רמת הקושי. היא עולה לבד כשמצליחים.</p></div>`;
}
function shop() {
  scr = 'shop'; ui.innerHTML = `<div class="page" style="background:var(--navy)">${hd('הדמויות שלי')}<div class="grid">${W.SKINS.map((s, i) => { const own = S.skins.includes(s.id), on = S.skin === s.id; return btn('skin', `<img alt="" data-p="${s.id}"><div><b>${s.name}</b><span>${on ? 'בשימוש' : own ? 'בחירה' : ICON.coin + ' ' + s.price}</span></div>`, `skin ${i > 5 ? 'r2' : i > 2 ? 'r1' : ''} ${on ? 'on' : ''}`, `data-id="${s.id}"`); }).join('')}</div><p>מטבעות מרוויחים מתשובות נכונות, מניצחונות וממשימות.</p></div>`; requestAnimationFrame(pics);
}
/* מציירים תמונה אחת בכל פריים, כדי שהחנות תיפתח מיד */
function pics() { const e = ui.querySelector('img[data-p]'); if (!e) return; e.src = W.portrait(e.dataset.p); e.removeAttribute('data-p'); requestAnimationFrame(pics); }
/* נגיעה ראשונה בריקוד נעול מציגה אותו, נגיעה שנייה קונה */
let peek = '';
function dances(p = '') {
  peek = p; scr = 'dances'; W.crew(false); W.setMode('lobby'); W.dance(p || S.dance);
  ui.innerHTML = `<div class="top">${btn('home', ICON.back, 'ic', 'aria-label="חזרה"')}<div class="coin">${ICON.coin}${S.coins}</div></div><div class="dock"><p class="where"><span><b>הריקוד שלי</b>נגיעה אחת להצצה, עוד נגיעה לקנייה</span></p><div class="dn">${W.DANCES.map(d => { const own = S.dances.includes(d.id), on = S.dance === d.id; return btn('dance', `<b>${d.name}</b><span>${on ? 'בשימוש' : own ? 'בחירה' : (peek === d.id ? 'לקנות ב־' : ICON.coin + ' ') + d.price}</span>`, peek === d.id || (on && !peek) ? 'on' : '', `data-id="${d.id}"`); }).join('')}</div></div>`; layout();
}
function questsPage() {
  scr = 'quests'; ui.innerHTML = `<div class="page" style="background:var(--vio)">${hd('משימות היום')}<div class="fit">${quests().map((q, i) => `<div class="q"><span>${q.t}</span>${q.s.got ? '<small>נאסף</small>' : q.s.v >= q.n ? btn('claim', 'איסוף 150', 'go sm', `data-i="${i}" style="width:auto"`) : `<small>${q.s.v} מתוך ${q.n}</small>`}<div class="bar"><i style="width:${q.s.v / q.n * 100}%"></i></div></div>`).join('')}<p>מחר יחכו כאן משימות חדשות. אם מדלגים על יום לא מפסידים כלום.</p></div></div>`; layout();
}

/* ---- קרב ---- */
const GUNS = [{ name: 'בלסטר רגיל', dmg: 1, color: 0xff7a1a }, { name: 'בלסטר כחול', dmg: 2, color: 0x26a0ff }, { name: 'בלסטר סגול', dmg: 3, color: 0xa23bff }, { name: 'בלסטר זהב', dmg: 3, splash: true, color: 0xffd400 }];
const BOTS = 17, started = Date.now(); let rested = 0;
function start() {
  wake(); S.games++; save(); scr = 'battle';
  G = { loc: S.loc, hp: 100, sh: 50, left: BOTS + 1, queue: BOTS, boss: false, gun: 0, walls: 1, combo: 0, best: 0, ok: 0, n: 0, crit: 0, kills: 0, ammo: 0, xp: 0, coins: 0, phase: 'drop', jobs: [], sup: false, gold: 2 + Math.floor(Math.random() * 9), last: -1, right: 0 };
  W.reset(); W.theme(G.loc); W.skin(S.skin); W.setMode('drop'); hudDraw(); ui.innerHTML = `<div class="tip">${PLACE(G.loc).place}</div>`; layout(); tone(200, 1.6, 'triangle', .06, 700);
  if (!W.ok) W.on.landed();
}
function fill() { while (G.queue > 0 && W.enemies.length < 3) { const used = W.enemies.map(e => e.slot); const gold = G.queue === G.gold; W.spawn(6, false, [0, 1, 2].find(s => !used.includes(s)), gold); if (gold) say('רובוט זהב! הפילו אותו ותקבלו 40 מטבעות'); G.queue--; } if (!G.queue && !W.enemies.length && !G.boss && G.left > 0) { G.boss = true; W.spawn(36, true, 1); say('הרובוט הראשי הגיע!'); } }
W.on.landed = () => { if (!G) return; fill(); S.seen ? nextQ() : howto(); };
function howto() { G.phase = 'how'; openModal(`<h2>איך משחקים?</h2><p><b>פותרים</b> תרגיל ומקבלים תחמושת.</p><p><b>יורים</b> בנגיעה על הרובוטים. פגיעה בראש שווה כפול!</p><p><b>בונים</b> קיר שעוצר כדורי סליים, או יורים בהם באוויר.</p><p><b>שלוש תשובות ברצף</b> טוענות מכת־על שפוגעת בכל הרובוטים!</p><p>אין לחץ זמן בתרגילים. טעיתם? יש ניסיון נוסף.</p>${btn('seen', 'הבנתי, קדימה', 'go')}`); }
/* טיימרים של הקרב. נעצרים בזמן הפסקה */
const later = (t, f) => G.jobs.push({ t, f });
function hudDraw() { if (!G) return; hud.hidden = false; hud.setAttribute('role', 'region'); hud.setAttribute('aria-label', 'מצב הקרב'); hud.innerHTML = `<div class="hp"><div><i style="width:${G.sh}%;background:#1668d8"></i><span>מגן ${G.sh}</span></div><div><i style="width:${G.hp}%;background:#15803d"></i><span>חיים ${G.hp}</span></div></div><div class="left" aria-label="רובוטים שנשארו">${ICON.bot}${G.left}</div>${btn('pause', ICON.pause, 'ic', 'aria-label="הפסקה"')}`; }
function hurt(n, wait) { if (!G || G.phase === 'end') return; const a = Math.min(G.sh, n); G.sh -= a; G.hp = Math.max(0, G.hp - (n - a)); SFX.hurt(); buzz(120); W.hurt(); const d = document.createElement('div'); d.id = 'hurt'; fx.append(d); setTimeout(() => d.remove(), 500); hudDraw(); if (!G.hp && !wait) end(false); }
W.on.hurt = n => hurt(n); W.on.enemyShot = () => tone(420, .16, 'square', .06, 130); W.on.wall = () => SFX.build(); W.on.block = (x, y) => { pop('חסימה!', x, y); SFX.crit(); };

function chooseTopic() { if (G.loc < 6) return G.loc; const w = TOPICS.map((_, i) => i === G.last ? 0 : 1 + (S.topics[i].n ? (1 - S.topics[i].ok / S.topics[i].n) * 2 : 1)); let r = Math.random() * w.reduce((a, b) => a + b); for (let i = 0; i < 6; i++) if ((r -= w[i]) <= 0) return i; return 0; }
function nextQ() {
  if (!G || G.phase === 'end') return; W.clearBalls(); W.rise(); W.setMode('quiz'); fill(); document.body.className = 'quiz'; G.phase = 'quiz'; const t = chooseTopic(); G.last = t; G.q = make(t, S.topics[t].lvl); G.v = {}; G.act = G.q.fields[0].id; G.tries = 0; G.hint = false; G.nudge = ''; G.bad = []; panel(true);
}
const fields = h => h.replace(/\{\{(\w+)\}\}/g, (_, id) => `<span class="f" role="button" tabindex="0" data-a="f" data-id="${id}"></span>`);
function panel(first) {
  const q = G.q; ui.innerHTML = `<section class="panel ${first ? 'in' : ''}"><div class="fit"><div class="l"><div class="qt"><h2>${q.title}</h2>${G.combo > 1 ? `<span class="combo">רצף ${G.combo}</span>` : ''}${REP}</div>${q.note ? `<p class="note">${q.note}</p>` : ''}<div class="qb">${fields(q.body)}</div><div id="msg"></div></div>
<div class="r"><div class="pad">${['1', '2', '3', 'del', '4', '5', '6', '.', '7', '8', '9', '0'].map(k => btn('k', k === 'del' ? '⌫' : k, k === 'del' ? 'del' : '', `data-k="${k}" ${k === 'del' ? 'aria-label="מחיקה"' : ''}`)).join('')}</div><div class="act">${btn('check', 'בדיקה', 'go sm')}${q.fields.length > 1 ? btn('next', 'משבצת<br>הבאה', 'mini') : ''}${btn('hint', 'רמז<small>פחות יריה</small>', 'mini')}</div></div></div></section>`; paint(); layout();
}
const REP = btn('report', ICON.flag + 'דווח טעות', 'rep');
const label = id => { const t = G.q.t, k = id[0]; return t === 4 ? { a: 'מונה', b: 'מכנה', c: 'מחיר', v: 'הנחה בשקלים', e: 'מחיר מקורי', g: 'הנחה', h: 'מחיר חדש' }[k] : t === 5 ? 'תשובה' : k === 'p' && t === 3 ? 'אחוזים' : { w: 'שלמים', n: 'מונה', p: 'מונה', d: 'מכנה', q: 'מכנה', x: 'שבר עשרוני' }[k]; };
function paint() {
  ui.querySelectorAll('.f').forEach(e => { const id = e.dataset.id; e.textContent = G.v[id] || ''; e.className = 'f' + (id === G.act ? ' on' : '') + (G.bad.includes(id) ? ' bad' : ''); e.setAttribute('aria-label', `${label(id)}: ${G.v[id] || 'ריק'}${G.bad.includes(id) ? ', לתקן' : ''}`); });
  const nt = ui.querySelector('.note'); if (nt) nt.hidden = !!G.tries;
  const m = $('#msg'), tip = G.nudge || (G.hint ? G.q.hint : ''), h = (G.tries ? '<p class="again" role="alert"><b>לא נורא, יש עוד ניסיון!</b>בדקו את המשבצות האדומות ונסו שוב.</p>' : '') + (tip ? `<p class="hint">${tip}</p>` : ''); if (m && m.dataset.h !== h) { m.dataset.h = h; m.innerHTML = h; } layout();
}
function key(k) {
  if (!G || G.phase !== 'quiz' || !modal.hidden) return; const fd = G.q.fields.find(x => x.id === G.act); let v = G.v[G.act] || '';
  if (k === 'del') v = v.slice(0, -1); else { if (k === '.' && (!fd.dec || v.includes('.'))) { if (!fd.dec) say('כאן כותבים מספר שלם'); return; } if (v.length >= fd.max) return; if (k === '.' && !v) v = '0'; if (v === '0' && k !== '.') v = ''; v += k; }
  SFX.key(); G.v[G.act] = v; G.bad = G.bad.filter(x => x !== G.act); G.nudge = ''; paint();
}
function move(d) { const a = G.q.fields.map(x => x.id); G.act = a[(a.indexOf(G.act) + d + a.length) % a.length]; paint(); }
function check() {
  if (G.phase !== 'quiz') return; const q = G.q, miss = q.fields.find(x => !x.opt && !G.v[x.id]); if (miss || !Object.values(G.v).some(Boolean)) { G.act = (miss || q.fields[0]).id; paint(); say('חסרה תשובה במשבצת המסומנת'); return; }
  const r = q.check(G.v), bad = r.bad || [], T = S.topics[q.t];
  if (!bad.length && r.miss && r.miss.length) { G.act = r.miss[0]; G.nudge = r.nudge || ''; paint(); if (!r.nudge) say('השבר לא שלם: חסר מונה או מכנה'); return; }
  if (bad.length) {
    G.bad = bad; G.act = bad[0]; G.nudge = ''; G.tries++; SFX.bad(); buzz(60);
    if (G.tries === 1) { T.n++; T.up = 0; if (++T.down >= 3 && T.lvl > 1) { T.lvl--; T.down = 0; } G.n++; G.combo = 0; G.hint = true; save(); paint(); const p = $('.panel'); p.classList.remove('in', 'shake'); void p.offsetWidth; p.classList.add('shake'); } else solution();
    return;
  }
  if (r.nudge) { G.nudge = r.nudge; paint(); SFX.key(); return; }
  if (!G.tries) { T.n++; T.ok++; T.down = 0; G.n++; if (++T.up >= 4 && T.lvl < 3) { T.lvl++; T.up = 0; setTimeout(() => say(`עליתם לרמה ${T.lvl} ב${TOPICS[q.t].name}!`), 900); } }
  G.combo++; G.best = Math.max(G.best, G.combo); G.ok++; G.right++; S.big++; prog('ok'); prog('t' + q.t); prog('combo', G.combo);
  const first = !G.tries, ammo = (first ? q.pow - (G.hint ? 1 : 0) : Math.round(q.pow * .6)) + Math.min(3, G.combo - 1); G.xp += first ? 20 : 12; G.coins += first ? 12 : 7; if (G.ok % 2 === 0) G.walls = Math.min(3, G.walls + 1);
  /* כל שלוש תשובות ברצף טוענות מכת־על */
  const charged = !G.sup && G.combo % 3 === 0; if (charged) G.sup = true;
  save(); SFX.ok(); buzz(30); G.phase = 'yay'; if (charged) { say('רצף של ' + G.combo + '! מכת־על מוכנה'); buzz([40, 40, 120]); } ui.querySelectorAll('.f').forEach(e => { e.className = 'f good'; });
  const p = $('.panel'); p.querySelector('.act').innerHTML = `<span class="yay" style="grid-column:1/-1;text-align:center">${['בול!', 'מעולה!', 'אש!', 'אלופים!'][G.ok % 4]} עוד ${ammo} יריות</span>`; later(1, () => action(ammo));
}
/* טעות שנייה: מטח של הרובוטים, נפילה, ורק אז התשובה וההסבר */
function solution() {
  const g = G; G.phase = 'knock'; document.body.className = ''; ui.innerHTML = '<div class="tip">הרובוטים יורים חזרה!</div>'; layout(); fill(); W.storm(Math.min(1, (BOTS + 1 - G.left) / (BOTS + 1) + .2));
  W.knock(last => { if (G !== g) return; if (last) { hurt(20, true); SFX.bad(); } else { SFX.hurt(); buzz(50); } }, () => { if (G === g) explain(); });
}
function explain() {
  const q = G.q; G.phase = 'sol'; document.body.className = 'quiz';
  ui.innerHTML = `<section class="panel in sol"><div class="fit"><div class="l"><div class="qt"><h2>${q.rows ? 'התשובות הנכונות' : 'התשובה הנכונה'}</h2>${REP}</div>${q.rows ? '' : `<div class="ans">${q.body.replace(/\{\{(\w+)\}\}/g, (_, id) => q.ans[id] === '' ? '' : `<span class="f good">${q.ans[id]}</span>`).replace('<span class="fr"></span>', '')}</div>`}<p class="hint">${q.idea || q.hint}</p></div><div class="r">${q.rows ? '' : '<h2>איך פותרים?</h2>'}<ol>${q.steps.map(x => `<li>${x}</li>`).join('')}</ol></div></div>${btn('after', G.hp ? 'הבנתי, קמים וממשיכים' : 'הבנתי, לסיום הקרב', 'go sm')}</section>`; layout();
}
function action(ammo) {
  G.phase = 'action'; G.ammo = ammo; G.time = G.max = 9 + ammo * .8; document.body.className = ''; W.setMode('action'); fill();
  ui.innerHTML = `<div class="tip" id="tip">געו ברובוטים!</div><div class="fire"><div class="ammo"><b id="am">${ammo}</b> יריות<div class="bar"><i id="tm" style="width:100%"></i></div></div>${G.sup ? '<button class="sup" data-a="sup"><b>מכת־על</b><span>על כולם!</span></button>' : ''}<button class="wl" data-a="wall" ${G.walls && !W.wallHp ? '' : 'disabled'}><b>קיר</b><span>נשארו ${G.walls}</span></button></div>`; layout(); const g = G; setTimeout(() => { const t = $('#tip'); if (t && G === g) t.remove(); }, 1500);
}
function wallBtn() { const b = ui.querySelector('.wl'); if (b) { b.disabled = !G.walls || !!W.wallHp; b.querySelector('span').textContent = 'נשארו ' + G.walls; } }
$('#tap').addEventListener('pointerdown', e => {
  wake(); if (scr === 'home' || scr === 'dances') { dragX = e.clientX; return; }
  if (!G || G.phase !== 'action' || G.ammo < 1 || G.paused) return; G.ammo--; $('#am').textContent = G.ammo; SFX.shot(); if (!W.shoot(e.clientX, e.clientY, GUNS[G.gun])) pop('פספוס', e.clientX, e.clientY);
  if (!G.ammo && G.phase === 'action') G.time = Math.min(G.time, .7);
});
let dragX = null; addEventListener('pointermove', e => { if (dragX !== null) { W.spinBy((e.clientX - dragX) * .012); dragX = e.clientX; } }); addEventListener('pointerup', () => dragX = null); addEventListener('pointercancel', () => dragX = null);
W.on.hit = (n, head, p) => { pop(head ? 'בול! ' + n : n, p.x, p.y, head ? 'crit' : ''); if (head) { SFX.crit(); G.crit++; prog('crit'); } else SFX.hit(); };
W.on.kill = (e, p) => { G.left--; G.kills++; G.coins += e.boss || e.gold ? 40 : 4; G.xp += e.boss ? 40 : 4; prog('kill'); SFX.kill(); buzz(40); pop(e.gold ? '40 מטבעות!' : 'הופל!', p.x, p.y - 34, 'elim'); W.storm((BOTS + 1 - G.left) / (BOTS + 1)); hudDraw(); if (!G.left) { const g = G; g.phase = 'won'; W.clearBalls(); later(.9, () => end(true)); } else later(.35, () => G.phase === 'action' && fill()); };
function afterAction() { G.phase = 'mid'; W.clearBalls(); save(); if (S.big >= BIG || (G.right >= 3 && G.left > 1)) { G.right = 0; chest(); } else nextQ(); }
/* תיבה רגילה: כל 3 תשובות נכונות, בוחרים בונוס קטן. תיבת זהב: כל 10 תשובות נכונות, גם בין קרבות, ומקבלים הכול */
const BIG = 10, PIC = { shield: I('M12 2l8 3v6c0 5-3.500 9-8 11-4.500-2-8-6-8-11V5z'), wall: I('M2 4h9v4H2zm11 0h9v4h-9zM2 10h5v4H2zm7 0h13v4H9zM2 16h9v4H2zm11 0h9v4h-9z'), gun: I('M2 8h17V6h3v7h-9l-2 3H8l-2 5H2l2-8H2z'), bolt: I('M13 2L4 14h6l-1 8 10-13h-7z') };
function chest() {
  G.phase = 'chest'; G.lootAt = Infinity; document.body.className = ''; ui.innerHTML = ''; layout(); const g = GUNS[G.gun + 1], gold = S.big >= BIG, left = BIG - S.big;
  const it = (pic, name, txt) => `<div class="it">${pic}<b>${name}</b>${txt}</div>`;
  openModal(gold
    ? `<h2>תיבת הזהב!</h2><p>${BIG} תשובות נכונות! הכול שלכם:</p><div class="loot all">${it(ICON.coin, 'מטבעות', g ? '100' : '160')}${it(PIC.shield, 'מגן', 'מלא: 100')}${it(PIC.wall, 'קירות', 'מחסן מלא: 3')}${it(PIC.bolt, 'מכת־על', 'מוכנה לקרב')}${g ? it(PIC.gun, 'שדרוג', g.name) : ''}</div>${btn('takeAll', 'לוקחים הכול!', 'go')}`
    : `<h2>תיבת אוצר!</h2><p>קיבלתם 10 מטבעות. בחרו עוד בונוס אחד:</p><div class="loot">${btn('loot', PIC.shield + '<b>מגן</b>עוד 50 מגן', '', 'data-i="0"')}${btn('loot', PIC.wall + '<b>קירות</b>מחסן מלא: 3', '', 'data-i="1"')}${g ? btn('loot', PIC.gun + `<b>שדרוג</b>${g.name}${g.splash ? ', פוגע בכולם' : ', נזק ' + g.dmg}`, '', 'data-i="2"') : btn('loot', ICON.coin + '<b>מטבעות</b>עוד 60', '', 'data-i="3"')}</div><div class="next"><span>${left === 1 ? 'עוד תשובה נכונה אחת' : `עוד ${left} תשובות נכונות`} לתיבת הזהב</span><div class="bar"><i style="width:${S.big / BIG * 100}%"></i></div></div>`);
  modal.className = 'prize' + (gold ? ' gold' : ''); fit(); if (!gold) G.coins += 10;
  W.chest(gold, () => {
    const c = W.chestPos(); modal.querySelectorAll('.loot>*').forEach((e, i) => { const r = e.getBoundingClientRect(); e.style.setProperty('--dx', c.x - r.left - r.width / 2 + 'px'); e.style.setProperty('--dy', c.y - r.top - r.height / 2 + 'px'); e.style.animationDelay = i * .14 + 's'; });
    modal.classList.add('out'); G.lootAt = performance.now() + 700; SFX.win(); buzz(gold ? [60, 40, 60, 40, 220] : [40, 40, 100]); const f = document.createElement('div'); f.id = 'flash'; fx.append(f); setTimeout(() => f.remove(), 450); const b = modal.querySelector('button'); b && b.focus({ preventScroll: true });
  });
}
W.on.chest = e => { if (e === 'land') { SFX.build(); buzz(60); } };
/* מתעלמים מנגיעות של הירי שנמשכות בזמן שהתיבה נפתחת */
const lootReady = () => G && G.phase === 'chest' && performance.now() >= G.lootAt;
const arm = () => { G.gun++; W.weaponColor && W.weaponColor(GUNS[G.gun].color); };
function chestDone() { W.chestEnd(); hudDraw(); closeModal(); nextQ(); }
function end(win) {
  if (G.phase === 'end') return; G.phase = 'end'; document.body.className = 'over'; closeModal(); hud.hidden = true; const place = win ? 1 : G.left + 1; if (win) { G.xp += 100; G.coins += 80; S.wins++; prog('win'); SFX.win(); buzz([60, 40, 60, 40, 200]); } else SFX.bad();
  const l0 = level().l; S.xp += G.xp; S.coins += G.coins; const l1 = level().l; if (l1 > l0) { S.coins += 100; } save(); W.reset(); W.storm(0); W.setMode('win'); W.dance(win ? S.dance : 0);
  const tired = Date.now() - started - rested > 30 * 60e3; if (tired) rested = Date.now() - started;
  ui.innerHTML = `<div class="end ${win ? 'win' : ''}"><h1>${win ? 'אלופי<br>האי!' : 'מקום ' + place}</h1><p>${l1 > l0 ? `עליתם לרמה ${l1}! עוד 100 מטבעות` : win ? 'כל הרובוטים הופלו' : G.left === 1 ? 'נשאר רק הרובוט הראשי!' : G.left < 9 ? `נשארו רק ${G.left} רובוטים!` : 'עכשיו כבר מכירים את הדרך. עוד ניסיון?'}</p></div><div class="dock"><div class="sum"><span><b>${G.ok}</b>תשובות נכונות</span><span><b>${G.best}</b>הרצף הכי ארוך</span><span><b>${G.crit}</b>פגיעות בול</span><span><b>+${G.coins}</b>מטבעות</span></div>${tired ? '<p class="where"><span><b>שיחקתם חצי שעה</b>זה זמן טוב לשתות מים ולנוח קצת.</span></p>' : ''}<div class="two">${btn('play', 'עוד קרב!', 'go')}${btn('home', 'ללובי', 'go blue')}</div></div>`; layout();
}
function pause() { if (!G || G.phase === 'end' || !modal.hidden) return; G.paused = true; openModal(`<h2>הפסקה</h2>${btn('resume', 'ממשיכים', 'go')}${btn('sound2', S.sound ? 'כיבוי צלילים' : 'הפעלת צלילים', 'go sm blue')}${btn('quit', 'יציאה מהקרב', 'go sm blue')}`); }
/* ---- דיווח על טעות: המשחק מחשב את התרגיל מחדש ושומר את הדיווח במכשיר בלבד ---- */
const RKEY = 'mathhero-reports', WHY = { mine: 'התשובה שלי נכונה', game: 'התשובה במשחק לא נכונה', text: 'התרגיל לא ברור' };
function reports() { try { const a = JSON.parse(localStorage.getItem(RKEY) || '[]'); return Array.isArray(a) ? a.filter(r => r && typeof r.q === 'string' && typeof r.a === 'string').slice(0, 30) : []; } catch (e) { return []; } }
const keep = a => { try { localStorage.setItem(RKEY, JSON.stringify(a.slice(0, 30))); return true; } catch (e) { return false; } };
/* תרגיל כטקסט רגיל: 2 3/4, ושורה לכל שורת טבלה */
function asText(h) {
  const d = document.createElement('div'); d.innerHTML = h;
  d.querySelectorAll('.fr').forEach(e => { const c = [...e.children].map(x => x.textContent || '?'); e.textContent = ' ' + c.map(x => /^[\d.?]+$/.test(x) ? x : `(${x})`).join('/') + ' '; });
  d.querySelectorAll('.eq i').forEach(e => { e.textContent = ` ${e.textContent} `; }); d.querySelectorAll('td,th').forEach(e => { if (e.nextElementSibling) e.append(' | '); }); d.querySelectorAll('tr,p,.ln').forEach(e => e.append('\n')); d.querySelectorAll('.ln>span').forEach(e => e.append(' '));
  d.querySelectorAll('.eq').forEach(e => { e.prepend('\u2066'); e.append('\u2069'); });
  return d.textContent.replace(/[ \u00a0]+/g, ' ').replace(/\u2066 /g, '\u2066').replace(/ \u2069/g, '\u2069').replace(/ ?\n ?/g, '\n').trim();
}
const put = (q, v) => q.body.replace(/\{\{(\w+)\}\}/g, (_, id) => `<span>${v[id] || '?'}</span>`);
function report() {
  if (!G || !['quiz', 'sol'].includes(G.phase) || !modal.hidden) return; const sol = G.phase === 'sol';
  openModal(`<h2>מצאתם טעות?</h2><p>הקרב קפוא בינתיים. מה לא בסדר בתרגיל?</p>${Object.keys(WHY).filter(k => sol || k !== 'mine' || G.tries).map(k => btn('why', WHY[k], 'go sm blue', `data-k="${k}"`)).join('')}${btn('close', 'ביטול', 'go sm')}`);
}
function sendReport(k) {
  if (!G || !['quiz', 'sol'].includes(G.phase) || !WHY[k]) return; const q = G.q, c = MathGen.verify(q), good = c.ok && c.n > 0;
  const r = { t: q.t, d: today(), k, title: q.title, q: asText(put(q, {})), v: Object.values(G.v).some(Boolean) ? asText(put(q, G.v)) : '', a: asText(MathGen.filled(q)), s: q.steps.map(asText), ok: c.n ? c.ok : null };
  keep([r, ...reports().filter(x => x.q !== r.q)]); const sol = G.phase === 'sol', list = a => `<ol>${a.map(x => `<li>${x}</li>`).join('')}</ol>`;
  if (!good) openModal(`<h2>תודה על הדיווח!</h2><p>אתקן את זה מיד. אפשר להמשיך. בהצלחה!</p>${btn('skipQ', 'ממשיכים', 'go')}`);
  else {
    const e = MathGen.lesson(q);
    /* הסבר פשוט: תרגיל דומה עם מספרים אחרים, וחוזרים לנסות. הסבר מלא חושף את התשובה, ולכן ממשיכים ממנו לתרגיל חדש */
    if (k === 'text') openModal(`<h2>בואו נפשט את זה</h2><div class="two2"><p>${e.easy}</p><div class="exm"><b>לדוגמה</b><p>${e.ex}</p>${list(e.s)}</div></div>${btn('close', sol ? 'חזרה להסבר' : 'הבנתי, חוזרים לתרגיל', 'go sm')}`);
    else openModal(`<h2>בדקנו, והתרגיל נכון</h2><div class="two2"><div><p>${e.why}</p>${q.rows || q.t === 5 ? '' : `<div class="ans">${MathGen.filled(q)}</div>`}</div><div class="exm"><b>כך פותרים</b>${list(q.steps)}</div></div>${btn('onward', sol ? (G.hp ? 'קמים וממשיכים' : 'לסיום הקרב') : 'הבנתי, לתרגיל חדש', 'go sm')}`);
    modal.className = 'lesson'; fit();
  }
}
let at = 0;
const prompt = r => `בדוק תרגיל במתמטיקה לכיתה ו׳. פתור אותו בעצמך לפני שאתה מסתכל על תשובת המשחק, ואז השווה.\n\nנושא: ${TOPICS[r.t] ? TOPICS[r.t].name : ''}\nהוראה: ${r.title}\nהתרגיל (? = משבצת להשלמה):\n${r.q}\n\nתשובת המשחק:\n${r.a}\n\nההסבר במשחק:\n${(r.s || []).join('\n')}\n${r.v ? `\nמה שהילד כתב:\n${r.v}\n` : ''}\nסיבת הדיווח: ${WHY[r.k] || ''}\n\nענה בקצרה בעברית:\n1. האם תשובת המשחק נכונה?\n2. האם הניסוח ברור לילד בכיתה ו׳?\n3. אם יש טעות, מה התיקון?${r.v ? '\n4. האם מה שהילד כתב נכון?' : ''}`.replace(/[\u2066\u2069]/g, '');
const esc = s => String(s).replace(/[&<>"]/g, c => `&#${c.charCodeAt(0)};`);
function reportsPage() {
  const all = reports(); if (!all.length) return home(); at = Math.max(0, Math.min(at, all.length - 1)); const r = all[at]; scr = 'reports';
  const row = (n, x) => x ? `<p><b>${n}</b><span class="tx">${esc(x)}</span></p>` : '';
  ui.innerHTML = `<div class="page rp" style="background:var(--navy)">${hd('דיווחי טעויות')}<div class="fit"><div class="q one"><p class="cnt">דיווח ${at + 1} מתוך ${all.length}</p>${row('הסיבה', WHY[r.k])}${row(r.title, r.q)}${row('מה נכתב', r.v)}${row('תשובת המשחק', r.a)}${row('בדיקת המשחק', r.ok === false ? 'נמצאה טעות' : r.ok ? 'החישוב נכון' : 'לא נבדק')}</div><div class="do">${all.length > 1 ? `<div class="three two">${btn('rep1', 'הקודם', '', at ? '' : 'disabled')}${btn('rep2', 'הבא', '', at < all.length - 1 ? '' : 'disabled')}</div>` : ''}<p>למבוגרים: הכפתור מעתיק את התרגיל ופותח את Gemini. שם מדביקים ושולחים.</p>${btn('gem', 'העתקה ופתיחת Gemini', 'go sm')}${btn('repDel', 'טופל, אפשר למחוק', 'go sm blue')}</div></div></div>`; layout();
}
function copy(t) { const e = document.createElement('textarea'); e.value = t; e.style.cssText = 'position:fixed;opacity:0'; document.body.append(e); e.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (x) {} e.remove(); if (!ok && navigator.clipboard) { navigator.clipboard.writeText(t).catch(() => say('ההעתקה לא הצליחה במכשיר הזה')); ok = true; } return ok; }
const resume = () => { G.paused = false; closeModal(); };

/* ---- פעולות ---- */
const A = {
  home, map, shop, dances: () => dances(), quests: questsPage, play: start, pause, resume, check, next: () => move(1), after: () => { if (G.phase === 'sol') G.hp ? nextQ() : end(false); },
  sound: () => { S.sound = !S.sound; save(); const b = ui.querySelector('[data-a=sound]'); b.innerHTML = S.sound ? ICON.on : ICON.off; b.setAttribute('aria-pressed', S.sound); }, sound2: () => { S.sound = !S.sound; save(); closeModal(); pause(); }, quit: () => { const c = G.coins; S.coins += c; S.xp += G.xp; save(); home(); if (c) say(`נשמרו ${c} מטבעות מהקרב`); },
  loc: d => { S.loc = +d.i; save(); home(); }, seen: () => { S.seen = true; save(); closeModal(); nextQ(); },
  skin: d => { const x = W.SKINS.find(q => q.id === d.id); if (S.skins.includes(x.id)) { S.skin = x.id; save(); W.skin(x.id); shop(); return; } if (S.coins < x.price) return say(`חסרים עוד ${x.price - S.coins} מטבעות`); openModal(`<h2>לקנות את ${x.name}?</h2><img class="big" alt="" src="${W.portrait(x.id)}"><p>המחיר ${x.price} מטבעות. יישארו ${S.coins - x.price}.</p>${btn('buy', 'כן, לקנות', 'go', `data-id="${x.id}"`)}${btn('close', 'לא עכשיו', 'go sm blue')}`); },
  buy: d => { const x = W.SKINS.find(q => q.id === d.id); closeModal(); if (S.skins.includes(x.id) || S.coins < x.price) return; S.coins -= x.price; S.skins.push(x.id); S.skin = x.id; save(); W.skin(x.id); SFX.win(); say(`דמות חדשה: ${x.name}!`); shop(); },
  claim: d => { const q = S.quests[+d.i]; if (q && !q.got) { q.got = true; S.coins += 150; save(); SFX.win(); questsPage(); } },
  f: d => { if (G.phase === 'quiz') { G.act = d.id; paint(); } }, k: d => key(d.k), hint: () => { G.hint = true; paint(); },
  sup: () => { if (!G.sup || G.phase !== 'action' || !W.enemies.length) return; G.sup = false; ui.querySelector('.sup').remove(); SFX.win(); buzz([80, 40, 200]); pop('מכת־על!', innerWidth / 2, innerHeight * .32, 'crit'); const f = document.createElement('div'); f.id = 'flash'; fx.append(f); setTimeout(() => f.remove(), 450); W.superHit(6); if (G.phase === 'action') G.time = Math.max(G.time, 2); },
  wall: () => { if (G.walls && !W.wallHp) { G.walls--; W.buildWall(); SFX.build(); wallBtn(); } },
  loot: d => { if (!lootReady()) return; const i = +d.i; if (i === 0) G.sh = Math.min(100, G.sh + 50); if (i === 1) G.walls = 3; if (i === 2) arm(); if (i === 3) G.coins += 60; chestDone(); },
  takeAll: () => { if (!lootReady()) return; S.big -= BIG; G.sh = 100; G.walls = 3; G.sup = true; G.coins += 100; if (GUNS[G.gun + 1]) arm(); else G.coins += 60; save(); chestDone(); },
  dance: d => { const x = W.DANCES.find(q => q.id === d.id); if (S.dances.includes(x.id)) { S.dance = x.id; save(); return dances(); } if (peek !== x.id) return dances(x.id); if (S.coins < x.price) return say(`חסרים עוד ${x.price - S.coins} מטבעות`); S.coins -= x.price; S.dances.push(x.id); S.dance = x.id; save(); SFX.win(); say(`ריקוד חדש: ${x.name}!`); dances(); },
  report, onward: () => { const sol = G.phase === 'sol'; closeModal(); sol && !G.hp ? end(false) : nextQ(); }, why: d => sendReport(d.k), skipQ: () => { const back = G.phase === 'sol'; closeModal(); if (back) { G.hp = Math.min(100, G.hp + 20); hudDraw(); } nextQ(); },
  reports: () => { at = 0; reportsPage(); }, rep1: () => { at--; reportsPage(); }, rep2: () => { at++; reportsPage(); }, repDel: () => { const a = reports(); a.splice(at, 1); keep(a); reportsPage(); },
  gem: () => { const r = reports()[at]; if (!r) return; say(copy(prompt(r)) ? 'התרגיל הועתק. הדביקו אותו ב־Gemini' : 'ההעתקה לא הצליחה במכשיר הזה'); window.open('https://gemini.google.com/app', '_blank', 'noopener'); },
  close: closeModal, install: () => { if (ask) { ask.prompt(); ask = null; ui.querySelector('.ins').hidden = true; } }
};
document.addEventListener('click', e => { const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; wake(); if (b.dataset.a !== 'k') SFX.key(); A[b.dataset.a](b.dataset); });
/* המקלדת שעל המסך לא תופסת פוקוס, כדי ש־Enter תמיד יבדוק את התשובה */
document.addEventListener('mousedown', e => { if (e.target.closest('.pad,.f')) e.preventDefault(); });
document.addEventListener('focusin', e => { const f = e.target.closest('.f'); if (f && G && G.phase === 'quiz' && G.act !== f.dataset.id) { G.act = f.dataset.id; paint(); } });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { if (goBack()) e.preventDefault(); return; }
  if (!G || !modal.hidden || e.ctrlKey || e.metaKey || e.altKey) return; const b = e.target.closest('button');
  if (G.phase === 'sol' && e.key === 'Enter' && !b) return A.after(); if (G.phase !== 'quiz') return;
  if (/^[0-9.]$/.test(e.key)) key(e.key); else if (e.key === ',') key('.'); else if (e.key === 'Backspace') { e.preventDefault(); key('del'); } else if (e.key === 'Enter' && !e.repeat && (!b || b.closest('.pad'))) { e.preventDefault(); check(); }
});
/* חזרה למסך הקודם. מחזיר false כשכבר נמצאים בלובי ואפשר לצאת */
const goBack = window.goBack = () => { if (!modal.hidden) { if (G && G.paused) resume(); else if (!G || ['quiz', 'sol'].includes(G.phase)) { const b = modal.querySelector('[data-a=onward],[data-a=skipQ]'); b ? b.click() : closeModal(); } return true; } if (scr === 'battle') { G.phase === 'end' ? home() : pause(); return true; } if (scr !== 'home') { home(); return true; } return false; };
document.addEventListener('visibilitychange', () => { if (document.hidden) { if (AC) AC.suspend(); if (G && !['sol', 'end', 'chest', 'how'].includes(G.phase)) pause(); } else if (AC) AC.resume(); });

let last = performance.now();
function tick(now) {
  requestAnimationFrame(tick); const dt = Math.min(.05, (now - last) / 1000); if (now - last < 400 && !document.hidden) W.pace((now - last) / 1000); last = now; /* כל חלון פתוח (תיבה, הפסקה, הסבר) מקפיא את הקרב */ if (G && G.phase === 'chest') W.chestStep(dt); if (G && (G.paused || !modal.hidden)) return; music(dt);
  if (scr === 'home' || scr === 'dances' || scr === 'battle') W.update(dt);
  if (G) G.jobs.slice().forEach(j => { if ((j.t -= dt) <= 0) { G && G.jobs.splice(G.jobs.indexOf(j), 1); j.f(); } });
  if (G && G.phase === 'action') { if (W.enemies.length || !G.ammo) G.time -= dt; const t = $('#tm'); if (t) t.style.width = Math.max(0, G.time / G.max * 100) + '%'; wallBtn(); if (G.time <= 0) afterAction(); }
}
if (new URLSearchParams(location.search).has('test')) window.__t = { get G() { return G; }, get S() { return S; }, W, start, nextQ, action, chest, end, home, solution, explain, panel, make, prompt, reports, setQ(t, L) { nextQ(); G.q = make(t, L); G.act = G.q.fields[0].id; panel(true); } };
W.init($('#cv')); home(); requestAnimationFrame(tick);
/* בונים את מאגר השאלות ברקע, נושא אחד בכל פעם */
(function prep(i) { if (i < 6) setTimeout(() => { MathGen.bank(i); prep(i + 1); }, 400); })(0);

/* ---- התקנה, עבודה בלי רשת וכפתור החזרה של הטלפון ---- */
addEventListener('beforeinstallprompt', e => { e.preventDefault(); ask = e; const b = ui.querySelector('.ins'); if (b) b.hidden = false; });
addEventListener('appinstalled', () => { ask = null; const b = ui.querySelector('.ins'); if (b) b.hidden = true; });
if (window.top === window && /^http/.test(location.protocol)) {
  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
  /* רשומה אחת בהיסטוריה, כדי שכפתור החזרה יעבור מסך ולא יסגור את המשחק באמצע קרב */
  let guard = false; const hold = () => { if (!guard && (scr !== 'home' || !modal.hidden)) { guard = true; history.pushState(1, ''); } };
  document.addEventListener('click', () => setTimeout(hold)); addEventListener('popstate', () => { guard = false; if (goBack()) hold(); });
  if (matchMedia('(display-mode:fullscreen),(display-mode:standalone)').matches) {
    try { if (Math.min(screen.width, screen.height) < 600) screen.orientation.lock('portrait').catch(() => {}); } catch (e) {}
    try { navigator.storage.persist(); } catch (e) {}
  }
}
})();
