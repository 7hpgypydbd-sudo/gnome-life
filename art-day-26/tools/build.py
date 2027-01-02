import sys, os, html, shutil, glob
sys.path.insert(0,'/tmp/ad26s')
from chatgpt import CHATS
from PIL import Image
REPO='/home/user/gnome-life/'; AD=REPO+'art-day-26/'
GEM=[ # id, title, list item, chosen?, note, ref or None, same-chat-as
 ('G01','Grassy bank, long strip','1','Chosen (painted land)','','G01-ref.png',None),
 ('G02','Grassy bank, corners and end','2','Chosen (painted land)','Same Gemini chat as G01, no new picture to attach.',None,'G01'),
 ('G03','Low grassy mound behind a home','3','Chosen (painted land)','','G03-ref.png',None),
 ('G04','Sandstone outcrop, large','4','Chosen (painted land)','','G04-ref.png',None),
 ('G05','Sandstone outcrops, small (three)','5','Chosen (painted land)','Same Gemini chat as G04.',None,'G04'),
 ('G06','Seed balls (four)','7','Month one: replaces a code stand-in','','G06-ref.png',None),
 ('G07','Second bed fence and crop rows','8','Month one: replaces a code stand-in','','G07-ref.png',None),
 ('G08','Bottlebrush, three sizes','18','Chosen (creek behind the house)','','G08-ref.png',None),
 ('G09','Creek pool at the bend','19','Chosen (creek behind the house)','','G09-ref.png',None),
 ('G10','Wet-meadow clumps (four)','20','Chosen (creek behind the house)','','G10-ref.png',None),
 ('G11','Creek bank with a rocky edge','6','Chosen (banks and rocks; the creek wants it)','','G11-ref.png',None),
 ('G12','Watering-can badge','10','NOT CHOSEN YET (nice to have)','','G12-ref.png',None),
 ('G13','Paper daisies: four clumps and a drift','21','Chosen (old track daisy bank, 2027-01-02)','','G13-ref.png',None),
 ('G14','Old banksia tree','22','NOT CHOSEN YET (landmark below the garden)','','G14-ref.png',None),
 ('G15','Golden wattle in full flower','new','Chosen (wattle grove, 2027-01-02)','','G15-ref.png',None),
]
def prompt(gid): return open(glob.glob(AD+f'prompts/{gid}-*.txt')[0]).read().strip()
# ChatGPT prompt txt files
os.makedirs(AD+'chatgpt/prompts',exist_ok=True)
for ct,cn,items in CHATS:
    for pid,title,chosen,refs,how,text in items:
        open(AD+f'chatgpt/prompts/{pid}.txt','w').write(text+'\n')
# ---- doc
L=[]
L.append("# Art day 26 (Monday 4 January 2027): painted land, the creek, Tobias\n")
L.append("Pack only: nothing painted yet. Two tools this time:\n")
L.append("- **ChatGPT** (Bryce, from his phone, with his own subscription): Tobias's set, the character scenes. Copy page: see the thread. Prompts in `art-day-26/chatgpt/prompts/`, pictures to attach in `art-day-26/chatgpt/`.")
L.append("- **Gemini** (the usual Mac art day, skill `nano-banana-art`): land and creek pieces that must match our ground and angle. Prompts in `art-day-26/prompts/`, the picture to attach with each in `art-day-26/refs/` (our own sprites on magenta, with Wendel at game scale, about 120 px). Upload the ref at about 600 px wide so the gnome stays readable (the skill's usual 210 px is too small for these wide sheets).\n")
L.append("Each list is in order of usefulness, so if a daily limit comes, the best pieces are already done. G01-G05 (banks, mound, sandstone) must come first: Bryce wants the forest look in his real garden once they are in (2027-01-02). Every painting hides a snail. Source list: `/mnt/project-files/valley-shape/ART-DAY-LIST.md` (item numbers below are from it).\n")
L.append("Stand-in check before this art day (`node tools/standin_check.js`, 2027-01-02): 469 slots, only `make-bed2` and `make-mousedoor` empty, both on purpose. The code-drawn pieces this day replaces: seed balls (`HEAL_DRAW` `dots`/`balls`) and the second bed's rails and rows (G06, G07). When they land, delete those code stand-ins in the same change (PLAN section 1).\n")
L.append("## ChatGPT (Bryce pastes, one at a time)\n")
L.append("| # | picture | list item | status | attach |\n|---|---|---|---|---|")
for ct,cn,items in CHATS:
    for pid,title,chosen,refs,how,text in items:
        item={'A1':'12','A2':'13','A3':'17','B1':'14','B2':'15','B3':'16','D1':'11'}.get(pid,'Fernsby A'+pid[1])
        L.append(f"| {pid} | {title} | {item} | {('Chosen (Fernsby idea A)' if pid[0]=='E' else 'Chosen (Tobias idea A)') if chosen else ('optional' if pid in ('A3','E6') else 'NOT CHOSEN YET')} | {', '.join(refs) or 'same chat'} |")
