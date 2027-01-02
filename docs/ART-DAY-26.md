# Art day 26 (Monday 4 January 2027): painted land, the creek, Tobias

Pack only: nothing painted yet. Two tools this time:

- **ChatGPT** (Bryce, from his phone, with his own subscription): Tobias's set, the character scenes. Copy page: see the thread. Prompts in `art-day-26/chatgpt/prompts/`, pictures to attach in `art-day-26/chatgpt/`.
- **Gemini** (the usual Mac art day, skill `nano-banana-art`): land and creek pieces that must match our ground and angle. Prompts in `art-day-26/prompts/`, the picture to attach with each in `art-day-26/refs/` (our own sprites on magenta, with Wendel at game scale, about 120 px). Upload the ref at about 600 px wide so the gnome stays readable (the skill's usual 210 px is too small for these wide sheets).

Each list is in order of usefulness, so if a daily limit comes, the best pieces are already done. G01-G05 (banks, mound, sandstone) must come first: Bryce wants the forest look in his real garden once they are in (2027-01-02). Every painting hides a snail. Source list: `/mnt/project-files/valley-shape/ART-DAY-LIST.md` (item numbers below are from it).

Stand-in check before this art day (`node tools/standin_check.js`, 2027-01-02): 469 slots, only `make-bed2` and `make-mousedoor` empty, both on purpose. The code-drawn pieces this day replaces: seed balls (`HEAL_DRAW` `dots`/`balls`) and the second bed's rails and rows (G06, G07). When they land, delete those code stand-ins in the same change (PLAN section 1).

## ChatGPT (Bryce pastes, one at a time)

| # | picture | list item | status | attach |
|---|---|---|---|---|
| A1 | Timber cart arriving | 12 | Chosen (Tobias idea A) | A1-match-this-cart-style.png, A2-this-is-tobias.png |
| A2 | The cart parked (his timber pile) | 13 | Chosen (Tobias idea A) | A3-parked-like-this.png |
| A3 | Story picture with the cart (optional) | 17 | optional | A4-story-picture-to-redo.png |
| B1 | The felled log, before it's a home | 14 | Chosen (Tobias idea A) | B1-this-is-his-log-home.png, A1-match-this-cart-style.png |
| B2 | The log with its doorway sawn | 15 | Chosen (Tobias idea A) | same chat |
| B3 | Old gum stump with a new shoot | 16 | Chosen (Tobias idea A) | B2-stump-and-gum-shoot.png |
| D1 | "To be continued" card (not chosen yet) | 11 | NOT CHOSEN YET | D1-card-today.jpg, D2-storybook-style.png |
| E1 | Rowan pulled by the twig | Fernsby A1 | Chosen (Fernsby idea A) | E1-the-fernsby-family.png |
| E2 | The family on the move | Fernsby A2 | Chosen (Fernsby idea A) | same chat |
| E3 | The old red gum over their root home | Fernsby A3 | Chosen (Fernsby idea A) | E2-their-root-home.png |
| E4 | Their well, half built | Fernsby A4 | Chosen (Fernsby idea A) | E3-their-finished-well.png |
| E5 | The twig in the damp ground | Fernsby A5 | Chosen (Fernsby idea A) | same chat |
| E6 | Ivy in her work apron (optional) | Fernsby A6 | optional | E1-the-fernsby-family.png |

Chat 1 = A1, A2, A3 in one chat. Chat 2 = B1, B2, B3 in one chat. Chat 3 = D1. Chat 4 = E1-E6, the Fernsbys' idea A, Follow the twig (CHOSEN by Bryce 2027-01-02, E6 optional; from thread Plan the Fernsby family's arrival, /mnt/project-files/fernsby-arrival/FERNSBY-IDEAS.md). A1 is the prompt already given to Bryce in the project chat, unchanged.

## Gemini (Mac art day)

