# Alive, not employed: three shared moments a day

Agreed with Bryce on 2027-01-01 (thread "Make Wendel and Hazel feel alive"): rule 0 in `docs/BRYCES-RULES.md`, and a plan for one small shared moment each morning, midday and evening. **Built and LIVE as v118 in the real garden and the sandbox (Bryce said yes 2027-01-01; `MOMENTS_ON` in `index.html` turns it off).**

> **Wendel and Hazel are alive, not employed.** The player always has something meaningful to do in working hours. The gnomes' time together matters as much as their jobs.

## What the game already has

| Already there | How it works now | The catch |
|---|---|---|
| A daily clock | Breakfast 7 to 8 am, supper 6 to 7 pm, evening sit 7 to 10:30 pm, bed 10:30 pm to 6 am (`routineFor` in `index.html`) | **Every one of these gives way to any job.** Tap a job at 7 am and there is no breakfast; in a busy garden they may never sit together. That is the "employed" feeling. |
| Eating | Each has a painted eating loop (bowl and spoon, `him-eat`, `her-eat`), at their own spot by the fire; one thing from the pantry each meal | They eat at separate spots and never look at each other. |
| The bench | Painted couple on their W+H bench (`sit-couple`, 4 frames: Wendel pointing at the sky with his pipe, leaning together, laughing with his arm round her, her head on his shoulder), plus solo sit loops; sometimes one sits in the day and the other may join | Lovely, but rare once there is work, because work always wins. |
| Inside the home | Tap the Gnomestead in the evening: they sit by the hearth in the painted room | Fine as it is. |
| Words | Each gnome has their own lines and "working" lines | Nobody ever talks **to each other**. No two-line exchanges anywhere. |
| Job clocks | Jobs run on the real clock, not on the gnome standing there | This is what makes the plan safe: a moment can play and **no job takes a second longer**. |

## The three moments

All three follow the same rules:
- **Once a day each, short, and never in the player's way.** The job clock keeps running, the Jobs list and makes stay open, and you can give a job in the middle of a moment (the gnome finishes their mouthful and goes).
- **No pop-ups, no camera moves** (rule 5). Just what you see, and at most one exchange of speech scraps, one voice at a time.
- **Miss it and nothing is lost.** No catch-up, no "you missed breakfast" message. It is there for whoever drops in.
- They happen in the real garden as well as the sandbox, with the same clock (rule 12: no day numbers in any line).

### 1. Morning: breakfast together
On the first visit of the morning (wake to 10 am), both gnomes sit down by the fire **side by side, facing each other**, and eat, for about a minute, even if a job is waiting. Then they stand, and off to work. One exchange, for example:
- Hazel: "More tea?" / Wendel: "Always. Is there honey?"
- Wendel: "I dreamt the oak was taller than the house." / Hazel: "Give it time, love."

Paintings: the existing eating loops, moved next to each other. **Nothing new needed.**

### 2. Midday: lunch brought over
Once around midday (11 am to 2 pm), whichever gnome finishes a job first (or is free) carries lunch over to the other one where they are working (Hazel walks with her basket; Wendel's carry painting is an armful of sticks, so he walks plainly for now), and they eat from their bowls together. They stand together for about half a minute, one exchange, and back to it. If both are busy all midday, it simply doesn't happen that day.
- "Lunch! You've been at that since breakfast." / "Have I? It's going well, though."
- "I brought the good bowl." / "We only have one good bowl."

Paintings: the existing carry and eating loops as stand-ins. **New art wanted later:** one gnome handing the other a cup (see below).

### 3. Evening: the sit together, and the day's talk
The first time you visit after supper (7 pm onward), **they sit on the bench together** for a few minutes even if a job waits: the first one there waits for the other, rather than sitting alone. Then, if there is work, the one with a job gets up and goes; otherwise they stay, as now. One exchange **about something that really happened today**, taken from what got finished (rule 2: words match the screen):
- Wendel: "You finished the fence today." / Hazel: "*We* finished the fence."
- Hazel: "The robin sat on the bed post all afternoon." / Wendel: "Keeping an eye on your beans."
- A quiet day: Hazel: "Nothing much happened today." / Wendel: "My favourite kind."

Once the Gnomestead has its hearth, some evenings this happens indoors instead (as now), and the exchange shows in the room when you tap the home.

Paintings: the painted couple on the bench already does this beautifully. **Nothing new needed.**

## Art

| Moment | Covered by existing paintings | New art (later) |
|---|---|---|
| Breakfast | Yes: `him-eat`, `her-eat` | A painted pair at breakfast by the fire, like the bench picture (optional: the eating loops already read well) |
| Midday lunch | Hazel's basket walk + eat loops | A pair handing over a bowl; a lunch-basket walk for Wendel |
| Evening sit | Yes: `sit-couple` (bench), the Gnomestead room | None |

**Hold all new character art until Bryce has approved Hazel's new look** (her face is being revised with ChatGPT). The first build uses only paintings we already have, so it can go ahead now. If her look changes, her existing eat, sit and couple loops get repainted with the rest of her anyway.

## Rules checked
0 (the point of it), 1 (each moment has a visible reason: a meal, a cup, the end of the day), 2 (the evening talk names only things that happened), 3 (the player's work never waits), 5 (one voice at a time, no pop-ups), 11 (Hazel warm and on his side, Wendel gentle, shared credit), 12 (no day numbers), 14 and 16 (breakfast is already a loved thing; this keeps it and grows it).

## Building it (for the chat that builds it)
- `routineFor` / `Gnome.pick` in `index.html`: add a once-a-day "moment" that may run while a job waits (unlike the current routine, which only runs with no job), with a short timer, then hand back to the job. Remember which moments happened today in the save.
- Breakfast spots: two seats by the fire facing each other (replace the two separate `RHYTHM` eat spots for the moment).
- Midday: reuse the carry walk to the other gnome's work spot, then the eat pose for a sip.
- Evening: first gnome on the bench waits (no solo `sit-him`/`sit-her`) until the other arrives, then `sit-couple` plays.
- Words: a new `together` list in `content.js` (`morning`, `midday`, `evening`), each entry two lines `[who, text]`, with the same `if` gates as the gnomes' own lines; evening picks from today's finished jobs and met animals first.
- Pretend player (`node tools/progression_sim.js 2 90`, and keen `HOURS=every:20:8:21`): confirm no job finishes later than before.

## As built (v118)
- Code: the "Rule 0" block in `index.html` (`MOMENT`, `momentTick`, `momentCheck`, `momentTalk`, `daysTalk`), hooked into `Gnome.pick` and `Gnome.update`; words in `C.together` (`content.js`). Once a day each, saved in `G.s.moments`.
- Breakfast seats `MOMENT_SEATS` are just in front of the fire (clear of the grown oak). Lunch: both walk to the open spot nearest the one working (four clear spots in the yard), a little apart; the free gnome (or the one on a little make) brings it; two story jobs at once: no lunch that day. Evening: first one to the bench waits standing, then the painted pair; 150 seconds, then the normal evening carries on.
- A new job, a chore, a visitor hello, bedtime or the room opening ends it at once. The play log records `moment:` lines.
- The grown oak (at `SAPLING_AT`) hid the bench and the couple on it, so while anyone sits on the bench (or the evening moment is on) the oak fades to see-through (`oakFadeNow`), and fills back in when they get up. Nothing is moved.
