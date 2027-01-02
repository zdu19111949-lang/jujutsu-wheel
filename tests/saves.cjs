// 存档：压了再解一个字不差，自动存的只留最近几份，浏览器放满了先丢自动存的；去掉的那两版剧情留下的存档接得到现在的剧情里
const assert=require('assert'),fs=require('fs'),path=require('path'),vm=require('vm');
const src=fs.readFileSync(path.join(__dirname,'../src/saves.js'),'utf8');
let cap=Infinity;const M=new Map(),used=()=>[...M].reduce((a,[k,v])=>a+k.length+v.length,0);
const localStorage={getItem:k=>M.has(k)?M.get(k):null,removeItem:k=>M.delete(k),setItem(k,v){if(used()-(M.has(k)?M.get(k).length:-k.length)+v.length>cap)throw Object.assign(Error('满了'),{name:'QuotaExceededError'});M.set(k,v);}};
const box=vm.runInNewContext(src+';saveBox',{localStorage});
for(const s of ['','甲','甲甲甲甲甲','ababababab','🧐\ud800字','{"t":"你站在涩谷的路口。"}'.repeat(900)]){const z=box.pack(s);assert.equal(box.unpack(z),s,'解出来不一样');assert(![...z].some(c=>c<' '||c>'\ud7ff'),'压出了存不下的字');}
const B=box('t');for(let i=0;i<6;i++)B.add({id:1,at:i,kind:1},'{"i":'+i+'}');const mine=B.add({id:1,at:9,kind:0},'{"me":1}');for(let i=0;i<3;i++)B.add({id:1,at:20+i,kind:2},'{"r":'+i+'}');
assert.deepEqual([...B.list()].map(e=>e.kind).join(''),'20111','自动存的应该一局留三份，读档之前留一份');assert.equal(B.read(mine.k).me,1);assert.equal(B.read('没有'),null);
cap=used()+10;const late=B.add({id:2,at:40,kind:0},'{"late":"'+'甲乙丙丁'.repeat(4)+'"}');assert(late&&B.read(late.k),'放满了应该先丢自动存的');assert(B.list().some(e=>e.k===mine.k),'自己存的不能丢');cap=5;assert.equal(B.add({id:3,at:50,kind:0},'{}'),null);cap=Infinity;
for(let n=B.list().length;n>0;n--)B.drop(e=>e.k===B.list()[0].k);assert.equal(B.list().length,0);assert.equal(M.size,0,'删干净以后不该剩东西');
// 去掉的那两版剧情留下的存档：一天一天过的接到离那天最近的一站，带推演的原地接着走，都要能走到结局
const H=require('../tools/simhero.cjs'),g=H.g,day=s=>Math.round(Date.parse(s)/864e5);
for(const [era,kind,when,next] of [['plasma','sorcerer','2007-03-01','geto'],['finger','curse','2018-10-05','bridge'],['heian','sorcerer','',null],['plasma','sorcerer','web',null]]){
  const h=H.hero(7,era,kind);let snap=null,n=0;H.run(h,0,7,{on:(c)=>{if(++n===9)snap=g.snap(c);},stop:()=>!!snap});const old=JSON.parse(JSON.stringify(snap));
  if(when==='web')Object.assign(old.st,{web:{r:{}},w:{q:'',r:[],t:'',v:1}});else Object.assign(old.st,{rd:{day:when?day(when):0,w:{}},ph:'road'});
  let c=g.revive(old),s=g.storyNext(c),k=0;assert(!c.st.rd&&!c.st.web&&!c.st.w,'老剧情的东西要去干净');if(next)assert.equal(c.st.path[c.st.i+1],next,'应该接到离那天最近的一站');
  while(s&&k++<3000){const P=s.pick?.length?s.pick.filter(x=>!x.off):s.list,q=s.key==='act'?g.seek(s,'!'+s.best())||s.list[0]:P[Math.floor(H.rnd()*P.length)];c.st.say=[];c.st.fresh=0;c.st.seed=(c.st.seed*31+g.hash(String(q.id)))>>>0;s.put(q);g.finish(c);s=g.storyNext(c);}
  assert(c.st.end,'老存档走不到结局');}
