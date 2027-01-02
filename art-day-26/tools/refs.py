from PIL import Image
import os
S='/home/user/gnome-life/sprites/'
R='/home/user/gnome-life/art-day-26/refs/'; C='/home/user/gnome-life/art-day-26/chatgpt/'
os.makedirs(R,exist_ok=True); os.makedirs(C,exist_ok=True)
MAG=(255,0,255)
def sp(n, h=None):
    im=Image.open(S+n+'.webp').convert('RGBA')
    if n in('him-front','her-front','him-canwalk'):
        w=im.width//(8 if 'front' in n else 4); im=im.crop((0,0,w,im.height)); im=im.crop(im.getbbox())
    if h: im=im.resize((max(1,round(im.width*h/im.height)),h),Image.LANCZOS)
    return im
def sheet(items, name, pad=40, bg=MAG, folder=R):
    # items: list of (sprite, height)
    ims=[sp(n,h) for n,h in items]
    W=sum(i.width for i in ims)+pad*(len(ims)+1); H=max(i.height for i in ims)+pad*2
    out=Image.new('RGB',(W,H),bg); x=pad
    for i in ims:
        out.paste(i,(x,H-pad-i.height),i); x+=i.width+pad
    out.save(folder+name, quality=92) if name.endswith('jpg') else out.save(folder+name)
    print(name,out.size)
G=('him-front',120)
# Gemini refs (gnome at game scale ~120px beside each piece)
sheet([('make-earthbank',200),('heal-slump',170),G],'g01-bank.png')
sheet([('burrow-mound',200),('camp-wattle',200),G],'g02-mound.png')
sheet([('camp-stone-2',150),('make-sitstone',130),G],'g03-stone.png')
sheet([('heal-seeddish',90),('icon-seed',60),G],'g04-seedballs.png')
sheet([('seedbed-rect',200),('kit/fence-straight-a',170),('kit/fence-corner-front',170),('crop-lettuce-1',60),('crop-carrot-1',60)],'g05-bed2.png')
sheet([('farm-bottlebrush',220),('heal-guard',120),G],'g06-bottlebrush.png')
sheet([('pond',220),('tile-stream',220)],'g07-pool.png')
sheet([('make-wildflowers',150),('farm-flax-1',150),('make-ferns',150),G],'g08-wetmeadow.png')
sheet([('tile-stream',240),('heal-slump',170),G],'g09-creekbank.png')
sheet([('him-canwalk',200),('icon-wateringcan',80)],'g10-wateringcan.png')
sheet([('make-earthbank',200),('make-daisypot',160),G],'g11-paperdaisy.png')
sheet([('forest-gum',300),('camp-wattle',200),G],'g12-banksia.png')
# ChatGPT refs (plain, bigger, for the phone)
import shutil
shutil.copy('/mnt/project-files/chatgpt-art/1-match-this-cart-style.png', C+'A1-match-this-cart-style.png')
shutil.copy('/mnt/project-files/chatgpt-art/2-this-is-tobias.png', C+'A2-this-is-tobias.png')
sheet([('mabel-wagon',420)],'A3-parked-like-this.png',folder=C)
sheet([('home-tobias',420)],'B1-this-is-his-log-home.png',folder=C)
sheet([('stump-1',380),('heal-gum-1',160)],'B2-stump-and-gum-shoot.png',folder=C)
Image.open(S+'story-tobias-home.webp').convert('RGB').save(C+'A4-story-picture-to-redo.png')
Image.open('/mnt/project-files/finish-line-v111/1-to-be-continued.jpg').convert('RGB').save(C+'D1-card-today.jpg',quality=90)
Image.open(S+'page-3-5.webp').convert('RGB').save(C+'D2-storybook-style.png')
