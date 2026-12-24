'use strict';
/* =========================================================
   Lama Planner — planner de blocus avec un lama à faire vivre
   Tout est stocké en local (localStorage), aucune donnée envoyée.
   ========================================================= */

const STORE = 'lamaplanner:v1';

/* ---------- Constantes ---------- */
const DAYS_SHORT = ['Dim', 'Lun', 'Mar', 'Mer', 'Jeu', 'Ven', 'Sam'];
const DAYS_LONG = ['dimanche', 'lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi'];
const MONTHS = ['janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre', 'décembre'];
const MONTHS_SHORT = ['janv.', 'févr.', 'mars', 'avr.', 'mai', 'juin', 'juil.', 'août', 'sept.', 'oct.', 'nov.', 'déc.'];
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

const COLORS = ['#ff6fae', '#5b8cff', '#b07cff', '#2ec4d6', '#ff8f70', '#7aa2ff', '#f06bd0', '#3fcf9f'];
const DIFF = [null,
  { l: 'Facile', e: '🌱' },
  { l: 'Abordable', e: '🌿' },
  { l: 'Moyen', e: '🌼' },
  { l: 'Difficile', e: '🔥' },
  { l: 'Très difficile', e: '🌋' },
];
const HOBBY_EMOJIS = ['🐴', '🏸', '🎾', '🏊‍♀️', '🧘‍♀️', '🏃‍♀️', '🚴‍♀️', '💃', '🎨', '🎹', '🎤', '📖', '🎬', '🍰', '☕', '👯‍♀️', '🛍️', '🌳', '🎮', '⚽', '🎂', '🍽️', '🎁', '🩺', '🚆', '✨'];

const TYPE_COLOR = {
  routine: '#ffb86b', meal: '#3fcf9f', break: '#8fb2ff', hobby: '#ff6fae', free: '#c4b5fd',
  rest: '#f78fd2', exam: '#ff3d8e', calm: '#7aa2ff', detente: '#ffc94d', sleep: '#6c63c7', study: '#5b8cff',
};
const CHECKABLE = new Set(['study', 'hobby', 'break', 'meal', 'exam', 'calm', 'detente', 'rest', 'routine', 'sleep']);

const ACCESSORIES = [
  { id: 'glasses', lvl: 2, name: 'Lunettes d\'étude', emoji: '👓', slot: 'eyes' },
  { id: 'scarf', lvl: 3, name: 'Écharpe douce', emoji: '🧣', slot: 'neck' },
  { id: 'bow', lvl: 4, name: 'Nœud rose', emoji: '🎀', slot: 'head' },
  { id: 'flowers', lvl: 5, name: 'Couronne de fleurs', emoji: '🌸', slot: 'head' },
  { id: 'headphones', lvl: 6, name: 'Casque focus', emoji: '🎧', slot: 'head' },
  { id: 'crown', lvl: 8, name: 'Couronne royale', emoji: '👑', slot: 'head' },
  { id: 'cap', lvl: 10, name: 'Toque de diplômée', emoji: '🎓', slot: 'head' },
];

const TIPS = [
  { e: '🍅', t: 'Méthode Pomodoro', d: 'Une session = un seul objectif. Téléphone dans une autre pièce, notifications coupées.' },
  { e: '🧠', t: 'Rappel actif', d: 'Ferme ton cours et écris tout ce dont tu te souviens. C\'est 2× plus efficace que relire.' },
  { e: '🦙', t: 'Explique au lama', d: 'Explique la matière à voix haute comme si ton lama ne connaissait rien. Là où tu bloques = ce qu\'il faut revoir.' },
  { e: '😴', t: 'Le sommeil, c\'est de l\'étude', d: 'Ta mémoire se consolide la nuit. 7 à 9h de sommeil valent plus qu\'une nuit blanche.' },
  { e: '💧', t: 'Hydrate-toi', d: 'Une bouteille d\'eau sur le bureau. Même une légère déshydratation fait baisser la concentration.' },
  { e: '🔁', t: 'Révisions espacées', d: 'Revois une matière à J+1, J+3, J+7. Ton planning mélange les cours exprès pour ça.' },
  { e: '📝', t: 'Examens blancs', d: 'Les derniers jours avant un examen : refais d\'anciens examens en conditions réelles.' },
  { e: '🌳', t: 'Bouge pendant les pauses', d: 'Marcher 10 minutes relance l\'attention bien mieux que scroller sur ton téléphone.' },
  { e: '🎯', t: 'Commence par le plus dur', d: 'Le matin, ton cerveau est frais : attaque la partie la plus difficile en premier.' },
  { e: '💖', t: 'Les loisirs comptent', d: 'Tes loisirs ne sont pas du temps perdu : ils évitent le burn-out et rechargent ta motivation.' },
];

const QUOTES = [
  'Une session à la fois, tu gères 💪',
  'Je suis fier de toi, continue !',
  'Chaque minute compte, et tu les fais compter ✨',
  'Concentration mode lama activé 🦙',
  'Tu es plus forte que ce cours 🔥',
  'Petit à petit, le lama fait son nid… euh, sa révision 📚',
  'Respire. Tu as un plan. Suis-le 🌸',
];

/* ---------- Utilitaires ---------- */
const $ = (s, r = document) => r.querySelector(s);
const pad = n => String(n).padStart(2, '0');
const toMin = t => { const [h, m] = String(t || '00:00').split(':').map(Number); return (h || 0) * 60 + (m || 0); };
const fmt = m => { m = ((m % 1440) + 1440) % 1440; return `${pad(Math.floor(m / 60))}:${pad(m % 60)}`; };
const keyOf = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const parseKey = k => { const [y, m, d] = k.split('-').map(Number); return new Date(y, m - 1, d); };
const addDays = (k, n) => { const d = parseKey(k); d.setDate(d.getDate() + n); return keyOf(d); };
const diffDays = (a, b) => Math.round((parseKey(b) - parseKey(a)) / 864e5);
const todayKey = () => keyOf(new Date());
const nowMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
const uid = () => Math.random().toString(36).slice(2, 10);
const clamp = (v, a = 0, b = 100) => Math.max(a, Math.min(b, v));
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const sum = (arr, f) => arr.reduce((s, x) => s + f(x), 0);
const dur = m => { const h = Math.floor(m / 60), r = Math.round(m % 60); return h ? (r ? `${h}h${pad(r)}` : `${h}h`) : `${r} min`; };
const hours = h => { const r = Math.round(h * 2) / 2; return `${String(r).replace('.', ',')}h`; };
const longDate = k => { const d = parseKey(k); return `${DAYS_LONG[d.getDay()]} ${d.getDate()} ${MONTHS[d.getMonth()]}`; };
const shortDate = k => { const d = parseKey(k); return `${d.getDate()} ${MONTHS_SHORT[d.getMonth()]}`; };
const jx = k => { const n = diffDays(todayKey(), k); return n === 0 ? 'Aujourd\'hui' : n === 1 ? 'Demain' : n < 0 ? 'Passé' : `J-${n}`; };

/* ---------- État ---------- */
function defaults() {
  return {
    profile: {
      name: '', llamaName: 'Lulu', onboarded: false,
      wake: '07:30', studyStart: '09:00', studyEnd: '18:30',
      lunch: '12:30', lunchDur: 60, dinner: '19:30', sleep: '23:00',
      sessionMin: 50, breakMin: 10, longBreakMin: 25,
      maxStudyHours: 7, restDay: 0, restFrom: '14:00', daysOff: [], notifs: true,
    },
    courses: [],
    hobbies: [],
    log: {},
    pick: {},
    dayStart: {}, // heure de début changée pour un jour : { 'AAAA-MM-JJ': 'HH:MM' }
    extra: {}, // prolongations : { 'AAAA-MM-JJ': { numéro de la session: minutes } }
    llama: { knowledge: 60, joy: 75, energy: 75, last: Date.now(), equipped: [], pets: 0 },
    timer: null,
    ui: { view: 'today', day: null, week: 0 },
  };
}
function load() {
  try {
    const raw = localStorage.getItem(STORE);
    if (raw) {
      const d = JSON.parse(raw), def = defaults();
      return {
        ...def, ...d,
        profile: { ...def.profile, ...(d.profile || {}) },
        llama: { ...def.llama, ...(d.llama || {}) },
        ui: { ...def.ui, ...(d.ui || {}) },
      };
    }
  } catch (e) { console.warn(e); }
  return defaults();
}
let S = load();
let PLAN = null;
const save = () => localStorage.setItem(STORE, JSON.stringify(S));
const invalidate = () => { PLAN = null; };
function commit() { save(); invalidate(); render(); }

const course = id => S.courses.find(c => c.id === id);
const doneHours = (cid, beforeKey) =>
  sum(Object.values(S.log).filter(e => e.type === 'study' && e.courseId === cid && (!beforeKey || e.date < beforeKey)), e => e.min) / 60;

/* =========================================================
   Moteur de planning
   ========================================================= */
function gaps(from, to, fixed) {
  const res = []; let t = from;
  for (const f of [...fixed].sort((a, b) => a.start - b.start)) {
    if (f.end <= t) continue;
    if (f.start >= to) break;
    if (f.start > t) res.push([t, Math.min(f.start, to)]);
    t = Math.max(t, f.end);
    if (t >= to) break;
  }
  if (t < to) res.push([t, to]);
  return res;
}

// Quand deux blocs fixes se chevauchent, le plus important gagne :
// un repas est déplacé juste avant (ou après), les autres sont raccourcis.
const PRIO = { exam: 10, calm: 9, once: 8.5, hobby: 8, meal: 7, detente: 5, routine: 3, sleep: 3 };
const prio = f => PRIO[f.once ? 'once' : f.type] || 0;
function resolveOverlaps(fixed) {
  const kept = [];
  const hits = (s, e) => kept.filter(k => k.start < e && k.end > s);
  for (const f of [...fixed].sort((a, b) => prio(b) - prio(a) || a.start - b.start)) {
    const over = hits(f.start, f.end);
    if (!over.length) { kept.push(f); continue; }
    if (f.type === 'meal') {
      const d = Math.min(f.end - f.start, 45);
      const first = Math.min(...over.map(k => k.start)), last = Math.max(...over.map(k => k.end));
      const slot = [[first - d, first], [last, last + d]].find(([s, e]) => !hits(s, e).length);
      if (slot) { kept.push({ ...f, start: slot[0], end: slot[1] }); continue; }
    }
    const pieces = gaps(f.start, f.end, kept).filter(([a, b]) => b - a >= 20);
    if (pieces.length) {
      const [a, b] = pieces.reduce((m, p) => (p[1] - p[0] > m[1] - m[0] ? p : m));
      kept.push({ ...f, start: a, end: b });
    }
  }
  fixed.length = 0;
  fixed.push(...kept);
}

const FREE = (start, end, title = 'Temps libre', emoji = '🌷', sub = 'Lis, appelle quelqu\'un, fais ce qui te fait du bien') =>
  ({ type: 'free', start, end, title, emoji, sub });

// Un loisir revient chaque semaine (days) ou n'a lieu qu'une fois (date)
const hobbyOn = (h, day) => h.date ? h.date === day : (h.days || []).includes(parseKey(day).getDay());

// Une session prolongée déborde sur ce qui suit : les repas et le repos se décalent,
// mais les loisirs, les examens et le dodo ne bougent pas. Renvoie la fin possible.
const HARD = new Set(['hobby', 'exam', 'calm', 'detente', 'sleep']);
function makeRoom(fixed, from, end) {
  const limit = Math.min(...fixed.filter(f => HARD.has(f.type) && f.start >= from).map(f => f.start));
  end = Math.min(end, limit);
  for (const f of [...fixed].sort((a, b) => a.start - b.start)) {
    if (f.start < from || f.start >= end || HARD.has(f.type)) continue;
    if (f.type === 'meal') {
      const d = f.end - f.start;
      end = Math.min(end, limit - Math.min(d, 30));
      f.start = end; f.end = Math.min(end + d, limit);
    } else {
      f.start = end;
      if (f.end - f.start < 20) fixed.splice(fixed.indexOf(f), 1);
    }
  }
  return end;
}

function buildDay(day) {
  const p = S.profile, wd = parseKey(day).getDay();
  // Début changé pour ce jour : le réveil se place juste avant si elle commence plus tôt
  const ds = (S.dayStart || {})[day];
  const wake = ds ? Math.min(toMin(p.wake), toMin(ds) - 30) : toMin(p.wake);
  const sS = ds ? toMin(ds) : Math.max(toMin(p.studyStart), wake), sE = toMin(p.studyEnd);
  let sleep = toMin(p.sleep); if (sleep <= wake) sleep += 1440;
  const fixed = [];
  const F = o => { if (o.end > o.start) fixed.push(o); };

  if (sS - wake >= 15) F({ type: 'routine', start: wake, end: Math.min(wake + 30, sS), title: 'Réveil & petit-déj', emoji: '☀️', sub: 'Un grand verre d\'eau, et c\'est parti' });
  const lunch = toMin(p.lunch);
  F({ type: 'meal', start: lunch, end: lunch + (+p.lunchDur || 60), title: 'Dîner', emoji: '🥗', sub: 'Vraie pause, loin des écrans' });
  const din = toMin(p.dinner);
  F({ type: 'meal', start: din, end: din + 60, title: 'Souper', emoji: '🍝', sub: 'Recharge les batteries' });

  const exams = S.courses.filter(c => c.examDate === day);
  exams.forEach(c => {
    const st = toMin(c.examTime || '09:00'), en = st + (+c.examDur || 180);
    F({ type: 'calm', start: Math.max(wake + 30, st - 60), end: st, title: 'Relecture calme & trajet', emoji: '🚶‍♀️', sub: `Tes fiches de ${c.name}, respire, tu es prête`, courseId: c.id });
    F({ type: 'exam', start: st, end: en, title: `Examen · ${c.name}`, emoji: '🎓', sub: 'Tu as tout préparé. Confiance !', courseId: c.id });
    F({ type: 'detente', start: en, end: en + 60, title: 'Décompresse', emoji: '🎉', sub: 'Un examen de moins ! Savoure' });
  });

  S.hobbies.forEach(h => {
    if (hobbyOn(h, day)) {
      const st = toMin(h.time || '17:00');
      F({ type: 'hobby', start: st, end: st + (+h.duration || 60), title: h.name, emoji: h.emoji || '✨', sub: 'Ton moment à toi', hobbyId: h.id, once: !!h.date });
    }
  });

  F({ type: 'sleep', start: sleep - 30, end: sleep, title: 'Routine dodo', emoji: '🌙', sub: 'Pas d\'écran : le sommeil fixe ta mémoire' });

  resolveOverlaps(fixed);

  // Jour off complet, ou demi-journée de repos (ne remplace pas les loisirs / repas)
  const off = (p.daysOff || []).includes(day);
  if (off || (String(p.restDay) !== '-1' && +p.restDay === wd)) {
    const rs = off ? sS : Math.max(toMin(p.restFrom), sS);
    gaps(rs, sE, fixed).forEach(([a, b]) => {
      if (b - a >= 20) fixed.push(off
        ? { type: 'rest', start: a, end: b, title: 'Journée off', emoji: '🎈', sub: 'Aucune étude aujourd\'hui : profite à fond' }
        : { type: 'rest', start: a, end: b, title: 'Repos bien mérité', emoji: '🌸', sub: 'Ton cerveau consolide pendant le repos' });
    });
  }

  const made = [], extra = (S.extra || {})[day] || {};
  const examDay = exams.length > 0;
  const cap = (+p.maxStudyHours || 7) * 60 * (examDay ? 0.5 : 1);
  let studied = 0, count = 0;
  const sessionLen = +p.sessionMin || 50;

  for (let from = sS, gap; (gap = gaps(from, sE, fixed)[0]);) {
    const [a, b] = gap;
    let t = a;
    while (b - t >= 25 && studied < cap) {
      const base = Math.min(sessionLen, b - t, cap - studied);
      if (base < 25) break;
      const more = +extra[count] || 0;
      // more > 0 : session prolongée · more < 0 : session finie plus tôt, la suite avance
      const len = more > 0 ? Math.max(base, makeRoom(fixed, t, t + base + more) - t) : Math.max(5, base + more);
      made.push({ type: 'study', start: t, end: t + len, idx: count, base });
      // Le maximum par jour compte le temps vraiment étudié (noté dans le journal), pas la durée du bloc :
      // une session commencée en retard ou prolongée sans étudier plus ne « mange » pas la fin de journée.
      const logged = S.log[`${day}|${t}|study`];
      t += len; studied += logged ? logged.min : Math.max(len, base); count++; // finir plus tôt = du temps libre en plus

      if (t >= b) break; // la session a pris toute la place : on repart après ce qui suit
      const shortBr = +p.breakMin || 10;
      let long = count % 3 === 0;
      if (long && b - t < (+p.longBreakMin || 25) + 25) long = false; // pas la place : petite pause
      const br = long ? (+p.longBreakMin || 25) : shortBr;
      if (b - t >= br + 25 && studied < cap) {
        made.push({ type: 'break', start: t, end: t + br, title: long ? 'Grande pause' : 'Pause', emoji: long ? '🧃' : '☕', sub: long ? 'Bouge, marche, prends l\'air' : 'Étire-toi, bois de l\'eau' });
        t += br;
      } else {
        // Après une durée modifiée, on garde toujours une petite pause avant la suite
        if (more && b - t >= 5 && b - t < 20) { made.push({ type: 'break', start: t, end: b, title: 'Pause', emoji: '☕', sub: 'Étire-toi, bois de l\'eau' }); t = b; }
        break;
      }
    }
    if (b - t >= 20) made.push(FREE(t, b));
    from = Math.max(t, b);
  }
  const out = [...fixed, ...made];

  // Soirée
  gaps(sE, sleep - 30, out).forEach(([a, b]) => { if (b - a >= 20) out.push(FREE(a, b, 'Soirée libre', '🛋️', 'Série, amis, bain chaud… tu l\'as mérité')); });

  out.sort((a, b) => a.start - b.start || a.end - b.end);
  return out;
}

