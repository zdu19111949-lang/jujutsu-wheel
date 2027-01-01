// 新剧情空跑：随便点，报每件事碰到几局、有没有卡住、哪里缺字、哪种结果没有人反应
// node tools/roadrun.cjs 40 [show] [best] [plasma|finger|…]
const L=require('./load.cjs'),S=require('./simhero.cjs'),fs=require('fs');const g=L((process.env.DUMMY?fs.readFileSync(process.env.DUMMY,'utf8'):'')+`;({FOE,WHO,QI,LNS,EV,ACT,PLOT,WISH,WORDS,mindInit,revive,snap,startStory,storyNext,finish,seek,lone,hash,rdOf,wOf,rdFront,dayStr,groundOf,renew})`);
module.exports={g,S};
function play(seed,o={}){
  const kind=o.kind||['sorcerer','human','curse','sorcerer'][seed%4],h=S.hero(seed,o.era||'plasma',kind),c=g.revive(JSON.parse(JSON.stringify(h)));c.road=1;delete c.web;g.startStory(c);let s=g.storyNext(c),n=0,ft=0,r=(seed*7919)%2147483647;const R=()=>(r=r*16807%2147483647)/2147483647,log=[],seen={},big={};
  while(s&&n++<4000){const P=s.pick?.length?s.pick.filter(x=>!x.off):s.list;let q;
    if(s.key==='act'){ft++;q=o.quick?g.seek(s,'!apEnd'):g.seek(s,'!'+s.best());}
    else if(s.title==='选难度')q=P[o.hard||0];
    else if(s.pick)q=o.pick?.(c,s,R)||P[Math.floor(R()*P.length)];
    else{let x=R()*s.list.reduce((a,b)=>a+b.w,0);q=s.list.find(z=>(x-=z.w)<0)||s.list[0];}
    if(!q)throw Error('没有能选的 '+s.title);if(s.key!=='act')log.push([s.title,q.go||q.n]);
    c.st.say=[];c.st.fresh=0;c.st.seed=(c.st.seed*31+g.hash(String(q.id)))>>>0;s.put(q);g.finish(c);if(o.save&&n%9===0)Object.assign(c,g.revive(JSON.parse(JSON.stringify(g.snap(c)))));
    const rd=g.rdOf(c);if(rd){for(const k in rd.seen)seen[k]=1;if(rd.at?.[0]?.[0]==='@')big[rd.at[0].slice(1)]=1;}s=g.storyNext(c);}
  if(n>=4000)throw Error('走不完');return {c,n,ft,log,seen,big,end:c.st.end};
}
module.exports.play=play;
if(require.main===module){const A=process.argv.slice(2),N=+A[0]||40,show=A.includes('show'),era=A.find(x=>['plasma','geto','yuta','finger','shibuya','culling','birth','nara','heian','sengoku','keicho','kashimo','meiji'].includes(x)),EVN={},BGN={},ENDN={},OUT={},bad=[];let T=0,F=0,pages=0,far=0;
  for(let i=1;i<=N;i++){try{const q=play(i*13,{quick:!A.includes('best'),save:i%5===0,era});T+=q.n-q.ft;F+=q.ft;pages+=q.c.st.ch.length;const rd=g.rdOf(q.c);far+=rd.w.far;for(const k in q.seen)EVN[k]=(EVN[k]||0)+1;for(const k in q.big)BGN[k]=(BGN[k]||0)+1;for(const k of rd.past)OUT[k]=(OUT[k]||0)+1;if(q.end){const e=(rd.w.done&&Object.keys(q.big).find(k=>g.PLOT[k]?.last)||'')+' '+q.end.n;ENDN[e]=(ENDN[e]||0)+1;}else bad.push(i+' 没有结局');
      for(const h of q.c.st.ch)for(const p of h.p)if(/undefined|NaN|\[object|null/.test(p.t))bad.push(i+' 坏字 '+p.t.slice(0,60));if(show){console.log(q.c.st.ch.map(h=>'\n== '+h.date+' '+h.n+'\n'+h.p.map(p=>p.t).join('\n')).join('\n'));console.log('\n结局',q.end?.n,q.end?.d,'\n世界',JSON.stringify(rd.w));}}catch(e){bad.push(i+' '+(e.stack||e).split('\n').slice(0,3).join(' | '));}}
  console.log(`平均 ${(T/N).toFixed(0)} 下，打架 ${(F/N).toFixed(0)} 下，${(pages/N).toFixed(0)} 页，改断 ${(far/N).toFixed(1)} 处`);const sec=(t,all,m)=>console.log(t,Object.keys(all).map(k=>k+' '+(m[k]||0)).join('，'));sec('小事',g.EV,EVN);sec('在场的大事',Object.fromEntries(Object.entries(g.PLOT).filter(([,p])=>p.open)),BGN);console.log('大事的结果',Object.entries(OUT).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join('，'));console.log('结局',Object.entries(ENDN).sort((a,b)=>b[1]-a[1]).map(([k,v])=>k+' '+v).join('，'));
  const no=[],lack=[];for(const p of Object.values(g.PLOT)){if(!p.open)continue;for(const o of p.out){if(!o.d&&!o.end)lack.push(p.id+'.'+o.id+' 没有字');if(!p.last&&!Object.values(g.EV).some(e=>e.wake&&e.wake.split(' ').some(k=>k===p.id||k===p.id+'.'+o.id)))no.push(p.id+'.'+o.id);}}
  const wrong=[];for(const e of Object.values(g.EV))for(const k of (e.wake||'').split(' ').filter(Boolean)){if(k==='die')continue;const [a,b]=k.split('.');if(!g.PLOT[a]||b&&!g.PLOT[a].out.some(o=>o.id===b))wrong.push('EV.'+e.id+' 等的 '+k+' 没有这件事');}
  const walk=(n,at)=>{if(!n||typeof n!=='object')return;const fi=n.fight;if(fi&&typeof fi==='object'){for(const k of [...(fi.foe||[]),...(fi.gang||[])])if(k[0]!=='@'&&!g.FOE[k])wrong.push(at+' 对手 '+k+' 没有这个人');for(const k of fi.ally||[])if(!g.WHO[k]&&!g.FOE[k])wrong.push(at+' 队友 '+k+' 没有这个人');if(fi.qi&&!g.QI[fi.qi])wrong.push(at+' 棋盘 '+fi.qi+' 没有');}if(n.pan&&typeof n.pan==='object'){const k=n.pan.L.map(o=>typeof o.k==='function'?null:o.k??1);if(k.every(x=>x!==null)&&!n.pan.L.some(o=>o.if)&&k.reduce((a,b)=>a+b,0)!==12)wrong.push(at+' 的盘加起来不是十二格');n.pan.L.forEach(o=>walk(o,at+'.'+o.id));}(n.pick||[]).forEach(o=>walk(o,at+'.'+o.id));for(const k of ['won','lost','then'])walk(n[k],at+'.'+k);if(n.on)for(const k in n.on)walk(n.on[k],at+'.'+k);};for(const e of Object.values(g.EV))walk(e,'EV.'+e.id);for(const k in g.ACT)walk(g.ACT[k],'ACT.'+k);for(const p of Object.values(g.PLOT)){walk(p,'PLOT.'+p.id);p.out.forEach(o=>walk(o,'PLOT.'+p.id+'.'+o.id));}
  if(no.length)console.log('还没有人反应的结果',no.join('，'));if(lack.length)console.log('缺字',lack.join('，'));if(wrong.length)console.log('写错的\n'+wrong.join('\n'));if(bad.length)console.log('出错\n'+bad.slice(0,12).join('\n'));}
