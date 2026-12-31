// 招式特效：每一招从头到尾都画得出来，招名都有对应的画法，数字不出错。画布用假的，只看有没有报错
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path'),vm=require('node:vm');
const read=n=>fs.readFileSync(path.join(__dirname,'..','src',n),'utf8');
let depth=0;
const num=(k,a)=>{for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))throw Error(k+' 收到了 '+v)};
const own={save(){depth++},restore(){depth--;if(depth<0)throw Error('restore 比 save 多')},measureText:()=>({width:10}),createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),
  arc(x,y,r,...z){num('arc',[x,y,r,...z]);if(r<0)throw Error('arc 半径是负的 '+r)},ellipse(x,y,a,b,...z){num('ellipse',[x,y,a,b,...z]);if(a<0||b<0)throw Error('ellipse 半径是负的 '+a+','+b)}};
const pen=new Proxy(own,{get:(t,k)=>k in t?t[k]:(...a)=>num(String(k),a),set:(t,k,v)=>{num(String(k),[v]);t[k]=v;return true}});
const el={getBoundingClientRect:()=>({left:0,top:0,width:40,height:40}),style:{},getContext:()=>pen,classList:{add(){},remove(){},contains:()=>false}};
const box=vm.createContext({console,Math,Map,Set,Object,Array,performance,document:{getElementById:()=>el,createElement:()=>({getContext:()=>pen})},matchMedia:()=>({matches:false}),Path2D:class{addPath(){}},Image:class{},requestAnimationFrame(){},cancelAnimationFrame(){},setTimeout(){},devicePixelRatio:1});
vm.runInContext(read('fx.js')+'\n'+read('artfx.js')+'\nglobalThis.__={Fx,ArtFx}',box,{filename:'artfx.js'});
const {Fx,ArtFx}=box.__,ui=read('ui.js'),legacy=new Set([...ui.match(/const SHOWN = \{([^}]*)\}/)[1].matchAll(/(\w+): \[/g)].map(m=>m[1]));
// 招名 → 画法都存在
const looks=new Map();
for(const [where,table] of Object.entries({NAME:ArtFx.NAME,GEAR:ArtFx.GEAR,CRY:ArtFx.CRY,SELF:ArtFx.SELF,HELD:ArtFx.HELD}))for(const [n,v] of Object.entries(table)){
  const [k,o]=Array.isArray(v)?v:[v];assert.ok(Fx.DRAW[k],`${where} 里的 ${n} 指向了不存在的画法 ${k}`);
  if(typeof o==='string')continue;assert.ok(ArtFx.SHOWN[k],`${n} 的画法 ${k} 没写时长，借 fx.js 里的旧画法要写成 ['${k}', '']`);looks.set(k+JSON.stringify(o||0),[n,k,o||0]);
}
for(const [k,[ms,land]] of Object.entries(ArtFx.SHOWN)){assert.ok(ms>=500&&ms<=3200&&land>0&&land<1,k+' 的时长或命中点不对');if(![...looks.values()].some(v=>v[1]===k))looks.set(k,[k,k,0])}
// 手机棋盘上挑几个站位，从头画到尾
const at=(c,r)=>[6+65*(c+.5),185+65*(r+.5),.38],spots=[[at(1,2),at(4,2)],[at(4,1),at(1,3)],[at(2,5),at(2,0)],[at(0,0),at(1,0)],[at(3,3),at(3,3)]];
let shown=0;for(const [n,k,o] of looks.values())for(const [a,b] of spots)for(let i=0;i<=16;i++){
  const p=Math.min(.9999,i/16);depth=0;own.globalAlpha=1;
  try{Fx.paint(pen,402,575,k,a,b,p,'',1,777+i,{a:{id:'me',c:'#F247A8',s:1},b:{id:'nanami',s:-1},m:'soul',o},()=>{})}catch(e){assert.fail(`${n}（${k}）画到 ${p.toFixed(2)} 出错：${e.message}`)}
  assert.equal(depth,0,`${n}（${k}）save 和 restore 对不上`);shown++;
}
// 没有正式名字的领域，各家一幅景：底画一次，后面每一帧都要画得出来
const Q=i=>{const v=Math.sin(i*12.9898)*43758.5453;return v-Math.floor(v)};
for(const id of Object.keys(ArtFx.DEN)){
  assert.ok(ArtFx.MO[id]||id==='本能寺',id+' 的领域没有对应的术式或对手');const s=ArtFx.scene(id);let k=7;depth=0;
  s.bg(pen,402,576,()=>(k=k*16807%2147483647)/2147483647);for(let i=-2;i<90;i++)s.fx(pen,402,576,i*.43,Q);
  assert.ok(!ArtFx.DEN[id].bad,id+' 的领域画不出来');assert.equal(depth,0,id+' 的领域 save 和 restore 对不上');
}
console.log(`${Object.keys(ArtFx.NAME).length} 个招名、${looks.size} 种画面、${Object.keys(ArtFx.DEN).length} 幅领域，共 ${shown} 帧，检查通过`);
