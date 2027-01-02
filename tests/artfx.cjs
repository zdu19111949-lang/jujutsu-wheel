// 招式特效：每一招从头到尾都画得出来，招名都有对应的画法，数字不出错。画布用假的，只看有没有报错
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),stage=require('../tools/stage.cjs');
const S=stage.open(),{Fx,ArtFx,Realm,pen,pen0,st}=S;for(const f of stage.pieces())S.add(f);
const ui=stage.read('ui.js'),keys=t=>[...ui.match(new RegExp('const '+t+' = \\{([^}]*)\\}'))[1].matchAll(/(\w+): \[/g)].map(m=>m[1]);
// 招名 → 画法都存在
const looks=new Map();
for(const [where,table] of Object.entries({NAME:ArtFx.NAME,GEAR:ArtFx.GEAR,CRY:ArtFx.CRY,SELF:ArtFx.SELF,HELD:ArtFx.HELD}))for(const [n,v] of Object.entries(table)){
  const [k,o]=Array.isArray(v)?v:[v];assert.ok(Fx.DRAW[k],`${where} 里的 ${n} 指向了不存在的画法 ${k}`);
  if(typeof o==='string')continue;assert.ok(ArtFx.SHOWN[k],`${n} 的画法 ${k} 没写时长，借 raw 里的旧画法要写成 ['${k}', '']`);looks.set(k+JSON.stringify(o||0),[n,k,o||0]);
}
for(const k of keys('SHOWN'))assert.ok(Fx.DRAW[k],'ui.js 的 SHOWN 里写着 '+k+'，但没有这个画法');
for(const [k,[ms,land]] of Object.entries(ArtFx.SHOWN)){assert.ok(ms>=500&&ms<=3200&&land>0&&land<1,k+' 的时长或命中点不对');if(![...looks.values()].some(v=>v[1]===k))looks.set(k,[k,k,0])}
// 手机棋盘上挑几个站位，从头画到尾
const at=(c,r)=>[6+65*(c+.5),185+65*(r+.5),.38],spots=[[at(1,2),at(4,2)],[at(4,1),at(1,3)],[at(2,5),at(2,0)],[at(0,0),at(1,0)],[at(3,3),at(3,3)]];
let shown=0;for(const [n,k,o] of looks.values())for(const [a,b] of spots)for(let i=0;i<=16;i++){
  const p=Math.min(.9999,i/16);st.depth=0;pen0.globalAlpha=1;
  try{Fx.paint(pen,402,575,k,a,b,p,'',1,777+i,{a:{id:'me',c:'#F247A8',s:1},b:{id:'nanami',s:-1},m:'soul',o,P:[[...a,65],[...b,65]],Q:[[...b,65]],R:[[...b,65],[...a,65]],d:1,n:2,keep:2},()=>{})}catch(e){assert.fail(`${n}（${k}）画到 ${p.toFixed(2)} 出错：${e.message}`)}
  assert.equal(st.depth,0,`${n}（${k}）save 和 restore 对不上`);shown++;
}
// 领域：底画一次，后面每一帧都要画得出来。没有正式名字的按术式找，有名字的按 Realm.OF 找
const Q=i=>{const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v)},R=()=>{let k=7;return()=>(k=k*16807%2147483647)/2147483647};
for(const id of Object.keys(ArtFx.DEN)){
  assert.ok(ArtFx.MO[id]||['本能寺','火生三昧','他化自在天','天下布武','maou'].includes(id),id+' 的领域没有对应的术式或对手');const s=ArtFx.scene(id);st.depth=0;
  s.bg(pen,402,576,R());for(let i=-2;i<90;i++)s.fx(pen,402,576,i*.43,Q);
  assert.ok(!ArtFx.DEN[id].bad,id+' 的领域画不出来');assert.equal(st.depth,0,id+' 的领域 save 和 restore 对不上');
}
for(const [n,id] of Object.entries(Realm.OF)){assert.ok(Realm.ART[id],n+' 没有画');Realm.ART[id].bg(pen,402,576,R(),'#8F3DFF');for(let i=0;i<40;i++)Realm.ART[id].fx(pen,402,576,i*.43,Q,{width:603,height:864},'#8F3DFF');}
console.log(`${Object.keys(ArtFx.NAME).length} 个招名、${looks.size} 种画面、${Object.keys(ArtFx.DEN).length+Object.keys(Realm.OF).length} 幅领域，共 ${shown} 帧，检查通过`);
