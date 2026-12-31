// 成就。新成就往 FEATS 里加一条：{ id, n: '名字', d: '做了什么', hard: 1 困难才有, ok(W, R, c, E) }
// ok 说这一局算不算：W 是世界，R.past 是走过的大事和结果（'parade.free' 这样），R.big 是决战，R.ln 是各条线走到第几步，E 是结局
const FEAT_KEY = 'jujutsu-feats', FEATS = [];
const featList = () => { try { return JSON.parse(localStorage.getItem(FEAT_KEY)) || {}; } catch { return {}; } };
// 刚打完的这一局新拿到哪几个
function featNew(c) { const got = featList(), R = c.st.rd, out = []; for (const f of FEATS) if (!got[f.id] && (!f.hard || c.st.hard) && f.ok(R.w, R, c, c.st.end)) { got[f.id] = new Date().toISOString().slice(0, 10); out.push(f); } if (out.length) try { localStorage.setItem(FEAT_KEY, JSON.stringify(got)); } catch {} return out; }
// 能不能从新剧情开局：有内容，而且是 2018 年以前的现代，或者那个古代已经写好了
const roadReady = c => { mindInit(); if (!Object.values(PLOT).some(b => b.last && b.out.some(o => o.end))) return 0; const o = OLD_OF[c.era.id]; if (o) return EV[OLD[o].die] && Object.values(PLOT).some(p => p.old === o) ? 1 : 0; const y = WHEN[pathOf(c.era.id)[0]]; return y >= 1989 && y < 2018.9 ? 1 : 0; };
