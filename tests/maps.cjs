// GPT 画的战斗地图：每个名字都有图，每张图都有名字，现代每一仗都认得出在哪儿打，古代不会跑到现代的地方去
const assert=require('node:assert/strict'),fs=require('fs'),path=require('path'),load=require('../tools/load.cjs');
const files=fs.readdirSync(path.join(__dirname,'../map')).filter(f=>f.endsWith('.webp')).map(f=>f.slice(0,-5));
const r=load(`(()=>{
 const c=(at,e,foe,more)=>({log:[1],art:{id:'a'},st:{path:[at],i:0,ev:e,flags:[],tags:new Set(),life:{},rel:{},fight:foe?{foes:[{id:foe}]}:null,...more}}),now=[],old=[];
 for(const [k,n] of Object.entries(NODES))for(const e of n.ev||[])for(const f of [].concat(e.foe||[]))(n.old?old:now).push([k,e.id,f,mapPlace(c(k,e,f)),e.place||'']);
 return {names:Object.keys(MAP_NAMES),words:Object.values(MAP_NAMES),to:[...Object.values(MAP_EV).flat(),...Object.values(MAP_BY).flatMap(x=>Object.values(x)),...Object.values(MAP_FOE),...Object.values(MAP_HOME).flatMap(x=>x.split(' ')),...MAP_SPOT.map(x=>x[1])],now,old,keep:[...MAP_KEEP],
  say:[['他把你堵在了下水道里','z54'],['你们打进了高专的训练场，又从训练场打到了天台上','z49'],['一只咒灵趴在电影院的幕布后面','z55']].map(([t,w])=>[mapSpot([t]),w,t]),
  night:['up','b1','b5','mj'].map(at=>mapPlace(c('shibuya',{id:'x?'},'g1',{night:{at,k:0},life:{}})))};
})()`);
assert.deepEqual(files.filter(f=>/^z/.test(f)).sort(),[...r.names].sort(),'名字和 map/ 里的图要对得上');
for(const k of ['fire','ice','thorns','vegetation'])for(let i=0;i<4;i++)assert.ok(files.includes(`t_${k}_${i}`),'少一块地砖 '+k+i);
for(const [n,d] of r.words)assert.ok(n&&d.includes('　'),n+' 要写一句话');
for(const k of r.to)if(/^z\d\d/.test(k))assert.ok(r.names.includes(k),k+' 没有这张图');
for(const [k,e,f,got,own] of r.now)assert.ok(got||own||r.keep.includes(e),`${k} 的 ${e} 对上 ${f} 不知道在哪儿打`);
for(const [k,e,,got] of r.old)assert.equal(got,'',k+' 的 '+e+' 跑到现代去了');
for(const [got,want,t] of r.say)assert.equal(got,want,t);
assert.deepEqual(JSON.parse(JSON.stringify(r.night)),['z68','z69','z70','z71']);
