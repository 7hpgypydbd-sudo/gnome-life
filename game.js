// Gnome Life — game state, rules, timers and save/load. No drawing in here.
// One JSON blob behind Store so it can move from localStorage to a server later.
(function () {
const C = window.CONTENT;
const FAST = /fast/.test(location.hash);          // #fast: minutes become tenths of a second (3h -> 18s)
const MIN = FAST ? 100 : 60000;                   // ms per content "minute"
const SKEW_KEY = window.SANDBOX ? 'gnomelife.sandbox.skew' : 'gnomelife.skew';   // test panel: pretend this many extra days have gone by (whole days; +30 minutes moves the clock on too)
let SKEW = 0; try { SKEW = Number(localStorage.getItem(SKEW_KEY)) || 0; } catch (e) {}   // whole days, plus any +30 minutes from the test panel
const now = () => Date.now() + SKEW;
const DAY = () => 1440 * MIN;                     // a real day (a tenth-second-minute day under #fast)
const lc = (t) => t[0].toLowerCase() + t.slice(1);   // "Build Mabel a home" -> "build Mabel a home" (keeps names capitalised)
const cap = (t) => t[0].toUpperCase() + t.slice(1);
const dayKey = (t) => { const d = new Date(t); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; };
const VISIT_GAP = FAST ? 10000 : 10 * 60000;      // away this long (real time) and coming back counts as a new visit

// ---------- storage adapter (swap this for a server later) ----------
const Store = {
  key: window.SANDBOX ? 'gnomelife.sandbox.save' : 'gnomelife.save',   // the sandbox keeps its own garden
  load() { try { const s = localStorage.getItem(this.key); return s ? JSON.parse(s) : null; } catch (e) { return null; } },
  write(blob) { const j = JSON.stringify(blob); Backup.keep(j); try { localStorage.setItem(this.key, j); } catch (e) { if (window.PL) { PL.drop(); try { localStorage.setItem(this.key, j); } catch (e2) {} } } },   // phone storage full: the play log makes room (the save always comes first)
  clear() { try { localStorage.removeItem(this.key); } catch (e) {} },
};

// ---------- the safe copy (v107, full review: the garden must never be lost) ----------
// A second copy of the garden, kept by itself in the phone's sturdier store (IndexedDB), refreshed as you play (at most once a
// minute), plus the last copy from an earlier day. If the main save is ever missing or unreadable when the game opens, the
// safe copy is put back before anything else happens (Backup.rescue, called by index.html before G.boot). Nobody has to do
// anything. It does not survive a lost phone or wiping all of the browser's data: both copies live on the phone.
const Backup = {
  name: 'gnomelife-safe', slot: window.SANDBOX ? 'sandbox' : 'real', db: null, last: null, lastDay: null, at: 0, timer: null, restored: false,
  open(cb) { if (this.db) return cb(this.db); try { if (typeof indexedDB === 'undefined') return cb(null); const rq = indexedDB.open(this.name, 1);
      rq.onupgradeneeded = () => { if (!rq.result.objectStoreNames.contains('copies')) rq.result.createObjectStore('copies'); };
      rq.onsuccess = () => { this.db = rq.result; cb(this.db); }; rq.onerror = rq.onblocked = () => cb(null); } catch (e) { cb(null); } },
  get(key, cb) { this.open(db => { if (!db) return cb(null); try { const rq = db.transaction('copies').objectStore('copies').get(`${this.slot}:${key}`); rq.onsuccess = () => cb(rq.result || null); rq.onerror = () => cb(null); } catch (e) { cb(null); } }); },
  put(key, val) { this.open(db => { if (!db) return; try { db.transaction('copies', 'readwrite').objectStore('copies').put(val, `${this.slot}:${key}`); } catch (e) {} }); },
  good(c) { try { const s = c && JSON.parse(c.j); return !!(s && s.tiles && s.inv && s.created) && s; } catch (e) { return false; } },
  keep(j) {   // called on every save; writes at most once a minute, and straight away the first time
    if (typeof indexedDB === 'undefined') return; this.pending = j; if (this.timer) return;
    const go = () => { this.timer = null; const jj = this.pending, day = dayKey(Date.now()); if (!jj) return;
      if (this.last && this.lastDay && this.lastDay !== day) this.put('prev', { j: this.last, at: this.at, day: this.lastDay });   // the day has turned: yesterday's last copy is kept beside today's
      this.last = jj; this.lastDay = day; this.at = Date.now(); this.put('now', { j: jj, at: this.at, day }); };
    this.timer = setTimeout(go, this.last ? 60000 : 1500); },
  // before the game boots: if the main save is gone or unreadable, put the safe copy back. Always calls cb (within 3 seconds).
  rescue(cb) { let done = false; const fin = () => { if (!done) { done = true; cb(); } }; setTimeout(fin, 3000);
    this.get('now', now => { const main = Store.load();
      if (main) { if (this.good(now)) { this.last = now.j; this.lastDay = now.day; this.at = now.at; } return fin(); }
      const use = c => { try { localStorage.setItem(Store.key, c.j); this.restored = true; } catch (e) {} fin(); };
      if (this.good(now)) return use(now);
      this.get('prev', prev => this.good(prev) ? use(prev) : fin()); }); },
  clear() { this.pending = null; this.last = null; this.put('now', null); this.put('prev', null); },
};
window.GardenBackup = Backup;

// ---------- fresh save ----------
function fresh() {
  const t = now();
  return {
    v: 1, created: t, lastSeen: t, lastOfferAt: t,
    days: [dayKey(t)],                       // distinct calendar days visited (drives magic)
    inv: { twig: 6, moss: 4, stone: 4, acorn: 1, seed: 2, water: 2, light: 0 },   // enough to start a few jobs straight away
    tiles: { '0,0': { state: 'home', green: 0 } },   // "tx,ty" -> { state: home|revealed|regrowing|green, green, task }
    plots: { seedbed: { crop: null, stage: null, readyAt: 0, grown: 0 }, bed2: { crop: null, stage: null, readyAt: 0, grown: 0 } },
    tasks: {},                               // id -> { startedAt, endsAt, done }
    offers: [],                              // things lying on the land: { id, kind, tile, gx, gy }
    journal: {},                             // visitorId -> { first, count, fed: [dayKeys], helped }
    arrived: {},                             // visitorId -> dayKey it last turned up (regulars come once a day)
    feeder: { food: null, at: 0 },           // the feeding dish: what is in it (seed / berry), or null
    deeds: { day: '', n: 0 },                // light earned by helping creatures today
    log: [],                                 // recent happenings, newest last
    spellsUsed: {},                          // spell -> dayKey last cast
    flags: {},
    events: { lastAt: t, seen: {} },        // gentle random happenings (CONTENT.events)
    story: { chapter: 0, flags: {}, found: [] },   // hook for the side mystery (the staff); Bryce writes the plot
    village: { traveller: null, nextAt: 0, queue: C.village.order.slice(), folk: {}, favour: null, favourAt: t, finds: [] },
    secrets: { found: {}, out: [], nextAt: t + 30 * MIN },   // little finds (CONTENT.secrets): found id -> time, out = tucked in the land now
    season: '',                              // the season last seen (a new one gets a line in "While you were away")
    festival: { stage: 'waiting', tile: null, at: 0, day: '', years: [] },   // waiting | planning | ready | on | done (see festivalTick)
    pages: { seen: {}, cards: [], makes: {} },   // story pages read (id -> time; 0 = it had already happened before pages existed), cards waiting to open, Hazel's lists shown ('yard:green')
    spirit: { taught: {} },                  // the Wood spirit's lessons: number -> time taught
    moved: {},                               // creatures that moved into a home the gnomes made (CONTENT.story.moveIns): id -> time
    animals: { done: {}, day: '', rabbitFed: [], gifts: {}, giftDue: {} },   // the animals' side stories: beats that have happened (id -> time), the day of the last one, days the rabbit ate at the dish after the fence, keepsakes picked up (id -> time) and ones still to be left (id -> when)
    friends: {},                             // round six: the mouse, robin and rabbit (CONTENT.friends): id -> { seen, trust, friend, asked, nextAsk } times
    offered: {},                             // jobs the story has offered so far (id -> time; see offerTick)
    visits: { n: 0, offer: -1 },             // visits so far, and the visit the last new job was offered in (one new job a visit)
  };
}

// ---------- the game ----------
const G = {
  s: null, listeners: new Set(), dirty: false, away: null,
  onChange(fn) { this.listeners.add(fn); },
  emit(kind, data) { if (kind !== 'inv' && window.PL) PL.add(`ev ${kind} ${PL.short(data)}`); for (const fn of this.listeners) fn(kind, data); this.dirty = true; },
  save() { if (!this.s) return; this.s.lastSeen = now(); Store.write(this.s); this.dirty = false; },
  reset() { if (window.PL) { PL.add('=== the garden was started over ==='); if (PL.newGarden) PL.newGarden(); else PL.flush(); } Store.clear(); Backup.clear(); try { localStorage.removeItem(SKEW_KEY); } catch (e) {} this.s = fresh(); this.save(); location.hash = ''; location.reload(); },
  dur(mins) { return mins * MIN * this.taskSpeed(); },
  trim(mins) { const T = C.trim; if (!T || mins <= T.keep) return mins; return Math.min(T.most, T.keep + (mins - T.keep) * T.rate); },   // v86: the long waits trimmed (content.js trim; one place to undo)
  jobMins(mins) { mins = this.trim(mins); return mins <= 180 ? mins : 180 + (mins - 180) / 2; },   // build 3 (night rest): a long job counts its first three hours in full and the rest at half, so the gnomes' night off doesn't hold evening players up (6h -> 4h30, 8h -> 5h30)
  // ---- the night rest (Bryce, round six): no gnome work while they sleep (half past ten at night to six in the morning). Job
  // timers stop overnight and carry on when they wake; crops, trees and the land still grow in the dark.
  asleepAt(t) { if (FAST) return false; const d = new Date(t), h = d.getHours() + d.getMinutes() / 60; return h >= C.night.bed || h < C.night.wake; },
  wakeAfter(t) { const d = new Date(t); if (d.getHours() + d.getMinutes() / 60 >= C.night.bed) d.setDate(d.getDate() + 1); d.setHours(C.night.wake, 0, 0, 0); return d.getTime(); },   // the next time they get up (t is in the night)
  bedAfter(t) { const d = new Date(t); d.setHours(Math.floor(C.night.bed), Math.round(C.night.bed % 1 * 60), 0, 0); return d.getTime(); },   // tonight's bedtime (t is in the day)
  workEnd(t, ms) {   // when a job started at t with ms of work in it finishes, skipping the nights
    if (FAST) return t + ms;
    for (let i = 0; i < 60 && ms > 0; i++) { if (this.asleepAt(t)) { t = this.wakeAfter(t); continue; } const step = Math.min(ms, this.bedAfter(t) - t); t += step; ms -= step; }
    return t + Math.max(0, ms);
  },
  workBetween(a, b) {   // awake time between a and b (ms)
    if (FAST || b <= a) return Math.max(0, b - a);
    let n = 0; for (let i = 0; i < 60 && a < b; i++) { if (this.asleepAt(a)) { a = this.wakeAfter(a); continue; } const e = Math.min(b, this.bedAfter(a)); n += e - a; a = e; }
    return n;
  },
  taskFrac(id) {   // 0..1 through a job (its awake time); 1 once done
    const tk = this.s.tasks[id], t = now(); if (!tk) return 0; if (tk.done || tk.endsAt <= t) return 1;
    if (tk.helpFrom != null) { const all = this.workBetween(tk.helpFrom, tk.endsAt), f0 = tk.f0 || 0; return all > 0 ? Math.min(1, f0 + (1 - f0) * this.workBetween(tk.helpFrom, t) / all) : 1; }   // round eleven note 8: a second pair of hands joined (or left) part way: the progress carries on from where it was
    const all = this.workBetween(tk.startedAt, tk.endsAt); return all > 0 ? Math.min(1, this.workBetween(tk.startedAt, t) / all) : 1;
  },
  jobLeft(endsAt, short) {   // "2h 10m to go", or, when a night's sleep comes first, when they'll finish
    const t = now(); if (FAST || endsAt - t - this.workBetween(t, endsAt) < 60000) return short ? this.timeLeft(endsAt) : `${this.timeLeft(endsAt)} to go`;
    const d = new Date(endsAt), at = d.toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' }).replace(/\s?([ap])\.?m\.?/i, (m, x) => x.toLowerCase() + 'm'), day = dayKey(endsAt) === dayKey(t) ? '' : ' tomorrow';
    if (this.asleepAt(t) && this.workBetween(this.wakeAfter(t), endsAt) <= 0) return short ? 'asleep' : 'asleep for now';
    return short ? `${this.asleepAt(t) ? 'asleep' : 'sleeps first'}, done ${at}` : `${this.asleepAt(t) ? 'they are asleep, so' : 'with a night\'s sleep first,'} done about ${at}${day}`;
  },
  pace() { const P = C.pace; return P.plans[P.festivalDay] || P.plans[60]; },   // v81: the month-two plan in use (content.js pace)
  gameDay(t = now()) { if (FAST) return Math.floor((t - (this.s.created || t)) / DAY()) + 1; const a = new Date(this.s.created || t), b = new Date(t); a.setHours(12, 0, 0, 0); b.setHours(12, 0, 0, 0); return Math.round((b - a) / DAY()) + 1; },   // the garden's first day is day 1
  taskSpeed() { return 1 - 0.08 * (this.magicLevel() - 1); },   // each magic level trims task time 8%

  boot() {
    this.s = Store.load();
    if (!this.s) { this.s = fresh(); this.startingGifts(); }
    const before = !('pages' in this.s) && this.s.flags && this.s.flags.welcomed;   // a garden begun before the story was in the game
    for (const [k, v] of Object.entries(fresh())) if (!(k in this.s)) this.s[k] = v;   // older saves gain new fields
    if (before) this.storyCatchUp();
    const gully = this.s.tasks.ruts; if (gully && !gully.done) gully.endsAt = Math.min(gully.endsAt, now());   // the gully job is retired: one still running just finishes
    const tk = this.s.tasks; if (tk.bedwater && !tk.spring) tk.spring = { startedAt: tk.bedwater.startedAt, endsAt: tk.bedwater.startedAt, done: true };   // watered before the spring job existed: the spring counts as found
    if (tk.fence) this.s.flags.rabbit = true;
    if (!this.s.flags.r6) { this.s.flags.r6 = true; if (tk.woodpile && !tk.stump) this.s.flags.oldWoodpile = true; }   // round six: firewood now comes from the old stump; a garden that already had its woodpile keeps it
    if (tk.daisypot) { tk.yardbath = tk.daisypot; delete tk.daisypot; }   // round six: the pot of daisies on the old stump became a little bird bath
    if (!this.s.flags.trim86) { this.s.flags.trim86 = true; this.trimRunning(); }   // v86: jobs and crops already under way when the waits were trimmed finish sooner too
    if (!('yardStage' in this.s.flags)) { const g = this.s.tiles['0,0'].green; this.s.flags.yardStage = Math.max(0, C.landStages.filter(x => g >= x.at).length - 1); }   // v107: see landStage
    this.friendsCatchUp();
    if (this.s.plots.seedbed.grown) this.s.flags.firstpick = true;   // fenced before the rabbit's raid existed
    if (this.s.plots.seedbed.crop === 'sprout') this.s.plots.seedbed.crop = 'carrot';   // the old generic sprouts were always carrots at heart
    for (const [k, tl] of Object.entries(this.s.tiles)) if (k !== '0,0' && !tl.kind && tl.state === 'revealed') tl.kind = this.tileKind(k);
    if (!this.s.plots.bed2) this.s.plots.bed2 = { crop: null, stage: null, readyAt: 0, grown: 0 };
    if (!this.s.flags.heal99) { this.s.flags.heal99 = true; this.healRemap99(); }
    delete this.s.tasks['chore:dew'];   // v104: the jug chore is gone (water from the spring is free)
    if (!this.s.flags.chain105) { this.s.flags.chain105 = true; this.chainRemap105(); }   // round thirteen: the garden-to-be's chain changed shape
    if (!this.s.flags.magic104) { this.s.flags.magic104 = true; this.magicRemap104(); }   // v104: three spells   // bare tiles from before the healing chains get theirs; green ones stay as they were
    this.pantryTrim('her', true);   // older gardens with heaps of veg: the spare has quietly gone round the valley
    this.away = this.catchUp();
    if (window.PL) { const a = this.away; PL.add(`=== opened v${typeof BUILD !== 'undefined' ? BUILD : '?'}${window.SANDBOX ? ' sandbox' : ''}, away ${Math.round(a.gone / 60000)} min${a.newDay ? ', a new day' : ''} ===`); if (a.finished.length) PL.add(`while away: ${a.finished.join('; ')}`); PL.add(this.snap()); }
    this.save();
    return this.s;
  },

  // a brand-new garden already has a few things lying about, so the first visit has something to do
  startingGifts() {
    const spots = [[0.50, 0.60], [0.34, 0.54], [0.68, 0.54], [0.50, 0.22], [0.16, 0.26], [0.34, 0.88]];
    ['twig', 'stone', 'moss', 'water', 'seed', 'twig'].forEach((kind, i) =>
      this.s.offers.push({ id: Math.random().toString(36).slice(2, 8), kind, tile: '0,0', gx: spots[i][0], gy: spots[i][1], at: now() }));
  },

  // ---- time passing while away ----
  catchUp() {
    const s = this.s, t = now(), gone = t - s.lastSeen, report = { gone, finished: [], offered: 0, newDay: false };
    const dk = dayKey(t); this.markVisit(t);
    if (!s.days.includes(dk)) { s.days.push(dk); report.newDay = true; }
    const se = this.season(t); if (s.season !== se) { if (s.season) report.season = se; s.season = se; }
    // offerings accumulate, but never a backlog beyond the cap
    const every = C.offerEvery * MIN;
    let n = Math.floor((t - s.lastOfferAt) / every);
    if (n > 0) {
      const room = Math.max(0, C.offerCap - s.offers.length);
      const made = Math.min(n, room);
      for (let i = 0; i < made; i++) this.spawnOffer(s.lastOfferAt + (i + 1) * every);
      report.offered = made; s.lastOfferAt = t - ((t - s.lastOfferAt) % every);
    }
    // timers that finished while away are reported (they resolve lazily in tick)
    for (const [id, tk] of Object.entries(s.tasks)) if (!tk.done && tk.endsAt <= t) report.finished.push(this.taskDef(id).name);
    const p = s.plots.seedbed; if (p.stage === 'growing' && p.readyAt <= t) report.finished.push(`${this.cropName(p.crop)} ${p.crop === 'pumpkin' ? 'is' : 'are'} ready`);
    if (gone >= 60 * MIN && !s.flags.rabbit && p.stage === 'growing') { this.rabbitRaid(); report.rabbit = C.rabbit.away; }   // the rabbit came while you were away (it always comes for the first sprouts)
    if (gone >= 2 * MIN) { const ate = this.awayEater(t); if (ate) report.ate = ate; }   // the one it was left for came while you were away
    const had = s.village.traveller && s.village.traveller.id, movedBefore = Object.keys(s.moved);
    this.tick();
    const nowMoved = C.story.moveIns.filter(m => s.moved[m.id] && !movedBefore.includes(m.id)); if (nowMoved.length) report.moved = nowMoved.map(m => m.note);
    if (s.village.traveller && s.village.traveller.id !== had) report.traveller = s.village.traveller.id;
    if (gone >= 2 * 60 * MIN) { const ev = this.rollEvent(t, true); if (ev) report.event = ev.text; }
    return report;
  },

  // ---- per-frame rules (cheap; call a few times a second) ----
  markVisit(t) { if (t - (this.lastActive || 0) >= VISIT_GAP) { this.s.visits.n++; if (window.PL) PL.add(`visit ${this.s.visits.n} begins`); } this.lastActive = t; },   // back after a while: a new visit
  tick() {
    const s = this.s, t = now(); if (!s) return;   // not loaded yet (the first frame can come before the save is read)
    this.markVisit(t);
    { const dk = dayKey(t); if (dk !== this._dk) { this._dk = dk; if (!s.days.includes(dk)) s.days.push(dk); } }   // v106: a phone left open past midnight still counts the new day (it used to be counted only when the page was loaded afresh)
    // crop
    const p = s.plots.seedbed;
    if (s.flags.sown1 && !s.flags.sowDone && (p.stage !== 'planted' || t - (p.plantedAt || 0) > 90000)) s.flags.sowDone = t;   // v104 (round twelve note 3): the seeds are really in (the sowing walk finishes sooner and says so itself)
    if (s.flags.sown1 && !s.tasks.bedwater && p.stage && p.stage !== 'planted') s.tasks.bedwater = { startedAt: t, endsAt: t, done: true };   // watered some other way (the rain spell): the first watering counts as done
    for (const q of Object.values(s.plots)) if (q.stage === 'growing' && q.readyAt <= t) { q.stage = 'ready'; this.note(`${cap(this.cropName(q.crop))} ${q.crop === 'pumpkin' ? 'is' : 'are'} ready to pick.`); this.emit('plot', q); }
    this.pairTick(t);   // v104: a helper who came free while you were away joins before the job is counted finished
    if (s.tasks.house3 && s.tasks.house3.done && !s.tasks.nameboard) s.tasks.nameboard = { startedAt: t, endsAt: t, done: true };   // older gardens: the board page 3.5 tells of
    // tasks
    for (const [id, tk] of Object.entries(s.tasks)) {
      if (tk.done || tk.endsAt > t) continue;
      tk.done = true; const d = this.taskDef(id);
      if (d.healTile) this.healDone(d);
      else if (d.farm) this.farmDone(d, tk);
      else if (d.tile) { const tl = s.tiles[d.tile]; tl.state = 'green'; tl.green = 4; this.reveal(d.tile); this.note(`The land next door has greened.`); }
      else this.addGreen(d.green, d.make === 'garden' ? 'garden' : 'yard');
      if (d.folk) this.villageDone(id, d, tk);
      if (id === 'bridge') { for (const k of ['1,-1', '0,-1', '2,-1', '-1,-1']) if (s.tiles[k] && s.tiles[k].state === 'green') this.reveal(k); this.note('The bridge is up. The far side of the stream is reachable at last.'); }
      if (d.give) this.give(d.give);
      if (d.alsoDone && !d.healTile && !s.tasks[d.alsoDone]) s.tasks[d.alsoDone] = { startedAt: t, endsAt: t, done: true };   // month-one review 5: the roof job puts up Hazel's name board too (page 3.5 tells of it)
      if (id === 'spring') s.pages.cards.push({ k: 'spring' });
      if (id === 'bedwater') { const p = s.plots.seedbed; if (p.stage === 'planted') { p.stage = 'growing'; p.wateredAt = t; p.readyAt = t + this.dur(this.growMins(p)); this.emit('plot', p); } }   // round-seven note 15: the first watering is the seeds being watered in, so they start growing   // Bryce: finding the spring is a big moment; it gets its own card before the story page
      if (window.PL) PL.add(`job done [${id}] by ${d.who}`);
      this.note(`${C.names[d.who]} finished: ${lc(d.name)}.`); if (d.doneNote) this.note(d.doneNote);
      if (d.chore) delete s.tasks[id];   // a little chore can be done again
      this.emit('task', { id, done: true, give: d.chore && d.give, who: d.who });
    }
    this.pairTick(t);
    this.autoSteps(t);
    this.morningLight(t);
    this.mealTick(t);
    this.dressTick(t);
    if (this.barrelFull()) this.drawBarrel();   // the rain barrel tops up the store by itself (nobody's hands)
    this.storyTick(t); this.mistTick(t);
    this.offerTick(t);
    this.moveInTick(t);
    this.animalTick(t);
    this.healTick(t);
    this.farmTick(t);
    this.villageTick(t);
    this.festivalTick(t);
    this.secretTick(t);
    const E = C.events; if (E && t - s.events.lastAt >= E.every * MIN) this.rollEvent(t);
    // offerings trickle in during a visit too
    if (t - s.lastOfferAt >= C.offerEvery * MIN) { s.lastOfferAt = t; if (s.offers.length < C.offerCap) { this.spawnOffer(t); this.emit('offer'); } }
    { const p = s.plots.seedbed, dug = this.done('bed') || this.done('bedwater') || p.stage || p.grown, lying = k => s.offers.some(o => o.kind === k && !o.keep);   // never stuck at the seed bed (Bryce): an empty tin or a dry can, and the land leaves one lying about
      const need = !dug ? null : !p.stage && !this.canSow() && (s.inv.seed || 0) < 2 ? 'seed' : p.stage === 'planted' && this.done('bedwater') && !this.can(this.waterCost()) ? 'water' : null;
      if (need && !lying(need)) { this.spawnOffer(t, need, true); this.emit('offer'); }
      for (const sp of C.tasks) {   // build 3 (never stuck): a story job that is ready but short of something from the land, and the land leaves one of it lying in the yard
        if (!sp.spine || sp.retired || s.tasks[sp.id] || !this.needsMet(sp) || this.can(sp.cost)) continue;
        for (const k of Object.keys(sp.cost)) if ((s.inv[k] || 0) < sp.cost[k] && C.offers.some(o => o.kind === k && o.kind !== 'light') && !lying(k)) { this.spawnOffer(t, k, true); this.emit('offer'); }
        break;   // only the first waiting story job
      } }
  },

  // ---- gentle events (data in CONTENT.events; never a loss) ----
  season(t) { const o = /(spring|summer|autumn|winter)/.exec(location.hash); if (o) return o[1];   // #autumn etc. to try a season
    const m = new Date(t).getMonth(); return m >= 8 && m <= 10 ? 'spring' : m === 11 || m <= 1 ? 'summer' : m <= 4 ? 'autumn' : 'winter'; },
  rollEvent(t, quiet) {
    const E = C.events, s = this.s; if (!E) return null; s.events.lastAt = t;
    if (Math.random() > E.chance) return null;
    const h = new Date(t).getHours(), st = this.landStage().key, order = C.landStages.map(x => x.key), se = this.season(t);
    const pool = E.list.filter(e => (!e.hours || (h >= e.hours[0] && h < e.hours[1])) && (!e.stage || order.indexOf(st) >= order.indexOf(e.stage)) &&
      (!e.seasons || e.seasons.includes(se)) && (!e.task || (s.tasks[e.task] && s.tasks[e.task].done)));
    if (!pool.length) return null;
    const w = (e) => e.weight * (s.events.seen[e.id] ? 0.4 : 1);
    let r = Math.random() * pool.reduce((a, e) => a + w(e), 0), ev = pool[0];
    for (const e of pool) { r -= w(e); if (r <= 0) { ev = e; break; } }
    s.events.seen[ev.id] = (s.events.seen[ev.id] || 0) + 1;
    if (ev.give) this.give(ev.give);
    for (const k of ev.offer || []) if (s.offers.length < C.offerCap + 3) this.spawnOffer(t, k);
    this.note(ev.text); if (!quiet) this.emit('event', ev); else this.dirty = true;
    return ev;
  },

  // ---- little finds: one tiny painted secret now and then on healed ground, at most two out, until all are found ----
  secretTick(t) {
    const sc = this.s.secrets; if (t < sc.nextAt || sc.out.length >= 2 || this.landStage().key === C.landStages[0].key) return;
    const [lo, hi] = C.secretEvery; sc.nextAt = t + (lo + Math.random() * (hi - lo)) * MIN;
    this.spawnSecret();
  },
  spawnSecret() {
    const s = this.s, sc = s.secrets, left = C.secrets.filter(x => !sc.found[x.id] && !sc.out.some(o => o.id === x.id)); if (!left.length) return null;
    const greens = Object.keys(s.tiles).filter(k => s.tiles[k].state === 'green' || k === '0,0');
    const anywhere = () => { const tile = greens[(Math.random() * greens.length) | 0]; let gx, gy, n = 0; do { gx = 0.12 + Math.random() * 0.76; gy = 0.12 + Math.random() * 0.76; } while (this.spotTaken && this.spotTaken(tile, gx, gy) && ++n < 12); return [tile, gx, gy]; };
    const can = left.map(d => [d, d.place && d.place !== 'grass' ? (this.findSpot ? this.findSpot(d.place) : null) : anywhere()]).filter(x => x[1]);   // round six: each find turns up in its own sort of place, once that place exists
    if (!can.length) return null;
    const [d, [tile, gx, gy]] = can[(Math.random() * can.length) | 0], o = { id: d.id, tile, gx, gy };
    sc.out.push(o); this.dirty = true; return o;
  },
  // ---- the quiet weeks (2027-01-02 sandbox preview, content.js CONTENT.quiet, docs/QUIET-WEEKS.md) ----
  quietOn() { return !!(C.quiet && C.quiet.on); },
  qs() { return this.s.quiet || (this.s.quiet = { walks: {}, walkDay: null, lastWalk: null, frog: 0, frogNight: null, carrot: 0 }); },
  quietDays(t = now()) { const q = this.s.flags.quietAt; return q ? (t - q) / DAY() : -1; },   // days since everything inside the finish line was done (-1: not yet)
  walkPlaces() {   // the healed places the two of them can stroll to
    if (!this.quietOn()) return [];
    return C.quiet.places.filter(p => this.s.tiles[p.tile] && this.stageIndex(p.tile) >= C.landStages.findIndex(x => x.key === p.stage) && this.lineOk(p.if)
      && (!p.mabel || this.settled().includes('mabel')) && (!p.healed || this.healAt(p.tile) >= this.healSteps(p.tile).length) && (!p.kind || (this.s.tiles[p.tile].kind === p.kind && !Object.values(this.s.village.folk).some(f => f && f.tile === p.tile))));   // healed: the patch's whole chain is done (the pond is full)
  },
  walkPick(t = now()) {   // today's walk, or null: once a day, a new place first (in the list's order), else an old favourite (not yesterday's)
    const q = this.qs(); if (q.walkDay === dayKey(t) || this.quietDays(t) < 0) return null;   // once the work inside the line is done: time for walks
    const P = this.walkPlaces(); if (!P.length) return null;
    const fresh = P.find(p => !q.walks[p.id]); if (fresh && (!q.newAt || t - q.newAt >= (C.quiet.newGap - 0.25) * DAY())) return fresh;   // a new place every couple of days, so there is one to look forward to
    const seen = P.filter(p => q.walks[p.id]), old = seen.length > 1 ? seen.filter(p => p.id !== q.lastWalk) : seen; return old.length ? old[(Math.random() * old.length) | 0] : fresh;
  },
  walked(id, t = now()) { const q = this.qs(), first = !q.walks[id]; q.walks[id] = (q.walks[id] || 0) + 1; if (first) q.newAt = t; q.walkDay = dayKey(t); q.lastWalk = id; this.dirty = true;
    const p = C.quiet.places.find(x => x.id === id); if (first && p) this.note(`Wendel and Hazel walked over to ${p.name} together, just to sit for a while.`); return first; },
  walkedToday(t = now()) { const q = this.qs(); return q.walkDay === dayKey(t) ? C.quiet.places.find(x => x.id === q.lastWalk) : null; },
  frogmouthTonight(t = now()) {   // is the frogmouth in the oak tonight? (the first quiet evening after a few days, then some evenings)
    if (!this.quietOn()) return false;
    const F = C.quiet.frogmouth, h = new Date(t).getHours(), q = this.qs();
    if (!(h >= F.hours[0] || h < F.hours[1])) return false;
    if (this.landStage('0,0').key !== C.landStages[C.landStages.length - 1].key || this.quietDays(t) < F.afterDays) return false;
    if (!q.frog) return true;
    const night = dayKey(t - (h < 12 ? DAY() : 0)); if (q.frogNight === night) return true;   // the night you found it, it stays
    const n = Math.floor((t - (h < 12 ? DAY() : 0)) / DAY()), r = Math.abs(Math.sin(n * 12.9898) * 43758.5453) % 1;   // the same answer all night
    return r < F.chance;
  },
  findFrogmouth(t = now()) { const q = this.qs(), first = !q.frog, h = new Date(t).getHours(); q.frog = q.frog || t; if (first) q.frogNight = dayKey(t - (h < 12 ? DAY() : 0)); this.dirty = true;
    if (first) { this.noteVisitor('frogmouth'); this.note(C.quiet.frogmouth.found); } return first; },
  carrotLegs(t = now()) {   // at a carrot harvest: the carrot with legs? (once, in the quiet weeks)
    if (!this.quietOn() || this.qs().carrot || (!this.qs().carrotSure && (this.quietDays(t) < C.quiet.carrot.afterDays || Math.random() > C.quiet.carrot.chance))) return false;   // carrotSure: the test panel
    this.qs().carrot = t; this.note(C.quiet.carrot.line); return true;
  },
  findSecret(id) {
    const sc = this.s.secrets, i = sc.out.findIndex(o => o.id === id); if (i < 0) return null;
    sc.out.splice(i, 1); sc.found[id] = now(); const d = C.secrets.find(x => x.id === id);
    this.note(`You found ${d.name}.`); this.emit('secret', d); return d;
  },

  // ---- offerings ----
  spawnOffer(t, want, home) {   // want/home: this kind, in the home yard (the seed bed's safety net)
    const s = this.s, h = new Date(t).getHours(), night = h < 6 || h >= 19;
    const pool = C.offers.filter(o => !(o.kind === 'water' && this.springFree())).map(o => ({ kind: o.kind, w: (night ? o.night : o.day) * (o.kind === 'water' && h >= 5 && h < 10 ? 2.5 : 1) * (o.kind === 'feather' ? 1 + Math.min(4, ['robin','owl','wren','rosella','frogmouth','kookaburra','silvereye','kingfisher','cockatoo','lyrebird'].filter(b => this.met(b)).length) * 0.5 : 1) }))   /* v99 (round ten note 51): each bird you have met makes a dropped feather likelier, up to three times */.filter(o => o.w > 0 && !this.shelfFull(o.kind));   // a full shelf: the land leaves something else
    const soft = C.store.lightSoft && (s.inv.light || 0) >= C.store.lightSoft, wisp = pool.find(o => o.kind === 'light'), dew = pool.find(o => o.kind === 'water');   // v81: plenty of light saved: the wisps come a fifth as often, and the night leaves dew instead
    if (soft && wisp) { if (dew) dew.w += wisp.w * 0.8; wisp.w *= 0.2; }
    if (!pool.length && !want) return;
    let r = Math.random() * pool.reduce((a, o) => a + o.w, 0), kind = pool.length ? pool[0].kind : want;
    for (const o of pool) { r -= o.w; if (r <= 0) { kind = o.kind; break; } }
    if (want) kind = want;
    const tiles = Object.keys(s.tiles).filter(k => s.tiles[k].state !== 'revealed' || Math.random() < 0.3);
    const tile = home ? '0,0' : tiles[(Math.random() * tiles.length) | 0];
    let gx, gy, n = 0; do { gx = 0.1 + Math.random() * 0.8; gy = 0.1 + Math.random() * 0.8; } while (this.spotTaken && this.spotTaken(tile, gx, gy) && ++n < 12);   // not on the dug seed bed
    const o = { id: Math.random().toString(36).slice(2, 8), kind, tile, gx, gy, at: t }; s.offers.push(o); return o;
  },
  gather(id) {
    const s = this.s, i = s.offers.findIndex(o => o.id === id); if (i < 0) return null;
    const [o] = s.offers.splice(i, 1);
    if (o.keep) { s.animals.gifts[o.keep] = now(); this.give(C.animals.gifts[o.keep].give); this.note(`${C.animals.gifts[o.keep].name}, from the ${o.keep === 'rabbit' && this.rabbitName() ? this.rabbitName() : this.visitorDef(o.keep).name.toLowerCase()}.`); return o; }   // an animal's keepsake from the doorstep
    s.inv[o.kind] = (s.inv[o.kind] || 0) + (o.n || 1); this.shelfTrim();
    this.emit('inv', o.kind); return o;
  },

  // ---- inventory ----
  // v104 (round twelve note 9, Bryce: "with a spring they just water with the can, they shouldn't run out"): once the spring is found,
  // water comes from it for nothing, as much as anyone needs. Costs may still name water (for the words), but it is never short or spent.
  springFree() { return !!(this.s && this.s.tasks.spring && this.s.tasks.spring.done); },
  can(cost) { const f = this.springFree(); return Object.entries(cost || {}).every(([k, n]) => (f && k === 'water') || (this.s.inv[k] || 0) >= n); },
  missing(cost) { return Object.entries(cost || {}).filter(([k, n]) => (this.s.inv[k] || 0) < n).map(([k, n]) => `${n - (this.s.inv[k] || 0)} ${C.resources[k].name}`); },
  pay(cost) { const f = this.springFree(); for (const [k, n] of Object.entries(cost || {})) if (!(f && k === 'water')) this.s.inv[k] -= n; this.emit('inv'); },
  give(items) { for (const [k, n] of Object.entries(items || {})) this.s.inv[k] = (this.s.inv[k] || 0) + n; this.shelfTrim(); this.emit('inv'); },
  // the store's shelves (v70, C.store): 40 of each land find, 20 of each neighbour's gift; Hazel's seed tin 30; the pantry has its own (pantryTrim); light has no limit
  shelf(k) { const r = C.resources[k] || {}; return k === 'seed' ? C.pantry.seedTin : k === 'light' || r.pantry || !C.store ? Infinity : r.gift ? C.store.giftCap : C.store.cap; },
  shelfFull(k, lying = true) { return (this.s.inv[k] || 0) + (lying ? this.s.offers.filter(o => o.kind === k && !o.keep).reduce((a, o) => a + (o.n || 1), 0) : 0) >= this.shelf(k); },
  shelfTrim() { const inv = this.s.inv; for (const k in inv) { const m = this.shelf(k); if (inv[k] > m) inv[k] = m; } },   // over a full shelf: the spare goes to the birds
  tinFull() { this.shelfTrim(); },

  // ---- the seed bed ----
  // v99 (round ten notes 34, 35): a second bed on the garden patch (job bed2), so two crops can grow at once. Everything that
  // works on "the bed" works on the first one unless it is called inside onBed('bed2', ...).
  plot(id) { return this.s.plots[id || this.bedSel || 'seedbed']; },
  onBed(id, fn) { const was = this.bedSel; this.bedSel = id === 'bed2' ? 'bed2' : null; try { return fn(); } finally { this.bedSel = was; } },
  beds() { return this.done('bed2') ? ['seedbed', 'bed2'] : ['seedbed']; },
  bedName(id) { return (id || this.bedSel) === 'bed2' ? 'the new bed' : 'the bed'; },
  cropUp() { const p = this.plot(); return p.stage === 'growing' && now() - (p.wateredAt || 0) > 0.08 * Math.max(1, p.readyAt - (p.wateredAt || 0)); },   // v99 (note 44): almost from the start (was a third grown, so a slow crop offered no weeding for an hour or more)
  cropName(id) { return C.crops[id] ? C.crops[id].name.replace(/^a /, 'the ') : 'the crop'; },
  cropOpen(id) {   // may this crop be sown yet? (needs: flag:x, grown:n harvests, or a finished job)
    const c = C.crops[id], p = this.plot(), F = this.s.flags;
    if (!F.firstpick && id !== 'carrot') return false;   // the very first sowing is carrots (story pages 1.4 and 2.1)
    if (c.once && F['sown:' + id] && !(this.s.festival.stage === 'done' && (F[id + 'Year'] || 0) < new Date(now()).getFullYear())) return false;   // Wendel's pumpkin: one until the festival, then one a year
    return (c.needs || []).every(n => n.startsWith('flag:') ? !!this.s.flags[n.slice(5)] : n.startsWith('grown:') ? this.s.plots.seedbed.grown + ((this.s.plots.bed2 || {}).grown || 0) >= +n.slice(6) : this.done(n));
  },
  canSow() { return Object.keys(C.crops).some(id => this.cropOpen(id) && this.can(this.cropCost(id))); },   // something in the tin we could sow right now
  cropCost(id) { const c = C.crops[id]; return c.free && !this.s.flags['sown:' + c.free] ? {} : c.plant; },   // Wendel's pumpkin seed is free the first time
  // The gnomes do the sowing, watering and picking (Bryce's rule: the player is unseen luck, never hands). The player chooses and
  // lends the seed and dew; index.html sends a gnome over to do it (bedErrand), and `who` names them in the log.
  plant(cropId = 'carrot', who = 'her') {
    const p = this.plot(), c = C.crops[cropId], cost = c && this.cropCost(cropId); if (!c || p.stage || !this.cropOpen(cropId) || !this.can(cost)) return false;
    this.pay(cost); if (c.free) this.s.flags['sown:' + c.free] = true; if (c.once) this.s.flags[cropId + 'Year'] = new Date(now()).getFullYear();
    p.crop = cropId; p.stage = 'planted'; p.plantedAt = now(); p.readyAt = 0; this.s.flags.sown1 = true;
    this.worked(who); this.note(cropId === 'pumpkin' && !Object.keys(cost).length ? 'Wendel pressed his one enormous pumpkin seed into the middle of the bed, very solemnly. It wants water.' : `${C.names[who]} sowed ${c.name.replace(/^a /, 'a ')} across ${this.bedName()}. ${c.water > 1 ? 'They want a good drink.' : 'They want water.'}`);
    this.emit('plot', p); return true;
  },
  waterReady() { const p = this.plot(); return p.stage === 'planted' && this.done('bedwater') && this.can(this.waterCost()); },   // the bed's water button (the very first watering is the job "Water the seed bed")
  waterCost() { const p = this.plot(); return { water: (C.crops[p.crop] || {}).water || 1 }; },
  water(who = 'him') {
    const p = this.plot(), cost = this.waterCost(); if (!this.waterReady()) return false;
    this.pay(cost); p.stage = 'growing'; p.wateredAt = now(); p.readyAt = now() + this.dur(this.growMins(p));
    this.worked(who); this.note(`${C.names[who]} watered ${this.bedName()}. Now it grows.`); this.emit('plot', p); return true;
  },
  harvest(who = 'her') {   // returns what was picked (for the little float), or false
    const p = this.plot(); if (p.stage !== 'ready') return false; this.worked(who);
    if (!this.s.flags.rabbit) this.rabbitRaid();   // the rabbit always gets to the first sprouts (even if a spell hurried them)
    const c = C.crops[p.crop], got = Object.assign({}, c.harvest), nib = !!p.nibbled; let k0 = Object.keys(got)[0];
    if (nib && got[k0] > 1) got[k0]--;   // the rabbit had a few
    if (this.done('compost')) got.seed = (got.seed || 0) + 1;   // the compost heap makes the soil rich: one extra seed every harvest
    this.give(got); this.addGreen(c.green, this.bedSel === 'bed2' ? 'garden' : 'yard'); p.grown++;   // v99: the new bed's crops green the garden patch (note 34)
     this.s.flags['picked:' + p.crop] = true; const spare = this.pantryTrim(who);
    if (p.crop === 'carrot' && this.carrotLegs()) this.emit('carrotlegs');   // the quiet weeks: a carrot with legs (sandbox preview)
    const id = p.crop; p.crop = null; p.stage = null; p.readyAt = 0; p.nibbled = false; this.s.flags.firstpick = true;   // the first crop opens up the home jobs
    if (id === 'wheat') this.note(`${C.names[who]} cut the wheat and carried the sheaves over to Mabel's oven. Two warm loaves came back, and the ground remembers a little more of how to grow.`); else   // 2027-01: Mabel's wheat
    this.note(id === 'pumpkin' && !this.s.flags.pumpkin ? 'A pumpkin nearly as big as Wendel. He says it is for the festival, and will not hear otherwise. Hazel has saved every seed.'
      : `${C.names[who]} picked ${c.name.replace(/^a /, 'the ')}${nib ? ' (what the rabbit left)' : ''}. Into the pantry they go, and the ground remembers a little more of how to grow.`);
    if (spare) this.note(spare);
    if (id === 'pumpkin') this.s.flags.pumpkin = true;
    this.emit('plot', p); return got;
  },

  // ---- the pantry (fix 3): the shelf holds about a dozen of each; the spare goes over the fence; they eat from it at meals ----
  pantryKinds() { return Object.keys(C.resources).filter(k => C.resources[k].pantry && k !== 'pumpkin'); },
  pantryTrim(who = 'her', quiet) {   // over the shelf's worth: the spare goes to a neighbour, or the compost and the creatures. Returns the line to log, or ''
    const inv = this.s.inv, cap = C.pantry.cap, out = [];
    for (const k of this.pantryKinds()) if ((inv[k] || 0) > cap) { out.push(C.resources[k].name === 'beans' ? 'beans' : C.resources[k].name + 's'); inv[k] = cap; }
    if (!out.length || quiet) return '';
    const what = out.length > 1 ? out.slice(0, -1).join(', ') + ' and ' + out.slice(-1) : out[0], folk = this.settled();
    if (folk.length) return `The pantry shelf was full, so ${C.names[who]} took the spare ${what} over to ${this.folkDef(folk[(Math.random() * folk.length) | 0]).short}.`;
    return `The pantry shelf was full, so the spare ${what} went ${this.done('compost') ? 'on the compost heap, and a few to the rabbit' : 'to the rabbit, who could not believe its luck'}.`;
  },
  dressTick(t) {   // a new season: last year's dressing for this season comes down, so it can be made again (v70)
    const s = this.s, se = this.season(t); if (s.dressed === se) return;
    const first = s.dressed === undefined; s.dressed = se; delete s.tasks['dress_' + se];
    if (!first && this.done('house3')) { this.note(`Hazel: "It's ${se}. Shall we dress the house for it?" (Our wish list)`); }
  },
  mealTick(t) {   // breakfast and supper: one thing from the pantry each meal (the one they have most of)
    const s = this.s, M = C.pantry.meals; if (!s.meals) s.meals = t; if (t <= s.meals) return;
    let n = 0; const d = new Date(s.meals); d.setMinutes(0, 0, 0);
    let bf = 0; for (let i = 0; i < 24 * 3 && d.getTime() <= t; i++, d.setHours(d.getHours() + 1)) if (d.getTime() > s.meals && M.some(m => m[0] === d.getHours())) { n++; if (d.getHours() === M[0][0]) bf++; }   // meal hours passed since last time (up to three days back); bf: breakfasts
    s.meals = t; if (!n) return;
    let ate = 0; for (let i = 0; i < n; i++) { const k = this.pantryKinds().filter(k => s.inv[k] > 0).sort((a, b) => s.inv[b] - s.inv[a])[0]; if (k) { s.inv[k]--; ate++; } if (s.inv.bread > 0) { s.inv.bread--; ate++; } }   // and a slice of the neighbours' bread, once there is some
    for (let i = 0; i < bf; i++) if (s.inv.honey > 0) { s.inv.honey--; ate++; }   // v70: bread and honey at breakfast, once Clem's bees are making it
    if (ate && n === 1) this.note(`${new Date(t).getHours() < 12 ? 'Breakfast' : 'Supper'} from the pantry.`);
    if (ate) this.emit('inv');
  },

  // ---- tasks ----
  taskDef(id) {
    if (id.startsWith('heal:')) return this.healDef(id);
    if (id.startsWith('farm:')) return this.farmTask(id);
    if (id.startsWith('chore:')) { const c = C.chores.list.find(c => c.id === id); return c && Object.assign({ chore: true, green: 0 }, c, { who: this.eitherWho(c) }); }
    if (id.startsWith('regrow:')) { const tile = id.slice(7); return Object.assign({ id, tile }, C.regrow, { name: `${C.regrow.name} (${this.tileName(tile)})` }); }
    if (id.startsWith('fest:')) { const j = C.festival.jobs.find(j => j.id === id); return j && Object.assign({ festival: true }, j, { cost: this.festCost(j) }); }
    const [kind, fid, step] = id.split(':'), f = this.folkDef(fid);
    if (f && kind === 'home') return Object.assign({ id, folk: fid, name: `Build ${f.short} a home`, short: 'building a home', green: 0, home: true, act: 'carry' }, f.build);
    if (f && kind === 'trade' && step != null) { const S = f.building.steps || [], i = +step; if (!S[i]) return undefined; return Object.assign({ id, folk: fid, green: 0, ovenStep: i }, S[i], i ? { needs: [`trade:${fid}:${i - 1}`] } : {}); }   // 2027-01: Mabel's oven, built in steps (content.js building.steps)
    if (f && kind === 'trade') return Object.assign({ id, folk: fid, green: 0 }, f.building, f.building.steps ? { needs: [`trade:${fid}:${f.building.steps.length - 1}`] } : {});   // building gives no green (only life does)
    if (f && kind === 'quest') { const st = f.quest.steps[+step]; return Object.assign({ id, folk: fid, green: 0, blurb: st.say, quest: true }, st.job); }
    let d = C.tasks.find(t => t.id === id); if (d && d.alt) d = Object.assign({}, d, { cost: this.festCost(d) });   // alt: what it costs before the village makes that thing
    if (!d || !d.who || d.fixed) return d;
    // v99 (round ten notes 4, 12: Hazel was handed job after job while Wendel stood idle): every home job goes to whichever gnome
    // is free. `who` in content.js is only who it suits when both are free and neither has just worked; fixed:true keeps a job
    // with one gnome where the story needs it (Wendel's dowsing). {who} / {other} in the words become the names.
    const who = this.eitherWho(d), nm = { who: C.names[who], other: C.names[who === 'him' ? 'her' : 'him'] }, fill = t => t && t.includes('{') ? t.replace(/\{(who|other)\}/g, (m, k) => nm[k]) : t;
    return Object.assign({}, d, { who, blurb: fill(d.blurb), doneNote: fill(d.doneNote) });
  },
  eitherWho(d) {   // who does a job: whoever took it on; else whoever is free, and of two free gnomes the one who has been idle longer (so the work is shared); else the one it suits
    const tk = this.s.tasks[d.id]; if (tk && tk.who) return tk.who;
    const own = d.who === 'him' || d.who === 'her' ? d.who : null; if (tk && own) return own;   // begun before v99: it stays with the gnome it was given to
    const pref = d.pref || own || (/^(build|dig)$/.test(typeof d.act === 'string' ? d.act : '') ? 'him' : 'her'), L = this.s.lastWork || {};
    const order = ['her', 'him'].sort((a, b) => (L[a] || 0) - (L[b] || 0) || (b === pref) - (a === pref));
    return order.find(w => !this.isBusy(w, d.id)) || (!d.chore && order.find(w => !this.isBusy(w, d.id, true))) || pref;   // a gnome on a little chore puts it down for a real job
  },
  worked(who, t = now()) { if (who !== 'him' && who !== 'her') return; (this.s.lastWork = this.s.lastWork || {})[who] = t; },   // v99: when each gnome last had something to do
  isBusy(w, but, storyJob) { return Object.entries(this.s.tasks).some(([id, k]) => !k.done && k.endsAt > now() && id !== but && !(storyJob && id.startsWith('chore:')) && (k.who || (C.tasks.find(t => t.id === id) || {}).who) === w); },
  // ---- little chores (build 3, "never stuck"): small jobs for whichever gnome is free, so nobody stands about while the crops
  // grow or a story job waits. Free, short, and each brings in a few things; the ones the story is short of come first.
  choreList() {
    const s = this.s, K = C.chores; if (!K || !this.needsMet({ needs: K.needs })) return [];
    if (!['her', 'him'].some(w => !this.isBusy(w))) return [];   // both busy: nothing to offer
    const want = {};   // what the waiting story job is short of
    for (const sp of C.tasks) if (sp.spine && !sp.retired && !s.tasks[sp.id] && this.needsMet(sp)) for (const [k, n] of Object.entries(sp.cost || {})) if ((s.inv[k] || 0) < n) want[k] = 1;
    const ok = c => !s.tasks[c.id] && this.needsMet(c) && !Object.keys(c.give || {}).some(k => this.shelfFull(k, false)) && (!c.crop || this.cropUp());
    const score = c => (c.crop ? -2 : 0) - (Object.keys(c.give).some(k => want[k]) ? 1 : 0) + Math.min(...Object.keys(c.give).map(k => s.inv[k] || 0)) / 100;
    const all = K.list.filter(ok).sort((a, b) => score(a) - score(b)), out = [];
    for (const w of ['her', 'him'].filter(w => !this.isBusy(w))) { const c = all.find(c => c.pref === w && !out.includes(c)) || all.find(c => !out.includes(c)); if (c) out.push(c); }   // one that suits each free gnome
    for (const c of all) if (out.length < K.show && !out.includes(c)) out.push(c);
    if (!out.length) { const c = K.list.find(c => c.id === 'chore:sticks' && !s.tasks[c.id]) || K.list.find(c => !s.tasks[c.id] && !c.crop); if (c) out.push(c); }   // v104 (round twelve note 4): a free gnome ALWAYS has a little job, even with full shelves
    return out.slice(0, K.show);
  },
  taskList() {   // everything the player could start or is waiting on, in a sensible order
    const s = this.s, out = [];
    for (const d of C.tasks) if (!d.retired) out.push(this.taskView(this.taskDef(d.id)));
    for (const [k, tl] of Object.entries(s.tiles)) if (!tl.kind && (tl.state === 'revealed' || tl.state === 'regrowing')) out.push(this.taskView(this.taskDef('regrow:' + k)));   // an older garden half-way through the old job
    for (const k of this.healTiles()) { const i = this.healAt(k), S = this.healSteps(k); if (i > 0 && !S[i - 1].cast) out.push(this.taskView(this.taskDef(`heal:${k}:${i - 1}`))); if (this.healOpen(k) && !S[i].cast) out.push(this.taskView(this.taskDef(`heal:${k}:${i}`))); }   // one job at a time on each patch: the next one, and the one just finished
    for (const fid of this.farms()) { const n = this.farmSteps(fid).length, i = this.farmAt(fid);   // a farm, like a patch: the next job and the one just finished, then picking once it has grown
      if (i > 0) out.push(this.taskView(this.taskDef(`farm:${fid}:${i - 1}`))); if (i < n) out.push(this.taskView(this.taskDef(`farm:${fid}:${i}`)));
      if (this.farmGrown(fid)) out.push(this.taskView(this.taskDef(`farm:${fid}:pick`))); }
    const v = s.village;
    if (v.traveller) out.push(this.taskView(this.taskDef('home:' + v.traveller.id)));
    for (const [fid, fs] of Object.entries(v.folk)) {
      const S = this.folkDef(fid).building.steps || [], si = S.findIndex((_, i) => !this.done(`trade:${fid}:${i}`));   // the oven in steps: the next one (and the one under way)
      if (si >= 0) out.push(this.taskView(this.taskDef(`trade:${fid}:${si}`))); else out.push(this.taskView(this.taskDef('trade:' + fid)));
      const st = this.questStep(fid); if (st && st.job) out.push(this.taskView(this.taskDef(`quest:${fid}:${fs.q}`)));
    }
    if (s.festival.stage !== 'waiting') for (const j of C.festival.jobs) out.push(this.taskView(this.taskDef(j.id)));
    for (const [id, tk] of Object.entries(s.tasks)) if (id.startsWith('chore:') && !tk.done) out.push(this.taskView(this.taskDef(id)));
    for (const c of this.choreList()) out.push(this.taskView(this.taskDef(c.id)));
    return out.filter(v => v.show).sort((a, b) => (a.rank - b.rank));
  },
  taskView(d) {   // a job as the Jobs list sees it. A job whose needs are not met is not shown at all (no greyed rows); one that
    // can't start for another reason (that gnome is busy, the patch isn't ready) shows with the reason (locked, why)
    const s = this.s, tk = s.tasks[d.id], t = now();
    const gate = tk ? '' : this.gateWhy(d), ready = this.needsMet(d);
    const offered = !!tk || !C.tasks.includes(this.baseDef(d)) || d.spine || !!d.make || d.id in s.offered;   // home jobs are offered a little at a time (offerTick)
    const state = tk ? (tk.done ? 'done' : (tk.endsAt <= t ? 'done' : 'running')) : (ready && !gate ? 'ready' : 'locked');
    return { def: d, state, locked: state === 'locked', endsAt: tk ? tk.endsAt : 0, startedAt: tk ? tk.startedAt : 0, can: this.can(d.cost), missing: this.missing(d.cost),
             show: (state !== 'done' || (t - (tk.endsAt || 0)) < 60 * MIN) && (!!tk || (ready && offered)) && (!d.make || !!tk || this.makeOpen(d)),
             story: !!d.spine, rank: { running: 0, ready: 1, locked: 2, done: 3 }[state], why: gate || (ready ? '' : this.needsWhy(d)) };
  },
  baseDef(d) { return C.tasks.find(x => x.id === d.id) || null; },
  // ---- what the story has offered (docs/PLAN.md "Progression review", fix 1) ----
  needMet(n) {   // one of a job's needs: a finished job, 'page:<id>' (that page has come), 'flag:<x>', 'stage:<key>' (home yard), 'tile:<k>'
    const s = this.s;
    if (n.startsWith('flag:')) return !!s.flags[n.slice(5)];
    if (n.startsWith('page:')) return this.pageHappened(n.slice(5));
    if (n.startsWith('stage:')) return this.stageIndex('0,0') >= C.landStages.findIndex(x => x.key === n.slice(6));
    if (n.startsWith('tile:')) return !!s.tiles[n.slice(5)];
    if (n.startsWith('met:')) return this.met(n.slice(4));   // round fourteen note 8: an animal's home waits until you have met the animal
    return this.done(n);
  },
  lineOk(c) { if (!c) return true; if (c.includes('&')) return c.split('&').every(x => this.lineOk(x)); if (c[0] === '!') return !this.lineOk(c.slice(1)); if (c === 'grown') return !!(this.plot().grown || this.plot().stage === 'growing' || this.plot().stage === 'ready'); if (c.startsWith('met:')) return this.met(c.slice(4)); return this.needMet(c); },
  linesFor(list) { const out = list.filter(x => typeof x === 'string' || this.lineOk(x.if)).map(x => typeof x === 'string' ? x : x.t); return out.length ? out : list.filter(x => typeof x === 'string'); },   // a gnome's lines about things that are really there (note 23)
  needsMet(d) { return (d.needs || []).every(n => this.needMet(n)) && (!d.festival || this.festOpen(d.id)); },
  festOpen(id) {   // v81: the festival jobs come one at a time, a day or two apart (content.js pace.jobGap), so the preparing takes a while
    const J = C.festival.jobs, k = J.findIndex(j => j.id === id); if (k <= 0 || this.s.tasks[id]) return true;
    const prev = this.s.tasks[J[k - 1].id]; return !!prev && this.done(J[k - 1].id) && (now() >= prev.startedAt + (this.pace().jobGap || 0) * DAY() || this.gameDay() >= C.pace.festivalDay - 6);   // running late: no waiting (the calendar only ever holds a quick player back)   // counted from when the last one was begun, so a slower player doesn't wait twice
  },
  needHint(n) {   // a need in words, for the one "Next:" line ('' = keep it a surprise)
    if (n.startsWith('page:')) return this.pageHint(n.slice(5));
    if (n.startsWith('stage:')) return `once the yard is ${C.landStages.find(x => x.key === n.slice(6)).name}`;
    if (n.startsWith('flag:') || n.startsWith('tile:') || n.startsWith('trade:') || n.startsWith('met:')) return '';
    const d = this.taskDef(n); return d ? `after ${d.short}` : '';
  },
  needsWhy(d) { return (d.needs || []).filter(n => !this.needMet(n)).map(n => this.needHint(n)).filter(Boolean).join(', '); },
  pageHint(id) {   // when a page comes, in words
    const i = C.story.pages.findIndex(p => p.id === id), pg = C.story.pages[i]; if (!pg) return ''; const w = pg.when;
    if (this.pageWaiting(id)) return `when the next page of the story opens`;   // v87: it has happened; it is told the next morning
    if (pg.when !== 'welcome' && pg.when !== 'next' && this.storyDue(pg, now())) return `when the story gets there (the next page is on its way)`;   // its moment has come; the pages before it are told first
    if (w.startsWith('done:')) return `after ${this.taskDef(w.slice(5)).short}`;
    if (w === 'flag:firstpick') return 'after the first harvest';
    if (w === 'garden') return 'once the garden opens';
    if (w === 'next' && i > 0) return this.pageHappened(C.story.pages[i - 1].id) ? `when the next page of the story opens` : this.pageHint(C.story.pages[i - 1].id);
    return '';
  },
  offerTick(t) {   // the home jobs that aren't the story's own come a little at a time: at most two waiting, at most one new a visit
    const s = this.s, O = s.offered, V = s.visits, isTask = id => C.tasks.some(x => x.id === id && !x.make && !x.spine);
    for (const d of C.tasks) {   // a job the story is waiting on comes at once (the doorstep before the house)
      if (!d.spine || d.retired || s.tasks[d.id]) continue;
      const own = (d.needs || []).filter(isTask); if (!own.length || !(d.needs || []).every(n => own.includes(n) || this.needMet(n))) continue;
      for (const n of own) if (!(n in O) && !s.tasks[n] && this.needsMet(this.baseDef({ id: n }))) { O[n] = t; this.dirty = true; }
    }
    const waiting = Object.keys(O).filter(id => !s.tasks[id] && isTask(id)).length; if (waiting >= 2) return;
    if (waiting && V.offer === V.n) return;   // one new job a visit (unless there is nothing else waiting)
    const d = C.tasks.find(d => !d.retired && !d.make && !d.spine && !(d.id in O) && !s.tasks[d.id] && this.needsMet(d) && !(d.needs || []).some(n => n.startsWith('trade:') && !this.folkState(n.slice(6))));
    if (!d) return;
    O[d.id] = t; V.offer = V.n; this.dirty = true; this.note(`Something new to do: ${lc(d.name)}.`); this.emit('offered', d.id);
  },
  nextUp() {   // the one "Next:" line in Jobs: the story's next job that isn't open yet, and what it waits for (null: nothing to say)
    for (const d of C.tasks) {
      if (!d.spine || d.retired || this.s.tasks[d.id] || this.needsMet(d)) continue;
      const left = (d.needs || []).filter(n => !this.needMet(n)), why = left.map(n => this.needHint(n));
      if (why.some(w => !w)) continue;   // waits on a surprise (the rabbit): say nothing
      return { name: d.name, why: why.join(' and ') };
    }
    return null;
  },
  startTask(id) {
    const d = this.taskDef(id), v = this.taskView(d); if (v.state !== 'ready' || !v.can) return false;
    this.pay(d.cost); const t = now();
    if (!d.chore) for (const [cid, ck] of Object.entries(this.s.tasks)) if (cid.startsWith('chore:') && !ck.done && ck.endsAt > t && (ck.who || (this.taskDef(cid) || {}).who) === d.who) delete this.s.tasks[cid];   // a gnome putting a little chore down to start a real job
    const from = this.asleepAt(t) ? this.wakeAfter(t) : t;   // started at night: they get going when they wake
    if (d.who === 'him' || d.who === 'her') this.pairLeave(d.who);   // round eleven note 8: a helper given a job of their own goes off to it
    this.s.tasks[id] = { startedAt: from, endsAt: this.workEnd(from, this.dur(this.jobMins(d.mins))), done: false }; if (d.who === 'him' || d.who === 'her') { this.s.tasks[id].who = d.who; this.worked(d.who, this.s.tasks[id].endsAt); }
    if (d.home || d.claims) this.s.tasks[id].tile = d.home ? this.homeLot(d.folk) : this.freeLot();
    if (d.claims) this.s.festival.tile = this.s.tasks[id].tile;
    if (d.tile) this.s.tiles[d.tile].state = 'regrowing';
    if (window.PL) PL.add(`job start [${id}] by ${d.who}, ${Math.round(this.dur(this.jobMins(d.mins)) / 60000)} min of work, done ${new Date(this.s.tasks[id].endsAt).toTimeString().slice(0, 5)}, paid ${PL.short(d.cost || {})}`);
    this.note(from > t ? `${C.names[d.who]} will start in the morning: ${lc(d.name)}.` : `${C.names[d.who]} set to work: ${lc(d.name)}.`); this.emit('task', { id }); return true;
  },
  // round eleven note 8 (Bryce: the rubbish heap is too big for one gnome): a pair:true job is a two-gnome job. One gnome starts it;
  // the other comes over and joins as soon as they are free, and the rest of it goes twice as fast. Give the helper a job of their
  // own and they go off to it (the heap slows back down); they come back when they are free again.
  pairShift(id, tk, k, at) { const t = at || now(), f = this.fracAt(tk, t); tk.f0 = f; tk.helpFrom = t; tk.endsAt = this.workEnd(t, this.workBetween(t, tk.endsAt) * k); },
  fracAt(tk, t) { if (tk.done || tk.endsAt <= t) return 1; const a = tk.helpFrom != null ? tk.helpFrom : tk.startedAt, f0 = tk.helpFrom != null ? tk.f0 || 0 : 0, all = this.workBetween(a, tk.endsAt); return all > 0 ? Math.min(1, f0 + (1 - f0) * this.workBetween(a, t) / all) : 1; },
  pairTick(t) {
    // v104 (round twelve note 6: the rubbish pick-up was done by Hazel alone): the helper joins the moment their own job ends, even
    // while the phone is put away, so a two-gnome job really is done by two. (Before, they only joined if you happened to be watching.)
    for (const [id, tk] of Object.entries(this.s.tasks)) {
      if (tk.done || tk.helper || (tk.who !== 'him' && tk.who !== 'her')) continue;
      const d = this.taskDef(id); if (!d || !d.pair) continue;
      const other = tk.who === 'him' ? 'her' : 'him';
      if (Object.entries(this.s.tasks).some(([i, k]) => i !== id && !k.done && k.endsAt > t && !i.startsWith('chore:') && (k.who || (C.tasks.find(x => x.id === i) || {}).who) === other)) continue;   // still busy on a job of their own
      if (Object.values(this.s.tasks).some(k => k !== tk && !k.done && k.endsAt > t && k.helper === other)) continue;
      let at = Math.max(tk.startedAt, ...Object.entries(this.s.tasks).filter(([i, k]) => i !== id && (k.who || (C.tasks.find(x => x.id === i) || {}).who) === other && k.endsAt <= t).map(([, k]) => k.endsAt));
      if (this.asleepAt(at)) at = this.wakeAfter(at);
      if (at > t || tk.endsAt - at < 2 * MIN) continue;
      this.pairShift(id, tk, 0.5, at); tk.helper = other; this.worked(other, tk.endsAt);
      if (window.PL) PL.add(`${other} joins [${id}] (two-gnome job)`);
      this.note(`${C.names[other]} came over to help ${C.names[tk.who]} with ${lc(d.short || d.name)}. Two pairs of hands: it goes twice as fast.`); this.emit('task', { id, helper: other });
    }
  },
  pairLeave(who) {   // the helper is given a job of their own
    for (const [id, tk] of Object.entries(this.s.tasks)) if (!tk.done && tk.helper === who && tk.endsAt > now()) { this.pairShift(id, tk, 2); tk.helper = null; if (window.PL) PL.add(`${who} leaves [${id}] for a job of their own`); }
  },
  helping(who) { const t = now(); const e = Object.entries(this.s.tasks).find(([, tk]) => !tk.done && tk.endsAt > t && tk.helper === who); return e ? e[0] : null; },
  running() { return Object.entries(this.s.tasks).filter(([, tk]) => !tk.done).map(([id, tk]) => Object.assign({ id }, tk, { def: this.taskDef(id) })); },

  // ---- land ----
  tileName(k) { const [x, y] = k.split(',').map(Number); return x > 0 ? 'east' : x < 0 ? 'west' : y > 0 ? 'south' : 'north'; },
  // v107 (full review, Bryce said yes): the home yard has its own, longer road to meadow and woodland (homeAt), so the slow
  // greening he loves is not over in two days for a keen player. A yard never goes back a stage: a garden begun before v107
  // keeps the stage it had (flags.yardStage, set at boot from the old marks and raised whenever the yard grows).
  stageAt(st, k = '0,0') { return k === '0,0' && st.homeAt != null ? st.homeAt : st.at; },
  landStage(k = '0,0') { const g = this.s.tiles[k] ? this.s.tiles[k].green : 0; let st = C.landStages[0]; for (const s of C.landStages) if (g >= this.stageAt(s, k)) st = s;
    if (k === '0,0') { const keep = C.landStages[this.s.flags.yardStage || 0]; if (keep && C.landStages.indexOf(keep) > C.landStages.indexOf(st)) st = keep; }
    return st; },
  // Green the yard earns spreads into the couple's garden once it is open; what is grown in the garden stays in the garden.
  addGreen(n, where = 'yard') {
    if (!n) return;
    if (window.PL) PL.add(`green +${n} (${where})`);
    const bump = k => { const before = this.landStage(k).key; this.s.tiles[k].green += this.capGreen(k, n); const after = this.landStage(k); return after.key !== before ? after : null; };
    if (where !== 'garden') { const was = this.s.tiles['0,0'].green, st = bump('0,0'); this.s.flags.yardStage = Math.max(this.s.flags.yardStage || 0, this.stageIndex('0,0')); this.emit('green', was);   // v87: the little oak shows a sprig of leaves
      if (st) { this.note(`The home patch is now ${st.name}.`); this.s.pages.cards.push({ k: 'land', key: st.key }); this.emit('land', st); } }
    if (this.gardenOpen()) { const st = bump('0,1'); if (st) this.note(`The garden is now ${st.name}.`); }
  },
  gardenOpen() { const t = this.s.tiles['0,1']; if (!t || t.state !== 'green' || Object.values(this.s.village.folk).some(f => f.tile === '0,1')) return false;
    return !!this.s.flags.garden || t.kind !== 'garden' || this.healAt('0,1') >= this.healSteps('0,1').length; },   // the couple's garden (tile 0,1; an older save may have a neighbour living there)
  campWakes(t = now()) { const f = this.s.flags; return !!((f.gardenMoment && t - f.gardenMoment > 120000) || (f.gardenRush && t - f.gardenRush > 3600000)); },   // the frog moment, or an hour after the garden's last job if the moment never got its turn
  stageIndex(k) { return C.landStages.indexOf(this.landStage(k)); },
  // ---- little makes (CONTENT.makes; the makes are tasks with make: yard | garden) ----
  makeTile(d) { return C.makes[d.make].tile; },
  patchOpen(patch) {   // can this patch have little makes yet? the yard after the first harvest; the garden once open; the old track once out of the mist
    if (patch === 'yard') return this.done('workcorner') || (!!this.s.flags.firstpick && !!this.s.flags.wishIntro);   // round thirteen note 4: the wish list starts when Wendel's work corner is finished (somewhere to make things); a garden that already had its list keeps it
    if (patch === 'garden') return this.gardenOpen();
    const k = C.makes[patch].tile; return !!this.s.tiles[k] && !Object.values(this.s.village.folk).some(f => f.tile === k && !f.wagon);   // Mabel's wagon shares the old camp, so its wish list stays
  },
  makeOpen(d) {   // has this make come up yet? its patch is open and green enough, it's the right season, and anything it needs is there
    const s = this.s, k = this.makeTile(d); if (!this.patchOpen(d.make)) return false;
    if (d.season && d.season !== this.season(now())) return false;
    if (this.stageIndex(k) < C.landStages.findIndex(x => x.key === d.stage)) return false;
    return (d.needs || []).every(n => n.startsWith('flag:') ? !!s.flags[n.slice(5)] : this.done(n));
  },
  // month-one review 4: retired makes are no longer offered, so they don't count (the list can fill)
  makesCount(patch) { const all = C.tasks.filter(d => d.make === patch && !d.season && !d.retired); return { done: all.filter(d => this.done(d.id)).length, total: all.length }; },
  reveal(k) {   // bare neighbours appear around a greened tile (max 2 at a time so the map grows gently); only from chapter four on
    if (!this.pageHappened('3.5')) return;   // before that it's just the yard and the garden (storyTick)
    const F = this.s.flags, line = this.lineOn(), gap = this.gameDay() > 30 ? (this.pace().patchGap || 0) * DAY() : 0, max = (gap || line) ? 1 : 2;   // v81: from month two, one new patch every few days (the rest wait in F.mist and come later, mistTick)
    // "Fit Mabel and the new patches together" (2027-01): inside the finish line, one new patch per patch that greens, so the valley wakes
    // one piece at a time instead of three at once; the others wait their turn in F.wake, and the next patch to green brings one out (mistTick too, after a few days)
    if (gap && now() < (F.mistAt || 0) + gap) { F.mist = F.mist || []; if (!F.mist.includes(k)) F.mist.push(k); return; }
    const [x, y] = k.split(',').map(Number); let n = 0;
    const L = C.finishLine.tiles, rank = ([dx, dy]) => { const i = line ? L.indexOf(`${x + dx},${y + dy}`) : 0; return i < 0 ? 99 : i; };   // inside the line, in the line's order (the creek before the wattle grove)
    for (const [dx, dy] of [[1, 0], [0, 1], [-1, 0], [0, -1]].sort((a, b) => rank(a) - rank(b))) {
      const kk = `${x + dx},${y + dy}`; if (this.s.tiles[kk] || Math.abs(x + dx) > 2 || Math.abs(y + dy) > 2) continue;
      if (this.beyondLine(kk)) continue;   // the finish line: this patch is not finished yet, so it keeps dreaming
      if (y + dy < -1 && !this.done('bridge')) continue;   // the far side of the stream waits for the bridge
      if (n >= max) { if (line) { F.wake = F.wake || []; if (!F.wake.includes(kk)) F.wake.push(kk); } continue; }
      this.s.tiles[kk] = { state: 'revealed', green: 0, kind: this.tileKind(kk) }; n++;
    }
    if (!n && line) n = this.wakeNext();   // nothing new round this one: a patch that was waiting its turn wakes instead
    if (n) { F.mistAt = now(); this.note('More of the valley has woken up round the mended patch.'); }
    else if (gap && F.mist) F.mist = F.mist.filter(x => x !== k);   // nothing left to show round this one
  },

  // ---- healing the bare tiles (CONTENT.heal; docs/PLAN.md "Healing the bare tiles") ----
  // Each bare tile has a kind and a chain of jobs that unlock one after another. Jobs are 'heal:<tile>:<step>'. A tile keeps its
  // own green points (tiles[k].green) and moves through the same land stages as home; at first green it counts as healed
  // ('green': neighbours can settle, more bare land appears). Life gives the green, often a while after the job (step.later).
  lineOn() {   // the finish line (CONTENT.finishLine): the real garden only, unless the sandbox test panel turns it on; the pretend player sets window.NO_FINISH_LINE
    const L = C.finishLine; if (!L || !L.on || window.NO_FINISH_LINE) return false;
    if (!window.SANDBOX) return true; try { return localStorage.getItem('gnomelife.sandbox.line') === '1'; } catch (e) { return false; }
  },
  beyondLine(k) { return this.lineOn() && !C.finishLine.tiles.includes(k); },
  lineDone() {   // month-one review 2: everything inside the finish line is really done (the "to be continued" card waits for this)
    if (!this.pageHappened('3.5')) return false;
    for (const k of C.finishLine.tiles) { const tl = this.s.tiles[k]; if (!tl) return false; if (tl.kind && !this.healClaimed(k) && this.healAt(k) < this.healSteps(k).length) return false; }   // a neighbour's corner (Tobias's) stops its jobs when he comes
    for (const f of C.finishLine.folk) if (!this.done('trade:' + f)) return false;   // each neighbour inside the line is settled and their trade building is up (Mabel: her oven)
    for (const [patch, M] of Object.entries(C.makes)) {   // each patch has reached its last wish-list stage, and nothing on the list is left to make
      if (!C.finishLine.tiles.includes(M.tile)) continue;
      const top = Math.max(...Object.keys(M.lines).map(st => C.landStages.findIndex(x => x.key === st)));
      if (this.stageIndex(M.tile) < top) return false;
      if (C.tasks.some(d => d.make === patch && !d.retired && !d.season && !this.done(d.id) && !this.s.tasks[d.id] && this.makeOpen(d))) return false;
      if (C.tasks.some(d => d.make === patch && this.s.tasks[d.id] && !this.done(d.id))) return false;   // one still being made
    }
    return true;
  },
  tileKind(k) {   // fixed per tile: the stream row is the dry creek, the patch east of home the loggers' old camp and the column below it the old track up to it; the rest from the old bare-tile art
    const [x, y] = k.split(',').map(Number); if (k === '0,1') return 'garden';   // the couple's garden-to-be (v99: its own chain)
    if (y === -1) return 'creek'; if (k === '1,0') return 'camp'; if (x === 1) return 'verge';   // v109: the patch beside the house is the loggers' old camp, the old track leads up to it (old gardens keep their stored 'verge' on 1,0)
    return ['nursery', 'creature', 'meadow', 'creature', 'nursery'][Math.abs(x * 7 + y * 13 + x * y * 3) % 5];   // index.html BARREN: plain, stumps, fence, dead tree, plain
  },
  healTiles() { return Object.keys(this.s.tiles).filter(k => this.s.tiles[k].kind); },
  healSteps(k) { return C.heal.kinds[this.s.tiles[k].kind].steps; },
  healDef(id) {
    const [, k, i] = id.split(':'), tl = this.s.tiles[k], st = tl && tl.kind && C.heal.kinds[tl.kind].steps[+i]; if (!st) return null;
    const d = Object.assign({}, st, { id, healTile: k, heal: tl.kind, step: +i, stepId: st.id, green: st.green || 0, who: 'either', where: `${cap(C.heal.kinds[tl.kind].patch)}, ${this.tileWhere(k)}` });
    d.who = this.eitherWho(d); if (typeof st.act === 'object') d.act = st.act[d.who];
    return d;
  },
  tileWhere(k) { const [x, y] = k.split(',').map(Number); const ns = y < 0 ? 'behind the house' : y > 0 ? 'in front' : '', ew = x < 0 ? 'to the left' : x > 0 ? 'to the right' : '';
    return [ns, ew].filter(Boolean).join(' and ') + (Math.abs(x) + Math.abs(y) > 1 ? ', further out' : ''); },
  healStepDone(k, i) { const st = this.healSteps(k)[i], tk = this.s.tasks[`heal:${k}:${i}`], al = st.alsoDone && !tk && this.s.tasks[st.alsoDone]; return !!(tk && tk.done) || (!!st.once && !tk && !!this.s.flags[st.once]) || !!(al && al.done); },   // alsoDone: the same thing made another way already (the yard's wheelbarrow)
  healAt(k) { const n = this.healSteps(k).length; let i = 0; while (i < n && this.healStepDone(k, i)) i++; return i; },   // the first job not done yet (n: all done)
  healClaimed(k) {   // a neighbour's lot, the festival green or the couple's garden: the chain stops once that takes over (neighbours wait for young meadow, see freeLot)
    const s = this.s; if (k === '0,1') return s.tiles[k].kind !== 'garden';   // v99: the garden-to-be's own chain runs to its end (an older, unmigrated tile keeps the old rule)
    if (s.festival.tile === k || Object.values(s.village.folk).some(f => f.tile === k && !f.wagon)) return true;   // 2027-01: Mabel's wagon settles in among what the camp grew (nothing gives way to it)
    return Object.entries(s.tasks).some(([id, tk]) => id.startsWith('home:') && tk.tile === k);
  },
  healOpen(k) {   // is there a next job to offer on this patch?
    const i = this.healAt(k); if (i >= this.healSteps(k).length) return false;
    const st = this.healSteps(k)[i]; if (st.needs && !this.s.tasks[`heal:${k}:${i}`] && !this.needsMet(st)) return false;   // round fourteen: a patch job can wait for something (a page of the story, the work corner)
    return !!this.s.tasks[`heal:${k}:${i}`] || !this.healClaimed(k) || this.landStage(k).key === 'barren';
  },
  healWait(k, i) {   // the time the job before this one asks it to wait until (seedlings growing in their pots), or 0
    if (i < 1) return 0; const pr = this.healSteps(k)[i - 1]; if (!pr.wait) return 0;
    const tl = this.s.tiles[k]; if (tl.woke) return 0;
    const tk = this.s.tasks[`heal:${k}:${i - 1}`] || Object.entries(this.s.tasks).filter(([id, t]) => id.endsWith(':' + (i - 1)) && id.startsWith('heal:') && t.done && this.healDef(id) && this.healDef(id).stepId === pr.id).map(([, t]) => t)[0];
    return tk ? tk.endsAt + pr.wait * MIN : 0;
  },
  flowing(k) { const tl = this.s.tiles[k]; if (!tl || tl.kind !== 'creek') return false; const i = this.healSteps(k).findIndex(st => st.id === 'stones'); return this.healStepDone(k, i); },
  canFlow(k) { const [x, y] = k.split(',').map(Number); return ['0,-1', '1,-1', '-2,-1'].includes(k) || this.flowing(`${x - 1},${y}`) || this.flowing(`${x + 1},${y}`); },   // fed by the spring at home, the old spring at the west end, or a flowing stretch next door
  // round fourteen note 11 (pace plan A): no patch is ever greener than home. A patch may reach the home yard's stage but not the next
  // one; the green it earns past that waits (tile.held) and comes in as soon as home catches up (heldTick), so nothing is lost.
  greenCap(k) { if (k === '0,0') return Infinity; const nx = C.landStages[this.stageIndex('0,0') + 1]; return nx ? nx.at - 1 : Infinity; },
  capGreen(k, n) { const tl = this.s.tiles[k]; if (!tl || n <= 0) return n; const room = Math.max(0, this.greenCap(k) - tl.green), ok = Math.min(n, room); if (n > ok) { tl.held = (tl.held || 0) + n - ok; if (window.PL) PL.add(`green +${n - ok} on ${k} waits for home to catch up`); } return ok; },
  heldTick() { for (const k of Object.keys(this.s.tiles)) { const tl = this.s.tiles[k]; if (!tl.held) continue; const room = Math.max(0, this.greenCap(k) - tl.green), n = Math.min(tl.held, room); if (n > 0) { tl.held -= n; this.tileGreen(k, n); } } },
  tileGreen(k, n) {   // green points on one bare tile; a new stage gets its own land card
    if (!n) return; const tl = this.s.tiles[k], before = this.landStage(k).key; n = this.capGreen(k, n); if (!n) return; tl.green += n; if (window.PL) PL.add(`green +${n} on ${k} (now ${tl.green})`); const st = this.landStage(k);
    if (st.key === before) return;
    if (tl.state !== 'green') { tl.state = 'green'; this.reveal(k); }
    this.note(`${cap(this.patchName(k))} is now ${st.name}.`); this.s.pages.cards.push({ k: 'tland', tile: k, key: st.key }); this.emit('land', st);
  },
  patchName(k) { const fid = this.farmOn(k); if (fid) return C.farms.list[fid].patch; const tl = this.s.tiles[k]; return tl && tl.kind ? C.heal.kinds[tl.kind].patch : 'the patch next door'; },
  healDone(d) {
    if (d.once) this.s.flags[d.once] = true;
    if (d.heal === 'garden' && d.step === this.healSteps(d.healTile).length - 1 && !this.s.flags.gardenRush) {   // round thirteen note 25 (Bryce chose the green rush and a moment): the last
      // garden job done, the land answers at once: the patch rushes up to young meadow, and Wendel and Hazel get their moment at the pond's edge
      const tl = this.s.tiles[d.healTile], need = (C.landStages.find(x => x.key === 'meadow') || { at: 12 }).at - (tl.green || 0) - (d.green || 0); this.s.flags.gardenRush = now(); if (need > 0) this.tileGreen(d.healTile, need); }
    if (d.alsoDone && !this.s.tasks[d.alsoDone]) { const t = now(); this.s.tasks[d.alsoDone] = { startedAt: t, endsAt: t, done: true }; }   // round thirteen: the garden's wheelbarrow is the yard's wheelbarrow
    this.tileGreen(d.healTile, d.green);
  },
  healTick(t) {   // life coming back after a job: sprouts, creatures moving in, saplings growing (each fires once)
    for (const k of this.healTiles()) {
      const tl = this.s.tiles[k], ev = tl.ev || (tl.ev = {});
      this.healSteps(k).forEach((st, i) => {
        const tk = this.s.tasks[`heal:${k}:${i}`]; if (!st.later || !tk || !tk.done) return;
        st.later.forEach((l, j) => { const key = `${i}.${j}`; if (key in ev || t < tk.endsAt + l.after * MIN) return;
          ev[key] = t; if (l.note) this.note(l.note); this.tileGreen(k, l.green); this.emit('healev', { tile: k, ev: l.ev }); });
      });
    }
  },
  healEv(k, i, j) { const tl = this.s.tiles[k]; return tl && tl.ev ? tl.ev[`${i}.${j}`] || 0 : 0; },   // when that happened (0: not yet)
  healTaught(kind) { const sp = (C.heal.kinds[kind] || {}).spell; return !!sp && this.magicInfo().spells.includes(sp); },   // v104: a patch's spell is one of the three
  healSpellFor(kind) { return this.running().filter(r => r.def.healTile && r.def.heal === kind && r.def.spell && r.endsAt > now()); },
  seedlingsWaiting() { return this.healTiles().filter(k => { const i = this.healAt(k), w = this.healWait(k, i); return w > now(); }); },
  healCast(id, t) {
    const kind = C.spells[id].heal;
    for (const r of this.healSpellFor(kind)) this.s.tasks[r.id].endsAt = t + (r.endsAt - t) / 2;
    if (kind === 'nursery') for (const k of this.seedlingsWaiting()) this.s.tiles[k].woke = true;
    this.note({ wind: 'The wind lifted the seed balls and carried them into the far corners.', cloud: 'A small grey cloud stopped over the cracked earth and rained there, and only there.', seedwake: 'The seedlings in their pots stretched, as if somebody had opened the curtains.', sing: 'The trickle found its way round the stones, humming.' }[id]);
  },
  treeNames(k) {   // the names Wendel has given the trees on this patch
    const tl = this.s.tiles[k]; if (!tl.kind) return []; const [x, y] = k.split(',').map(Number), N = C.heal.treeNames, out = [];
    this.healSteps(k).forEach((st, i) => { if (st.tree && this.healStepDone(k, i)) for (let n = 0; n < (st.green >= 4 ? 2 : 1); n++) out.push(N[Math.abs(x * 5 + y * 11 + i * 3 + n * 7) % N.length]); });
    return out;
  },

  // ---- the neighbours' farms (CONTENT.farms; docs/PLAN.md "Neighbour farms") ----
  // A neighbour's farm opens on their lot once their trade building is up. Jobs are 'farm:<id>:<step>' and 'farm:<id>:pick'.
  // Its green goes onto that lot's own tile (tileGreen), so the lot keeps going through the land stages after first green.
  // Life events (step.later) are kept in village.folk[id].ev; the picking comes back pickEvery minutes after the last one.
  farms() { return this.settled().filter(fid => C.farms.list[fid] && !this.folkDef(fid).wagon && this.done('trade:' + fid) && this.s.tiles[this.folkState(fid).tile] && this.farmReady(fid)); },   // 2027-01: not yet for Mabel (her herb patch waits until it has a place round the wagon)
  farmReady(fid) {   // v81 month two: from the fourth neighbour on, the farm waits until their story is told (the first three, in month one, as before)
    const v = this.s.village.folk, order = Object.keys(v).sort((a, b) => v[a].since - v[b].since);
    return order.indexOf(fid) < 3 || v[fid].q === 'done' || !!this.s.tasks[`farm:${fid}:0`];
  },
  farmOn(k) { return this.farms().find(fid => this.folkState(fid).tile === k) || null; },
  farmSteps(fid) { return C.farms.list[fid].steps; },
  farmAt(fid) { const n = this.farmSteps(fid).length; let i = 0; while (i < n && this.done(`farm:${fid}:${i}`)) i++; return i; },
  farmEv(fid, name) { const fs = this.folkState(fid); return fs && fs.ev ? fs.ev[name] || 0 : 0; },   // when that bit of growing happened (0: not yet)
  farmGrown(fid) { return !!this.farmEv(fid, 'grown'); },
  farmTask(id) {
    const [, fid, i] = id.split(':'), F = C.farms.list[fid], fs = this.folkState(fid); if (!F || !fs) return null;
    const st = i === 'pick' ? F.pick : F.steps[+i]; if (!st) return null;
    const d = Object.assign({}, st, { id, farm: fid, farmTile: fs.tile, step: i === 'pick' ? 'pick' : +i, stepId: i === 'pick' ? 'pick' : st.id, green: st.green || 0, who: 'either', where: cap(F.patch) });
    d.who = this.eitherWho(d); return d;
  },
  farmDone(d, tk) {
    const fs = this.folkState(d.farm), F = C.farms.list[d.farm];
    if (d.stepId === 'pick') { fs.picked = tk.endsAt; fs.picks = (fs.picks || 0) + 1; this.note(F.pick.thanks); return; }
    this.tileGreen(d.farmTile, d.green);
  },
  farmTick(t) {
    for (const fid of this.farms()) {
      const fs = this.folkState(fid), ev = fs.ev || (fs.ev = {});
      this.farmSteps(fid).forEach((st, i) => { const tk = this.s.tasks[`farm:${fid}:${i}`]; if (!st.later || !tk || !tk.done) return;
        for (const l of st.later) { if (l.ev in ev || t < tk.endsAt + l.after * MIN) continue; ev[l.ev] = t; if (l.note) this.note(l.note); this.tileGreen(fs.tile, l.green); this.emit('farmev', { folk: fid, ev: l.ev }); } });
      const pid = `farm:${fid}:pick`, pk = this.s.tasks[pid];   // picked: it can be picked again a day later
      if (pk && pk.done && t >= pk.endsAt + C.farms.pickEvery * MIN) { delete this.s.tasks[pid]; this.note(`${cap(C.farms.list[fid].patch)} is ready to pick again.`); this.dirty = true; }
    }
  },
  farmRipe(fid) {   // 0..1: how far the farm has grown back since the last picking (1: ready, or never picked)
    const fs = this.folkState(fid), tk = this.s.tasks[`farm:${fid}:pick`];
    if (tk && !tk.done && tk.endsAt > now()) return 1 - (now() - tk.startedAt) / (tk.endsAt - tk.startedAt);
    if (!tk) return 1; return Math.min(1, (now() - tk.endsAt) / (C.farms.pickEvery * MIN));
  },
  swapOpen(fid) { const fs = this.folkState(fid); return this.farmGrown(fid) && fs.swapDay !== dayKey(now()); },
  costWords(cost) { return Object.entries(cost).map(([k, n]) => { const w = C.resources[k].name; return `${n} ${n > 1 && !/^(moss|dew|water|light|bread|honey|yarn|beans)$/.test(w) ? w.replace(/y$/, 'ie') + 's' : w}`; }).join(' and '); },   // "3 twigs and 2 berries
  swap(fid, who = 'her') {   // the pantry swap: once a day at each grown farm (a gnome carries the basket over)
    const sw = C.farms.list[fid].swap, fs = this.folkState(fid); if (!this.swapOpen(fid) || !this.can(sw.give)) return false;
    this.pay(sw.give); this.give(sw.get); fs.swapDay = dayKey(now()); this.note(`${C.names[who]} carried the basket over. ${sw.text}`); this.emit('inv'); return true;
  },
  // ---- the platypus (docs/ANIMALS.md section 8): it glides past at dawn on the last stretch of the creek to heal, once every
  // stretch is healed. Never moves in. The first dawn after, it always comes; after that about one dawn in four.
  creekTiles() { return [-2, -1, 0, 1, 2].map(x => `${x},-1`); },
  creekHealed() { return this.creekTiles().every(k => { const tl = this.s.tiles[k]; return tl && tl.kind === 'creek' && this.healAt(k) >= this.healSteps(k).length; }); },
  platypusTile() {   // the stretch that finished healing last
    let best = null, at = -1; for (const k of this.creekTiles()) { if (!this.s.tiles[k] || !this.s.tiles[k].kind) continue; const n = this.healSteps(k).length, tk = this.s.tasks[`heal:${k}:${n - 1}`], e = tk ? tk.endsAt : 0; if (e > at) { at = e; best = k; } }
    return best;
  },
  platypusDay(t = now()) {   // is this a dawn the platypus might come? (the first after the creek healed, then about one in four)
    if (!this.creekHealed() && !/platypus/.test(location.hash)) return false;
    const f = this.s.flags, dk = dayKey(t), h = new Date(t).getHours(); if (/platypus/.test(location.hash)) return true;
    if (!f.platypusFirst && h >= 4 && h < 9) { f.platypusFirst = dk; this.dirty = true; } if (f.platypusFirst === dk) return true;
    let hsh = 7; for (const ch of dk) hsh = (hsh * 31 + ch.charCodeAt(0)) % 1000003; return hsh % 4 === 0;
  },

  // v99 (round ten notes 22, 28, 54): some steps of a patch are the player's spell, not a gnome's job (step.cast). The step waits,
  // shown on the patch's card, until the spell is cast on it; then it is done at once and its life comes in slowly (step.later).
  castSpots(spell) { return this.healTiles().filter(k => { const i = this.healAt(k), st = this.healSteps(k)[i]; return !!st && st.cast === spell && this.healOpen(k); }); },
  castStep(k, t) {
    const i = this.healAt(k), id = `heal:${k}:${i}`, d = this.taskDef(id); this.s.tasks[id] = { startedAt: t, endsAt: t, done: true };
    if (window.PL) PL.add(`spell step done [${id}] ${d.stepId}`);
    this.healDone(d); this.emit('healcast', { tile: k, step: d.stepId });
  },
  // a garden from before v99: its rubbish-heap patches move onto the new chains (fork and water became Wake the worms; the
  // garden-to-be has its own chain). Jobs done stay done; nothing is taken away.
  healRemap99() {
    const s = this.s, T = s.tasks;
    for (const [k, tl] of Object.entries(s.tiles)) { if (tl.kind !== 'meadow') continue;
      const old = [], ev = tl.ev || {}, nev = {}; for (let i = 0; i < 9; i++) { old[i] = T[`heal:${k}:${i}`]; delete T[`heal:${k}:${i}`]; }
      const put = (i, tk) => { if (tk) T[`heal:${k}:${i}`] = tk; }, woke = old[3] && { startedAt: old[3].startedAt, endsAt: Math.min(old[3].endsAt, now()), done: true };
      put(0, old[0]); put(1, old[1]);
      if (k === '0,1') { tl.kind = 'garden'; put(2, old[2]); put(3, woke); if (ev['3.0']) for (let j = 0; j < 4; j++) nev['3.' + j] = ev['3.0'];
        if (T.pond && T.pond.done) put(4, { startedAt: T.pond.endsAt, endsAt: T.pond.endsAt, done: true }); }
      else { put(2, woke); if (ev['3.0']) for (let j = 0; j < 4; j++) nev['2.' + j] = ev['3.0'];
        for (let i = 4; i < 9; i++) { put(i - 1, old[i]); for (const [key, at] of Object.entries(ev)) if (key.startsWith(i + '.')) nev[(i - 1) + key.slice(1)] = at; } }
      tl.ev = nev;
    }
    if (T.pond && !T.pond.done) delete T.pond;   // the old pond job, still being dug: the hollow and the rain take over
  },

  // round thirteen: a garden from before v105 moves onto the new garden chain by step id. Jobs done stay done; a new step that sits
  // before a step already done counts as done too (so a finished garden stays finished); the life that followed moves with its step.
  chainRemap105() {
    const OLD = { garden: ['rubbish', 'fence', 'spoil', 'worms', 'rain', 'reeds', 'flowers'] }, EVMOVE = { garden: { 'reeds.0': 'reedsup.0' } }, COPY = { garden: { rubbish2: 'rubbish' } }, T = this.s.tasks;   // COPY: the old rubbish job was the whole heap, so both halves are done
    for (const [k, tl] of Object.entries(this.s.tiles)) { const old = OLD[tl.kind]; if (!old) continue;
      const S = this.healSteps(k), ids = S.map(st => st.id); if (ids.join() === old.join()) continue;
      const tk = old.map((_, i) => T[`heal:${k}:${i}`]), ev = tl.ev || {}, nev = {}; old.forEach((_, i) => delete T[`heal:${k}:${i}`]);
      S.forEach((st, j) => { const i = old.indexOf(st.id); if (i >= 0) { if (tk[i]) T[`heal:${k}:${j}`] = tk[i]; return; }
        const cp = (COPY[tl.kind] || {})[st.id], ci = cp ? old.indexOf(cp) : -1; if (ci >= 0 && tk[ci] && tk[ci].done) { T[`heal:${k}:${j}`] = Object.assign({}, tk[ci]); return; }
        const later = S.slice(j + 1).map(x => old.indexOf(x.id)).find(x => x >= 0 && tk[x] && tk[x].done);   // a step after it is already done
        if (later != null) T[`heal:${k}:${j}`] = { startedAt: tk[later].startedAt, endsAt: tk[later].startedAt, done: true }; });
      for (const [key, at] of Object.entries(ev)) { const [i, n] = key.split('.'), mv = (EVMOVE[tl.kind] || {})[`${old[i]}.${n}`], [sid, sn] = mv ? mv.split('.') : [old[i], n], j = ids.indexOf(sid); if (j >= 0) nev[`${j}.${sn}`] = at; }
      tl.ev = nev; if (window.PL) PL.add(`garden chain moved on (v105): ${k}`);
    }
  },

  bedAt(stage) { const sel = this.plot(); return sel.stage === stage ? sel : Object.values(this.s.plots).find(p => p.stage === stage) || null; },   // the bed a crop spell works on: the one being looked at, else whichever is at that stage
  // ---- magic ----
  // v104 (round twelve notes 8, 15, Bryce chose option C): three spells, Coax, Rain and Wind (and the toadstool's one-off legs).
  // Magic grows with the land, never with days visited: the home yard's stage gives the level, and each spell can be cast once a
  // day on bare ground and first green, twice at young meadow, three times at young woodland.
  magicLevel() { return 1 + Math.max(0, C.landStages.indexOf(this.landStage('0,0'))); },
  spellUses() { return [1, 1, 2, 3][this.magicLevel() - 1] || 1; },
  usedToday(id) { const u = this.s.spellsUsed[id], d = dayKey(now()); return !u ? 0 : typeof u === 'string' ? (u === d ? 1 : 0) : u.d === d ? u.n : 0; },
  useSpell(id) { const d = dayKey(now()), n = this.usedToday(id); this.s.spellsUsed[id] = { d, n: n + 1 }; },
  magicInfo() { const L = this.magicLevel(), m = C.magicLevels[L - 1] || C.magicLevels[0]; return { level: L, name: m.name, uses: this.spellUses(), spells: C.story.lessons.filter(l => l.spell && C.spells[l.spell] && !C.spells[l.spell].special && l.n in this.s.spirit.taught).map(l => l.spell) }; },   // a spell is yours when the Wood spirit has taught it
  spellTaught(id) { const L = C.story.lessons.find(l => l.spell === id); return !L || L.n in this.s.spirit.taught; },
  spellJobs(id) { return this.running().filter(r => r.def.healTile && r.def.spell && C.heal.kinds[r.def.heal] && C.heal.kinds[r.def.heal].spell === id && r.endsAt > now()); },   // patch jobs under way that this spell helps
  canCast(id) {
    const sp = C.spells[id]; if (!sp) return { ok: false, why: 'not a spell any more' };
    if (!(sp.special ? this.gardenOpen() && (this.spellTaught(id) || !!this.s.flags.toadWalk) : this.magicInfo().spells.includes(id))) return { ok: false, why: 'not yet learned' };
    if (!this.can(sp.cost)) return { ok: false, why: `needs ${this.missing(sp.cost).join(', ')}` };
    if (id === 'legs') return this.s.flags.toadWalk ? { ok: false, why: 'it has already walked off' } : { ok: true };
    const jobs = this.spellJobs(id).length > 0;
    if (id === 'coax' && !this.bedAt('growing') && !this.seedlingsWaiting().length && !this.castSpots('coax').length && !jobs) return { ok: false, why: this.plot().stage === 'planted' ? 'the bed needs watering first' : this.plot().stage === 'ready' ? 'the bed is already ready to pick' : 'nothing is growing just now' };
    if (id === 'rain' && !this.castSpots('rain').length && !this.bedAt('planted') && !jobs) return { ok: false, why: 'nothing is waiting for water' };
    if (id === 'wind' && !jobs) return { ok: false, why: 'nothing being sown just now' };
    return { ok: true };
  },
  cast(id, k) {
    if (!this.canCast(id).ok) return false; this.pay(C.spells[id].cost); const t = now(), sp = C.spells[id];
    const jobs = this.spellJobs(id); for (const r of jobs) this.s.tasks[r.id].endsAt = t + (r.endsAt - t) / 2;   // a patch job under way goes twice as fast
    if (id === 'rain' && this.castSpots('rain').length) { const at = this.castSpots(id).includes(k) ? k : this.castSpots('rain')[0];
      this.castStep(at, t); if (!this.s.tasks.pond) this.s.tasks.pond = { startedAt: t, endsAt: t, done: true };   // the pond the old job used to dig: the frog, the stone frog and the willow seat follow it
      for (const p of Object.values(this.s.plots)) if (p.stage === 'planted') { p.stage = 'growing'; p.wateredAt = t; p.readyAt = t + this.dur(this.growMins(p)); }
      this.note('Soft rain fell into the hollow until it brimmed. The garden has a pond.'); }
    else if (id === 'rain') { for (const p of Object.values(this.s.plots)) if (p.stage === 'planted') { p.stage = 'growing'; p.wateredAt = t; p.readyAt = t + this.dur(this.growMins(p)); } this.note(jobs.length ? 'A small soft rain, just where it was wanted.' : 'Soft rain falls on the beds and beads on the stones.'); }
    const reedCast = id === 'coax' && this.castSpots('coax').length && (this.castSpots('coax').includes(k) || (!this.bedAt('growing') && !this.seedlingsWaiting().length));   // cast on the pond (or nothing else waits for it)
    if (reedCast) { const at = this.castSpots('coax').includes(k) ? k : this.castSpots('coax')[0]; this.castStep(at, t); this.note('A warm hush over the pond, and the reeds came up all round its edge at once.'); }   // round thirteen note 18: the reed seed balls
    if (id === 'coax' && !reedCast) {   // round fifteen note 1: one cast hurries every watered bed, not just one
      const grow = Object.values(this.s.plots).filter(p => p.stage === 'growing'); for (const p of grow) p.readyAt = t;
      if (grow.length > 1) this.note(`A warm hush over both beds, and ${grow.map(p => this.cropName(p.crop)).join(' and ')} fill out all at once.`);
      else if (grow.length) this.note(`A warm hush over the bed, and ${this.cropName(grow[0].crop)} fill out all at once.`);
      const w = this.seedlingsWaiting(); for (const q of w) this.s.tiles[q].woke = true; if (w.length && !grow.length) this.note('The seedlings in their pots stretched, as if somebody had opened the curtains.'); }
    if (id === 'wind') this.note('The wind lifted the seed and carried it into the far corners.');
    if (id === 'legs') { this.s.flags.toadWalk = t; this.note('The big toadstool shivered, sprouted little root legs and walked off to the far corner of the garden.'); }
    if (sp.daily) this.useSpell(id);
    this.emit('spell', id); this.tick(); return true;
  },
  // round thirteen notes 1, 5, 22 (Bryce chose "one jar of light", 2026-11-16): no daily count on spells any more. Light is the only
  // limit: the wood tops the jar up each morning (3 at bare ground, one more for each stage the yard greens), never past what the jar
  // holds; good deeds and the night wisps add more on top.
  lightMorning() { return 2 + this.magicLevel(); },
  morningLight(t) {
    const f = this.s.flags, dk = dayKey(t); if (f.lightDay === dk || this.asleepAt(t) || !this.magicInfo().spells.length) return;
    f.lightDay = dk; const have = this.s.inv.light || 0, add = Math.max(0, Math.min(this.lightMorning(), C.lightJar - have));
    if (add) { this.give({ light: add }); if (window.PL) PL.add(`morning light: +${add} (jar ${have + add}/${C.lightJar})`); }
  },
  autoSteps(t) {   // v104: a patch step marked auto (the old "Wake the worms") is done the moment it is reached; its slow green follows
    for (const k of this.healTiles()) { const i = this.healAt(k), st = this.healSteps(k)[i]; if (st && st.auto && this.healOpen(k)) this.castStep(k, t); }
  },

  // ---- journal, visitors and the feeding dish ----
  visitorDef(id) { return C.visitors.find(v => v.id === id); },
  pickVisitor(t = now()) {
    const s = this.s, h = new Date(t).getHours(), stage = this.landStage().key, order = C.landStages.map(x => x.key), dk = dayKey(t), food = s.feeder.food;
    if (stage === 'barren') return null;   // Bryce: no animals while it is all bare earth (the rabbit's raid on the first sprouts is the story's own)
    const pool = C.visitors.filter(v => ((h >= v.hours[0] && h < v.hours[1]) || (v.alsoHours && h >= v.alsoHours[0] && h < v.alsoHours[1])) && !this.asleep(v.id) && (!v.stage || order.indexOf(stage) >= order.indexOf(v.stage)) && (!v.task || (s.tasks[v.task] && s.tasks[v.task].done)) && (!v.seasons || v.seasons.includes(this.season(t))));
    if (!pool.length) return null;
    // a regular that has not been by today comes first; food in the dish draws the creatures that eat it
    const due = pool.filter(v => this.isRegular(v.id) && s.arrived[v.id] !== dk);
    if (due.length) return due[(Math.random() * due.length) | 0];
    const w = v => v.weight * (food && (v.eats || []).includes(food) ? 3 : 1);
    let r = Math.random() * pool.reduce((a, v) => a + w(v), 0);
    for (const v of pool) { r -= w(v); if (r <= 0) return v; } return pool[0];
  },
  arrive(id) { this.s.arrived[id] = dayKey(now()); this.dirty = true; },
  entry(id) { const j = this.s.journal; const e = j[id] || (j[id] = { first: now(), count: 0 }); e.fed = e.fed || []; e.helped = e.helped || 0; return e; },
  noteVisitor(id) {
    const isNew = !this.met(id), e = this.entry(id); if (isNew) e.first = now(); e.count++;
    if (isNew) this.note(`New in the journal: ${this.visitorDef(id).name.toLowerCase()}.`);
    this.emit('journal', { id, isNew }); return isNew;
  },
  met(id) { const e = this.s.journal[id]; return !!(e && e.count); },   // noted in the journal (an entry can exist from feeding before you tap it)
  fedDays(id) { const e = this.s.journal[id]; return e && e.fed ? e.fed.length : 0; },
  fedToday(id) { const e = this.s.journal[id]; return !!(e && e.fed && e.fed.includes(dayKey(now()))); },   // round thirteen note 10: everyone has eaten today, so no more prompts to feed
  isRegular(id) { return this.fedDays(id) >= C.feeding.regularAfter; },
  hasNest(id) {
    if (id === 'mouse') return !!this.s.flags.miceIn;   // the mice live in the walked toadstool, not a hole of their own
    if (id === 'rabbit') return !!this.s.moved.burrow;
    const home = { robin: 'nestbox', hedgehog: 'leafpile' }[id]; if (home && this.s.moved[home]) return true;   // moved into the home the gnomes made
    const d = this.visitorDef(id); return !!(d && d.nest) && this.fedDays(id) >= C.feeding.nestAfter;
  },
  asleep(id) { return id === 'hedgehog' && this.beatDone('hogAsleep') && !this.beatDone('hogSpring'); },   // the hedgehog's winter sleep
  dishBuilt() { const t = this.s.tasks.feeder; return !!(t && t.done); },
  putFood(kind, who) {   // round six: food goes out for one animal you have met, and it comes for it a few minutes later
    const f = this.s.feeder; if (!this.dishBuilt() || f.food || !this.can({ [kind]: 1 })) return false;
    who = who || C.friends.roster.find(id => this.seen(id) && C.friends[id].food === kind) || null;
    const [a, b] = C.friends.eatAfter, t = now();
    this.pay({ [kind]: 1 }); f.food = kind; f.at = t; f.who = who; f.comeAt = t + (a + Math.random() * (b - a)) * MIN / (FAST ? 30 : 1);
    this.note(`${cap(this.foodName(kind))} in the feeding dish${who ? ` for ${this.friendName(who)}` : ''}.`); this.emit('feeder', f); return true;
  },
  foodName(k) { return { seed: 'seed', berry: 'berries', carrot: 'a carrot' }[k] || k; },
  // ---- the rain barrel: once scrubbed it fills with rain; tap it to draw the water ----
  barrelFull() { const tk = this.s.tasks.rainbarrel; if (!(tk && this.done('rainbarrel'))) return false; return now() - (this.s.barrelAt || tk.endsAt) >= C.barrel.every * MIN; },
  drawBarrel() { if (!this.barrelFull()) return false; this.s.barrelAt = now(); this.give(C.barrel.give); this.note('The rain barrel filled, and its water went into the store.'); return true; },
  // ---- the rabbit: a cheeky regular, never a real loss ----
  // A rabbit always comes for the first sprouts: if there is food in the dish it eats that first, then nibbles a few sprouts.
  // Only then is "Fence the seed bed" offered. index.html plays the raid when you are watching; catchUp() settles it when you were away.
  trimRunning() {   // v86, once per garden: what was already running when the waits were trimmed has its time left cut by the same share
    const t = now(), cut = (end, was) => t + (end - t) * Math.min(1, this.jobMins(was) / Math.max(1, was <= 180 ? was : 180 + (was - 180) / 2));
    for (const [id, tk] of Object.entries(this.s.tasks)) { if (tk.done || !(tk.endsAt > t)) continue; let d = null; try { d = this.taskDef(id); } catch (e) {} if (d && d.mins) tk.endsAt = Math.round(cut(tk.endsAt, d.mins)); }
    const p = this.s.plots.seedbed, c = p && p.stage === 'growing' && C.crops[p.crop];
    if (c && p.readyAt > t) { const was = !p.grown && c.first ? c.first : c.grow; p.readyAt = Math.round(t + (p.readyAt - t) * this.trim(was) / was); }
  },
  firstCrop() { return !Object.values(this.s.plots).some(q => q.grown); },   // nothing picked yet, from either bed
  growMins(p) { const c = C.crops[p.crop]; return this.trim(this.firstCrop() && c.first ? c.first : c.grow) * (this.done('compost') ? 0.85 : 1); },   // v99 (round ten note 47): compost in the bed, and everything grows a little faster   // v81: the very first carrots come up in minutes, so day one keeps moving
  rabbitDue() {
    const s = this.s, t = now(); if (s.flags.rabbit || !/^(growing|ready)$/.test(this.plot().stage)) { s.rabbitAt = 0; return false; }   // ready too: a spell can hurry the sprouts, and the rabbit still comes
    if (!s.rabbitAt) s.rabbitAt = t + C.rabbit.after * MIN; return t >= s.rabbitAt;
  },
  rabbitName() { return this.isFriend('rabbit') ? C.friends.rabbit.name : null; },   // Hazel names her when she becomes a friend (round six)
  rabbitAte() { this.s.feeder.food = null; this.s.flags.rabbitDish = true; this.note(C.rabbit.dish); this.emit('feeder', this.s.feeder); },
  rabbitRaid() {
    const s = this.s; if (s.flags.rabbit) return; if (s.feeder.food) { s.feeder.food = null; s.flags.rabbitDish = true; }   // it empties the dish first, if there is anything in it (page 1.5 says so)
    if (this.plot().stage === 'growing' || this.plot().stage === 'ready') this.plot().nibbled = true;
    s.flags.rabbit = true; this.note(C.rabbit.raid); this.emit('rabbit'); this.emit('plot', this.plot());
  },
  wantsFood(id) { const d = this.visitorDef(id), f = this.s.feeder.food; return !!(f && d && (d.eats || []).includes(f)); },
  feed(id) {   // a visitor empties the dish; returns what changed: 'regular' or 'nest' when it crosses a line, else true
    if (!this.wantsFood(id)) return false;
    const d = this.visitorDef(id), food = this.s.feeder.food, who = this.met(id) ? `The ${d.name.toLowerCase()}` : 'A visitor you have not met yet'; this.s.feeder.food = null;
    const e = this.entry(id), dk = dayKey(now()); let out = true;
    if (!e.fed.includes(dk)) {
      e.fed.push(dk);
      if (e.fed.length === C.feeding.regularAfter) { out = 'regular'; this.note(`The ${d.name.toLowerCase()} is a regular now. It will come by every day.`); }
      else if (d.nest && e.fed.length === C.feeding.nestAfter) { out = 'nest'; this.note(`The ${d.name.toLowerCase()} has made itself a home nearby.`); }
    }
    if (out === true) this.note(`${who} ate the ${food === 'seed' ? 'seed' : food === 'carrot' ? 'carrot' : 'berries'} in the dish.`);
    this.emit('fed', { id, out }); return out;
  },
  awayEater(t) {   // while you were away: the animal the food was left for came and ate it
    const f = this.s.feeder; if (!f.food || !f.who || !f.comeAt || t < f.comeAt) return null;
    const id = f.who; if (!this.friendAwake(id, new Date(f.comeAt).getHours()) && !this.friendAwake(id, new Date(t).getHours())) return null;
    this.friendAte(id); return this.friendName(id, true);
  },
  troubleFor(id) {   // does this visitor arrive with a little trouble to fix? (only after it is in the journal, so the first meeting stays simple)
    const d = this.visitorDef(id), tr = d && d.trouble; if (!tr || !this.met(id)) return null;
    if (tr.task && !(this.s.tasks[tr.task] && this.s.tasks[tr.task].done)) return null;
    return Math.random() < C.troubleChance ? tr : null;
  },
  help(id, thanks) {   // a good deed: one light, while today's allowance lasts (a gnome did it, or a little luck: the thanks line says which)
    const d = this.visitorDef(id), e = this.entry(id), dk = dayKey(now()), dd = this.s.deeds;
    if (dd.day !== dk) { dd.day = dk; dd.n = 0; }
    e.helped++; const light = dd.n < C.deedsPerDay ? 1 : 0; dd.n += light;
    if (light) this.give({ light: 1 });
    this.note(thanks || d.trouble.thanks); this.emit('helped', { id, light }); return light;
  },

  // ---- neighbours and the village ----
  // One traveller at a time camps by the path (village.traveller). A "Build X a home" job settles them on the nearest healed
  // lot; then their trade building job, a daily gift at their door, the odd favour, and one short story quest.
  folkDef(id) { return (C.folk || []).find(f => f.id === id); },
  folkState(id) { return this.s.village.folk[id] || null; },
  settled() { return Object.keys(this.s.village.folk); },
  done(id) { const t = this.s.tasks[id]; return !!(t && t.done); },
  wishOf(fid) { const tr = this.s.village.traveller; return tr && tr.id === fid ? tr.want || null : null; },
  homeLot(fid) {   // where this traveller's home would go now: the patch they asked for once it is young meadow (else, for an older save, any ready lot)
    const k = this.wishOf(fid); if (!k) return this.freeLot();
    const tl = this.s.tiles[k]; return tl && tl.state === 'green' && (!tl.kind || this.stageIndex(k) >= 2) && !this.lotTaken().has(k) ? k : null;
  },
  lotTaken() { const s = this.s, taken = new Set(Object.values(s.village.folk).map(f => f.tile));
    for (const tk of Object.values(s.tasks)) if (tk.tile && !tk.done) taken.add(tk.tile);
    if (s.festival.tile) taken.add(s.festival.tile); return taken; },
  wishLot() {   // the patch a new traveller would like: a lot that is already ready, else the nearest one still healing, else the nearest still dark (it comes out of the mist)
    const s = this.s, taken = this.lotTaken(), L = C.village.lots.filter(k => !taken.has(k));
    const k = this.freeLot() || L.find(k => s.tiles[k] && s.tiles[k].kind) || L.find(k => !s.tiles[k]); if (!k) return null;
    if (!s.tiles[k]) { s.tiles[k] = { state: 'revealed', green: 0, kind: this.tileKind(k) }; this.emit('reveal', k); }
    return k;
  },
  wishText(fid, ready) {   // "Mabel has taken a fancy to the bare plain, to the left..." / "... has grown to young meadow"
    const f = this.folkDef(fid), k = this.wishOf(fid), V = C.village, who = f.short, Who = cap(who);
    return (ready ? V.wishReady : V.wish).replace(/\{who\}/g, who).replace(/\{Who\}/g, Who).replace(/\{patch\}/g, this.patchName(k)).replace(/\{Patch\}/g, cap(this.patchName(k))).replace(/\{where\}/g, this.tileWhere(k));
  },
  freeLot() {   // the nearest healed plain tile that has no home on it yet (one being built counts as taken)
    const s = this.s, taken = new Set(Object.values(s.village.folk).map(f => f.tile));
    for (const tk of Object.values(s.tasks)) if (tk.tile && !tk.done) taken.add(tk.tile);
    if (s.festival.tile) taken.add(s.festival.tile);
    return C.village.lots.find(k => s.tiles[k] && s.tiles[k].state === 'green' && (!s.tiles[k].kind || this.stageIndex(k) >= 2) && !taken.has(k)) || null;   // young meadow (old saves' plain greened tiles still count)
  },
  savingFor(d) {   // the story comes first (fix 3): while a story job waits for things, the extras (Hazel's list, the optional home jobs) don't spend them
    if (d.spine || this.s.tasks[d.id] || !C.tasks.includes(this.baseDef(d))) return '';
    // round-seven tidy (notes 49, 51): the old 'keep the last seed back' rule is gone: it blocked the herb corner for no reason a player could see. If the bed is empty and no seed is left, the land leaves one lying in the yard (see the never-stuck check in tick).
    for (const sp of C.tasks) {
      if (!sp.spine || sp.retired || this.s.tasks[sp.id] || !this.needsMet(sp) || this.can(sp.cost)) continue;
      const short = Object.keys(d.cost || {}).filter(k => (this.s.inv[k] || 0) < (sp.cost[k] || 0) + d.cost[k] && sp.cost[k]);
      if (short.length) return `saving the ${short.map(k => C.resources[k].name === 'twig' ? 'twigs' : C.resources[k].name === 'stone' ? 'stones' : C.resources[k].name).join(' and ')} for ${sp.short}`;
    }
    return '';
  },
  gateWhy(d) {   // extra reasons a job cannot start yet, in words ('' = fine)
    const busy = d.who && Object.entries(this.s.tasks).find(([id, tk]) => !tk.done && tk.endsAt > now() && id !== d.id && !(!d.chore && id.startsWith('chore:')) && (this.taskDef(id) || {}).who === d.who);   // round-seven (19, 21): a little chore never keeps a gnome from a real job   // one job at a time for each gnome
    if (busy) return d.fixed || d.folk || d.festival ? `${C.names[d.who]} is busy with ${lc(this.taskDef(busy[0]).name)}` : 'Wendel and Hazel both have their hands full just now';
    const save = this.savingFor(d); if (save) return save;
    if (d.home && !this.homeLot(d.folk)) { const k = this.wishOf(d.folk); return k ? `waits for ${this.patchName(k)}, ${this.tileWhere(k)}, to grow to young meadow` : 'needs a patch next door grown to young meadow for their home'; }
    if (d.claims && !this.s.tasks[d.id] && !this.freeLot()) return 'needs a patch grown to young meadow with no home on it';
    if (d.healTile) { const w = this.healWait(d.healTile, d.step); if (w > now()) return `the tree seedlings are still growing (ready in ${this.timeLeft(w)})`;
      if (d.needsFlow && !this.canFlow(d.healTile)) return 'the water cannot reach this stretch yet: clear the creek next to it first'; }
    if (d.farm && d.hours && !this.inHours(d.hours, new Date(now()).getHours())) return d.hoursWhy || 'not at this time of day';
    if (d.needsTile && !(this.s.tiles[d.needsTile] && this.s.tiles[d.needsTile].state === 'green')) return 'after the stepping-stone patch of the stream heals';
    return '';
  },
  villageTick(t) {
    const s = this.s, v = s.village, V = C.village, dk = dayKey(t), h = new Date(t).getHours();
    // a traveller arrives once the house is finished, when it is time, and someone is still on the road
    const held = this.lineOn() && !C.finishLine.folk.includes(v.queue[0]);   // the finish line: nobody comes up the track until their patch is finished
    if (!held && !v.traveller && v.queue.length && t >= v.nextAt && this.gameDay(t) >= (this.pace().arrive[Object.keys(v.folk).length] || 0) && (this.needMet(V.firstAfter) || /village|test/.test(location.hash))) {
      const nf = this.folkDef(v.queue[0]);
      if (nf && nf.wagon) { if (this.wagonReady(nf, t)) this.wagonArrives(v.queue.shift(), t); }   // 2027-01: Mabel brings her own home
      else if (nf && nf.cart) { if (this.cartReady(nf, t)) this.cartArrives(v.queue.shift(), t); }   // 2027-01: the carter mice bring Tobias on his timber cart
      else {
      v.traveller = { id: v.queue.shift(), at: t }; v.traveller.want = this.wishLot();   // they name the patch they'd like to live on
      const f = this.folkDef(v.traveller.id); this.note(`A traveller has camped by the path: ${f.name}, ${f.trade}.`); if (v.traveller.want) this.note(this.wishText(f.id)); this.emit('traveller', v.traveller.id);
      }
    }
    const tr = v.traveller;
    if (tr && !tr.want && !s.tasks['home:' + tr.id]) { tr.want = this.wishLot(); if (tr.want) this.note(this.wishText(tr.id)); }   // an older save's traveller names theirs too
    if (tr && tr.want && !tr.told && !s.tasks['home:' + tr.id] && this.homeLot(tr.id)) { tr.told = t; this.note(this.wishText(tr.id, true)); this.emit('wishready', tr.id); }
    for (const [fid, fs] of Object.entries(v.folk)) {
      const f = this.folkDef(fid), traded = this.done('trade:' + fid);
      // a small daily gift at their door, once their trade building is up (one a day; no backlog)
      if (traded && fs.giftDay !== dk && h >= 6) { fs.giftDay = dk; this.dropGift(fid); }
      // their story begins a while after the trade building is finished
      if (traded && fs.q === -1 && t >= s.tasks['trade:' + fid].endsAt + V.questAfterDays * DAY()) { fs.q = 0; this.enterStep(fid); this.emit('quest', fid); }
      const st = this.questStep(fid);
      if (st && st.wait && fs.waitUntil && t >= fs.waitUntil) this.questNext(fid);
      if (st && st.find && !v.finds.some(x => x.folk === fid) && this.inHours(st.find.hours, h)) this.spawnFind(fid);
    }
    this.wishTick(t);
    // the odd small favour (one at a time; it lapses at the end of the day)
    if (v.favour && v.favour.day !== dk) v.favour = null;
    if (!v.favour && t >= v.favourAt) {
      v.favourAt = t + V.favourEvery * MIN;
      const known = this.knownKinds(), pool = [];
      for (const fid of this.settled()) this.folkDef(fid).favours.forEach((fv, i) => { if (Object.keys(fv.cost).every(k => known.has(k))) pool.push({ folk: fid, i }); });
      if (pool.length) { v.favour = Object.assign(pool[(Math.random() * pool.length) | 0], { day: dk }); this.emit('favour', v.favour.folk); }
    }
  },
  // ---- neighbours' wishes (v70, C.wishes): a little make for their own home; you send the basket, the neighbour makes it ----
  wishState(fid) { const fs = this.folkState(fid); if (!fs) return null; if (!fs.wishes) fs.wishes = { made: {}, open: null, next: 0 }; return fs.wishes; },
  wishDef(fid, id) { return ((C.wishes || {}).list[fid] || []).find(w => w.id === id) || null; },
  wishOpen(fid) { const w = this.wishState(fid); return w && w.open ? this.wishDef(fid, w.open) : null; },
  wishProg(fid, id) { const m = (this.wishState(fid) || { made: {} }).made[id]; return !m ? 0 : Math.max(0, Math.min(1, (now() - m[0]) / Math.max(1, m[1] - m[0]))); },
  wishMaking(fid) { const w = this.wishState(fid); return w && Object.keys(w.made).find(id => this.wishProg(fid, id) < 1) || null; },
  wishTick(t) {
    const W = C.wishes, v = this.s.village; if (!W) return;
    for (const fid of this.settled()) {
      const w = this.wishState(fid), f = this.folkDef(fid);
      for (const [id, m] of Object.entries(w.made)) if (t >= m[1] && !m[2]) { m[2] = 1; this.note(`${f.short[0].toUpperCase() + f.short.slice(1)} has finished: ${lc(this.wishDef(fid, id).name)}.`); this.emit('wish', fid); }
      if (w.open || !this.done('trade:' + fid) || t < w.next || t < (v.wishNext || 0) || this.wishMaking(fid)) continue;
      if (!w.next) { w.next = this.s.tasks['trade:' + fid].endsAt + W.every * MIN; if (t < w.next) continue; }
      const known = this.knownKinds(), wood = this.stageIndex(this.folkState(fid).tile) >= 3;
      const nx = (W.list[fid] || []).find(x => !w.made[x.id] && (!x.wood || wood) && Object.keys(x.cost).every(k => known.has(k)));
      if (!nx) continue;
      w.open = nx.id; v.wishNext = t + 6 * 60 * MIN;   // at most one new wish in the village every six hours
      this.note(`${f.short[0].toUpperCase() + f.short.slice(1)} has a wish: ${lc(nx.name)}.`); this.emit('wish', fid);
    }
  },
  sendWish(fid, who = 'her') {   // the basket goes over; the neighbour makes it
    const w = this.wishState(fid), d = this.wishOpen(fid); if (!d || !this.can(d.cost)) return false;
    const t = now(), mins = this.trim(d.mins || C.wishes.mins) * MIN;
    this.pay(d.cost); w.made[d.id] = [t, t + mins]; w.open = null; w.next = t + mins + C.wishes.every * MIN;
    const f = this.folkDef(fid); this.note(`${C.names[who]} took ${this.costWords(d.cost)} over to ${f.short}, who has started on ${lc(d.name)}.`); this.emit('wish', fid); return true;
  },
  wishesCount() { let done = 0, total = 0; for (const fid of this.settled()) { const l = (C.wishes.list[fid] || []); total += l.length; done += l.filter(x => this.wishProg(fid, x.id) >= 1).length; } return { done, total }; },
  inHours(hrs, h) { if (!hrs) return true; const [a, b] = hrs; return a < b ? h >= a && h < b : h >= a || h < b; },
  knownKinds() {   // things the player can come by: the land's offerings, plus whatever settled neighbours make
    const k = new Set(C.offers.map(o => o.kind));
    for (const fid of this.settled()) if (this.done('trade:' + fid)) Object.keys(this.folkDef(fid).building.gift).forEach(x => k.add(x));
    return k;
  },
  door(fid) { const fs = this.folkState(fid); return { tile: fs.tile, gx: 0.40, gy: 0.40 }; },   // in front of their home (index.html LOT.home)
  dropGift(fid) {
    const s = this.s, f = this.folkDef(fid), d = this.door(fid); let i = 0;
    for (const [kind, n] of Object.entries(f.building.gift)) { if (this.shelfFull(kind)) continue; s.offers.push({ id: Math.random().toString(36).slice(2, 8), kind, n, tile: d.tile, gx: d.gx + 0.06 * i, gy: d.gy + 0.05 + 0.04 * i, at: now(), gift: fid }); i++; }
    if (i) this.note(f.building.giftText);   // a full shelf: the gift waits on their step till there's room
  },
  // v99 (round eight note 14, round ten note 1): while a traveller camps by the path they gladly lend a hand with one job a day. The job
  // they join is done in half the time left, and they walk over to work beside the gnome (index.html helpSeat).
  canLendHand() {
    const tr = this.s.village.traveller, t = now(); if (!tr) return { ok: false, why: '' }; const nm = this.folkDef(tr.id).name;
    if (tr.helpDay === dayKey(t)) return { ok: false, why: `${nm} has lent a hand today already, and will again tomorrow.` };
    const jobs = this.running().filter(r => !r.id.startsWith('chore:') && r.endsAt - t > 2 * MIN && (r.who === 'him' || r.who === 'her')).sort((a, b) => b.endsAt - a.endsAt);
    if (!jobs.length) return { ok: false, why: 'Start a job first, and there will be something to help with.' };
    return { ok: true, job: jobs[0] };
  },
  lendHand() {
    const c = this.canLendHand(); if (!c.ok) return false; const tr = this.s.village.traveller, t = now(), tk = this.s.tasks[c.job.id], nm = this.folkDef(tr.id).name;
    this.pairShift(c.job.id, tk, 0.5); tr.helpDay = dayKey(t); tr.help = c.job.id;
    if (window.PL) PL.add(`${tr.id} lends a hand with [${c.job.id}]`);
    this.note(`${nm} went over to help ${C.names[c.job.who]} with ${lc(c.job.def.short || c.job.def.name)}. Two pairs of hands: half the time.`); this.emit('task', { id: c.job.id }); this.dirty = true; return c.job;
  },
  waveOn() {   // send the traveller on their way (they may come back much later); someone else comes soon
    const v = this.s.village, tr = v.traveller; if (!tr || this.s.tasks['home:' + tr.id]) return false;
    v.queue.push(tr.id); v.traveller = null; v.nextAt = now() + C.village.waveGapDays * DAY();
    this.note(`${this.folkDef(tr.id).name} packed up and went on along the road, waving.`); this.emit('traveller', null); return true;
  },
  wagonReady(f, t) {   // "Fit Mabel and the new patches together": the lantern of page 3.5 arrives the next morning ("by morning it had come all the way up"),
    // and only once the stone circle she parks in has been mended (the old camp at first green), so the wagon never stands in the loggers' ash
    const tl = this.s.tiles[f.wagon], read = this.s.pages.seen['3.5'];
    if (!tl || tl.state !== 'green') return false;
    if (read && dayKey(read) === dayKey(t)) return false;
    if (this.s.pages.cards.some(c => c.k === 'page') || t - (this.s.flags.pageAt || 0) < 2 * 60 * MIN) return false;   // one voice at a time: not on top of a story page (the toadstool's mice)
    return new Date(t).getHours() >= 6;
  },
  cartReady(f, t) {   // 2027-01 (Tobias, idea A): the carter mice bring him once his corner (the felled gum, 2,1) is at first green and Mabel's oven
    // is lit. The day before, a lantern shows far down the old track again (the same cue as Mabel's); the cart comes the next morning, never
    // on top of a story page
    const s = this.s, tl = s.tiles[f.cart], F = s.flags;
    if (!tl || tl.state !== 'green' || !this.done('trade:mabel')) return false;
    if (!F.cartLantern) { F.cartLantern = t; this.note('A lantern is bobbing far down the old track again, the way Mabel\'s did. Mabel looks up from her oven and smiles.'); return false; }
    if (dayKey(F.cartLantern) === dayKey(t)) return false;
    if (s.pages.cards.some(c => c.k === 'page') || t - (F.pageAt || 0) < 2 * 60 * MIN) return false;
    return new Date(t).getHours() >= 6;
  },
  cartArrives(fid, t) {   // Tobias lives by the felled gum from the moment he comes (no tent, no home job): index.html plays the cart coming up the
    // track as a scene the next time the garden is looked at (fs.cart.seen), then opens his page. His home is built in the steps of building.steps.
    const v = this.s.village, f = this.folkDef(fid);
    v.folk[fid] = { tile: f.cart, since: t, giftDay: '', q: -1, waitUntil: 0, cart: { at: t, seen: false } };
    v.nextAt = t + C.village.gapDays * DAY();
    this.note(`${f.name}, ${f.trade}, came up the old track on a timber cart and stopped by the old felled gum.`); this.emit('cart', fid);
  },
  wagonArrives(fid, t) {   // 2027-01 (Bryce's design): a neighbour who brings their own home (Mabel's wagon). No tent and no home job: the carter mice
    // pull the wagon into the loggers' old stone circle and she lives there from that moment. index.html plays the arrival as a scene
    // the next time the garden is looked at (fs.wagon.seen), then opens her page.
    const v = this.s.village, f = this.folkDef(fid);
    v.folk[fid] = { tile: f.wagon, since: t, giftDay: '', q: -1, waitUntil: 0, wagon: { at: t, seen: false } };
    v.nextAt = t + C.village.gapDays * DAY();
    this.note(`${f.name}, ${f.trade}, has come up the old track in her wagon and settled in the old stone circle.`); this.emit('wagon', fid);
  },
  villageDone(id, d, tk) {   // a village job just finished
    const v = this.s.village, fid = d.folk, f = this.folkDef(fid);
    if (d.home) {
      v.folk[fid] = { tile: tk.tile, since: now(), giftDay: '', q: -1, waitUntil: 0 };
      if (v.traveller && v.traveller.id === fid) v.traveller = null;
      v.nextAt = now() + C.village.gapDays * DAY();
      this.note(`${f.name} has moved in.`); this.emit('story', { folk: fid, kind: 'moved' });
    } else if (id.startsWith('trade:') && f.cart && d.ovenStep === f.building.steps.length - 1) { this.note(`${f.name} has moved into the old log.`); this.emit('story', { folk: fid, kind: 'moved' }); }   // Tobias: the green door is hung
    else if (id.startsWith('trade:')) { this.note(d.doneLine && !d.ovenStep && d.ovenStep !== 0 ? d.doneLine : `${f.short[0].toUpperCase() + f.short.slice(1)}: ${lc(d.name)} is done.`); }
    else if (d.quest) this.questNext(fid);
  },
  questStep(fid) { const fs = this.folkState(fid); return fs && fs.q >= 0 ? this.folkDef(fid).quest.steps[fs.q] || null : null; },
  enterStep(fid) {
    const fs = this.folkState(fid), st = this.questStep(fid); if (!st) return;
    if (st.wait) fs.waitUntil = now() + this.dur(st.wait);
  },
  questNext(fid) {
    const fs = this.folkState(fid), f = this.folkDef(fid); fs.q++; fs.waitUntil = 0;
    if (fs.q >= f.quest.steps.length) {
      fs.q = 'done'; this.give(f.quest.reward); this.note(`A story finished: ${f.quest.name}.`); this.emit('story', { folk: fid, kind: 'quest' }); return;
    }
    this.enterStep(fid); this.emit('quest', fid);
  },
  questGive(fid, who = 'her') {
    const st = this.questStep(fid); if (!st || !st.give || !this.can(st.give)) return false;
    this.pay(st.give); this.note(`${C.names[who]} took ${this.costWords(st.give)} over to ${this.folkDef(fid).short}.`); this.questNext(fid); return true;
  },
  spawnFind(fid) {   // something to spot on the land: on a healed tile, not too near the middle of things
    const s = this.s, greens = Object.keys(s.tiles).filter(k => s.tiles[k].state === 'green' || k === '0,0');
    const tile = greens[(Math.random() * greens.length) | 0];
    s.village.finds.push({ id: Math.random().toString(36).slice(2, 8), folk: fid, tile, gx: 0.2 + Math.random() * 0.6, gy: 0.6 + Math.random() * 0.3 });
    this.dirty = true;
  },
  found(id) {
    const v = this.s.village, i = v.finds.findIndex(x => x.id === id); if (i < 0) return null;
    const [x] = v.finds.splice(i, 1); this.questNext(x.folk); return x;
  },
  doFavour(who = 'her') {
    const v = this.s.village, fv = v.favour; if (!fv) return false;
    const f = this.folkDef(fv.folk), ask = f.favours[fv.i]; if (!this.can(ask.cost)) return false;
    this.pay(ask.cost); v.favour = null;
    const dd = this.s.deeds, dk = dayKey(now()); if (dd.day !== dk) { dd.day = dk; dd.n = 0; }
    const light = dd.n < C.deedsPerDay ? 1 : 0; dd.n += light;
    const gift = Object.assign({}, this.done('trade:' + fv.folk) ? f.building.gift : {}); if (light) gift.light = (gift.light || 0) + 1;
    this.give(gift); this.note(`${C.names[who]} took ${this.costWords(ask.cost)} over to ${f.short}. "${ask.thanks}"`); this.emit('helped', { folk: fv.folk, light }); return gift;
  },

  // ---- the festival: the soft ending (content in CONTENT.festival) ----
  // waiting -> planning (enough neighbours: the idea and the secret story pages; festival jobs appear in Jobs) -> ready (every
  // job done; the night is set for the next festival evening) -> on (the evening has come: index.html plays the night pages)
  // -> done. Then it comes back on the same date each year (years: the years it has been held again).
  festCost(j) { const k = this.knownKinds(); return j.alt && Object.keys(j.cost).some(x => !k.has(x)) ? j.alt : j.cost; },
  festWhoId() { const v = this.s.village.folk; return Object.keys(v).sort((a, b) => v[a].since - v[b].since)[0] || null; },   // the neighbour who has lived here longest says the festival's lines
  festWho() { const id = this.festWhoId(); return id ? this.folkDef(id).short : 'the oldest neighbour'; },
  festText(t) { const F = this.s.festival, n = Math.max(1, F.years.length); return t.replace(/\{who\}/g, this.festWho()).replace(/\{years\}/g, ['One year', 'Two years', 'Three years', 'Four years', 'Five years'][n - 1] || `${n} years`); },
  festivalTick(t) {
    const F = C.festival, f = this.s.festival, h = new Date(t).getHours(); if (!F) return;
    if (f.stage === 'waiting' && this.settled().length >= F.needFolk && this.gameDay(t) >= this.pace().idea) { f.stage = 'planning'; this.note(`The neighbours want to hold ${F.name}.`); this.emit('festival', 'idea'); }
    else if (f.stage === 'planning' && F.jobs.every(j => this.done(j.id))) {
      f.stage = 'ready'; const d = new Date(t); d.setHours(F.hours[0], 0, 0, 0); d.setDate(d.getDate() + (this.pace().notice || 0)); if (d.getTime() - t < 60 * MIN && !FAST) d.setDate(d.getDate() + 1);   // v81: a couple of days' notice
      f.at = FAST ? t : d.getTime(); const ahead = Math.round((new Date(f.at).setHours(12) - new Date(t).setHours(12)) / DAY()), when = ahead <= 0 ? 'tonight' : ahead === 1 ? 'tomorrow evening' : ahead === 2 ? 'the evening after tomorrow' : `in ${ahead} days' time`;
      this.note(F.ready.replace('{when}', when)); this.emit('festival', 'ready');
    }
    else if (f.stage === 'ready' && t >= f.at && (this.inHours(F.hours, h) || t >= f.at + DAY())) { f.stage = 'on'; f.day = dayKey(t); this.emit('festival', 'night'); }
    else if (f.stage === 'done' && f.day) {   // the same date in a later year: the festival comes back
      const a = new Date(t), b = new Date(f.doneAt || t), yr = a.getFullYear();
      if (a.getMonth() === b.getMonth() && a.getDate() === b.getDate() && yr > b.getFullYear() && !f.years.includes(yr)) { f.years.push(yr); this.note('The festival is back on the green tonight.'); this.emit('festival', 'yearly'); }
    }
  },
  festivalOn(t = now()) {   // is there a festival on the green right now? (festival night, or its date in a later year, in the evening)
    const f = this.s.festival, d = new Date(t), h = d.getHours(); if (f.stage === 'on') return true;
    if (f.stage !== 'done' || !this.inHours(C.festival.hours, h)) return false;
    return f.day === dayKey(t) || f.years.includes(d.getFullYear()) && new Date(f.doneAt).getMonth() === d.getMonth() && new Date(f.doneAt).getDate() === d.getDate();
  },
  finishFestival() {   // the night's pages have been read: the main story is complete
    const f = this.s.festival; if (f.stage !== 'on') return false;
    f.stage = 'done'; f.doneAt = now(); this.give(C.festival.reward); this.note(`${C.festival.name} was held on the green.`); this.emit('festival', 'done'); return true;
  },
  festStats() {
    const s = this.s; return { days: s.days.length, green: Object.values(s.tiles).filter(t => t.state === 'green' || t.state === 'home').length, met: C.visitors.filter(v => this.met(v.id)).length,
      folk: this.settled().length, stories: Object.values(s.village.folk).filter(f => f.q === 'done').length };
  },

  // ---- the first month's story (CONTENT.story; words from docs/STORY.md) ----
  // Each page opens once, when its moment comes (storyDue), and never before the page before it (pg.after). Pages, land cards and
  // Hazel's lists wait in pages.cards until index.html can show them (one at a time, never over an open menu), so nothing is lost
  // if the game is closed first. A page that is waiting in pages.cards has happened, as far as the jobs are concerned.
  // v87 (fresh-eyes review, "one page a morning"): a page HAPPENS when it is read. Its moment (storyDue) only puts it in the
  // queue; it opens on the first visit of a LATER day, at most one page a day, so the storybook always tells you about
  // yesterday. The jobs that follow a page wait for it to be read, so the story leads and fifteen pages last at least
  // fifteen days, however fast someone plays (and a long break gives one page, not a pile).
  pageHappened(id) { return id in this.s.pages.seen; },
  pageWaiting(id) { return this.s.pages.cards.some(c => c.k === 'page' && c.id === id); },
  // v107 (full review, Bryce said yes): when the player has got ahead of the book (two or more pages whose moment has come),
  // the story catches up: the waiting page may open a couple of hours after it was queued and after the last one was read,
  // the same day. A keen player used to wait about a week of mornings for the house, with nothing new to do.
  pagesBehind(t = now()) { return C.story.pages.filter(pg => !(pg.id in this.s.pages.seen) && pg.when !== 'welcome' && pg.when !== 'next' && this.storyDue(pg, t)).length; },
  pageCanOpen(c, t = now()) { if (c.k !== 'page') return false; const F = this.s.flags;
    const pg = this.pageDef(c.id); if (pg && pg.now) return t - (c.at || 0) >= MIN && t - (F.pageAt || 0) >= 10 * MIN;   // round fourteen notes 10, 11: the garden's own pages (the toadstool, the mice) open the day they happen, not in a queue behind the yard's
    if (dayKey(c.at || 0) !== dayKey(t) && F.pageDay !== dayKey(t)) return true;   // queued on an earlier day, and no page read yet today
    const gap = (C.story.catchUpMins || 120) * MIN; return this.pagesBehind(t) >= 2 && t - (c.at || 0) >= gap && t - (F.pageAt || 0) >= gap; },
  pageAfter(pg) { const i = C.story.pages.indexOf(pg); return pg.after || (i > 0 ? [C.story.pages[i - 1].id] : []); },
  storyDue(pg, t) {
    const s = this.s, w = pg.when, h = new Date(t).getHours(), p = s.plots.seedbed;
    if (w === 'welcome') return false;   // opened by index.html as the welcome page
    if (w === 'next') return true;   // straight after the page before it
    if (w.startsWith('done:')) return this.done(w.slice(5));
    if (w.startsWith('flag:')) return !!s.flags[w.slice(5)];
    if (w === 'evening:stump') return this.done('stump') && (h >= 17 || h < 5 || this.done('bedwater'));   // the first evening with real firewood, so the stars are out (or, so the book never waits all day, once the bed is watered: the page tells of that evening)
    if (w === 'seedlings') return !!(p.stage === 'growing' || p.stage === 'ready' || p.grown);
    if (w === 'garden') return this.gardenOpen();
    if (w === 'toadWalked') return !!s.flags.toadWalk && t - s.flags.toadWalk >= 45000;   // index.html TOAD_WALK
    return false;
  },
  wakeNext() {   // the next patch waiting its turn inside the finish line (reveal); 1 if one woke
    const F = this.s.flags; while (F.wake && F.wake.length) { const kk = F.wake.shift(); if (this.s.tiles[kk] || this.beyondLine(kk)) continue; this.s.tiles[kk] = { state: 'revealed', green: 0, kind: this.tileKind(kk) }; return 1; } return 0;
  },
  mistTick(t) {   // v81: a patch that was held back in the mist comes out once the gap is up (one at a time)
    const F = this.s.flags;
    if (F.wake && F.wake.length && t >= (F.mistAt || 0) + (this.pace().patchGap || 3) * DAY() && this.wakeNext()) { F.mistAt = t; this.note('More of the valley has woken up round the mended patch.'); }   // a patch waiting its turn wakes anyway after a few days
    if (!F.mist || !F.mist.length || t < (F.mistAt || 0) + (this.pace().patchGap || 0) * DAY()) return;
    this.reveal(F.mist.shift());   // nothing left round that one: the next one gets its turn on a later tick
  },
  storyTick(t) {
    const s = this.s, P = s.pages, queued = id => P.cards.some(c => c.k === 'page' && c.id === id);
    this.heldTick();
    if (this.gardenOpen() && !s.flags.garden) s.flags.garden = true;   // garden jobs (the pond) wait for this
    for (const pg of C.story.pages) if (!(pg.id in P.seen) && !queued(pg.id) && this.pageAfter(pg).every(id => this.pageHappened(id)) && this.storyDue(pg, t)) { P.cards.push({ k: 'page', id: pg.id, at: t }); this.emit('card'); }
    // the land opens with the story: the garden patch beside the yard in chapter three (once the yard has greened), and the
    // old track the night the first traveller's lantern comes up it (page 3.5); after that, each healed patch shows the next
    // v87 (fresh-eyes review 4, note 68): the garden patch wakes when the yard first greens (about day 2 or 3), the old track
    // when the yard reaches meadow (about day 4 or 5), so the world is bigger than one yard long before the house is finished
    if (!s.tiles['0,1'] && (this.stageIndex('0,0') >= 1 || this.done('bedwater'))) {   // v99 (notes 28, 49): once the first seeds are watered in, so day one has a patch to clear and a first spell
     s.tiles['0,1'] = { state: 'revealed', green: 0, kind: this.tileKind('0,1') }; this.note('The patch beside the yard has woken up. It is bare and full of the loggers\' junk, but it is ours to mend.'); this.emit('reveal', '0,1'); }
    if (!s.tiles['1,0'] && (this.campWakes(t) || (this.gardenOpen() && !s.flags.gardenRush) || this.pageHappened('3.5'))) {   // round fourteen pace plan A: only once the garden is finished (no longer when the yard reaches meadow), so the patches come one after another
        // round fourteen note 9b (Bryce picked 2026-11-18): the camp also wakes once the garden is finished, a couple of minutes after the frog-at-the-pond moment, whichever comes first
      s.tiles['1,0'] = { state: 'revealed', green: 0, kind: this.tileKind('1,0') }; this.note(this.pageHappened('3.5') ? 'The loggers\' old camp has woken up. A lantern is bobbing up the old track towards it.' : 'The loggers\' old camp past the yard has woken up. Wendel says a fire ring means somebody once sat by it.'); this.emit('reveal', '1,0'); }
    if (!s.flags.quietAt && this.quietOn() && this.lineDone()) s.flags.quietAt = t;   // the quiet weeks start when everything inside the finish line is done (sandbox preview)
    if (this.lineOn() && !s.flags.lineCard && this.lineDone()) { s.flags.lineCard = t; P.cards.push({ k: 'line', at: t }); this.emit('card'); }   // the finish line: one "to be continued" card, once everything inside the line is really done (month-one review 2)
    if (this.pageHappened('3.5') && !s.flags.revealSwept) { s.flags.revealSwept = true; for (const k of Object.keys(s.tiles)) if (k !== '0,0' && s.tiles[k].state === 'green') this.reveal(k); }   // patches mended before chapter three ended show their neighbours now
    for (const [patch, M] of Object.entries(C.makes)) {   // Hazel's list: a patch reached a new stage, so new little makes are ready
      if (!this.patchOpen(patch)) continue;
      const st = this.landStage(M.tile).key, key = `${patch}:${st}`;
      if (!M.lines[st] || P.makes[key]) continue;
      P.makes[key] = t; if (C.tasks.some(d => d.make === patch && d.stage === st && !d.season)) { P.cards.push({ k: 'makes', patch, stage: st }); this.emit('card'); }
    }
  },
  seePage(id) { this.s.pages.seen[id] = now(); this.s.flags.pageDay = dayKey(now()); this.s.flags.pageAt = now(); this.s.pages.cards = this.s.pages.cards.filter(c => !(c.k === 'page' && c.id === id)); this.dirty = true; },
  pageDef(id) { return C.story.pages.find(p => p.id === id); },
  pageText(pg) {   // the page's paragraphs as they read now (lines about things not done yet are left out)
    const ok = c => c.startsWith('flag:') ? !!this.s.flags[c.slice(5)] : c.startsWith('helped:') ? !!(this.s.journal[c.slice(7)] || {}).helped : c.startsWith('season:') ? c.slice(7).split('|').includes(this.season(now())) : this.done(c);
    const one = x => typeof x === 'string' ? x : x.if ? (ok(x.if) ? x.text : x.else || '') : x.text;
    return pg.text.map(x => Array.isArray(x) ? x.map(one).filter(Boolean).join(' ') : x.margin ? { margin: true, text: x.text } : one(x)).filter(Boolean);
  },
  questSteps() { return C.story.quest.steps.map(([k, name]) => ({ name, done: k.startsWith('page:') ? k.slice(5) in this.s.pages.seen : this.done(k) })); },
  storyCatchUp() {   // an older garden: everything that has already happened counts as read (it is all in the Journal under "Our story"); Hazel's list for now still comes
    const s = this.s, t = now();
    for (const pg of C.story.pages) if (pg.when === 'welcome' || this.storyDue(pg, t)) s.pages.seen[pg.id] = 0;
    if (s.flags.toadWalk) s.spirit.taught[3] = 0;
    for (const [patch, M] of Object.entries(C.makes)) { if (!s.tiles[M.tile]) continue; const cur = this.stageIndex(M.tile);
      C.landStages.forEach((st, i) => { if (i < cur) s.pages.makes[`${patch}:${st.key}`] = 0; }); }
  },
  // ---- the Wood spirit: five lessons in the first month, always in this order (CONTENT.story.lessons) ----
  // 1 coax (the seed bed is dug), 2 rain (the spring is found), 3 the toadstool (the garden opens with it in the way), 4 wake the
  // land, 5 "nothing new today" by the fire, the last of the first month. Magic level only says when it can come. After lesson 5
  // it comes back to teach each new kind of bare patch (never the garden: its chain stops at first green).
  spiritLesson() {   // v104: the lesson it is waiting with now (its number), or 0. Coax always first (it is the first meeting); then each at its moment
    const s = this.s, sp = s.spirit.taught;
    const hollow = this.castSpots('rain').length > 0, windDue = this.healTiles().some(k => this.healSteps(k).slice(0, this.healAt(k) + 1).some(x => x.id === 'flowers' || x.id === 'toss'));
    if (!(1 in sp)) { const p = s.plots.seedbed; return (p.grown || 0) >= 2 && (p.stage === 'planted' || p.stage === 'growing') ? 1 : 0; }   // round fourteen note 2: coax comes once two crops have grown the slow way, as the next seeds go in
    for (const [n, ok] of [[2, hollow || (s.days.length >= 2 && this.done('spring'))], [7, windDue], [3, this.gardenOpen() && !s.flags.toadWalk]]) if (!(n in sp) && ok) return n;
    return 0;
  },
  teach(n) { const first = !Object.keys(this.s.spirit.taught).length; this.s.spirit.taught[n] = now();
    const sp = (C.story.lessons.find(l => l.n === n) || {}).spell; if (sp && C.spells[sp] && !C.spells[sp].special) { const need = C.spells[sp].cost.light || 0, have = this.s.inv.light || 0; if (have < need) this.give({ light: need - have }); }   // enough of the Wood spirit's own light to cast it straight away
    if (!this.met('spirit')) this.noteVisitor('spirit'); this.dirty = true; return first; },
  magicRemap104() {   // an older garden: keep the spells it effectively had (Coax and Rain for anyone taught any of the first ones; Wind for any patch spell)
    const sp = this.s.spirit.taught, keys = Object.keys(sp);
    if (keys.some(k => ['1', '2', '4', '5', '6'].includes(k))) { if (!('1' in sp)) sp[1] = 0; if (!('2' in sp)) sp[2] = 0; }
    if (keys.some(k => k.startsWith('heal:'))) sp[7] = 0;
    for (const k of keys) if (['4', '5', '6'].includes(k) || k.startsWith('heal:')) delete sp[k];
    if (this.s.flags.sown1) this.s.flags.sowDone = this.s.flags.sowDone || now();
  },
  // ---- creatures moving into homes the gnomes made: +1 green each (the greening rule) ----
  moveInTick(t) {
    const s = this.s;
    for (const m of C.story.moveIns) {
      if (s.moved[m.id]) continue;
      const ready = m.job ? this.done(m.job) && t >= s.tasks[m.job].endsAt + (m.after || C.story.moveInAfter) * MIN : !!s.flags[m.flag];
      if (!ready) continue;
      s.moved[m.id] = t; this.addGreen(1, m.garden ? 'garden' : 'yard'); this.note(m.note); this.emit('movein', m);
    }
  },

  // ---- the animals' side stories (CONTENT.animals; docs/ANIMALS.md) ----
  // At most one beat a day. When a beat's moment comes it is noted (animals.done), flags.<id> is set so the picture and the jobs
  // can follow, and its card or page waits in pages.cards (so a beat that came while you were away opens when you are back).
  // A closing beat leaves a keepsake on the doorstep the next morning.
  beatDef(id) { return C.animals.beats.find(b => b.id === id); },
  beatDone(id) { return id in this.s.animals.done; },
  beatText(b) { const n = C.animals.rabbitName; return b.text.map(x => x.replace(/\{rabbit\}/g, n)); },
  animalDue(b, t) {
    const s = this.s, w = b.when, A = s.animals; if (b.manual) return false;   // a friendship card: it comes when it is earned (friendCard)
    if (this.landStage().key === 'barren') return false;   // no animal stories on bare earth
    if (w.after && !this.beatDone(w.after)) return false;
    if (w.done && !this.done(w.done)) return false;
    if (w.moved && !s.moved[w.moved]) return false;
    if (w.flag && !s.flags[w.flag]) return false;
    if (w.met && !this.met(w.met)) return false;
    if (w.nest && !this.hasNest(w.nest)) return false;
    if (w.rabbitFed && A.rabbitFed.length < w.rabbitFed) return false;
    if (w.season && this.season(t) !== w.season) return false;
    if (w.hours && !this.inHours(w.hours, new Date(t).getHours())) return false;
    if (w.days) { const since = w.moved ? s.moved[w.moved] : w.after ? A.done[w.after] : w.done ? s.tasks[w.done].endsAt : this.entry(w.met).first; if (t - since < w.days * DAY()) return false; }
    return true;
  },
  animalTick(t) {
    const A = this.s.animals;
    for (const [id, at] of Object.entries(A.giftDue)) if (t >= at) { delete A.giftDue[id]; this.leaveKeepsake(id); }
    if (A.day === dayKey(t)) return;   // one beat a day, so there is always a small surprise tomorrow
    const b = C.animals.beats.find(b => !this.beatDone(b.id) && this.animalDue(b, t)); if (b) this.fireBeat(b, t);
  },
  fireBeat(b, t, soon) {
    const A = this.s.animals; A.done[b.id] = t; A.day = dayKey(t); this.s.flags[b.id] = t;
    if (b.gift) { const d = new Date(t); d.setDate(d.getDate() + 1); d.setHours(6, 0, 0, 0); A.giftDue[b.gift] = soon || FAST ? t + 20000 : d.getTime(); }   // the next morning
    this.s.pages.cards.push({ k: 'beat', id: b.id, v: this.s.visits.n }); this.note(`A new page in the animals' stories: ${b.title}.`); this.emit('card');
  },
  leaveKeepsake(id) {   // an animal's thank-you on the doorstep: one tappable keepsake (an offering with keep: animal)
    const s = this.s, [gx, gy] = C.animals.doorstep, give = C.animals.gifts[id].give, kind = Object.keys(give)[0], n = s.offers.filter(o => o.keep).length;
    s.offers.push({ id: Math.random().toString(36).slice(2, 8), kind, n: give[kind], tile: '0,0', gx: gx + 0.035 * n, gy: gy + 0.02 * n, at: now(), keep: id });
    this.note('Somebody has left something on the doorstep.'); this.emit('offer');
  },
  testBeat() {   // test panel: the next animal beat now, whatever the day, season or hour (the job or home it waits on is made so)
    const s = this.s, t = now(), b = C.animals.beats.find(b => !b.manual && !this.beatDone(b.id) && (!b.when.after || this.beatDone(b.when.after))); if (!b) return null;
    const w = b.when, fin = id => { s.tasks[id] = Object.assign(s.tasks[id] || {}, { startedAt: t - 1, endsAt: t - 1, done: true }); };
    if (w.done) fin(w.done);
    if (w.moved && !s.moved[w.moved]) { const m = C.story.moveIns.find(m => m.id === w.moved); if (m.job) fin(m.job); if (m.flag) s.flags[m.flag] = true; s.moved[w.moved] = t; }
    if (w.met && !this.met(w.met)) this.noteVisitor(w.met);
    this.fireBeat(b, t, true); return b;
  },

  // ---- round six (build 4): the mouse, the robin and the rabbit (CONTENT.friends; docs/ANIMALS.md "The friendship path") ----
  // Only these three come in month one, one at a time, and only once the land has its first green (the rabbit's raid on the
  // first sprouts is the story's own). Before it is a friend an animal turns up only for its first meeting and for food left
  // for it. index.html asks nextAnimal() what to show and plays it; the times live in s.friends.
  fr(id) { const F = this.s.friends; return F[id] || (F[id] = {}); },
  seen(id) { return !!(this.s.friends[id] || {}).seen; },
  isFriend(id) { return !!(this.s.friends[id] || {}).friend; },
  friendName(id, lower) { const d = C.friends[id]; if (d && this.isFriend(id)) return d.name; const n = `the ${this.visitorDef(id).name.toLowerCase()}`; return lower ? n : cap(n); },
  friendAwake(id, h) { const d = C.friends[id]; return !d || this.inHours(d.hours, h); },
  friendsCatchUp() {   // a garden from before round six: who it had met, fed or housed already
    const s = this.s, dk = id => (s.journal[id] || {}).first || now();
    for (const id of C.friends.roster) {
      if (s.friends[id]) continue; const f = {};
      if (id === 'rabbit') { if (this.beatDone('rabbitTruce') || this.beatDone('rabbitHome')) { f.seen = f.trust = f.friend = now(); } }
      else if (this.met(id)) { f.seen = dk(id); if (this.fedDays(id)) f.trust = dk(id); if (this.fedDays(id) >= C.friends.friendAfter || (id === 'mouse' && s.flags.miceIn) || (id === 'robin' && s.moved.nestbox)) f.friend = now(); }
      if (f.seen) s.friends[id] = f;
    }
    if (this.isFriend('robin') || s.tasks.nestbox) s.flags.askRobin = s.flags.askRobin || now();
    if (this.isFriend('rabbit') || s.tasks.earthbank) s.flags.askRabbit = s.flags.askRabbit || now();
  },
  meetDue(id, t) {   // is this animal's first meeting due now? (it waits for you to be watching)
    const s = this.s, h = new Date(t).getHours(); if (this.seen(id) || !this.friendAwake(id, h)) return false;
    if (id === 'rabbit') return !!s.flags.rabbit && this.dishBuilt();   // after its raid, it comes for a look at the new dish
    if (this.landStage().key === 'barren') return false;   // Bryce: no animals on bare earth
    if (id === 'mouse') { const r = s.friends.rabbit; return !!(r && r.seen) && (dayKey(r.seen) !== dayKey(t) || t - r.seen >= 4 * 60 * MIN); }   // the stuck rescue; round fourteen note 6: not straight after the rabbit's first visit (the next day, or a few hours on)
    if (id === 'robin') { const m = s.friends.mouse; return !!(m && m.seen && this.dishBuilt() && (dayKey(m.seen) !== dayKey(t) || t - m.seen >= 6 * 60 * MIN)); }   // a day or so after the mouse
    return false;
  },
  meet(id) { const f = this.fr(id); if (f.seen) return; f.seen = now(); if (!this.met(id)) this.noteVisitor(id); else this.entry(id); this.note(`${cap(this.friendName(id, true))} likes ${this.foodName(C.friends[id].food)}. It shows on the feeding dish now.`); this.emit('friend', { id, step: 'seen' }); },
  friendAte(id) {   // it ate what was left for it: a fed day, a trust card the first time, a name on the friendAfter-th day
    const f = this.fr(id), d = C.friends[id], e = this.entry(id), dk = dayKey(now()), food = this.s.feeder.food;
    this.s.feeder.food = null; this.s.feeder.who = null; this.s.feeder.comeAt = 0;
    if (!f.seen) f.seen = now(); if (!this.met(id)) this.noteVisitor(id);
    if (!e.fed.includes(dk)) e.fed.push(dk);
    if (id === 'rabbit' && !this.s.animals.rabbitFed.includes(dk)) this.s.animals.rabbitFed.push(dk);
    this.note(`${this.friendName(id)} ate the ${this.foodName(food).replace(/^a /, '')} in the dish.`);
    let out = 'ate';
    if (!f.trust) { f.trust = now(); this.friendCard(d.trust); out = 'trust'; }
    else if (!f.friend && e.fed.length >= C.friends.friendAfter) { f.friend = now(); this.friendCard(d.friend); out = 'friend'; }
    this.emit('feeder', this.s.feeder); this.emit('fed', { id, out }); return out;
  },
  friendCard(bid) { const A = this.s.animals, b = this.beatDef(bid); if (!b || this.beatDone(bid)) return; A.done[bid] = now(); this.s.flags[bid] = now(); this.s.pages.cards.push({ k: 'beat', id: bid, v: this.s.visits.n }); this.emit('card'); },
  homeAskDue(id) {   // a friend's first ask: somewhere to live (only when that home can be made now)
    const s = this.s, f = s.friends[id], d = C.friends[id]; if (!f || !f.friend || s.flags[d.home.flag] || now() - f.friend < C.friends.homeAskAfter * MIN / (FAST ? 30 : 1)) return false;
    if (id === 'robin') return this.done('fence');
    if (id === 'rabbit') return !!s.flags.garden && !s.moved.burrow;
    if (id === 'mouse') return !!s.flags.garden && !s.flags.toadWalk && this.spellTaught('legs');
    return false;
  },
  homeAsked(id) { const d = C.friends[id]; this.s.flags[d.home.flag] = now(); this.fr(id).nextAsk = now() + C.friends.askEvery[0] * 60 * MIN; this.dirty = true; },
  smallAsk(id) {   // a small kindness a friend comes to the dish for, now and then (never two days running)
    const f = this.s.friends[id], d = C.friends[id], t = now(); if (!f || !f.friend || (f.nextAsk && t < f.nextAsk)) return null;
    if (!f.nextAsk) { f.nextAsk = t + (C.friends.askEvery[0] / 2) * 60 * MIN; return null; }   // not straight after making friends
    return d.asks[(f.asks || 0) % d.asks.length];
  },
  askDone(id) { const f = this.fr(id), [a, b] = C.friends.askEvery; f.asks = (f.asks || 0) + 1; f.nextAsk = now() + (a + Math.random() * (b - a)) * 60 * MIN; this.dirty = true; },
  nextAnimal(t = now()) {   // what index.html should play next, if anything: { id, kind: meet | eat | home | ask | drop }
    const s = this.s, h = new Date(t).getHours(), R = C.friends.roster, f = s.feeder;
    if (f.food && f.who && t >= f.comeAt && this.friendAwake(f.who, h)) return { id: f.who, kind: 'eat' };
    for (const id of R) if (this.meetDue(id, t)) return { id, kind: 'meet' };
    for (const id of R) if (this.friendAwake(id, h) && this.homeAskDue(id)) return { id, kind: 'home' };
    for (const id of R) if (this.friendAwake(id, h)) { const a = this.smallAsk(id); if (a) return { id, kind: 'ask', ask: a }; }
    const pals = R.filter(id => this.isFriend(id) && this.friendAwake(id, h)); if (pals.length) return { id: pals[(Math.random() * pals.length) | 0], kind: 'drop' };
    return null;
  },

  // ---- story hook for the side mystery (the staff); Bryce writes the plot ----
  flag(k, v = true) { this.s.story.flags[k] = v; this.emit('story', k); },
  hasFlag(k) { return !!this.s.story.flags[k]; },

  snap() {   // the play log's picture of the garden right now, on one line
    const s = this.s, p = s.plots.seedbed, inv = Object.entries(s.inv).filter(([, n]) => n).map(([k, n]) => k + ' ' + n).join(', ');
    const run = this.running().map(r => `${r.id} (${r.def.who}, ${this.timeLeft(r.endsAt)})`).join(', ') || 'none';
    return `state: day ${this.gameDay()}, visit ${s.visits.n}, chapter ${s.story.chapter}, home ${this.landStage().key} (green ${s.tiles['0,0'].green}), bed ${p.crop || '-'} ${p.stage || 'empty'}, jobs running: ${run}, lying about ${s.offers.length}, cards waiting ${s.pages.cards.length}, store: ${inv}`;
  },
  note(text) { if (window.PL) PL.add('journal: ' + text); const l = this.s.log; l.push({ t: now(), text }); if (l.length > 40) l.shift(); },
  timeLeft(endsAt) { const ms = Math.max(0, endsAt - now()); if (FAST) return `${Math.ceil(ms / 1000)}s`; const m = Math.ceil(ms / 60000); return m >= 60 ? `${Math.floor(m / 60)}h ${m % 60}m` : `${m}m`; },
  FAST, now,
  // ---- test panel helpers ----
  skipMins(n) { try { localStorage.setItem(SKEW_KEY, String(SKEW + n * 60000)); } catch (e) {} this.save(); location.reload(); },   // test panel: +30 minutes (moves the clock too)
  showOff(s) {   // sandbox (v85): swap in the show-off garden (showoff.json), opened a few hours after it was saved at the phone's own time of day
    if (!window.SANDBOX) return;
    const D = 86400000; SKEW = Math.ceil((s.lastSeen + 3 * 3600000 - Date.now()) / D) * D;
    try { localStorage.setItem(SKEW_KEY, String(SKEW)); } catch (e) {}
    if (window.PL) { PL.add('=== swapped in the show-off garden ==='); PL.flush(); }
    this.s = s; Store.write(s); this.save = () => {}; location.hash = ''; location.reload();   // no last save on the way out, so the diary counts the hours since
  },
  skipDays(n) { try { localStorage.setItem(SKEW_KEY, String(SKEW + n * 86400000)); } catch (e) {} this.save(); location.reload(); },
  finishAll() { const t = now(); for (const tk of Object.values(this.s.tasks)) if (!tk.done && tk.endsAt > t) tk.endsAt = t; const p = this.s.plots.seedbed; if (p.stage === 'growing') p.readyAt = t; this.tick(); this.emit('inv'); },
  fillPack() { const o = {}; for (const k of Object.keys(C.resources)) o[k] = 20; this.give(o); },
  callTraveller() { this.s.village.nextAt = 0; this.tick(); },
  testFestival(night) {   // test panel: start the festival plans now (ignoring the neighbour count), or jump straight to festival night
    const f = this.s.festival, t = now();
    if (f.stage === 'waiting') { f.stage = 'planning'; this.emit('festival', 'idea'); if (!night) return; }
    if (!f.tile) { f.tile = this.freeLot() || ['-1,0', '2,0', '-1,1'].find(k => !Object.values(this.s.village.folk).some(x => x.tile === k)); if (!this.s.tiles[f.tile] || this.s.tiles[f.tile].state !== 'green') this.s.tiles[f.tile] = { state: 'green', green: 4 }; }
    if (!night) return;
    for (const j of C.festival.jobs) this.s.tasks[j.id] = Object.assign(this.s.tasks[j.id] || {}, { startedAt: t - 1, endsAt: t - 1, done: true }, j.claims ? { tile: f.tile } : {});
    f.stage = 'on'; f.day = dayKey(t); this.emit('festival', 'night');
  },
};

// autosave on a timer and whenever the page is hidden
setInterval(() => { G.tick(); if (G.dirty) G.save(); }, 1000);
document.addEventListener('visibilitychange', () => { if (window.PL && G.s) { if (document.hidden) PL.add('--- put away (phone locked or app closed) ---'); else { PL.add('--- back ---'); PL.add(G.snap()); } } if (document.hidden) { G.save(); if (window.PL) PL.flush(); } });
window.addEventListener('pagehide', () => { G.save(); if (window.PL) PL.flush(); });
if (window.PL) PL.when = () => { if (!G.s) return ''; const d = new Date(now()), z = x => String(x).padStart(2, '0'); return `d${G.gameDay()} ${z(d.getHours())}:${z(d.getMinutes())}:${z(d.getSeconds())}`; };
window.GL = G;   // console: GL.s, GL.reset(), GL.give({seed:5})
})();
