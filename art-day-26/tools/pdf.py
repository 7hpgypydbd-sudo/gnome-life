from reportlab.lib.pagesizes import A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image as RLImage, Table, TableStyle, PageBreak, KeepTogether
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib import colors
from reportlab.lib.units import mm
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from PIL import Image
import shutil
pdfmetrics.registerFont(TTFont('Serif','/usr/share/fonts/truetype/dejavu/DejaVuSerif.ttf'))
pdfmetrics.registerFont(TTFont('SerifB','/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf'))
C='/home/user/gnome-life/art-day-26/chatgpt/'; OUT='/mnt/project-files/art-day-26/chatgpt-one-file/'
ink=colors.HexColor('#3b2a1a')
H1=ParagraphStyle('h1',fontName='SerifB',fontSize=20,leading=24,textColor=ink,spaceAfter=8)
H2=ParagraphStyle('h2',fontName='SerifB',fontSize=14,leading=18,textColor=ink,spaceBefore=10,spaceAfter=4)
B=ParagraphStyle('b',fontName='Serif',fontSize=10.5,leading=14.5,textColor=ink,spaceAfter=5)
SM=ParagraphStyle('sm',fontName='Serif',fontSize=9,leading=11,textColor=colors.HexColor('#6b5540'),alignment=1)
REFS=[ # n, file, caption
 (1,'A1-match-this-cart-style.png','Reference 1. Mabel the baker\'s wagon and the two carter mice. This is the style, the angle and the size to match.'),
 (2,'A2-this-is-tobias.png','Reference 2. Tobias the carpenter.'),
 (3,'A3-parked-like-this.png','Reference 3. Mabel\'s wagon parked for good (shafts resting on a log).'),
 (4,'B1-this-is-his-log-home.png','Reference 4. Tobias\'s finished log home.'),
 (5,'B2-stump-and-gum-shoot.png','Reference 5. An old stump, and a little gum seedling (for the colour of new gum leaves).'),
 (6,'E1-the-fernsby-family.png','Reference 6. The Fernsby family: Rowan (green hat), Ivy (blue hat), and the twins Posy (yellow hat) and Pip (pink-red hat).'),
 (7,'E2-their-root-home.png','Reference 7. The Fernsbys\' finished home under the roots of an old tree.'),
 (8,'E3-their-finished-well.png','Reference 8. The Fernsbys\' finished well.'),
]
BG="Background: completely flat, solid bright magenta (#FF00FF). No ground, no shadow, no scenery and no words. Show the whole thing, with nothing cropped."
PICS=[
 ("Tobias arrives on the timber cart","References 1 and 2",
 "Paint the same two mice as Reference 1, in the same harness, pulling a low, open four-wheeled timber cart. The cart faces right, at the same angle and size as the wagon in Reference 1. It is loaded with a neat stack of sawn boards tied down with rope. Tobias sits on top of the boards with his wooden toolbox beside him, singing loudly and happily with his mouth open. Keep Tobias the same as Reference 2: soft blue pointed hat, brown beard, blue shirt, leather apron full of tools, cream boots. Hide one tiny snail somewhere on the timber."),
 ("The cart parked, as his timber pile","Picture 1 (the cart you made) and Reference 3",
 "The same timber cart as Picture 1, parked for good the way the wagon in Reference 3 is parked. The mice and Tobias are gone. The cart is unhitched, with its shafts resting on a small log. It is half unloaded: fewer boards on the cart, and a short, neat stack of boards on the ground beside it, with the rope coiled on top. Same angle (facing right) and size as Picture 1. Hide one tiny snail on the boards."),
 ("The felled log, before it was a home","Reference 4 (and Reference 1 for style)",
 "The SAME log as Reference 4 (same shape, size, bark, moss and angle), but from before it was a home. There is no door, no window, no chimney, no step and no fern on top. The end facing us is a plain, old, grey saw cut showing the tree rings, with rough axe marks beside it where loggers cut the tree down long ago. The log lies among a few ferns and dry gum leaves. Hide one tiny snail on the bark."),
 ("The log with its doorway sawn","Picture 3",
 "The same log as Picture 3, one step later. A round doorway has just been sawn into the cut end: dark inside, no door yet, fresh pale wood round its edge. A long two-handed crosscut saw leans against the log, and a little pile of sawdust sits on the ground below the doorway. Same angle and size as Picture 3. Hide one tiny snail."),
 ("An old gum stump with a new shoot","Reference 5",
 "A wide, old, sawn-off gum tree stump like the big one in Reference 5, grey and weathered, with tree rings on its flat top and a few cracks. ONE fresh young gum shoot, with reddish-green new leaves like the little seedling in Reference 5, grows out of its side. It sits on a small patch of earth and leaf litter. It is about as tall as the log in Picture 3 is high. Hide one tiny snail."),
 ("Rowan pulled along by his twig","Reference 6",
 "Only Rowan, the father from Reference 6 (green pointed hat, red-brown beard, orange-brown coat), the same size and style. He is leaning right back with his heels dug in, holding a forked hazel twig in both hands, and the twig is tugging him forward as if it has a mind of its own. Side view, facing right. A surprised but delighted face. Hide one tiny snail on his boot."),
 ("The rest of the family on the move","Reference 6 and Picture 6",
 "The rest of the family from Reference 6, facing right, as one group, the same size as Rowan in Picture 6. Ivy (blue hat, dark plaits) walks with a big pack on her back, a pick over her shoulder and a coil of rope. The twins run ahead: Posy (yellow hat, purple dress) and Pip (pink-red hat, green tunic), and one of them holds a little frog up high. Happy and bustling, off on an adventure. Hide one tiny snail on the pack."),
 ("The old red gum over their root home","Reference 7",
 "The whole tree that grows above the root home in Reference 7: a huge, old, twisted Australian river red gum with a hollow heart, pale peeling bark, and a wide, open crown of grey-green leaves. At its foot, paint the roots and the round door exactly as in Reference 7, so the tree and the home are one picture. Hide one tiny snail on the bark."),
 ("Their well, half built","Reference 8",
 "The well in Reference 8 while it is being built: the same stone ring, only half as high, with no roof yet. A bucket hangs on a rope from a plain wooden crossbar, there is a small pile of flat stones beside it, and a pick leans against the ring. No gnomes. Hide one tiny snail on a stone."),
 ("The twig in the damp ground","Picture 6 (Rowan's twig)",
 "A small picture: Rowan's forked hazel twig from Picture 6, pushed upright into a round, damp, dark patch of earth, with a few tiny wet glints and a little moss at the edge. It marks where the well will go. Hide one tiny snail."),
]
def img(path, maxw, maxh):
    im=Image.open(path); w,h=im.size; s=min(maxw/w,maxh/h); return RLImage(path,w*s,h*s)