| # | picture | list item | status | attach |
|---|---|---|---|---|
| G01 | Grassy bank, long strip | 1 | Chosen (painted land) | G01-ref.png |
| G02 | Grassy bank, corners and end | 2 | Chosen (painted land) | same chat as G01 |
| G03 | Low grassy mound behind a home | 3 | Chosen (painted land) | G03-ref.png |
| G04 | Sandstone outcrop, large | 4 | Chosen (painted land) | G04-ref.png |
| G05 | Sandstone outcrops, small (three) | 5 | Chosen (painted land) | same chat as G04 |
| G06 | Seed balls (four) | 7 | Month one: replaces a code stand-in | G06-ref.png |
| G07 | Second bed fence and crop rows | 8 | Month one: replaces a code stand-in | G07-ref.png |
| G08 | Bottlebrush, three sizes | 18 | Chosen (creek behind the house) | G08-ref.png |
| G09 | Creek pool at the bend | 19 | Chosen (creek behind the house) | G09-ref.png |
| G10 | Wet-meadow clumps (four) | 20 | Chosen (creek behind the house) | G10-ref.png |
| G11 | Creek bank with a rocky edge | 6 | Chosen (banks and rocks; the creek wants it) | G11-ref.png |
| G12 | Watering-can badge | 10 | NOT CHOSEN YET (nice to have) | G12-ref.png |
| G13 | Paper daisies: four clumps and a drift | 21 | Chosen (old track daisy bank, 2027-01-02) | G13-ref.png |
| G14 | Old banksia tree | 22 | NOT CHOSEN YET (landmark below the garden) | G14-ref.png |
| G15 | Golden wattle in full flower | new | Chosen (wattle grove, 2027-01-02) | G15-ref.png |

Style line S (already inside every Gemini prompt): storybook ink and watercolour (Rackham, Dulac, Secret World of the Gnomes), never clay or toy, the isometric three-quarter angle, flat magenta #FF00FF, nothing glows, no text, don't paint the sample pieces.

## Not on this art day
- Old loggers' planks (item 9): not needed since v123.
- Settled homes and open-grass fill: built from paintings we already have (v124).

