// Node 18+，不依赖 npm 安装。只把筛选后的文本送到终端。
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm');
const {spawnSync} = require('node:child_process');
process.chdir(path.join(__dirname,'..'));
const [cmd, key, target, offset] = process.argv.slice(2);
const read = name => fs.readFileSync(name,'utf8');
const names = fs.readdirSync('src').filter(n=>n.endsWith('.js')).sort();
const pages = ['index.html','play.html','simulator.html'];
const edits = require('./duel.json');
const loom = require('./loom.cjs');
const clean = line => line.replace(/[A-Za-z0-9+/=_-]{150,}/g,'[资源省略]').slice(0,220);
function lookup(){
  if(!key)throw Error('find 关键词 [模块] 或 show 函数名 [模块] [偏移行数]');
  let left=cmd==='find'?10:32, bytes=2900, found=false;
  for(const n of names){
    if(target && target!==n && target+'.js'!==n)continue;
    const lines=read('src/'+n).split('\n');
    for(let i=0;i<lines.length;i++){
      const l=lines[i];
      if(cmd==='find'?!l.includes(key):l.match(/^\s*(?:async\s+)?(?:function\*?|const|let|class)\s+([\w$]+)/)?.[1]!==key)continue;
      found=true;
      const start=i+(cmd==='show'?Math.max(0,parseInt(offset)||0):0);
      for(let j=start;j<lines.length;j++){
        if(cmd==='show'&&j>i&&/^(function |class |const )/.test(lines[j]))break;
        const text=n+':'+(j+1)+' '+clean(lines[j]);
        if(!left--||(bytes-=text.length)<0)return console.log('已截断，可指定模块或偏移 '+(j-i));
        console.log(text);
        if(cmd==='find'||/^}\s*;?\s*$/.test(lines[j]))break;
      }
      if(cmd==='show')return;
    }
  }
  if(!found)throw Error('没有匹配，试用 find 关键词');
}
function once(s,a,b){
  if(s.split(a).length!==2)throw Error('模拟器适配点有变化，请检查 tools/duel.json 和 '+a.slice(0,55));
  return s.replace(a,()=>b);
}
function render(n,source,sim){
  let s=source;
  if(n==='ui.js')s=once(s,"KEY = 'jujutsu-net-1'","KEY = 'jujutsu-wheel-5'");
  if(sim && edits[n]){
    if(n==='ui.js')s=s.replaceAll('jujutsu-','duels12-');
    for(const [a,b] of edits[n])s=once(s,a,b);
    if(n==='ui.js'){
      if(!s.endsWith('}\n'))throw Error('ui.js 结尾变化');
      s=s.slice(0,-2)+read('src/sim-extra.js')+'}\n';
    }
  }
  if(/<\/script\b/i.test(s))throw Error(n+' 包含未转义的脚本结束标签');
  new vm.Script(s,{filename:n});
  return s;
}
function rebuild(write){
  const changed=[], order=[], woven=loom.blocks();
  for(const file of pages){
    const html=read(file),seen=[];
    let next=html.replace(/(<script>\s*\/\* (\w+\.js) \*\/\n)([\s\S]*?)(<\/script>)/g,(_,start,n,old,end)=>{
      if(seen.includes(n))throw Error(file+' 重复模块 '+n);
      seen.push(n);
      const body=render(n,read('src/'+n),file==='simulator.html');
      if(old!==body)console.log(file+' ← '+n);
      return start+body+end;
    });
    // 推演文本整块换新，模拟器用不着
    if(file!=='simulator.html'){
      if(!/<!--loom-->[\s\S]*?<!--\/loom-->/.test(next))throw Error(file+' 缺少推演文本的位置');
      const was=next;next=next.replace(/<!--loom-->[\s\S]*?<!--\/loom-->/,()=>'<!--loom-->\n'+woven+'\n<!--/loom-->');
      if(was!==next)console.log(file+' ← 推演文本');
    }
    if(!seen.length||!seen.includes('fight.js')||!seen.includes('ui.js'))throw Error(file+' 缺少模块');
    if(!order.length)order.push(...seen);
    if(order.join()!==seen.join())throw Error(file+' 模块顺序不一致');
    if(next!==html)changed.push([file,next]);
  }
  if(!changed.length)return;
  if(!write)throw Error('待同步，请先执行 node tools/lean.cjs build');
  for(const [file,body] of changed){
    const tmp=file+'.lean-'+process.pid;
    fs.writeFileSync(tmp,body,{flag:'wx'});fs.renameSync(tmp,file);
  }
}
function tests(){
  const list=fs.readdirSync('tests').filter(n=>n.endsWith('.cjs')&&(!key||n.includes(key)));
  if(!list.length)throw Error('测试名没有匹配');
  for(const n of list){
    const r=spawnSync(process.execPath,['tests/'+n],{encoding:'utf8',timeout:120000});
    if(r.status!==0)throw Error(n+' '+(r.error?.message||r.stderr||r.stdout||r.signal).split('\n').slice(0,12).map(clean).join('\n'));
  }
}
try{
  if(cmd==='show'||cmd==='find')lookup();
  else if(['build','check','test'].includes(cmd)){
    rebuild(cmd==='build');if(cmd==='build')require('./locations.cjs');if(cmd==='test')tests();
  }else throw Error('用法见 PROJECT.md');
}catch(e){console.error(e.message.slice(0,1600));process.exitCode=1}
