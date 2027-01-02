// 在仓库根目录运行 node tests/battle-ai-v12.cjs，无第三方依赖。
// 直接使用模拟器内的脚本，跳过头像、城镇、动画和 DOM 界面。
const fs = require('node:fs');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname, '..', 'simulator.html'), 'utf8');
const scripts = [...html.matchAll(/<script\b[^>]*>([\s\S]*?)<\/script>/g)].map(m => m[1]);
const start = scripts.findIndex(s => s.includes('/* data.js */'));
const end = scripts.findIndex(s => s.includes('/* fight.js */'));
const init = html.match(/function simChar\([\s\S]*?\n\}/);
if(start<0||end<start||!init)throw Error('找不到战斗脚本或模拟器初始化函数');
const source = scripts.slice(start,end+1).join('\n')+'\n'+init[0];
const cases = function(){
;(()=>{
const assert=require('node:assert/strict');
let count=0;
const test=(name,fn)=>{fn();count++;console.log('ok',name)};
function duel(foe='nanami',art='shadow',lv=10){
 Math.random=dicer(314159);
 const c=simChar({art,foe,lv,lines:0,shiki:['k_dog','k_nue','k_toad','k_hare','k_elephant','k_orochi']});
 const f=c.st.fight,K=kit(c),u=f.foes[0];
 f.q=['me','f0','me','f0'];f.at=0;f.cell=13;u.cell=16;u.movedRound=0;u.last='';u.ce=u.ceM;u.cd={};f.meteors=[];u.hp=u.hpM;
 return {c,f,K,u};
}
test('近战将走位和远程招搭配，同轮不能再走，预告和实战相同',()=>{
 const {K,f,u}=duel();u.bodyTier=5;const move=plans(K,f)[0];const log=[];
 assert(move.step);foeAct(K,f,0,undefined,log);assert.equal(u.cell,move.step);
 assert.equal(move.n,log[0].n);assert.equal(move.val,log[0].hits[0].v);
 assert.equal(cellGap(u.cell,f.cell),2);const cell=u.cell;foeAct(K,f,0);assert.equal(u.cell,cell);
});
test('远程拉开距离，束缚阻止移动',()=>{
 const {K,f,u}=duel('jogo');u.cell=14;
 const a=enemyDecision(K,f,0);assert.equal(cellGap(a.step,f.cell),3);
 u.pinUntil=f.r;assert.equal(enemyDecision(K,f,0).step,undefined)
});
test('移动不会穿过占位，近战只能在到达后命中',()=>{
 const {K,f,u}=duel();u.bodyTier=5;K.foes[0].his=K.foes[0].his.filter(contactMove);
 const p=K.recruit('k_dog');p.cell=15;f.pals=[p];p.off=0;
 const path=walkPath(f,u,f);assert(!path.includes(15));assert.equal(path.length,2);
 f.pals=[];const hp=f.hp;foeAct(K,f,0);assert.equal(f.hp,hp);
 assert.equal(cellGap(f.cell,u.cell),2);f.r++;foeAct(K,f,0);assert(f.hp<hp);assert.equal(cellGap(f.cell,u.cell),1);
});
test('分辨双方陨石范围，束缚下不能逃离',()=>{
 const {K,f,u}=duel('jogo');u.cell=16;
 f.meteors=[{cell:14,by:'me',due:f.r}];const a=enemyDecision(K,f,0);
 assert.equal(a.step%6,5);assert.equal(dangerCost(f,a.step,true),0);assert.equal(dangerCost(f,16,false),0);
 u.pinUntil=f.r;assert.equal(enemyDecision(K,f,0).step,undefined)
});
test('绕开潜影中的本体、遵守强制锁定、目标阵亡重算',()=>{
 const {K,f,u}=duel('toji'); const p=K.recruit('k_orochi');p.cell=15;f.pals=[p];
 assert.equal(enemyDecision(K,f,0,'0').to,0);
 f.shadowRound=f.r;assert.equal(enemyDecision(K,f,0).to,0);const hp=f.hp;foeAct(K,f,0);assert.equal(f.hp,hp);
 p.hp=0;assert.equal(enemyDecision(K,f,0).o,enemyWait);f.r++;
 assert.equal(enemyDecision(K,f,0,'0').to,undefined);
});
test('手动召唤后不擅自出招，托管允许发指令',()=>{
 const {c,f}=duel();doMove(c,'w0@0@0@14,8');
 assert.equal(f.pals.length,2);assert(f.pals.every(q=>!q.autoAct));
 const K=kit(c);assert(petOrders(K,f).some(o=>!o.off));
 const best=advise(K,f);assert(best.startsWith('pet_'),best);
 const prev=f.ap;doMove(c,best);assert.equal(f.ap,prev);assert(f.log.some(e=>e.by==='pal'));
 assert(f.pals.every(q=>!q.autoAct));assert(!petOrders(kit(c),f).some(o=>o.id===best&&!o.off));
});
test('多次操作不触发插招，主动结束后敌方行动',()=>{
 const {K,f}=duel();const n=()=>lineup(cloneF(f)).filter(t=>t[0]==='f').length,before=n();
 f.pals.push(K.recruit('k_hare'),K.recruit('k_nue'));settleCells(f);
 assert.equal(n(),before);
 const g=cloneF(f);g.q=['me','f0','f0'];g.first='me';
 for(let i=0;i<4;i++){const log=[];apFinish(K,g,log,false);assert(!log.some(e=>e.by==='foe'));assert.equal(repliesLeft(g),2)}
 const log=[];take1(K,g,'apEnd',log);assert.equal(log.filter(e=>e.by==='foe').length,2);
});
test('首招后不能潜影，技能菜单和伤害一致',()=>{
 const {c,f,K}=duel('nanami','shadow',9);const action=menu(c,K,f).find(o=>o.n==='影中突袭');const hp=f.foes[0].hp;
 doMove(c,action.id);assert.equal(hp-f.foes[0].hp,action.val);assert(block(kit(c),f,K.mine.find(o=>o.hideInShadow)));
});
test('浸湿后优先打雷伤',()=>{
 const {K,f,u}=duel(); const a={...K.foes[0].his[0],n:'A',base:300,element:'火'},b={...a,n:'B',base:250,element:'雷'};
 K.foes[0].his=[a,b];assert.equal(enemyDecision(K,f,0).o,a);
 f.wetUntil=f.r;assert.equal(enemyDecision(K,f,0).o,b);
});
test('步数走完以前都免费，走完再走一步扣一点，只有一次，跨轮刷新',()=>{
 assert.deepEqual([1,5,6,9,10,15].map(bodySteps),[1,1,2,2,3,3]);
 const {c,f}=duel();c.stats.body=6;
 const before=f.ap;
 doMove(c,'walk_me_14');assert.equal(f.ap,before);assert.equal(stepsLeft(f,f),1);
 assert(fieldSteps(f).filter(o=>o.walk==='me').every(o=>o.ap.cost===0&&o.steps===1));
 doMove(c,'walk_me_15');assert.equal(f.ap,before);assert.equal(stepsLeft(f,f),0);
 assert(fieldSteps(f).filter(o=>o.walk==='me').every(o=>o.ap.cost===1&&o.steps===1));
 doMove(c,'walk_me_14');assert.equal(f.ap,before-1);
 assert(!fieldSteps(f).some(o=>o.walk==='me'));f.r++;assert.equal(stepsLeft(f,f),2);
 f.pinUntil=f.r;assert(!fieldSteps(f).some(o=>o.walk==='me'));
});
test('体质与体术独立，面板和开战一致',()=>{
 for(const fight of [5,11]){
 const opt={art:'shadow',foe:'jogo',lv:9,shiki:['k_dog'],custom:{body:5,fight}};
 const p=simChar({...opt,panelOnly:true}),c=simChar(opt);kit(c);
 assert.equal(p.grade,c.grade);assert.equal(c.stats.fight,fight);assert.equal(stepsLeft(c.st.fight,c.st.fight),1);
 }
});
test('敌方近战走两格后不能重复移动',()=>{
 const {K,f,u}=duel();K.foes[0].his=K.foes[0].his.filter(contactMove);
 assert.equal(stepsLeft(f,u),2);foeAct(K,f,0);assert.equal(cellGap(f.cell,u.cell),1);assert.equal(stepsLeft(f,u),0);
});
test('式神独立走位，无法穿越占位',()=>{
 const {c,K,f}=duel();const p=K.recruit('k_dog');p.cell=14;f.pals=[p];
 const before=stepsLeft(f,f);assert(!strideMap(f,f,2).has(14));
 doMove(c,'walk_p0_8');assert.equal(p.cell,8);assert.equal(stepsLeft(f,f),before);assert.equal(p.stepsUsed,1);
});
test('够不着就放不出来，走近了才行；走满以后还能花一点再走',()=>{
 const {c,f,u}=duel();c.stats.body=5;const before=f.ap;
 doMove(c,'walk_me_14');assert.equal(f.ap,before);
 const K=kit(c),m=K.mine.find(o=>contactMove(o)&&apInfo(K,f,o).cost<before-1);
 assert(m);assert.equal(block(K,f,m),'还差1格');
 doMove(c,'walk_me_15');assert.equal(f.ap,before-1);assert.equal(walkAllowance(f,f),0);
 const k=kit(c),cost=apInfo(k,f,k.on[m.id]).cost;assert.equal(block(k,f,k.on[m.id]),'');doMove(c,m.id);assert.equal(f.ap,before-1-cost);
});
test('替我出招会先走近再打',()=>{
 const {c,f,u}=duel();f.cell=13;u.cell=16;u.hp=1;
 const K=kit(c);K.mine=K.mine.filter(o=>contactMove(o)&&block(K,f,o)==='还差2格');assert(K.mine.length);
 const id=advise(K,f);assert(id.startsWith('walk_me_'),id);doMove(c,id);assert.equal(cellGap(f.cell,u.cell),1);
 const k=kit(c);k.mine=k.mine.filter(contactMove);assert(!block(k,f,k.on[advise(k,f).split('@')[0]]));
});
test('最后一点移动直接结束回合，式神独立计费',()=>{
 const {c,K,f}=duel();const p=K.recruit('k_dog');p.cell=14;f.pals=[p];f.ap=1;
 doMove(c,'walk_p0_8');assert.equal(f.ap,1);assert(fieldSteps(f).some(o=>o.walk==='me'&&!o.ap.cost));
 const r=f.r;doMove(c,'walk_p0_7');
 // 步数走完再走一步要花掉最后那一点，这一轮就结束
 for(let n=0;n<4&&f.r===r&&f.hp>0&&!f.ask;n++){const q=fieldSteps(f).find(o=>o.walk==='p0'&&o.steps===1);if(!q)break;doMove(c,q.id)}
 assert(f.r>r||f.hp<=0||f.ask);assert(f.log.some(e=>e.by==='foe'));
});
test('直线贯穿不打侧面，扇形有方向，追踪最多三人，领域覆盖全场',()=>{
 const {f,u}=duel();f.cell=12;u.cell=14;
 const units=[u,{cell:15},{cell:20},{cell:17},{cell:0}];
 const zone=n=>castArea(f,f,{n,base:1},u,units);
 assert.deepEqual(zone('穿血').hit.map(q=>q.cell),[14,15,17]);
 assert.deepEqual(zone('大水').hit.map(q=>q.cell),[14,15,20]);
 // 追几个人看咒操：准一级起三个，弱特起四个
 f.st={...f.st,ctl:7};assert.equal(zone('火砾虫').hit.length,3);
 f.st={...f.st,ctl:9};assert.equal(zone('火砾虫').hit.length,4);
 assert.equal(castArea(f,f,{dom:1},u,units).hit.length,5);
 assert(!castArea(f,f,{n:'压顶'},units[1],units).legal);
});
test('漏瑚火山口锁格一轮，移出免伤，走入受伤，只扣一次咒力',()=>{
 const {K,f,u}=duel('jogo');f.cell=14;u.cell=17;u.pinUntil=f.r;
 const a=K.recruit('k_dog'),b=K.recruit('k_nue');a.cell=15;b.cell=19;f.pals=[a,b];
 const fire=K.foes[0].his.find(o=>o.n==='火山口');K.foes[0].his=[fire];
 const hp=f.hp,ce=u.ce,log=[];foeAct(K,f,0,'0',log);
 assert.equal(log[0].hits.length,0);assert.equal(f.hp,hp);assert.equal(u.ce,ce-fire.cost);
 const m=f.meteors[0];assert(m.vent);assert.equal(m.cell,15);assert.equal(m.due,f.r+1);
 assert.equal(battleTiles.filter(j=>inStrike(m,j)).length,9);assert.equal(dangerCost(f,13),0);
 assert.notEqual(enemyDecision(K,f,0).o,fire);
 dropMeteors(K,f,log);assert.equal(log.length,1);
 f.cell=13;a.cell=12;b.cell=14;f.r++;dropMeteors(K,f,log);
 assert.equal(f.hp,hp);assert.equal(log.at(-1).ventCell,15);
 assert.deepEqual(log.at(-1).hits.map(h=>h.p),[1]);assert(b.hp<b.hpM);
 assert.equal(f.meteors.length,0);assert.equal(u.ce,ce-fire.cost);
});
test('火山口在角落可躲开，陨仍覆盖5×5',()=>{
 const {K,f,u}=duel('jogo');u.cell=4;f.cell=0;u.pinUntil=f.r;
 const fire=K.foes[0].his.find(o=>o.n==='火山口');K.foes[0].his=[fire];
 const log=[],p=plans(K,f)[0];assert.deepEqual(p.zone,[0,1,6,7]);assert(p.delayed);
 foeAct(K,f,0,undefined,log);f.cell=2;f.r++;dropMeteors(K,f,log);
 assert.equal(log.at(-1).n,'火山口·落空');assert.equal(log.at(-1).hits.length,0);
 assert.equal(battleTiles.filter(j=>inStrike({cell:14},j)).length,25);
});
test('失控魔虚罗不强制全体锁敌，旧队列也能优先击杀近身目标',()=>{
 const {K,f,u}=duel('toji');f.wild=K.beast();f.wild.cell=0;u.cell=34;f.cell=35;f.hp=1;
 assert(!lineup(f).some(t=>t.includes('>w')));
 f.saves=1;assert.deepEqual(enemyDecision(K,f,0,'w'),enemyDecision(K,f,0));
 f.saves=0;assert.equal(enemyDecision(K,f,0,'w').to,undefined);
});
test('玩家火山口：预览与命中相同，切换目标重算，够不着就放不出来',()=>{
 const {f,c,K,u}=duel('nanami','volcano');f.cell=12;u.cell=14;
 f.foes.push({...u,cell:15},{...u,cell:17});K.foes.push(K.foes[0],K.foes[0]);
 const o=K.mine.find(o=>o.n0==='火山口');assert(o);
 const info=menu(c,K,f).find(m=>m.id===o.id);assert.equal(info.count,2);
 assert.deepEqual(aims(K,f,o),[0,1]);f.at=2;assert.equal(block(K,f,o),'还差1格');f.at=0;
 const log=[];take1(K,f,o.id,log);assert.deepEqual(log[0].hits.map(h=>h.i),[0,1]);
});
test('满象以自身为起点，水扇与压顶范围独立',()=>{
 const {f,K,u}=duel();const p=K.recruit('k_elephant');p.cell=12;f.pals=[p];u.cell=15;
 f.foes.push({...u,cell:21},{...u,cell:17});f.q.unshift('p0');
 const list=petOrders(K,f);assert.equal(list.find(a=>a.n==='大水').count,2);
 assert(list.find(a=>a.n==='压顶').off.includes('射程'));
 const log=[];commandPet(K,f,list.find(a=>a.n==='大水').id,log);
 assert.deepEqual(log[0].hits.map(h=>h.i),[0,1]);
});
test('贯牛只能直冲，身前阻挡时不能绕路',()=>{
 const {f,K,u}=duel();const p=K.recruit('k_ox');p.cell=12;f.cell=0;f.pals=[p];f.q.unshift('p0');
 const ox=()=>petOrders(K,f).find(a=>a.n==='直撞');
 u.cell=16;assert.deepEqual(ox().zone,[13,14,15,16]);assert(ox().range.includes('100%'));
 u.cell=10;assert.equal(oxLine(f,p,u).name,'未对齐直线');
 assert(!ox().off);assert(ox().setup!=null);u.cell=16;
 const d=K.recruit('k_dog');d.cell=14;f.pals.push(d);assert(oxLine(f,p,u).wait);assert(!ox().line.includes(14));
 f.pals.pop();const log=[];commandPet(K,f,ox().id,log);assert.equal(p.cell,15);assert(log[0].x.some(t=>t.includes('100%')));
});
test('圆鹿治疗限周围两格',()=>{
 for(const cell of [0,14]){
  const {f,K,u}=duel();const p=K.recruit('k_deer');p.cell=15;f.pals=[p];f.q.unshift('p0');f.cell=cell;f.hp-=200;
  const hp=f.hp;commandPet(K,f,petOrders(K,f).find(a=>a.n==='鹿角').id,[]);
  assert.equal(f.hp>hp,cell===14);
 }
});
test('手动走位后仍能直撞，预览与落点、伤害一致',()=>{
 const {c,K,f,u}=duel();const p=K.recruit('k_ox');p.cell=6;f.cell=0;u.cell=16;f.pals=[p];f.q.unshift('p0');
 const before=f.ap;doMove(c,'walk_p0_12');
 const ox=petOrders(kit(c),f).find(a=>a.n==='直撞');assert(!ox.off);assert.equal(ox.ap.cost,0);
 const hp=u.hp;doMove(c,ox.id);assert.equal(f.ap,before);assert.equal(p.cell,15);assert.equal(hp-u.hp,Math.min(hp,ox.damage));
});
test('贯牛一键对位后直撞，禁止越过障碍和束缚',()=>{
 const {K,f,u}=duel();const p=K.recruit('k_ox');p.cell=12;f.cell=0;u.cell=10;f.pals=[p];f.q.unshift('p0');
 const ox=()=>petOrders(K,f).find(a=>a.n==='直撞');
 p.pinUntil=f.r;assert.match(ox().off,/捆住/);delete p.pinUntil;
 const preview=ox(),before=f.ap;assert(preview.setup!=null);assert(preview.line.length);
 commandPet(K,f,preview.id,[]);assert.equal(p.cell,preview.step);assert.equal(f.ap,before);
 assert.equal(ox().off,'这一轮出过手了');
});
test('玉犬还有步数的时候扑过去不花点，步数走完再扑扣一点，都真咬得到',()=>{
 const {c,K,f,u}=duel();const p=K.recruit('k_dog');p.cell=7;f.cell=0;u.cell=16;f.pals=[p];f.q.unshift('p0');
 doMove(c,'walk_p0_14');assert.equal(petOrders(kit(c),f).find(a=>a.n==='撕咬').ap.cost,0);p.stepsUsed=9;const before=f.ap,cmd=petOrders(kit(c),f).find(a=>a.n==='撕咬');
 assert.equal(cmd.ap.cost,1);assert(!cmd.off);const hp=u.hp;doMove(c,cmd.id);assert.equal(f.ap,before-1);assert(u.hp<hp);assert.equal(p.cell,cmd.setup);
});
test('贯牛甩头击退与预览一致，受阻停止，直撞接续助跑',()=>{
 for(const [start,target,block,end,push] of [[12,13,0,15,2],[12,13,15,14,1],[16,17,0,17,0],[7,14,0,28,2]]){
  const {K,f,u}=duel(),p=K.recruit('k_ox');
  f.cell=block;p.cell=start;u.cell=target;f.pals=[p];f.q.unshift('p0');u.hp=u.hpM=100000;
  const o=petOrders(K,f).find(a=>a.n==='甩头'),log=[];
  assert.equal(o.push,push);commandPet(K,f,o.id,log);
  assert.equal(u.cell,end);assert.equal(log[0].hits[0].v,o.damage);
  f.r++;f.q.unshift('p0');
  const ox=petOrders(K,f).find(a=>a.n==='直撞');
  assert.equal(ox.line.length,push);assert(ox.range.includes((25*push)+'%'));
  const next=[];commandPet(K,f,ox.id,next);
  assert.equal(next[0].hits[0].v,ox.damage);
  assert.equal(u.cell,end+(end===15?1:end===28?7:0));
 }
 assert.deepEqual([0,1,2,3,4,5].map(oxBonus),[0,25,50,100,300,400]);
});
test('潜影状态随回合写入回放，现身后解除',()=>{
 const {f}=duel();assert(!mark(f).submerged);
 f.shadowRound=f.r;const hidden=mark(f);f.r++;
 assert(hidden.submerged);assert(!mark(f).submerged);
});
test('贯牛全程直撞魔虚罗，显示与实伤一致',()=>{
 const {f,K,u}=duel('mahoraga','shadow',12),p=K.recruit('k_ox');
 f.cell=0;p.cell=12;u.cell=17;f.pals=[p];f.q.unshift('p0');
 const o=petOrders(K,f).find(a=>a.n==='直撞'),log=[],hp=u.hp;
 assert(o.range.includes('300%'));assert.equal(o.damage,4*K.pal(p).find(m=>m.n==='直撞').base);
 commandPet(K,f,o.id,log);assert.equal(hp-u.hp,Math.min(hp,o.damage));assert.equal(log[0].hits[0].v,o.damage);
});
test('魔虚罗贴身剑击只砍一人，横扫命中八邻格，墙角不跨行',()=>{
 const {f,K,u}=duel(),p=K.recruit('mahoraga');
 f.pals=[p];p.cell=14;f.cell=0;u.cell=15;f.q.unshift('p0');
 f.foes.push({...u,cell:7},{...u,cell:16});
 const orders=petOrders(K,f),sword=orders.find(a=>a.n===EXOR),sweep=orders.find(a=>a.n==='横扫');
 assert.deepEqual(sword.zone,[15]);assert.equal(sword.count,1);
 assert.deepEqual(sweep.zone,[7,8,9,13,15,19,20,21]);assert.equal(sweep.count,2);
 const log=[];commandPet(K,f,sweep.id,log);assert.deepEqual(log[0].hits.map(h=>h.i),[0,1]);
 p.cell=5;u.cell=4;
 assert.deepEqual(friendlyArea(f,p,K.pal(p).find(a=>a.sweep)).cells,[4,10,11]);
});
test('魔虚罗重拳不穿人，受阻时预览不虚报',()=>{
 for(const block of [0,16]){
  const {f,K,u}=duel(),p=K.recruit('mahoraga');
  f.cell=block;f.pals=[p];p.cell=14;u.cell=15;f.q.unshift('p0');
  const punch=petOrders(K,f).find(a=>a.n==='重拳');
  assert.equal(punch.push,block?0:1);commandPet(K,f,punch.id,[]);assert.equal(u.cell,block?15:16);
 }
});
test('失控魔虚罗超距只走位，不隔空触发判定，靠近后横扫',()=>{
 const {K,f,u}=duel('jogo'),w=f.wild=K.beast();f.cell=30;w.cell=0;u.cell=5;
 const hp=u.hp,log=[];assert(!stake(K,f,'w',log));wildAct(K,f,log);
 assert.equal(u.hp,hp);assert.equal(log.at(-1).n,'移动');assert.equal(cellGap(w.cell,0),3);
 f.r++;w.cell=14;u.cell=15;f.foes.push({...u,cell:7},{...u,cell:16});
 K.foes.push(K.foes[0],K.foes[0]);
 const preview=plans(K,f).wild;assert.equal(preview.n,'横扫');
 wildAct(K,f,log);assert.deepEqual(log.at(-1).hits.map(h=>h.i),[0,1]);
 assert.equal(log.at(-1).hits[0].v,preview.val);
});
test('敌方魔虚罗被束缚时无远程攻击，移动后横扫预告与结算一致',()=>{
 const {K,f,u}=duel('mahoraga');u.cell=0;f.cell=5;u.pinUntil=f.r;
 assert(!enemyDecision(K,f,0).o.base);delete u.pinUntil;
 f.cell=15;u.cell=12;const p=K.recruit('k_dog');p.cell=8;f.pals=[p];
 K.foes[0].his=K.foes[0].his.filter(o=>o.sweep);
 const plan=plans(K,f)[0],log=[];assert.equal(plan.n,'横扫');
 foeAct(K,f,0,undefined,log);assert.equal(u.cell,plan.step);
 assert.deepEqual(plan.zone,adjacentTiles(u.cell));assert.equal(log[0].hits.length,[f,p].filter(q=>plan.zone.includes(q.cell)).length);
});
test('弱特六点内能叫出黑白玉犬、鵺、虾蟆，还能留咒力',()=>{
 const {c,f}=duel('jogo','shadow',9);
 let cost=0,ap=0;
 for(const id of ['k_dog','k_nue','k_toad']){
  const K=kit(c),o=K.mine.find(o=>o.join===id);
  assert(!block(K,f,o));cost+=price(f,o);ap+=apInfo(K,f,o).cost;
  const cells=summonSlots(f).slice(0,summonCount(K,f,o));
  doMove(c,o.id+'@0@0@'+cells.join(','));
 }
 assert.equal(ap,6);assert(cost<=f.ceM*.7);assert.equal(f.pals.length,4);
 assert.deepEqual(f.pals.map(p=>p.id),['k_dog','k_dog','k_nue','k_toad']);
});
test('召唤费不会随效率提高而上涨，重型式神保留高消耗',()=>{
 const {c,f}=duel('jogo','shadow',9);
 const base=summonCost(c,'k_nue');c.stats.eff+=3;assert.equal(summonCost(c,'k_nue'),base);
 assert(summonCost(c,'k_elephant')>base*1.8);
 assert.equal(summonCost(c,'mahoraga'),Math.round(f.ceM*.9));
 assert(fuseCost(c,['k_nue','k_dog'])>base);
});
test('普通战斗开局玩家先动，体术差距、腿伤和多人战不抢先手',()=>{
 for(const group of [false,true]){
  const c=simChar({art:'shadow',lv:5,foe:'toji',shiki:['k_dog'],group});
  const f=c.st.fight;assert.equal(f.q[0],'me');assert.equal(f.hp,f.hpM);
  assert(!f.log.some(e=>e.by==='foe'));
  c.scars=[{k:'leg'}];brawl(c,f);assert.equal(f.q[0],'me');assert.equal(tuneOf(c).take,1.1);
  assert.equal(newFight(c,'toji',{id:'siege1',kill:2},['g2']).q[0],'me');
 }
});
test('咒灵只在狩猎或围剿中被多人围攻时让出开局第一招',()=>{
 const {c}=duel();c.kind={...c.kind,id:'curse'};
 for(const id of ['siege1','hunt12','sim','hunt']){
  for(const gang of [[],['g2','g1']]){
   const f=newFight(c,'nanami',{id,kill:2},gang);
   const ambush=gang.length>0&&['siege1','hunt12'].includes(id);
   assert.equal(f.q[0],ambush?'f0':'me');if(ambush)assert.equal(f.q[1],'me');
   f.r++;assert.equal(lineup(f)[0],'me');
  }
 }
});
test('弱特有两项标特强项，面板、入场和回放评级一致',()=>{
 for(const art of ['shadow','infinity','shrine','volcano','blood','ice','frame','boogie']){
  for(const lv of [6,7,8,9,10,11,12,13]){
   const opt={art,lv,foe:'mahoraga',shiki:['k_dog']};
   const p=simChar({...opt,panelOnly:true}),c=simChar(opt),r=replay(snap(c),[],true).c;
   assert.equal(p.grade,lv,art+' '+lv);assert.equal(c.grade,lv);assert.equal(r.grade,lv);
   const axis=['body','fight','out','cap','ctl','eff'];
   for(const k of axis){assert.equal(p.stats[k],r.stats[k]);assert.equal(c.stats[k],p.stats[k])}
   if(lv===9){
    assert.deepEqual(axis.map(k=>p.stats[k]).sort((a,b)=>a-b),[8,8,8,8,10,10]);
    if(art==='shadow')assert.equal(p.stats.cap+p.stats.ctl,20);
   }
  }
 }
});
test('法轮显示适应转数、减伤和无下限进度',()=>{
 const {u}=duel('mahoraga');assert.equal(wheelOf(u).g,0);
 learnt(u,'p','重拳');assert.deepEqual(wheelOf(u).l,[['重拳',60]]);
 u.turn=1;assert(wheelOf(u).partial);assert.equal(wheelOf(u).g,2);
 u.turn=2;assert(!wheelOf(u).partial);assert.equal(wheelOf(u).l[0][1],100);
});
test('兔群撞人算打击，分身算在一起，出手不触发复制，普通对手不受影响',()=>{
 for(const id of ['mahoraga','jogo']){
  const {K,f,u}=duel(id),log=[];
  for(let i=0;i<3;i++){
   const p=K.recruit('k_hare');p.cell=15;f.pals=[p];
   palAct(K,f,0,log,{o:K.pal(p)[i%2],area:[0]});
   assert.equal(log.at(-1).hits[0].v,1);
   assert.equal(p.hares,1);
   if(id==='mahoraga')assert.deepEqual(wheelOf(u).l,[['打击',[60,84,92][i]]]);
  }
  if(id==='mahoraga')assert.equal(wheelOf(u).g,3);
 }
});
test('脱兔每轮逐只复制，单体不溢伤，范围清空同格，死亡后不复制',()=>{
 const {K,f,u}=duel('jogo'),p=K.recruit('k_hare');p.cell=15;f.pals=[p];
 const power=()=>petDamage(K,f,p,K.pal(p)[0],u,[],false,p.last);
 assert.equal(p.hp,1);assert.equal(power(),1);
 for(const n of [2,4,8,16,32,64]){
   bell(K,f,[]);assert.equal(p.hares,n);assert.equal(power(),n);assert.equal(p.hp,1);
 }
 assert.equal(wound(p,10000,{},[],[]),1);assert.equal(power(),63);
 bell(K,f,[]);assert.equal(p.nm,'脱兔×126');
 assert.equal(wound(p,1,{},[],[],null,true),126);assert.equal(p.hp,0);
 bell(K,f,[]);assert.equal(p.hares,0);
});
test('式神的牙和爪子算斩击，冲撞踩压算打击，跟自己的招共用，水另算',()=>{
 const {K,f,u}=duel('mahoraga'),dog=K.recruit('k_dog'),tiger=K.recruit('k_tiger'),ox=K.recruit('k_ox'),e=K.recruit('k_elephant');
 const [a,b]=K.pal(dog);learnt(u,petKey(dog,a),'斩击');
 assert.equal(adapted(u,petKey(dog,b)),.4);assert.equal(adapted(u,petKey(tiger,K.pal(tiger)[0])),.4);
 assert.equal(adapted(u,wheelKey(u,{k:'cut',id:'x'},'物理')),.4);
 const [water,fall]=K.pal(e);learnt(u,petKey(e,water),'水');
 assert.equal(adapted(u,petKey(e,fall)),1);assert.equal(adapted(u,petKey(ox,K.pal(ox)[0])),1);
 learnt(u,wheelKey(u,{k:'hit',id:'y'},'物理'),'打击');
 assert.equal(adapted(u,petKey(e,fall)),.4);assert.equal(adapted(u,petKey(ox,K.pal(ox)[0])),.4);
});
test('适应过的那一类连带效果也不灵，捆第一下管用，第二下就捆不住',()=>{
 const {K,f,u}=duel('mahoraga'),log=[];
 const hit=()=>{const p=K.recruit('k_orochi');p.cell=15;f.pals=[p];u.weak=1;u.pinUntil=0;palAct(K,f,0,log,{o:K.pal(p).find(o=>o.n==='缠身'),area:[0]});return [u.pinUntil>=f.r,u.weak<1]};
 assert.deepEqual(hit(),[true,true]);assert.deepEqual(hit(),[false,false]);
 assert(log.at(-1).x.some(t=>t.includes('也捆不住它了')));
 const g=duel('jogo'),p=g.K.recruit('k_orochi');
 for(let i=0;i<2;i++){p.cell=15;g.f.pals=[p];g.u.pinUntil=0;palAct(g.K,g.f,0,[],{o:g.K.pal(p).find(o=>o.n==='缠身'),area:[0]});assert(g.u.pinUntil>=g.f.r)}
});
test('自己的魔虚罗也不锁伤害，打不死就合上一半',()=>{
 const {K}=duel('jogo','shadow',12),q=K.recruit('mahoraga')||makora(duel('jogo','shadow',12).c,1,1);
 const x=[];q.hp=q.hpM;assert.equal(wound(q,1000,{id:'z'},x,[],'e'),1000);assert.equal(q.hp,q.hpM-500);assert(x.some(t=>t.includes('伤口合上了')));
 q.hp=q.hpM;wound(q,q.hpM+1,{id:'z'},[],[],'e');assert.equal(q.hp,0);
});
test('魔虚罗一招够狠就能一下打死，打不死伤口合上一半，法阵越转出手越重，同一类招越打越轻',()=>{
 const {c,K,f,u}=duel('mahoraga','shrine',11);
 const oven=duel('sukuna').K.foes[0].his.find(o=>o.fire);
 assert.equal(u.hpM,Math.round(oven.base*.8));assert.equal(u.hpM,2706);
 assert.equal(hurtFoe(u,99999),99999);assert.equal(u.hp,0);
 u.hp=u.hpM-1000;const x=[];wheelMend(u,1000,x);assert.equal(u.hp,u.hpM-500);assert.equal(x.length,1);
 wheelMend(u,5000,[]);assert.equal(u.hp,u.hpM);u.hp=0;wheelMend(u,1000,[]);assert.equal(u.hp,0);
 const o=K.foes[0].his.find(m=>m.base),w=weigh(K,f,0,o);
 u.cog=3;assert(Math.abs(weigh(K,f,0,o)/w-1.6)<1e-9);u.cog=9;assert(Math.abs(weigh(K,f,0,o)/w-2)<1e-9);u.cog=0;
 u.hp=1000;bell(K,f,[]);assert.equal(u.hp,1000);
 // 吃过一刀，别的刀也跟着轻，火不受影响
 u.hp=u.hpM;u.cell=14;const cut=K.mine.filter(m=>m.k==='cut'&&m.base),fire=K.mine.find(m=>m.fire),was=power1(K,f,cut[1],u),hot=fire&&power1(K,f,fire,u);
 learnt(u,wheelKey(u,cut[0],'物理'),'斩击');
 assert(Math.abs(power1(K,f,cut[1],u)/was-.4)<.02);if(hot)assert.equal(power1(K,f,fire,u),hot);
 assert.deepEqual(wheelOf(u).l,[['斩击',60]]);
 // 一轮里走过了也照样追
 u.movedRound=f.r;u.stepsUsed=9;u.cell=17;f.cell=13;assert(stepsLeft(f,u)>0);assert(enemyDecision(K,f,0).step!=null);
});
test('你叫出来的魔虚罗一站起来自己打两下，往后每轮两下',()=>{
 const {c,f,K}=duel('sukuna','shadow',13);c.shiki=SHIKI.filter(q=>!q.fuse).map(q=>q.id);finish(c);
 const k=kit(c),o=k.mine.find(m=>m.n==='魔虚罗'),log=[];f.ce=f.ceM;
 f.q=['me'];k.spawn=[15];act(k,f,o.id,log);
 const i=f.pals.findIndex(p=>p.id==='mahoraga');assert(i>=0);
 assert.equal(f.q.filter(t=>t==='p'+i).length,2);assert.equal(f.pals[i].eager,f.r);
 assert.equal(lineup(f).filter(t=>t==='p'+i).length,2);
 assert(k.pal(f.pals[i])[0].base>Math.max(...k.pal(k.recruit('k_tiger')).map(m=>m.base)));
});
test('魔虚罗未死，调伏超时不能靠血量比例获胜',()=>{
 const {K,f,u}=duel('mahoraga');
 f.r=endOf(f);f.q=[];u.hp=10;f.hp=f.hpM;
 assert.equal(flow(K,f,[]),-1);assert(u.hp>0);
});
test('中场起步，超特影缚接两格贯牛无法单独击杀',()=>{
 const {c,f,u}=ritualLayout(12);
 for(const key of ['walk_me_7','w7@0@0@12','m3','pet_0_m0']){
   if(key==='pet_0_m0')assert.equal(petOrders(kit(c),f).find(o=>o.id===key).line.length,2);
   doMove(c,key);
 }
 assert.equal(f.r,1);assert(u.hp>0);
});
// 开打它先动了一下手，摆站位的测试把两边放回原处，要看它先动手的传 raw
function ritualLayout(lv,raw){
 Math.random=dicer(314159);
 const c=simChar({art:'shadow',lv,lines:0,foe:'mahoraga',shiki:SHIKI.filter(q=>!q.fuse&&q.id!=='mahoraga').map(q=>q.id)});
 c.st.ev=riteEv(c);startFight(c,'mahoraga');
 const f=c.st.fight,u=f.foes[0];if(!raw){f.cell=13;u.cell=15;f.hp=f.hpM;u.movedRound=0}
 return {c,f,u};
}
test('近者优先，同距先脱兔再本体，明确强制目标优先，邻接多人横扫',()=>{
 const {c,f,u}=ritualLayout(10),K=kit(c);
 const rabbit=K.recruit('k_hare'),dog=K.recruit('k_dog');
 f.pals=[rabbit,dog];rabbit.cell=3;dog.cell=19;f.hp=1;
 assert.equal(enemyDecision(K,f,0).to,0);
 dog.cell=14;assert.equal(enemyDecision(K,f,0).to,1);
 assert.equal(enemyDecision(K,f,0,'0').to,0);
 rabbit.cell=9;assert(enemyDecision(K,f,0).o.sweep);
 rabbit.hp=0;dog.cell=19;assert.equal(enemyDecision(K,f,0).to,undefined);
});
test('退魔之剑只杀一只，横扫单独覆盖兔群也清整格',()=>{
 for(const sweep of [false,true]){
  const {c,f,u}=ritualLayout(10),K=kit(c),p=setHares(K.recruit('k_hare'),8);
  f.pals=[p];p.cell=9;f.cell=30;
  const moves=K.foes[0].his;
  if(sweep)K.foes[0].his=moves.filter(m=>m.sweep);
  const {o}=enemyDecision(K,f,0);
  assert.equal(!!o.sweep,sweep);
  assert.equal(hostileArea(f,0,o,0).hit.length,1);
  assert.equal(projectedPalHit(K,f,0,o,p,sweep),sweep?8:1);
  foeAct(K,f,0,undefined,[]);
  assert.equal(p.hares,sweep?0:7);
  bell(K,f,[]);assert.equal(p.hares,sweep?0:14);
 }
});
test('四边引诱预览与实际追击一致，被束缚时不显示诱导格',()=>{
 const {c,f,u}=ritualLayout(10),K=kit(c),p=K.recruit('k_hare');
 f.pals=[p];p.cell=8;f.q=['me','f0'];
 for(const [from,dst,me] of [[15,3,35],[20,32,0],[14,12,35],[21,23,0]]){
   u.cell=from;f.cell=me;
   const moves=[{cell:dst,ap:{cost:0}}];
   assert.deepEqual(hareLures(K,f,0,moves),[dst]);assert.equal(p.cell,8);
   u.pinUntil=f.r;assert.deepEqual(hareLures(K,f,0,moves),[]);delete u.pinUntil;
   const g=cloneF(f);g.pals[0].cell=dst;
   const plan=plans(K,g)[0];assert.equal(plan.aimCell,dst);
   foeAct(K,g,0,undefined,[]);assert.equal(g.foes[0].cell,plan.step);
 }
});
test('调伏的时候它先动手，三下里头一下在你前面',()=>{
 for(const lv of [10,11,12]){
  const {c,f,u}=ritualLayout(lv,1);
  assert.equal(f.first,'foe');assert(f.hp<f.hpM);assert(f.log.some(e=>e.by==='foe'&&e.hits?.some(h=>h.me&&h.v>0)));
  assert(f.q.filter(t=>t[0]==='f').length>=1);assert.equal(u.hp,u.hpM);assert(cellGap(u.cell,f.cell)<=1||f.hp<f.hpM);
 }
});
test('贯牛任意起点只能走八条射线，不能拐弯、穿人或跨行',()=>{
 const {K,f,u}=duel(),p=K.recruit('k_ox');f.pals=[p];
 for(let from=0;from<36;from++){
   p.cell=from;f.cell=(from+9)%36;u.cell=(from+17)%36;
   const actual=fieldSteps(f).filter(o=>o.walk==='p0'&&!o.order);
   const expected=battleTiles.filter(cell=>cell!==from&&cell!==f.cell&&cell!==u.cell&&!oxLine(f,p,{cell}).wait);
   assert.deepEqual(actual.map(o=>o.cell).sort(),expected.sort());
   for(const m of actual)assert.equal(m.steps,cellGap(m.cell,from));
 }
});
test('贯牛跨五格不花点，转向再走花一点，束缚禁止移动',()=>{
 const {c,f,K,u}=duel(),p=K.recruit('k_ox');
 f.pals=[p];p.cell=0;f.cell=12;u.cell=9;f.q.unshift('p0');
 const ap=f.ap;doMove(c,'walk_p0_35');assert.equal(p.cell,35);assert.equal(f.ap,ap);
 doMove(c,'walk_p0_30');assert.equal(p.cell,30);assert.equal(f.ap,ap-1);
 p.pinUntil=f.r;assert(!fieldSteps(f).some(o=>o.walk==='p0'&&!o.order));
});
test('贯牛自动对位和甩头只用合法直线，满程倍率符合实伤',()=>{
 const {K,f,u}=duel(),p=K.recruit('k_ox');
 f.pals=[p];f.q.unshift('p0');f.cell=8;u.cell=17;p.cell=0;
 for(const m of petOrders(K,f))if(m.setup!=null)assert(oxSteps(f,p).has(m.setup));
 assert.equal(oxFactor(4),'×4');
 assert.equal(oxFactor(1),'×1.25');
});
test('托管通过正规指令放脱兔引开它、自己退开，再直撞收尾',()=>{
 let charged=false,lure=false,back=false;
 for(const cell of [15,16,9]){
  const {c,f,u}=ritualLayout(12);u.cell=cell;
  for(let i=0;i<160&&u.hp>0&&f.hp>0&&storyNext(c)?.key==='act';i++){
   const step=storyNext(c),key=step.best(),o=seek(step,'!'+key);
   assert(o&&!o.off,key);
   if(o.n==='直撞')charged=true;if(o.walk==='me'&&lure&&f.r===1)back=true;
   if(o.n==='脱兔')lure=true;
   c.st.seed=(c.st.seed*31+hash('!'+key))>>>0;step.put(o);
  }
  assert.equal(u.hp,0);assert(f.r<=12);
 }
 assert(lure);assert(charged);assert(back);
});
test('同时叫几只不限，站得越多越费，一级的咒力养得起四只；领域开着不花，散了同一种只留一只',()=>{
 const {c,f}=ritualLayout(10),K=kit(c),put=ids=>f.pals=ids.map((id,i)=>({...K.recruit(id),cell:i})),fee=ids=>ids.reduce((n,id)=>n+shadowFee(K,{id}),0);
 put(['k_toad','k_nue']);assert.equal(shadowBill(K,f),fee(['k_toad','k_nue']));
 put(['k_toad','k_nue','k_orochi','k_ox']);assert.equal(packHeads(f).length,4);assert.equal(shadowBill(K,f),fee(['k_toad','k_nue','k_orochi','k_ox'])*2);
 assert.equal(shadowBill(K,f,'k_ox'),Math.round(fee(['k_toad','k_nue','k_orochi'])*1.5));
 put(['k_toad','k_nue','k_ox']);f.ce=f.ceM;f.ap=6;f.cell=13;
 const tip=menu(c,K,f).find(o=>o.id==='w3').tips[2];assert(tip.includes('一共四只'));assert(tip.includes('站得越多越费'));assert(!tip.includes('不够养'));
 doMove(c,'w3');assert.equal(packHeads(f).length,4);assert(f.pals.every(p=>!p.off));
 f.ce=1;settleShadows(K,f,[]);assert(f.chooseRecall);f.chooseRecall=false;
 const one=ritualLayout(7),k=kit(one.c),four=['k_dog','k_dog','k_nue','k_toad','k_orochi'];
 one.f.pals=four.map((id,i)=>({...k.recruit(id),cell:i,...(i<2?{dog:'wb'[i],pair:1}:{})}));assert.equal(packHeads(one.f).length,4);
 const call=['k_dog','k_nue','k_toad','k_orochi'].reduce((n,id)=>n+k.mine.find(o=>o.join===id).cost,0);
 assert(one.f.ceM-call>shadowBill(k,one.f)*2,'一级叫齐四只还能撑两轮以上');
 f.dom=2;f.den='shadow';f.ce=f.ceM;put(['k_nue','k_nue','k_ox','k_ox','k_toad']);f.pals[0].hp=1;assert.equal(shadowBill(K,f),0);
 f.dom=1;const out=[];bell(K,f,out);assert.equal(f.dom,0);assert.equal(packHeads(f).length,3);assert.equal(f.pals[0].hp,0);assert(f.pals[1].hp>0);
});
test('脱兔复制不额外计费，领域最后一轮免费',()=>{
 const {c,f}=ritualLayout(10),K=kit(c);
 f.pals=['k_hare','k_ox'].map((id,i)=>({...K.recruit(id),cell:i}));
 const bill=shadowBill(K,f);assert(bill>0);setHares(f.pals[0],32);assert.equal(shadowBill(K,f),bill);
 f.ce=f.ceM;f.dom=1;f.den='shadow';assert.equal(shadowBill(K,f),0);bell(K,f,[]);assert.equal(f.ce,f.ceM);
});
test('电麻和定住只管一轮，扣完就恢复',()=>{
 const {K,f,u}=duel('sukuna'),foe=()=>f.q.filter(s=>s.startsWith('f0')).length,me=()=>f.q.filter(s=>s==='me').length;
 f.hp=f.hpM=999999;f.foes.forEach(v=>v.hp=v.hpM=999999);bell(K,f,[]);const full=foe(),mine=me();assert(full>1);assert(mine>0);
 u.numb=1;f.daze=1;bell(K,f,[]);assert.equal(foe(),full-1);assert.equal(me(),0);
 bell(K,f,[]);assert.equal(foe(),full);assert.equal(me(),mine);
 u.numb=9;bell(K,f,[]);assert.equal(foe(),0);bell(K,f,[]);assert.equal(foe(),full);
});
test('脱兔复制不额外计费，领域最后一轮免费',()=>{
 const {c,f}=ritualLayout(10),K=kit(c);
 f.pals=['k_hare','k_ox'].map((id,i)=>({...K.recruit(id),cell:i}));
 const bill=shadowBill(K,f);assert(bill>0);setHares(f.pals[0],32);assert.equal(shadowBill(K,f),bill);
 f.ce=f.ceM;f.dom=1;f.den='shadow';assert.equal(shadowBill(K,f),0);bell(K,f,[]);assert.equal(f.ce,f.ceM);
});
test('欠费可连续选收，结清只扣一次，不占行动点，托管可继续',()=>{
 const {c,f}=ritualLayout(10),K=kit(c);
 f.pals=['k_hare','k_tiger','k_ox'].map((id,i)=>({...K.recruit(id),cell:i}));
 f.ce=shadowFee(K,f.pals[0])+1;const start=apLeft(f);
 settleShadows(K,f,[]);assert(f.chooseRecall);
 for(const id of ['back_k_tiger','back_k_ox']){
  const step=storyNext(c);assert(step.list.every(x=>x.recall));assert(step.list.some(x=>x.id===step.best()));
  step.put(seek(step,'!'+id));
 }
 assert.equal(f.ce,1);assert.equal(apLeft(f),start);assert(!f.chooseRecall);assert.equal(packOf(f).length,1);
});
test('模拟器逐步托管和完整回放结果一致',()=>{
 const {c}=ritualLayout(11);
 const sim=simChar({art:'shadow',lv:11,lines:0,foe:'mahoraga',shiki:c.shiki});
 const base=snap(sim),inputs=[];
 let live=replay(base,[],true);
 for(let i=0;i<160&&live.step?.key==='act';i++){
  const {step}=live;
  const key='!'+step.best();assert(seek(step,key));inputs.push(key);live=replay(base,inputs,true);
 }
 const result=replay(base,inputs,true);
 const a=result.c.st.fight,b=live.c.st.fight;assert(result.c.st.won);assert.deepEqual([a.r,a.hp,a.foes[0].hp],[b.r,b.hp,b.foes[0].hp]);assert(a.r>2);
});
test('敌情按行动队列逐招展示，路线绕开占位，预演不消耗随机数或改变战局',()=>{
 for(const foe of ['nanami','jogo','mahoraga','sukuna','toji','gojo']){
  const {c,f,u,K}=duel(foe);
  f.q=['me','f0','me','f0'];f.hp=f.hpM=999999;
  const before=JSON.stringify(f);K.dice=()=>{throw Error('不应投骰')};
  const rows=forecastRound(K,f);assert.equal(JSON.stringify(f),before);assert.deepEqual(forecastRound(K,f),rows);
  // 天与咒缚的人出招前看不出苗头，敌情里只有一句看不出来
  if(foe==='toji'){assert.deepEqual(rows.map(a=>a.n),['看不出来']);continue}
  const g=JSON.parse(before),log=[];g.q=g.q.filter(s=>s!=='me');
  flow({...K,dice:null},g,log);
  assert.deepEqual(rows.map(a=>a.n),log.slice(0,log.findIndex(a=>a.k==='bell')).filter(a=>a.by==='foe'&&a.k!=='tick').map(a=>a.n));
  assert(rows.length>=2);
  for(const row of rows)for(let j=1;j<row.path.length;j++)assert.equal(cellGap(row.path[j-1],row.path[j]),1);
 }
});
test('多人交错行动、强制目标与轮末陨石',()=>{
 const c=simChar({art:'shadow',foe:'jogo',lv:10,lines:0,group:true,shiki:['k_hare']});
 const f=c.st.fight,K=kit(c);f.hp=f.hpM=999999;
 f.q=['me','f1','f0','me','f2','f0'];
 f.meteors=[{by:'foe',i:0,cell:14,due:f.r,o:{n:'极之番·陨'}}];
 const rows=forecastRound(K,f);
 assert.deepEqual(rows.slice(0,4).map(o=>o.i),[1,0,2,0]);
 assert.equal(rows.at(-1).n,'陨落地');assert.equal(rows.at(-1).zone.length,25);
 f.pals=[Object.assign(K.recruit('k_hare'),{cell:8})];f.q=['me','f1>0','f0'];f.foes[1].cell=9;
 assert.match(forecastRound(K,f)[0].to,/脱兔/);
});
test('避险只推荐能减少直伤的免费移动，不改动原局',()=>{
 const {K,f}=duel('nanami');f.q=['me','f0'];f.foes[0].cell=14;
 K.foes[0].his=K.foes[0].his.filter(contactMove);f.foes[0].pinUntil=f.r;
 const before=JSON.stringify(f),rows=forecastRound(K,f),o=saferStep(K,f,rows);
 assert(o&&o.saved>0);assert.equal(JSON.stringify(f),before);
 assert(fieldSteps(f).some(m=>m.cell===o.cell&&!m.ap.cost&&m.walk==='me'));
 f.apCharge={};assert.equal(saferStep(K,f,rows),undefined)
});
test('同一轮再次熔断还能修脑，按钮状态和实际出手一致',()=>{
 const {c,f}=duel('nanami','shrine',12);
 f.ce=f.ceM;f.burn=2;doMove(c,'fix');assert.equal(f.burn,0);
 const round=f.r;f.burn=2;let K=kit(c);
 assert.equal(block(K,f,K.on.fix),'');assert.equal(apBlock(K,f,K.on.fix),'');
 doMove(c,'fix');assert.equal(f.r,round);assert.equal(f.burn,0);assert.equal(f.fix,2);
 f.burn=2;f.fix=K.fixN;K=kit(c);assert(block(K,f,K.on.fix));
});
console.log(count+' checks');
})();
};
const originalRandom = Math.random;
try {
  new Function('require', source+'\n;('+cases.toString()+')();')(require);
} finally {
  Math.random = originalRandom;
}