L.append("\nChat 1 = A1, A2, A3 in one chat. Chat 2 = B1, B2, B3 in one chat. Chat 3 = D1. Chat 4 = E1-E6, the Fernsbys' idea A, Follow the twig (CHOSEN by Bryce 2027-01-02, E6 optional; from thread Plan the Fernsby family's arrival, /mnt/project-files/fernsby-arrival/FERNSBY-IDEAS.md). A1 is the prompt already given to Bryce in the project chat, unchanged.\n")
L.append("## Gemini (Mac art day)\n")
L.append("| # | picture | list item | status | attach |\n|---|---|---|---|---|")
for g in GEM: L.append(f"| {g[0]} | {g[1]} | {g[2]} | {g[3]} | {g[5] or 'same chat as '+g[6]} |")
L.append("\nStyle line S (already inside every Gemini prompt): storybook ink and watercolour (Rackham, Dulac, Secret World of the Gnomes), never clay or toy, the isometric three-quarter angle, flat magenta #FF00FF, nothing glows, no text, don't paint the sample pieces.\n")
L.append("## Not on this art day\n- Old loggers' planks (item 9): not needed since v123.\n- Settled homes and open-grass fill: built from paintings we already have (v124).\n")
L.append("## After painting\nCut with a `cut_day26.py` in this folder (magenta key as in the skill), put cuts in `art-day-26/cut/` (`git add -f`: `.gitignore` skips cut folders), show Bryce a gallery, then wire: land pieces in the forest look (thread \"Redraw the valley as one landscape\"), creek pieces in `HEAL_LOOK.creek` (thread \"Design the next patches to open\"), Tobias's set in a sandbox-only build like Mabel's v122. Suggested names: `land-bank`, `land-bank-out/-in/-end`, `land-mound`, `land-sandstone`, `land-sandstone-shelf/-pair/-lean`, `seedball-1..4`, `bed2-fence`, `bed2-fence-corner`, `bed2-row-lettuce/-carrot`, `bottlebrush-1..3`, `creek-pool`, `wet-billy/-flax/-buttercup/-rush`, `creek-bank-rocky`, `tobias-cart-arrive`, `tobias-cart-parked`, `tobias-log-1` (bare), `tobias-log-2` (doorway), `tobias-stump-shoot`.\n")
L.append("## The prompts\n")
for ct,cn,items in CHATS:
    L.append(f"### {ct}\n{cn}\n")
    for pid,title,chosen,refs,how,text in items:
        L.append(f"**{pid}. {title}.** {how}\n\n```\n{text}\n```\n")
L.append("### Gemini\n")
for g in GEM:
    L.append(f"**{g[0]}. {g[1]}** ({g[3]}). Attach: {g[5] or 'nothing, same chat as '+g[6]}.\n\n```\n{prompt(g[0])}\n```\n")
open(REPO+'docs/ART-DAY-26.md','w').write('\n'.join(L))
# ---- page
P='/mnt/project-files/art-day-26/page/'; os.makedirs(P+'img',exist_ok=True)
def img(src, name, maxw):
    im=Image.open(src).convert('RGB'); im.thumbnail((maxw,maxw*2)); im.save(P+'img/'+name, quality=88); return 'img/'+name
E=html.escape
cards=[]; n=0
for ct,cn,items in CHATS:
    cards.append(f'<h3>{E(ct)}</h3><p class="hint">{E(cn)}</p>')
    for pid,title,chosen,refs,how,text in items:
        n+=1
        pics=''.join(f'<figure><img src="{img(AD+"chatgpt/"+r, r.rsplit(".",1)[0]+".jpg", 900)}" alt="{E(r)}"><figcaption>{i+1}. {E(r.split("-",1)[1].rsplit(".",1)[0].replace("-"," "))}</figcaption></figure>' for i,r in enumerate(refs))
        tag='' if chosen else ('<span class="tag">not chosen yet</span>' if pid[0]=='D' else '<span class="tag">optional</span>')
        cards.append(f'''<article id="p{pid}"><header><b>{pid}</b><h4>{E(title)}</h4>{tag}</header><p class="how">{E(how)}</p>{('<div class="pics">'+pics+'</div>') if pics else ''}<button data-t="t{pid}">Copy prompt</button><pre id="t{pid}">{E(text)}</pre></article>''')
gcards=[]
for g in GEM:
    ref=f'<div class="pics"><figure><img src="{img(AD+"refs/"+g[5], g[0]+".jpg", 700)}" alt="sample"></figure></div>' if g[5] else ''
    tag='<span class="tag">not chosen yet</span>' if 'NOT' in g[3] else ''
    gcards.append(f'''<article><header><b>{g[0]}</b><h4>{E(g[1])}</h4>{tag}</header><p class="how">{E(g[3])}. {E(g[4] or "Attach the sample picture.")}</p>{ref}<button data-t="t{g[0]}">Copy prompt</button><pre id="t{g[0]}">{E(prompt(g[0]))}</pre></article>''')
