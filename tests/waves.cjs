// 网页版先装 tools/modules.txt 里标 1 的模块，人就能开始抽了。这里只装那一批把抽取走很多遍，每一盘都要跟全装的一模一样
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const at=(...n)=>fs.readFileSync(path.join(__dirname,'..',...n),'utf8'),SKIP=new Set(['parts','town','realm','fx','artfx','picker','ui'].map(n=>n+'.js'));
const L=at('tools','modules.txt').trim().split('\n').map(l=>l.trim().split(/\s+/)).filter(([n])=>!SKIP.has(n));
assert.ok(L.every(([,w])=>w==='1'||w==='2'),'tools/modules.txt 每行要写成「模块名 1」或「模块名 2」');
const world=list=>{const box=vm.createContext({console,Math:Object.create(Math)});vm.runInContext(list.map(([n])=>at('src',n)).join('\n')+'\nglobalThis.__={replay,newChar,BOONS}',box);return box};
const all=world(L),first=world(L.filter(([,w])=>w==='1')),rnd=s=>()=>(s=s*16807%2147483647)/2147483647,text=o=>JSON.stringify(o,(k,v)=>typeof v==='function'?'ƒ':v);
let steps=0;for(let seed=1;seed<=250;seed++){
  const r=rnd(seed*7919),boon=[0,1,2].map(()=>all.__.BOONS[Math.floor(r()*all.__.BOONS.length)].id),picks=[];
  for(let i=0;i<200;i++){
    const [a,b]=[all,first].map(w=>{w.Math.random=rnd(seed*31+i);w.__.newChar.boon=boon;w.__.newChar.wish='';try{return w.__.replay(null,picks,false)}catch(e){assert.fail(`${w===first?'只装第一批的时候':''}抽到第 ${i+1} 步出错：${e.message}。抽取要用到的东西得放在标 1 的模块里`)}});
    assert.equal(text([b.step,b.c]),text([a.step,a.c]),`第 ${i+1} 步（${a.step?.title||'抽完'}）只装第一批和全装的不一样`);steps++;
    if(!a.step)break;const l=a.step.pick&&r()<.7?a.step.pick.filter(o=>!o.off):a.step.list,o=l[Math.floor(r()*l.length)];picks.push((l!==a.step.list?'!':'')+o.id);
  }
}
console.log('只装第一批模块走完 250 个角色，共 '+steps+' 步，跟全装的一样');
