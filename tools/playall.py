# 像人一样用手机大小的页面，从开始界面一路点到结局，把看到的字按顺序打出来，用来查前后接不接得上
# 用法：python3 tools/playall.py 种子 [年代id] [截图文件夹]    要先有 play.html 和 playwright
import sys, os, random, json
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); seed = int(sys.argv[1]) if len(sys.argv) > 1 else 1; era = sys.argv[2] if len(sys.argv) > 2 else ''; pics = sys.argv[3] if len(sys.argv) > 3 else ''
random.seed(seed); s = open(os.path.join(ROOT, 'play.html'), encoding='utf-8').read(); i = s.index('关键节点停下来让你自己挑'); k = s.index('\n', i)
HOOK = ";window.__n=()=>now;window.__S=()=>S;window.__ph=()=>phase;" + ("{const L0=eraList;eraList=c=>L0(c).filter(o=>o.id==='%s');}" % era if era else '') + "\n"
page = f'/tmp/playall-{os.getpid()}.html'; open(page, 'w', encoding='utf-8').write(s[:k + 1] + HOOK + s[k + 1:])
ST = """()=>{const n=__n(),s=n&&n.step,c=n&&n.c,f=c?.st?.fight,t=q=>document.querySelector(q)?.innerText||'';return {ph:__ph(),on:!!__S().on,key:s?.key||'',t:s?.title||'',i:c?.st?.i??-9,nd:c?.st?.path?.[c?.st?.i]||'',r:f?.r||0,end:c?.st?.end?.n||'',
L:(s?.pick||[]).filter(o=>!o.off).map(o=>[o.go||o.n,o.h||'']),say:t('#tell')+'\\n'+(s?.askPick||s?.ask||''),word:t('#word'),go:t('#go'),open:document.querySelector('dialog[open]')?.id||''}}"""
TAP = "()=>document.getElementById('go').click()"; HIT = "r=>{const e=[...document.querySelectorAll('button')].find(b=>new RegExp(r).test(b.textContent)&&b.offsetParent);e?e.click():document.getElementById('go').click()}"
PICK = "k=>{const B=[...document.querySelectorAll('#pick button')].filter(b=>!b.disabled&&b.offsetParent&&!b.hasAttribute('data-stay'));B.length?B[k%B.length].click():document.getElementById('go').click()}"
seen = set(); last = ''; where = None; stuck = shot = 0
with sync_playwright() as p:
    b = p.chromium.launch(); q = b.new_context(viewport={'width': 390, 'height': 780}, has_touch=True, is_mobile=True).new_page(); q.on('pageerror', lambda e: print('页面报错', str(e)[:300])); q.on('dialog', lambda d: d.accept())
    q.goto('file://' + page); q.wait_for_function("()=>!document.getElementById('start-go').disabled&&window.__n", timeout=60000); q.wait_for_timeout(600); q.click('#start-go'); q.wait_for_timeout(900); q.evaluate("()=>{__S().spd=2}")
    for _ in range(4000):
        x = q.evaluate(ST)
        if x['open']: q.keyboard.press('Escape'); q.wait_for_timeout(120); continue
        tag = f"{x['on']}|{x['i']}|{x['nd']}|{x['key']}|{x['ph']}|{x['t']}|{x['r']}|{x['say'][:60]}"; stuck = stuck + 1 if tag == last else 0; fresh = tag != last; last = tag
        if stuck > 60: print('卡住了', tag); break
        if fresh and x['key'] != 'act':
            if (x['i'], x['nd']) != where: where = (x['i'], x['nd']); print(f"\n== {x['i']} {x['nd'] or '开局'}")
            T = [l.strip() for l in x['say'].split('\n') if len(l.strip()) > 9 and l.strip() not in seen]; seen.update(T)
            if T or x['ph'] == 'pick': print(f"[{x['key']}] " + ' / '.join(T) + ('\n    ▶ ' + ' ｜ '.join(f'{a}({h})' if h else a for a, h in x['L']) if x['ph'] == 'pick' else ''))
            if pics and x['ph'] in ('pick', 'card'): q.wait_for_timeout(200); q.screenshot(path=os.path.join(pics, f'{shot:03d}.png')); shot += 1
        if x['end'] and x['ph'] != 'pick': print('\n结局', x['end']); break
        if not x['on'] and ('天赋' in x['t'] or '还能选' in x['say'] + x['word'] or '选好了' in x['word'] + x['go'] or x['go'] in ('随机三个', '剩下的随机', '开始抽')): q.evaluate(TAP)
        elif x['key'] == 'era' and x['ph'] == 'pick': q.evaluate("k=>{const B=[...document.querySelectorAll('#pick [data-era]')];if(B.some(b=>b.getAttribute('aria-pressed')==='true'))document.getElementById('go').click();else B[k%B.length].click()}", random.randrange(99))
        elif x['key'] == 'order' and x['ph'] == 'pick': q.evaluate(HIT, '就排在这里')
        elif x['key'] == 'act' and x['ph'] == 'pick': q.evaluate(HIT, '自动打完|替我打完|打到底')
        elif x['ph'] == 'pick' and x['L']: q.evaluate(PICK, random.randrange(99))
        else: q.evaluate(TAP)
        q.wait_for_timeout(70)
    b.close()
os.remove(page)