function finalizeDay(day, blocks) {
  if (!blocks.some(b => b.type === 'study')) {
    blocks.forEach(b => { if (b.type === 'break') Object.assign(b, FREE(b.start, b.end)); });
    const merged = [];
    for (const b of blocks) {
      const last = merged[merged.length - 1];
      if (last && last.type === 'free' && b.type === 'free' && last.end === b.start && last.title === b.title) last.end = b.end;
      else merged.push(b);
    }
    blocks = merged;
  }
  blocks.forEach(b => { b.id = `${day}|${b.start}|${b.type}`; });
  return blocks;
}

function generatePlan() {
  const today = todayKey();
  const lastExam = S.courses.reduce((m, c) => (c.examDate > m ? c.examDate : m), today);
  const end = lastExam > addDays(today, 21) ? lastExam : addDays(today, 21);
  const days = {};
  // Le planning place des périodes d'étude neutres : c'est elle qui choisit le cours.
  for (let d = today; d <= end; d = addDays(d, 1)) {
    const blocks = buildDay(d);
    const active = S.courses.some(c => c.examDate > d);
    const tomorrow = S.courses.filter(c => diffDays(d, c.examDate) === 1).map(c => c.name);
    for (const b of blocks) {
      if (b.type !== 'study') continue;
      if (!active) { Object.assign(b, FREE(b.start, b.end)); continue; }
      Object.assign(b, {
        title: 'Période d\'étude', emoji: '📚',
        sub: tomorrow.length ? `Veille d'examen : ${tomorrow.join(' & ')} 🔥` : 'Choisis ton cours en commençant',
      });
    }
    days[d] = finalizeDay(d, blocks);
  }
  return { today, days, end };
}

function getPlan() {
  if (!PLAN || PLAN.today !== todayKey()) PLAN = generatePlan();
  return PLAN;
}
function getDayBlocks(day) {
  const P = getPlan();
  if (P.days[day]) return P.days[day];
  if (day < P.today) return [];
  const blocks = buildDay(day);
  blocks.forEach(b => { if (b.type === 'study') Object.assign(b, FREE(b.start, b.end)); });
  return finalizeDay(day, blocks);
}
function findBlock(id) {
  const day = String(id).split('|')[0];
  return getDayBlocks(day).find(b => b.id === id);
}
// Le cours d'une période : celui noté dans le journal, sinon celui choisi à l'avance
const blockCourse = b => (b && b.type === 'study') ? course((S.log[b.id] && S.log[b.id].courseId) || (S.pick || {})[b.id]) : (b && b.courseId ? course(b.courseId) : null);

/* ---------- Prolonger une session ---------- */
// Les identifiants des blocs contiennent leur heure : quand la journée se décale,
// on déplace aussi les cours choisis et les blocs cochés vers les nouveaux horaires.
function updateDay(day, change) {
  const label = list => {
    const n = {};
    return list.map(b => { const k = b.type === 'meal' || b.type === 'hobby' ? `${b.type}|${b.title}` : b.type; n[k] = (n[k] || 0) + 1; return [`${k}#${n[k]}`, b.id]; });
  };
  const before = label(getDayBlocks(day));
  change(); invalidate();
  const after = new Map(label(getDayBlocks(day)));
  const ids = new Map(before.map(([k, id]) => [id, after.get(k)]));
  const move = (obj, lost) => Object.fromEntries(Object.entries(obj || {}).flatMap(([id, v]) => {
    if (!ids.has(id)) return [[id, v]];
    const to = ids.get(id) || lost(v);
    return to ? [[to, v]] : [];
  }));
  S.log = move(S.log, () => `manual|${uid()}`); // jamais perdre du temps étudié
  S.pick = move(S.pick, () => null);
  if (S.timer && ids.get(S.timer.id)) S.timer.id = ids.get(S.timer.id);
}
function setExtra(b, min) {
  const day = b.id.split('|')[0];
  updateDay(day, () => {
    const d = { ...((S.extra || {})[day] || {}) };
    if (min) d[b.idx] = min; else delete d[b.idx];
    S.extra = { ...(S.extra || {}), [day]: d };
  });
}
// Ajoute des minutes à une session. realEnd = fin réelle du minuteur, si elle a commencé en retard.
// Renvoie le nombre de minutes réellement gagnées (0 si c'est impossible).
function extendBlock(id, add, realEnd) {
  const b = findBlock(id); if (!b || b.type !== 'study') return 0;
  const late = (realEnd || 0) - b.end;
  const target = b.end + add + (late > 3 && late <= 60 ? Math.ceil(late / 5) * 5 : 0);
  const old = b.end - b.start - b.base;
  setExtra(b, target - b.start - b.base);
  const nb = findBlock(id);
  const got = add - (target - nb.end);
  if (got < 5) {
    setExtra(nb, old); save(); render();
    const next = getDayBlocks(id.split('|')[0]).find(x => x.start >= b.end && HARD.has(x.type));
    toast(`😕 Pas possible d'ajouter du temps ici${next ? ` : ${esc(next.title)} à ${fmt(next.start)}` : ''}`);
    return 0;
  }
  if (got < add) setExtra(nb, nb.end - nb.start - nb.base);
  save(); render();
  toast(`⏱ <b>Prolongé jusqu'à ${fmt(nb.end)}</b>${got < add ? ` (${got} min max ici)` : ''} · le reste de la journée est mis à jour`);
  return got;
}
// Fait finir une session à l'heure réelle : le reste de la journée avance ou recule.
// live = minuteur lancé pendant cette session : le planning la suit, même après une longue pause.
function setEnd(id, end, live) {
  const b = findBlock(id), day = id.split('|')[0];
  if (!b || b.type !== 'study' || day !== todayKey() || S.log[id]) return false;
  end = Math.ceil(end / 5) * 5;
  // Session d'un autre moment de la journée (rattrapage, ou prise à l'avance) : on ne touche pas au planning
  if ((!live && (nowMin() < b.start || nowMin() > b.end + 60)) || end < b.start + 5 || Math.abs(end - b.end) < 5) return false;
  if (getDayBlocks(day).some(x => x.type === 'study' && x.start >= b.end && S.log[x.id])) return false;
  setExtra(b, end - b.start - b.base);
  const nb = findBlock(id);
  if (nb.end < end) setExtra(nb, nb.end - nb.start - nb.base); // bloqué par un loisir ou un examen
  return nb.end !== b.end;
}
// Minuteur en pause (ou en retard) : la session s'allonge en direct, et tout ce qui suit recule.
function followTimer() {
  const T = S.timer; if (!T || !T.live) return;
  const b = findBlock(T.id); if (!b) return;
  const want = nowMin() + Math.ceil(timeLeft() / 60);
  if (want > b.end + 4 && setEnd(T.id, want, true)) { save(); if (!modalOpen()) render(); }
}
const tellEnd = early => toast(early ? '⏱ <b>Fini plus tôt !</b> La suite de la journée est avancée' : '⏱ Planning mis à jour avec l\'heure réelle');

function extendForm(id) {
  const b = findBlock(id); if (!b) return;
  const c = blockCourse(b);
  openModal(`<div class="form">
    <div class="modal-head"><h2>Prolonger la session ⏱</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="Fermer">✕</button></div>
    <p class="muted">${c ? `<b>${esc(c.name)}</b> · ` : ''}${fmt(b.start)} – ${fmt(b.end)}. Prends le temps de finir ton chapitre : les pauses, le repas et les sessions suivantes se décalent. Tes loisirs et tes examens ne bougent pas.</p>
    <div class="ext-grid">${[10, 15, 20, 30, 45, 60].map(m => `<button type="button" class="btn ghost" data-action="extend" data-id="${id}" data-min="${m}">+ ${dur(m)}</button>`).join('')}</div>
    ${b.end - b.start !== b.base ? `<button type="button" class="link-btn" data-action="extend-reset" data-id="${id}">Remettre la durée normale (${dur(b.base)})</button>` : ''}
  </div>`);
}

function courseEntries(cid) {
  return Object.entries(S.log).filter(([, e]) => e.type === 'study' && e.courseId === cid)
    .map(([id, e]) => ({ id, ...e })).sort((a, b) => (b.date + pad(b.at || 0)).localeCompare(a.date + pad(a.at || 0)));
}
function courseStats(c) {
  const list = courseEntries(c.id);
  return { hours: sum(list, e => e.min) / 60, sessions: list.length, last: list[0] ? list[0].date : null, entries: list };
}
// Suggestions : examen proche + cours peu travaillé / pas vu depuis longtemps
function suggestions(day = todayKey()) {
  const act = S.courses.filter(c => c.examDate > day);
  const scored = act.map(c => {
    const st = courseStats(c), dl = diffDays(day, c.examDate);
    const since = st.last ? diffDays(st.last, day) : 7;
    const s = (dl === 1 ? 100 : 0) + 12 / dl + Math.min(since, 7) * 0.4 - st.hours * 0.12;
    return { c, s };
  }).sort((a, b) => b.s - a.s);
  return scored.map(x => x.c);
}
const maxCourseHours = () => Math.max(1, ...S.courses.map(c => courseStats(c).hours));
const upcomingExams = () => S.courses.filter(c => c.examDate >= todayKey()).sort((a, b) => (a.examDate + (a.examTime || '')).localeCompare(b.examDate + (b.examTime || '')));

/* =========================================================
   Le lama
   ========================================================= */
const thr = L => 100 * (L - 1) + 30 * (L - 1) ** 2;
const xpTotal = () => sum(Object.values(S.log), e => (e.r && e.r.xp) || 0) + (S.llama.pets || 0);
function levelInfo() {
  const xp = xpTotal(); let L = 1;
  while (xp >= thr(L + 1)) L++;
  const a = thr(L), b = thr(L + 1);
  return { level: L, xp, into: xp - a, need: b - a, pct: (xp - a) / (b - a) };
}

function rewardFor(b) {
  const min = b.end - b.start;
  switch (b.type) {
    case 'study': return { xp: Math.max(5, Math.round(min / 50 * 24)), knowledge: Math.max(3, Math.round(min / 5)), energy: -5, joy: -1 };
    case 'hobby': return { xp: 15, joy: 25, energy: 6 };
    case 'break': return { xp: 3, energy: 8 };
    case 'meal': return { xp: 4, energy: 15, joy: 3 };
    case 'exam': return { xp: 120, joy: 20, knowledge: 10 };
    case 'calm': return { xp: 5, knowledge: 3 };
    case 'routine': return { xp: 4, energy: 8 };
    case 'sleep': return { xp: 5, energy: 20 };
    default: return { xp: 5, joy: 12, energy: 8 };
  }
}
function applyStats(r, sign) {
  ['knowledge', 'joy', 'energy'].forEach(k => { S.llama[k] = clamp(S.llama[k] + sign * (r[k] || 0)); });
}

function isNight(m) {
  const w = toMin(S.profile.wake), s = toMin(S.profile.sleep) % 1440;
  return s > w ? (m >= s || m < w) : (m >= s && m < w);
}
function decay() {
  const L = S.llama, now = Date.now();
  let h = (now - (L.last || now)) / 36e5;
  if (h < 0.02) return;
  h = Math.min(h, 72);
  const steps = Math.ceil(h * 2), per = h / steps;
  let t = L.last;
  for (let i = 0; i < steps; i++) {
    t += per * 36e5;
    const d = new Date(t), m = d.getHours() * 60 + d.getMinutes();
    L.knowledge = clamp(L.knowledge - 0.5 * per);
    L.joy = clamp(L.joy - 0.9 * per);
    L.energy = clamp(L.energy + (isNight(m) ? 6 : -1) * per);
  }
  L.last = now;
}

function mood() {
  const L = S.llama, avg = (L.knowledge + L.joy + L.energy) / 3;
  if (avg >= 70) return { id: 'happy', label: 'Rayonnant', e: '🤩' };
  if (avg >= 48) return { id: 'ok', label: 'Content', e: '😊' };
  if (avg >= 28) return { id: 'tired', label: 'Un peu fatigué', e: '😮‍💨' };
  return { id: 'sad', label: 'A besoin de toi', e: '🥺' };
}

