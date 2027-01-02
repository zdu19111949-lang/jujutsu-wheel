/* ---------- 调伏：单独一个环节 ---------- */
// 会十种影法术、影子里还有没调伏的，一个节点单独问一次调伏还是不调伏，不占平时日常的次数
// 头一个节点在日常之前问，往后都在那个节点的事办完以后问。答应了就接着转在哪里调伏、有没有人看见（src/eye.js），再动手
// 打赢了可以接着打下一只，打输了等下个节点再来。身上有重伤的先养好再问。剧情走完以后的余生里不问
const riteKey = c => c.st.i + (c.st.next === 'turn' ? 'b' : 'a');
const riteDue = c => { const st = c.st; return !st.rest && st.i >= 0 && !st.hurt && (st.ph === 'daily' || st.ph === 'turn') && st.riteAt !== riteKey(c) && !here(c).pact && !!nextShiki(c); };
const wildLeft = c => SHIKI.filter(q => !q.fuse && !tamedOf(c).includes(q.id)).length;
function riteAsk(c) {
  const st = c.st, q = nextShiki(c), last = q.id === 'mahoraga', n = wildLeft(c);
  const L = [
    lazy({ id: 'yes', n: '调伏', t: 12, w: last ? 15 : 70, ev: riteEv(c), go: '调伏' + q.n }, () => last ? '打赢了，它从此只听你一个人的，打输了你就没命了' : `打赢了它就归你。${q.job}`),
    { id: 'no', n: '不调伏', t: 4, w: last ? 85 : 30, go: '不调伏', h: '影子里的先放着，到下个节点再问你' },
  ];
  return { key: 'tame', head: '调伏', title: '调不调伏', btn: '调伏式神', ms: .7, ask: '', tens: 1, list: L, pick: L,
    askPick: (last ? `影子里只剩下魔虚罗了，${whenOf(c) < 1700 ? '从来没有一个人调伏过它' : '禅院家几百年里没有一个人调伏过它'}。` : `影子里还有${n === 2 ? '两' : cn2(n)}种式神不听你的，下一只是${q.n}。`) + '这一回调伏还是不调伏？',
    put: o => { st.riteAt = riteKey(c); st.riteTo = st.ph; if (o.id === 'yes') doEvent(c, riteEv(c)); } };
}
// 调伏完了，回到刚才问的地方，接着过平时日常
function riteOver(c) { const st = c.st; st.gain = null; st.fight = null; st.ev = null; if (st.ph !== 'over') st.ph = st.riteTo || 'daily'; }
// 十种式神排成一排：听话的亮着，下一只圈起来，剩下的还是影子
const tenRow = c => { const T = tamedOf(c), q = nextShiki(c); return `<ol class="tens">${SHIKI.filter(x => !x.fuse).map(x => { const s = Desk.art(x.id); return `<li class="${T.includes(x.id) ? 'has' : x === q ? 'now' : ''}">${s ? `<img src="${s}" alt="">` : '<i></i>'}<span>${x.n}</span></li>`; }).join('')}</ol>`; };
