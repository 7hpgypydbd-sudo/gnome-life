# The next patches to open (2027-01-02)

Thread "Design the next patches to open". Why: month one runs out after about 12 days of keen play because only the home yard, the garden and the old camp are finished (`/mnt/project-files/month-one-stuck-review/REVIEW.md`). This page designs the patches a player meets next, as parts of ONE valley (Bryce disliked a separate theme per patch, 2026-11-19), and says which one is built.

Everything here is our proposal. Bryce has not yet reacted to the drawn valley plan (`/mnt/project-files/tile-roadmap/valley-plan.jpg`). Opening a patch in his real garden needs his OK.

## The valley these patches sit in (the valley plan)
- **The creek is the backbone.** The row behind the house (y = -1) is one creek running right across, with a wet meadow on both banks and bottlebrush along it: a red-and-green thread you can follow across the whole valley. This also gives the valley a low line to sit in (it answers "flat", together with the painted banks on the Monday list).
- **The wood** comes back down the hill behind the creek (row y = -2) and wraps the left side (x = -2). That is the forest look's job (thread "Redraw the valley as one landscape").
- **Home, garden and camp** in the middle. **Neighbours** round them, each wearing a path to the stump house.
- **Open meadow** everywhere else, with two small copses.
- Each patch gets only ONE special thing, and it must be alive and colourful (Bryce turned down more loggers' leftovers as landmarks).

## Who you meet next (measured with the pretend player)
After page 3.5 the valley wakes round the finished patches: the old track below the camp (1,1), the cracked earth below the garden (0,2), the bare plain right of the camp (2,0) and the creek behind the camp (1,-1). When 1,-1 greens, the creek behind the house (0,-1) wakes.

| Patch | Today (old design) | In the valley plan | Its one special thing | Paintings |
|---|---|---|---|---|
| **Creek behind the camp and the house** (1,-1 and 0,-1) | dry creek: junk, stones, tiny code-drawn pond | the backbone: water, reeds, wet meadow, bottlebrush | **A pool at the bend behind the house with a bottlebrush thicket leaning over it, crimson rosellas in the flowers.** Seen from the bench. | stand-ins now; see list |
| Old track below the camp (1,1) | ruts and stepping stones | open meadow beside Mabel's and the travellers' path | **A bank of paper daisies** (everlastings, yellow, pink and white) where the ruts were | paper-daisy clumps |
| Cracked earth below the garden (0,2) | dead tree, wombat log | open meadow, edge of the lower-left copse | **A big old banksia with black cockatoos**, the wombat under it | banksia tree, cockatoos |
| Bare plain right of the camp (2,0) | Wendel's nursery trees | the start of a young copse | **A grove of golden wattle** from Hazel's seedlings (wattle paintings exist) | none new |

Leave to their own threads: Tobias's lot ("Plan Tobias the carpenter's arrival"), Mabel (camp), the forest look, settled homes.

## Built as a sandbox preview: the creek comes home
Recommended first because it is the backbone the rest hangs off, it sits right behind the house, and it needs the least new painting.
- Same jobs in the same order (old gardens keep their progress), reworded: **pull the dead branches out of the bed** (no loggers' junk), roll away the damming stones (kept for the pool), dig the channel through the slumped bank (now the painted `heal-slump`), plant reeds and rushes thick on both banks, set stones for the water to sing over (painted stones, no more code-drawn discs), **scoop out a pool at the bend** (edged with the stones from the bed), **plant bottlebrush by the water** (seed from Hazel's tin; knee-high, then taller than a gnome with the first red brushes, then rosellas), the kingfisher perch.
- **One new job at the end: sow the wet meadow** (billy buttons, blue lilies, creek buttercups; the rain spell helps). It comes up in three waves down to the water. More to do after the garden and camp, which is what month one lacks.
- Only the stretch behind the house (0,-1) has the big pool and the thicket; every other stretch has two bottlebrush shrubs and a small frog pool in a different spot, so the stretches don't look alike.
- Also fixed (ordinary ground, all gardens): the flat beige discs beside every greened creek. They were a sand sticker (`sprites/ground/water-10`) among the creek-bank stickers; it is out of the list now.
- Code: end of `content.js` ("the creek comes home", only when `window.SANDBOX`), `HEAL_LOOK.creek` sandbox block in index.html (`CREEK_POOL`), `only` / `not` on heal pieces (healPieces, healWork), `HEAL_PAINT.tree` draws `tree:'bottlebrush'` with `farm-bottlebrush` until its own painting lands.
- The forest look leaves the house-side bank clear for the pool (u -0.72 to -0.03, PR 162).
- Pictures: `/mnt/project-files/next-patches/`.

**To put it in the real garden (needs Bryce's yes):** drop the `window.SANDBOX` tests in content.js and index.html, add `'1,-1'` and `'0,-1'` to `C.finishLine.tiles`, and let 0,-1 wake with 1,-1 (today it waits until 1,-1 is green). Then replay from a fresh sandbox garden.

## Built as sandbox previews, part two (2027-01-02, v126)
Bryce asked to keep going; these are still our proposal until he reacts to the pictures (`4-daisy-bank.jpg`, `5-wattle-grove.jpg`).
- **Old track below the camp (1,1): the paper-daisy bank.** No paving (Bryce: "the track is just a line"). Fill the ruts; the stepping-stones job becomes **rake the packed track loose**; seed balls of paper daisies from Hazel's tin go all down the old line, so the track turns into a river of flowers; new last job **set a sitting stone among the daisies** (big enough for two), then native bees and butterflies. The big sweep is only on 1,1; the other track patches get a smaller scatter. Stand-ins: kit daisies, the garden's wildflower patch, primrose, the wildflower make.
- **Bare plain right of the camp (2,0): the golden wattle grove.** The same nursery jobs; on 2,0 every tree is a wattle (five instead of three), with young wattle bushes at knee-high and gold ones when they're tall. The other bare plains keep their gums (they sit in the wood). If a neighbour settles on 2,0, their home takes over as on every patch.
- **Cracked earth below the garden (0,2): banksia with black cockatoos.** Not built: it needs its banksia painting first (the yellow-tailed black cockatoo is already painted).
- Code: second sandbox block at the end of content.js; `DAISY_BANK` / `NURSERY_GROVE` block in index.html.

## Paintings still needed (for the Monday 4 January art day)
Stand-ins work now; these make it right. Bryce hasn't chosen these yet.
1. **Bottlebrush, three sizes** (seedling in a stick guard, knee-high, a big flowering shrub taller than two gnomes leaning out over water). Today's farm painting is small and blurs if drawn bigger.
2. **Creek pool at the bend**: a stone-edged pool that opens off the creek (the old dew-pond painting stands in, and it doesn't join the water).
3. **Wet-meadow clumps** (sheet of four): billy buttons, blue flax lily, creek buttercups, a tussock of rushes. Today: the farm primrose and indigo and the garden's wildflower patch.
4. **Paper daisies** (everlastings): a sheet of four clumps, white, gold, pink, and one wide drift.
5. **Golden wattle in full flower**, a young tree taller than two gnomes, gold all over (today's wattle tree is mostly green).
6. **Old banksia tree** with cones and yellow flower spikes, gnarled, the landmark for 0,2 (needed before it can be built).
Plus the rocky creek bank already on the valley thread's list (item 6).

## Fitting it all together (thread "Fit Mabel and new patches together", 2027-01-02)
Preview only: the real garden is unchanged until Bryce says yes. One switch, `finishLine.next.on` in content.js, turns on the next ring in the real garden (the creek 1,-1 and 0,-1, the daisy bank 1,1, the wattle grove 2,0, and Mabel). The sandbox always has it; with the sandbox test panel's finish line on, the sandbox plays exactly as the real garden would. The pretend player: `NEXT=1 LINE=1 node tools/progression_sim.js 4 30`.

**Order (measured, keen 4 visits / short 2 visits):** home and garden (to day 6 / 11); page 3.5 and the lantern, and the old track wakes because the lantern is on it (6 / 12); the camp greens, so the creek behind it wakes and Mabel's wagon comes in (7 / 13); her oven, three steps (7 / 13-14); the daisy bank greens, so the wattle grove wakes (8 / 15); the creek behind the camp greens, so the creek comes home (8 / 16); "To be continued" (16 / 35). Today's real garden: 13 / 25. Picture: `/mnt/project-files/fit-next-ring/month-one-order.png`.

**What was wrong and what changed:**
- Too much at once: three patches and Mabel inside one day. Now, inside the finish line, each patch that greens wakes ONE new patch, in the line's order (creek before wattle grove); the rest wait their turn (`flags.wake`, game.js `wakeNext`), and a waiting patch wakes anyway after a few days.
- Mabel arrived the same evening as page 3.5 ("by morning" in her own words) and straight on top of the toadstool mice's page. Now (`wagonReady`) she comes the next day at the earliest, once the stone circle is mended (camp at first green), never within two hours of a story page. Her arrival says "today it came the rest of the way up".
- The camp's six wish-list makes vanished when her wagon parked there (a home on a patch closes its list). A wagon shares the camp now.
- The "To be continued" card waits for her oven too (`lineDone` checks `finishLine.folk`), and its words no longer promise the lantern.
- Bug fixed (sandbox, since v122): at night, Mabel's wagon stopped the picture with an error (no window glow spot for a wagon).

**Still true after this:** a keen player has little new after about day 16 except crops, wheat and animal moments; a very keen player (every half hour) finishes on day 6. Bread piles up (no use for it until Clem's pantry). Only more finished places fix that. Short visits have no dead week any more.

**Tobias (idea A, "The mice come back"): BUILT as a sandbox preview (thread "Plan Tobias the carpenter's arrival", 2027-01-02).** The real garden is unchanged until Bryce says yes: `finishLine.tobias.on` in content.js (it needs `next.on` too, because Mabel comes first). The sandbox always has it. Pretend player: `NEXT=1 TOBIAS=1 LINE=1 node tools/progression_sim.js 4 30`.
- The felled gum lies on 2,1 from the moment that patch wakes (beside the stump it was cut from, with a new shoot). 2,1 heals with today's cracked-earth jobs until its own patch is designed.
- Once 2,1 is at first green and Mabel's oven is lit, a lantern shows far down the old track (Journal line). The next morning the carter mice bring the timber cart (`cartReady` / `cartArrives` in game.js; he lives there from then, no tent, no home job). The arrival plays as a scene (`cartSceneItems` in index.html), then his page "A cart on the old track".
- His home: three two-gnome steps on the log (roll it round to the sun, saw the round doorway, hang the green door; `building.steps`, like Mabel's oven). The door step ends with his "moved in" page. Then the workshop (two gnomes, 2 hours), and after that, planks.
- Every piece (log, stump, parked cart, workshop, trodden ground) is in `HEAL_LOOK.creature` with `tobias:` and `only:['2,1']`, so the layout tool moves them. `TOBIAS_AT` in index.html has the first spots.
- Stand-ins made in code for the five art day 26 paintings, under the pack's names: `tobias-cart-arrive` (640x389, same canvas and scale as mabel-wagon-arrive), `tobias-cart-parked` (520x318), `tobias-log-1` and `tobias-log-2` (380x252, same as home-tobias), `tobias-stump-shoot`. Drop the paintings in over them.
- Measured (keen 4 visits / short 2 visits): Tobias comes on day 11 / 21, his home and workshop are done by day 12-13 / 22, and "To be continued" moves to day 22 / 39 (it was 17 / 35). So he fills the quiet stretch after the creek comes home.
- Tool: `STOPWHEN='!!G.s.village.folk.tobias' STOPFILE=/tmp/x.json` saves the pretend player's garden the moment something happens (for preview pictures).
