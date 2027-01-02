exec(open('/tmp/ad26s/pdf.py').read().split("REFS=[")[0])
OUT='/mnt/project-files/art-day-26/chatgpt-cast-first/'
import os; os.makedirs(OUT,exist_ok=True)
H3=ParagraphStyle('h3',parent=H2,textColor=colors.HexColor('#8a3b1a'))
TAGL='<font color="#2f6b2f"><b>LOOKS</b></font>'; TAGI='<font color="#8a3b1a"><b>WHO ONLY</b></font>'; TAGO='<font color="#3b4f8a"><b>OBJECT</b></font>'
REFS=[
 (1,'H1-new-wendel.png',f'{TAGL} Reference 1. Wendel, approved. This sets the hat, the face and the paint style for every gnome. (His cream background is only paper.)'),
 (2,'H2-hazel-to-edit.png',f'{TAGL} Reference 2. Hazel: the picture to edit in Picture 1. Her body and clothes are right; only her head changes.'),
 (3,'A1-match-this-cart-style.png',f'{TAGO} Reference 3. Mabel\'s wagon and the two carter mice. Use it ONLY for the cart, the mice, the angle and the size. Not for how Mabel looks.'),
 (4,'C-mabel-who.png',f'{TAGI} Reference 4. Mabel the baker, old style.'),
 (5,'A2-this-is-tobias.png',f'{TAGI} Reference 5. Tobias the carpenter, old style.'),
 (6,'E1-the-fernsby-family.png',f'{TAGI} Reference 6. The Fernsby family, old style: Rowan, Ivy, Posy, Pip.'),
 (7,'C-pebbleworths-who.png',f'{TAGI} Reference 7. Bert and Mags Pebbleworth, the orchard keepers, old style.'),
 (8,'C-clem-who.png',f'{TAGI} Reference 8. Clem the beekeeper, old style.'),
 (9,'C-barnaby-who.png',f'{TAGI} Reference 9. Barnaby the miller, old style.'),
 (10,'C-nettle-who.png',f'{TAGI} Reference 10. Nettle the weaver, old style.'),
 (11,'C-juniper-who.png',f'{TAGI} Reference 11. Juniper the lamplighter, old style.'),
 (12,'A3-parked-like-this.png',f'{TAGO} Reference 12. Mabel\'s wagon parked for good (shafts resting on a log).'),
 (13,'B1-this-is-his-log-home.png',f'{TAGO} Reference 13. Tobias\'s finished log home.'),
 (14,'B2-stump-and-gum-shoot.png',f'{TAGO} Reference 14. An old stump, and a gum seedling (for the colour of new gum leaves).'),
 (15,'E2-their-root-home.png',f'{TAGO} Reference 15. The Fernsbys\' home under an old tree\'s roots.'),
 (16,'E3-their-finished-well.png',f'{TAGO} Reference 16. The Fernsbys\' finished well.'),
 (17,'H3-bench-today.png',f'{TAGI} Reference 17. Wendel and Hazel on their bench today (only for the "only if I ask" part).'),
 (18,'F1-flower-arch-today.png',f'{TAGO} Reference 18. The festival flower arch (only for "only if I ask").'),
 (19,'F2-portrait-style.png',f'{TAGO} Reference 19. How an animal portrait looks (only for "only if I ask").'),
]
BG="Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped."
NEWSTYLE="in exactly the same style as Reference 1 (Wendel) and the approved Hazel (Picture 1): the same soft, floppy felt hat that droops gently at the tip, the same simple, rounded storybook face and kind eyes, the same head-to-body proportions, fine brown ink lines and soft watercolour. Full body, front view, standing, nothing cropped."
HAZEL=("Hazel's new head","Reference 1 (Wendel) and Reference 2 (Hazel)",
"Edit Reference 2 (the woman on the magenta background). Change only her head, face, hair and neck. Keep her body, clothes, belt, tools, hands, boots, pose and the solid bright magenta background exactly the same. She is Hazel, a gnome woman in her mid 30s, the wife and equal of the bearded gnome in Reference 1. Draw her face in the same simple, rounded storybook style as his: a rounder face, a softer and slightly narrower jaw, a shorter neck, a small rounded nose, rosy cheeks, and warm eyes about the same size as his. Remove the forehead lines and the lines under her eyes. Keep only faint smile lines. Keep a few light freckles and a calm, capable smile. Make her head, without the hat, about as large compared with her body as his is. Keep the same soft green hat, sitting snugly on her head. Keep her chestnut hair in a loose low bun. No plaits and no collar. She must look like a grown woman, not a girl. Fine brown ink lines and soft watercolour, the same as Reference 1. Full body, front view, nothing cropped.")
CAST=[ # name, ref, who
 ("Mabel the baker",4,"Mabel Crumb, the village baker: a plump, rosy, motherly gnome woman in her fifties. Keep her WHEAT-GOLD hat (now floppy), cornflower-blue dress, cream apron with a dusting of flour, and the basket of fresh loaves in her arms."),
 ("Tobias the carpenter",5,"Tobias Burl, the carpenter: a stocky, cheerful gnome man in his forties. Soft blue hat, brown beard, blue shirt, leather apron full of tools (hammer, chisels, pencils), cream boots. He loves to sing."),
 ("Rowan Fernsby",6,"Rowan, the Fernsby father, a water-finder: a wiry, lively gnome man in his thirties. Green hat, red-brown beard, orange-brown coat, brown trousers and boots, holding a forked hazel twig."),
 ("Ivy Fernsby",6,"Ivy, the Fernsby mother, who will build their well: a strong, warm gnome woman in her thirties. Blue hat, long dark plaits, rose-pink dress with sleeves rolled up, sturdy boots."),
 ("Posy Fernsby",6,"Posy, one of the twins, about seven: a cheeky gnome girl. Yellow hat, purple dress, muddy knees and bare feet, a big grin."),
 ("Pip Fernsby",6,"Pip, the other twin, about seven: a curious gnome boy. Pink-red hat, green tunic, holding a little green frog in both hands."),
 ("Bert Pebbleworth",7,"Bert Pebbleworth, an orchard keeper: a kindly old gnome man. Lavender-blue hat, long white beard, green waistcoat over a cream shirt, brown trousers, leaning on a walking stick."),
 ("Mags Pebbleworth",7,"Mags Pebbleworth, Bert's wife, an orchard keeper: a sweet old gnome woman. Dusty-pink hat, white hair in a bun, lilac shawl, pale apron, holding a red apple."),
 ("Clem the beekeeper",8,"Clementine (Clem) Bramblewick, the beekeeper: a bright young gnome woman with ginger hair. Honey-yellow hat with a wide straw brim and a fine veil, yellow dress, holding a straw beehive skep."),
 ("Barnaby the miller",9,"Barnaby Thorne, the miller: a big, sturdy old gnome man. Rust-orange hat, white beard, green smock, boots, carrying a sack of grain on his arm."),
 ("Nettle the weaver",10,"Nettle Thimble, the weaver: a small, wise, thin old gnome woman. Plum-magenta hat, grey hair, teal dress with a tape measure round her neck, holding a ball of blue wool."),
 ("Juniper the lamplighter",11,"Juniper Wick, the lamplighter: a slight, quiet young gnome woman with dark hair. Purple hat, navy cloak, carrying a long pole over her shoulder hung with little jar lanterns (the lanterns unlit, no glow)."),
]
# scenes: picture numbers. Hazel=1, Mabel=2, Tobias=3, Rowan=4, Ivy=5, Posy=6, Pip=7 ... Juniper=13
P0=14
SC=[
 ("Tobias arrives on the timber cart","Picture 3 (the new Tobias) and Reference 3 (cart, mice and angle only)",
 "Paint the same two mice as Reference 3, in the same harness, pulling a low, open four-wheeled timber cart. The cart faces right, at the same angle and size as the wagon in Reference 3. It is loaded with a neat stack of sawn boards tied down with rope. Tobias, exactly as in Picture 3, sits on top of the boards with his wooden toolbox beside him, singing loudly and happily with his mouth open. Hide one tiny snail somewhere on the timber."),
 ("The cart parked, as his timber pile",f"Picture {P0} (the cart you made) and Reference 12",
 f"The same timber cart as Picture {P0}, parked for good the way the wagon in Reference 12 is parked. The mice and Tobias are gone. The cart is unhitched, with its shafts resting on a small log. It is half unloaded: fewer boards on the cart, and a short, neat stack of boards on the ground beside it, with the rope coiled on top. Same angle (facing right) and size. Hide one tiny snail on the boards."),
 ("The felled log, before it was a home","Reference 13",
 "The SAME log as Reference 13 (same shape, size, bark, moss and angle), but from before it was a home. No door, no window, no chimney, no step and no fern on top. The end facing us is a plain, old, grey saw cut showing the tree rings, with rough axe marks beside it where loggers cut the tree down long ago. The log lies among a few ferns and dry gum leaves. Hide one tiny snail on the bark."),
 ("The log with its doorway sawn",f"Picture {P0+2}",
 f"The same log as Picture {P0+2}, one step later. A round doorway has just been sawn into the cut end: dark inside, no door yet, fresh pale wood round its edge. A long two-handed crosscut saw leans against the log, and a little pile of sawdust sits below the doorway. Same angle and size. Hide one tiny snail."),
 ("An old gum stump with a new shoot","Reference 14",
 f"A wide, old, sawn-off gum tree stump like the big one in Reference 14, grey and weathered, with rings on its flat top and a few cracks. ONE fresh young gum shoot, with reddish-green new leaves like the seedling in Reference 14, grows out of its side. On a small patch of earth and leaf litter. About as tall as the log in Picture {P0+2} is high. Hide one tiny snail."),
 ("Rowan pulled along by his twig","Picture 4 (the new Rowan)",
 "Rowan exactly as in Picture 4, the same size. He is leaning right back with his heels dug in, holding his forked hazel twig in both hands, and the twig is tugging him forward as if it has a mind of its own. Side view, facing right. A surprised but delighted face. Hide one tiny snail on his boot."),
 ("The rest of the family on the move","Pictures 5, 6 and 7 (Ivy, Posy, Pip)",
 f"Ivy, Posy and Pip exactly as in Pictures 5, 6 and 7, facing right, as one group, the same size as Rowan in Picture {P0+5}. Ivy walks with a big pack on her back, a pick over her shoulder and a coil of rope. The twins run ahead, and Pip holds his little frog up high. Happy and bustling, off on an adventure. Hide one tiny snail on the pack."),
 ("The old red gum over their root home","Reference 15",
 "The whole tree that grows above the root home in Reference 15: a huge, old, twisted Australian river red gum with a hollow heart, pale peeling bark, and a wide, open crown of grey-green leaves. At its foot, paint the roots and the round door exactly as in Reference 15, so the tree and the home are one picture. No gnomes. Hide one tiny snail on the bark."),
 ("Their well, half built","Reference 16",
 "The well in Reference 16 while it's being built: the same stone ring, only half as high, with no roof yet. A bucket hangs on a rope from a plain wooden crossbar, there is a small pile of flat stones beside it, and a pick leans against the ring. No gnomes. Hide one tiny snail on a stone."),
 ("The twig in the damp ground",f"Picture {P0+5} (Rowan's twig)",
 "A small picture: Rowan's forked hazel twig pushed upright into a round, damp, dark patch of earth, with a few tiny wet glints and a little moss at the edge. It marks where the well will go. Hide one tiny snail."),
 ("A cup of tea at midday","Reference 1 (Wendel) and Picture 1 (Hazel)",
 "Wendel and Hazel standing together, facing each other at a gentle three-quarter angle, exactly as they look in Reference 1 and Picture 1. Hazel has walked over with lunch: she hands Wendel a steaming wooden cup of tea, a small cloth-covered basket on her other arm. Wendel takes the cup in both hands, grinning, a smudge of earth on his cheek from work. A warm, everyday moment between equals. Hide one tiny snail on the basket."),
]
EXTRA=[
 ("Breakfast together","Reference 1 and Picture 1","Wendel and Hazel sitting side by side on two low log stools, turned towards each other, eating porridge from wooden bowls. Between them a small ring of stones with a kettle on it (no flames and no glow). Hazel pours him more tea; he holds out his cup, laughing. Hide one tiny snail on a stool."),
 ("Wendel carrying the lunch basket","Reference 1","Wendel walking to the right, side view, carrying a small cloth-covered lunch basket in both hands, pleased with himself. Hide one tiny snail on the basket."),
 ("The bench, with the new cast","Reference 17, Reference 1 and Picture 1","Repaint Reference 17 (the same four moments side by side, the same bench with the carved W + H, the same poses and spacing), but with Wendel as in Reference 1 and Hazel as in Picture 1. Keep the hidden snail on the bench leg."),
 ("Ivy in a leather work apron",f"Picture 5","Ivy exactly as in Picture 5, dressed for building: a sturdy leather work apron over her dress and a stone hammer in her hand."),
 ("Tobias's story picture with the cart",f"Reference 13 and Picture {P0}","A wide storybook scene: a gum-tree clearing with Tobias's log home (Reference 13) on the right and the timber cart from Picture "+str(P0)+" on the left, the two mice resting in harness, and Tobias climbing down with his toolbox, waving hello. Soft morning light. Hide one tiny snail. <b>Fills the picture edge to edge: no magenta, no border, no words.</b>"),
 ("The \"To be continued\" card","","A wide picture: a whole little valley seen from above at a gentle angle, drawn only in soft grey pencil on old cream paper, except the middle: a tree-stump house with a round door, a small vegetable garden and a little pond, painted in soft watercolour. Far off on a pencil hill at dusk, one tiny lantern, a small warm dot of colour (no glow). Hide one tiny snail. <b>Fills edge to edge: no magenta, no border, no words.</b>"),
 ("The Old Fig, grown (festival, on hold)","Reference 3 for style","A huge old Australian fig tree, the oldest tree in the valley: massive buttress roots, curtains of hanging aerial roots, a broad dark-green crown, clusters of dark purple figs. A gnome would only reach the top of a buttress root. Daylight, nothing glowing. Hide one tiny snail on a root."),
 ("The Old Fig, tired (festival, on hold)","The grown fig","The same fig, exactly the same shape and size, from before the far bank healed: a thinner, paler canopy with gaps, no fruit, a few dry leaves on the ground. Still grand, just weary. Hide one tiny snail."),
 ("Hanging-root arch (festival, on hold)","Reference 18 and the grown fig","The flower arch from Reference 18, but woven between two of the fig's hanging aerial roots, the flowers and ribbons tied through them. Hide one tiny snail on a root."),
 ("Fig bird and its portrait (festival, on hold)","Reference 19","Two pieces, well apart: 1) a small Australian figbird (olive-green, red patch round the male's eye) on a twig, a tiny purple fig in its beak, as a small game sprite; 2) a square portrait of the same bird in the style of Reference 19. Hide one tiny snail in the portrait."),
 ("Fig seedlings and the carved heart (festival, on hold)","Reference 14 for the seedling","Three small pieces, well apart: 1) a fig seedling, ankle-high on a gnome; 2) a young fig as tall as a gnome, with its first little aerial root; 3) a small piece of fig bark with \"W + H\" carved inside a heart. Hide one tiny snail on one piece."),
]
def img(path, maxw, maxh):
    im=Image.open(path); w,h=im.size; s=min(maxw/w,maxh/h); return RLImage(path,w*s,h*s)
