// 战斗背景：剧情里走到哪一处就用哪一处的图，每一处都有画好的文件
const assert=require('node:assert/strict'),stage=require('../tools/stage.cjs');
const ui=stage.read('ui.js'),part=ui.slice(ui.indexOf('const naraPlaces='),ui.indexOf('function nightStreet('));
const {naraPlace,naraPlaces}=new Function(part+';return {naraPlace,naraPlaces}')();
assert.equal(Object.keys(naraPlaces).length,45);
for(const id of ['n1','n2','n3','n5','n8','n11','n12']){
 const scene=id==='n8'?'southGate':id,ev={id};
 assert.equal(naraPlace({st:{i:0,path:[+id.slice(1)<8?'nara1':'nara2'],ev}}),scene);
 assert.equal(naraPlace({st:{sim:true},battleScene:scene}),scene);
 assert.equal(naraPlace({st:{i:0,path:['shibuya'],ev}}),'');
}
assert.equal(naraPlace({st:{sim:true},battleScene:'street'}),'');
assert.equal(naraPlace({st:{i:0,path:['nara2'],ev:{id:'ga3'}}}),'');
for(const [chapter,want] of [['nara2','n'],['heian1','e'],['edo3','d'],['meiji1','i']])assert.ok(naraPlace({st:{i:0,path:[chapter],ev:{id:'ga3',foe:['g1']}}}).startsWith(want),chapter+' 的寻常遭遇要用自己年代的景');
assert.equal(naraPlace({st:{i:0,path:['shibuya'],ev:{id:'ga3',foe:['g1']}}}),'');
const routed=new Set();
for(const chapter of ['nara1','nara2','heian1','heian2','heian3','edo1','edo2','edo3','meiji1','meiji2','birth','plasma']){
 for(const id of [...Object.keys(naraPlaces),'n8','p13','p14','i2','e5']){
  const key=naraPlace({st:{i:0,path:[chapter],ev:{id}}});
  if(key){assert.ok(naraPlaces[key]);routed.add(key)}
 }
}
assert.deepEqual(routed,new Set(Object.keys(naraPlaces)));
const S=stage.open();for(const f of stage.list('scenes'))S.add(f);
for(const id of Object.keys(naraPlaces)){
 const draw=S.Parts.scenes[id];assert.ok(draw,id+' 在 src/scenes/ 里没有对应的背景');
 for(const [w,h,side,lead] of [[402,436,300,62],[1180,800,560,78]]){S.st.depth=0;draw(S.pen,w,h,(w-side)/2,lead+90,side,lead,id);assert.equal(S.st.depth,0,id+' save 和 restore 对不上')}
}
console.log('45 处背景、剧情切换与模拟器切换检查通过');
