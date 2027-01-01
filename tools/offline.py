# Packs the whole game into one file, dist/Manor-offline.html, that plays with no internet. Run: python3 tools/offline.py
import os; os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), ".."))
import glob,re,base64,json
src=open('index.html').read(); src=re.sub(r'url\((t/[^)]+)\)',lambda m:'url(data:font/woff2;base64,'+base64.b64encode(open(m[1],'rb').read()).decode()+')',src)
F={n:'data:image/'+('jpeg' if n.endswith('jpg') else 'png')+';base64,'+base64.b64encode(open(n,'rb').read()).decode() for n in['city.jpg']+sorted(glob.glob('[ifs]/*.*'))}
src=src.replace('<script src="engine.js"></script>','<script>window.FILES='+json.dumps(F)+'</script><script src="engine.js"></script>')
for f in('engine.js','tales.js','breakins.js','story.js','cabinet.js','premises.js','drama.js','lines.js','play.js','battle.js','arms.js','firm.js','bank.js','work.js','market.js','roam.js','tutor.js','dice.js','drive.js','art.js','alive.js','ui.js'):
    js=open(f).read(); assert '</script' not in js; t=f'<script src="{f}"></script>'; assert t in src; src=src.replace(t,'<script>\n'+js+'</script>')
open('dist/Manor-offline.html','w').write(src)