page=f'''<!DOCTYPE html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Art day 26 pack</title>
<meta name="claude:search" content="A phone-friendly art pack for a cosy storybook gnome game: picture prompts with copy buttons and the reference pictures to attach, in ChatGPT and Gemini sections. Watercolour parchment look.">
<link href="https://fonts.googleapis.com/css2?family=IM+Fell+English&family=Lora:wght@400;600&display=swap" rel="stylesheet">
<style>
:root{{color-scheme:light dark;--bg:light-dark(#efe4cc,#2a2219);--card:light-dark(#fbf5e6,#3a2f23);--ink:light-dark(#3b2a1a,#f1e6d0);--soft:light-dark(#7a6248,#c9b596);--acc:light-dark(#4f6b2f,#a9c47e);--line:light-dark(#d8c7a4,#5a4a37)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 Lora,Georgia,serif;overflow-x:clip}}
main{{max-width:760px;margin:0 auto;padding:20px 16px 60px}}
h1,h2,h3,h4{{font-family:"IM Fell English",Georgia,serif;font-weight:400;line-height:1.1;margin:0}}
h1{{font-size:40px;margin:8px 0 6px}}h2{{font-size:30px;margin:36px 0 6px;color:var(--acc)}}h3{{font-size:24px;margin:26px 0 2px}}
.lead{{color:var(--soft);margin:0 0 10px}}
.hero{{width:100%;border-radius:12px;display:block;margin:10px 0 4px;background:#ff00ff}}
ol.steps{{padding-left:22px;margin:8px 0}}
nav{{display:flex;gap:10px;flex-wrap:wrap;margin:12px 0}}nav a{{color:var(--acc);font-weight:600}}
.hint{{color:var(--soft);margin:2px 0 10px}}
article{{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px;margin:12px 0}}
article header{{display:flex;gap:10px;align-items:baseline;flex-wrap:wrap}}article header b{{font-size:14px;color:var(--soft)}}h4{{font-size:22px}}
.tag{{font-size:13px;background:var(--line);border-radius:20px;padding:1px 9px}}
.how{{margin:6px 0 8px}}
.pics{{display:flex;gap:10px;flex-wrap:wrap}}figure{{margin:0;flex:1 1 140px}}figure img{{width:100%;border-radius:8px;display:block}}figcaption{{font-size:13px;color:var(--soft)}}
button{{font:600 16px Lora,serif;background:var(--acc);color:var(--card);border:0;border-radius:10px;min-height:48px;width:100%;margin:10px 0 8px;cursor:pointer}}
button.done{{background:var(--soft)}}
pre{{white-space:pre-wrap;font:14px/1.45 Lora,serif;background:var(--bg);border-radius:8px;padding:10px;margin:0;max-height:180px;overflow:auto}}
</style></head><body><main>
<h1>Art day 26</h1>
<p class="lead">Monday 4 January. Tobias's set in ChatGPT, the painted land and creek in Gemini.</p>
<img class="hero" src="{img('/mnt/project-files/chatgpt-art/1-match-this-cart-style.png','hero.jpg',900)}" alt="Mabel's wagon pulled by the two carter mice">
<p class="hint">Tobias's cart should match Mabel's wagon above: same angle, same mice, same watercolour.</p>
<nav><a href="#chatgpt">ChatGPT (you)</a><a href="#gemini">Gemini (Mac art day)</a></nav>
<h2 id="chatgpt">ChatGPT: yours, from your phone</h2>
<ol class="steps"><li>Press and hold each picture under a prompt and save it to Photos (they're also in the project Library).</li><li>Start the chat the heading says, attach the pictures in the order shown, tap Copy prompt, paste, send.</li><li>Send me each picture it makes. If one looks off, just tell me and I'll write a fix.</li></ol>
<p class="hint">Best first: A1, B1, B2, B3, A2, then the Fernsbys E1 to E5. If ChatGPT says you've hit a limit, stop there; the rest can wait.</p>
{''.join(cards)}
<h2 id="gemini">Gemini: the usual Mac art day</h2>
<p class="hint">I run these on your Mac in Gemini, the way past art days went, so you don't need to paste them. They're here in case you'd like to do some yourself. Each one matches our ground and angle using a sample of our own pieces, with Wendel for size.</p>
{''.join(gcards)}
</main>
<script>{{for(const b of document.querySelectorAll('button[data-t]'))b.addEventListener('click',async()=>{{const t=document.getElementById(b.dataset.t).textContent;try{{await navigator.clipboard.writeText(t);b.textContent='Copied';b.classList.add('done')}}catch(e){{const r=document.createRange();r.selectNodeContents(document.getElementById(b.dataset.t));const s=getSelection();s.removeAllRanges();s.addRange(r);b.textContent='Selected: tap Copy'}}}})}}</script>
</body></html>'''
open(P+'index.html','w').write(page)
print('ok', len(page))
