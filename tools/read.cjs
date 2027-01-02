// 读一局：node read.cjs 年代 身份 种子。把看到的字、能选的、选了什么都按顺序打出来，打架的流水和涨属性不印
const H=require('./simhero.cjs'),g=H.g;const [,,era='plasma',kind='sorcerer',seed='5',branch='']=process.argv;
const h=H.hero(+seed,era,kind,branch||undefined);const out=[`人物 ${h.kind.n}·${h.branch.n}·${h.age===undefined?'':Math.floor(h.age)+'岁'}·${h.art?.n||'没有术式'}·${h.clan?.n||''}`];
let last=0,lastCh=-1;const SK=new Set(['act','bout','grow','what','skill','hone','turn','tool','tier','art','bond','who','meet']);const flush=c=>{const C=c.st.ch;for(let i=Math.max(0,lastCh);i<C.length;i++){const ch=C[i];if(i!==lastCh){out.push('\n## '+ch.date+'　'+ch.n);last=0;lastCh=i;}for(;last<ch.p.length;last++){const p=ch.p[last];if(/^第.{1,3}轮，/.test(p.t)||p.k==='up'||p.k==='down')continue;out.push((p.k?'['+p.k+'] ':'')+p.t);}}};
let picked='';const r=H.run(h,0,+seed,{on:(c,s)=>{flush(c);if(SK.has(s.key))return;const P=(s.pick&&s.pick.length?s.pick:null);out.push(P?`  〔选〕${s.askPick||s.ask||s.title}　${P.map(o=>(o.go||o.n)).join('／')}`:`  〔转〕${s.title}${s.ask?'：'+s.ask:''}`);}});
flush(r.c);console.log(out.join('\n'));console.log('\n结局',r.c.st.end?.n,'：',r.c.st.end?.d);