function currentBlock() {
  const m = nowMin();
  return getDayBlocks(todayKey()).find(b => m >= b.start && m < b.end);
}
function activity() {
  const n = S.profile.llamaName || 'Ton lama';
  if (S.timer) { const c = blockCourse(findBlock(S.timer.id)); return { e: '📚', t: c ? `${n} révise ${c.name} avec toi` : `${n} étudie avec toi`, studying: true }; }
  if (isNight(nowMin())) return { e: '💤', t: `${n} fait dodo`, sleeping: true };
  const b = currentBlock();
  if (!b) return { e: '💕', t: `${n} t'attend` };
  switch (b.type) {
    case 'study': { const c = blockCourse(b); return { e: '📚', t: c ? `${n} révise ${c.name} avec toi` : `${n} étudie avec toi`, studying: true }; }
    case 'hobby': return { e: b.emoji, t: `${n} t'accompagne : ${b.title} !` };
    case 'break': return { e: '☕', t: `${n} prend une pause` };
    case 'meal': return { e: '🌿', t: `${n} mange (de l'herbe, évidemment)` };
    case 'exam': return { e: '🤞', t: `${n} croise les sabots pour toi` };
    case 'calm': return { e: '🧘‍♀️', t: `${n} respire avec toi` };
    case 'routine': return { e: '☀️', t: `${n} s'étire au soleil` };
    case 'sleep': return { e: '🌙', t: `${n} met son pyjama` };
    default: return { e: '🌸', t: `${n} se détend` };
  }
}
function llamaMessage() {
  const L = S.llama, name = S.profile.name || '';
  const pick = arr => arr[Math.floor(Date.now() / 120000) % arr.length];
  if (isNight(nowMin())) return 'Zzz… on se repose, demain on assure 💤';
  if (L.energy < 25) return 'Je suis épuisé… une vraie pause ? 😴';
  if (L.joy < 25) {
    const h = S.hobbies.find(x => !x.date);
    return h ? `Et si on allait faire ${h.name.toLowerCase()} ? J'ai besoin de me défouler ${h.emoji}` : 'J\'ai besoin d\'un peu de fun… ajoute un loisir ! 🎈';
  }
  if (L.knowledge < 25) return 'Mon cerveau a faim de savoir 📚 On s\'y remet ?';
  const b = currentBlock();
  if (b && b.type === 'study') return pick([blockCourse(b) ? `On attaque ${blockCourse(b).name} ensemble ! 🧠` : 'Choisis ton cours et c\'est parti ! 🧠', 'Téléphone loin, focus total 🎯', 'Une session à la fois, tu gères 💪', `Allez ${name}, je crois en toi ✨`]);
  if (b && b.type === 'hobby') return pick(['Youpi ! Profite à fond 🎉', 'Les loisirs aussi, ça fait réussir 💖']);
  if (b && b.type === 'exam') return 'Tu as tout préparé. Respire, et montre-leur 💪';
  return pick([`Coucou ${name} ! On fait du bon travail aujourd'hui 💕`, 'Clique sur moi pour un câlin 🦙', 'Un pas après l\'autre, et on y arrive 🌸', 'Bois un peu d\'eau ! 💧']);
}

