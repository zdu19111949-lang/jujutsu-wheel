// Node 18+，不依赖 npm 安装。只把筛选后的文本送到终端。
const fs = require('node:fs'), path = require('node:path'), vm = require('node:vm'), crypto = require('node:crypto');
const {spawnSync} = require('node:child_process');
process.chdir(path.join(__dirname,'..'));
const stage = require('./stage.cjs');
const [cmd, key, target, offset] = process.argv.slice(2);
const read = name => fs.readFileSync(name,'utf8');
const names = [...fs.readdirSync('src').filter(n=>n.endsWith('.js')).sort(),...stage.pieces()];
const edits = require('./duel.json');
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
  if(s.split(a).length!==2)throw Error('适配点有变化，请检查 tools/duel.json 和 '+a.slice(0,55));
  return s.replace(a,()=>b);
}
function render(n,sim){
  let s=read('src/'+n);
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
/* ---------- 打包 ---------- */
// index.html 是网页版，也是唯一手改的外壳。它只引用别的文件，清单和版本号由这里填进 <!--名字--> 圈起来的地方
// play.html、simulator.html 是离线单文件，整个由 index.html 生成，别直接改
// 模块的先后写在 tools/modules.txt。1 是开始界面和抽取就要用的，网页版先装；2 是进了剧情才用到的，趁着抽取在后面下
const WAVE=Object.fromEntries(read('tools/modules.txt').trim().split('\n').map(l=>l.trim().split(/\s+/))),ORDER=Object.keys(WAVE);
const tag=f=>crypto.createHash('sha1').update(/\.(js|json)$/.test(f)?read(f).replace(/\r/g,''):fs.readFileSync(f)).digest('hex').slice(0,8);
const data=(f,type)=>`data:${type};base64,${fs.readFileSync(f).toString('base64')}`;
const spot=n=>new RegExp(`<!--${n}-->[\\s\\S]*?<!--/${n}-->\\n?`);
function fill(h,n,body){
  if(!spot(n).test(h))throw Error('index.html 缺少 <!--'+n+'--> 的位置');
  return h.replace(spot(n),()=>body===null?'':`<!--${n}-->\n${body}\n<!--/${n}-->\n`);
}
const pics=()=>fs.readdirSync('pic').filter(n=>n.endsWith('.webp')).sort(),maps=()=>fs.readdirSync('map').filter(n=>n.endsWith('.webp')).sort();
const loom=fs.existsSync('tools/loom.cjs')?require('./loom.cjs').blocks():'';
const FACE=(url,x='')=>`@font-face{font-family:Stamp;src:url(${url}) format("woff2");font-weight:900;font-display:swap${x}}`, CHANT=url=>`@font-face{font-family:Zhouci;src:url(${url}) format('woff2')}`;
// 特效小文件开头那一行写着用到哪些画笔，这里照正文重新排一遍，加了新画法不用自己去改那一行
const KIT=read('src/artfx.js').match(/  const K = \{\n([\s\S]*?)\n  \};/)[1].split(/[\s,]+/).filter(Boolean),PEN=['g','W','H','A0','B0','WHO','TO'];
const head=s=>s.replace(/^(ArtFx\.add\('[\w-]+', K => \{\n)  const \{[^}]*\} = K;.*\n([\s\S]*?)^\}\);$/m,(_,a,body)=>{
  const said=new Set(body.replace(/^\s*\/\/.*$/gm,'').match(/(?<![\w$'"]|(?<!\.\.)\.)[A-Za-z_$][\w$]*/g)),mine=new Set([...body.matchAll(/^  (?:const|let|function) ([\w$]+)/gm)].map(m=>m[1])),use=L=>L.filter(n=>said.has(n)&&!mine.has(n)),pen=use(PEN).join(', ');
  return a+`  const { ${use(KIT).join(', ')} } = K;`+(pen?` let ${pen}; K.live(v => ({ ${pen} } = v));`:'')+'\n'+body+'});';
});
function web(){
  const S=stage.open(),parts={fx:{},scenes:{},pic:{},map:{}},cut=JSON.parse(read('font/cut.json')),out={};
  if(cut.from!==tag('src/stamp.woff2'))throw Error('src/stamp.woff2 换过了，要重新切片：python3 tools/font.py cut');
  for(const f of stage.pieces()){
    const [d,n]=f.split('/'),got=S.add(f);if(!got.length)throw Error(f+' 里没有登记任何画面');
    parts[d][n.slice(0,-3)]=[tag('src/'+f),got.join(' ')];
  }
  for(const n of pics())parts.pic[n.slice(0,-5)]=tag('pic/'+n);
  for(const n of maps())parts.map[n.slice(0,-5)]=tag('map/'+n);
  // 推演文本一个年代一个文件，跟代码一起装
  const woven=[...loom.matchAll(/<script type="text\/plain" id="loom-([\w-]+)">([\s\S]*?)<\/script>/g)].map(([,id,s])=>{const f='src/loom/'+id+'.js';out[f]=`(globalThis.LOOM_DATA||={})['${id}']=${s};\n`;return [f,crypto.createHash('sha1').update(out[f]).digest('hex').slice(0,8),s.length];});
  const mods=w=>ORDER.filter(n=>+WAVE[n]===w).map(n=>['src/'+n,tag('src/'+n),read('src/'+n).length]);
  const code=[mods(1),[...woven,...mods(2)]].flatMap((L,i)=>L.map(([f,v,z])=>[f+'?v='+v,Math.ceil(z/1024),i+1]));
  let h=read('index.html');
  h=fill(h,'preload',code.filter(x=>x[2]===1).map(([u])=>`<link rel="preload" as="script" href="${u}">`).join('\n'));
  h=fill(h,'fonts','<style>\n'+cut.list.map(([f,r])=>FACE(`font/${f}?v=${tag('font/'+f)}`,';unicode-range:'+r)).join('\n')+'\n'+CHANT('src/chant.woff2?v='+tag('src/chant.woff2'))+'\n</style>');
  const list=o=>'{\n'+Object.entries(o).map(([k,v])=>`${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')+'}';
  h=fill(h,'code',`<script>\nwindow.PARTS={fx:${list(parts.fx)},scenes:${list(parts.scenes)},pic:${JSON.stringify(parts.pic)},map:${JSON.stringify(parts.map)}};\nwindow.CODE=${JSON.stringify(code)};\n${read('tools/boot.js')}</script>`);
  out['index.html']=h;return out;
}
function offline(h,sim){
  const faces=JSON.stringify(Object.fromEntries(pics().map(n=>[n.slice(0,-5),data('pic/'+n,'image/webp')])));
  const ground=JSON.stringify(Object.fromEntries(maps().map(n=>[n.slice(0,-5),data('map/'+n,'image/webp')])));
  const block=(n,s)=>`<script>\n/* ${n} */\n${s}</script>`,all=[];
  for(const n of ORDER){all.push(block(n,render(n,sim)));if(n==='artfx.js')for(const f of stage.pieces())all.push(block(f,render(f)));}
  h=fill(h,'preload',null);
  h=fill(h,'fonts',`<style>\n${FACE(data('src/stamp.woff2','font/woff2'))}\n${CHANT(data('src/chant.woff2','font/woff2'))}\n</style>`);
  h=fill(h,'code',(loom&&!sim?loom+'\n':'')+all.join('\n'));
  h=once(h,'href="tools/icon180.png"',`href="${data('tools/icon180.png','image/png')}"`);
  h=h.replace('<script>',()=>`<script>window.NPC_FACES=${faces}</script><script>window.MAP_PICS=${ground}</script><script>`);
  if(sim){h=fill(h,'title',null);h=once(h,'<title>咒术回战转盘</title>','<title>咒术回战 对战模拟器</title>');h=once(h,'<body>\n','<body>'+read('tools/duel.html'));}
  if(/(?:src|href)="(?!data:|#)[^"$]+"/.test(h.replace(/<script>[\s\S]*?<\/script>/g,'')))throw Error('离线版还引用着别的文件');
  return h;
}
function rebuild(write){
  for(const f of stage.pieces()){
    const was=read('src/'+f),now=head(was);if(was===now)continue;
    if(!write)throw Error('src/'+f+' 开头少写了用到的画笔，执行 node tools/lean.cjs build 会自动补上');
    fs.writeFileSync('src/'+f,now);console.log('补齐 src/'+f+' 开头那一行');
  }
  for(const n of ORDER)render(n);
  const out=web();out['play.html']=offline(out['index.html']);out['simulator.html']=offline(out['index.html'],true);
  const same=f=>fs.existsSync(f)&&read(f)===out[f],changed=Object.keys(out).filter(f=>!same(f));
  if(!changed.length)return;
  if(!write)throw Error('待同步，请先执行 node tools/lean.cjs build');
  for(const f of changed){
    fs.mkdirSync(path.dirname(f),{recursive:true});
    const tmp=f+'.lean-'+process.pid;
    fs.writeFileSync(tmp,out[f],{flag:'wx'});fs.renameSync(tmp,f);console.log('更新 '+f);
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
