// 一口气跑很多局，凡是一个人已经死了，后面的字里还提到他名字的，全列出来
const H=require('./simhero.cjs'),g=H.g;const N=+process.argv[2]||3;
const X=require('./load.cjs')(`({WHO,buried})`);
const W=Object.entries(g.WHO||X.WHO).filter(([k,w])=>!/^pu_|^ghost/.test(k)&&w.n.length>1);const bur=g.buried||X.buried;
const E='heian keicho meiji birth y90 y00 plasma geto y08 yuta parade finger event shibuya culling shinjuku'.split(' '),K=['sorcerer','curse','human','corpse'];
const hit={};let runs=0;
for(const e of E)for(const k of K)for(let s=1;s<=N;s++){let h;try{h=H.hero(s*7+e.length*13+k.length,e,k);}catch{continue}
  const dead={};let n=0;const see=c=>{const C=c.st.ch;let i=0;const all=[];for(const x of C)for(const p of x.p)all.push([x.id,p.t]);
    for(const [id,w] of W){if(dead[id]===undefined&&bur(c,id))dead[id]=all.length+2;}
    for(let j=n;j<all.length;j++)for(const id in dead)if(j>=dead[id]){const w=g.WHO?g.WHO[id]:X.WHO[id];if(all[j][1].includes(w.n)){const key=w.n+'|'+all[j][1];hit[key]??=[0,all[j][0],e,k,s*7+e.length*13+k.length];hit[key][0]++;}}
    n=all.length;};
  try{const r=H.run(h,0,s,{on:c=>see(c)});see(r.c);const d=r.c.st.end?.d||'';for(const id in dead){const w=g.WHO?g.WHO[id]:X.WHO[id];if(d.includes(w.n)){const key='【结局】'+w.n+'|'+d;hit[key]??=[0,'end',e,k,s*7+e.length*13+k.length];hit[key][0]++;}}runs++;}catch(x){console.log('出错',e,k,s,String(x).slice(0,120));}}
console.log('跑了',runs);for(const [k,v] of Object.entries(hit).sort((a,b)=>b[1][0]-a[1][0]))console.log(v[0],v[1],v[2]+' '+v[3]+' '+v[4],'|',k.slice(0,210));
