// 把玩家拿掉空跑一遍，跟原作对答案。有 book 的都得发生，结果都得是第一条，没有 book 的一件都不许发生
// 想看改了一处会怎样：node tools/canon.cjs 2017-12-25 '{"geto":"hide","body_geto":""}'，从那天起把世界改成这样再往下跑
const g=require('./load.cjs')(';({WISH,PLOT,WORDS,W0,mindInit,newWorld,worldRun,meets,outOf,dayNo,dayStr})');g.mindInit();
const W=g.newWorld(7),got=[],L=[],say=(d,p,o)=>{got.push(p.id);L.push(`${g.dayStr(d)} ${p.id} ${p.n} → ${o?o.id:'扑了空'}`);},A=g.dayNo('2006-06-01'),Z=g.dayNo('2018-12-24'),cut=process.argv[2]&&g.dayNo(process.argv[2]);
const plan=g.worldRun(W,A,cut||Z,{},say);if(cut){L.length=0;Object.assign(W,JSON.parse(process.argv[3]||'{}'));W.far++;g.worldRun(W,cut,Z,plan,say);}
const xm=Object.values(g.PLOT).filter(p=>p.last&&g.meets(W,p.need)).map(p=>[p.id,p.w(W,null)]).sort((a,b)=>b[1]-a[1]);
console.log(L.join('\n'));console.log('新宿决战',xm.map(x=>x.join(' ')).join('，')||'没有人来');
if(!process.argv[2]){const B=Object.values(g.PLOT).filter(p=>p.book&&!p.last).map(p=>p.id),bad=[...B.filter(k=>!got.includes(k)).map(k=>k+' 没有发生'),...got.filter(k=>!g.PLOT[k].book).map(k=>k+' 原作没有'),...B.filter(k=>W.done[k]&&W.done[k]!=='book').map(k=>k+' 结果是 '+W.done[k])];if(xm[0]?.[0]!=='xm_sukuna')bad.push('决战不是宿傩');for(const k in g.WORDS)if(!g.PLOT[k])bad.push('WORDS.'+k+' 没有这件事');console.log(bad.length?'跟原作对不上：\n'+bad.join('\n'):'跟原作对得上，'+B.length+'件');process.exitCode=bad.length?1:0;}
