# Turns the rendered layers into web pictures and writes their places into the pages.
# python3 scripts/pillars.py RENDERS   (RENDERS/{wide,tall}/{back,front,all,1..7}.png from blender/pillars.py)
# Edit index.src.html and story.src.html, not index.html and story.html, then run this again.
import sys
from PIL import Image
SRC = sys.argv[1]
P = [('Vision', 'What can we imagine?', 'ventureforge'), ('Innovation', 'What can we change?', 'brandstorm'), ('Enterprise', 'What can we build?', 'dalaal-street'), ('Leadership', 'Who will lead?', 'boardroom-challenge'),
     ('Capital', 'How will we grow?', 'investors-arena'), ('Collaboration', 'Who will build with us?', 'startup-dealroom'), ('Impact', 'What will we leave behind?', 'founder-session')]
import os
place, sizes = {}, {}
for kind in ('wide', 'tall'):
    out = f'public/hero/{kind}'; os.makedirs(out, exist_ok=True)
    Image.open(f'{SRC}/{kind}/back.png').convert('RGB').save(f'{out}/back.webp', quality=80, method=6)
    Image.open(f'{SRC}/{kind}/front.png').save(f'{out}/front.webp', quality=72, alpha_quality=80, method=6)
    for i in range(1, 8):
        im = Image.open(f'{SRC}/{kind}/{i}.png'); W, H = im.size
        box = im.getchannel('A').point(lambda a: 255 if a > 6 else 0).getbbox()
        crop = im.crop(box); crop.save(f'{out}/{i}.webp', quality=84, alpha_quality=90, method=6)
        place[kind, i] = [f'{100*v:.3f}%' for v in (box[0]/W, box[1]/H, (box[2]-box[0])/W, (box[3]-box[1])/H)]; sizes[kind, i] = crop.size
        if kind == 'wide': crop.save(f'public/hero/pillar-{i}.webp', quality=84, method=6)
whole = Image.open(f'{SRC}/wide/all.png').convert('RGB'); whole.resize((1920, 1080)).save('public/hero/closing.webp', quality=78, method=6)
items = []
for i, (name, question, event) in enumerate(P, 1):
    style = ';'.join(f'--{k}:{v}' for k, v in zip('ltwvLTWV', place['wide', i] + place['tall', i]))
    w, h = sizes['wide', i]
    items.append(f'''            <li style="--i:{i};{style}"><button type="button" aria-pressed="false" data-question="{question}" data-event="{event}"><picture><source media="(max-aspect-ratio: 4/5)" srcset="/hero/tall/{i}.webp" /><img src="/hero/wide/{i}.webp" alt="{name}" width="{w}" height="{h}" draggable="false" /></picture></button></li>''')
for page, mark, text in (('index', '@PILLARS@', '\n'.join(items)), ('story', '@ANSWERS@', '\n'.join(f'          <li><h3>{n}</h3><p>{q}</p></li>' for n, q, _ in P))):
    open(f'{page}.html', 'w').write(open(f'{page}.src.html').read().replace(mark, text))
total = {k: sum(os.path.getsize(f'public/hero/{k}/{f}') for f in os.listdir(f'public/hero/{k}'))//1024 for k in ('wide', 'tall')}
print(total, 'KB')