let LLAMA_N = 0;
function llamaSVG({ mood = 'happy', sleeping = false, equipped = [] } = {}) {
  const eq = id => equipped.includes(id);
  const id = 'll' + (++LLAMA_N);
  const ink = '#5b4b86', fur = `url(#${id}f)`;
  const circles = cs => cs.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}"/>`).join('');
  // Silhouettes "nuage" : on dessine les cercles une fois en contour épais, puis par-dessus en remplissage
  const BODY = [[168, 134, 10], [72, 150, 20], [92, 138, 24], [118, 134, 25], [144, 140, 22], [158, 156, 18], [140, 170, 20], [112, 172, 22], [86, 168, 20], [86, 124, 19], [84, 104, 18]];
  const TUFT = [[72, 47, 10], [86, 40, 12], [100, 45, 10], [79, 54, 9], [95, 53, 9]];
  const head = (extra = '') => `<ellipse cx="88" cy="77" rx="33" ry="29" ${extra}/>${circles(TUFT)}`;
  const mouth = {
    happy: 'M82 94 q3 4 6 0 q3 4 6 0',
    ok: 'M83 95 q5 3.5 10 0',
    tired: 'M84 96 h8',
    sad: 'M83 98 q5 -4.5 10 0',
  }[mood] || 'M82 94 q3 4 6 0 q3 4 6 0';
  const lashes = '<path d="M66.5 66 l-4.5 -3.5 M66 71 l-5.5 -1 M109.5 66 l4.5 -3.5 M110 71 l5.5 -1" stroke="#2d2547" stroke-width="2" stroke-linecap="round"/>';
  const openEyes = `<g class="eyes-open"><g class="eyes">
      <ellipse cx="74" cy="72" rx="6.8" ry="8.4" fill="#2d2547"/><ellipse cx="102" cy="72" rx="6.8" ry="8.4" fill="#2d2547"/>
      <circle cx="76.4" cy="68.4" r="2.8" fill="#fff"/><circle cx="104.4" cy="68.4" r="2.8" fill="#fff"/>
      <circle cx="71.8" cy="75.8" r="1.3" fill="#fff" opacity=".9"/><circle cx="99.8" cy="75.8" r="1.3" fill="#fff" opacity=".9"/>
    </g>${lashes}</g>`;
  const closedEyes = `<path d="M67.5 73 q6.5 5.5 13 0 M95.5 73 q6.5 5.5 13 0" stroke="#2d2547" stroke-width="2.8" fill="none" stroke-linecap="round"/>${lashes}`;
  const happyEyes = '<path d="M67.5 75 q6.5 -8 13 0 M95.5 75 q6.5 -8 13 0" stroke="#2d2547" stroke-width="3" fill="none" stroke-linecap="round"/>';
  const acc = {
    glasses: `<g fill="rgba(255,255,255,.28)" stroke="#5b8cff" stroke-width="2.8"><circle cx="74" cy="72" r="11"/><circle cx="102" cy="72" r="11"/><path d="M85 71 h6" fill="none"/></g>`,
    scarf: `<g stroke="${ink}" stroke-width="2" stroke-linejoin="round"><path d="M95 118 l3 28 l12 -3 l-5 -27 z" fill="#7aa2ff"/><path d="M64 106 Q86 119 108 106 L110 118 Q86 133 62 118 Z" fill="#ff6fae"/></g><path d="M68 113 Q86 123 104 113" stroke="#fff" stroke-width="2" fill="none" stroke-dasharray="4 5" opacity=".8"/>`,
    bow: `<g stroke="#d9418a" stroke-width="1.6" stroke-linejoin="round"><path d="M106 40 l-12 -9 v18 z M106 40 l12 -9 v18 z" fill="#ff6fae"/><circle cx="106" cy="40" r="3.8" fill="#ff3d8e"/></g>`,
    flowers: `<g>${[[66, 46, '#ff8fc4'], [79, 38, '#8fb2ff'], [93, 36, '#ffb3d6'], [107, 41, '#a3c2ff']].map(([x, y, c]) => `<g><circle cx="${x - 3.8}" cy="${y}" r="3.9" fill="${c}"/><circle cx="${x + 3.8}" cy="${y}" r="3.9" fill="${c}"/><circle cx="${x}" cy="${y - 3.8}" r="3.9" fill="${c}"/><circle cx="${x}" cy="${y + 3.8}" r="3.9" fill="${c}"/><circle cx="${x}" cy="${y}" r="2.6" fill="#ffd66b"/></g>`).join('')}</g>`,
    headphones: `<g><path d="M55 78 Q52 30 88 30 Q124 30 121 78" stroke="#3b3170" stroke-width="5.5" fill="none" stroke-linecap="round"/><rect x="47" y="64" width="14" height="24" rx="7" fill="#5b8cff" stroke="${ink}" stroke-width="2"/><rect x="115" y="64" width="14" height="24" rx="7" fill="#ff6fae" stroke="${ink}" stroke-width="2"/></g>`,
    crown: `<g><path d="M70 46 L73 25 L81 36 L88 20 L95 36 L103 25 L106 46 Z" fill="#ffd25e" stroke="#e5a52a" stroke-width="2.2" stroke-linejoin="round"/><circle cx="88" cy="38" r="3" fill="#ff6fae"/><circle cx="78" cy="41" r="2.2" fill="#5b8cff"/><circle cx="98" cy="41" r="2.2" fill="#5b8cff"/></g>`,
    cap: `<g><rect x="74" y="36" width="28" height="11" rx="3" fill="#2b2350"/><path d="M54 36 L88 22 L122 36 L88 49 Z" fill="#3b3170" stroke="#2b2350" stroke-width="1.5" stroke-linejoin="round"/><path d="M120 36 v16" stroke="#ffd25e" stroke-width="2.2"/><circle cx="120" cy="54" r="3.4" fill="#ffd25e"/></g>`,
  };
  const accHTML = ACCESSORIES.filter(a => eq(a.id)).map(a => acc[a.id]).join('');
  const pompom = (x, y, c, c2) => `<path d="M${x + (x < 88 ? 6 : -6)} ${y - 12} Q${x} ${y - 8} ${x} ${y - 4}" stroke="${ink}" stroke-width="1.6" fill="none"/>
    <circle cx="${x}" cy="${y}" r="5.6" fill="${c}" stroke="${ink}" stroke-width="1.8"/><circle cx="${x - 1.6}" cy="${y - 1.8}" r="2" fill="${c2}"/>`;

  return `<svg class="llama ${sleeping ? 'is-sleeping' : ''}" viewBox="0 0 200 215" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
    <defs>
      <radialGradient id="${id}f" cx=".4" cy=".3" r=".85"><stop offset="0" stop-color="#fffdf9"/><stop offset=".7" stop-color="#fff4ea"/><stop offset="1" stop-color="#f4e2d3"/></radialGradient>
    </defs>
    <ellipse cx="112" cy="207" rx="64" ry="6.5" fill="rgba(91,75,134,.14)"/>
    <g class="body">
      <g stroke="${ink}" stroke-width="2.6">
        ${[78, 98, 124, 146].map((x, i) => `<rect x="${x}" y="${i === 0 || i === 3 ? 160 : 164}" width="15" height="${i === 0 || i === 3 ? 44 : 40}" rx="7.5" fill="${fur}"/><path d="M${x} 197 h15 v2.5 a5 5 0 0 1 -5 5 h-5 a5 5 0 0 1 -5 -5z" fill="#a897cf"/>`).join('')}
      </g>
      <g fill="${ink}" stroke="${ink}" stroke-width="5.2">${circles(BODY)}</g>
      <g fill="${fur}">${circles(BODY)}</g>
      <g class="blanket" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round">
        <path d="M98 121 Q126 111 153 124 L151 158 Q125 167 100 159 Z" fill="#ff8fc4"/>
      </g>
      <path d="M99.5 133 Q126 123.5 152 136" stroke="#7aa2ff" stroke-width="5.5" fill="none"/>
      <path d="M100.5 146 l5 -4.5 l5 4.5 l5 -4.5 l5 4.5 l5 -4.5 l5 4.5 l5 -4.5 l5 4.5 l5 -4.5 l5 4.5" stroke="#ffd66b" stroke-width="2.6" fill="none" stroke-linejoin="round"/>
      <path d="M101 126 Q126 117 151 128" stroke="#fff" stroke-width="1.8" fill="none" stroke-dasharray="3 4" opacity=".9"/>
      ${[[103, 161, '#7aa2ff'], [114, 164, '#ffd66b'], [126, 165, '#ff6fae'], [138, 163.5, '#7aa2ff'], [149, 160, '#ffd66b']].map(([x, y, c]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${c}" stroke="${ink}" stroke-width="1.6"/>`).join('')}
    </g>
    <g class="head">
      <g stroke="${ink}" stroke-width="2.6">
        <ellipse cx="65" cy="40" rx="8.5" ry="18" transform="rotate(-24 65 40)" fill="${fur}"/>
        <ellipse cx="111" cy="40" rx="8.5" ry="18" transform="rotate(24 111 40)" fill="${fur}"/>
      </g>
      <ellipse cx="65" cy="41" rx="3.8" ry="11" transform="rotate(-24 65 40)" fill="#ffb3d1"/>
      <ellipse cx="111" cy="41" rx="3.8" ry="11" transform="rotate(24 111 40)" fill="#ffb3d1"/>
      <g fill="${ink}" stroke="${ink}" stroke-width="5.2">${head()}</g>
      <g fill="${fur}">${head()}</g>
      <g fill="#fffefb" opacity=".9"><circle cx="83" cy="38" r="4"/><circle cx="70" cy="45" r="3"/></g>
      ${pompom(54, 62, '#ff6fae', '#ffc2dc')}${pompom(122, 62, '#5b8cff', '#bcd0ff')}
      <ellipse cx="88" cy="92" rx="15" ry="10.5" fill="#ffe8df"/>
      <ellipse cx="83.5" cy="88.5" rx="1.9" ry="1.4" fill="${ink}"/><ellipse cx="92.5" cy="88.5" rx="1.9" ry="1.4" fill="${ink}"/>
      <path d="${mouth}" stroke="${ink}" stroke-width="2.4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      <ellipse cx="62.5" cy="86" rx="7" ry="4.6" fill="#ff8fc4" opacity=".55"/><ellipse cx="113.5" cy="86" rx="7" ry="4.6" fill="#ff8fc4" opacity=".55"/>
      ${sleeping ? closedEyes : openEyes}
      <g class="eyes-happy">${happyEyes}</g>
      ${accHTML}
    </g>
  </svg>`;
}

function llamaCard(compact = true) {
  const L = S.llama, lv = levelInfo(), md = mood(), act = activity();
  const night = isNight(nowMin());
  const stat = (k, label, e, cls) => `<div class="stat"><div class="stat-top"><span>${e} ${label}</span><b>${Math.round(L[k])}</b></div><div class="sbar ${cls}"><i style="width:${L[k]}%"></i></div></div>`;
  return `<section class="card llama-card ${compact ? 'compact' : 'big'}">
    <div class="scene ${night ? 'night' : ''}">
      <div class="sky-deco"><span class="sun"></span><span class="cloud c1"></span><span class="cloud c2"></span><span class="star s1">✦</span><span class="star s2">✦</span><span class="star s3">✦</span></div>
      <div class="hill"></div>
      <div class="bubble">${esc(llamaMessage())}</div>
      <button class="llama-wrap" data-action="pet" aria-label="Caresser le lama">${llamaSVG({ mood: md.id, sleeping: !!act.sleeping, equipped: L.equipped })}</button>
      <div class="act-badge" title="${esc(act.t)}">${act.e}</div>
    </div>
    <div class="llama-info">
      <div class="llama-name"><div><h3>${esc(S.profile.llamaName || 'Lulu')}</h3><p>${md.e} ${md.label} · ${esc(act.t)}</p></div><span class="lvl">Niv. ${lv.level}</span></div>
      <div class="xp"><div class="xbar"><i style="width:${Math.round(lv.pct * 100)}%"></i></div><small>${lv.into} / ${lv.need} XP</small></div>
      <div class="stats">${stat('knowledge', 'Savoir', '🧠', 'k')}${stat('joy', 'Joie', '💖', 'j')}${stat('energy', 'Énergie', '⚡', 'e')}</div>
      ${compact ? `<button class="link-btn" data-action="nav" data-view="llama">Voir le dressing de ${esc(S.profile.llamaName || 'Lulu')} →</button>` : ''}
    </div>
  </section>`;
}

function streak() {
  const days = new Set(Object.values(S.log).filter(e => e.type === 'study').map(e => e.date));
  let d = todayKey(), n = 0;
  if (!days.has(d)) d = addDays(d, -1);
  while (days.has(d)) { n++; d = addDays(d, -1); }
  return n;
}

/* =========================================================
   Vues
   ========================================================= */
const NAV = [
  { id: 'today', label: 'Aujourd\'hui', icon: 'home' },
  { id: 'week', label: 'Planning', icon: 'cal' },
  { id: 'courses', label: 'Examens', icon: 'book' },
  { id: 'hobbies', label: 'Loisirs', icon: 'heart' },
  { id: 'llama', label: 'Mon lama', icon: 'llama' },
  { id: 'settings', label: 'Réglages', icon: 'sliders' },
];
const ICONS = {
  home: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1z"/>',
  cal: '<rect x="3" y="4.5" width="18" height="16.5" rx="3"/><path d="M3 9.5h18M8 2.5v4M16 2.5v4"/>',
  book: '<path d="M4 19.5V5a2 2 0 0 1 2-2h14v15H6a2 2 0 0 0-2 2 2 2 0 0 0 2 2h14"/><path d="M9 7h7"/>',
  heart: '<path d="M12 20.5s-7.5-4.6-9.3-9.4A5 5 0 0 1 12 6.4a5 5 0 0 1 9.3 4.7C19.5 15.9 12 20.5 12 20.5z"/>',
  sliders: '<path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1"/><circle cx="15" cy="6" r="2"/><circle cx="9" cy="12" r="2"/><circle cx="17" cy="18" r="2"/>',
};
const icon = n => n === 'llama' ? '<span class="ico-emoji">🦙</span>'
  : `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${ICONS[n]}</svg>`;

function renderNav() {
  const html = NAV.map(n => `<button class="nav-item ${S.ui.view === n.id ? 'active' : ''}" data-action="nav" data-view="${n.id}">${icon(n.icon)}<span>${n.label}</span></button>`).join('');
  $('#sideNav').innerHTML = html;
  $('#bottomNav').innerHTML = html;
  const nx = upcomingExams()[0];
  $('#sideFoot').innerHTML = nx
    ? `<div class="foot-card" style="--c:${nx.color}"><small>Prochain examen</small><b>${esc(nx.name)}</b><span>${jx(nx.examDate)} · ${shortDate(nx.examDate)}</span></div>`
    : `<div class="foot-card"><small>Aucun examen encore</small><b>Ajoute tes cours ✨</b></div>`;
}

function greeting() {
  const h = new Date().getHours();
  return h < 5 ? 'Bonne nuit' : h < 12 ? 'Bonjour' : h < 18 ? 'Bon après-midi' : 'Bonsoir';
}

function ring(pct, size = 64) {
  const r = 26, c = 2 * Math.PI * r;
  return `<div class="ring" style="width:${size}px;height:${size}px"><svg viewBox="0 0 64 64">
    <defs><linearGradient id="rg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6fae"/><stop offset="1" stop-color="#5b8cff"/></linearGradient></defs>
    <circle cx="32" cy="32" r="${r}" class="ring-trk"/><circle cx="32" cy="32" r="${r}" class="ring-val" stroke-dasharray="${c}" stroke-dashoffset="${c * (1 - pct / 100)}"/></svg><b>${pct}%</b></div>`;
}

function blockHTML(b, day) {
  const today = todayKey(), m = nowMin();
  const isNow = day === today && m >= b.start && m < b.end;
  const past = day === today && m >= b.end;
  const entry = S.log[b.id];
  const done = !!entry;
  const study = b.type === 'study';
  const c = blockCourse(b);
  const color = c ? c.color : TYPE_COLOR[b.type];
  const canCheck = CHECKABLE.has(b.type);
  const enabled = canCheck && day <= today;
  let title = b.title, sub = `${b.sub || ''}${b.sub ? ' · ' : ''}${dur(b.end - b.start)}`;
  if (study && c) {
    title = c.name;
    sub = done
      ? `${entry.note ? '✍️ ' + entry.note : 'Étudié'} · ${dur(entry.min)}`
      : `Cours choisi · ${dur(b.end - b.start)}`;
  }
  const pickBtn = study && !done && day >= today && S.courses.length
    ? `<button class="pick-btn" data-action="pick" data-id="${b.id}">${c ? 'Changer' : 'Choisir le cours'}</button> <button class="pick-btn ext" data-action="extend-form" data-id="${b.id}">⏱ Prolonger</button>` : '';
  return `<div class="blk t-${b.type}${isNow ? ' now' : ''}${done ? ' done' : ''}${past && !done && canCheck ? ' past' : ''}${study && !c ? ' unpicked' : ''}" style="--c:${color}" ${isNow ? 'id="nowBlock"' : ''}>
    <div class="blk-time"><b>${fmt(b.start)}</b><span>${fmt(b.end)}</span></div>
    <div class="blk-card">
      <div class="blk-emoji">${b.emoji || '•'}</div>
      <div class="blk-info">
        <div class="blk-title">${esc(title)}${isNow ? '<span class="pill-now">En cours</span>' : ''}</div>
        <div class="blk-sub">${esc(sub)}</div>
        ${pickBtn}
      </div>
      <div class="blk-act">
        ${study && day === today && !done ? `<button class="btn-play" data-action="focus" data-id="${b.id}" title="Lancer le mode focus" aria-label="Lancer le mode focus"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l11-6.5z" fill="currentColor"/></svg></button>` : ''}
        ${canCheck ? `<button class="check${done ? ' on' : ''}" data-action="toggle" data-id="${b.id}" ${enabled ? '' : 'disabled'} aria-label="${study && !done ? 'Noter ce que j\'ai étudié' : 'Marquer comme fait'}"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></button>` : ''}
      </div>
    </div>
  </div>`;
}

/* ---------- Jours passés : ce qu'elle a noté ---------- */
const firstDay = () => Object.values(S.log).reduce((m, e) => (e.date && e.date < m ? e.date : m), todayKey());
const PAST_LABEL = {
  routine: ['☀️', 'Réveil & petit-déj'], meal: ['🍽️', 'Repas'], break: ['☕', 'Pause'], hobby: ['💖', 'Loisir'],
  exam: ['🎓', 'Examen'], calm: ['🚶‍♀️', 'Relecture calme'], detente: ['🎉', 'Décompresse'], rest: ['🌸', 'Repos'], sleep: ['🌙', 'Routine dodo'],
};
function pastEntries(day) {
  const ref = finalizeDay(day, buildDay(day)); // pour retrouver le nom des loisirs, repas…
  return Object.entries(S.log).filter(([, e]) => e.date === day).map(([id, e]) => {
    const [d, st] = id.split('|'), planned = d === day;
    let start = planned ? +st : null;
    if (!planned && e.at > 1e9) { const t = new Date(e.at); start = Math.max(0, t.getHours() * 60 + t.getMinutes() - e.min); }
    const c = e.type === 'study' ? course(e.courseId) : null, b = ref.find(x => x.id === id);
    const [emoji, label] = PAST_LABEL[e.type] || ['✅', 'Fait'];
    return { id, ...e, start, c, emoji: c ? '📚' : (b && b.emoji) || emoji, title: c ? c.name : e.type === 'study' ? 'Étude' : (b && b.title) || label };
  }).sort((a, b) => (a.start ?? 9999) - (b.start ?? 9999));
}
function studiedByCourse(list) {
  const m = new Map();
  list.filter(x => x.type === 'study').forEach(x => { const k = x.c ? x.c.id : '?'; const o = m.get(k) || { c: x.c, min: 0 }; o.min += x.min; m.set(k, o); });
  return [...m.values()].sort((a, b) => b.min - a.min);
}
function viewPast(day) {
  const list = pastEntries(day), study = list.filter(x => x.type === 'study'), tot = sum(study, x => x.min);
  const per = studiedByCourse(list);
  const row = x => `<div class="blk t-${x.type} done" style="--c:${x.c ? x.c.color : TYPE_COLOR[x.type] || '#c4b5fd'}">
    <div class="blk-time"><b>${x.start != null ? fmt(x.start) : '·'}</b><span>${x.start != null ? fmt(x.start + x.min) : ''}</span></div>
    <div class="blk-card"><div class="blk-emoji">${x.emoji}</div>
      <div class="blk-info"><div class="blk-title">${esc(x.title)}</div><div class="blk-sub">${x.type === 'study' ? `${x.note ? '✍️ ' + esc(x.note) + ' · ' : ''}${dur(x.min)}${x.manual ? ' · hors planning' : ''}` : dur(x.min)}</div></div>
      <div class="blk-act"><span class="check on" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span></div>
    </div></div>`;
  return `
  <header class="page-head">
    <div>
      <p class="eyebrow">Jour passé · ${longDate(day)}</p>
      <h1>Ce que tu as fait <span class="sparkle">📖</span></h1>
      <p class="lead">${tot ? `${dur(tot)} d'étude sur ${per.length} cours. ${tot >= 300 ? 'Quelle journée, bravo ! 💪' : 'Chaque session compte 🌸'}` : 'Rien n\'a été noté ce jour-là.'}</p>
    </div>
    ${per.length ? `<div class="chips">${per.map(o => `<span class="chip">${esc(o.c ? o.c.name : 'Étude')} · ${dur(o.min)}</span>`).join('')}</div>` : ''}
  </header>
  <div class="today-grid">
    <section class="card timeline-card">
      <div class="tl-head">
        <div class="day-nav">
          <button class="icon-btn" data-action="day-prev" ${day <= firstDay() ? 'disabled' : ''} aria-label="Jour précédent">‹</button>
          <div class="day-label"><b>${DAYS_LONG[parseKey(day).getDay()]}</b><small>${shortDate(day)}</small></div>
          <button class="icon-btn" data-action="day-next" aria-label="Jour suivant">›</button>
          <button class="btn tiny ghost" data-action="day-today">Aujourd'hui</button>
        </div>
      </div>
      <div class="mini-stats">
        <span>📚 <b>${dur(tot)}</b> étudiées</span>
        <span>✅ <b>${list.length}</b> fait</span>
        ${S.courses.length ? `<button class="link-btn" data-action="log-manual" data-date="${day}">+ Étude oubliée ce jour-là</button>` : ''}
      </div>
      <div class="timeline">${list.length ? list.map(row).join('') : '<p class="muted">Aucun bloc coché ce jour-là.</p>'}</div>
    </section>
    <aside class="side-col">${llamaCard(true)}${examsCard()}</aside>
  </div>`;
}

/* ---------- Commencer plus tôt / plus tard ---------- */
const dayStartOf = day => (S.dayStart || {})[day] || fmt(Math.max(toMin(S.profile.studyStart), toMin(S.profile.wake)));
function dayStartForm(day) {
  const isToday = day === todayKey(), own = (S.dayStart || {})[day];
  openModal(`<form id="dayStartForm" class="form" data-day="${day}">
    <div class="modal-head"><h2>Heure de début 🕐</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="Fermer">✕</button></div>
    <p class="muted">${isToday ? 'Aujourd\'hui' : longDate(day)}, tu commences à étudier à quelle heure ? Le reste de la journée se recalcule. Tes repas, loisirs et examens ne bougent pas.</p>
    <label>Commencer à<input type="time" name="start" value="${dayStartOf(day)}" required></label>
    ${isToday ? `<button type="button" class="btn ghost" data-action="day-start-now" data-day="${day}">▶ Je commence maintenant</button>` : ''}
    ${own ? `<button type="button" class="link-btn" data-action="day-start-reset" data-day="${day}">Remettre l'heure habituelle (${fmt(Math.max(toMin(S.profile.studyStart), toMin(S.profile.wake)))})</button>` : ''}
    <div class="form-actions"><button type="button" class="btn ghost" data-action="close-modal">Annuler</button><button class="btn primary" type="submit">Enregistrer</button></div>
  </form>`);
}
function setDayStart(day, val) {
  if (val && (toMin(val) < 300 || toMin(val) > toMin(S.profile.studyEnd) - 25)) { toast(`Choisis une heure entre 05:00 et ${fmt(toMin(S.profile.studyEnd) - 25)} 🙂`); return; }
  // Une session déjà notée aujourd'hui : changer le début mélangerait la journée
  if (day === todayKey() && getDayBlocks(day).some(b => b.type === 'study' && S.log[b.id])) {
    toast('Tu as déjà noté une session aujourd\'hui : utilise plutôt ⏱ Prolonger, ou lance la prochaine session quand tu veux');
    return;
  }
  updateDay(day, () => {
    const d = { ...(S.dayStart || {}) };
    if (val) d[day] = val; else delete d[day];
    S.dayStart = d;
  });
  closeModal(); save(); render();
  toast(`🕐 Début à ${dayStartOf(day)} · la journée est recalculée`);
}

function viewToday() {
  const today = todayKey();
  const day = S.ui.day || today;
  if (day < today) return viewPast(day);
  const isToday = day === today;
  const blocks = getDayBlocks(day);
  const checkable = blocks.filter(b => CHECKABLE.has(b.type));
  const done = checkable.filter(b => S.log[b.id]).length;
  const pct = checkable.length ? Math.round(done / checkable.length * 100) : 0;
  const studyMin = sum(blocks.filter(b => b.type === 'study'), b => b.end - b.start);
  const studiedMin = sum(Object.values(S.log).filter(e => e.type === 'study' && e.date === day), e => e.min);
  const hobbies = blocks.filter(b => b.type === 'hobby');
  const exam = blocks.find(b => b.type === 'exam');
  const subjects = [...new Set(Object.values(S.log).filter(e => e.type === 'study' && e.date === day).map(e => e.courseId))].map(course).filter(Boolean);
  const name = S.profile.name || '';
  const up = upcomingExams();
  const lv = levelInfo(), st = streak();

  let lead;
  if (!S.courses.length) lead = 'Commence par ajouter tes cours et tes dates d\'examen 📚';
  else if (exam) lead = `Jour d'examen : ${esc(exam.title.replace('Examen · ', ''))}. Tu vas tout déchirer 💪`;
  else if (!up.length) lead = 'Tous tes examens sont passés. Bravo, tu l\'as fait ! 🎉';
  else lead = `${studyMin ? dur(studyMin) + ' d\'étude' : 'Pas d\'étude'} prévue${hobbies.length ? `, et ${hobbies.map(h => esc(h.title.toLowerCase())).join(' & ')} ${hobbies[0].emoji}` : ', et des pauses bien méritées'}. À chaque période, tu choisis ton cours.`;

  const banner = !S.courses.length
    ? `<div class="card cta"><div class="cta-emoji">📚</div><div><h3>Ajoute tes examens</h3><p>Juste le nom du cours et la date de l'examen. Ensuite, à chaque période d'étude, tu choisis le cours et tu notes ce que tu as fait.</p></div><button class="btn primary" data-action="add-course">+ Ajouter un cours</button></div>`
    : !S.hobbies.length
      ? `<div class="card cta soft"><div class="cta-emoji">🐴</div><div><h3>Et tes loisirs ?</h3><p>Cheval, badminton… ajoute-les pour que le planning les respecte. Réussir, c'est aussi souffler.</p></div><button class="btn ghost" data-action="add-hobby">+ Ajouter un loisir</button></div>`
      : '';

  const tip = TIPS[diffDays('2026-01-01', today) % TIPS.length] || TIPS[0];

  return `
  <header class="page-head">
    <div>
      <p class="eyebrow">${isToday ? 'Aujourd\'hui · ' : ''}${longDate(day)}</p>
      <h1>${isToday ? greeting() : 'Programme'}${name && isToday ? `, ${esc(name)}` : ''} <span class="sparkle">✨</span></h1>
      <p class="lead">${lead}</p>
    </div>
    <div class="chips">
      <span class="chip">🔥 ${st} jour${st > 1 ? 's' : ''} de suite</span>
      <span class="chip">⭐ Niveau ${lv.level}</span>
      ${up[0] ? `<span class="chip grad">🎓 ${esc(up[0].name)} · ${jx(up[0].examDate)}</span>` : ''}
    </div>
  </header>
  ${banner}
  <div class="today-grid">
    <section class="card timeline-card">
      <div class="tl-head">
        <div class="day-nav">
          <button class="icon-btn" data-action="day-prev" ${day <= firstDay() ? 'disabled' : ''} aria-label="Jour précédent">‹</button>
          <div class="day-label"><b>${isToday ? 'Aujourd\'hui' : DAYS_LONG[parseKey(day).getDay()]}</b><small>${shortDate(day)}</small></div>
          <button class="icon-btn" data-action="day-next" aria-label="Jour suivant">›</button>
          ${!isToday ? '<button class="btn tiny ghost" data-action="day-today">Aujourd\'hui</button>' : (blocks.some(b => nowMin() >= b.start && nowMin() < b.end) ? '<button class="btn tiny ghost" data-action="scroll-now">⏱ Maintenant</button>' : '')}
        </div>
        ${ring(pct)}
      </div>
      <div class="mini-stats">
        <span>📚 <b>${dur(studiedMin)}</b> / ${dur(studyMin)} étudiées</span>
        <span>✅ <b>${done}/${checkable.length}</b> fait</span>
        ${subjects.length ? `<span class="subj">${subjects.map(c => `<i style="--c:${c.color}">${esc(c.name)}</i>`).join('')}</span>` : ''}
        <button class="link-btn" data-action="day-start" data-day="${day}">🕐 Début ${dayStartOf(day)}${(S.dayStart || {})[day] ? ' (changé)' : ''}</button>
        ${isToday && S.courses.length ? '<button class="link-btn" data-action="log-manual">+ Étude hors planning</button>' : ''}
        <button class="link-btn" data-action="add-once" data-day="${day}">+ Activité ce jour-là</button>
        ${isToday && notifState() === 'default' ? '<button class="link-btn" data-action="notif-on">🔔 Activer les rappels</button>' : ''}
      </div>
      <div class="timeline">${blocks.map(b => blockHTML(b, day)).join('')}</div>
    </section>
    <aside class="side-col">
      ${llamaCard(true)}
      ${examsCard()}
      <section class="card tip"><div class="tip-e">${tip.e}</div><div><p class="eyebrow">Conseil du jour</p><h3>${tip.t}</h3><p>${tip.d}</p></div></section>
    </aside>
  </div>`;
}

