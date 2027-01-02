import sys; sys.path.insert(0,'/tmp/ad26s')
exec(open('/tmp/ad26s/pdf.py').read().split("REFS=[")[0])
OUT='/mnt/project-files/art-day-26/chatgpt-everything/'
import os; os.makedirs(OUT,exist_ok=True)
H3=ParagraphStyle('h3',parent=H2,textColor=colors.HexColor('#8a3b1a'))
REFS=[
 (1,'H1-new-wendel.png','Reference 1. Wendel, approved. (His cream background is only paper.)'),
 (2,'H2-hazel-to-edit.png','Reference 2. Hazel: the picture to edit in Picture 1. Her body is right; only her head changes.'),
 (3,'A1-match-this-cart-style.png','Reference 3. Mabel the baker\'s wagon and the two carter mice: the style, angle and size to match.'),
 (4,'A2-this-is-tobias.png','Reference 4. Tobias the carpenter.'),
 (5,'A3-parked-like-this.png','Reference 5. Mabel\'s wagon parked for good (shafts resting on a log).'),
 (6,'B1-this-is-his-log-home.png','Reference 6. Tobias\'s finished log home.'),
 (7,'B2-stump-and-gum-shoot.png','Reference 7. An old stump, and a little gum seedling (for the colour of new gum leaves).'),
 (8,'E1-the-fernsby-family.png','Reference 8. The Fernsby family: Rowan (green hat), Ivy (blue hat), the twins Posy (yellow hat) and Pip (pink-red hat).'),
 (9,'E2-their-root-home.png','Reference 9. The Fernsbys\' finished home under an old tree\'s roots.'),
 (10,'E3-their-finished-well.png','Reference 10. The Fernsbys\' finished well.'),
 (11,'H3-bench-today.png','Reference 11. Wendel and Hazel on their bench today (four moments). Only for the "only if I ask" part.'),
 (12,'F1-flower-arch-today.png','Reference 12. The festival flower arch today. Only for the "only if I ask" part.'),
 (13,'F2-portrait-style.png','Reference 13. How an animal portrait looks in the game. Only for the "only if I ask" part.'),
]
BG="Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped."
HAZEL=("Hazel's new head","Reference 1 (Wendel) and Reference 2 (Hazel)",
"Edit Reference 2 (the woman on the magenta background). Change only her head, face, hair and neck. Keep her body, clothes, belt, tools, hands, boots, pose and the solid bright magenta background exactly the same. She is Hazel, a gnome woman in her mid 30s, the wife and equal of the bearded gnome in Reference 1. Draw her face in the same simple, rounded storybook style as his: a rounder face, a softer and slightly narrower jaw, a shorter neck, a small rounded nose, rosy cheeks, and warm eyes about the same size as his. Remove the forehead lines and the lines under her eyes. Keep only faint smile lines. Keep a few light freckles and a calm, capable smile. Make her head, without the hat, about as large compared with her body as his is. Keep the same soft green hat, sitting snugly on her head. Keep her chestnut hair in a loose low bun. No plaits and no collar. She must look like a grown woman, not a girl. Fine brown ink lines and soft watercolour, the same as Reference 1. Full body, front view, nothing cropped.",
"<b>Stop after this one.</b> I may ask for small changes. When I say \"Hazel approved\", that picture is how Hazel looks in every picture from now on.")
exec(open('/tmp/ad26s/pdf.py').read().split("PICS=[")[1].split("]\ndef img")[0].join(["PICS0=[","]"]))
ren={'Reference 1':'Reference 3','Reference 2':'Reference 4','Reference 3':'Reference 5','Reference 4':'Reference 6','Reference 5':'Reference 7','Reference 6':'Reference 8','Reference 7':'Reference 9','Reference 8':'Reference 10'}
import re
def fix(t):
    t=re.sub(r'References (\d) and (\d)',lambda m:f'References {int(m.group(1))+2} and {int(m.group(2))+2}',t)
    t=re.sub(r'Reference (\d+)',lambda m:f'Reference {int(m.group(1))+2}',t)
    t=re.sub(r'Picture (\d+)',lambda m:f'Picture {int(m.group(1))+1}',t)
    return t