st=[]
st.append(Paragraph("Gnome Life: the new cast, then the scenes",H1))
st.append(Paragraph("<b>Hello ChatGPT.</b> I'm making a cosy storybook game about two gnomes, Wendel and Hazel, newlyweds regrowing a logged Australian bush clearing into a little village, and the neighbours who come to live there. I'm updating every gnome to a new look, with soft floppy hats. This document holds the style rules, the reference pictures and every picture I need, in order.",B))
st.append(Paragraph("How to work through it",H2))
for t in ["Make <b>one picture at a time</b>, in order. After each one, stop and wait for me to say OK or ask for a change. Then go on to the next.",
          "<b>Part 1 is the cast</b>, one gnome per picture. Each approved gnome is how that character looks in every later picture.",
          "<b>Part 2 is the scenes.</b> They must match the approved cast from Part 1 exactly.",
          "When a picture says \"Picture 3\", it means the picture you made for that number. Keep them all.",
          f"The references are labelled. {TAGL} pictures show how things should look now. {TAGI} pictures are old-style drawings that only tell you who a character is (their hat colour, clothes, trade, age and build): redraw them in the new style, don't copy their faces or hats. {TAGO} pictures are things (carts, homes, trees) to match closely.",
          f"<b>Stop after Picture {P0+len(SC)-1}.</b> Don't start the last part, \"Only if I ask\", unless I name a picture from it.",
          "Start with Picture 1 when I say go."]:
    st.append(Paragraph("• "+t,B))
