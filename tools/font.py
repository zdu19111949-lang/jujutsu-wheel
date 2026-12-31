# 展示字体。要 fonttools、brotli 和系统里的 Noto Serif CJK Black
#   python3 tools/font.py      把代码里新出现的字补进 src/stamp.woff2，再切片
#   python3 tools/font.py cut  只重新切片
# 离线版装的是整份 src/stamp.woff2；网页版用 font/ 里的小片，浏览器用到哪个字才下哪一片。切完再跑 node tools/lean.cjs build
import re,subprocess,os,sys,json,glob,hashlib,collections
from fontTools import subset
from fontTools.ttLib import TTFont
os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..'))
rd=lambda p:open(p,encoding='utf-8').read()
FULL='src/stamp.woff2'; ALL=[n for n in rd('tools/modules.txt').split() if n.endswith('.js')]; JS=lambda *n:''.join(rd('src/'+f+'.js') for f in n if os.path.exists('src/'+f+'.js'))
text=lambda h:re.sub(r'<style.*?</style>|<script.*?</script>|<svg.*?</svg>|<[^>]+>','',h,flags=re.S)
have=lambda:set(map(chr,TTFont(FULL).getBestCmap()))
def collect():
    # 展示字体只收名称和界面短字：引号里的 n/s/dom/max/rev/ext/title/date 等，加上界面固定文字
    s=''.join(rd('src/'+f) for f in ALL)+rd('index.html'); keep=set(text(rd('index.html')))
    for m in re.finditer(r"\b(?:n|s|dom|max|rev|ext|title|full|date)\s*:\s*[^'`\n]*?['`]([^'`]*)['`]",s): keep|=set(m.group(1))
    for m in re.finditer(r"const (?:TIER|GIFT) = \[(.*?)\]",s): keep|=set(m.group(1))
    keep|=set(subprocess.check_output(['node','tools/names.js'],text=True))
    if os.path.exists('tools/loom.cjs'): keep|=set(subprocess.check_output(['node','tools/loom.cjs','glyphs'],text=True))
    for m in re.finditer(r"['`]([^'`]*[\u4e00-\u9fff][^'`]*)['`]",JS('ui','engine')+rd('tools/boot.js')): keep|=set(m.group(1))
    # 按钮、选项、招式、特效里的短字全收
    st=JS('story','fight','realm','fx','artfx','forge','ties','dolls','strolls','lives','hidden','web','night','cicada','vows','loom')+''.join(rd(f) for f in sorted(glob.glob('src/fx/*.js')+glob.glob('src/scenes/*.js')))
    for m in re.finditer(r"'([^'\n]{1,16})'",st): keep|=set(m.group(1))
    for m in re.finditer(r'`([^`\n]{1,30})`',st): keep|=set(m.group(1))
    return {c for c in keep|set('0123456789.%?，、·—+−一二三四五六G零无有抽取下看评定再个跳过联动记录概率') if c.strip() and ord(c)>31}
def cut(N=120):
    # 先用到的排前面。tools/font-first.txt 是实际玩很多局记下来的顺序：开始界面、开局天赋、抽取、打斗、剧情。没记到的按代码里出现的多少接在后面
    lab=lambda js:''.join(x for m in re.finditer(r"'([^'\n\\]{1,14})'|`([^`\n]{1,24})`|([\u4e00-\u9fff·]+): ",js) for x in m.groups() if x)
    h=rd('index.html'); first=re.search(r'<dialog[^>]*id="start"[\s\S]*?</dialog>',h)[0]
    groups=[text(h),lab(JS('data','people','town','engine')),lab(JS('ui')),lab(JS('fight','moves')),lab(JS('foes'))]+[lab(JS(f[:-3])) for f in ALL]
    G=have(); order=[]; seen=set(); known=[c for c in dict.fromkeys(text(first)+'正在加载剧情没下完点这里接着继续0123456789v.%'+rd('tools/font-first.txt')) if c in G]; order+=known; seen|=set(known)
    for g in groups:
        for c,_ in collections.Counter(c for c in g if c in G and c not in seen).most_common(): order.append(c); seen.add(c)
    order+=sorted(G-seen); os.makedirs('font',exist_ok=True)
    for f in glob.glob('font/*.woff2'): os.remove(f)
    L=[]; size=0
    for i in range(0,len(order),N):
        part=sorted(map(ord,order[i:i+N])); o=subset.Options(); o.flavor='woff2'; o.layout_features=[]; o.hinting=False; o.desubroutinize=True; o.drop_tables+=['BASE','GPOS','GSUB']
        f=subset.load_font(FULL,o); s=subset.Subsetter(o); s.populate(unicodes=part); s.subset(f); n=f'{i//N+1:02d}.woff2'; subset.save_font(f,'font/'+n,o); size+=os.path.getsize('font/'+n)
        R=[]
        for u in part:
            if R and u==R[-1][1]+1: R[-1][1]=u
            else: R.append([u,u])
        L.append([n,','.join(f'U+{a:X}' if a==b else f'U+{a:X}-{b:X}' for a,b in R)])
    json.dump({'from':hashlib.sha1(open(FULL,'rb').read()).hexdigest()[:8],'list':L},open('font/cut.json','w'),separators=(',',':')); print(len(order),'个字，切成',len(L),'片，共',size//1024,'K')
if 'cut' not in sys.argv:
    need=collect(); old=have(); new=sorted(need-old); print('要补',len(new),'个字',''.join(new))
    if new:
        open('/tmp/glyphs.txt','w',encoding='utf-8').write(''.join(sorted(need|old)))
        subprocess.check_call(['pyftsubset','/usr/share/fonts/opentype/noto/NotoSerifCJK-Black.ttc','--font-number=2','--text-file=/tmp/glyphs.txt','--flavor=woff2','--output-file='+FULL,'--layout-features=','--no-hinting','--desubroutinize'])
        print('还缺',''.join(sorted(need-have())))
cut()