MAIN=[(fix(a),fix(b),fix(c)) for a,b,c in PICS0]
CUP=("A cup of tea at midday","Reference 1 (Wendel) and Picture 1 (approved Hazel)",
"Wendel and Hazel standing together, facing each other at a gentle three-quarter angle, the same size and style as Reference 1 and Picture 1. Hazel has walked over with lunch: she hands Wendel a steaming wooden cup of tea with one hand, a small cloth-covered basket on her other arm. Wendel takes the cup with both hands, grinning, a smudge of earth on his cheek from work. A warm, easy, everyday moment between equals. Hide one tiny snail on the basket.")
EXTRA=[
 ("Breakfast together","Reference 1 and Picture 1",
  "Wendel and Hazel sitting side by side on two low log stools, turned towards each other, eating porridge from wooden bowls with spoons. Between them a small ring of stones with a kettle on it (no flames and no glow: the game adds the fire). Hazel is pouring him more tea; he's holding out his cup, laughing. Hide one tiny snail on a stool."),
 ("Wendel carrying the lunch basket","Reference 1",
  "Wendel walking to the right, side view, carrying a small cloth-covered lunch basket in both hands in front of him, pleased with himself. Same size and style as Reference 1. Hide one tiny snail on the basket."),
 ("The bench, with the new Hazel","Reference 11 and Picture 1",
  "Repaint Reference 11 exactly (the same four moments side by side, the same bench with the carved W + H, the same Wendel, the same poses and spacing), but with Hazel as she looks in Picture 1: her new face, her hair in a low bun, no plaits, no collar. Keep the hidden snail on the bench leg."),
 ("Tobias's story picture with the cart","Reference 6 and Picture 2",
  "A wide storybook scene: a gum-tree clearing with Tobias's log home (Reference 6) on the right, and the timber cart from Picture 2 on the left, the two mice still in harness, resting, and Tobias climbing down with his toolbox and waving hello. Soft morning light. Hide one tiny snail. <b>This one fills the picture edge to edge: no magenta, no border, no words.</b>"),
 ("Ivy in her work apron","Reference 8",
  "Ivy from Reference 8, standing the same way and the same size, dressed for building: a sturdy leather work apron over her dress, sleeves rolled up, holding a stone hammer. Keep her blue hat, dark plaits and kind face. Hide one tiny snail."),
 ("The \"To be continued\" card","",
  "A wide picture: a whole little valley seen from above at a gentle angle, drawn only in soft grey pencil on old cream paper, except the middle: a tree-stump house with a round door, a small vegetable garden and a little pond, painted in soft watercolour. Far off on a pencil hill at dusk, one tiny lantern, a small warm dot of colour (not a glowing effect). Hide one tiny snail. <b>Fills the picture edge to edge: no magenta, no border, no words.</b>"),
 ("The Old Fig, grown (festival, on hold)","Reference 3 for style",
  "A huge old Australian fig tree, the oldest tree in the valley: massive buttress roots spreading over the ground, curtains of hanging aerial roots, a broad dark-green crown, clusters of dark purple figs. It should be many times taller than a gnome (a gnome would reach the top of a buttress root). Painted in daylight, nothing glowing. Hide one tiny snail on a root."),
 ("The Old Fig, tired (festival, on hold)","The grown fig you just made",
  "The same fig tree, exactly the same shape and size, from before the far bank healed: a thinner, paler canopy with gaps, no fruit, a few dry leaves on the ground. Still grand, just weary. Hide one tiny snail on a root."),
 ("Hanging-root arch (festival, on hold)","Reference 12 and the grown fig",
  "The festival flower arch from Reference 12, but woven between two of the fig's hanging aerial roots, so the roots form the arch and the flowers and ribbons are tied through them. Hide one tiny snail on a root."),
 ("Fig bird and its portrait (festival, on hold)","Reference 13",
  "Two pieces, well apart: 1) a small Australian figbird (olive-green, with a red patch round the male's eye) perched on a twig, holding a tiny purple fig in its beak, as a small game sprite; 2) a square portrait of the same bird in the style of Reference 13, with its own soft background. Hide one tiny snail in the portrait."),
 ("Fig seedlings and the carved heart (festival, on hold)","Reference 7 for the seedling",
  "Three small pieces, well apart: 1) a fig seedling, ankle-high on a gnome, glossy leaves; 2) a young fig, as tall as a gnome, with its first little aerial root; 3) a small piece of fig bark with \"W + H\" carved inside a heart, fresh pale wood in the cuts. Hide one tiny snail on one piece."),
]
def img(path, maxw, maxh):
    im=Image.open(path); w,h=im.size; s=min(maxw/w,maxh/h); return RLImage(path,w*s,h*s)