st=[]
st.append(Paragraph("Gnome Life: pictures to make",H1))
st.append(Paragraph("<b>Hello ChatGPT.</b> I'm making a cosy storybook game about two gnomes, Wendel and Hazel, who are regrowing a logged Australian bush clearing into a little village. This document holds everything for ten new pictures: the style rules, the reference pictures, and the ten pictures in order.",B))
st.append(Paragraph("How to work through it",H2))
for t in ["Make <b>one picture at a time</b>, in the order below. After each one, stop and wait for me to say OK, or to ask for a change. Then go on to the next.",
          "Keep every picture you make. Later pictures say \"Picture 1\", \"Picture 3\" and so on: that means the picture you made for that number, and the new one must match it exactly (same cart, same log, same people).",
          "\"Reference 1\" to \"Reference 8\" are the pictures on the next pages. I have also attached the most important ones as separate images, so match those closely.",
          "Start with Picture 1 when I say go."]:
    st.append(Paragraph("• "+t,B))
st.append(Paragraph("Style rules for every picture",H2))
for t in ["An old storybook illustration, with fine brown ink lines and soft watercolour in muted, earthy colours. Not glossy, not 3D, not cartoonish, never clay or toy-like.",
          "Seen from above at a gentle three-quarter angle, the same angle as Reference 1. Things face right unless a picture says otherwise.",
          "Match the size of the references: a gnome is the same size in every picture.",
          BG, "Nothing glows: no magic sparkles, no light effects.",
          "Every picture hides one tiny snail somewhere (it's a secret in the game)."]:
    st.append(Paragraph("• "+t,B))
st.append(PageBreak())
st.append(Paragraph("Reference pictures",H1))
cells=[]
for n,f,cap in REFS:
    cells.append([img(C+f,80*mm,62*mm),Paragraph(cap,SM)])
rows=[]
for i in range(0,len(cells),2):
    pair=cells[i:i+2]+([['','']] if len(cells[i:i+2])<2 else [])
    rows.append([Table([[pair[0][0]],[pair[0][1]]],colWidths=[85*mm]), Table([[pair[1][0]],[pair[1][1]]],colWidths=[85*mm]) if pair[1][0]!='' else ''])
t=Table(rows,colWidths=[88*mm,88*mm]); t.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BOTTOMPADDING',(0,0),(-1,-1),8)]))
st.append(t); st.append(PageBreak())
st.append(Paragraph("The ten pictures, in order",H1))
st.append(Paragraph("Tobias the carpenter: pictures 1 to 5. The Fernsby family: pictures 6 to 10.",B))
for i,(title,match,text) in enumerate(PICS,1):
    st.append(KeepTogether([Paragraph(f"Picture {i}. {title}",H2),Paragraph(f"<b>Match:</b> {match}.",B),Paragraph(text,B),Paragraph("Style rules above, magenta background, one hidden snail. Then stop and wait for my OK.",B)]))
st.append(Spacer(1,8)); st.append(Paragraph("That's all ten. Thank you!",B))
doc=SimpleDocTemplate(OUT+'Gnome-Life-pictures-for-ChatGPT.pdf',pagesize=A4,leftMargin=16*mm,rightMargin=16*mm,topMargin=16*mm,bottomMargin=16*mm,title='Gnome Life: pictures to make')
doc.build(st)
for n,f in [(1,'A1-match-this-cart-style.png'),(2,'A2-this-is-tobias.png'),(4,'B1-this-is-his-log-home.png'),(6,'E1-the-fernsby-family.png')]:
    shutil.copy(C+f, OUT+f'Reference-{n}-'+f.split('-',1)[1])
print('ok')
