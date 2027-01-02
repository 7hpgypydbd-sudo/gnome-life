ST = "Style: an old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours. Not glossy, not 3D, not cartoonish."
BG = "Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped."
CHATS = [
 ("Chat 1: Tobias on his cart", "Start a new ChatGPT chat. Do these three in the same chat, so it remembers the cart.", [
  ("A1", "Timber cart arriving", True, ["A1-match-this-cart-style.png","A2-this-is-tobias.png"], "New chat. Attach both pictures, in this order.",
"""Make one new picture for my cosy gnome game, matching the two pictures I attached.

Picture 1 shows the style, the angle and the two carter mice. Picture 2 is Tobias the carpenter.

Paint the same two mice, in the same harness, pulling a low, open four-wheeled timber cart. The cart faces right, at the same angle and size as the wagon in picture 1. It is loaded with a neat stack of sawn boards tied down with rope. Tobias sits on top of the boards with his wooden toolbox beside him, singing loudly and happily with his mouth open.

Keep Tobias the same as picture 2: soft blue pointed hat, brown beard, blue shirt, leather apron full of tools, cream boots. Hide one tiny snail somewhere on the timber.

Style: an old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours. Not glossy, not 3D, not cartoonish.

Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole cart, wheels and mice, with nothing cropped."""),
  ("A2", "The cart parked (his timber pile)", True, ["A3-parked-like-this.png"], "Same chat. Attach this picture.",
f"""Lovely. Now paint the same timber cart again, parked for good, the way the wagon in the picture I've attached is parked.

The mice and Tobias are gone. The cart is unhitched, with its shafts resting on a small log. It is half unloaded: fewer boards on the cart, and a short, neat stack of boards on the ground beside it, with the rope coiled on top. It will be the carpenter's timber pile.

Same angle (facing right), same size and same style as your last picture. Hide one tiny snail on the boards.

{BG}"""),
  ("A3", "Story picture with the cart (optional)", False, ["A4-story-picture-to-redo.png"], "Same chat. Attach this picture. Optional: only if there's time.",
"""Now repaint the storybook picture I've attached as a new picture, the same size and shape (wide). Keep the gum-tree clearing and Tobias's log home with its green door. Add your timber cart on the left, with the two mice still in harness, resting, and Tobias climbing down with his toolbox and waving hello.

Soft morning light. Same storybook style, fine brown ink and soft watercolour. Hide one tiny snail.

This one is a full scene: fill the picture edge to edge. No magenta, no border and no words."""),
 ]),
 ("Chat 2: Tobias's log home", "Start another new chat. Do these three in the same chat.", [
  ("B1", "The felled log, before it's a home", True, ["B1-this-is-his-log-home.png","A1-match-this-cart-style.png"], "New chat. Attach both pictures, in this order.",
f"""Make one new picture for my cosy gnome game, matching the two pictures I attached.

Picture 1 is Tobias the carpenter's log home. Picture 2 shows the style.

Paint the SAME log as picture 1 (same shape, size, bark, moss and angle), but from before it was a home. There is no door, no window, no chimney, no step and no fern on top. The end facing us is a plain, old, grey saw cut showing the tree rings, with rough axe marks beside it where loggers cut the tree down long ago. The log lies among a few ferns and dry gum leaves. Hide one tiny snail on the bark.

{ST}

{BG}"""),
  ("B2", "The log with its doorway sawn", True, [], "Same chat. Nothing to attach.",
f"""Now paint the same log again, one step later. A round doorway has just been sawn into the cut end: dark inside, no door yet, fresh pale wood round its edge. A long two-handed crosscut saw leans against the log, and a little pile of sawdust sits on the ground below the doorway.

Same angle, size and style as your last picture. Hide one tiny snail.

{BG}"""),
  ("B3", "Old gum stump with a new shoot", True, ["B2-stump-and-gum-shoot.png"], "Same chat. Attach this picture.",
f"""Now a different picture in the same style and angle: a wide, old, sawn-off gum tree stump like the big one I've attached, grey and weathered, with tree rings on its flat top and a few cracks. ONE fresh young gum shoot, with reddish-green new leaves like the little seedling I've attached, grows out of its side. It sits on a small patch of earth and leaf litter. It's about as tall as the log is high. Hide one tiny snail.

{BG}"""),
 ]),
 ("Chat 3: the \"To be continued\" card", "Not chosen yet. Only if you like the idea and there's time. New chat.", [
  ("D1", "\"To be continued\" card (not chosen yet)", False, ["D1-card-today.jpg","D2-storybook-style.png"], "New chat. Attach both pictures, in this order.",
"""Make one new wide picture for the end card of my cosy gnome game. Picture 1 is the card as it looks today. Picture 2 shows the storybook style.

Paint a whole little valley seen from above at a gentle angle, drawn only in soft grey pencil on old cream paper, except for the middle: a tree-stump house with a round door, a small vegetable garden and a little pond, painted in soft watercolour. Far off on a pencil hill at dusk there is one tiny lantern, a small warm dot of colour (not a glowing effect). Hide one tiny snail.

Fine brown ink and soft watercolour, muted earthy colours, not glossy, not 3D, not cartoonish. Landscape, filling the picture edge to edge. No border and no words."""),
 ]),
]
_FST = "Style: an old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours. Not glossy, not 3D, not cartoonish. Seen from above at a gentle three-quarter angle, like the pictures I attached."
CHATS.append(("Chat 4: the Fernsby family", "You picked idea A, \"Follow the twig\". Start a new chat and do them all in it.", [
 ("E1","Rowan pulled by the twig",True,["E1-the-fernsby-family.png"],"New chat. Attach this picture.",
f"""Make one new picture for my cosy gnome game, matching the gnome family in the picture I attached (the same people, the same size, the same style).

Paint only Rowan, the father (green pointed hat, red-brown beard, orange-brown coat). He is leaning right back with his heels dug in, holding a forked hazel twig in both hands, and the twig is tugging him forward as if it has a mind of its own. Side view, facing right. Surprised but delighted face. Hide one tiny snail on his boot.

{_FST}

{BG}"""),
 ("E2","The family on the move",True,[],"Same chat. Nothing to attach.",
f"""Now paint the rest of the family, facing right, as one group, the same size as before. Ivy (blue hat, dark plaits) walks with a big pack on her back, a pick over her shoulder and a coil of rope. The twins run ahead: Posy (yellow hat, purple dress) and Pip (pink-red hat, green tunic), and one of them holds a little frog up high. Happy, bustling, on an adventure. Hide one tiny snail on the pack.

{BG}"""),
 ("E3","The old red gum over their root home",True,["E2-their-root-home.png"],"Same chat. Attach this picture.",
f"""Now paint the whole tree that grows above the root home in the picture I've attached: a huge, old, twisted Australian river red gum with a hollow heart and pale, peeling bark, with a wide, open crown of grey-green leaves. At its foot, paint the roots and the round door exactly as in the attached picture, so the tree and the home are one picture. Hide one tiny snail on the bark.

{_FST}

{BG}"""),
 ("E4","Their well, half built",True,["E3-their-finished-well.png"],"Same chat. Attach this picture.",
f"""Now paint the well in the picture I've attached while it is being built: the same stone ring, only half as high, with no roof yet. A bucket hangs on a rope from a plain wooden crossbar, there is a small pile of flat stones beside it, and a pick leans against the ring. No gnomes. Same angle and style. Hide one tiny snail on a stone.

{BG}"""),
 ("E5","The twig in the damp ground",True,[],"Same chat. Nothing to attach.",
f"""Now a small picture: Rowan's forked hazel twig pushed upright into a round, damp, dark patch of earth, with a few tiny wet glints and a little moss at the edge. This marks where the well will go. Same angle and style. Hide one tiny snail.

{BG}"""),
 ("E6","Ivy in her work apron (optional)",False,["E1-the-fernsby-family.png"],"Same chat. Optional.",
f"""Last one: repaint Ivy from the family picture, standing the same way and the same size, but dressed for building: a sturdy leather work apron over her dress, sleeves rolled up, holding a stone hammer. Keep her blue hat, dark plaits and kind face. Hide one tiny snail.

{BG}"""),
]))
