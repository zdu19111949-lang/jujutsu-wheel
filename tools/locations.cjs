const fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const rows=[],{pieces}=require('./stage.cjs');
// 旧存档换算用的 old*.js 是当年的快照，不列
for(const n of [...fs.readdirSync('src').filter(n=>n.endsWith('.js')&&!/^old\d*\.js$/.test(n)).sort(),...pieces()]){
  fs.readFileSync('src/'+n,'utf8').split('\n').forEach((s,i)=>{
    const m=s.match(/^(?:async )?(?:function\*?|class|const|let)\s+([\w$]+)/)||n.includes('/')&&s.match(/^\s*(?:def|den|Realm\.add|Parts\.scene)\('([^']+)'/);
    if(m)rows.push([m[1],n,i+1].join('\t'));
  });
}
fs.writeFileSync('tools/locations.tsv',rows.join('\n')+'\n');
