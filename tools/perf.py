# 量一招的画面卡不卡：手机那么大的屏幕，把处理器压慢四倍，一帧一帧量画图要多少毫秒
# 用法 python3 tools/perf.py 画法[,画法…] [压慢几倍]。avg 是平均一帧几毫秒，别的招都在 1 到 4 之间，超过 10 手机上就会卡
import json, os, sys, tempfile
from playwright.sync_api import sync_playwright
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'); kinds = sys.argv[1].split(','); rate = int(sys.argv[2]) if len(sys.argv) > 2 else 4
L = open(os.path.join(ROOT, 'simulator.html'), encoding='utf8').read().split('\n'); k = next(i for i, l in enumerate(L) if '关键节点停下来让你自己挑' in l); L.insert(k + 1, 'window.__fx=Fx;window.__af=ArtFx;')
page = os.path.join(tempfile.mkdtemp(), 'perf.html'); open(page, 'w', encoding='utf8').write('\n'.join(L))
RUN = """async k => { const D = __fx.DRAW, f = D[k]; if (!f) return { k, err: '没有这个画法' }; const T = []; D[k] = function (...a) { const t = performance.now(); f.apply(this, a); T.push(performance.now() - t); };
  const ms = (__af.SHOWN[k] || [900])[0]; __fx.play(k, 'e-f0', 'e-me', '#FF3B30', 1.3, ms); await new Promise(r => setTimeout(r, ms + 60)); D[k] = f; const S = [...T].sort((a, b) => a - b), at = p => +S[Math.min(S.length - 1, Math.floor(S.length * p))].toFixed(1);
  return { k, ms, avg: +(T.reduce((a, b) => a + b, 0) / T.length).toFixed(1), p90: at(.9), max: at(1) }; }"""
with sync_playwright() as p:
    b = p.chromium.launch(); cx = b.new_context(viewport={'width': 390, 'height': 844}, device_scale_factor=3, is_mobile=True, has_touch=True); q = cx.new_page()
    q.goto('file://' + page); q.wait_for_timeout(1500); q.click('#launch'); q.wait_for_timeout(3000); cx.new_cdp_session(q).send('Emulation.setCPUThrottlingRate', {'rate': rate})
    for kind in kinds: print(json.dumps(q.evaluate(RUN, kind), ensure_ascii=False)); q.wait_for_timeout(400)
    b.close()
