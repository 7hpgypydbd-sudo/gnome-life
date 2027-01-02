// Headless "pretend player" for checking the order things unlock in (docs/PLAN.md "Progression review"). Runs the real content.js + game.js with a fake clock.
// Usage: node tools/progression_sim.js [visitsPerDay 1-4] [days] [eager|relaxed]. LINE=1 keeps the finish line on. NOLEGS=1 leaves the toadstool spell uncast (tools/make_showoff.js). Prints story pages, lessons, land stages, jobs, animals and village in the order they happen.
const fs = require('fs'), path = require('path'), vm = require('vm');
const REPO = path.join(__dirname, '..');
const VPD = +(process.argv[2] || 3), DAYS = +(process.argv[3] || 60), MODE = process.argv[4] || 'eager';
let clock = new Date(process.env.START || '2026-11-02T08:00:00').getTime();   // a Monday in spring (southern); START=2026-09-14T08:00:00 to begin elsewhere
const RealDate = Date;
class FakeDate extends RealDate { constructor(...a) { if (a.length) super(...a); else super(clock); } static now() { return clock; } }
const store = {};
const ctx = { window: {}, localStorage: { getItem: k => store[k] ?? null, setItem: (k, v) => store[k] = String(v), removeItem: k => delete store[k] },
  location: { hash: '', reload() {} }, document: { addEventListener() {}, hidden: false }, setInterval() {}, console, Date: FakeDate, Math, JSON, Object, Array, Set, Number, String };
