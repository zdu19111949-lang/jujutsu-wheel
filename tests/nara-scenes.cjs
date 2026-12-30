const fs=require('node:fs'),assert=require('node:assert/strict');
const nara=fs.readFileSync(require('node:path').join(__dirname,'..','simulator.html'),'utf8');
const part=nara.slice(nara.indexOf('const naraPlaces='),nara.indexOf('function naraArt('));
const {naraPlace,naraPlaces}=new Function(part+';return {naraPlace,naraPlaces}')();
assert.equal(Object.keys(naraPlaces).length,7);
for(const id of ['n1','n2','n3','n5','n8','n11','n12']){
 const scene=id==='n8'?'southGate':id,ev={id};
 assert.equal(naraPlace({st:{i:0,path:[+id.slice(1)<8?'nara1':'nara2'],ev}}),scene);
 assert.equal(naraPlace({st:{sim:true},battleScene:scene}),scene);
 assert.equal(naraPlace({st:{i:0,path:['shibuya'],ev}}),'');
}
assert.equal(naraPlace({st:{sim:true},battleScene:'street'}),'');
assert.equal(naraPlace({st:{i:0,path:['nara2'],ev:{id:'ga3'}}}),'');
console.log('奈良七场剧情、模拟器切换与通用遭遇检查通过');