function sinceLabel(last) {
  if (!last) return 'pas encore étudié';
  const n = diffDays(last, todayKey());
  return n <= 0 ? 'étudié aujourd\'hui' : n === 1 ? 'étudié hier' : `pas vu depuis ${n} jours`;
}

function examsCard() {
  const up = upcomingExams().slice(0, 4);
  if (!up.length) return '';
  const max = maxCourseHours();
  return `<section class="card exams-card">
    <div class="card-title"><h3>Prochains examens</h3><button class="link-btn" data-action="nav" data-view="courses">Tout voir →</button></div>
    ${up.map(c => { const st = courseStats(c); return `
      <div class="ex-row" style="--c:${c.color}">
        <div class="ex-j"><b>${diffDays(todayKey(), c.examDate)}</b><small>jours</small></div>
        <div class="ex-info"><b>${esc(c.name)}</b><small>${shortDate(c.examDate)} · <b class="hrs">${hours(st.hours)}</b> étudiées</small>
          <div class="pbar"><i style="width:${Math.round(st.hours / max * 100)}%"></i></div></div>
      </div>`; }).join('')}
  </section>`;
}

function viewWeek() {
  const today = todayKey();
  const start = addDays(today, S.ui.week * 7);
  const days = Array.from({ length: 7 }, (_, i) => addDays(start, i));
  const P = getPlan();
  const condensed = blocks => {
    const out = [];
    for (const b of blocks.filter(x => !['break', 'routine', 'sleep'].includes(x.type))) {
      const last = out[out.length - 1];
      const c = blockCourse(b);
      if (last && b.type === 'study' && last.type === 'study' && (last.c && last.c.id) === (c && c.id)) { last.end = b.end; last.n++; continue; }
      out.push({ ...b, c, n: 1 });
    }
    return out;
  };
  const cols = days.map(d => {
    if (d < today) { // jour passé : ce qui a été étudié
      const per = studiedByCourse(pastEntries(d)), tot = sum(per, o => o.min), dt = parseKey(d);
      return `<button class="wcol is-past" data-action="goto-day" data-day="${d}">
        <div class="wcol-head"><span>${DAYS_SHORT[dt.getDay()]}</span><b>${dt.getDate()}</b><small>${tot ? dur(tot) + ' ✓' : 'rien noté'}</small></div>
        <div class="wcol-body">${per.map(o => `<div class="wb t-study" style="--c:${o.c ? o.c.color : TYPE_COLOR.study}"><span>${dur(o.min)}</span><b>📚 ${esc(o.c ? o.c.name : 'Étude')}</b></div>`).join('')}</div>
      </button>`;
    }
    const bl = getDayBlocks(d);
    const study = sum(bl.filter(b => b.type === 'study'), b => b.end - b.start);
    const ex = bl.filter(b => b.type === 'exam');
    const dt = parseKey(d);
    return `<button class="wcol${d === today ? ' is-today' : ''}${ex.length ? ' has-exam' : ''}" data-action="goto-day" data-day="${d}">
      <div class="wcol-head"><span>${DAYS_SHORT[dt.getDay()]}</span><b>${dt.getDate()}</b><small>${study ? dur(study) + ' 📚' : 'repos'}</small></div>
      <div class="wcol-body">${condensed(bl).map(b => {
        const label = b.type === 'study' ? (b.c ? b.c.name : 'Étude') : b.title;
        return `<div class="wb t-${b.type}" style="--c:${b.c ? b.c.color : TYPE_COLOR[b.type]}"><span>${fmt(b.start)}</span><b>${b.emoji || ''} ${esc(label)}${b.n > 1 ? ` <em>×${b.n}</em>` : ''}</b></div>`;
      }).join('')}</div>
    </button>`;
  }).join('');

  const totalStudy = sum(days, d => sum(getDayBlocks(d).filter(b => b.type === 'study'), b => b.end - b.start));
  const list = S.courses.slice().sort((a, b) => a.examDate.localeCompare(b.examDate));
  const max = maxCourseHours();

  return `
  <header class="page-head">
    <div><p class="eyebrow">Ton planning</p><h1>Ta semaine <span class="sparkle">🗓️</span></h1>
    <p class="lead">${shortDate(days[0])} → ${shortDate(days[6])} · ${days[6] < today
      ? `${dur(sum(days, d => sum(pastEntries(d).filter(x => x.type === 'study'), x => x.min)))} étudiées cette semaine-là. Touche un jour pour voir le détail.`
      : `${dur(totalStudy)} de périodes d'étude, autour de tes loisirs et de tes examens. C'est toi qui choisis les cours.`}</p></div>
    <div class="seg">
      <button class="icon-btn" data-action="week-prev" ${start <= firstDay() ? 'disabled' : ''}>‹</button>
      <button class="btn tiny ghost" data-action="week-now">Cette semaine</button>
      <button class="icon-btn" data-action="week-next">›</button>
    </div>
  </header>
  <div class="week-grid">${cols}</div>
  <section class="card">
    <div class="card-title"><h3>Temps étudié par cours</h3><small class="muted">${hours(sum(list, c => courseStats(c).hours))} au total</small></div>
    ${list.length ? list.map(c => {
      const st = courseStats(c), past = c.examDate < today;
      const since = st.last ? diffDays(st.last, today) : null;
      const alert = !past && diffDays(today, c.examDate) <= 10 && (since === null || since >= 4);
      return `<div class="prog-row" style="--c:${c.color}">
        <div class="prog-name"><i></i><div><b>${esc(c.name)}</b><small>${past ? 'Examen passé ✓' : `Examen ${jx(c.examDate)} · ${shortDate(c.examDate)}`}</small></div></div>
        <div class="prog-bar"><i class="d" style="width:${st.hours / max * 100}%"></i></div>
        <div class="prog-txt"><b>${hours(st.hours)}</b><small>${st.sessions} session${st.sessions > 1 ? 's' : ''} · ${sinceLabel(st.last)}</small></div>
        ${alert ? `<div class="prog-warn">👀 Examen dans ${diffDays(today, c.examDate)} jours et ${since === null ? 'pas encore étudié' : `pas vu depuis ${since} jours`} : pense à lui !</div>` : ''}
      </div>`;
    }).join('') : '<p class="muted">Ajoute des cours pour suivre ton temps d\'étude.</p>'}
  </section>
  <p class="foot-note">Le planning couvre jusqu'au ${shortDate(P.end)} ✨</p>`;
}

function viewCourses() {
  const today = todayKey();
  const up = S.courses.filter(c => c.examDate >= today).sort((a, b) => a.examDate.localeCompare(b.examDate));
  const past = S.courses.filter(c => c.examDate < today).sort((a, b) => b.examDate.localeCompare(a.examDate));
  const max = maxCourseHours();
  const card = c => {
    const st = courseStats(c), isPast = c.examDate < today;
    return `<article class="card course${isPast ? ' is-past' : ''}" style="--c:${c.color}">
      <div class="course-top">
        <div class="course-badge">${esc(c.name.trim().charAt(0).toUpperCase())}</div>
        <div class="course-txt"><h3>${esc(c.name)}</h3><p>📅 ${longDate(c.examDate)} · ${c.examTime || '09:00'} · ${dur(+c.examDur || 180)}</p></div>
        <div class="jx">${isPast ? '✓' : jx(c.examDate)}</div>
      </div>
      <div class="course-hours"><b>${hours(st.hours)}</b><span>étudiées · ${st.sessions} session${st.sessions > 1 ? 's' : ''} · ${sinceLabel(st.last)}</span></div>
      <div class="pbar big"><i style="width:${st.hours / max * 100}%"></i></div>
      ${st.entries.length ? `<ul class="journal mini">${st.entries.slice(0, 3).map(e => `<li><span>${shortDate(e.date)} · ${dur(e.min)}</span>${e.note ? esc(e.note) : '<em>sans note</em>'}</li>`).join('')}</ul>` : '<p class="small muted">Aucune session encore. Choisis ce cours lors d\'une période d\'étude.</p>'}
      <div class="row-actions">
        ${isPast ? '' : `<button class="btn tiny ghost" data-action="log-manual" data-id="${c.id}">+ Ajouter du temps</button>`}
        ${st.entries.length ? `<button class="btn tiny ghost" data-action="journal" data-id="${c.id}">Journal (${st.entries.length})</button>` : ''}
        <button class="btn tiny ghost" data-action="edit-course" data-id="${c.id}">Modifier</button>
        <button class="btn tiny danger" data-action="del-course" data-id="${c.id}">Supprimer</button>
      </div>
    </article>`;
  };
  return `
  <header class="page-head">
    <div><p class="eyebrow">Tes cours</p><h1>Examens <span class="sparkle">📚</span></h1>
    <p class="lead">Chaque fois que tu termines une période d'étude, tu choisis le cours et tu notes ce que tu as fait. Ici, tu vois combien de temps tu as passé sur chaque cours.</p></div>
    <button class="btn primary" data-action="add-course">+ Ajouter un cours</button>
  </header>
  ${up.length ? `<div class="exam-strip">${up.map(c => `<div class="strip-item" style="--c:${c.color}"><small>${shortDate(c.examDate)}</small><b>${esc(c.name)}</b><span>${jx(c.examDate)}</span></div>`).join('')}</div>` : ''}
  ${up.length ? `<div class="cards-grid">${up.map(card).join('')}</div>` : `<div class="card empty"><div class="empty-e">🦙📚</div><h3>Aucun examen à venir</h3><p>Ajoute ton premier cours pour générer ton planning de blocus.</p><button class="btn primary" data-action="add-course">+ Ajouter un cours</button></div>`}
  ${past.length ? `<h2 class="section-h">Examens passés 🎉</h2><div class="cards-grid">${past.map(card).join('')}</div>` : ''}`;
}

function viewHobbies() {
  const today = todayKey();
  const card = h => `<article class="card hobby${h.date && h.date < today ? ' is-past' : ''}">
    <div class="hobby-e">${h.emoji}</div>
    <div class="hobby-txt"><h3>${esc(h.name)}</h3><p>${h.date ? `📌 ${longDate(h.date)}` : WEEK_ORDER.filter(d => h.days.includes(d)).map(d => DAYS_SHORT[d]).join(' · ') || 'Aucun jour'}</p><small>🕐 ${h.time} · ${dur(+h.duration)}</small></div>
    <div class="row-actions col">
      <button class="btn tiny ghost" data-action="edit-hobby" data-id="${h.id}">Modifier</button>
      <button class="btn tiny danger" data-action="del-hobby" data-id="${h.id}">Supprimer</button>
    </div>
  </article>`;
  const weekly = S.hobbies.filter(h => !h.date);
  const once = S.hobbies.filter(h => h.date && h.date >= today).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time));
  const past = S.hobbies.filter(h => h.date && h.date < today).sort((a, b) => b.date.localeCompare(a.date));
  const group = (title, list) => list.length ? `<h2 class="section-h">${title}</h2><div class="cards-grid">${list.map(card).join('')}</div>` : '';
  return `
  <header class="page-head">
    <div><p class="eyebrow">Ton équilibre</p><h1>Loisirs <span class="sparkle">💖</span></h1>
    <p class="lead">Ce sont des moments sacrés : le planning s'organise autour d'eux. Chaque loisir fait le bonheur de ${esc(S.profile.llamaName || 'ton lama')} 🦙</p></div>
    <button class="btn primary" data-action="add-hobby">+ Ajouter un loisir</button>
  </header>
  ${S.hobbies.length ? group('Chaque semaine 🔁', weekly) + group('Une seule fois 📌', once) + group('Déjà passé', past) : `<div class="card empty"><div class="empty-e">🐴🏸</div><h3>Pas encore de loisir</h3><p>Cheval, badminton, danse, piscine… choisis tes jours et tes heures.</p><button class="btn primary" data-action="add-hobby">+ Ajouter un loisir</button></div>`}`;
}

