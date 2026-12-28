from PIL import Image, ImageDraw
import glob
src=Image.open('/home/claude/team/site/icon-maskable-512.png').convert('RGB')
big=Image.open('/home/claude/team/site/icon-512.png').convert('RGB')
res='android/app/src/main/res'
for f in glob.glob(res+'/mipmap-*/ic_launcher*.png'):
    w=Image.open(f).size[0]
    if f.endswith('foreground.png'):
        c=Image.new('RGB',(w,w),'#c2410c'); s=int(w*.72); c.paste(src.resize((s,s),Image.LANCZOS),((w-s)//2,(w-s)//2)); c.save(f)
    elif f.endswith('round.png'):
        im=big.resize((w,w),Image.LANCZOS).convert('RGBA'); m=Image.new('L',(w*4,w*4),0); ImageDraw.Draw(m).ellipse((0,0,w*4,w*4),fill=255); im.putalpha(m.resize((w,w))); im.save(f)
    else: big.resize((w,w),Image.LANCZOS).save(f)
for f in glob.glob(res+'/drawable*/splash.png'):
    W,H=Image.open(f).size; c=Image.new('RGB',(W,H),'#c2410c'); s=int(min(W,H)*.6); c.paste(src.resize((s,s),Image.LANCZOS),((W-s)//2,(H-s)//2)); c.save(f)