st=[]
st.append(Paragraph("Gnome Life: everything for ChatGPT",H1))
st.append(Paragraph("<b>Hello ChatGPT.</b> I'm making a cosy storybook game about two gnomes, Wendel and Hazel, newlyweds regrowing a logged Australian bush clearing into a little village. This document holds every picture I need from you: the style rules, the reference pictures, and the pictures in order.",B))
st.append(Paragraph("How to work through it",H2))
for t in ["Make <b>one picture at a time</b>, in the order below. After each one, stop and wait for me to say OK, or to ask for a change. Then go on to the next.",
          "<b>Picture 1 is Hazel's new look, and it comes first.</b> Once I approve it, use that Hazel in every later picture that shows her.",
          "Keep every picture you make. When a later picture says \"Picture 2\" or \"Picture 4\", it means the picture you made for that number, and the new one must match it exactly (same cart, same log, same people).",
          "\"Reference 1\" to \"Reference 13\" are on the next pages. I've also attached the most important ones as separate images: match those closely.",
          "<b>Stop after Picture 12.</b> The last part, \"Only if I ask\", is for later: don't start it unless I name a picture from it.",
          "Start with Picture 1 when I say go."]:
    st.append(Paragraph("• "+t,B))
st.append(Paragraph("Style rules for every picture",H2))
for t in ["An old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours. Not glossy, not 3D, not cartoonish, never clay or toy-like.",
          "Seen from above at a gentle three-quarter angle, the same as Reference 3. Things face right unless a picture says otherwise.",
          "Match the size of the references: a gnome is the same size in every picture.",
          BG+" (Unless a picture says it fills edge to edge.)", "Nothing glows: no magic sparkles, no light effects.",
          "Every picture hides one tiny snail somewhere (it's a secret in the game)."]:
    st.append(Paragraph("• "+t,B))
st.append(PageBreak())
st.append(Paragraph("Reference pictures",H1))
cells=[[img(C+f,80*mm,58*mm),Paragraph(cap,SM)] for n,f,cap in REFS]
rows=[]
for i in range(0,len(cells),2):
    a=cells[i]; b=cells[i+1] if i+1<len(cells) else None
    rows.append([Table([[a[0]],[a[1]]],colWidths=[85*mm]), Table([[b[0]],[b[1]]],colWidths=[85*mm]) if b else ''])
t=Table(rows,colWidths=[88*mm,88*mm]); t.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BOTTOMPADDING',(0,0),(-1,-1),8)]))
st.append(t); st.append(PageBreak())
def pic(n,title,match,text,tail="Style rules above, magenta background, one hidden snail. Then stop and wait for my OK."):
    return KeepTogether([Paragraph(f"Picture {n}. {title}",H2)]+([Paragraph(f"<b>Match:</b> {match}.",B)] if match else [])+[Paragraph(text,B),Paragraph(tail,B)])
st.append(Paragraph("Part 1: Hazel first",H1))
st.append(pic(1,*HAZEL))
st.append(Paragraph("Part 2: Tobias the carpenter (pictures 2 to 6) and the Fernsby family (pictures 7 to 11)",H1))
for i,(a,b,c) in enumerate(MAIN,2): st.append(pic(i,a,b,c))
st.append(Paragraph("Part 3: a moment between Wendel and Hazel",H1))
st.append(pic(12,*CUP))
st.append(Paragraph("That's the end for now. Thank you! Please stop here.",B))
st.append(PageBreak())
st.append(Paragraph("Only if I ask",H1))
st.append(Paragraph("<b>ChatGPT: don't make any of these unless I name one.</b> They're ideas I haven't chosen yet, or things on hold.",B))
for i,(a,b,c) in enumerate(EXTRA,1):
    st.append(KeepTogether([Paragraph(f"Extra {i}. {a}",H3)]+([Paragraph(f"<b>Match:</b> {b}.",B)] if b else [])+[Paragraph(c,B)]))
doc=SimpleDocTemplate(OUT+'Gnome-Life-everything-for-ChatGPT.pdf',pagesize=A4,leftMargin=16*mm,rightMargin=16*mm,topMargin=16*mm,bottomMargin=16*mm,title='Gnome Life: everything for ChatGPT')
doc.build(st)
for n,f in [(1,'H1-new-wendel.png'),(2,'H2-hazel-to-edit.png'),(3,'A1-match-this-cart-style.png'),(4,'A2-this-is-tobias.png'),(6,'B1-this-is-his-log-home.png'),(8,'E1-the-fernsby-family.png')]:
    shutil.copy(C+f, OUT+f'Ref-{n}-'+f.split('-',1)[1])
print('ok')