## After painting
**Save to Drive first (Bryce's rule, 2027-01-02; PLAN section 6).** Every full-size painting from today goes to Google Drive, folder Gnome Life, `New art/Art day 26` (ChatGPT ones too); tries Bryce didn't keep go in `New art/Art day 26/Rejected`; the refs we attached are already in `Reference pictures/Art day 26`. Upload as image files (`disableConversionToGoogleType: true`); anything over about 7 MB goes up through the Drive web page on the Mac. Only the cut sprites go into the repo. Work on the Mac only in `/Users/Talisman/Claude/gnome-life/` (move new `Gemini_Generated_Image_*` files out of Downloads straight away; never touch the old gnome copy in Downloads). At the end, compare the Mac folder with Drive (names, count, sizes), tell Bryce what arrived, and ASK him before deleting any Mac copy. Also bring up the old art only the Mac has (list in `/mnt/project-files/drive-art/DRIVE-ART-LIST.md`, "Still to copy from the Mac").

Cut with a `cut_day26.py` in this folder (magenta key as in the skill), put cuts in `art-day-26/cut/` (`git add -f`: `.gitignore` skips cut folders), show Bryce a gallery, then wire: land pieces in the forest look (thread "Redraw the valley as one landscape"), creek pieces in `HEAL_LOOK.creek` (thread "Design the next patches to open"), Tobias's set in a sandbox-only build like Mabel's v122. Suggested names: `land-bank`, `land-bank-out/-in/-end`, `land-mound`, `land-sandstone`, `land-sandstone-shelf/-pair/-lean`, `seedball-1..4`, `bed2-fence`, `bed2-fence-corner`, `bed2-row-lettuce/-carrot`, `bottlebrush-1..3`, `creek-pool`, `wet-billy/-flax/-buttercup/-rush`, `creek-bank-rocky`, `tobias-cart-arrive`, `tobias-cart-parked`, `tobias-log-1` (bare), `tobias-log-2` (doorway), `tobias-stump-shoot`.

## The prompts

### Chat 1: Tobias on his cart
Start a new ChatGPT chat. Do these three in the same chat, so it remembers the cart.

**A1. Timber cart arriving.** New chat. Attach both pictures, in this order.

```
Make one new picture for my cosy gnome game, matching the two pictures I attached.

Picture 1 shows the style, the angle and the two carter mice. Picture 2 is Tobias the carpenter.

Paint the same two mice, in the same harness, pulling a low, open four-wheeled timber cart. The cart faces right, at the same angle and size as the wagon in picture 1. It is loaded with a neat stack of sawn boards tied down with rope. Tobias sits on top of the boards with his wooden toolbox beside him, singing loudly and happily with his mouth open.

Keep Tobias the same as picture 2: soft blue pointed hat, brown beard, blue shirt, leather apron full of tools, cream boots. Hide one tiny snail somewhere on the timber.

Style: an old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours. Not glossy, not 3D, not cartoonish.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole cart, wheels and mice, with nothing cropped.
```

**A2. The cart parked (his timber pile).** Same chat. Attach this picture.

```
Lovely. Now paint the same timber cart again, parked for good, the way the wagon in the picture I've attached is parked.

The mice and Tobias are gone. The cart is unhitched, with its shafts resting on a small log. It is half unloaded: fewer boards on the cart, and a short, neat stack of boards on the ground beside it, with the rope coiled on top. It will be the carpenter's timber pile.

Same angle (facing right), same size and same style as your last picture. Hide one tiny snail on the boards.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

**A3. Story picture with the cart (optional).** Same chat. Attach this picture. Optional: only if there's time.

```
Now repaint the storybook picture I've attached as a new picture, the same size and shape (wide). Keep the gum-tree clearing and Tobias's log home with its green door. Add your timber cart on the left, with the two mice still in harness, resting, and Tobias climbing down with his toolbox and waving hello.

Soft morning light. Same storybook style, fine brown ink and soft watercolour. Hide one tiny snail.

This one is a full scene: fill the picture edge to edge. No magenta, no border and no words.
```

### Chat 2: Tobias's log home
Start another new chat. Do these three in the same chat.

**B1. The felled log, before it's a home.** New chat. Attach both pictures, in this order.

```
Make one new picture for my cosy gnome game, matching the two pictures I attached.

Picture 1 is Tobias the carpenter's log home. Picture 2 shows the style.

Paint the SAME log as picture 1 (same shape, size, bark, moss and angle), but from before it was a home. There is no door, no window, no chimney, no step and no fern on top. The end facing us is a plain, old, grey saw cut showing the tree rings, with rough axe marks beside it where loggers cut the tree down long ago. The log lies among a few ferns and dry gum leaves. Hide one tiny snail on the bark.

Style: an old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours. Not glossy, not 3D, not cartoonish.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

**B2. The log with its doorway sawn.** Same chat. Nothing to attach.

```
Now paint the same log again, one step later. A round doorway has just been sawn into the cut end: dark inside, no door yet, fresh pale wood round its edge. A long two-handed crosscut saw leans against the log, and a little pile of sawdust sits on the ground below the doorway.

Same angle, size and style as your last picture. Hide one tiny snail.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

**B3. Old gum stump with a new shoot.** Same chat. Attach this picture.

```
Now a different picture in the same style and angle: a wide, old, sawn-off gum tree stump like the big one I've attached, grey and weathered, with tree rings on its flat top and a few cracks. ONE fresh young gum shoot, with reddish-green new leaves like the little seedling I've attached, grows out of its side. It sits on a small patch of earth and leaf litter. It's about as tall as the log is high. Hide one tiny snail.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

### Chat 3: the "To be continued" card
Not chosen yet. Only if you like the idea and there's time. New chat.

**D1. "To be continued" card (not chosen yet).** New chat. Attach both pictures, in this order.

```
Make one new wide picture for the end card of my cosy gnome game. Picture 1 is the card as it looks today. Picture 2 shows the storybook style.

Paint a whole little valley seen from above at a gentle angle, drawn only in soft grey pencil on old cream paper, except for the middle: a tree-stump house with a round door, a small vegetable garden and a little pond, painted in soft watercolour. Far off on a pencil hill at dusk there is one tiny lantern, a small warm dot of colour (not a glowing effect). Hide one tiny snail.

Fine brown ink and soft watercolour, muted earthy colours, not glossy, not 3D, not cartoonish. Landscape, filling the picture edge to edge. No border and no words.
```

### Chat 4: the Fernsby family
You picked idea A, "Follow the twig". Start a new chat and do them all in it.

**E1. Rowan pulled by the twig.** New chat. Attach this picture.

```
Make one new picture for my cosy gnome game, matching the gnome family in the picture I attached (the same people, the same size, the same style).

Paint only Rowan, the father (green pointed hat, red-brown beard, orange-brown coat). He is leaning right back with his heels dug in, holding a forked hazel twig in both hands, and the twig is tugging him forward as if it has a mind of its own. Side view, facing right. Surprised but delighted face. Hide one tiny snail on his boot.

Style: an old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours. Not glossy, not 3D, not cartoonish. Seen from above at a gentle three-quarter angle, like the pictures I attached.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

**E2. The family on the move.** Same chat. Nothing to attach.

```
Now paint the rest of the family, facing right, as one group, the same size as before. Ivy (blue hat, dark plaits) walks with a big pack on her back, a pick over her shoulder and a coil of rope. The twins run ahead: Posy (yellow hat, purple dress) and Pip (pink-red hat, green tunic), and one of them holds a little frog up high. Happy, bustling, on an adventure. Hide one tiny snail on the pack.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

**E3. The old red gum over their root home.** Same chat. Attach this picture.

```
Now paint the whole tree that grows above the root home in the picture I've attached: a huge, old, twisted Australian river red gum with a hollow heart and pale, peeling bark, with a wide, open crown of grey-green leaves. At its foot, paint the roots and the round door exactly as in the attached picture, so the tree and the home are one picture. Hide one tiny snail on the bark.

Style: an old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours. Not glossy, not 3D, not cartoonish. Seen from above at a gentle three-quarter angle, like the pictures I attached.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

**E4. Their well, half built.** Same chat. Attach this picture.

```
Now paint the well in the picture I've attached while it is being built: the same stone ring, only half as high, with no roof yet. A bucket hangs on a rope from a plain wooden crossbar, there is a small pile of flat stones beside it, and a pick leans against the ring. No gnomes. Same angle and style. Hide one tiny snail on a stone.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

**E5. The twig in the damp ground.** Same chat. Nothing to attach.

```
Now a small picture: Rowan's forked hazel twig pushed upright into a round, damp, dark patch of earth, with a few tiny wet glints and a little moss at the edge. This marks where the well will go. Same angle and style. Hide one tiny snail.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

**E6. Ivy in her work apron (optional).** Same chat. Optional.

```
Last one: repaint Ivy from the family picture, standing the same way and the same size, but dressed for building: a sturdy leather work apron over her dress, sleeves rolled up, holding a stone hammer. Keep her blue hat, dark plaits and kind face. Hide one tiny snail.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped.
```

### Gemini

**G01. Grassy bank, long strip** (Chosen (painted land)). Attach: G01-ref.png.

```
Generate an image: A wide 16:9 game picture of ONE long, low grassy bank, a gentle step in the land in an Australian bush clearing, running from the upper left to the lower right across the whole picture at the isometric angle. The top edge is soft green grass that curls over the lip; the face below shows a little brown earth, fine roots and small stones, with tufts of native grass, clover and a few tiny white and yellow wildflowers. It is about as high as the gnome's shoulder in the attached picture, so it is very long and quite short. Both ends fade softly into nothing, so copies can join end to end along a line. Gentle, rounded, never a cliff. Hide one tiny snail on the grass at the top. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G02. Grassy bank, corners and end** (Chosen (painted land)). Attach: nothing, same chat as G01.

```
Generate an image: Now paint three more pieces of the SAME grassy bank as your last picture (same colours, same height, same grass, earth and stones), on the same flat magenta background, well apart in one row: 1) an outward corner, where the bank turns a right angle, bulging towards us; 2) an inward corner, where it turns the other way; 3) a rounded end, where the bank sinks gently back into flat grass. Hide one tiny snail on one piece. Same angle and style as before, no text.
```

**G03. Low grassy mound behind a home** (Chosen (painted land)). Attach: G03-ref.png.

```
Generate an image: A wide 16:9 game picture of ONE broad, low, rounded rise of grassy ground, about twice as tall as the gnome in the attached picture and three times as wide as it is tall. A soft crown of green grass, a few ferns and one small golden wattle bush on its left shoulder, little clumps of clover, the front face gently shaded. It is land, not a house: no door, no window, no hole, no burrow. Its edge melts softly into grass at the bottom all round, so it can sit behind a gnome home like a sheltering knoll. Hide one tiny snail in the grass. Only this one mound, centred, with lots of magenta around it. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G04. Sandstone outcrop, large** (Chosen (painted land)). Attach: G04-ref.png.

```
Generate an image: A wide 16:9 game picture of ONE large weathered Australian sandstone outcrop: honey-grey and warm buff rock with soft horizontal layered bands, rounded worn edges, patches of pale lichen and green moss, a small fern and a tuft of native grass growing from its cracks, moss and fallen gum leaves at its foot. It is about twice as tall as the gnome in the attached picture and wider than it is tall. It sits on a small patch of earth whose edge is crisply outlined in ink. Hide one tiny snail in a crack. Only this one rock, centred, with lots of magenta around it. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G05. Sandstone outcrops, small (three)** (Chosen (painted land)). Attach: nothing, same chat as G04.

```
Generate an image: Now paint three smaller pieces of the SAME sandstone as your last picture (same honey-grey layered rock, lichen and moss), on the same flat magenta background, well apart in one row: 1) a low flat shelf of rock a gnome could sit on, knee-high; 2) a pair of rounded boulders side by side; 3) a single leaning stone with a tiny snail on top. Each sits on a small patch of earth outlined in ink. Same angle and style as before, no text.
```

**G06. Seed balls (four)** (Month one: replaces a code stand-in). Attach: G06-ref.png.

```
Generate an image: A wide 16:9 game sprite sheet of FOUR small seed balls in a row, with lots of magenta space between them. Each is a rough, round ball of dark brown earth and clay about the size of the gnome's hand in the attached picture, with a few seeds showing (grass seed, a wattle seed, a flower seed), a little straw, and one ball has a tiny green sprout poking out. Each is a slightly different size and shape. Paint them large enough to fill the picture's height. Hide one tiny snail beside one of the balls. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G07. Second bed fence and crop rows** (Month one: replaces a code stand-in). Attach: G07-ref.png.

```
Generate an image: A wide 16:9 game sprite sheet on magenta with FOUR separate pieces, well apart, all matching the attached seed bed and woven fence exactly. 1) A straight length of low woven hazel-stick fence (upright pegs with thin bendy sticks woven between), running upper left to lower right at the isometric angle, only knee-high on a gnome. 2) A corner of the same low woven fence, where two lengths meet at a right angle. 3) A short row of young lettuce seedlings in a strip of dark raked earth, running upper left to lower right. 4) A short row of young carrot seedlings (feathery tops) in the same dark earth. Hide one tiny snail on the fence. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G08. Bottlebrush, three sizes** (Chosen (creek behind the house)). Attach: G08-ref.png.

