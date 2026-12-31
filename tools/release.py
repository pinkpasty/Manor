# Run after every change: stamps the version, so phones fetch the new files, and remakes the offline file. Run: python3 tools/release.py
import os, re, subprocess, sys, datetime
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
now = datetime.datetime.now(datetime.timezone.utc); v = f"{now.day} {now:%b} {now:%H:%M}"; n = f"{now:%Y%m%d%H%M%S}"
h = open('index.html').read()
h = re.sub(r"window\.BUILD='[^']*'", f"window.BUILD='{v}'", h)
h = re.sub(r'<script src="(\w+\.js)(?:\?v=\d+)?"></script>', lambda m: f'<script src="{m[1]}"></script>', h)
open('index.html', 'w').write(h); subprocess.run([sys.executable, 'tools/offline.py'], check=True)
h = re.sub(r'<script src="(\w+\.js)"></script>', lambda m: f'<script src="{m[1]}?v={n}"></script>', h)
open('index.html', 'w').write(h); open('version.txt', 'w').write(v + '\n'); print(v)
