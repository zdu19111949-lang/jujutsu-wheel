const fs=require('node:fs'),path=require('node:path');
process.chdir(path.join(__dirname,'..'));
const rows=[];
for(const n of fs.readdirSync('src').filter(n=>n.endsWith('.js')).sort()){
  fs.readFileSync('src/'+n,'utf8').split('\n').forEach((s,i)=>{
    const m=s.match(/^(?:async )?(?:function\*?|class|const|let)\s+([\w$]+)/);
    if(m)rows.push([m[1],n,i+1].join('\t'));
  });
}
fs.writeFileSync('tools/locations.tsv',rows.join('\n')+'\n');
