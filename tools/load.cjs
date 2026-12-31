// Loads the game's own modules one script at a time into one page-like context, as the browser does
const fs=require('fs'),vm=require('vm');
const ROOT=process.env.ROOT||require('path').join(__dirname,'..')+'/',R=ROOT+'src/';
const order=fs.readFileSync(ROOT+'tools/modules.txt','utf8').trim().split('\n').map(l=>l.trim().split(/\s+/)[0]).filter(f=>f!=='ui.js'&&f!=='fx.js'&&f!=='artfx.js'&&f!=='parts.js');
module.exports=function(extra){
  const stub={navigator:{userAgent:'node'},document:{querySelector:()=>null,addEventListener(){},createElement:()=>({getContext:()=>null,style:{}})},matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener(){},localStorage:{getItem:()=>null,setItem(){}},console,performance,setTimeout,queueMicrotask,structuredClone};
  try{const {compile}=require(ROOT+'tools/loom.cjs');const r=compile();stub.LOOM_DATA={rules:r.rules,...r.text};}catch(e){console.log('no loom',e.message)}
  const ctx=vm.createContext(stub);ctx.window=ctx;
  for(const f of order)new vm.Script(fs.readFileSync(R+f,'utf8'),{filename:f}).runInContext(ctx);
  return new vm.Script(extra).runInContext(ctx);
};
module.exports.order=order;
