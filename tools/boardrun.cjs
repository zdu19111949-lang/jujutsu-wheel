// 平安夜六场空跑：站着不动、乱点、替我出招，看有没有错、几轮、盘长什么样
const L=require('./load.cjs');const S=require('./simhero.cjs');
const g=L(`({newFight,startFight,kit,menu,advise,doMove,qiActs,qiPan,qiAims,qiOver,fieldSteps,fieldUnits,QI,LAND,cellGap,rowOf,colOf,apLeft,revive,snap,startStory,storyNext,goOn,clamp,finish,seek,FOE,WHO,mark})`);
const EV={
 xm1:{foe:['oku'],gang:['okuarm','okuarm'],ally:['yuji','maki','nanami'],qs:{}},
 xm1b:{foe:['okubell'],ally:['yuji','maki','nanami'],qs:{at:'mid',ghosts:[{id:'haibara',nm:'灰原雄'}]}},
 xm2:{foe:['sukuna'],ally:['yuji','higuruma','maki'],qs:{}},
 xm2b:{foe:['sukunaO'],ally:['yuji','higuruma','maki'],qs:{hand:1,seal:0,eye:1}},
 xm3:{foe:['kenjaku'],gang:['brain'],ally:['yuki','choso','nanami'],qs:{full:3}},
 xm4:{foe:['fear'],ally:['yuji','nobara','todo'],qs:{shame:3}},
 xm5:{foe:['ryu'],gang:['daido','todo','dhruv','kashimo'],ally:[],solo:1,qs:{fame:1}},
 xm5b:{of:'xm5',foe:['miyo'],gang:['naoya','toji','ryu','kashimo'],ally:[],solo:1,qs:{fame:1}},
 xm6:{foe:['gojo'],ally:['shoko','nanami','yuta'],qs:{}},
 bigbuddha:{foe:['nagaya'],ally:['sohei','onmyo'],qs:{}},
 bonno:{foe:['maou'],ally:['samurai','ninja'],qs:{sake:1}},
 thunder:{foe:['kashimo'],ally:['samurai','dojo'],qs:{}},
};
function open(seed,qi,o={}){
  const h=S.hero(seed,o.era||'plasma',o.kind||'sorcerer'),c=g.revive(JSON.parse(JSON.stringify(h)));c.road=1;delete c.web;g.startStory(c);
  if(o.lv!==undefined)for(const k of ['body','out','ctl','cap','eff','fight'])if(c.stats[k]!==0||o.lv)c.stats[k]=o.lv;g.finish(c);
  const st=c.st;st.rd.day=qi==='gate06'?13315:17889;st.rd.at=['~board'];st.rd.big='';st.path=['shinjuku'];st.i=0;st.ch=[{id:'shinjuku',date:'',n:'新宿决战',p:[]}];st.hard=o.hard||0;st.ev={id:'x_'+qi,kill:1,big:1,road:1,mates:3,n:'',...JSON.parse(JSON.stringify(EV[qi])),qi:EV[qi].of||qi};g.startFight(c,EV[qi].foe[0]);return c;
}
module.exports={g,open,EV,S};
function run(c,mode,seed){const f=()=>c.st.fight;let n=0,r=seed*7919%2147483647;const R=()=>(r=r*16807%2147483647)/2147483647;const err=[];
  while(['act','bout'].includes(c.st.ph)&&!f().over&&n++<200){const s=g.storyNext(c);if(!s)break;
    if(s.key==='bout'){let x=R()*s.list.reduce((a,b)=>a+b.w,0);const o=s.list.find(q=>(x-=q.w)<0)||s.list[0];s.put(o);continue;}
    let id='apEnd';const P=s.pick.filter(o=>!o.off&&!o.pass&&!o.order&&!o.recall);
    if(mode==='乱点'){const q=P.filter(o=>o.qi),o=q.length&&R()<.5?q[Math.floor(R()*q.length)]:P[Math.floor(R()*P.length)];if(o)id=o.cells?o.id+'@'+f().at+'@0@'+o.cells[Math.floor(R()*o.cells.length)]:o.id;}
    if(mode==='替我')id=s.best();
    try{g.doMove(c,id);}catch(e){err.push(id+' '+e.stack.split('\n').slice(0,4).join(' | '));try{g.doMove(c,'apEnd')}catch(e2){err.push('END '+e2.stack.split('\n').slice(0,4).join(' | '));break}}}
  return {n,err,f:f()};}
module.exports.run=run;
if(require.main===module){const only=process.argv[2],N=+process.argv[3]||12;
 for(const qi of Object.keys(EV)){if(only&&only!=='all'&&!only.split(',').includes(qi))continue;
  for(const [lv,nm] of [[3,'四级'],[7,'一级'],[11,'强特']])for(const mode of ['站着','乱点','替我']){const A=[];let errs=[],t=Date.now();for(let i=1;i<=N;i++){try{const c=open(i*13,qi,{lv,hard:i%2});const q=run(c,mode,i);errs.push(...q.err);const f=q.f;A.push([f.hp>0?1:0,f.r,q.n,f.pals.filter(p=>p.hp>0||p.off).length,...g.qiPan(f).map(o=>o.k)]);}catch(e){errs.push('X '+e.stack.split('\n').slice(0,5).join(' | '));}}
   const m=j=>(A.reduce((a,x)=>a+(x[j]||0),0)/(A.length||1));let P='';try{const c=open(13,qi,{lv});P=g.qiPan(c.st.fight).map((o,k)=>o.n+m(4+k).toFixed(1)).join(' ');}catch(e){}
   console.log(qi,nm,mode,'活',m(0).toFixed(2),'轮',m(1).toFixed(1),'下',m(2).toFixed(0),'队友',m(3).toFixed(1),'|',P,'|',(Date.now()-t)+'ms',errs.length?'错'+errs.length+' '+errs[0].slice(0,420):'');}
 }}
