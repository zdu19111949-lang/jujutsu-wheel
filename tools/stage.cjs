// 假舞台：不开浏览器也能把特效、领域、背景的代码跑起来。打包时用它查每个小文件里有什么，测试时用它一帧帧画
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const SRC=path.join(__dirname,'..','src'),read=n=>fs.readFileSync(path.join(SRC,n),'utf8');
const list=d=>fs.existsSync(path.join(SRC,d))?fs.readdirSync(path.join(SRC,d)).filter(n=>n.endsWith('.js')).sort().map(n=>d+'/'+n):[];
const CORE=['parts.js','realm.js','fx.js','artfx.js'],pieces=()=>[...list('fx'),...list('scenes')];
const num=(k,a)=>{for(const v of a)if(typeof v==='number'&&!Number.isFinite(v))throw Error(k+' 收到了 '+v)};
function open(){
  const st={depth:0},pen0={canvas:null,save(){st.depth++},restore(){if(--st.depth<0)throw Error('restore 比 save 多')},measureText:()=>({width:10}),getTransform:()=>({a:1,b:0,c:0,d:1,e:0,f:0}),createPattern:()=>({setTransform(){}}),getImageData:(x,y,w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),createImageData:(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(w*h*4)}),
    ...Object.fromEntries(['createRadialGradient','createLinearGradient','createConicGradient'].map(k=>[k,(...a)=>(num(k,a),{addColorStop(){}})])),
    arc(x,y,r,...z){num('arc',[x,y,r,...z]);if(r<0)throw Error('arc 半径是负的 '+r)},ellipse(x,y,a,b,...z){num('ellipse',[x,y,a,b,...z]);if(a<0||b<0)throw Error('ellipse 半径是负的 '+a+','+b)}};
  const pen=new Proxy(pen0,{get:(t,k)=>k in t?t[k]:(...a)=>num(String(k),a),set:(t,k,v)=>{num(String(k),[v]);t[k]=v;return true}});
  const el={getBoundingClientRect:()=>({left:0,top:0,width:40,height:40}),style:{},getContext:()=>pen,classList:{add(){},remove(){},contains:()=>false}};
  const box=vm.createContext({console,Math,Map,Set,Object,Array,performance,document:{getElementById:()=>el,createElement:()=>({getContext:()=>pen})},matchMedia:()=>({matches:false}),Path2D:class{addPath(){}},Image:class{},requestAnimationFrame(){},cancelAnimationFrame(){},setTimeout(){},devicePixelRatio:1});
  vm.runInContext(CORE.map(read).join('\n')+'\nglobalThis.__={Fx,ArtFx,Realm,Parts}',box,{filename:'特效核心'});
  const S={...box.__,box,pen,pen0,st};
  // 登记过的东西：画法写名字，@ 按术式画的领域，~ 有名字的领域，# 背景，* 咒灵的小像
  S.names=()=>[...Object.keys(S.Fx.DRAW),...Object.keys(S.ArtFx.DEN).map(k=>'@'+k),...Object.keys(S.Realm.ART).map(k=>'~'+k),...Object.keys(S.Parts.scenes).map(k=>'#'+k),...(S.ArtFx.imps?['*imps']:[])];
  // 装一个小文件，告诉你里面多了什么
  S.add=f=>{const was=new Map(S.names().map(k=>[k,S.at(k)]));vm.runInContext(read(f),box,{filename:f});const now=S.names();for(const [k,v] of was)if(S.at(k)!==v)throw Error(f+' 把别处的 '+k+' 盖掉了，换个名字');return now.filter(k=>!was.has(k));};
  S.at=k=>k[0]==='*'?S.ArtFx[k.slice(1)]:k[0]==='@'?S.ArtFx.DEN[k.slice(1)]:k[0]==='~'?S.Realm.ART[k.slice(1)]:k[0]==='#'?S.Parts.scenes[k.slice(1)]:S.Fx.DRAW[k];
  return S;
}
module.exports={open,pieces,read,list,SRC};
