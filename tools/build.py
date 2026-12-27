# 在仓库根目录之外运行也行：把 src/ 打成根目录的 index.html + npc.json（这两个就是网页版）
import os
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
import shutil
shutil.rmtree('build',ignore_errors=True); shutil.copytree('src','build')
B='build/'
def sub(f,L):
    s=open(B+f,encoding='utf8').read()
    for a,b in L: assert s.count(a)==1,(f,s.count(a),a); s=s.replace(a,b)
    open(B+f,'w',encoding='utf8').write(s)
sub('ui.js',[("KEY = 'jujutsu-net-1'","KEY = 'jujutsu-wheel-5'")]); sub('index.html',[('<title>咒术回战转盘 演算测试</title>','<title>咒术回战转盘</title>'),('<h1 id="name">演算测试版</h1>','<h1 id="name">咒术回战转盘</h1>')])
# 把 site/ 合成一个能放到任何地方的 index.html：脚本、样式、字体、图标都装在里面
import base64, gzip, re
from pathlib import Path
site, out = Path('build'), Path('tools')
b64 = lambda p: base64.b64encode(Path(p).read_bytes()).decode()
h = (site/'index.html').read_text(encoding='utf8')
def once(a, b):
    global h
    assert h.count(a) == 1, (h.count(a), a[:80]); h = h.replace(a, b)

desc = '《咒术回战》同人转盘小游戏。先转时代，再转身份、术式和属性，然后从那个年代开始剧情，战斗里每一招都自己挑。免费，非官方。'
meta = re.search(r'<meta name="claude:search"[^>]*>', h)[0]
once(meta, f'''<meta name="description" content="{desc}">
<meta property="og:title" content="咒术回战转盘">
<meta property="og:description" content="{desc}">
<meta property="og:type" content="website">
<meta name="format-detection" content="telephone=no">
<link rel="icon" type="image/svg+xml" href="data:image/svg+xml;base64,{b64(out/'icon.svg')}">
<link rel="apple-touch-icon" href="data:image/png;base64,{b64(out/'icon180.png')}">''')
once('<link rel="preload" href="stamp.woff2" as="font" type="font/woff2" crossorigin>\n', '')
once('同人自制，设定取自芥见下下的《咒术回战》。', '同人自制，免费，和官方没有关系。设定取自芥见下下的《咒术回战》。')

# 字体挪到正文后面，页面先出来，字随后到
faces = ''
for name in ('stamp.woff2', 'chant.woff2'):
    m = re.search(r'@font-face\{[^}]*' + re.escape(name) + r'[^}]*\}\n?', h); assert m, name
    h = h.replace(m[0], ''); faces += re.sub(r"url\([^)]*\)", lambda _: f'url(data:font/woff2;base64,{b64(site/name)})', m[0].strip()) + '\n'
tags = re.findall(r'<script src="([^"]+)"></script>\n?', h)
for n, src in enumerate(tags):
    js = (site/src).read_text(encoding='utf8'); assert '</script' not in js.lower() and '<!--' not in js, src
    h = h.replace(f'<script src="{src}"></script>', (f'<style>\n{faces}</style>\n' if n == 0 else '') + f'<script>\n/* {src} */\n{js}</script>')
assert not re.search(r'(src|href)="(?!data:)[^"#]+"', re.sub(r'<script>.*?</script>', '', h, flags=re.S)), 'still points at another file'
Path('index.html').write_text(h, encoding='utf8')
raw = h.encode(); print(len(tags), 'scripts', round(len(raw)/1e6, 2), 'MB, over the wire about', round(len(gzip.compress(raw, 6))/1e6, 2), 'MB')
shutil.copy('build/npc.json','npc.json')
# play.html：头像也装在里面，下载下来双击就能玩，不用开服务器
_h, _n = Path('index.html').read_text(encoding='utf-8'), Path('npc.json').read_text(encoding='utf-8').replace('</', '<\\/')
_i = _h.index('<script')
Path('play.html').write_text(_h[:_i] + '<script>window.NPC_FACES=' + _n + '</script>' + _h[_i:], encoding='utf-8')
