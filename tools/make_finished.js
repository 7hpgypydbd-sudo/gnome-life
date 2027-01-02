// Makes finished.json: the sandbox's "Finished village" button (v119), the whole valley green after the pretend player's 60 days,
// so the forest-look trial's full wood (and the heaviest view for the phone) can be seen at once. Usage: node tools/make_finished.js
const { execFileSync } = require('child_process'), fs = require('fs'), path = require('path');
const REPO = path.join(__dirname, '..'), tmp = path.join(require('os').tmpdir(), 'finished-store.json');
execFileSync('node', [path.join(__dirname, 'progression_sim.js'), '3', '60'], { env: { ...process.env, TZ: 'Australia/Sydney', START: '2026-10-21T08:00:00', NOLEGS: '1', NEXT: '1', TOBIAS: '1', QUIET: '1', SAVE: tmp }, stdio: 'ignore' });
const s = JSON.parse(JSON.parse(fs.readFileSync(tmp, 'utf8'))['gnomelife.save']);
for (const f of Object.values(s.village.folk)) for (const k of ['wagon', 'cart']) if (f[k]) f[k].seen = true;   // the sandbox's own next ring: Mabel's wagon and Tobias's cart, already arrived
const atLeast = { twig: 20, stone: 20, moss: 20, water: 20, seed: 20, acorn: 10, berry: 10, feather: 6, light: 12 };
for (const [k, n] of Object.entries(atLeast)) s.inv[k] = Math.max(s.inv[k] || 0, n);
fs.writeFileSync(path.join(REPO, 'finished.json'), JSON.stringify(s));
console.log('finished.json written: day', s.days.length, 'patches', Object.keys(s.tiles).length);