```
Generate an image: A wide 16:9 game sprite sheet of THREE stages of the SAME Australian red bottlebrush (callistemon), in one row from left to right, with lots of magenta space between them, matching the attached bottlebrush exactly. 1) A little seedling inside a guard of four tied sticks, like the attached stick guard, knee-high on the gnome. 2) A young bushy shrub about as tall as the gnome, with its first two or three red brush flowers. 3) A big old flowering bottlebrush, taller than two gnomes, covered in crimson brushes, leaning out to the right as if over water, with one eastern rosella (red, yellow and blue parrot) perched on a branch. Each stands on a small patch of earth. Hide one tiny snail on a branch. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G09. Creek pool at the bend** (Chosen (creek behind the house)). Attach: G09-ref.png.

```
Generate an image: A wide 16:9 game picture of ONE small, still creek pool, a stone-edged pool the size of a big puddle that has opened off a little creek at a bend. The pool is oval, lying along the upper-left to lower-right line like the attached creek, with clear shallow water showing a few pebbles, two water-lily pads, rounded mossy stones round most of its edge, a few reeds and a clump of rushes at one end, a flat stepping stone at the water's edge. The side where the creek joins is open (no stones) and fades out softly, so it can be laid against the creek. Water is soft watercolour blue-green, not shiny. Hide one tiny snail on a stone. No gnomes, no animals. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G10. Wet-meadow clumps (four)** (Chosen (creek behind the house)). Attach: G10-ref.png.