function viewLlama() {
  const lv = levelInfo(), L = S.llama;
  const logs = Object.values(S.log);
  const studyH = sum(logs.filter(e => e.type === 'study'), e => e.min) / 60;
  const sessions = logs.filter(e => e.type === 'study').length;
  const hob = logs.filter(e => e.type === 'hobby').length;
  const exams = logs.filter(e => e.type === 'exam').length;
  const next = ACCESSORIES.find(a => a.lvl > lv.level);
  return `
  <header class="page-head">
    <div><p class="eyebrow">Ton compagnon de blocus</p><h1>${esc(S.profile.llamaName || 'Lulu')} <span class="sparkle">🦙</span></h1>
    <p class="lead">Il vit au rythme de ta journée : il étudie quand tu étudies, se détend pendant tes loisirs et dort la nuit. Chaque bloc coché le fait grandir.</p></div>
  </header>
  <div class="llama-grid">
    ${llamaCard(false)}
    <div class="side-col">
      <section class="card">
        <div class="card-title"><h3>Dressing</h3><small class="muted">${next ? `Prochain : ${next.emoji} au niveau ${next.lvl}` : 'Tout est débloqué 👑'}</small></div>
        <div class="wardrobe">${ACCESSORIES.map(a => {
          const un = lv.level >= a.lvl, on = L.equipped.includes(a.id);
          return `<button class="acc${on ? ' on' : ''}${un ? '' : ' locked'}" data-action="equip" data-id="${a.id}" ${un ? '' : 'disabled'}>
            <span class="acc-e">${un ? a.emoji : '🔒'}</span><b>${a.name}</b><small>${un ? (on ? 'Porté ✓' : 'Porter') : `Niveau ${a.lvl}`}</small></button>`;
        }).join('')}</div>
      </section>
      <section class="card">
        <div class="card-title"><h3>Vos exploits</h3></div>
        <div class="kpis">
          <div class="kpi"><b>${hours(studyH)}</b><small>étudiées</small></div>
          <div class="kpi"><b>${sessions}</b><small>sessions</small></div>
          <div class="kpi"><b>${streak()}🔥</b><small>jours de suite</small></div>
          <div class="kpi"><b>${hob}</b><small>loisirs</small></div>
          <div class="kpi"><b>${exams}</b><small>examens passés</small></div>
          <div class="kpi"><b>${lv.xp}</b><small>XP total</small></div>
        </div>
      </section>
      <section class="card how">
        <h3>Comment faire vivre ${esc(S.profile.llamaName || 'Lulu')} ?</h3>
        <ul>
          <li><b>🧠 Savoir</b> monte avec chaque session d'étude cochée.</li>
          <li><b>💖 Joie</b> monte avec tes loisirs et tes moments de détente.</li>
          <li><b>⚡ Énergie</b> remonte avec les pauses, les repas et le sommeil.</li>
          <li>Les jauges baissent doucement avec le temps : l'équilibre est la clé !</li>
          <li>Clique sur lui pour un câlin 💕</li>
        </ul>
      </section>
    </div>
  </div>`;
}

function viewSettings() {
  const p = S.profile;
  const f = (k, label, type = 'time', extra = '') => `<label>${label}<input type="${type}" name="${k}" value="${esc(p[k])}" ${extra}></label>`;
  return `
  <header class="page-head">
    <div><p class="eyebrow">Personnalisation</p><h1>Réglages <span class="sparkle">⚙️</span></h1>
    <p class="lead">Adapte le planning à ton rythme. Tout est enregistré automatiquement sur cet appareil.</p></div>
  </header>
  <form id="settingsForm" class="settings" onsubmit="return false">
    <section class="card">
      <h3>👋 Vous deux</h3>
      <div class="fgrid">${f('name', 'Ton prénom', 'text', 'maxlength="30"')}${f('llamaName', 'Nom du lama', 'text', 'maxlength="20"')}</div>
    </section>
    <section class="card">
      <h3>🕐 Ta journée type</h3>
      <div class="fgrid">
        ${f('wake', 'Réveil')}${f('studyStart', 'Début de l\'étude')}${f('studyEnd', 'Fin de l\'étude')}${f('sleep', 'Coucher')}
        ${f('lunch', 'Dîner (midi)')}${f('lunchDur', 'Durée du dîner (min)', 'number', 'min="20" max="120" step="5"')}${f('dinner', 'Souper')}
      </div>
    </section>
    <section class="card">
      <h3>🍅 Sessions d'étude</h3>
      <div class="fgrid">
        ${f('sessionMin', 'Durée d\'une session (min)', 'number', 'min="20" max="120" step="5"')}
        ${f('breakMin', 'Petite pause (min)', 'number', 'min="5" max="30" step="5"')}
        ${f('longBreakMin', 'Grande pause toutes les 3 sessions (min)', 'number', 'min="10" max="60" step="5"')}
        ${f('maxStudyHours', 'Maximum d\'étude par jour (h)', 'number', 'min="1" max="12" step="0.5"')}
      </div>
    </section>
    <section class="card">
      <h3>🌸 Repos hebdomadaire</h3>
      <div class="fgrid">
        <label>Jour de repos<select name="restDay">
          <option value="-1" ${String(p.restDay) === '-1' ? 'selected' : ''}>Aucun</option>
          ${WEEK_ORDER.map(d => `<option value="${d}" ${String(p.restDay) === String(d) ? 'selected' : ''}>${DAYS_LONG[d]}</option>`).join('')}
        </select></label>
        ${f('restFrom', 'Repos à partir de')}
      </div>
      <p class="hint">Une demi-journée off par semaine aide à tenir sur la durée du blocus.</p>
      <h3 style="margin-top:22px">🎈 Jours off</h3>
      <div class="off-add"><input type="date" id="offDate" min="${todayKey()}"><button type="button" class="btn ghost" data-action="add-off">+ Ajouter</button></div>
      <div class="off-list">${(p.daysOff || []).slice().sort().map(d => `<span class="off-chip">${longDate(d)}<button type="button" data-action="del-off" data-day="${d}" aria-label="Retirer">✕</button></span>`).join('') || '<span class="muted">Aucun jour off (Noël, anniversaire, Nouvel An…)</span>'}</div>
    </section>
    ${notifCard()}
    <section class="card">
      <h3>💾 Données</h3>
      <p class="hint">Tes données restent sur cet appareil. Fais une sauvegarde pour les transférer sur un autre.</p>
      <div class="row-actions">
        <button type="button" class="btn ghost" data-action="export">⬇️ Exporter</button>
        <label class="btn ghost file-btn">⬆️ Importer<input type="file" accept="application/json" id="importFile" hidden></label>
        <button type="button" class="btn danger" data-action="reset">Tout effacer</button>
      </div>
    </section>
  </form>`;
}

const VIEWS = { today: viewToday, week: viewWeek, courses: viewCourses, hobbies: viewHobbies, llama: viewLlama, settings: viewSettings };

function render() {
  if (!VIEWS[S.ui.view]) S.ui.view = 'today';
  renderNav();
  $('#view').innerHTML = `<div class="page page-${S.ui.view}">${VIEWS[S.ui.view]()}</div>`;
}

/* =========================================================
   Modales & formulaires
   ========================================================= */
function openModal(html) {
  const m = $('#modal');
  m.innerHTML = `<div class="modal" role="dialog" aria-modal="true">${html}</div>`;
  m.classList.remove('hidden');
  setTimeout(() => { const i = m.querySelector('textarea, input:not([type=hidden]):not([type=radio]):not([type=checkbox])'); if (i) i.focus(); }, 50);
}
function closeModal() { const m = $('#modal'); m.classList.add('hidden'); m.innerHTML = ''; }
const modalOpen = () => !$('#modal').classList.contains('hidden');

function courseForm(c) {
  const v = c || { name: '', examDate: addDays(todayKey(), 21), examTime: '09:00', examDur: 180, difficulty: 3, hours: '', color: COLORS[S.courses.length % COLORS.length] };
  openModal(`<form id="courseForm" class="form" data-id="${c ? c.id : ''}">
    <div class="modal-head"><h2>${c ? 'Modifier le cours' : 'Nouveau cours'} 📚</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="Fermer">✕</button></div>
    <label>Nom du cours<input name="name" required maxlength="40" placeholder="Ex : Biologie cellulaire" value="${esc(v.name)}"></label>
    <div class="fgrid three">
      <label>Date d'examen<input type="date" name="examDate" required value="${v.examDate}"></label>
      <label>Heure<input type="time" name="examTime" value="${v.examTime || '09:00'}"></label>
      <label>Durée (min)<input type="number" name="examDur" min="30" max="480" step="15" value="${v.examDur || 180}"></label>
    </div>
    <fieldset><legend>Couleur</legend><div class="swatches">${COLORS.map(col => `<label><input type="radio" name="color" value="${col}" ${v.color === col ? 'checked' : ''}><span style="--c:${col}"></span></label>`).join('')}</div></fieldset>
    <div class="form-actions"><button type="button" class="btn ghost" data-action="close-modal">Annuler</button><button class="btn primary" type="submit">Enregistrer</button></div>
  </form>`);
}

function hobbyForm(h, day) {
  const v = h || { name: '', emoji: day ? '✨' : '🐴', days: day ? [] : [3], date: day || null, time: '17:00', duration: 90 };
  openModal(`<form id="hobbyForm" class="form" data-id="${h ? h.id : ''}">
    <div class="modal-head"><h2>${h ? 'Modifier l\'activité' : 'Nouvelle activité'} 💖</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="Fermer">✕</button></div>
    <label>Nom de l'activité<input name="name" required maxlength="30" placeholder="Ex : Cheval, anniversaire, dentiste…" value="${esc(v.name)}"></label>
    <fieldset><legend>Icône</legend><div class="emoji-pick">${HOBBY_EMOJIS.map(e => `<label><input type="radio" name="emoji" value="${e}" ${v.emoji === e ? 'checked' : ''}><span>${e}</span></label>`).join('')}</div></fieldset>
    <fieldset><legend>Quand ?</legend><div class="freq-pick">
      <label><input type="radio" name="freq" value="week" ${v.date ? '' : 'checked'}><span>🔁 Chaque semaine</span></label>
      <label><input type="radio" name="freq" value="once" ${v.date ? 'checked' : ''}><span>📌 Une seule fois</span></label>
    </div></fieldset>
    <label class="f-once${v.date ? '' : ' hidden'}">Date<input type="date" name="date" value="${v.date || todayKey()}"></label>
    <fieldset class="f-week${v.date ? ' hidden' : ''}"><legend>Quels jours ?</legend><div class="days-pick">${WEEK_ORDER.map(d => `<label><input type="checkbox" name="days" value="${d}" ${v.days.includes(d) ? 'checked' : ''}><span>${DAYS_SHORT[d]}</span></label>`).join('')}</div></fieldset>
    <div class="fgrid">
      <label>Heure de début<input type="time" name="time" required value="${v.time}"></label>
      <label>Durée (min)<input type="number" name="duration" min="15" max="900" step="5" required value="${v.duration}"></label>
    </div>
    <div class="form-actions"><button type="button" class="btn ghost" data-action="close-modal">Annuler</button><button class="btn primary" type="submit">Enregistrer</button></div>
  </form>`);
}

function onboarding() {
  openModal(`<form id="onboardForm" class="form onboard">
    <div class="onboard-llama">${llamaSVG({ mood: 'happy', equipped: ['bow'] })}</div>
    <h2>Bienvenue dans ton blocus ✨</h2>
    <p class="muted">Je suis ton lama de révision. On va organiser tes journées ensemble : étude, pauses et loisirs. Comment tu t'appelles ?</p>
    <label>Ton prénom<input name="name" required maxlength="30" placeholder="Ton prénom"></label>
    <label>Et moi, tu m'appelles comment ?<input name="llamaName" required maxlength="20" value="Lulu"></label>
    <div class="form-actions"><button class="btn primary wide" type="submit">C'est parti 🦙</button></div>
  </form>`);
}

/* =========================================================
   Actions
   ========================================================= */
function toast(msg, type = '') {
  const t = document.createElement('div');
  t.className = `toast ${type}`; t.innerHTML = msg;
  $('#toasts').appendChild(t);
  setTimeout(() => t.classList.add('out'), 2600);
  setTimeout(() => t.remove(), 3100);
}
function confetti(n = 90) {
  const box = document.createElement('div'); box.className = 'confetti';
  const cols = ['#ff6fae', '#5b8cff', '#b07cff', '#ffc94d', '#8fb2ff', '#ff9cc7'];
  for (let i = 0; i < n; i++) {
    const s = document.createElement('i');
    s.style.left = Math.random() * 100 + '%';
    s.style.background = cols[i % cols.length];
    s.style.animationDelay = Math.random() * 0.6 + 's';
    s.style.animationDuration = 2 + Math.random() * 1.6 + 's';
    s.style.setProperty('--r', (Math.random() * 720 - 360) + 'deg');
    s.style.setProperty('--x', (Math.random() * 200 - 100) + 'px');
    box.appendChild(s);
  }
  document.body.appendChild(box);
  setTimeout(() => box.remove(), 4500);
}
// Les téléphones n'autorisent le son qu'après un premier appui sur l'écran : on garde donc le même contexte audio
let AUDIO = null;
function wakeAudio() {
  try {
    AUDIO = AUDIO || new (window.AudioContext || window.webkitAudioContext)();
    if (AUDIO.state !== 'running') AUDIO.resume().catch(() => {});
  } catch (e) { /* pas de son, pas grave */ }
}
document.addEventListener('click', wakeAudio);

/* ---------- Notifications ---------- */
const isIOS = () => /iPhone|iPad|iPod/.test(navigator.userAgent || '') || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
// 'on' | 'off' (coupées dans l'app) | 'default' (à autoriser) | 'denied' (refusées) | 'ios' (à installer d'abord) | 'none'
function notifState() {
  if (!('Notification' in window)) return isIOS() ? 'ios' : 'none';
  if (Notification.permission === 'denied') return 'denied';
  if (Notification.permission !== 'granted') return 'default';
  return S.profile.notifs === false ? 'off' : 'on';
}
async function notify(title, body, tag) {
  if (notifState() !== 'on') return false;
  const opt = { body, icon: 'icon-192.png', tag, renotify: true, vibrate: [150, 80, 150], lang: 'fr' };
  try { // Android et iPhone n'acceptent que les notifications envoyées par le service worker
    const reg = 'serviceWorker' in navigator && location.protocol.startsWith('http') && await navigator.serviceWorker.getRegistration();
    if (reg && reg.active) { await reg.showNotification(title, opt); return true; }
  } catch (e) { console.warn(e); }
  try { new Notification(title, { body, icon: 'icon-192.png', tag }); return true; } catch (e) { console.warn(e); return false; }
}
async function enableNotifs() {
  S.profile.notifs = true; save();
  if (notifState() === 'default') { try { await Notification.requestPermission(); } catch (e) { console.warn(e); } }
  render();
  const st = notifState();
  if (st === 'on') testNotif();
  else toast(st === 'denied' ? '🔕 Notifications refusées : regarde dans Réglages comment les réactiver' : 'Notifications pas encore autorisées');
}
async function testNotif() {
  const ok = await notify('Ça marche ! 🦙', `${S.profile.llamaName || 'Lulu'} te préviendra pour l'étude, les pauses et les loisirs.`, 'test');
  toast(ok ? '🔔 Notification envoyée' : '😕 Le téléphone a refusé la notification');
}
function notifCard() {
  const st = notifState();
  const body = {
    on: '<p class="hint">✅ Activées : début des sessions, pauses, repas, loisirs (15 min avant) et fin du mode focus.</p><div class="row-actions"><button type="button" class="btn ghost" data-action="notif-test">Tester</button><button type="button" class="btn ghost" data-action="notif-off">Couper</button></div>',
    off: '<p class="hint">Les rappels sont coupés.</p><div class="row-actions"><button type="button" class="btn primary" data-action="notif-on">Activer les rappels</button></div>',
    default: '<p class="hint">Un rappel au début des sessions, des pauses et des loisirs.</p><div class="row-actions"><button type="button" class="btn primary" data-action="notif-on">Activer les rappels</button></div>',
    denied: '<p class="hint">🔕 Les notifications sont bloquées pour cette app. Réactive-les dans les réglages du téléphone (Notifications → Lama Planner) ou dans ceux du navigateur, puis rouvre l\'app.</p>',
    ios: '<p class="hint">Sur iPhone, il faut d\'abord installer l\'app : dans Safari, Partager → <b>Sur l\'écran d\'accueil</b>, puis ouvre-la depuis l\'icône (iOS 16.4 minimum).</p>',
    none: '<p class="hint">Ce navigateur ne permet pas les notifications.</p>',
  }[st];
  return `<section class="card"><h3>🔔 Rappels</h3>${body}<p class="hint">⚠️ L'app doit rester ouverte : si elle est fermée ou si le téléphone est verrouillé, le rappel peut ne pas arriver. En mode focus, l'écran reste allumé pour ça.</p></section>`;
}
const REMIND = {
  study: b => ['C\'est l\'heure d\'étudier 📚', blockCourse(b) ? `${blockCourse(b).name}, jusqu'à ${fmt(b.end)}` : `Choisis ton cours, jusqu'à ${fmt(b.end)}`],
  break: b => [`${b.title} ${b.emoji}`, `${b.sub} · reprise vers ${fmt(b.end)}`],
  meal: b => [`${b.title} ${b.emoji}`, b.sub],
  hobby: b => [`${b.title} à ${fmt(b.start)} ${b.emoji}`, 'Prépare-toi, c\'est ton moment !'],
  calm: b => [`Prépare-toi pour ton examen 🎓`, b.sub],
  sleep: b => [`${b.title} ${b.emoji}`, b.sub],
};
function checkReminders() {
  if (notifState() !== 'on') return;
  const day = todayKey(), m = nowMin();
  for (const b of getDayBlocks(day)) {
    const make = REMIND[b.type]; if (!make || S.log[b.id]) continue;
    const at = b.start - (['hobby', 'calm'].includes(b.type) ? 15 : 0);
    if (m < at || m > at + 4) continue;
    if (S.timer && ['study', 'break'].includes(b.type)) continue; // le minuteur s'en charge
    const seen = S.notified && S.notified.day === day ? S.notified.ids : [];
    if (seen.includes(b.id)) continue;
    S.notified = { day, ids: [...seen, b.id] }; save();
    const [t, d] = make(b);
    notify(t, d, 'rappel');
    if (document.visibilityState === 'visible') { chime(); toast(`🔔 <b>${esc(t)}</b>`); }
  }
}

