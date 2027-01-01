// 存档。一局能存好几份进度，读回来就从那一刻接着走
// 目录放一处，每一份单独放一处。放之前压成一串字，不压的话十几份就把浏览器给的地方占满了
// 目录里每一份记着：k 编号，id 哪一局，at 几时存的，kind 怎么来的（0 自己存的，1 大事开始前自动存的，2 读档之前替你留的）
const saveBox = (() => {
  // LZW。十五位装一个字，再往后挪三十二位，躲开控制符和落单的半个字，哪种浏览器都原样存得下
  const wide = n => n < 3 ? 1 : 32 - Math.clz32(n - 1);
  function pack(s) {
    const out = [], abc = new Map(), D = new Map(); let acc = 0, cnt = 0, w = -1;
    const put = (v, b) => { while (b-- > 0) { acc = acc << 1 | v >>> b & 1; if (++cnt > 14) { out.push(String.fromCharCode(acc + 32)); acc = cnt = 0; } } };
    for (let i = 0; i < s.length; i++) { const u = s.charCodeAt(i); if (!abc.has(u)) abc.set(u, abc.size); }
    put(s.length, 30); put(abc.size, 17); for (const u of abc.keys()) put(u, 16);
    let n = abc.size;
    for (let i = 0; i < s.length; i++) {
      const u = abc.get(s.charCodeAt(i)); if (w < 0) { w = u; continue; }
      const k = w * 65536 + u, h = D.get(k); if (h !== undefined) { w = h; continue; }
      put(w, wide(n)); D.set(k, n++); w = u;
    }
    if (w >= 0) put(w, wide(n)); if (cnt) out.push(String.fromCharCode((acc << 15 - cnt) + 32));
    return out.join('');
  }
  function unpack(z) {
    let i = 0, acc = 0, cnt = 0, size = 0, was = '';
    const get = b => { let v = 0; while (b-- > 0) { if (!cnt) { acc = z.charCodeAt(i++) - 32; cnt = 15; } v = v << 1 | acc >>> --cnt & 1; } return v; };
    const len = get(30), T = [], out = []; for (let j = get(17); j > 0; j--) T.push(String.fromCharCode(get(16)));
    for (let n = T.length; size < len; n++) {
      const k = get(wide(n)), t = k < T.length ? T[k] : was + was[0];
      if (was) T.push(was + t[0]); out.push(t); size += t.length; was = t;
    }
    return out.join('');
  }
  const MOST = 30, RING = [0, 3, 1];
  const box = key => {
    const MENU = key + '-saves', slot = k => key + '-s-' + k;
    const list = () => { try { return JSON.parse(localStorage.getItem(MENU)) || []; } catch { return []; } };
    const keep = L => localStorage.setItem(MENU, JSON.stringify(L));
    // 丢掉几份，真丢掉了几份就报几份
    const drop = f => { const L = list(), out = L.filter(f), left = L.filter(e => !f(e)); if (!out.length) return 0; try { for (const e of out) localStorage.removeItem(slot(e.k)); left.length ? keep(left) : localStorage.removeItem(MENU); } catch {} return L.length - list().length; };
    // 腾地方：从最早那份自动存的丢起，自己存的不动
    const room = () => { const e = list().filter(e => e.kind).pop(); return e ? drop(x => x.k === e.k) : 0; };
    // 存一份，新的排前面。放不下返回空的
    function add(e, text) {
      if (!e.kind && list().filter(x => !x.kind).length >= MOST) return null;
      let k; do k = Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36); while (list().some(x => x.k === k));
      const z = pack(text), own = { k, ...e }, body = unpack(z) === text ? 'z' + z : '=' + text;
      for (;;) try { localStorage.setItem(slot(own.k), body); keep([own, ...list()]); break; } catch { try { localStorage.removeItem(slot(own.k)); } catch {} if (!room()) return null; }
      // 自动存的一局只留最近几份
      if (own.kind) { const old = list().filter(x => x.id === own.id && x.kind === own.kind).slice(RING[own.kind]).map(x => x.k); if (old.length) drop(x => old.includes(x.k)); }
      return own;
    }
    const read = k => { try { const z = localStorage.getItem(slot(k)); return JSON.parse(z[0] === 'z' ? unpack(z.slice(1)) : z.slice(1)); } catch { return null; } };
    return { list, add, read, drop, room };
  };
  return Object.assign(box, { pack, unpack, MOST });
})();
