/* ---------- 你的事和别人的事中间那一句 ---------- */
// 办完自己的事，紧接着问还有谁要出事。中间发生过什么先说一句，不然人名凭空冒出来，前后接不上
// 节点、边、还有谁没定下来、看过哪几件就不用再说、话
const MEANWHILE = [
  ['geto', 'A', 'haibara', 'g1', '没过几天，七海建人和灰原雄也进了山，他们接的是一个二级任务。'],
  ['parade', 'ABC', 'getoD', 'h4 h6', '同一天夜里，夏油杰一个人打进了高专，被乙骨忧太和里香轰掉了一条手臂。'],
  ['finger', 'AC', 'yujiF okazaki', 'f2', c => flagged(c, 'host') ? '五条悟一出差，上面就把一年级的两个学生派去了少年院。' : c.st.side === 'C' ? '学校里有个叫虎杖悠仁的学生吞下了一根宿傩的手指，没过多久，他就和两个同学一起被派去了少年院。' : (tags(c).has('trait:vessel') ? '虎杖悠仁吞下了那根手指，进了高专。' : '') + '五条悟一出差，上面就把虎杖悠仁和两个同学派去了少年院。'],
  ['mahito', 'ABC', 'nagi junpei', 'm2 m4 m6 mx1 mx3', '真人找到了一个叫吉野顺平的高中生，教会了他怎么用自己的术式。'],
  ['event', 'A', 'guards', 'k2 k3 k5', '团体赛打到一半，花御从树林里闯了进来，真人趁乱摸去了忌库。'],
  ['bridge', 'AC', 'mecha', 'r2', '十月十九日，与幸吉做完了最后一笔交易，换到了一具健康的身体。'],
  ['bridge', 'ABC', 'bros', 'r1 r6', '坏相和血涂也找到了八十八桥，在桥底下碰上了高专的一年级。'],
  ['shinjuku', 'AC', 'gojo24 kashimo24 choso24', 'x0 x1 x1a x1c x1d x1e x2 x14', '五条悟和宿傩从中午打到了傍晚，后面的人一个接一个顶了上去。'],
];
function meanwhile(c) {
  const st = c.st; if (webOn(c)) return; const L = riskNow(c).map(F => F.id), at = st.path[st.i], T = MEANWHILE.filter(([n, s, who, seen]) => n === at && s.includes(st.side) && who.split(' ').some(id => L.includes(id)) && !seen.split(' ').some(id => st.seen['ev_' + id])).map(r => sayOf(c, r[4]));
  if (T.length) note(c, T.join(''));
}