if (process.env.NEXT) ctx.window.NEXT_PATCHES = true;
if (process.env.TOBIAS) ctx.window.TOBIAS = true;   // TOBIAS=1 (with NEXT=1): Tobias comes by timber cart to the felled gum (content.js finishLine.tobias)   // NEXT=1: the next ring (Mabel, the creek, the daisy bank, the wattle grove) switched on as the real garden would have it (content.js finishLine.next)   // the finish line (content.js) holds the real garden at the finished patches; LINE=1 plays with it on
if (!process.env.LINE) ctx.window.NO_FINISH_LINE = true;   // the finish line (content.js) holds the real garden at the finished patches; LINE=1 plays with it on
if (process.env.SANDBOX) ctx.window.SANDBOX = true;   // SANDBOX=1: play the sandbox's own content (the creek comes home, Mabel)
if (process.env.QUIET) ctx.window.QUIET_ON = true;   // QUIET=1: the quiet-weeks preview (content.js CONTENT.quiet): walks together, the frogmouth, the carrot with legs
ctx.window.addEventListener = () => {}; ctx.addEventListener = () => {};
vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(REPO, 'content.js'), 'utf8').replace('window.CONTENT', 'var CONTENT = window.CONTENT'), ctx);
vm.runInContext(fs.readFileSync(path.join(REPO, 'game.js'), 'utf8'), ctx);
const G = ctx.window.GL, C = ctx.window.CONTENT;
G.boot(); G.s.flags.welcomed = true; G.seePage('1.1');   // index.html opens the welcome page on the first visit
const income = {}, spent = {};
const _give = G.give.bind(G), _pay = G.pay.bind(G);
G.give = items => { for (const [k,n] of Object.entries(items||{})) income[k]=(income[k]||0)+n; return _give(items); };
G.pay = cost => { for (const [k,n] of Object.entries(cost||{})) spent[k]=(spent[k]||0)+n; return _pay(cost); };
const _gather = G.gather.bind(G); G.gather = id => { const o = G.s.offers.find(x=>x.id===id); if (o) income[o.kind]=(income[o.kind]||0)+(o.n||1); return _gather(id); };
const invLog = [];
const t0 = clock; const log = [];
const stamp = () => { const d = Math.floor((clock - t0) / 864e5) + 1, h = new RealDate(clock).getHours(), m = new RealDate(clock).getMinutes(); return `D${String(d).padStart(2)} ${String(h).padStart(2,'0')}:${String(m).padStart(2,'0')}`; };
const ev = (kind, txt) => { log.push(`${stamp()}  ${kind.padEnd(8)} ${txt}`); if (typeof newThing === 'function' && !/^(WISH|SPELL)$/.test(kind)) try { newThing(`${kind} ${txt}`); } catch (e) {} };
// watch pages/cards
const seenCards = new Set();
function drainCards() {
  for (const c of [...G.s.pages.cards]) {
    if (c.k === 'page') { if (G.pageCanOpen(c, clock)) { const pg = G.pageDef(c.id); ev('PAGE', `${c.id} ${pg.title}`); G.seePage(c.id); } continue; }   // v87: one page a morning, about yesterday (index.html cardCheck)
    const key = JSON.stringify(c); if (seenCards.has(key)) continue; seenCards.add(key);
    if (c.k === 'land') ev('LAND', `home yard -> ${c.key}`);
    else if (c.k === 'tland') ev('LAND', `${c.tile} (${G.s.tiles[c.tile].kind}) -> ${c.key}`);
    else if (c.k === 'makes') ev('MAKES', `Hazel's list: ${c.patch} ${c.stage}`);
    else if (c.k === 'beat') ev('ANIMAL', `${c.id}`);
    else if (c.k === 'line') ev('LINE', 'the "to be continued" card');
  }
  G.s.pages.cards = G.s.pages.cards.filter(c => c.k === 'page');
}
const doneSeen = new Set();
let lastFolk = 0, lastTrav = null, festStage = 'waiting', lastTiles = new Set(Object.keys(G.s.tiles)), gardenWas = false, magicWas = 1;
function watch() {
  drainCards();
  for (const k of Object.keys(G.s.tiles)) if (!lastTiles.has(k)) { lastTiles.add(k); ev('REVEAL', `${k} ${G.s.tiles[k].kind || ''}`); }
  const tr = G.s.village.traveller && G.s.village.traveller.id; if (tr !== lastTrav) { if (tr) ev('VILLAGE', `traveller arrives: ${tr}`); lastTrav = tr; }
  const n = G.settled().length; if (n !== lastFolk) { ev('VILLAGE', `moved in: ${G.settled().slice(-1)[0]} (${n} neighbours)`); lastFolk = n; }
  if (G.s.festival.stage !== festStage) { festStage = G.s.festival.stage; ev('FEST', festStage); }
  if (G.gardenOpen() !== gardenWas) { gardenWas = G.gardenOpen(); ev('GARDEN', 'garden open'); }
  if (process.env.DONES) for (const [id, t] of Object.entries(G.s.tasks)) if (t.done && !doneSeen.has(id)) { doneSeen.add(id); ev('DONE', id); }
  const L = G.magicLevel(); if (L !== magicWas) { magicWas = L; ev('MAGIC', `level ${L}`); }
}
const SKIPJOBS = new Set((process.env.SKIPJOBS || '').split(',').filter(Boolean));   // SKIPJOBS=bench,doorstep: jobs this player never starts (does the story still move?)
const AWAY = (process.env.AWAY || '').split(',').filter(Boolean).map(r => r.split('-').map(Number));   // AWAY=8-14: no visits on those days (a week off)
const SNAP = (process.env.SNAP || '').split(',').filter(Boolean).map(Number);   // SNAP=1,3,7,14,30,60,100: a picture of the garden at the end of those days
const NOCOAX = !!process.env.NOCOAX;   // NOCOAX=1: never hurries the crops with magic
let lastNew = { day: 1, what: 'the start' }; const newThing = what => { lastNew = { day: Math.floor((clock - t0) / 864e5) + 1, what }; };
const started = new Set();
let maxList = 0, maxAt = "", listLog = [];
function visit() {
  G.catchUp(); watch();
  // test panel would show festival night; just finish it
  if (G.s.festival.stage === 'on') { G.finishFestival(); ev('FEST', 'festival night done'); }
  // the toadstool's mice: 24h after the walk (index.html MOUSE_IN)
  if (G.s.flags.toadWalk && !G.s.flags.miceIn && clock - G.s.flags.toadWalk >= 864e5) G.s.flags.miceIn = true;
  for (let pass = 0; pass < 3; pass++) {
    for (const o of [...G.s.offers]) G.gather(o.id);
    const n = G.spiritLesson(); if (n) { G.teach(n); ev('SPIRIT', `lesson ${n}`); }
    const p = G.plot();
    if (p.stage === 'ready') { G.harvest(); }
    if (!p.stage && (G.done('bed') || G.done('bedwater') || p.grown)) { const order = (!G.s.flags['sown:pumpkin'] && G.cropOpen('pumpkin')) ? ['pumpkin'] : [['carrot','lettuce','bean'][p.grown % 3], 'carrot', 'lettuce']; for (const id of order) if (G.cropOpen(id) && G.can(G.cropCost(id))) { G.plant(id); break; } }
    if (p.stage === 'planted') G.water();
    if (MODE === 'eager' && !NOCOAX && p.stage === 'growing' && G.canCast('coax').ok && (G.s.inv.light||0) >= 4) G.cast('coax');
    if (G.canCast('legs').ok && !process.env.NOLEGS) { G.cast('legs'); ev('SPELL', 'toadstool legs'); }
    for (const sp of ['rain', 'coax']) if (G.castSpots(sp).length && G.canCast(sp).ok) { const k = G.castSpots(sp)[0]; G.cast(sp, k); ev('SPELL', sp === 'rain' ? 'rain fills the hollow' : 'coax wakes the reeds'); }   // round thirteen: the reeds are coaxed up   // v99: a patch step that is the player's spell
    for (const sp of ['wind', 'cloud', 'seedwake', 'sing']) if (G.canCast(sp).ok && (G.s.inv.light||0) >= 3) { G.cast(sp); }
    if (G.dishBuilt() && !G.s.feeder.food) { if ((G.s.inv.berry||0) > 1) G.putFood('berry'); else if ((G.s.inv.seed||0) > 4) G.putFood('seed'); }
    if (!G.s.flags.rabbit && G.s.feeder.food && p.stage === 'growing') { G.rabbitAte(); G.rabbitRaid(); }
    if (G.done('fence') && G.s.feeder.food && !G.beatDone('rabbitTruce') && G.rabbitEats) G.rabbitEats();   // (v78 folded this into the friendship path)
    // quests: give / find
    for (const fid of G.settled()) { const st = G.questStep(fid); if (st && st.give) G.questGive(fid); }
    for (const f of [...G.s.village.finds]) G.found(f.id);
    if (G.s.village.favour) G.doFavour();
    for (const fid of G.settled()) { const w = G.wishOpen(fid); if (w && G.can(w.cost)) { G.sendWish(fid); ev('WISH', `${fid}: ${w.name}`); } }   // neighbours' wishes (v70): send the basket when the store has it
    // jobs
    const list = G.taskList();
    let pn = 0; let fn = 0; const vis = list.filter(v => v.state !== 'done' && !v.def.make && !(v.def.healTile && v.state !== 'running' && ++pn > 3) && !(v.def.farm && v.state !== 'running' && G.gameDay() > 30 && ++fn > 2));   // the Jobs tab as drawn (Hazel's list is its own tab; at most three waiting patch jobs and, from day 31, two farm jobs; the rest are on each patch's or farm's card)
    if (vis.length > maxList) { maxList = vis.length; maxAt = stamp() + ": " + vis.map(v => v.def.healTile ? "patch" : v.def.farm ? "farm" : v.def.folk ? "village" : v.def.festival ? "fest" : "home:" + v.def.id).join(", "); }
    const ready = list.filter(v => v.state === 'ready' && v.can && !SKIPJOBS.has(v.def.id) && !(process.env.NOMAKES && v.def.make));
    const pri = v => v.def.chore ? 9 : v.def.home ? 0 : v.def.folk ? 1 : v.def.festival ? 1 : (!v.def.make && !v.def.healTile && !v.def.farm) ? 2 : v.def.healTile ? 3 : v.def.farm ? 4 : 5;
    ready.sort((a, b) => pri(a) - pri(b));
    for (const v of ready) { if (G.startTask(v.def.id)) { if (!started.has(v.def.id)) { started.add(v.def.id); if (!v.def.healTile && !v.def.farm) ev(v.def.make ? 'MAKE' : 'JOB', `${v.def.id} (${v.def.name}) by ${v.def.who}`); } } }
    G.tick(); watch();
    clock += 2 * 60000; G.tick(); watch();
  }
  quietVisit();
}
let quietWas = false, carrotWas = 0, frogSeen = null;
function quietVisit() {   // the quiet-weeks preview (index.html plays these; here only what would happen on this visit)
  if (!G.quietOn()) return;
  const h = new RealDate(clock).getHours(), q = G.qs();
  if (G.s.flags.quietAt && !quietWas) { quietWas = true; ev('QUIET', 'everything inside the line is done: the quiet weeks begin'); }
  if (q.carrot && !carrotWas) { carrotWas = q.carrot; ev('FIND', 'a carrot with legs (Wendel keeps it on the windowsill)'); }
  const [a, b] = C.quiet.walkHours, busy = G.running().some(r => !r.def.chore && (r.def.who === 'him' || r.def.who === 'her' || r.helper));
  if (h >= a && h < b && !busy) { const p = G.walkPick(clock); if (p) { const first = G.walked(p.id, clock); ev('WALK', `to ${p.name}${first ? ' (first time)' : ''}${G.isFriend && G.isFriend('rabbit') && G.done('bench') ? '; Clover naps on their bench' : ''}`); } }
  if (G.frogmouthTonight(clock)) { if (!q.frog) { G.findFrogmouth(clock); ev('FIND', 'the frogmouth in the oak (tap the "branch", it blinks)'); } else { const nk = new RealDate(clock - (h < 12 ? 864e5 : 0)).toDateString(); if (frogSeen !== nk) { frogSeen = nk; ev('SEEN', 'the frogmouth is in the oak tonight'); } } }
}
function snapshotList(label) {
  const list = G.taskList().filter(v => !v.def.make), by = {}; for (const v of list) (by[v.state] = by[v.state] || []).push(v.def.name);
  const mk = G.taskList().filter(v => v.def.make && v.state !== 'done').length, nx = G.nextUp();
  listLog.push(`${label}: Jobs tab: ready ${(by.ready||[]).length}, waiting (gnome busy etc.) ${(by.locked||[]).length}, running ${(by.running||[]).length}; Hazel's list ${mk}${nx ? `; Next: ${nx.name}, ${nx.why}` : ''}\n   ready: ${(by.ready||[]).join(' | ')}\n   waiting: ${(by.locked||[]).join(' | ')}`);
}
const snapLog = [];
function snapshot(day) {   // the forecast review (2026-11-16): what the garden holds and what there is to do at the end of a given day
  const T = G.s.tiles, st = k => G.landStage(k).name, list = G.taskList(), open = list.filter(v => v.state !== 'done');
  const by = { story: 0, makes: 0, patch: 0, farm: 0, village: 0, chores: 0, other: 0 };
  for (const v of open) by[v.def.chore ? 'chores' : v.def.make ? 'makes' : v.def.healTile ? 'patch' : v.def.farm ? 'farm' : v.def.folk || v.def.festival ? 'village' : v.def.spine ? 'story' : 'other']++;
  const tiles = Object.keys(T), stages = {}; for (const k of tiles) stages[st(k)] = (stages[st(k)] || 0) + 1;
  const chains = G.healTiles().map(k => `${k}:${G.healAt(k)}/${G.healSteps(k).length}`).join(' ');
  const pages = Object.keys(G.s.pages.seen).length, mk = Object.keys(C.makes).map(k => k + ' ' + G.makesCount(k).done + '/' + G.makesCount(k).total).join(', ');
  const full = Object.entries(G.s.inv).filter(([k, n]) => n >= G.shelf(k)).map(([k]) => k), none = ['twig', 'moss', 'stone', 'seed'].filter(k => !(G.s.inv[k] > 0));
  return `--- END OF DAY ${day} ---\n  yard: ${st('0,0')} (green ${T['0,0'].green}), magic level ${G.magicLevel()}, light ${G.s.inv.light || 0}\n  land: ${tiles.length} of 25 patches showing; ${Object.entries(stages).map(([k, n]) => n + ' ' + k).join(', ')}\n  patch chains (done/steps): ${chains}\n  story pages read: ${pages} of ${C.story.pages.length}; neighbours ${G.settled().length}${G.s.village.traveller ? ' (+1 camping: ' + G.s.village.traveller.id + ')' : ''}; festival ${G.s.festival.stage}\n  to do now: story ${by.story}, other home jobs ${by.other}, wish-list makes ${by.makes}, patch jobs ${by.patch}, farm ${by.farm}, village ${by.village}, chores ${by.chores}\n  wish list made: ${mk}; little finds ${Object.keys(G.s.secrets.found).length}/${C.secrets.length}; creatures in journal ${C.visitors.filter(v => G.met(v.id)).length}/${C.visitors.length}\n  store: ${Object.entries(G.s.inv).filter(([k, n]) => n).map(([k, n]) => k + ' ' + n).join(', ')}\n  shelves full: ${full.join(', ') || 'none'}; run out: ${none.join(', ') || 'none'}\n  last new thing: day ${lastNew.day} (${lastNew.what}); jobs ever done ${Object.values(G.s.tasks).filter(t => t.done).length}; save size ${JSON.stringify(G.s).length} characters`;
}
const hours = process.env.HOURS && process.env.HOURS.startsWith('every:') ? (([m, a, b]) => { const r = []; for (let h = a; h < b; h += m / 60) r.push(h); return r; })(process.env.HOURS.slice(6).split(':').map(Number)) : process.env.HOURS ? process.env.HOURS.split(',').map(Number) : { 1: [8], 2: [8, 19], 3: [8, 13, 19], 4: [7, 11, 15, 20] }[VPD];   // HOURS=21 for an evening-only player; HOURS=every:5:10:22 = a visit every 5 minutes from 10:00 to 22:00 (first-hour checks); DONES=1 logs each job as it finishes
snapshotList('Very first visit');
for (let d = 0; d < DAYS; d++) {
  if (AWAY.some(([a, b]) => d + 1 >= a && d + 1 <= (b || a))) continue;
  for (const h of hours) { const day = new RealDate(t0 + d * 864e5); day.setHours(Math.floor(h), Math.round(h % 1 * 60), 0, 0); clock = day.getTime(); visit(); if (process.env.STOPWHEN && vm.runInContext(process.env.STOPWHEN, Object.assign(ctx, { G }))) { fs.writeFileSync(process.env.STOPFILE || '/tmp/sim-save.json', JSON.stringify({ save: G.s, at: clock })); console.log(log.join('\n')); console.log('stopped at ' + stamp()); process.exit(0); } }   // STOPWHEN='G.s.village.folk.tobias': save the garden to STOPFILE the moment that is true
  if (SNAP.includes(d + 1)) snapLog.push(snapshot(d + 1));
  if (d === 0 || d === 1 || d === 2 || d === 6 || d === 13) snapshotList(`End of day ${d + 1}`);
  if ([0,2,6,13,20,29,44,59,74,89].includes(d)) invLog.push(`D${d+1} pack: ` + Object.entries(G.s.inv).filter(([k,n])=>n).map(([k,n])=>k+' '+n).join(', '));
}
console.log(log.join('\n'));
console.log("\nMost rows in the Jobs tab (not done) at once:", maxList, "\n   at", maxAt);
console.log(listLog.join('\n')); if (snapLog.length) console.log('\n' + snapLog.join('\n'));
console.log('\nIncome:', JSON.stringify(income)); console.log('Spent:', JSON.stringify(spent)); console.log(invLog.join('\n'));
console.log('Wishes made:', JSON.stringify(G.wishesCount()), ' little makes:', Object.keys(C.makes).map(k => k + ' ' + G.makesCount(k).done + '/' + G.makesCount(k).total).join(', '));
if (process.env.SAVE) G.save(), fs.writeFileSync(process.env.SAVE, JSON.stringify(store));   // SAVE=file: the save at the end, to load in a browser
console.log('\nFinal: green home', G.s.tiles['0,0'].green, 'tiles', Object.keys(G.s.tiles).length, 'neighbours', G.settled().length, 'festival', G.s.festival.stage);
if (G.s.tiles['0,1'] && G.s.tiles['0,1'].kind === 'garden') console.log('Garden chain:', G.healSteps('0,1').map((st, i) => st.id + (G.healStepDone('0,1', i) ? ' done' : '')).join(', '));   // round thirteen: shows the garden-to-be got to its end