```
Generate an image: A wide 16:9 game sprite sheet of FOUR separate clumps of Australian wet-meadow plants in one row, with lots of magenta space between them, each about knee to waist high on the gnome in the attached picture: 1) billy buttons (round golden ball flowers on thin stems); 2) blue flax lily (strappy leaves with small blue star flowers); 3) creek buttercups (low glossy leaves with bright yellow cup flowers); 4) a tussock of green rushes. Each clump sits on a small patch of damp dark earth. Hide one tiny snail in one clump. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G11. Creek bank with a rocky edge** (Chosen (banks and rocks; the creek wants it)). Attach: G11-ref.png.

```
Generate an image: A wide 16:9 game picture of ONE short stretch of steeper creek bank, running from the upper left to the lower right at the same angle as the attached creek: grass on top, then a face of brown earth and roots stepping down over flat grey stones and pebbles to where water would be. Do not paint any water: the bottom edge stops at the wet stones and fades softly. A few reeds and a fern grow from the bank. Both ends fade out softly so it can repeat. It is about shoulder-high on the gnome. Hide one tiny snail on a stone. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G12. Watering-can badge** (NOT CHOSEN YET (nice to have)). Attach: G12-ref.png.

```
Generate an image: A square game icon of ONE small, battered old tin watering can, the same can the gnome carries in the attached picture: dull grey tin with a few dents, a long spout with a rose, a curved handle, a drip of water on the spout. Seen at a slight three-quarter angle, filling most of the picture. Hide one tiny snail on its side. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G13. Paper daisies: four clumps and a drift** (Chosen (old track daisy bank, 2027-01-02)). Attach: G13-ref.png.

```
Generate an image: A wide 16:9 game sprite sheet of Australian paper daisies (everlasting daisies), with lots of magenta space between the pieces: FOUR separate clumps in a row along the top (one white, one golden yellow, one pink, one mixed), each papery flowers on thin stems among silver-green leaves, knee to waist high on the gnome in the attached picture; and along the bottom ONE wide, low drift of all three colours mixed, several times wider than it is tall, with both ends fading softly so it can carpet a bank. Each sits on a little patch of earth. A bee on one flower. Hide one tiny snail among the daisies. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G14. Old banksia tree** (NOT CHOSEN YET (landmark below the garden)). Attach: G14-ref.png.

