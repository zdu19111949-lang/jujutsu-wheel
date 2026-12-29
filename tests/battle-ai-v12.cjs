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
 const c=simChar({art,foe,lv,shiki:['k_dog','k_nue','k_toad','k_hare','k_elephant','k_orochi']});
 const f=c.st.fight,K=kit(c),u=f.foes[0];
 f.q=['me','f0','me','f0'];f.at=0;f.cell=13;u.cell=16;u.movedRound=0;u.last='';u.ce=u.ceM;u.cd={};f.meteors=[];u.hp=u.hpM;
 return {c,f,K,u};
}
test('近战将走位和远程招搭配，同轮不能再走，预告和实战相同',()=>{
 const {K,f,u}=duel();const move=plans(K,f)[0];const log=[];
 assert(move.step);foeAct(K,f,0,undefined,log);assert.equal(cellName(u.cell),move.step);
 assert.equal(move.n,log[0].n);assert.equal(move.val,log[0].hits[0].v);
 assert.equal(cellGap(u.cell,f.cell),2);const cell=u.cell;foeAct(K,f,0);assert.equal(u.cell,cell);
});
test('远程拉开距离，束缚阻止移动',()=>{
 const {K,f,u}=duel('jogo');u.cell=14;
 const a=enemyDecision(K,f,0);assert.equal(cellGap(a.step,f.cell),2);
 u.pinUntil=f.r;assert.equal(enemyDecision(K,f,0).step,undefined)
});
test('移动不会穿过占位，近战只能在到达后命中',()=>{
 const {K,f,u}=duel();K.foes[0].his=K.foes[0].his.filter(contactMove);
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
 f.untilReply=0;const best=advise(K,f);assert(best.startsWith('pet_'),best);
 const prev=f.ap;doMove(c,best);assert.equal(f.ap,prev);assert(f.log.some(e=>e.by==='pal'));
 assert(f.pals.every(q=>!q.autoAct));assert(!petOrders(kit(c),f).some(o=>o.id===best&&!o.off));
});
test('行动间隔与人头无关，不复制敌人回合',()=>{
 const {K,f}=duel();const n=()=>lineup(cloneF(f)).filter(t=>t[0]==='f').length,before=n();
 f.pals.push(K.recruit('k_hare'),K.recruit('k_nue'));settleCells(f);
 assert.equal(n(),before);
 for(const pace of [1,2,3]){
  const g=cloneF(f);g.q=['me','f0','f0'];g.replyEvery=pace;g.untilReply=0;
  for(let i=1;i<=pace;i++){const log=[];apFinish(K,g,log,false);assert.equal(log.filter(e=>e.by==='foe').length,i===pace?1:0)}
 }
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
console.log(count+' checks');
})();
};
const originalRandom = Math.random;
try {
  new Function('require', source+'\n;('+cases.toString()+')();')(require);
} finally {
  Math.random = originalRandom;
}
