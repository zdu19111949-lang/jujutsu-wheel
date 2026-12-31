// 新剧情空跑：随便点，报每件事碰到几局、有没有卡住、有没有缺字
const L=require('./load.cjs');const S=require('./simhero.cjs');
const fs=require('fs');const g=L((process.env.DUMMY?fs.readFileSync(process.env.DUMMY,'utf8'):'')+`;({ROAD_TIME:TIME,LNS,EV,BIG,revive,snap,startStory,storyNext,finish,seek,lone,hash,rdOf,wOf,rdFront})`);
module.exports={g,S};
function play(seed,o={}){
  const h=S.hero(seed,o.era||'plasma',o.kind||['sorcerer','human','curse'][seed%3]),c=g.revive(JSON.parse(JSON.stringify(h)));c.road=1;delete c.web;g.startStory(c);let s=g.storyNext(c),n=0,ft=0,r=(seed*7919)%2147483647;const R=()=>(r=r*16807%2147483647)/2147483647,log=[],seen={},bigs=[];
  while(s&&n++<4000){const P=s.pick?.length?s.pick.filter(x=>!x.off):s.list;let q;
    if(s.key==='act'){ft++;q=o.quick?g.seek(s,'!apEnd'):g.seek(s,'!'+s.best());}
    else if(s.title==='选难度')q=P[o.hard||0];
    else if(s.pick)q=o.pick?.(c,s,R)||P[Math.floor(R()*P.length)];
    else{let x=R()*s.list.reduce((a,b)=>a+b.w,0);q=s.list.find(z=>(x-=z.w)<0)||s.list[0];}
    if(!q)throw Error('没有能选的 '+s.title);if(s.key!=='act'){log.push([s.title,q.go||q.n]);if(s.title==='先干什么')seen[q.id]=1;}
    c.st.say=[];c.st.seed=(c.st.seed*31+g.hash(String(q.id)))>>>0;s.put(q);g.finish(c);if(o.save&&n%9===0)Object.assign(c,g.revive(JSON.parse(JSON.stringify(g.snap(c)))));const rd=g.rdOf(c);if(rd?.big&&bigs[bigs.length-1]!==rd.big)bigs.push(rd.big);s=g.storyNext(c);while(g.lone(s)){s.put(s.list[0]);g.finish(c);s=g.storyNext(c);}}
  return {c,n,ft,log,seen,bigs,end:c.st.end};
}
module.exports.play=play;
if(require.main===module){const N=+process.argv[2]||40,show=process.argv.includes('show'),EVN={},BGN={},ENDN={},bad=[];let T=0,F=0;
  for(let i=1;i<=N;i++){try{const q=play(i*13,{quick:!process.argv.includes('best'),save:i%5===0});T+=q.n-q.ft;F+=q.ft;for(const k in q.seen)EVN[k]=(EVN[k]||0)+1;for(const k of q.bigs)BGN[k]=(BGN[k]||0)+1;if(q.end)ENDN[q.end.n]=(ENDN[q.end.n]||0)+1;else bad.push(i+' 没走完 '+q.c.st.ph+' '+q.c.st.rd?.ph);
      for(const h of q.c.st.ch)for(const p of h.p)if(/undefined|NaN|\[object/.test(p.t))bad.push(i+' 坏字 '+p.t.slice(0,60));if(show){console.log(q.c.st.ch.map(h=>'\n== '+h.date+' '+h.n+'\n'+h.p.map(p=>p.t).join('\n')).join('\n'));console.log('\n结局',q.end?.n,q.end?.d);}}catch(e){bad.push(i+' '+e.stack.split('\n').slice(0,4).join(' | '));}}
  console.log('平均',(T/N).toFixed(0),'下，打',(F/N).toFixed(0),'下');const sec=(t,all,m)=>console.log(t,Object.keys(all).map(k=>k+' '+(m[k]||0)).join('，'));sec('小事',g.EV,EVN);sec('大事',g.BIG,BGN);console.log('结局',Object.entries(ENDN).sort((a,b)=>b[1]-a[1]).map(x=>x.join(' ')).join('，'));const quiet=[];for(const k in g.BIG){const b=g.BIG[k];if(b.last)continue;for(const o of b.big?.pan?.L||[]){const n=Object.values(g.EV).filter(e=>e.wake?.split(' ').includes(k+'.'+o.id)).length;if(n<2)quiet.push(k+'.'+o.id+' '+n);}}if(quiet.length)console.log('反应不够的',quiet.join('，'));if(bad.length)console.log('毛病',bad.length,'\n'+[...new Set(bad)].slice(0,8).join('\n'));}
