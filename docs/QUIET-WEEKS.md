# The quiet weeks (2027-01-02, sandbox preview)

Thread "Liven up the quiet last weeks". Why: even with Mabel and the next patches (PR 169), a keen player (4 visits a day) finishes everything inside the finish line around day 16, and then has two weeks of only crops and animal visits. This makes those visits worth opening the game for without more land, chores, streaks or timers. **Sandbox only** until Bryce says yes (`CONTENT.quiet.on` in content.js).

## What it adds (all with paintings we already have)
1. **A walk together.** Once everything inside the line is done, on a quiet day (8 am to 6 pm, neither gnome on a job; little chores don't count) Wendel and Hazel stroll side by side to a place they healed, sit a while (about 2.5 minutes) and say two or three lines about it, then wander home. A new place every couple of days (`newGap`), old favourites in between. Places, in order: the old fire ring (or buns at Mabel's oven once it's built), the pond in the garden (once its chain is done), the creek, the pool at the bend (once healed), the old track, the young grove (only while 2,0 is still the nursery, not a neighbour's lot). The evening talk sometimes remembers the walk. Rule 0, moment number four. No animal drops in while they're out.
2. **Clover naps on their bench** while they're out (the painted `rabbit-nap`, if the rabbit is a friend). The oak goes see-through so you can see her. Tap her.
3. **The tawny frogmouth in the grown oak** (painted `frogmouth-branch`, never used before), after dark from three quiet days on. Tap the "branch": it blinks, and the frogmouth is met in the Journal. After that it's there about two nights in five.
4. **A carrot with legs** (painted `carrot-legs`, never used before): one carrot harvest from five quiet days on. A card, then it lives under "On the windowsill" in Little treasures.

## Measured (pretend player, with PR 169, `QUIET=1 NEXT=1 LINE=1 node tools/progression_sim.js 4 30`)
Keen, 4 visits a day, starting 4 January: the line is done on day 16. After that: a walk every day, and something new on days 17 (Mabel's), 19 (the pond, plus the frog song), 20 (frogmouth), 21 (creek), 23 (pool), 25 (old track, carrot with legs), 27 (young grove), plus the owl moving in on day 18. Before this build, days 17 to 30 had only the owl and the frog song. Two visits a day (8 am, 7 pm): the line is done about day 34, then the same pattern over the following ten days.

## Code
- content.js: `CONTENT.quiet` (places, words, frogmouth, carrot) at the end.
- game.js: `quietOn`, `qs` (save: `s.quiet`), `flags.quietAt` (set in storyTick when `lineDone()`), `walkPlaces`, `walkPick`, `walked`, `walkedToday`, `frogmouthTonight`, `findFrogmouth`, `carrotLegs` (called from `harvest`).
- index.html: the Rule 0 block gets a `walk` moment (`walkDue`, `walkSeat`, `walkLook`, `walkTalk`); `quietItems`/`napOn` (Clover), `frogmouthAt` (drawn with the grown oak), `quietTap`, `openCarrotLegs`. Test panel: "Start the quiet weeks now" and "A walk together now".
- tools/progression_sim.js: `QUIET=1` logs WALK / FIND / SEEN; `SANDBOX=1` plays the sandbox's own content.

## To put it in the real garden
Set `on: true` in `CONTENT.quiet`, then replay from a fresh sandbox garden. Pictures: `/mnt/project-files/quiet-weeks/`.

## Later, if Bryce likes it
- More walk places as new patches heal (the daisy bank, the banksia), each with its own two lines.
- A painted picture of the two of them sitting together off the bench (today: their own log and stump sitting loops, side by side).
- The wild visitors (kookaburra, echidna, kingfisher, Christmas beetle and more) are painted but have not been turned on since round six. That is month-two build 3 (held), so not pulled forward here.
