// 存档：压了再解一个字不差，自动存的只留最近几份，浏览器放满了先丢自动存的；先挑难度和进了剧情再挑，开出来是同一局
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
const {g,S}=require('../tools/roadrun.cjs');
for(const [era,seed] of [['plasma',3],['finger',5],['heian',4],['kashimo',9]])for(const hard of [0,1]){const h=S.hero(seed,era,'sorcerer'),open=pre=>{const c=g.revive(JSON.parse(JSON.stringify(h)));c.road=1;delete c.web;if(pre)c.hard=hard;g.startStory(c);const s=g.storyNext(c);if(!pre){assert.equal(s.title,'选难度');s.put(s.pick[hard]);g.finish(c);}else assert.equal(s.key,'turn');const j=JSON.parse(JSON.stringify(g.snap(c)));delete j.hard;return JSON.stringify(j);};assert.equal(open(1),open(0),era+' 两种开法不一样');}
