/* Strength — gym-floor training log.
 * Plain JS, no build step. The plan comes from program.json (or a program pasted in the app);
 * everything you log is kept in localStorage on this device. */
(function () {
  'use strict';

  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  var UNIT = { kg: { rep: 'reps', step: 1 }, bw: { rep: 'reps', step: 1 }, s: { rep: 'sec', step: 5 }, km: { rep: 'km', step: 0.5 } };
  var STORE = 'strength.v1';
  var COL = { yellow: '#f6f68c', pink: '#f585b6', blue: '#1aa3f5', muted: '#9a9a9e', dim: '#6e6e73', ink: '#111', text: '#f6f6f2' };
  var GROUPS = [
    { key: 'main', label: 'Main lifts', color: COL.muted },
    { key: 'ss', label: 'Superset · 2×', color: COL.blue, cls: 'ss' },
    { key: 'fin', label: 'Finishers', color: COL.muted },
    { key: 'run', label: 'Runs', color: COL.blue },
    { key: 'list', label: 'Exercises', color: COL.muted },
    { key: 'add', label: 'Added today', color: COL.yellow }
  ];
  var MUSCLE = { chest: /press|fly|dip|bench/i, legs: /squat|leg|lunge|hamstring|rdl|nordic/i, back: /row|pulldown|pull-up|pullup/i, shoulders: /lateral|face pull|overhead press/i, arms: /curl|triceps|skull|ext/i, core: /plank|dead bug|pallof|rollout|bird dog|carry/i };

  var I = {
    back: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
    dots: '<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>',
    plus: function (c, w, sw) { return '<svg width="' + (w || 24) + '" height="' + (w || 24) + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="' + (sw || 2.4) + '" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>'; },
    check: function (c, w) { return '<svg width="' + (w || 16) + '" height="' + (w || 16) + '" viewBox="0 0 24 24" fill="none" stroke="' + c + '" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'; },
    chev: '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#9a9a9e" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
    swap: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f585b6" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Swapped exercise"><path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
    pb: '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#f585b6" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" role="img" aria-label="Personal best"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    up: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 19V5M6 11l6-6 6 6"/></svg>',
    search: '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9a9a9e" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg>',
    history: '<svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3.5 12a8.5 8.5 0 1 0 2.5-6"/><path d="M3.5 4.5V9H8"/><path d="M12 7.5V12l3 2"/></svg>',
    copy: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="12" height="12" rx="2.5"/><path d="M16 8V6.5A2.5 2.5 0 0 0 13.5 4h-7A2.5 2.5 0 0 0 4 6.5v7A2.5 2.5 0 0 0 6.5 16H8"/></svg>',
    program: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 4v11M7.5 10.5L12 15l4.5-4.5"/><path d="M5 19h14"/></svg>',
    pin: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4h6l-1 6 3 3v1H7v-1l3-3z"/><path d="M12 14v6"/></svg>',
    swap24: '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7"/></svg>',
    add: '<svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
    tick: '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12l5 5 9-10"/></svg>'
  };
  var FULLDAY = { Mon: 'Monday', Tue: 'Tuesday', Wed: 'Wednesday', Thu: 'Thursday', Fri: 'Friday', Sat: 'Saturday', Sun: 'Sunday' };
  var MONS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

  // ---------- helpers ----------
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function num(v) { var n = parseFloat(v); return isNaN(n) ? null : n; }
  function r1(n) { return Math.round(n * 10) / 10; }
  function fmt(ms) { var s = Math.floor(ms / 1000), h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), x = s % 60; return (h ? h + ':' + (m < 10 ? '0' : '') : '') + m + ':' + (x < 10 ? '0' : '') + x; }
  function fmtRest(sec) { return Math.floor(sec / 60) + ':' + (sec % 60 < 10 ? '0' : '') + (sec % 60); }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function mondayKey(d) { d = d || new Date(); var x = new Date(d.getFullYear(), d.getMonth(), d.getDate()); x.setDate(x.getDate() - (x.getDay() + 6) % 7); return x.getFullYear() + '-' + pad(x.getMonth() + 1) + '-' + pad(x.getDate()); }
  function todayName() { return DAYS[(new Date().getDay() + 6) % 7]; }
  function niceDate(iso) { try { return new Date(iso).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' }).replace(',', ''); } catch (e) { return iso; } }
  function defReps(unit) { return unit === 's' ? 30 : unit === 'km' ? 5 : 10; }

  // ---------- persisted state ----------
  function defaults() {
    return { week: '', programVersion: '', sess: {}, work: {}, warm: {}, free: [], log: [], settings: { restOn: true, restKg: 150, restBw: 60 }, programOverride: null, overrideBase: undefined };
  }
  function load() {
    var d = defaults();
    try { var raw = localStorage.getItem(STORE); if (raw) { var p = JSON.parse(raw); Object.keys(d).forEach(function (k) { if (p[k] !== undefined) d[k] = p[k]; }); } } catch (e) { /* storage unavailable: start fresh */ }
    d.settings = Object.assign(defaults().settings, d.settings || {});
    return d;
  }
  function save() { try { localStorage.setItem(STORE, JSON.stringify(D)); } catch (e) { toast('Could not save on this device'); } }

  var D = load();
  var S = { screen: 'week' };
  var FILE_PROGRAM = null;
  var PROGRAM = { name: '', sessions: [], library: [] };

  // ---------- program ----------
  function validProgram(p) {
    if (!p || typeof p !== 'object' || !Array.isArray(p.sessions)) return 'Needs a "sessions" list.';
    for (var i = 0; i < p.sessions.length; i++) {
      var s = p.sessions[i];
      if (!s || s.id == null) return 'Session ' + (i + 1) + ' needs an "id".';
      if (!Array.isArray(s.exercises)) return 'Session ' + s.id + ' needs an "exercises" list.';
      for (var j = 0; j < s.exercises.length; j++) if (!s.exercises[j] || !s.exercises[j].name) return 'Exercise ' + (j + 1) + ' in session ' + s.id + ' needs a "name".';
    }
    return null;
  }
  function applyProgram() {
    var o = D.programOverride, f = FILE_PROGRAM;
    // A pasted program wins until a different program.json is deployed.
    if (o && f && D.overrideBase !== undefined && (f.updated || '') !== D.overrideBase) { D.programOverride = o = null; }
    PROGRAM = o || f || { name: 'No program loaded', sessions: [], library: [] };
    var ver = (PROGRAM.updated || '') + '|' + (PROGRAM.name || '') + '|' + JSON.stringify(PROGRAM.sessions).length;
    if (D.programVersion !== ver) {
      // Rebuild the plan for sessions you haven't started yet this week.
      programSessions().forEach(function (s) { if (!sess(s.id).started) delete D.work[s.id]; });
      D.programVersion = ver;
    }
    save();
  }
  function programSessions() {
    return (PROGRAM.sessions || []).map(function (s) {
      var kind = s.kind || 'lift';
      return { id: String(s.id), name: s.name || 'Session ' + s.id, focus: s.focus || '', min: s.minutes || s.min || 45, days: s.days || [], kind: kind, warmup: kind === 'lift' && s.warmup !== false, ex: s.exercises || [] };
    });
  }
  function allSessions() { return programSessions().concat(D.free); }
  function getSession(id) { var all = allSessions(); for (var i = 0; i < all.length; i++) if (all[i].id === id) return all[i]; return null; }
  function sess(id) { return D.sess[id] || (D.sess[id] = { started: false, running: false, acc: 0, start: null, done: false, run: null }); }
  function elapsed(ss) { return (ss.acc || 0) + (ss.running && ss.start ? Date.now() - ss.start : 0); }
  function runKey(sid) { return D.week + ':' + sid + ':' + (sess(sid).run || 'x'); }
  function startClock(sid) { var ss = sess(sid); if (!ss.started) { ss.started = true; ss.running = true; ss.start = Date.now(); ss.acc = 0; ss.run = Date.now().toString(36); } }

  function ensureWeek() {
    var k = mondayKey();
    if (D.week === k) return;
    D.week = k; D.sess = {}; D.work = {}; D.warm = {};
    D.free = D.free.filter(function (s) { return s.saved || s.logged; });
    save();
  }

  // ---------- history ----------
  function normSets(spec, unit) {
    if (typeof spec === 'number') { var a = []; for (var i = 0; i < spec; i++) a.push({ kg: unit === 'kg' ? '' : 0, reps: defReps(unit) }); return a; }
    return (spec || []).map(function (x) {
      if (typeof x === 'number') return { kg: 0, reps: x };
      if (Array.isArray(x)) return x.length > 1 ? { kg: unit === 'kg' ? x[0] : 0, reps: x[1] } : { kg: 0, reps: x[0] };
      return { kg: x.kg != null ? x.kg : 0, reps: x.reps != null ? x.reps : defReps(unit) };
    });
  }
  // History is keyed by exercise (its "history" key, else its name) AND version:
  // a different machine or version never compares with the usual one.
  // Pass variant === undefined to match any version.
  function lastLogged(name, unit, excludeKey, variant) {
    var k = String(name).toLowerCase();
    for (var i = D.log.length - 1; i >= 0; i--) {
      var L = D.log[i]; if (L.key === excludeKey) continue;
      for (var j = 0; j < L.ex.length; j++) {
        var e = L.ex[j];
        if (String(e.hkey || e.name).toLowerCase() !== k || !e.sets.length) continue;
        if (unit && e.unit !== unit) continue;
        if (variant !== undefined && (e.variant || null) !== (variant || null)) continue;
        return { date: L.date, sets: e.sets, unit: e.unit, variant: e.variant || null };
      }
    }
    return null;
  }
  function programExercise(name) {
    var k = String(name).toLowerCase(), hit = null;
    programSessions().forEach(function (s) { s.ex.forEach(function (e) { if (!hit && e.name.toLowerCase() === k) hit = e; }); });
    return hit;
  }
  function varName(v) { return v && typeof v === 'object' ? v.name : v; }
  function varUnit(vars, name) { for (var i = 0; i < vars.length; i++) if (varName(vars[i]) === name && typeof vars[i] === 'object' && vars[i].unit) return vars[i].unit; return null; }
  function effVariant(e) { return e.alt ? null : (e.ver || (e.vars.length ? varName(e.vars[0]) : null)); }
  function defVariant(e) { return e.defVar !== undefined ? e.defVar : (e.vars.length ? varName(e.vars[0]) : null); }
  function planApplies(e) { return !e.alt && e.planUnit === e.unit && (effVariant(e) || null) === (defVariant(e) || null); }
  function hkeyOf(e) { return e.alt || e.hkey || e.name; }
  function seedFor(e, variant) {
    var s = e.seed || [];
    for (var i = 0; i < s.length; i++) if ((s[i].variant || null) === (variant || null) && s[i].unit === e.unit) return s[i];
    return null;
  }
  function normSeed(pe, vars) {
    var L = pe.last; if (!L) return [];
    if (!Array.isArray(L)) L = [L];
    var def = pe.variant || (vars.length ? varName(vars[0]) : null);
    return L.map(function (x) {
      var v = x.variant || def, u = x.unit || (v && varUnit(vars, v)) || pe.unit || 'kg';
      return { date: x.date, variant: v, unit: u, sets: normSets(x.sets, u) };
    });
  }
  // Fill the sets from (1) this app's history for this exact version, (2) the latest numbers
  // in the program's "last", or (3) the program's planned sets.
  function fillSets(e, sid) {
    var v = effVariant(e);
    var h = lastLogged(hkeyOf(e), e.unit, sid ? runKey(sid) : null, v);
    var seed = !e.alt ? seedFor(e, v) : null;
    var src = h ? h.sets : seed ? seed.sets : (planApplies(e) ? e.plan : []);
    var n = Math.max(e.plan.length, 1); e.sets = [];
    for (var k = 0; k < n; k++) { var x = src[k] || src[src.length - 1]; e.sets.push({ kg: x ? x.kg : (e.unit === 'kg' ? '' : 0), reps: x ? x.reps : defReps(e.unit), done: false }); }
    e.done = false; e.open = false;
  }
  function mkEx(pe, i, sid) {
    var vars = pe.variants || [], ver = pe.variant || null;
    var planUnit = pe.unit || 'kg';
    var unit = (ver && varUnit(vars, ver)) || planUnit;
    var plan = normSets(pe.sets != null ? pe.sets : 2, planUnit);
    var e = { id: (pe.id || 'e' + i) + '-' + Date.now().toString(36) + i, group: pe.group || 'list', name: pe.name, hkey: pe.history || null, target: pe.target || plan.length + ' sets',
      unit: unit, baseUnit: planUnit, defVar: ver || (vars.length ? varName(vars[0]) : null), planUnit: planUnit, vars: vars, alts: pe.alternatives || [], plan: plan, seed: normSeed(pe, vars),
      note: pe.note || null, top: pe.top || null, reps: pe.reps || null, step: pe.step || null, sets: [], done: false, open: false, alt: null, ver: ver };
    fillSets(e, sid);
    return e;
  }
  function work(sid) {
    if (!D.work[sid]) { var s = getSession(sid); D.work[sid] = (s ? s.ex : []).map(function (pe, i) { return mkEx(pe, i, sid); }); }
    return D.work[sid];
  }
  function prevOf(e, sid) {
    var v = effVariant(e);
    var h = lastLogged(hkeyOf(e), e.unit, runKey(sid), v);
    if (h) return { sets: h.sets, date: h.date };
    var seed = !e.alt ? seedFor(e, v) : null;
    if (seed) return { sets: seed.sets, date: seed.date, seed: true };
    if (planApplies(e) && e.plan.length && (e.unit !== 'kg' || e.plan.some(function (s) { return num(s.kg) !== null; }))) return { sets: e.plan, plan: true };
    return { sets: [] };
  }
  // Rep ranges: explicit "top"/"reps" in the program, else read from the target text
  // ("Top set 4–6, then 2 × 8–10" → top 4–6, back-off 8–10).
  function rangeFor(e, k) {
    var found = String(e.target || '').match(/(\d+)\s*[–-]\s*(\d+)/g) || [];
    var pr = function (s) { var m = s.match(/(\d+)\s*[–-]\s*(\d+)/); return [+m[1], +m[2]]; };
    var isTop = /top set/i.test(e.target || '');
    var top = e.top || (isTop && found[0] ? pr(found[0]) : null);
    var reps = e.reps || (found.length ? pr(found[isTop && found.length > 1 ? 1 : 0]) : null);
    return k === 0 && top ? top : reps;
  }
  // Double progression: reach the top of the range on every set, then add the smallest step.
  function suggestion(e, sid, prev) {
    var hasAppHistory = !!lastLogged(hkeyOf(e), e.unit, runKey(sid), effVariant(e));
    if (e.note && !e.alt && !hasAppHistory && (effVariant(e) || null) === (defVariant(e) || null)) return e.note;
    if (!prev.sets.length) return e.unit === 'kg' ? 'First time: pick a starting weight' : 'First time: log what you do';
    if (e.unit === 'km') return 'Suggestion: ' + (topOf(prev.sets, 'km') + 0.5) + ' km';
    if (e.unit === 's') return 'Same hold, add seconds when it feels easy';
    if (e.unit === 'bw') return 'Suggestion: as planned';
    var w = topOf(prev.sets, 'kg');
    if (prev.plan) return 'Suggestion: start at ' + w + ' kg';
    var rng = prev.sets.map(function (s, k) { return rangeFor(e, k); });
    if (!rng[0]) return 'Suggestion: same weight, one more rep';
    var allTop = prev.sets.every(function (s, k) { return (num(s.reps) || 0) >= rng[k][1]; });
    if (allTop) return 'Top of the range on every set: go to ' + r1(w + (e.step || 2.5)) + ' kg';
    var top = rangeFor(e, 0), back = rangeFor(e, 1);
    var aim = top && back && top[1] !== back[1] && prev.sets.length > 1 ? 'top set ' + top[1] + ', back-off ' + back[1] : back[1] + ' on every set';
    return 'Stay at ' + w + ' kg: aim for ' + aim;
  }
  function topOf(sets, unit) {
    if (!sets.length) return null;
    if (unit === 'kg') { var k = sets.map(function (s) { return num(s.kg); }).filter(function (v) { return v !== null; }); return k.length ? Math.max.apply(null, k) : null; }
    var r = sets.map(function (s) { return num(s.reps); }).filter(function (v) { return v !== null; });
    return r.length ? Math.max.apply(null, r) : null;
  }
  function lastTop(e, sid) { return topOf(prevOf(e, sid).sets, e.unit); }
  function summaryDone(e, sid) {
    var u = UNIT[e.unit], doneSets = e.sets.filter(function (s) { return s.done; });
    var best = topOf(doneSets.length ? doneSets : e.sets, e.unit);
    if (best === null) return { text: 'Logged', delta: '', up: false };
    var lt = lastTop(e, sid), d = lt === null ? null : r1(best - lt);
    var unitTxt = e.unit === 'kg' ? 'kg' : u.rep;
    var delta = d === null ? (e.unit === 'kg' ? 'top set' : e.unit === 'km' ? 'distance' : 'best set') : d > 0 ? '▲ ' + d + ' ' + unitTxt : d < 0 ? '▼ ' + Math.abs(d) + ' ' + unitTxt : '= last time';
    return { text: best + ' ' + unitTxt, delta: delta, up: d !== null && d > 0 };
  }
  function lastLabel(e, sid) {
    var lt = lastTop(e, sid);
    if (lt === null) return 'New';
    return e.unit === 'kg' ? lt + ' kg' : e.unit === 'bw' ? 'BW' : lt + ' ' + UNIT[e.unit].rep;
  }
  function libraryPool() {
    var pool = [];
    function add(n) { if (n && pool.indexOf(n) < 0) pool.push(n); }
    (PROGRAM.library || []).forEach(add);
    programSessions().forEach(function (s) { s.ex.forEach(function (e) { add(e.name); (e.alternatives || []).forEach(add); }); });
    D.log.forEach(function (L) { L.ex.forEach(function (e) { add(e.name); }); });
    return pool;
  }
  function lastBadge(name) {
    var h = lastLogged(name), pe = programExercise(name);
    var unit = h ? h.unit : pe ? (pe.unit || 'kg') : null;
    var sets = h ? h.sets : pe ? normSets(pe.sets, unit) : null;
    var t = sets ? topOf(sets, unit) : null;
    if (t === null) return { text: 'New', known: false };
    return { text: unit === 'kg' ? t + ' kg' : unit === 'bw' ? 'BW' : t + ' ' + UNIT[unit].rep, known: true };
  }

  // ---------- logging ----------
  function logSession(sid) {
    var s = getSession(sid), ss = sess(sid);
    if (!s) return;
    if (ss.started) ss.acc = elapsed(ss);
    startClock(sid);
    ss.running = false; ss.start = null;
    var exs = work(sid), nowIso = new Date().toISOString();
    var doneEx = exs.filter(function (e) { return e.sets.some(function (x) { return x.done; }); });
    // Each exercise keeps the time it was first logged, so a run logged on Wednesday
    // stays on Wednesday when Sunday's run is logged into the same session later.
    function row(e, sets, assumed) {
      if (!e.loggedAt) e.loggedAt = nowIso;
      return { name: e.alt || e.name, hkey: hkeyOf(e), planned: e.alt ? e.name : null, variant: effVariant(e), unit: e.unit, target: e.target, assumed: assumed || undefined, at: e.loggedAt,
        sets: sets.map(function (x) { return { kg: e.unit === 'kg' ? num(x.kg) : 0, reps: num(x.reps) || 0 }; }) };
    }
    // Blank means done as planned: an exercise left unticked in a lift session is logged as
    // last time's weight and reps (bodyweight and timed: the planned reps/seconds).
    // Runs are the exception: an unticked run just hasn't happened yet.
    var assumed = [], skipped = [];
    exs.forEach(function (e) {
      if (doneEx.indexOf(e) >= 0) return;
      if (s.kind === 'run') { skipped.push(e.alt || e.name); return; }
      var prev = prevOf(e, sid), src;
      if (e.unit === 'kg') src = prev.sets.length && !prev.plan ? prev.sets : e.sets;
      else src = !e.alt && e.planUnit === e.unit && e.plan.length ? e.plan : (prev.sets.length ? prev.sets : e.sets);
      if (!src.length || (e.unit === 'kg' && src.some(function (x) { return num(x.kg) === null; }))) { skipped.push(e.alt || e.name); return; }
      assumed.push(row(e, src, true)); e.logged = true; e.assumed = true;
    });
    var entry = {
      key: runKey(sid), date: new Date().toISOString(), week: D.week, sid: sid, name: s.name, focus: s.focus, kind: s.kind, ms: ss.acc,
      warm: s.warmup ? !!D.warm[sid] : null,
      ex: doneEx.map(function (e) { return row(e, e.sets.filter(function (x) { return x.done; })); }).concat(assumed),
      skipped: skipped
    };
    S.lastAssumed = assumed.length;
    doneEx.forEach(function (e) { e.logged = true; });
    var at = -1; D.log.forEach(function (L, i) { if (L.key === entry.key) at = i; });
    if (at >= 0) D.log[at] = entry; else D.log.push(entry);
    var allDone = exs.length && exs.every(function (e) { return e.done; });
    ss.done = s.kind === 'run' ? !!allDone : true;
    if (s.kind === 'free') {
      s.logged = true;
      if (!s.saved) s.ex = templateFrom(exs);
    }
    save();
  }
  function templateFrom(exs) {
    return exs.map(function (e) { return { name: e.alt || e.name, unit: e.unit, group: 'list', target: e.target, alternatives: e.alts, sets: e.sets.map(function (x) { return [e.unit === 'kg' ? num(x.kg) : 0, num(x.reps) || 0]; }) }; });
  }

  function buildLogText() {
    var since = new Date(); since.setDate(since.getDate() - 42);
    var entries = D.log.filter(function (L) { return new Date(L.date) >= since; });
    var out = ['Strength — training log (last 6 weeks)', 'Program: ' + (PROGRAM.name || 'unnamed') + (PROGRAM.updated ? ' (updated ' + PROGRAM.updated + ')' : ''), ''];
    if (!entries.length) out.push('Nothing logged yet.');
    var week = null;
    entries.forEach(function (L) {
      if (L.week !== week) { week = L.week; out.push('Week of ' + niceDate(L.week + 'T12:00')); }
      var head = niceDate(L.date) + ' · ' + L.name + (L.focus && L.focus !== L.name ? ' (' + L.focus + ')' : '') + (L.ms ? ' · ' + Math.round(L.ms / 60000) + ' min' : '');
      if (L.warm != null) head += ' · warm-up ' + (L.warm ? 'done' : 'skipped');
      out.push(head);
      L.ex.forEach(function (e) {
        var sets = e.sets.map(function (x) { return e.unit === 'kg' ? (x.kg == null ? '?' : x.kg) + '×' + x.reps : x.reps; }).join(', ');
        var tail = e.unit === 'kg' ? ' kg×reps' : ' ' + UNIT[e.unit].rep;
        out.push('  - ' + e.name + (e.variant ? ' [' + e.variant + ']' : '') + (e.planned ? ' (swapped for ' + e.planned + ')' : '') + ': ' + sets + tail + (e.assumed ? ' (not ticked, assumed as last time)' : '') + (e.target ? '  — plan: ' + e.target : ''));
      });
      if (L.skipped && L.skipped.length) out.push('  - Skipped: ' + L.skipped.join(', '));
      out.push('');
    });
    return out.join('\n');
  }
  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) return navigator.clipboard.writeText(text);
    return new Promise(function (res, rej) {
      var ta = document.createElement('textarea'); ta.value = text; ta.setAttribute('readonly', ''); ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select(); ta.setSelectionRange(0, text.length);
      var ok = false; try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
      document.body.removeChild(ta); ok ? res() : rej(new Error('copy failed'));
    });
  }

  // ---------- options for pickers ----------
  var OPT = {};
  function opts(kind) {
    if (OPT[kind]) return OPT[kind];
    var c = { kg: [250, 0.5], reps: [50, 1], s: [300, 5], km: [42, 0.5] }[kind];
    var h = '<option value="">–</option>';
    for (var z = 0; z <= c[0] + 1e-9; z = r1(z + c[1])) h += '<option value="' + z + '">' + z + '</option>';
    return (OPT[kind] = h);
  }
  function repKind(unit) { return unit === 's' ? 's' : unit === 'km' ? 'km' : 'reps'; }

  // ---------- navigation ----------
  function go(screen, extra) { S = Object.assign(S, { screen: screen, top: true }, extra || {}); render(); }
  function cur() { var s = getSession(S.sid); return s; }

  // ================= RENDER: WEEK =================
  function shownSessions() { return allSessions().filter(function (s) { return s.kind !== 'free' || (s.saved && (s.days.length || s.pinned)); }); }
  function letterOf(s) { return s.kind === 'run' ? 'R' : s.kind === 'free' ? s.name.charAt(0).toUpperCase() : String(s.id).slice(0, 2); }
  function logLetter(L) { var s = getSession(L.sid); return s ? letterOf(s) : L.kind === 'run' ? 'R' : L.kind === 'free' ? String(L.name || '?').charAt(0).toUpperCase() : String(L.sid).slice(0, 2); }
  // Week browsing: wk = 0 is this week, -1 last week, and so on.
  function dayDate(wk, di) { var x = new Date(); x.setHours(12, 0, 0, 0); x.setDate(x.getDate() - (x.getDay() + 6) % 7 + wk * 7 + di); return x; }
  function weekRange(wk) {
    var a = dayDate(wk, 0), b = dayDate(wk, 6);
    return a.getMonth() === b.getMonth() ? a.getDate() + '–' + b.getDate() + ' ' + MONS[b.getMonth()] : a.getDate() + ' ' + MONS[a.getMonth()] + ' – ' + b.getDate() + ' ' + MONS[b.getMonth()];
  }
  function fmtBest(e) {
    var b = e.sets[0];
    e.sets.forEach(function (x) { if ((e.unit === 'kg' ? x.kg : x.reps) > (e.unit === 'kg' ? b.kg : b.reps)) b = x; });
    var v = e.unit === 'kg' ? (b.kg == null ? '?' : b.kg) + ' kg × ' + b.reps : e.unit === 's' ? b.reps + ' s' : e.unit === 'km' ? b.reps + ' km' : b.reps + ' reps';
    return e.sets.length + (e.sets.length === 1 ? ' set · ' : ' sets · ') + v;
  }
  // What was logged on each day of a week, from the log itself: [{ letter, kind, title, items }] per day.
  function weekLog(wk) {
    var key = mondayKey(dayDate(wk, 0)), days = DAYS.map(function () { return null; });
    D.log.forEach(function (L) {
      var groups = {};
      (L.ex.length ? L.ex : [{ at: L.date, none: true }]).forEach(function (e) {
        var t = new Date(e.at || L.date); if (mondayKey(t) !== key) return;
        var di = (t.getDay() + 6) % 7;
        (groups[di] = groups[di] || []).push(e);
      });
      Object.keys(groups).forEach(function (di) {
        var d = days[di] || (days[di] = { letter: logLetter(L), kind: L.kind, sids: [], titles: [], items: [] });
        d.sids.push(L.sid);
        var title = L.kind === 'run' ? 'Run' : L.name + (L.focus && L.kind !== 'free' && L.focus !== L.name ? ' · ' + L.focus : '');
        if (d.titles.indexOf(title) < 0) d.titles.push(title);
        groups[di].forEach(function (e) { d.items.push(e.none ? { name: 'Logged', val: '' } : { name: e.name.replace(/^(Mon|Tue|Wed|Thu|Fri|Sat|Sun) — /, ''), val: fmtBest(e) }); });
      });
    });
    return days;
  }
  function planLetter(day) {
    var ms = shownSessions().filter(function (x) { return x.days.indexOf(day) >= 0; }), s = ms[ms.length - 1];
    return s ? letterOf(s) : '';
  }
  function renderWeek() {
    var shown = shownSessions(), today = todayName(), wk = S.wk || 0, logs = weekLog(wk);
    var days = DAYS.map(function (day, di) {
      var L = logs[di], isToday = wk === 0 && day === today, plan = planLetter(day);
      var c = L ? (L.kind === 'run' ? COL.blue : COL.yellow) : null;
      var ring = isToday ? COL.text : L ? c : '#3a3a3e', letter = L ? (isToday ? COL.text : c) : ring;
      var style = 'border:' + (L || isToday ? '2.5px' : '2px') + ' solid ' + ring + ';color:' + letter + ';';
      var label = L ? (isToday ? I.tick : esc(L.letter)) : esc(plan);
      var aria = FULLDAY[day] + ' ' + dayDate(wk, di).getDate() + (L ? ', ' + L.titles.join(' and ') + ' done' : plan ? ', planned' : '');
      return '<div class="day"><span class="day-name' + (isToday ? ' today' : '') + '">' + day + '</span>' +
        (L ? '<button class="circ logged" data-act="openDay" data-a="' + di + '" style="' + style + '" aria-label="' + esc(aria) + '">' + label + '</button>'
          : '<span class="circ" style="' + style + '" role="img" aria-label="' + esc(aria) + '">' + label + '</span>') + '</div>';
    }).join('');

    var lifts = shown.filter(function (s) { return s.kind !== 'run'; });
    var runs = shown.filter(function (s) { return s.kind === 'run'; }).reduce(function (a, s) { return a + Math.max(s.days.length, 1); }, 0);
    var sub;
    if (wk === 0) {
      var doneCount = shown.filter(function (s) { return sess(s.id).done; }).length;
      sub = weekRange(0) + ' · ' + (doneCount ? doneCount + ' of ' + shown.length + ' sessions done'
        : PROGRAM.weekSummary || (lifts.length + ' lift' + (lifts.length === 1 ? '' : 's') + (runs ? ' + ' + runs + ' easy run' + (runs === 1 ? '' : 's') : '')));
    } else {
      var planned = DAYS.filter(function (d) { return planLetter(d); }).length, nLog = logs.filter(function (x) { return x; }).length;
      sub = nLog + ' of ' + Math.max(planned, nLog) + ' sessions done';
    }
    var range = weekRange(wk), title = wk === 0 ? 'This week' : range;
    var tsize = wk === 0 ? 40 : range.length <= 10 ? 30 : 22;

    var tiles = shown.map(function (s) {
      var ss = sess(s.id), L = letterOf(s), col = s.kind === 'run' ? COL.blue : COL.yellow, ink = s.kind === 'run' ? '#000' : COL.ink;
      var badge = 'background:' + col + ';color:' + ink + ';', act = 'openSession', arg = s.id;
      var meta = s.days.length === 1 ? FULLDAY[s.days[0]] || s.days[0] : s.days.length ? s.days.join(' + ') : 'Pinned', color = COL.muted;
      if (wk < 0) {
        var pd = -1; logs.forEach(function (x, di) { if (x && pd < 0 && x.sids.indexOf(s.id) >= 0) pd = di; });
        if (pd >= 0) { meta = 'Done ✓ · ' + DAYS[pd] + ' ' + dayDate(wk, pd).getDate(); color = COL.pink; act = 'openDay'; arg = pd; }
        else { meta = 'Skipped'; color = COL.dim; badge = 'border:2px solid #3a3a3e;color:#6e6e73;'; act = ''; }
      } else {
        var w = D.work[s.id], nLogged = w ? w.filter(function (e) { return e.logged; }).length : 0;
        if (ss.done) { badge = 'background:#f585b6;color:#111;'; meta = 'Done ✓ · ' + fmt(elapsed(ss)); color = COL.pink; }
        else if (ss.started && ss.running) { meta = 'In progress · <span data-bind="clock" data-sid="' + esc(s.id) + '">' + fmt(elapsed(ss)) + '</span>'; color = COL.yellow; }
        else if (s.kind === 'run' && nLogged) { meta = nLogged + ' of ' + w.length + ' runs done'; color = COL.pink; }
        else if (ss.started) { meta = 'Paused · ' + fmt(elapsed(ss)); color = COL.yellow; }
        else meta = esc(meta);
      }
      return '<button class="tile"' + (act ? ' data-act="' + act + '" data-a="' + esc(arg) + '"' : ' aria-disabled="true"') + '><span class="tile-badge" style="' + badge + '">' + esc(L) + '</span>' +
        '<span class="stack g2"><span class="tile-name">' + esc(s.kind === 'run' || s.kind === 'free' ? s.name : (s.focus || s.name)) + '</span><span class="tile-meta" style="color:' + color + '">' + meta + '</span></span></button>';
    }).join('');

    var empty = !shown.length ? '<div class="empty-box" style="grid-column:1/-1">No program loaded yet. Ask Claude for your program, then paste it under ••• › Update program.</div>' : '';

    return '<div class="screen"><div class="scroll week">' +
      '<div class="week-head" data-wswipe="1"><div class="stack g6"><div class="week-title"><h1 class="h-week" style="font-size:' + tsize + 'px">' + esc(title) + '</h1>' +
        '<div class="row g8" style="flex:none">' + (wk < 0 ? '<button class="btn-today" data-act="goThisWeek">Today</button>' : '') +
        '<button class="btn-icon" data-act="goPast" aria-label="Past workouts">' + I.history + '</button>' +
        '<button class="btn-icon" data-act="openWeekMenu" aria-label="More options">' + I.dots + '</button></div></div>' +
        '<span style="font-size:15px">' + esc(sub) + '</span></div>' +
        '<div class="days">' + days + '</div></div>' +
      '<div class="tiles">' + empty + tiles +
        '<button class="tile-add" data-act="justWorkout" aria-label="Start a custom workout">' + I.add + '</button></div>' +
      '</div>' + renderDaySheet(wk, logs) + renderWeekMenu() + renderImportSheet() + renderToast() + '</div>';
  }
  function renderDaySheet(wk, logs) {
    var L = S.wday != null ? logs[S.wday] : null; if (!L) return '';
    var dd = dayDate(wk, S.wday);
    return '<div class="sheet-back"><button class="scrim" data-act="closeDay" aria-label="Close"></button><div class="sheet" style="max-height:640px">' +
      '<span class="grabber"></span><div class="stack g4"><span class="eyebrow tight">' + DAYS[S.wday] + ' ' + dd.getDate() + ' ' + MONS[dd.getMonth()] + '</span>' +
      '<span class="row g10"><span class="day-dot" style="border-color:' + (L.kind === 'run' ? COL.blue : COL.yellow) + '"></span><span class="h-sm">' + esc(L.titles.join(' + ')) + '</span></span></div>' +
      '<div class="day-list">' + L.items.map(function (it) { return '<div><b>' + esc(it.name) + '</b><span>' + esc(it.val) + '</span></div>'; }).join('') + '</div>' +
      '<button class="btn-primary sh" data-act="closeDay">Done</button></div></div>';
  }
  function renderWeekMenu() {
    if (!S.weekMenu) return '';
    return '<div class="sheet-back"><button class="scrim" data-act="closeWeekMenu" aria-label="Close"></button><div class="sheet">' +
      '<span class="grabber"></span><span class="h-sm">This week</span>' +
      '<button class="menu-row" data-act="copyLog">' + I.copy + '<span class="flex1 stack g2"><span style="font-size:15px;font-weight:600">' + (S.copied ? 'Copied ✓' : 'Copy log for Claude') + '</span><span class="small muted">Your last 6 weeks of training, ready to paste into a chat</span></span></button>' +
      '<button class="menu-row" data-act="openImport">' + I.program + '<span class="flex1 stack g2"><span style="font-size:15px;font-weight:600">Update program</span><span class="small muted">Paste the program Claude gives you</span></span></button>' +
      '<button class="btn-primary sh" data-act="closeWeekMenu">Done</button></div></div>';
  }

  function renderImportSheet() {
    if (!S.importOpen) return '';
    return '<div class="sheet-back"><button class="scrim" data-act="closeImport" aria-label="Close"></button><div class="sheet">' +
      '<span class="grabber"></span><span class="h-sm">Update program</span>' +
      '<span class="small muted">Paste the program Claude gives you (JSON). Your logged history stays; sessions you haven’t started this week switch to the new plan.</span>' +
      '<label class="stack g6"><span class="eyebrow tight">Program</span><textarea id="importText" class="field" data-input="importText" spellcheck="false" autocapitalize="off" autocomplete="off" placeholder="{ &quot;name&quot;: …, &quot;sessions&quot;: [ … ] }">' + esc(S.importText || '') + '</textarea></label>' +
      (S.importErr ? '<span class="err" role="alert">' + esc(S.importErr) + '</span>' : '') +
      '<span class="small muted">Now using: ' + esc(PROGRAM.name || 'unnamed') + (D.programOverride ? ' (pasted)' : ' (built in)') + '</span>' +
      '<div class="row g8">' + (D.programOverride ? '<button class="btn-secondary" data-act="resetProgram">Use built-in</button>' : '') +
      '<button class="btn-primary md flex1" data-act="doImport">Load program</button></div>' +
      '</div></div>';
  }
  function renderToast() { return S.toast ? '<div class="toast" role="status">' + esc(S.toast) + '</div>' : ''; }

  // ================= RENDER: SESSION =================
  function renderSession() {
    var s = cur(); if (!s) { S.screen = 'week'; return renderWeek(); }
    var ss = sess(s.id), list = work(s.id), sid = s.id;
    var firstTodo = null; list.forEach(function (e) { if (!e.done && !firstTodo) firstTodo = e.id; });
    var h = '';
    h += '<div class="row between"><button class="btn-back" data-act="goWeek">' + I.back + 'This week</button>' +
      '<button class="btn-icon" data-act="openSessMenu" aria-label="Session settings">' + I.dots + '</button></div>';
    h += '<div class="stack g6" style="margin-top:-6px"><h1 class="h-xl">' + esc(s.kind === 'free' && !s.saved ? 'Workout' : s.name) + '</h1></div>';
    if (ss.started) {
      var live = ss.running || ss.done;
      h += '<div class="timer"><div class="flex1 stack g2"><span class="timer-label" style="color:' + (live ? COL.pink : COL.muted) + '"><span class="dot" style="background:' + (live ? COL.pink : COL.dim) + '"></span>' +
        (ss.done ? 'Session logged' : ss.running ? 'Session running' : 'Paused') + '</span>' +
        '<span class="big-num" data-bind="clock" data-sid="' + esc(sid) + '" style="color:' + (ss.running ? COL.text : COL.muted) + '">' + fmt(elapsed(ss)) + '</span></div>' +
        (!ss.done ? '<button class="btn-timer" data-act="toggleSession" aria-label="' + (ss.running ? 'Pause session' : 'Resume session') + '" style="background:' + (ss.running ? '#2c2c2e' : COL.yellow) + ';color:' + (ss.running ? COL.text : COL.ink) + '">' + (ss.running ? 'Pause' : 'Resume') + '</button>' : '') +
        '</div>';
    }
    if (s.warmup && PROGRAM.warmup && (PROGRAM.warmup.steps || []).length) {
      var wd = !!D.warm[sid], wo = !!S.warmOpen;
      h += '<div class="warm"><div class="warm-head"><button class="warm-check" data-act="toggleWarm" aria-label="' + (wd ? 'Mark warm-up not done' : 'Mark warm-up done') + '"><span class="warm-badge" style="background:' + (wd ? COL.pink : '#2c2c2e') + '">' + I.check(wd ? COL.ink : COL.dim) + '</span></button>' +
        '<button class="warm-toggle" data-act="expandWarm" aria-expanded="' + wo + '">Warm-up' + I.chev + '</button></div>';
      if (wo) {
        h += '<div class="warm-body">' + PROGRAM.warmup.steps.map(function (st, k) {
          return '<div class="warm-step"><span class="step-n">' + (k + 1) + '</span><div class="stack g3"><span style="font-size:14.5px;font-weight:600">' + esc(st.title) + '</span>' + (st.detail ? '<span class="muted" style="font-size:13px;line-height:1.45">' + esc(st.detail) + '</span>' : '') + '</div></div>';
        }).join('') + (PROGRAM.warmup.note ? '<span style="font-size:12.5px;color:#f585b6">' + esc(PROGRAM.warmup.note) + '</span>' : '') + '</div>';
      }
      h += '</div>';
    }
    GROUPS.concat(extraGroups(list)).forEach(function (g) {
      var items = [];
      list.forEach(function (e, i) { if (e.group === g.key) items.push(exCard(e, i, sid, firstTodo)); });
      if (items.length) h += '<div class="group"><span class="eyebrow" style="color:' + g.color + '">' + esc(g.label) + '</span><div class="group-items ' + (g.cls || '') + '">' + items.join('') + '</div></div>';
    });
    if (!list.length && s.kind === 'free') h += '<div class="empty-box">Add your first exercise. Weights you’ve logged before come back automatically.</div>';
    h += S.adding ? addPanel(s, list) : '<button class="btn-add" data-act="openAdd" aria-label="Add exercise">' + I.plus(COL.muted) + '</button>';

    var bottom = '<div class="bottom"><div class="row g8">' + (s.kind === 'free' && !s.saved ? '<button class="btn-secondary" style="height:60px;padding:0 22px;border-radius:20px;background:#1c1c1e;font-size:15px" data-act="openSave">Save</button>' : '') +
      '<button class="btn-primary flex1" data-act="logSession">' + (s.kind === 'free' && !s.saved ? 'Log workout' : 'Log session') + '</button></div></div>';
    var save = S.saving ? '<div class="sheet-back"><button class="scrim" data-act="cancelSave" aria-label="Close"></button>' + savePanel(list) + '</div>' : '';
    return '<div class="screen"><div class="scroll">' + h + '</div>' + bottom + save + sessMenu() + renderKp() + renderToast() + '</div>';
  }
  function extraGroups(list) {
    var known = GROUPS.map(function (g) { return g.key; }), out = [];
    list.forEach(function (e) { if (known.indexOf(e.group) < 0 && !out.some(function (g) { return g.key === e.group; })) out.push({ key: e.group, label: e.group, color: COL.muted }); });
    return out;
  }
  function exCard(e, i, sid, firstTodo) {
    var rev = S.revealed === e.id, revW = e.done ? 196 : 104, u = UNIT[e.unit];
    var t = e.done ? summaryDone(e, sid) : null, open = e.open && e.done;
    var badgeCls = e.done ? 'done' : e.id === firstTodo ? 'now' : '';
    var sumColor = e.done ? COL.pink : e.unit === 'km' ? COL.blue : COL.yellow;
    var summary = e.done ? t.text : lastLabel(e, sid);
    var sumLabel = e.done ? t.delta : (lastTop(e, sid) === null ? 'first time' : prevOf(e, sid).plan ? 'planned' : 'last time');
    var h = '<div class="card-wrap" data-id="' + esc(e.id) + '">';
    h += '<div class="swipe-layer"></div>';
    h += '<div class="swipe-actions' + (rev ? ' show' : '') + '">' + (e.done ? '<button class="btn-undo" data-act="undoEx" data-i="' + i + '">↺ Undo</button>' : '') + '<button class="btn-del" data-act="delEx" data-i="' + i + '">Delete</button></div>';
    h += '<div class="card' + (e.done ? ' done' : '') + (open ? ' open' : '') + (rev ? ' shifted' : '') + '" data-swipe="' + i + '" data-revw="' + revW + '" data-done="' + (e.done ? 1 : 0) + '" style="transform:translateX(' + (rev ? revW : 0) + 'px)">';
    h += '<div class="card-main"><button class="ex-badge ' + badgeCls + '" data-act="toggleEx" data-i="' + i + '" aria-label="' + (e.done ? 'Mark not done' : 'Log as suggested') + '">' + (e.done ? I.check(COL.ink) : (i + 1)) + '</button>';
    h += '<button class="ex-title" data-card-open="1" data-act="openEx" data-i="' + i + '"><span class="ex-name">' + esc(e.alt || e.name) + (e.alt ? I.swap : '') + '</span><span class="ex-target">' + esc(e.vars.length > 1 && effVariant(e) ? effVariant(e) + ' · ' + e.target : e.target) + '</span></button>';
    h += '<span class="ex-sum" style="color:' + sumColor + '" title="' + esc(sumLabel) + '">' + (e.done && t.up ? I.pb : '') + esc(summary) + '</span></div>';
    if (open) {
      var cols = e.unit === 'kg' ? '20px minmax(0,1fr) minmax(0,1fr)' : '20px minmax(0,1fr)';
      h += '<div class="quick-sets">' + e.sets.map(function (s, j) {
        var r = '<div class="qs-row" style="grid-template-columns:' + cols + '"><span class="qs-n">' + (j + 1) + '</span>';
        if (e.unit === 'kg') r += stepper(i, j, 'kg', s.kg, 'kg', 'Weight in kg', 'Less weight', 'More weight');
        r += stepper(i, j, 'reps', s.reps, u.rep, u.rep, 'Fewer', 'More', repKind(e.unit));
        return r + '</div>';
      }).join('') +
        '<div class="row g8" style="margin-top:4px"><button class="btn-primary md flex1" data-act="closeEx" data-i="' + i + '">Log</button><button class="btn-secondary" data-act="cardAddSet" data-i="' + i + '">+ Set</button></div></div>';
    }
    return h + '</div></div>';
  }
  function stepper(i, j, field, val, unitTxt, label, lessL, moreL, kind) {
    var shown = val === '' || val == null ? '–' : val;
    var ctl = field === 'kg' ? kpButton(i, j, val, label)
      : '<select data-change="setVal" data-i="' + i + '" data-j="' + j + '" data-f="' + field + '" data-val="' + esc(val === '' || val == null ? '' : String(val)) + '" aria-label="' + esc(label) + '">' + opts(kind || 'kg') + '</select>';
    return '<div class="stepper"><button data-act="step" data-i="' + i + '" data-j="' + j + '" data-f="' + field + '" data-d="-1" aria-label="' + lessL + '">−</button>' +
      '<label class="pick"><span>' + esc(shown) + '<small> ' + esc(unitTxt) + '</small></span>' + ctl + '</label>' +
      '<button data-act="step" data-i="' + i + '" data-j="' + j + '" data-f="' + field + '" data-d="1" aria-label="' + moreL + '">+</button></div>';
  }
  function addPanel(s, list) {
    var q = S.q || '', qt = q.trim().toLowerCase();
    var have = list.map(function (e) { return (e.alt || e.name).toLowerCase(); });
    var h = '<div class="panel"><div class="row between"><span class="h-sm">Add exercise</span><button class="btn-x" data-act="closeAdd" aria-label="Close">✕</button></div>' +
      '<input id="addQ" type="text" class="field" data-input="q" value="' + esc(q) + '" aria-label="Exercise name" placeholder="Search or type a new one" autocomplete="off" autocapitalize="sentences">';
    if (qt) {
      var hits = libraryPool().filter(function (n) { return have.indexOf(n.toLowerCase()) < 0 && n.toLowerCase().indexOf(qt) >= 0; })
        .sort(function (a, b) { return a.toLowerCase().indexOf(qt) - b.toLowerCase().indexOf(qt); }).slice(0, 4);
      var rows = hits.map(function (n) { var b = lastBadge(n); return '<button data-act="addEx" data-a="' + esc(n) + '">' + esc(n) + '<small style="color:' + (b.known ? COL.yellow : COL.dim) + '">' + esc(b.text) + '</small></button>'; });
      if (!hits.some(function (n) { return n.toLowerCase() === qt; })) rows.push('<button data-act="addEx" data-a="' + esc(q.trim()) + '" data-custom="1">Add “' + esc(q.trim()) + '”<small style="color:' + COL.dim + '">New</small></button>');
      h += '<div class="drop">' + rows.join('') + '</div>';
      h += '<div class="stack g6"><span class="eyebrow tight">New exercise type</span><div class="seg">' + [['kg', 'Weights'], ['bw', 'Bodyweight'], ['s', 'Timed']].map(function (t) {
        return '<button class="' + ((S.cType || 'kg') === t[0] ? 'on' : '') + '" data-act="cType" data-a="' + t[0] + '">' + t[1] + '</button>';
      }).join('') + '</div></div>';
    }
    return h + '</div>';
  }
  function savePanel(list) {
    var sug = suggestName(list);
    var name = S.svName != null ? S.svName : sug;
    return '<div class="sheet"><span class="grabber"></span><span class="h-sm">Save session</span>' +
      '<label class="stack g6"><span class="eyebrow tight">Name</span><input id="svName" type="text" class="field" data-input="svName" value="' + esc(name) + '">' +
      '<span class="muted" style="font-size:12px">' + (list.length ? 'Suggested from your exercises' : 'Add exercises and we’ll suggest a name') + '</span></label>' +
      '<div class="stack g6"><span class="eyebrow tight">Day in your week (optional)</span><div class="daypick">' + [''].concat(DAYS).map(function (dn) {
        return '<button class="' + ((S.svDay || '') === dn ? 'on' : '') + '" data-act="svDay" data-a="' + dn + '">' + (dn || 'None') + '</button>';
      }).join('') + '</div></div>' +
      '<div class="row g8"><button class="btn-secondary" data-act="cancelSave">Cancel</button><button class="btn-primary md flex1" data-act="doSave">Save</button></div></div>';
  }
  function suggestName(list) {
    var count = {};
    list.forEach(function (e) { var n = e.alt || e.name; Object.keys(MUSCLE).some(function (m) { if (MUSCLE[m].test(n)) { count[m] = (count[m] || 0) + 1; return true; } return false; }); });
    var top2 = Object.keys(count).sort(function (a, b) { return count[b] - count[a]; }).slice(0, 2);
    if (!top2.length) return 'Custom workout';
    var cap = function (x) { return x.charAt(0).toUpperCase() + x.slice(1); };
    return top2.length === 1 ? cap(top2[0]) + ' day' : cap(top2[0]) + ' & ' + top2[1];
  }
  function sessMenu() {
    if (!S.sessMenuOpen) return '';
    var st = D.settings, on = st.restOn, s = cur(), list = s ? work(s.id) : [];
    return '<div class="sheet-back"><button class="scrim" data-act="closeSessMenu" aria-label="Close"></button><div class="sheet">' +
      '<span class="grabber"></span><span class="h-sm">Session settings</span>' +
      '<button class="opt" role="switch" aria-checked="' + on + '" data-act="toggleRest" style="border:none"><span class="flex1 stack g2"><span style="font-size:15px;font-weight:600">Rest timer</span><span class="small muted">Starts after each set you tick off</span></span><span class="switch' + (on ? ' on' : '') + '"><i></i></span></button>' +
      (on ? '<div class="rest-rows">' + [['restKg', 'Weighted sets', 'Lifts logged in kg'], ['restBw', 'Bodyweight & timed', 'Holds, runs, no-weight reps']].map(function (r) {
        return '<div class="rest-row"><span class="flex1 stack g2"><span style="font-size:14px;font-weight:600">' + r[1] + '</span><span class="muted" style="font-size:12px">' + r[2] + '</span></span>' +
          '<button data-act="restStep" data-a="' + r[0] + '" data-d="-15" aria-label="15 seconds less">−</button><b>' + fmtRest(st[r[0]]) + '</b><button data-act="restStep" data-a="' + r[0] + '" data-d="15" aria-label="15 seconds more">+</button></div>';
      }).join('') + '</div>' : '') +
      (s && s.kind === 'free' ? '<button class="opt" role="switch" aria-checked="' + !!s.pinned + '" data-act="togglePin" data-a="' + esc(s.id) + '" style="border:none"><span class="flex1 stack g2"><span style="font-size:15px;font-weight:600">Pin to This week</span><span class="small muted">' +
        esc(s.saved ? 'Shows it as a tile on This week' : list.length ? 'Saves it as “' + suggestName(list) + '” and shows it on This week' : 'Add exercises first, then pin it') + '</span></span><span class="switch' + (s.pinned ? ' on' : '') + '"><i></i></span></button>' : '') +
      '<button class="btn-primary sh" data-act="closeSessMenu">Done</button></div></div>';
  }
  // Weight wheel: whole kilos + .0/.5, like an alarm-clock picker.
  var KP_H = 44;
  function renderKp() {
    var k = S.kp; if (!k) return '';
    var ints = ''; for (var z = 0; z <= 250; z++) ints += '<div data-v="' + z + '">' + z + '</div>';
    return '<div class="sheet-back top"><button class="scrim" data-act="kpCancel" aria-label="Close"></button><div class="sheet">' +
      '<span class="grabber"></span><div class="kp-head"><span class="stack g2" style="min-width:0"><span class="h-sm">Weight</span><span class="sub">' + esc(k.label) + '</span></span>' +
      '<span class="kp-val" data-kp-val="1">' + kpText() + '</span></div>' +
      '<div class="kp-box"><span class="kp-band"></span>' +
        '<div class="kp-col int" data-kp="w"><div class="kp-pad"></div>' + ints + '<div class="kp-pad"></div></div>' +
        '<div class="kp-col dec" data-kp="h"><div class="kp-pad"></div><div data-v="0">.0</div><div data-v="1">.5</div><div class="kp-pad"></div></div>' +
        '<span class="kp-unit">kg</span><span class="kp-fade t"></span><span class="kp-fade b"></span></div>' +
      '<button class="btn-primary sh" data-act="kpDone">Done</button></div></div>';
  }
  function kpText() { return S.kp.w + (S.kp.h ? '.5' : '') + ' kg'; }
  function kpSync() {
    if (!S.kp) return;
    var a = app.querySelector('[data-kp="w"]'), b = app.querySelector('[data-kp="h"]');
    if (a) a.scrollTop = S.kp.w * KP_H; if (b) b.scrollTop = S.kp.h * KP_H;
  }

  // ================= RENDER: EXERCISE =================
  // Supersets are free weights only: never offer a machine or cable swap there.
  function okInSuperset(n) {
    if (/machine|cable|smith|pulldown|pec deck|stack|pallof|leg press|hack squat|ham(string)? curl|leg ext/i.test(n)) return false;
    var pe = programExercise(n);
    return !(pe && (pe.variants || []).some(function (v) { return /machine|cable/i.test(varName(v)); }));
  }
  function altPool(E, aq) {
    var at = aq.trim().toLowerCase();
    var okHere = function (n) { return E.group !== 'ss' || okInSuperset(n); };
    var base = E.alts.filter(okHere).map(function (n, k) { return { name: n, why: k === 0 ? 'Closest match' : 'From your plan' }; });
    return at ? base.concat(libraryPool().filter(function (n) { return E.alts.indexOf(n) < 0 && n !== E.name && okHere(n); }).map(function (n) { return { name: n, why: 'From your library' }; }))
      .filter(function (o) { return o.name.toLowerCase().indexOf(at) >= 0; }).slice(0, 4) : base;
  }
  function altOptions(E, aq, act) {
    var pool = altPool(E, aq), at = aq.trim().toLowerCase();
    return pool.map(function (o) {
      var b = lastBadge(o.name);
      return '<button class="alt-opt' + (o.name === E.alt ? ' on' : '') + '" data-act="' + act + '" data-a="' + esc(o.name) + '"><span class="flex1 stack g2"><span style="font-size:15px;font-weight:600">' + esc(o.name) + '</span><span class="muted" style="font-size:12px">' + o.why + '</span></span><span style="font-size:14px;font-weight:600;color:' + (b.known ? COL.yellow : COL.muted) + '">' + esc(b.text) + '</span></button>';
    }).join('') +
      '<label class="search">' + I.search + '<input id="altQ" type="text" data-input="aq" value="' + esc(aq) + '" placeholder="Or type an exercise name" aria-label="Search exercises" autocomplete="off"></label>' +
      (aq.trim() && !pool.some(function (o) { return o.name.toLowerCase() === at; }) ? '<button class="btn-addset" style="color:#f6f6f2;font-weight:600" data-act="' + act + '" data-a="' + esc(aq.trim().slice(0, 60)) + '">Use “' + esc(aq.trim()) + '”</button>' : '');
  }
  // The run of superset exercises around index xi (2+ in a row), else null.
  function supersetOf(list, xi) {
    if (!list[xi] || list[xi].group !== 'ss') return null;
    var lo = xi, hi = xi;
    while (lo > 0 && list[lo - 1].group === 'ss') lo--;
    while (hi < list.length - 1 && list[hi + 1].group === 'ss') hi++;
    if (hi === lo) return null;
    var idx = []; for (var k = lo; k <= hi; k++) idx.push(k);
    return idx;
  }
  var LET = 'ABCDEF';

  function renderExercise() {
    var s = cur(); if (!s) { S.screen = 'week'; return renderWeek(); }
    var list = work(s.id), sid = s.id;
    if (!list.length) { S.screen = 'session'; return renderSession(); }
    var xi = Math.min(S.exIdx || 0, list.length - 1), E = list[xi], EU = UNIT[E.unit];
    var ssIdx = supersetOf(list, xi);
    var h = '<div class="row between"><button class="btn-back" data-act="backToSession">' + I.back + esc(s.kind === 'run' ? 'Runs' : s.kind === 'free' && !s.saved ? 'Workout' : s.name) + '</button>' +
      '<button class="btn-icon" data-act="openMenu" aria-label="Exercise options">' + I.dots + '</button></div>';

    if (ssIdx) h += supersetBody(list, ssIdx);
    else {
      var planned = E.vars.length ? E.vars.map(varName) : ['As planned'];
      var tabs = planned.concat(['Alternative']);
      var curTab = (E.alt || S.picking) ? 'Alternative' : (effVariant(E) || planned[0]);
      h += '<div class="stack g6"><h1 class="h-lg">' + esc(E.alt || E.name) + '</h1><span style="font-size:14px;color:' + (E.alt ? COL.pink : COL.muted) + '">' + esc(E.alt ? 'Instead of ' + E.name + ' · same sets and rest' : E.target) + '</span></div>';
      h += '<div class="tabs" style="grid-template-columns:repeat(' + tabs.length + ',minmax(0,1fr))">' + tabs.map(function (v) {
        return '<button class="' + (v === curTab ? 'on' : '') + '" data-act="pickTab" data-a="' + esc(v) + '">' + esc(v) + '</button>';
      }).join('') + '</div>';
      if (curTab === 'Alternative' && (!E.alt || S.picking)) {
        var aq = S.aq || '';
        h += '<div class="panel p14"><span class="eyebrow tight">' + (aq.trim() ? 'Matches' : 'Best alternatives') + '</span>' + altOptions(E, aq, 'chooseAlt') + '</div>';
      }
      if (E.alt && !S.picking) h += '<div class="swapline"><span class="flex1" style="font-size:14px">Swapped to <b style="font-weight:600;color:#f6f68c">' + esc(E.alt) + '</b></span><button data-act="changeAlt">Change</button></div>';

      var prev = prevOf(E, sid);
      var vName = effVariant(E);
      var heading = prev.sets.length ? (prev.plan ? 'From your program' : 'Last time' + (vName && E.vars.length > 1 ? ' · ' + vName : '') + (prev.date ? ' · ' + niceDate(prev.date) : '')) : (vName && E.vars.length > 1 ? 'First time on ' + vName : 'First time');
      var line = prev.sets.length ? prev.sets.map(function (x) { return E.unit === 'kg' ? (x.kg == null ? '–' : x.kg) + ' × ' + x.reps : x.reps + ' ' + EU.rep; }).join(' · ') : 'No history yet';
      h += '<div class="last"><span class="eyebrow tight">' + esc(heading) + '</span><span class="tabnum" style="font-size:15px;font-weight:600">' + esc(line) + '</span><span class="hint">' + I.up + esc(suggestion(E, sid, prev)) + '</span></div>';

      var cols = E.unit === 'kg' ? '44px minmax(0,1fr) minmax(0,1fr) 52px' : '44px minmax(0,1fr) 52px';
      var topStyle = /^Top set/i.test(E.target);
      h += '<div class="stack g8"><div class="set-head" style="grid-template-columns:' + cols + '"><span>Set</span>' + (E.unit === 'kg' ? '<span>kg</span>' : '') + '<span>' + EU.rep + '</span><span></span></div>';
      h += E.sets.map(function (x, j) {
        var lbl = topStyle ? (j === 0 ? 'TOP' : 'B' + j) : String(j + 1);
        var r = '<div class="set-row' + (x.done ? ' done' : '') + '" style="grid-template-columns:' + cols + '"><span class="set-label">' + lbl + '</span>';
        if (E.unit === 'kg') r += cell(xi, j, 'kg', x.kg, 'kg', 'Weight in kg', 'kg');
        r += cell(xi, j, 'reps', x.reps, EU.rep, EU.rep, repKind(E.unit));
        r += '<button class="check" data-act="toggleSet" data-i="' + xi + '" data-j="' + j + '" aria-label="' + (x.done ? 'Mark set not done' : 'Mark set done') + '">' + I.check(x.done ? COL.ink : COL.dim, 20) + '</button></div>';
        return r;
      }).join('');
      h += '<button class="btn-addset" data-act="exAddSet" data-i="' + xi + '">+ Add set</button></div>';
    }

    var restLeft = S.restEnd ? Math.max(0, Math.ceil((S.restEnd - Date.now()) / 1000)) : 0;
    var lastOfThis = ssIdx ? ssIdx[ssIdx.length - 1] : xi, isLast = lastOfThis >= list.length - 1;
    var bottom = '<div class="bottom">';
    if (restLeft > 0) bottom += '<div class="rest"><div class="stack flex1"><span class="rest-label">' + (ssIdx && S.restRound ? 'Rest · after round ' + S.restRound : 'Rest') + '</span><span class="big-num" data-bind="rest">' + fmtRest(restLeft) + '</span></div>' +
      '<button class="round" data-act="restAdj" data-d="-15" aria-label="15 seconds less">−15</button><button class="round" data-act="restAdj" data-d="15" aria-label="15 seconds more">+15</button><button class="skip" data-act="restSkip">Skip</button></div>';
    bottom += '<button class="btn-primary" data-act="logNext">' + (ssIdx ? (isLast ? 'Log superset & finish' : 'Log superset & next') : isLast ? 'Log & back to session' : 'Log & next exercise') + '</button></div>';

    var menu = '';
    if (S.menuOpen) {
      menu = '<div class="sheet-back"><button class="scrim" data-act="closeMenu" aria-label="Close"></button><div class="sheet"><span class="grabber"></span><span class="h-sm">Exercise type</span><div class="stack g8">' +
        [['kg', 'Weights × reps', 'Log kg and reps per set'], ['bw', 'Bodyweight × reps', 'Reps only, no weight'], ['s', 'Timed hold', 'Seconds per set, e.g. planks'], ['km', 'Distance', 'Kilometres, e.g. runs']].map(function (t) {
          return '<button class="opt' + (E.unit === t[0] ? ' on' : '') + '" data-act="setType" data-a="' + t[0] + '"><span class="flex1 stack g2"><span style="font-size:15px;font-weight:600">' + t[1] + '</span><span class="small muted">' + t[2] + '</span></span><span class="radio"></span></button>';
        }).join('') + '</div><button class="btn-primary sh" data-act="closeMenu">Done</button></div></div>';
    }
    return '<div class="screen"><div class="scroll ex">' + h + '</div>' + bottom + menu + ssAltSheet(list, ssIdx) + renderKp() + renderToast() + '</div>';
  }
  // Superset as rounds: A1, B1, rest, A2, B2, rest…
  function supersetBody(list, ssIdx) {
    var SX = ssIdx.map(function (k) { return list[k]; });
    var nR = Math.max.apply(null, SX.map(function (x) { return x.sets.length; }));
    var h = '<div class="ss-names"><span class="ss-sub">Superset · ' + nR + ' round' + (nR === 1 ? '' : 's') + '</span>' + SX.map(function (x, k) {
      return '<div class="ss-name"><span class="ss-badge">' + LET[k] + '</span><span class="flex1 stack g3"><span class="ss-title">' + esc(x.alt || x.name) + '</span>' +
        (x.alt ? '<span style="font-size:12.5px;color:#f585b6">Instead of ' + esc(x.name) + '</span>' : '<span class="small muted">' + esc(x.target) + '</span>') + '</span>' +
        '<button class="btn-icon" data-act="openSsAlt" data-i="' + ssIdx[k] + '" aria-label="Choose an alternative for ' + esc(x.alt || x.name) + '">' + I.swap24 + '</button></div>';
    }).join('') + '</div>';
    var active = -1;
    for (var r = 0; r < nR && active < 0; r++) { if (!SX.every(function (x) { return !x.sets[r] || x.sets[r].done; })) active = r; }
    for (var r2 = 0; r2 < nR; r2++) {
      h += '<div class="ss-round' + (r2 === active ? ' on' : '') + '"><span class="round-label">Round ' + (r2 + 1) + '</span>';
      SX.forEach(function (x, k) {
        var sv = x.sets[r2]; if (!sv) return;
        var gi = ssIdx[k], U = UNIT[x.unit];
        var cols = '40px ' + (x.unit === 'kg' ? 'minmax(0,1fr) ' : '') + 'minmax(0,1fr) 52px';
        h += '<div class="set-row' + (sv.done ? ' done' : '') + '" style="grid-template-columns:' + cols + '"><span style="display:grid;place-items:center"><span class="ss-badge sm">' + LET[k] + '</span></span>';
        if (x.unit === 'kg') h += cell(gi, r2, 'kg', sv.kg, 'kg', 'Weight in kg', 'kg', 'kg');
        h += cell(gi, r2, 'reps', sv.reps, U.rep, U.rep, repKind(x.unit), U.rep);
        h += '<button class="check" data-act="toggleSet" data-i="' + gi + '" data-j="' + r2 + '" data-ss="' + (k === SX.length - 1 ? r2 + 1 : '') + '" aria-label="' + (sv.done ? 'Undo ' : 'Done: ') + LET[k] + (r2 + 1) + '">' + I.check(sv.done ? COL.ink : COL.dim, 20) + '</button></div>';
      });
      h += '</div>';
    }
    return h + '<button class="btn-round" data-act="ssAddRound" aria-label="Add round">+</button>';
  }
  function ssAltSheet(list, ssIdx) {
    if (S.ssAlt == null || !ssIdx || ssIdx.indexOf(S.ssAlt) < 0) return '';
    var AX = list[S.ssAlt], aq = S.aq || '';
    return '<div class="sheet-back"><button class="scrim" data-act="closeSsAlt" aria-label="Close"></button><div class="sheet"><span class="grabber"></span>' +
      '<span class="stack g2"><span class="h-sm">Alternative for ' + LET[ssIdx.indexOf(S.ssAlt)] + '</span><span class="small muted">' + esc(AX.alt ? 'Now doing ' + AX.alt + ' instead of ' + AX.name : 'Instead of ' + AX.name + ' · same sets and rest') + '</span></span>' +
      altOptions(AX, aq, 'chooseSsAlt') +
      (AX.alt ? '<button class="btn-addset" style="color:#f6f6f2;font-weight:600" data-act="chooseSsAlt" data-a="">Back to ' + esc(AX.name) + '</button>' : '') +
      '</div></div>';
  }
  function cell(i, j, field, val, placeholder, label, kind, unitTxt) {
    var empty = val === '' || val == null;
    var shown = '<span class="' + (empty ? 'empty' : '') + '">' + esc(empty ? placeholder : val) + (unitTxt && !empty ? '<span class="unit-s">' + esc(unitTxt) + '</span>' : '') + '</span>';
    if (field === 'kg') return '<label class="cell">' + shown + kpButton(i, j, val, label) + '</label>';
    return '<label class="cell">' + shown + '<select data-change="setVal" data-i="' + i + '" data-j="' + j + '" data-f="' + field + '" data-val="' + esc(empty ? '' : String(val)) + '" aria-label="' + esc(label) + '">' + opts(kind) + '</select></label>';
  }
  function kpButton(i, j, val, label) {
    return '<button type="button" data-act="openKp" data-i="' + i + '" data-j="' + j + '" aria-label="' + esc(label) + (val === '' || val == null ? '' : ', ' + val + ' kg') + '"></button>';
  }

  // ================= RENDER: PAST =================
  var PIN_W = 96;
  function renderPast() {
    var past = D.free.filter(function (s) { return s.saved || s.logged; });
    var h = '<div class="row"><button class="btn-back" data-act="goWeek">' + I.back + 'This week</button></div>' +
      '<h1 class="h-xl" style="margin-top:-6px">Past workouts</h1>';
    if (!past.length) h += '<div class="empty-box">Nothing here yet. Workouts you start with “Custom” show up here once you log or save them.</div>';
    h += '<div class="stack g8">' + past.map(function (s) {
      var bits = [s.ex.length + ' exercise' + (s.ex.length === 1 ? '' : 's')];
      if (s.days.length) bits.push('every ' + s.days[0]);
      bits.push(s.pinned ? 'pinned' : s.saved ? 'saved' : 'logged, not saved');
      var rev = S.pastRev === s.id;
      return '<div class="past-wrap"><button class="pin-btn" data-act="togglePin" data-a="' + esc(s.id) + '"' + (rev ? '' : ' tabindex="-1"') + '>' + I.pin + (s.pinned ? 'Unpin' : 'Pin') + '</button>' +
        '<div class="past-item" role="button" tabindex="0" data-pswipe="' + esc(s.id) + '" data-act="openPast" data-a="' + esc(s.id) + '" style="transform:translateX(' + (rev ? -PIN_W : 0) + 'px)">' +
        '<span class="past-initial' + (s.pinned ? ' pinned' : '') + '">' + esc(s.name.charAt(0).toUpperCase()) + '</span>' +
        '<span class="flex1 stack g3"><span style="font-size:15px;font-weight:600;line-height:1.25">' + esc(s.name) + '</span><span class="small muted">' + esc(bits.join(' · ')) + '</span></span>' +
        '<span style="flex:none;font-size:14px;font-weight:600;color:#f6f68c">Start</span></div></div>';
    }).join('') + '</div>';
    if (past.length) h += '<span style="font-size:12.5px;color:#6e6e73;text-align:center">Swipe a workout left to pin it to This week</span>';
    return '<div class="screen"><div class="scroll">' + h + '</div>' + renderToast() + '</div>';
  }

  // ================= RENDER LOOP =================
  var app = document.getElementById('app');
  function render() {
    var sc = app.querySelector('.scroll'), prevScreen = app.getAttribute('data-screen'), top = sc ? sc.scrollTop : 0;
    var ae = document.activeElement, fid = ae && ae.id, selS = null, selE = null;
    if (fid) { try { selS = ae.selectionStart; selE = ae.selectionEnd; } catch (e) { /* not a text field */ } }
    var html = S.screen === 'session' ? renderSession() : S.screen === 'exercise' ? renderExercise() : S.screen === 'past' ? renderPast() : renderWeek();
    app.innerHTML = html;
    app.setAttribute('data-screen', S.screen);
    Array.prototype.forEach.call(app.querySelectorAll('select[data-val]'), function (s) { s.value = s.getAttribute('data-val'); });
    var sc2 = app.querySelector('.scroll');
    if (sc2) sc2.scrollTop = (S.top || prevScreen !== S.screen) ? 0 : top;
    S.top = false;
    if (fid) { var el = document.getElementById(fid); if (el) { try { el.focus({ preventScroll: true }); if (selS != null) el.setSelectionRange(selS, selE); } catch (e) { /* ignore */ } } }
    kpSync();
  }
  function commit() { save(); render(); }
  var toastT = null;
  function toast(msg) { S.toast = msg; clearTimeout(toastT); toastT = setTimeout(function () { S.toast = null; render(); }, 2200); if (app) render(); }

  // ================= ACTIONS =================
  function E_(i) { return work(S.sid)[+i]; }
  function setDoneEx(i, done) {
    var e = E_(i); e.done = done; e.open = done; e.sets.forEach(function (s) { s.done = done; });
    if (done) startClock(S.sid);
  }
  function resetTo(e, alt) {
    e.alt = alt;
    e.unit = alt ? (lastLogged(alt) || {}).unit || e.baseUnit : ((e.ver && varUnit(e.vars, e.ver)) || e.baseUnit);
    fillSets(e, S.sid);
  }

  function addExercise(name, chosenUnit) {
    var s = cur(), h = lastLogged(name), pe = programExercise(name);
    var unit = h ? h.unit : pe ? (pe.unit || 'kg') : chosenUnit;
    var n = h ? h.sets.length : pe ? normSets(pe.sets, unit).length : 2;
    var e = mkEx({ name: name, unit: unit, group: s.kind === 'free' ? 'list' : 'add', target: n + ' sets · straight', sets: pe ? pe.sets : n, alternatives: pe ? pe.alternatives : [] }, work(s.id).length, s.id);
    work(s.id).push(e);
    S.adding = false; S.q = '';
    commit();
  }

  var ACT = {
    goWeek: function () {
      var s = cur();
      if (s && s.kind === 'free' && !s.saved && !s.logged && !work(s.id).length) { D.free = D.free.filter(function (x) { return x.id !== s.id; }); delete D.work[s.id]; delete D.sess[s.id]; save(); }
      go('week', { revealed: null, adding: false, saving: false, sessMenuOpen: false, kp: null });
    },
    goPast: function () { go('past', { pastRev: null, weekMenu: false, wday: null }); },
    goThisWeek: function () { S.wk = 0; S.wday = null; render(); },
    openDay: function (el) { S.wday = +el.dataset.a; render(); },
    closeDay: function () { S.wday = null; render(); },
    openWeekMenu: function () { S.weekMenu = true; render(); },
    closeWeekMenu: function () { S.weekMenu = false; render(); },
    togglePin: function (el) {
      var s = getSession(el.dataset.a); if (!s || s.kind !== 'free') return;
      var list = s.saved ? [] : D.work[s.id] || [];
      if (!s.saved) {
        if (!list.length && !s.ex.length) return toast('Add exercises first, then pin it');
        s.saved = true; s.name = s.focus = suggestName(list.length ? list : s.ex); s.min = Math.max(20, (list.length || s.ex.length) * 8);
        if (list.length) s.ex = templateFrom(list);
      }
      s.pinned = !s.pinned; S.pastRev = null; commit();
    },
    openSession: function (el) { go('session', { sid: el.dataset.a, adding: false, saving: false, revealed: null, warmOpen: false }); },
    justWorkout: function () {
      var id = 'W' + Date.now().toString(36);
      D.free.push({ id: id, name: 'Workout', focus: 'Just workout', min: 0, days: [], kind: 'free', saved: false, logged: false, ex: [] });
      D.work[id] = []; startClock(id); save();
      go('session', { sid: id, adding: true, saving: false, q: '' });
    },
    openPast: function (el) {
      if (S.pastRev) { S.pastRev = null; return render(); }
      var s = getSession(el.dataset.a); if (!s) return;
      if (sess(s.id).done || !D.work[s.id]) { delete D.work[s.id]; D.sess[s.id] = null; delete D.sess[s.id]; }
      save(); go('session', { sid: s.id, adding: false, saving: false });
    },
    copyLog: function () {
      copyText(buildLogText()).then(function () { S.copied = true; render(); setTimeout(function () { S.copied = false; S.weekMenu = false; render(); }, 1200); },
        function () { toast("Copy failed — try again"); });
    },
    openImport: function () { S.weekMenu = false; S.importOpen = true; S.importErr = null; render(); var t = document.getElementById('importText'); if (t) t.focus(); },
    closeImport: function () { S.importOpen = false; render(); },
    doImport: function () {
      var txt = (S.importText || '').trim(), p;
      var m = txt.match(/\{[\s\S]*\}/); // tolerate a ```json fence around it
      try { p = JSON.parse(m ? m[0] : txt); } catch (e) { S.importErr = 'That isn’t valid JSON. Copy the whole program block and try again.'; return render(); }
      var err = validProgram(p); if (err) { S.importErr = err; return render(); }
      if (!p.updated) p.updated = new Date().toISOString().slice(0, 16);
      D.programOverride = p; D.overrideBase = FILE_PROGRAM ? (FILE_PROGRAM.updated || '') : ''; applyProgram();
      S.importOpen = false; S.importText = ''; toast('Program loaded: ' + (p.name || 'unnamed'));
    },
    resetProgram: function () { D.programOverride = null; applyProgram(); S.importOpen = false; toast('Using the built-in program'); },

    // session
    toggleSession: function () { var ss = sess(S.sid); if (ss.running) { ss.acc = elapsed(ss); ss.running = false; ss.start = null; } else { ss.running = true; ss.start = Date.now(); } commit(); },
    logSession: function () {
      var s = cur(); logSession(S.sid);
      go('week', { revealed: null, adding: false, saving: false });
      toast(s && s.kind === 'run' && !sess(s.id).done ? 'Run logged' : S.lastAssumed ? 'Session logged · ' + S.lastAssumed + ' unticked logged as last time' : 'Session logged');
    },
    openSessMenu: function () { S.sessMenuOpen = true; render(); },
    closeSessMenu: function () { S.sessMenuOpen = false; render(); },
    toggleRest: function () { D.settings.restOn = !D.settings.restOn; if (!D.settings.restOn) S.restEnd = null; commit(); },
    restStep: function (el) { var k = el.dataset.a; D.settings[k] = Math.max(15, Math.min(600, D.settings[k] + +el.dataset.d)); commit(); },
    toggleWarm: function () { D.warm[S.sid] = !D.warm[S.sid]; commit(); },
    expandWarm: function () { S.warmOpen = !S.warmOpen; render(); },
    toggleEx: function (el) { var e = E_(el.dataset.i); setDoneEx(el.dataset.i, !e.done); S.revealed = null; commit(); },
    openEx: function (el) { if (S.revealed) { S.revealed = null; return render(); } go('exercise', { exIdx: +el.dataset.i, picking: false, aq: '', restEnd: null, menuOpen: false }); },
    closeEx: function (el) { E_(el.dataset.i).open = false; commit(); },
    cardAddSet: function (el) { var e = E_(el.dataset.i), l = e.sets[e.sets.length - 1] || { kg: '', reps: '' }; e.sets.push({ kg: l.kg, reps: l.reps, done: true }); commit(); },
    undoEx: function (el) { setDoneEx(el.dataset.i, false); S.revealed = null; commit(); },
    delEx: function (el) { work(S.sid).splice(+el.dataset.i, 1); S.revealed = null; commit(); },
    step: function (el) {
      var e = E_(el.dataset.i), c = e.sets[+el.dataset.j], f = el.dataset.f;
      var st = f === 'kg' ? 1 : UNIT[e.unit].step;
      c[f] = Math.max(0, r1((num(c[f]) || 0) + st * +el.dataset.d)); commit();
    },
    openAdd: function () { S.adding = true; S.q = ''; render(); var q = document.getElementById('addQ'); if (q) q.focus(); },
    closeAdd: function () { S.adding = false; S.q = ''; render(); },
    cType: function (el) { S.cType = el.dataset.a; render(); },
    addEx: function (el) { addExercise(el.dataset.a.slice(0, 60), S.cType || 'kg'); },
    openSave: function () { S.saving = true; S.svName = null; S.svDay = ''; render(); },
    cancelSave: function () { S.saving = false; render(); },
    svDay: function (el) { S.svDay = el.dataset.a; render(); },
    doSave: function () {
      var s = cur(), list = work(s.id), nm = (S.svName != null ? S.svName : suggestName(list)).trim() || suggestName(list);
      s.saved = true; s.name = nm; s.focus = nm; s.days = S.svDay ? [S.svDay] : []; s.min = Math.max(20, list.length * 8); s.ex = templateFrom(list);
      S.saving = false; commit(); toast('Saved “' + nm + '”');
    },

    // exercise
    backToSession: function () { go('session', { restEnd: null, picking: false, menuOpen: false, ssAlt: null, kp: null }); },
    pickTab: function (el) {
      var v = el.dataset.a, xi = S.exIdx, e = work(S.sid)[xi];
      if (v === 'Alternative') { S.picking = !e.alt; S.aq = ''; return render(); }
      // Switching version switches history too (rule: a different version is a different exercise).
      e.alt = null; e.ver = v === 'As planned' ? null : v;
      e.unit = (e.ver && varUnit(e.vars, e.ver)) || e.baseUnit;
      fillSets(e, S.sid); S.picking = false; S.aq = ''; commit();
    },
    chooseAlt: function (el) { resetTo(work(S.sid)[S.exIdx], el.dataset.a); S.picking = false; S.aq = ''; commit(); },
    changeAlt: function () { S.picking = true; render(); },
    toggleSet: function (el) {
      var e = E_(el.dataset.i), x = e.sets[+el.dataset.j], now = !x.done;
      x.done = now; e.done = e.sets.every(function (y) { return y.done; });
      // In a superset the rest starts only after the last exercise of the round.
      var ss = el.dataset.ss, restNow = ss === undefined || ss !== '';
      if (now) { startClock(S.sid); if (D.settings.restOn && restNow) { S.restEnd = Date.now() + (e.unit === 'kg' ? D.settings.restKg : D.settings.restBw) * 1000; S.restRound = ss ? +ss : null; } }
      commit();
    },
    exAddSet: function (el) { var e = E_(el.dataset.i), l = e.sets[e.sets.length - 1] || { kg: '', reps: '' }; e.sets.push({ kg: l.kg, reps: l.reps, done: false }); e.done = false; commit(); },
    ssAddRound: function () {
      var list = work(S.sid);
      (supersetOf(list, S.exIdx) || []).forEach(function (k) { var y = list[k], l = y.sets[y.sets.length - 1] || { kg: '', reps: '' }; y.sets.push({ kg: l.kg, reps: l.reps, done: false }); y.done = false; });
      commit();
    },
    openSsAlt: function (el) { S.ssAlt = +el.dataset.i; S.aq = ''; render(); },
    closeSsAlt: function () { S.ssAlt = null; S.aq = ''; render(); },
    chooseSsAlt: function (el) { var e = work(S.sid)[S.ssAlt]; if (e) resetTo(e, el.dataset.a || null); S.ssAlt = null; S.aq = ''; commit(); },
    logNext: function () {
      var list = work(S.sid), xi = S.exIdx, idx = supersetOf(list, xi) || [xi], last = idx[idx.length - 1];
      idx.forEach(function (k) { var e = list[k]; e.sets.forEach(function (y) { y.done = true; }); e.done = true; e.open = false; });
      startClock(S.sid); save();
      if (last >= list.length - 1) go('session', { restEnd: null, picking: false, ssAlt: null });
      else go('exercise', { exIdx: last + 1, restEnd: null, picking: false, aq: '', ssAlt: null });
    },
    openKp: function (el) {
      var i = +el.dataset.i, j = +el.dataset.j, e = E_(i), x = e.sets[j];
      var v = num(x.kg); if (v === null) { var p = e.sets.filter(function (y) { return num(y.kg) !== null; })[0]; v = p ? num(p.kg) : 20; }
      var ss = S.screen === 'exercise' ? supersetOf(work(S.sid), S.exIdx) : null;
      var lbl = ss ? LET[ss.indexOf(i)] + (j + 1) + ' · ' + (e.alt || e.name)
        : (e.alt || e.name) + ' · ' + (S.screen === 'exercise' && /^Top set/i.test(e.target) ? (j === 0 ? 'TOP' : 'B' + j) : 'set ' + (j + 1));
      S.kp = { i: i, j: j, label: lbl, w: Math.max(0, Math.min(250, Math.floor(v))), h: v - Math.floor(v) >= 0.25 ? 1 : 0 };
      render();
    },
    kpCancel: function () { S.kp = null; render(); },
    kpDone: function () { var k = S.kp; if (k) { var e = E_(k.i); if (e && e.sets[k.j]) e.sets[k.j].kg = k.w + (k.h ? 0.5 : 0); } S.kp = null; commit(); },
    restAdj: function (el) { var d = +el.dataset.d * 1000; S.restEnd = Math.max(Date.now() + 1000, (S.restEnd || Date.now()) + d); render(); },
    restSkip: function () { S.restEnd = null; render(); },
    openMenu: function () { S.menuOpen = true; render(); },
    closeMenu: function () { S.menuOpen = false; render(); },
    setType: function (el) {
      var t = el.dataset.a, e = E_(S.exIdx); if (e.unit === t) return;
      var from = e.unit; e.unit = t;
      e.sets.forEach(function (s) {
        if (t === 'kg' && from !== 'kg') s.kg = '';
        if (t !== 'kg') s.kg = 0;
        if (t !== from) s.reps = defReps(t);
      });
      commit();
    }
  };
  var CHANGE = {
    setVal: function (el) {
      var e = E_(el.dataset.i), v = el.value;
      e.sets[+el.dataset.j][el.dataset.f] = v === '' ? '' : parseFloat(v); commit();
    }
  };
  var INPUT = {
    q: function (el) { S.q = el.value; render(); },
    aq: function (el) { S.aq = el.value; render(); },
    svName: function (el) { S.svName = el.value; },
    importText: function (el) { S.importText = el.value; }
  };

  var suppressClick = false;
  app.addEventListener('click', function (ev) {
    if (suppressClick) { suppressClick = false; ev.preventDefault(); return; }
    var el = ev.target.closest('[data-act]'); if (!el || !app.contains(el)) return;
    var fn = ACT[el.dataset.act]; if (fn) fn(el, ev);
  });
  app.addEventListener('change', function (ev) { var el = ev.target.closest('[data-change]'); if (el && CHANGE[el.dataset.change]) CHANGE[el.dataset.change](el, ev); });
  app.addEventListener('input', function (ev) { var el = ev.target.closest('[data-input]'); if (el && INPUT[el.dataset.input]) INPUT[el.dataset.input](el, ev); });

  // ---------- swipe on exercise cards ----------
  // Swipe left past 90px: log the exercise as suggested. Swipe right: reveal Undo / Delete.
  var drag = null;
  app.addEventListener('pointerdown', function (ev) {
    var card = ev.target.closest('.card[data-swipe]'); if (!card) return;
    if (ev.target.closest('button:not([data-card-open]), a, input, select, label')) return;
    drag = { card: card, i: +card.dataset.swipe, x: ev.clientX, y: ev.clientY, pid: ev.pointerId, captured: false, rev: card.classList.contains('shifted'), revW: +card.dataset.revw, dx: 0,
      onTitle: !!ev.target.closest('[data-card-open]'), onMain: !!ev.target.closest('.card-main') };
  });
  app.addEventListener('pointermove', function (ev) {
    if (!drag || ev.pointerId !== drag.pid) return;
    var dx = ev.clientX - drag.x, dy = ev.clientY - drag.y;
    if (!drag.captured) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { drag = null; return; }
      if (Math.abs(dx) > 8) { drag.captured = true; try { drag.card.setPointerCapture(drag.pid); } catch (e) { /* ignore */ } drag.card.classList.add('dragging'); }
    }
    if (!drag.captured) return;
    var pos = Math.max(-200, Math.min(220, dx + (drag.rev ? drag.revW : 0)));
    drag.dx = dx;
    drag.card.style.transform = 'translateX(' + pos + 'px)';
    var wrap = drag.card.parentNode, layer = wrap.querySelector('.swipe-layer'), acts = wrap.querySelector('.swipe-actions');
    var done = drag.card.dataset.done === '1';
    layer.className = 'swipe-layer' + (pos < 0 ? (done ? ' right' : ' left') : '');
    layer.textContent = pos < 0 ? (done ? '↺ Not done' : 'Done ✓') : '';
    acts.classList.toggle('show', pos > 0);
  });
  function endDrag(ev, cancelled) {
    if (!drag || ev.pointerId !== drag.pid) return;
    var d = drag; drag = null;
    if (!d.captured) {
      if (cancelled) return;
      if (d.rev) { S.revealed = null; suppressClick = true; setTimeout(function () { suppressClick = false; }, 0); return render(); }
      var e = work(S.sid)[d.i];
      // Tapping the top of an expanded card closes it and puts it back to not done,
      // so a card swiped by mistake can be dismissed without filling it in.
      if (e.open && e.done) {
        if (!d.onMain) return;
        setDoneEx(d.i, false); suppressClick = true; setTimeout(function () { suppressClick = false; }, 0); return commit();
      }
      if (!d.onTitle) go('exercise', { exIdx: d.i, picking: false, aq: '', restEnd: null, menuOpen: false });
      return;
    }
    suppressClick = true; setTimeout(function () { suppressClick = false; }, 0);
    if (cancelled) return render();
    var ex = work(S.sid)[d.i], id = ex.id;
    if (d.rev) { if (d.dx < -40) S.revealed = null; return render(); }
    if (d.dx < -90) { setDoneEx(d.i, !ex.done); if (!ex.done) ex.open = false; S.revealed = null; return commit(); }
    if (d.dx > 60) S.revealed = id; else S.revealed = null;
    render();
  }
  app.addEventListener('pointerup', function (ev) { endDrag(ev, false); });
  app.addEventListener('pointercancel', function (ev) { endDrag(ev, true); });

  // ---------- swipe the week strip to browse past weeks; swipe a past workout left to pin ----------
  var hs = null;
  app.addEventListener('pointerdown', function (ev) {
    var wEl = ev.target.closest('[data-wswipe]'), pEl = ev.target.closest('[data-pswipe]');
    if (!wEl && !pEl) return;
    if (wEl && ev.target.closest('button:not(.circ)')) return;
    hs = { kind: wEl ? 'week' : 'past', el: wEl ? wEl.querySelector('.days') : pEl, cap: wEl || pEl, id: pEl ? pEl.dataset.pswipe : null, x: ev.clientX, y: ev.clientY, pid: ev.pointerId, captured: false, dx: 0 };
  });
  app.addEventListener('pointermove', function (ev) {
    if (!hs || ev.pointerId !== hs.pid) return;
    var dx = ev.clientX - hs.x, dy = ev.clientY - hs.y;
    if (!hs.captured) {
      if (Math.abs(dy) > 10 && Math.abs(dy) > Math.abs(dx)) { hs = null; return; }
      if (Math.abs(dx) > 8) { hs.captured = true; try { hs.cap.setPointerCapture(hs.pid); } catch (e) { /* ignore */ } hs.el.classList.add('dragging'); }
    }
    if (!hs.captured) return;
    hs.dx = dx;
    if (hs.kind === 'week') {
      var t = (S.wk || 0) >= 0 && dx < 0 ? dx / 4 : dx;
      hs.el.style.transform = 'translateX(' + t + 'px)'; hs.el.style.opacity = 1 - Math.min(Math.abs(t), 160) / 320;
    } else {
      var base = S.pastRev === hs.id ? -PIN_W : 0;
      hs.el.style.transform = 'translateX(' + Math.max(-140, Math.min(0, dx + base)) + 'px)';
    }
  });
  function endHs(ev, cancelled) {
    if (!hs || ev.pointerId !== hs.pid) return;
    var d = hs; hs = null;
    if (!d.captured) return;
    suppressClick = true; setTimeout(function () { suppressClick = false; }, 0);
    d.el.classList.remove('dragging');
    if (cancelled) return render();
    if (d.kind === 'week') {
      var wk = S.wk || 0;
      if (d.dx > 50) { S.wk = wk - 1; S.wday = null; }
      else if (d.dx < -50 && wk < 0) { S.wk = wk + 1; S.wday = null; }
    } else {
      var fin = d.dx + (S.pastRev === d.id ? -PIN_W : 0);
      S.pastRev = fin < -PIN_W / 2 ? d.id : null;
    }
    render();
  }
  app.addEventListener('pointerup', function (ev) { endHs(ev, false); });
  app.addEventListener('pointercancel', function (ev) { endHs(ev, true); });

  // ---------- weight wheel ----------
  app.addEventListener('scroll', function (ev) {
    var col = ev.target; if (!S.kp || !col.getAttribute || !col.getAttribute('data-kp')) return;
    var key = col.getAttribute('data-kp'), max = key === 'w' ? 250 : 1;
    var idx = Math.max(0, Math.min(max, Math.round(col.scrollTop / KP_H)));
    if (S.kp[key] === idx) return;
    S.kp[key] = idx;
    var v = app.querySelector('[data-kp-val]'); if (v) v.textContent = kpText();
  }, true);
  app.addEventListener('click', function (ev) {
    var it = ev.target.closest('[data-kp] > [data-v]'); if (!it) return;
    var col = it.parentNode; col.scrollTo({ top: +it.getAttribute('data-v') * KP_H, behavior: 'smooth' });
  });

  // ---------- clock ----------
  setInterval(function () {
    if (S.restEnd && Date.now() >= S.restEnd) {
      S.restEnd = null;
      try { if (navigator.vibrate) navigator.vibrate([200, 100, 200]); } catch (e) { /* ignore */ }
      return render();
    }
    Array.prototype.forEach.call(app.querySelectorAll('[data-bind]'), function (el) {
      var k = el.getAttribute('data-bind');
      if (k === 'clock') { var ss = D.sess[el.getAttribute('data-sid')]; if (ss && ss.running) el.textContent = fmt(elapsed(ss)); }
      else if (k === 'rest' && S.restEnd) el.textContent = fmtRest(Math.max(0, Math.ceil((S.restEnd - Date.now()) / 1000)));
    });
  }, 500);
  document.addEventListener('visibilitychange', function () { if (!document.hidden) { ensureWeek(); render(); } });

  // ---------- boot ----------
  ensureWeek();
  render();
  fetch('program.json', { cache: 'no-cache' }).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (p) { if (!validProgram(p)) FILE_PROGRAM = p; })
    .catch(function () { /* offline and not cached, or no file: fall back to a pasted program */ })
    .then(function () { applyProgram(); render(); });
  if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('sw.js').catch(function () { /* optional */ });
  try { if (navigator.storage && navigator.storage.persist) navigator.storage.persist(); } catch (e) { /* optional */ }
})();