```
Generate an image: A tall game picture of ONE big old Australian banksia tree, about three times as tall as the gnome in the attached picture, with a gnarled, knobbly grey trunk, stiff saw-toothed leaves, fat golden-yellow flower spikes and old grey seed cones with open 'mouths', matching the attached gum tree's ink and watercolour. It stands on a small patch of earth with a few fallen cones and leaves. No birds. Hide one tiny snail on the trunk. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```

**G15. Golden wattle in full flower** (Chosen (wattle grove, 2027-01-02)). Attach: G15-ref.png.

```
Generate an image: A tall game picture of ONE young golden wattle tree (Acacia pycnantha) in full flower, about twice as tall as the gnome in the attached picture: a slim grey trunk that splits into a few branches, long curved blue-green leaves, and covered all over in fluffy golden ball flowers, so it reads as gold from across a valley (much more gold than the attached wattle bush). A few fallen gold puffs on the small patch of earth at its foot. Hide one tiny snail on the trunk. Style: a golden-age fairy-tale storybook illustration (Arthur Rackham, Edmund Dulac, the Secret World of the Gnomes book): fine ink linework with soft watercolour washes, muted earthy colours, matching the attached picture exactly. Never clay, never toy-like, never glossy or 3D. Seen from above at the same high three-quarter angle as the attached picture (ground lines run at about 30 degrees, like a classic isometric game). On a perfectly flat, solid, fully saturated bright magenta (#FF00FF) background with no texture, no floor and no shadow on the background. Nothing glows. No text. Do NOT paint the gnome or any other piece from the attached picture: they are only a style and size sample.
```