/* ---------- Écran allumé pendant le mode focus ---------- */
let WAKE = null;
async function keepAwake(on) {
  try {
    if (!on) { const w = WAKE; WAKE = null; if (w) await w.release(); return; }
    if (!('wakeLock' in navigator) || (WAKE && !WAKE.released)) return;
    WAKE = await navigator.wakeLock.request('screen');
    if (!S.timer) keepAwake(false);
  } catch (e) { /* batterie faible ou non supporté */ }
}

function chime() {
  wakeAudio();
  try {
    const ctx = AUDIO;
    [659, 784, 988].forEach((f, i) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = f;
      g.gain.setValueAtTime(0.0001, ctx.currentTime + i * 0.18);
      g.gain.exponentialRampToValueAtTime(0.25, ctx.currentTime + i * 0.18 + 0.02);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + i * 0.18 + 0.5);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + i * 0.18); o.stop(ctx.currentTime + i * 0.18 + 0.55);
    });
  } catch (e) { /* pas de son, pas grave */ }
}

/* ---------- Journal : ajouter / retirer ---------- */
function addLog(id, entry, label, emoji = '✅') {
  const before = levelInfo().level;
  const r = rewardFor({ type: entry.type, start: 0, end: entry.min });
  S.log[id] = { ...entry, r, at: Date.now() };
  applyStats(r, 1);
  const parts = [`+${r.xp} XP`];
  if (r.knowledge > 0) parts.push(`🧠 +${r.knowledge}`);
  if (r.joy > 0) parts.push(`💖 +${r.joy}`);
  if (r.energy > 0) parts.push(`⚡ +${r.energy}`);
  save(); render();
  const after = levelInfo().level;
  if (after > before) {
    const acc = ACCESSORIES.find(a => a.lvl === after);
    confetti(140); chime();
    toast(`🎉 <b>${esc(S.profile.llamaName)} passe au niveau ${after} !</b>${acc ? ` Nouvel accessoire : ${acc.emoji} ${acc.name}` : ''}`, 'big');
    return;
  }
  toast(`${emoji} <b>${esc(label)}</b> · ${parts.join(' · ')}`);
  const bl = getDayBlocks(entry.date).filter(x => CHECKABLE.has(x.type));
  if (bl.length && bl.every(x => S.log[x.id])) { confetti(120); toast('🌟 <b>Journée parfaite !</b> Ton lama est tellement fier de toi', 'big'); }
}
function removeLog(id) {
  const e = S.log[id]; if (!e) return;
  applyStats(e.r || {}, -1);
  delete S.log[id];
  save(); render();
}

function toggleBlock(id) {
  const b = findBlock(id);
  if (!b) return;
  const day = id.split('|')[0];
  if (day > todayKey()) return;
  if (S.log[id]) {
    removeLog(id);
    if (b.type === 'study' && b.end - b.start < b.base) { setExtra(b, 0); save(); render(); }
    return;
  }
  if (b.type === 'study') { S.courses.length ? studyForm(id, 'log') : courseForm(); return; }
  addLog(id, { date: day, type: b.type, courseId: b.courseId || null, min: b.end - b.start }, b.title, b.emoji);
}

/* ---------- Choisir le cours / noter ce qu'on a étudié ---------- */
function coursePicker(selected, day) {
  const sug = suggestions(day), top = sug.slice(0, 2).map(c => c.id);
  let list = [...sug, ...S.courses.filter(c => !sug.includes(c) && c.examDate >= day)];
  if (!list.length) list = S.courses.slice();
  return `<div class="course-pick">${list.map(c => `<label><input type="radio" name="courseId" value="${c.id}" ${selected === c.id ? 'checked' : ''} required><span style="--c:${c.color}"><b>${esc(c.name)}</b><small>${c.examDate >= day ? jx(c.examDate) + ' · ' : ''}${hours(courseStats(c).hours)} étudiées${top.includes(c.id) ? ' · <em>⭐ suggéré</em>' : ''}</small></span></label>`).join('')}</div>`;
}
function studyForm(id, mode, minutes) {
  const b = findBlock(id); if (!b) return;
  const day = id.split('|')[0];
  const sel = (S.pick || {})[id] || null;
  const going = day === todayKey() && nowMin() >= b.start + 5 && nowMin() < b.end; // cochée avant la fin prévue
  const len = minutes || (going ? Math.max(5, Math.round((nowMin() - b.start) / 5) * 5) : b.end - b.start);
  const titles = { pick: 'Quel cours pour cette période ? 📚', focus: 'Quel cours tu étudies ? 📚', log: 'Qu\'as-tu étudié ? ✍️' };
  const btn = { pick: 'Choisir', focus: 'Lancer le focus ▶', log: 'Enregistrer ✓' };
  openModal(`<form id="studyForm" class="form" data-id="${id}" data-mode="${mode}">
    <div class="modal-head"><h2>${titles[mode]}</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="Fermer">✕</button></div>
    <p class="muted">${b.sub && b.sub.startsWith('Veille') ? `🔥 ${esc(b.sub)} · ` : ''}${fmt(b.start)} – ${fmt(b.end)}, ${longDate(day)}</p>
    <fieldset><legend>Cours</legend>${coursePicker(sel, day)}</fieldset>
    ${mode === 'log' ? `
      ${day === todayKey() ? `<div class="ext-row"><span>Chapitre pas fini ?</span>${[10, 15, 30].map(m => `<button type="button" class="btn tiny ghost" data-action="extend" data-id="${id}" data-min="${m}" ${minutes ? `data-resume="${minutes}"` : ''}>+${m} min</button>`).join('')}</div>` : ''}
      <label>Ce que tu as fait <small class="muted">(optionnel)</small><textarea name="note" rows="3" maxlength="200" placeholder="Ex : chapitre 3, fiches sur l'aphasie de Broca, exercices p. 40…"></textarea></label>
      <label>Temps réellement étudié (min)<input type="number" name="min" min="5" max="600" step="5" value="${len}" required></label>` : ''}
    <div class="form-actions"><button type="button" class="btn ghost" data-action="close-modal">Annuler</button><button class="btn primary" type="submit">${btn[mode]}</button></div>
  </form>`);
}
function manualForm(cid, date) {
  const today = todayKey();
  openModal(`<form id="manualForm" class="form">
    <div class="modal-head"><h2>Ajouter du temps d'étude ✍️</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="Fermer">✕</button></div>
    <p class="muted">Tu as étudié en dehors du planning ? Note-le ici, il sera compté.</p>
    <fieldset><legend>Cours</legend>${coursePicker(cid || null, today)}</fieldset>
    <label>Ce que tu as fait <small class="muted">(optionnel)</small><textarea name="note" rows="3" maxlength="200" placeholder="Ex : relu les fiches du chapitre 2"></textarea></label>
    <div class="fgrid">
      <label>Date<input type="date" name="date" max="${today}" value="${date || today}" required></label>
      <label>Durée (min)<input type="number" name="min" min="5" max="600" step="5" value="60" required></label>
    </div>
    <div class="form-actions"><button type="button" class="btn ghost" data-action="close-modal">Annuler</button><button class="btn primary" type="submit">Ajouter ✓</button></div>
  </form>`);
}
function journalModal(cid) {
  const c = course(cid); if (!c) return;
  const st = courseStats(c);
  openModal(`<div class="form">
    <div class="modal-head"><h2>Journal · ${esc(c.name)}</h2><button type="button" class="icon-btn" data-action="close-modal" aria-label="Fermer">✕</button></div>
    <p class="muted"><b>${hours(st.hours)}</b> étudiées en ${st.sessions} session${st.sessions > 1 ? 's' : ''} · examen ${jx(c.examDate).toLowerCase()} (${shortDate(c.examDate)})</p>
    <ul class="journal">${st.entries.map(e => `<li style="--c:${c.color}"><div><span>${longDate(e.date)} · ${dur(e.min)}${e.manual ? ' · hors planning' : ''}</span>${e.note ? esc(e.note) : '<em>sans note</em>'}</div>
      <button class="icon-btn" data-action="del-entry" data-id="${esc(e.id)}" data-course="${c.id}" aria-label="Supprimer">🗑</button></li>`).join('')}</ul>
    <div class="form-actions"><button type="button" class="btn ghost" data-action="log-manual" data-id="${c.id}">+ Ajouter du temps</button><button type="button" class="btn primary" data-action="close-modal">Fermer</button></div>
  </div>`);
}

/* ---------- Câlin au lama ---------- */
const PET_LINES = ['Hihi, ça chatouille ! 💕', 'Encore un câlin ! 🥰', 'Je t\'aime fort 💖', 'Merci, ça me redonne la pêche ✨',
  'Câlin de lama, le meilleur 🦙💞', 'Tu vas tout réussir, je le sais 💪', 'Ronron… euh, je suis un lama 😳'];
function petLlama(wrap) {
  const svg = wrap.querySelector('.llama');
  // Web Animations API : fonctionne même si les animations CSS sont réduites par le système
  if (svg && svg.animate) {
    svg.animate([
      { transform: 'translateY(0) scale(1, 1)' },
      { transform: 'translateY(3px) scale(1.08, .9)', offset: .18 },
      { transform: 'translateY(-22px) scale(.95, 1.07)', offset: .45 },
      { transform: 'translateY(0) scale(1.06, .94)', offset: .72 },
      { transform: 'translateY(0) scale(1, 1)' },
    ], { duration: 700, easing: 'ease-out' });
  }
  wrap.classList.add('happy');
  clearTimeout(wrap._happy);
  wrap._happy = setTimeout(() => wrap.classList.remove('happy'), 1600);

  const scene = wrap.closest('.scene') || wrap;
  const box = scene.getBoundingClientRect(), r = wrap.getBoundingClientRect();
  const hearts = ['💖', '💕', '🩷', '💙', '✨', '💗'];
  for (let i = 0; i < 7; i++) {
    const h = document.createElement('span');
    h.className = 'heart-pop';
    h.textContent = hearts[Math.floor(Math.random() * hearts.length)];
    h.style.left = (r.left - box.left + r.width * (0.3 + Math.random() * 0.4)) + 'px';
    h.style.top = (r.top - box.top + r.height * 0.25) + 'px';
    h.style.fontSize = (18 + Math.random() * 14) + 'px';
    scene.appendChild(h);
    const dx = (Math.random() - 0.5) * 140, dy = -(70 + Math.random() * 70);
    const a = h.animate([
      { transform: 'translate(-50%, 0) scale(.3)', opacity: 0 },
      { transform: `translate(calc(-50% + ${dx * 0.4}px), ${dy * 0.4}px) scale(1.1)`, opacity: 1, offset: .3 },
      { transform: `translate(calc(-50% + ${dx}px), ${dy}px) scale(.8)`, opacity: 0 },
    ], { duration: 1100 + Math.random() * 500, delay: i * 60, easing: 'ease-out', fill: 'both' });
    a.onfinish = () => h.remove();
  }

  const bubble = scene.querySelector('.bubble');
  if (bubble) {
    bubble.textContent = PET_LINES[Math.floor(Math.random() * PET_LINES.length)];
    bubble.animate([{ transform: 'scale(.9)', opacity: .4 }, { transform: 'scale(1.04)', opacity: 1, offset: .6 }, { transform: 'scale(1)' }], { duration: 400, easing: 'ease-out' });
  }

  const now = Date.now();
  if (!S.llama.lastPet || now - S.llama.lastPet > 60000) {
    S.llama.joy = clamp(S.llama.joy + 3); S.llama.pets = (S.llama.pets || 0) + 1; S.llama.lastPet = now; save();
    toast(`💖 ${esc(S.profile.llamaName || 'Lulu')} adore les câlins · Joie +3`);
  }
}