st.append(Paragraph("Style rules for every picture",H2))
for t in ["An old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours, like Reference 1. Not glossy, not 3D, not cartoonish, never clay or toy-like.",
          "Every gnome wears the new soft, floppy felt hat that droops gently at the tip (never a stiff, tall, sharp cone) and has the same simple, rounded, kind face as Wendel.",
          "Gnomes are all the same scale: a grown gnome is as tall as Wendel; children come up to about a grown-up's chest.",
          "Scenes are seen from above at a gentle three-quarter angle, like Reference 3.",
          BG+" (Unless a picture says it fills edge to edge.)", "Nothing glows: no sparkles, no light effects.",
          "Every picture hides one tiny snail somewhere (it's a secret in the game)."]:
    st.append(Paragraph("• "+t,B))
st.append(PageBreak())
st.append(Paragraph("Reference pictures",H1))
cells=[[img(C+f,80*mm,52*mm),Paragraph(cap,SM)] for n,f,cap in REFS]
rows=[]
for i in range(0,len(cells),2):
    a=cells[i]; b=cells[i+1] if i+1<len(cells) else None
    rows.append([Table([[a[0]],[a[1]]],colWidths=[85*mm]), Table([[b[0]],[b[1]]],colWidths=[85*mm]) if b else ''])
