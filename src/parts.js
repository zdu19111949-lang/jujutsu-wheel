// 拆出去的小文件：一家术式的画面一个（src/fx），一处战斗背景一个（src/scenes），一个人的头像一张（pic）
// 网页版在 index.html 里写着清单 PARTS，用到谁才去下谁的。离线版没有清单，东西全装在页面里，这里就什么都不用做
const Parts = (() => {
  const { fx = {}, scenes = {}, pic = {} } = globalThis.PARTS || {}, AT = {}, GOT = {}, SCENE = {};
  // 每个文件写着 [版本, 里面有什么]。画法直接写名字，@ 是按术式画的领域，~ 是有名字的领域，# 是背景，* 是咒灵的小像
  for (const [d, L] of [['fx/', fx], ['scenes/', scenes]]) for (const f in L) for (const k of L[f][1].split(' ')) AT[k] = [d + f, L[f][0]];
  // 没下下来就隔一会儿再试，四回都不行先算了，下次用到从头再来
  const load = ([f, v]) => GOT[f] ||= new Promise(ok => {
    let n = 0; const go = () => {
      const s = document.createElement('script'); s.src = `src/${f}.js?v=${v}${n ? '&r=' + n : ''}`;
      s.onload = () => { s.remove(); ok(true); }; s.onerror = () => { s.remove(); if (++n < 4) return setTimeout(go, 500 * 3 ** n); delete GOT[f]; ok(false); };
      document.head.append(s);
    }; go();
  });
  const of = k => AT[k] && load(AT[k]), file = f => fx[f] && load(['fx/' + f, fx[f][0]]);
  // 剧情和战斗的代码网页版是后下的，见 tools/boot.js。离线版没有这回事
  const rest = () => { const R = globalThis.REST; return R && !R.done ? R : null; }, wait = {}, tells = {};
  return {
    web: !!globalThis.PARTS,
    // 后一半到齐了没有。没到齐就等到了做 fn，同一个 key 只记最后一件；tell 报下到百分之几，-1 是断在半路了，断了的话再问一次就接着下
    whole(key, fn, tell) {
      const R = rest(); if (!R) return true; if (!fn) return false;
      if (!R.tell) { R.tell = p => { for (const k in tells) tells[k]?.(p); }; R.go.push(() => { for (const k in wait) wait[k](); }); }
      if (key === 'go') delete wait.page; wait[key] = fn; tells[key] = tell; R.stuck ? R.stuck() : tell?.(R.p); return false;
    },
    resume() { rest()?.stuck?.(); },
    then(fn) { const R = rest(); R ? R.go.push(fn) : fn(); },
    // 某个画法、某家术式、某个领域、某处背景
    look: of, tech(id) { file(id); file('op-' + id); if (id === 'shadow') file('shadow-pets'); if (id === 'spirit') file('imps'); }, den: (key, id) => of('~' + key) || of('@' + id), place: id => of('#' + id),
    // 拳脚兵器这些谁都会用，头一回开打一起下
    basic() { for (const f in fx) if (f.startsWith('basic-')) file(f); },
    scene(ids, fn) { for (const id of ids.split(' ')) SCENE[id] = fn; }, scenes: SCENE,
    // 战斗背景里棋盘上面那一截远景：按能露出来的高度整块缩，横竖一个比例。太矮就不再缩，多出来的让血条盖住
    far: (top, k, lead) => Math.min(1.05, Math.max(.62, (top - lead - (lead === 44 ? 0 : 33)) / k / 180)),
    // 画不到顶的时候，把最上面那一行往上拉到头，越往上越暗：天接着是天，墙接着是墙
    up(g, w, y, sky) { if (y <= 0) return; const t = g.getTransform(), c = g.canvas, Y = Math.min(c.height - 1, Math.ceil((y + .6) * t.d)); if (sky) { g.fillStyle = sky; g.fillRect(0, 0, w, y + .5); } else g.drawImage(c, 0, Y, c.width, 1, 0, 0, w, y + 1); const q = g.createLinearGradient(0, 0, 0, y + 6); q.addColorStop(0, '#05070cf0'); q.addColorStop(1, '#05070c00'); g.fillStyle = q; g.fillRect(0, 0, w, y + 6); },
    pics: () => Object.fromEntries(Object.entries(pic).map(([k, v]) => [k, `pic/${k}.webp?v=${v}`])),
  };
})();
