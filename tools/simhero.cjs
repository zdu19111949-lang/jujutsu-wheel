// Drives whole runs headlessly through the simulated chapters
const L=require('./load.cjs');
const g=L(`({newChar,nextStep,finish,startStory,storyNext,snap,revive,hash,sum,seek,lmPast,lmNm,lmSay,lmOpen,lmLoad,lmOpts,lmNode,lmKey,lmReplay,lmHas,tags,fits,evGone:gone,evsOf,pickList,netDead,lmGone,netOut,lmEvent,gone:(c,id)=>lmOn(c)&&lmDone(c)&&lmGone(c,id),NODES,WHO,ARTS,jarSeed,jarCount,brainGone,drunkOn,flag,get LM(){return LM}})`);
let q=1;const rnd=()=>(q=(q*48271)%2147483647)/2147483647;
const any=l=>{const W=l.reduce((a,o)=>a+Math.max(0,+o.w||0),0);let r=rnd()*W;for(const o of l){r-=Math.max(0,+o.w||0);if(r<=0)return o;}return l[l.length-1];};
function hero(seed,era,kind,branch){for(let t=0;t<600;t++){q=seed*7919+t*31+1;const c=g.newChar();let s=g.nextStep(c),n=0,ok=true;while(s&&n++<200){let o;const pick=(k,v)=>s.key===k&&v?s.list.find(x=>x.id===v):0;o=pick('era',era)||pick('kind',kind)||pick('branch',branch)||any(s.list);const l={key:s.key,title:s.title,o,p:1};c.shift=null;c.log.push(l);s.put(o);l.shift=c.shift?.t;s=g.nextStep(c);}if(kind&&c.kind.id!==kind||branch&&c.branch.id!==branch)continue;g.finish(c);c.first={...c.stats};c.firstGrade=c.grade;c.shift=null;return g.snap(c);}throw Error('no hero '+era+kind+branch);}
function run(h,web,seed,opt={}){
  let c=g.revive(JSON.parse(JSON.stringify(h)));c.web=web;g.startStory(c);q=seed*104729+7;let s=g.storyNext(c),n=0;const keys={},log=[];
  while(s&&n<3000){let o;if(opt.on)opt.on(c,s);
    if(s.key==='act')o=g.seek(s,'!'+s.best())||any(s.list);else if(s.pick&&s.pick.length){const P=s.pick.filter(x=>!x.off);o=opt.choose?.(c,s,P,rnd)||P[Math.floor(rnd()*P.length)];}else o=any(s.list);
    keys[s.key]=(keys[s.key]||0)+1;const id=c.st.path[c.st.i]||'-';(keys.at||={})[id]=(keys.at[id]||0)+(s.key==='act'?0:1);
    c.st.say=[];c.st.ups={};c.st.fresh=0;c.st.seed=(c.st.seed*31+g.hash(String(o.id)))>>>0;s.put(o);g.finish(c);
    if(opt.save&&n%7===0){c=g.revive(JSON.parse(JSON.stringify(g.snap(c))));}
    s=g.storyNext(c);n++;if(opt.stop?.(c))break;}
  return {c,n,keys};}
module.exports={g,hero,run,any,rnd:()=>rnd()};
if(require.main===module){
  const [,,era='nara',kind='sorcerer',seed='3']=process.argv;const h=hero(+seed,era,kind);const r=run(h,+seed,+seed,{save:1});
  console.log(r.n,JSON.stringify(r.keys));for(const ch of r.c.st.ch){console.log('\n## '+ch.date+' '+ch.n);for(const p of ch.p)console.log((p.k?'['+p.k+'] ':'')+p.t);}
  if(r.c.st.w)console.log('\nW',JSON.stringify(r.c.st.w));
}
