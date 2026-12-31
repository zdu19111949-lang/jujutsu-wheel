#!/usr/bin/env node
// 找穿帮：人已经死了、关着、走了，后来的字里又提到他。node tools/ghosts.cjs 200 [dead|away] 。只是把句子列出来，是不是穿帮要人看
const {g,S}=require('./roadrun.cjs');const N=+process.argv[2]||150,mode=process.argv[3]||'dead';
const NAME=Object.fromEntries(Object.entries(g.WHO).map(([k,v])=>[k,v.n||v.nm]).filter(x=>x[1]&&x[1].length>1)),AWAY={gojo:(process.argv[4]||'gone').split(','),yuta:['home'],nobara:['down'],geto:['out','hide'],yuji:['sukuna','plain','me'],megumi:['sukuna']};
const hit={},when={};
for(let i=1;i<=N;i++){const kind=['sorcerer','human','curse','sorcerer','corpse'][i%5],era=['plasma','plasma','geto','yuta','finger','shibuya'][i%6],h=S.hero(i*37,era,kind),c=g.revive(JSON.parse(JSON.stringify(h)));c.road=1;delete c.web;g.startStory(c);let s=g.storyNext(c),n=0,r=(i*7919)%2147483647;const R=()=>(r=r*16807%2147483647)/2147483647,since={};let pages=0;
  while(s&&n++<3000){const P=s.pick?.length?s.pick.filter(x=>!x.off):s.list;let q;if(s.key==='act')q=g.seek(s,'!apEnd');else if(s.title==='选难度')q=P[0];else if(s.pick)q=P[Math.floor(R()*P.length)];else{let x=R()*s.list.reduce((a,b)=>a+b.w,0);q=s.list.find(z=>(x-=z.w)<0)||s.list[0];}
    c.st.say=[];c.st.fresh=0;c.st.seed=(c.st.seed*31+g.hash(String(q.id)))>>>0;const was=s.key;s.put(q);g.finish(c);s=g.storyNext(c);const rd=g.rdOf(c),W=rd?.w;if(!W)continue;
    const st=k=>mode==='dead'?(W.dead[k]||W[k]==='dead'):AWAY[k]?.includes(W[k]);for(const k in NAME){if(st(k)){since[k]??=rd.day;}else delete since[k];}
    if(was==='act'||s?.key==='act')continue;
    for(const x of c.st.say)if(typeof x.t!=='string'){console.log('不是字',rd.at.join('/'),String(x.t).slice(0,120));}else for(const k in since){if(rd.day-since[k]<3)continue;if(!x.t.includes(NAME[k]))continue;const a=rd.at.join('/')+(c.st.end?' 结局':''),key=NAME[k]+'｜'+x.t.split(/(?<=。)/).filter(t=>t.includes(NAME[k])).join('');(hit[key]||=[0,a,W[k]||'dead'])[0]++;}
    }}
const L=Object.entries(hit).sort((a,b)=>a[1][1]<b[1][1]?-1:1);console.log(L.length+' 句');for(const [k,[n,a,v]] of L)console.log(`${a} ×${n} ${k}`);