/* ---------- Mode focus ---------- */
function startFocus(id) {
  const b = findBlock(id); if (!b) return;
  if (!(S.pick || {})[id]) { S.courses.length ? studyForm(id, 'focus') : courseForm(); return; }
  beginFocus(id);
}
function beginFocus(id) {
  const b = findBlock(id); if (!b) return;
  const total = (b.end - b.start) * 60;
  S.timer = { id, total, endAt: Date.now() + total * 1000, paused: false, left: total, idx: b.idx, before: b.end - b.start - b.base, live: nowMin() >= b.start - 15 && nowMin() <= b.end + 60 };
  if (nowMin() > b.start + 3 && setEnd(id, nowMin() + total / 60)) tellEnd(false); // commencée en retard
  save(); renderFocus(); render();
  if (notifState() === 'default') { try { const r = Notification.requestPermission(); if (r && r.catch) r.catch(() => {}); } catch (e) { /* ancien navigateur */ } }
}
// +10 / +15 / +30 min : pendant le minuteur, ou juste après sa fin (studied = minutes déjà faites)
function extendSession(id, add, studied) {
  const T = S.timer && S.timer.id === id ? S.timer : null;
  const b = findBlock(id); if (!b) return;
  const running = T || studied;
  const realEnd = running && id.startsWith(todayKey()) ? nowMin() + Math.round((T ? timeLeft() : 0) / 60) : 0;
  const got = extendBlock(id, add, realEnd);
  if (!got) return;
  if (T) {
    if (T.paused) T.left += got * 60; else T.endAt += got * 60000;
    T.total += got * 60;
    save(); renderFocus();
  } else {
    closeModal();
    if (studied) {
      S.timer = { id, total: (studied + got) * 60, endAt: Date.now() + got * 60000, paused: false, left: got * 60 };
      save(); renderFocus(); render();
    }
  }
}
function renderFocus() {
  const el = $('#focus'), T = S.timer;
  keepAwake(!!T);
  if (!T) { el.classList.add('hidden'); el.innerHTML = ''; return; }
  const b = findBlock(T.id);
  if (!b) { S.timer = null; save(); el.classList.add('hidden'); return; }
  const c = blockCourse(b);
  const q = QUOTES[Math.floor(Math.random() * QUOTES.length)];
  el.innerHTML = `<div class="focus-inner" style="--c:${c ? c.color : '#ff6fae'}">
    <button class="icon-btn focus-close" data-action="timer-quit" aria-label="Quitter">✕</button>
    <p class="eyebrow">Mode focus · ${fmt(b.start)} – ${fmt(b.end)}</p>
    <h2>${esc(c ? c.name : b.title)}</h2>
    <p class="focus-sub">Un seul objectif, téléphone loin. À la fin, tu noteras ce que tu as fait ✍️</p>
    <div class="ring-big">
      <svg viewBox="0 0 220 220"><defs><linearGradient id="fg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ff6fae"/><stop offset="1" stop-color="#5b8cff"/></linearGradient></defs>
      <circle cx="110" cy="110" r="96" class="trk"/><circle cx="110" cy="110" r="96" class="val" id="fRing" stroke-dasharray="603.2" stroke-dashoffset="0"/></svg>
      <div class="ring-time"><b id="fTime">--:--</b><small id="fState">concentration</small></div>
    </div>
    <div class="focus-llama">${llamaSVG({ mood: 'happy', equipped: S.llama.equipped.includes('glasses') ? S.llama.equipped : [...S.llama.equipped, 'glasses'] })}<div class="bubble">${q}</div></div>
    <div class="focus-actions">
      <button class="btn ghost" data-action="timer-pause" id="fPause">${T.paused ? '▶ Reprendre' : '⏸ Pause'}</button>
      <button class="btn primary" data-action="timer-done">J'ai fini ✓</button>
    </div>
    <div class="ext-row center"><span>Finir le chapitre :</span>${[10, 15, 30].map(m => `<button class="btn tiny ghost" data-action="extend" data-id="${T.id}" data-min="${m}">+${m} min</button>`).join('')}</div>
  </div>`;
  el.classList.remove('hidden');
  updateFocus();
}
function timeLeft() { const T = S.timer; return T.paused ? T.left : Math.max(0, Math.round((T.endAt - Date.now()) / 1000)); }
function updateFocus() {
  const T = S.timer; if (!T) return;
  const left = timeLeft();
  const t = $('#fTime'), r = $('#fRing'), st = $('#fState');
  if (t) t.textContent = `${pad(Math.floor(left / 60))}:${pad(left % 60)}`;
  if (r) r.setAttribute('stroke-dashoffset', String(603.2 * (1 - left / T.total)));
  if (st) st.textContent = T.paused ? 'en pause' : 'concentration';
  document.title = `${pad(Math.floor(left / 60))}:${pad(left % 60)} · Lama Planner`;
  if (left <= 0 && !T.paused) finishFocus(true);
}
function finishFocus(auto) {
  const T = S.timer; if (!T) return;
  const studied = Math.max(5, Math.round((T.total - timeLeft()) / 60 / 5) * 5);
  const was = findBlock(T.id), wasEnd = was ? was.end : 0;
  S.timer = null;
  if (was && !(nowMin() >= wasEnd && nowMin() <= wasEnd + 3) && setEnd(T.id, nowMin(), T.live)) tellEnd(findBlock(T.id).end < wasEnd);
  save();
  document.title = 'Lama Planner · Blocus';
  renderFocus(); render();
  if (!S.log[T.id]) studyForm(T.id, 'log', studied);
  chime(); confetti(60);
  if (auto) notify('Session terminée ! 🦙', 'Bravo ! Prends ta pause, ou prolonge si ton chapitre n\'est pas fini.', 'focus');
}

/* ---------- Délégation d'événements ---------- */
document.addEventListener('click', e => {
  const el = e.target.closest('[data-action]');
  if (!el) {
    if (e.target.id === 'modal') closeModal();
    return;
  }
  const a = el.dataset.action, id = el.dataset.id;
  switch (a) {
    case 'nav': S.ui.view = el.dataset.view; if (S.ui.view === 'week') S.ui.week = 0; save(); render(); window.scrollTo({ top: 0, behavior: 'smooth' }); break;
    case 'toggle': toggleBlock(id); break;
    case 'focus': startFocus(id); break;
    case 'day-prev': { const d = addDays(S.ui.day || todayKey(), -1); S.ui.day = d === todayKey() ? null : d; render(); break; }
    case 'day-next': { const d = addDays(S.ui.day || todayKey(), 1); S.ui.day = d === todayKey() ? null : d; render(); break; }
    case 'day-start': dayStartForm(el.dataset.day); break;
    case 'day-start-now': setDayStart(el.dataset.day, fmt(Math.ceil(nowMin() / 5) * 5)); break;
    case 'day-start-reset': setDayStart(el.dataset.day, null); break;
    case 'day-today': S.ui.day = null; render(); break;
    case 'scroll-now': { const n = $('#nowBlock'); if (n) n.scrollIntoView({ behavior: 'smooth', block: 'center' }); break; }
    case 'goto-day': S.ui.day = el.dataset.day === todayKey() ? null : el.dataset.day; S.ui.view = 'today'; save(); render(); window.scrollTo({ top: 0 }); break;
    case 'week-prev': S.ui.week--; render(); break;
    case 'week-next': S.ui.week++; render(); break;
    case 'week-now': S.ui.week = 0; render(); break;
    case 'add-course': courseForm(); break;
    case 'edit-course': courseForm(course(id)); break;
    case 'del-course': { const c = course(id); if (c && confirm(`Supprimer « ${c.name} » ?`)) { S.courses = S.courses.filter(x => x.id !== id); commit(); toast('Cours supprimé'); } break; }
    case 'add-hobby': hobbyForm(); break;
    case 'add-once': hobbyForm(null, el.dataset.day); break;
    case 'extend-form': extendForm(id); break;
    case 'extend': extendSession(id, +el.dataset.min, +el.dataset.resume || 0); break;
    case 'extend-reset': setExtra(findBlock(id), 0); save(); closeModal(); render(); toast('Durée normale remise ✓'); break;
    case 'notif-on': enableNotifs(); break;
    case 'notif-off': S.profile.notifs = false; save(); render(); break;
    case 'notif-test': testNotif(); break;
    case 'edit-hobby': hobbyForm(S.hobbies.find(h => h.id === id)); break;
    case 'del-hobby': { const h = S.hobbies.find(x => x.id === id); if (h && confirm(`Supprimer « ${h.name} » ?`)) { S.hobbies = S.hobbies.filter(x => x.id !== id); commit(); toast('Loisir supprimé'); } break; }
    case 'close-modal': closeModal(); break;
    case 'pick': studyForm(id, 'pick'); break;
    case 'log-manual': manualForm(id, el.dataset.date); break;
    case 'journal': journalModal(id); break;
    case 'del-entry': if (confirm('Supprimer cette session du journal ?')) { removeLog(id); journalModal(el.dataset.course); } break;
    case 'add-off': {
      const v = $('#offDate').value; if (!v) { toast('Choisis une date 🙂'); break; }
      S.profile.daysOff = [...new Set([...(S.profile.daysOff || []), v])];
      commit(); toast(`🎈 ${longDate(v)} : journée off`); break;
    }
    case 'del-off': S.profile.daysOff = (S.profile.daysOff || []).filter(d => d !== el.dataset.day); commit(); break;
    case 'equip': {
      const acc = ACCESSORIES.find(x => x.id === id); if (!acc) break;
      const eq = S.llama.equipped;
      if (eq.includes(id)) S.llama.equipped = eq.filter(x => x !== id);
      else S.llama.equipped = [...eq.filter(x => ACCESSORIES.find(y => y.id === x)?.slot !== acc.slot), id];
      save(); render(); break;
    }
    case 'pet': petLlama(el); break;
    case 'timer-pause': {
      const T = S.timer; if (!T) break;
      if (T.paused) { T.paused = false; T.endAt = Date.now() + T.left * 1000; }
      else { T.left = timeLeft(); T.paused = true; }
      followTimer(); save();
 el.textContent = T.paused ? '▶ Reprendre' : '⏸ Pause'; updateFocus(); break;
    }
    case 'timer-done': finishFocus(false); break;
    case 'timer-quit': if (confirm('Quitter le mode focus ? La session ne sera pas cochée.')) {
      const T = S.timer, b = T && findBlock(T.id); S.timer = null;
      if (b && T.before !== undefined) setExtra(b, T.before); // rien n'a été étudié : durée d'avant
      save(); document.title = 'Lama Planner · Blocus'; renderFocus(); render();
    } break;
    case 'export': {
      const blob = new Blob([JSON.stringify(S, null, 2)], { type: 'application/json' });
      const aEl = document.createElement('a'); aEl.href = URL.createObjectURL(blob); aEl.download = `lama-planner-${todayKey()}.json`; aEl.click();
      setTimeout(() => URL.revokeObjectURL(aEl.href), 1000); toast('Sauvegarde téléchargée 💾'); break;
    }
    case 'reset': if (confirm('Tout effacer ? Cours, loisirs, progression du lama… Cette action est définitive.')) { localStorage.removeItem(STORE); location.reload(); } break;
  }
});

document.addEventListener('submit', e => {
  const f = e.target; e.preventDefault();
  const fd = new FormData(f);
  if (f.id === 'courseForm') {
    const data = {
      name: String(fd.get('name')).trim(), examDate: fd.get('examDate'), examTime: fd.get('examTime') || '09:00',
      examDur: +fd.get('examDur') || 180, color: fd.get('color') || COLORS[0],
    };
    if (!data.name || !data.examDate) return;
    if (f.dataset.id) Object.assign(course(f.dataset.id), data);
    else S.courses.push({ id: uid(), ...data });
    closeModal(); commit(); toast(`📚 <b>${esc(data.name)}</b> ajouté au planning`);
  }
  if (f.id === 'studyForm') {
    const id = f.dataset.id, mode = f.dataset.mode, courseId = fd.get('courseId');
    if (!courseId) { toast('Choisis un cours 🙂'); return; }
    S.pick = { ...(S.pick || {}), [id]: courseId };
    closeModal();
    if (mode === 'pick') { save(); render(); }
    else if (mode === 'focus') beginFocus(id);
    else {
      const min = Math.max(5, +fd.get('min') || 50), blk = findBlock(id);
      if (blk && nowMin() < blk.end && setEnd(id, nowMin())) tellEnd(true);

      addLog(id, { date: id.split('|')[0], type: 'study', courseId, min, note: String(fd.get('note') || '').trim() }, course(courseId).name, '📚');
    }
  }
  if (f.id === 'dayStartForm') { setDayStart(f.dataset.day, fd.get('start')); return; }
  if (f.id === 'manualForm') {

    const courseId = fd.get('courseId');
    if (!courseId) { toast('Choisis un cours 🙂'); return; }
    const date = fd.get('date') > todayKey() ? todayKey() : fd.get('date');
    closeModal();
    addLog(`manual|${uid()}`, { date, type: 'study', courseId, min: Math.max(5, +fd.get('min') || 60), note: String(fd.get('note') || '').trim(), manual: true }, course(courseId).name, '✍️');
  }
  if (f.id === 'hobbyForm') {
    const once = fd.get('freq') === 'once';
    const data = { name: String(fd.get('name')).trim(), emoji: fd.get('emoji') || '✨', date: once ? fd.get('date') : null, days: once ? [] : fd.getAll('days').map(Number), time: fd.get('time'), duration: +fd.get('duration') || 60 };
    if (!data.name) return;
    if (once && !data.date) { toast('Choisis une date 🙂'); return; }
    if (!once && !data.days.length) { toast('Choisis au moins un jour 🙂'); return; }
    if (f.dataset.id) Object.assign(S.hobbies.find(h => h.id === f.dataset.id), data);
    else S.hobbies.push({ id: uid(), ...data });
    closeModal(); commit(); toast(`${data.emoji} <b>${esc(data.name)}</b> ajouté. ${esc(S.profile.llamaName)} adore ça !`);
  }
  if (f.id === 'onboardForm') {
    S.profile.name = String(fd.get('name')).trim();
    S.profile.llamaName = String(fd.get('llamaName')).trim() || 'Lulu';
    S.profile.onboarded = true;
    closeModal(); commit(); confetti(100);
    toast(`🦙 Enchanté ${esc(S.profile.name)} ! Ajoute tes examens pour commencer.`, 'big');
  }
});

document.addEventListener('change', e => {
  if (e.target.name === 'freq') {
    const once = e.target.value === 'once', form = e.target.closest('form');
    form.querySelector('.f-once').classList.toggle('hidden', !once);
    form.querySelector('.f-week').classList.toggle('hidden', once);
    return;
  }
  const f = e.target.closest('#settingsForm');
  if (e.target.id === 'importFile') {
    const file = e.target.files[0]; if (!file) return;
    file.text().then(txt => {
      const d = JSON.parse(txt);
      if (!d || !d.profile || !Array.isArray(d.courses)) throw new Error('format');
      localStorage.setItem(STORE, JSON.stringify(d)); S = load(); commit(); toast('Données importées ✨');
    }).catch(() => toast('Fichier invalide 😕'));
    return;
  }
  if (!f) return;
  const { name, value, type } = e.target;
  if (name === 'notifs') return;
  if (!(name in S.profile)) return;
  S.profile[name] = type === 'number' ? (value === '' ? S.profile[name] : +value) : value;
  save(); invalidate(); renderNav();
  toast('Enregistré ✓');
});

document.addEventListener('keydown', e => { if (e.key === 'Escape' && modalOpen()) closeModal(); });

/* ---------- Boucles ---------- */
setInterval(() => { if (S.timer) updateFocus(); }, 1000);
setInterval(checkReminders, 15000);
setInterval(() => {
  followTimer();
  decay(); save();
  if (!modalOpen() && ['today', 'llama'].includes(S.ui.view) && document.visibilityState === 'visible') render();
}, 60000);
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible') { followTimer(); decay(); save(); if (!modalOpen() && S.ui.view !== 'settings') render(); if (S.timer) { keepAwake(true); updateFocus(); } checkReminders(); }

});

/* ---------- Démarrage ---------- */
function start() {
  decay(); save();
  S.ui.day = null;
  render();
  if (S.timer) renderFocus();
  if (!S.profile.onboarded) onboarding();
}

// index.html?exemple charge les données de démonstration (exemple.js)
if (/[?&]exemple\b/.test(location.search)) {
  const s = document.createElement('script');
  s.src = 'exemple.js';
  s.onload = () => {
    history.replaceState(null, '', location.pathname);
    if (!S.courses.length || confirm('Remplacer tes données actuelles par l\'exemple ?')) {
      const def = defaults(), ex = window.LAMA_EXEMPLE;
      S = { ...def, ...ex, profile: { ...def.profile, ...ex.profile }, llama: { ...def.llama, ...ex.llama, last: Date.now() } };
      invalidate();
    }
    start();
  };
  s.onerror = start;
  document.head.appendChild(s);
} else start();

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  navigator.serviceWorker.register('sw.js').catch(() => {});
}