t=Table(rows,colWidths=[88*mm,88*mm]); t.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BOTTOMPADDING',(0,0),(-1,-1),8)]))
st.append(t); st.append(PageBreak())
WAIT="Magenta background, one hidden snail. Then stop and wait for my OK."
def pic(n,title,match,text,tail=WAIT):
    return KeepTogether([Paragraph(f"Picture {n}. {title}",H2)]+([Paragraph(f"<b>Match:</b> {match}.",B)] if match else [])+[Paragraph(text,B),Paragraph(tail,B)])
st.append(Paragraph("Part 1: the cast",H1))
st.append(Paragraph("Wendel (Reference 1) is already approved. Hazel comes first, then the neighbours.",B))
a,b,c=HAZEL; st.append(pic(1,a,b,c,"<b>Stop after this one.</b> When I say \"Hazel approved\", that is how she looks from now on."))
for i,(name,ref,who) in enumerate(CAST,2):
    st.append(pic(i,name,f"the new style from Reference 1 and Picture 1; who they are from Reference {ref} ({TAGI})",f"Paint {who} Draw them {NEWSTYLE} Hide one tiny snail on them somewhere."))
st.append(Paragraph(f"Part 2: the scenes (Tobias, then the Fernsbys, then Wendel and Hazel)",H1))
for i,(a,b,c) in enumerate(SC,P0): st.append(pic(i,a,b,c))
st.append(Paragraph("That's everything for now. Thank you! Please stop here.",B))
st.append(PageBreak())
st.append(Paragraph("Only if I ask",H1))
st.append(Paragraph("<b>ChatGPT: don't make any of these unless I name one.</b> They're ideas I haven't chosen yet, or things on hold. Any gnome in them uses the approved new cast.",B))
for i,(a,b,c) in enumerate(EXTRA,1):
    st.append(KeepTogether([Paragraph(f"Extra {i}. {a}",H3)]+([Paragraph(f"<b>Match:</b> {b}.",B)] if b else [])+[Paragraph(c,B)]))
doc=SimpleDocTemplate(OUT+'Gnome-Life-cast-first-for-ChatGPT.pdf',pagesize=A4,leftMargin=16*mm,rightMargin=16*mm,topMargin=16*mm,bottomMargin=16*mm,title='Gnome Life: the new cast, then the scenes')
doc.build(st)
for n,f in [(1,'H1-new-wendel.png'),(2,'H2-hazel-to-edit.png'),(3,'A1-match-this-cart-style.png')]:
    shutil.copy(C+f, OUT+f'Ref-{n}-'+f.split('-',1)[1])
print('ok', P0+len(SC)-1)
