// 会换脑的人身上最少三道刻印，另外两道每次随便挑
const simHands=()=>{const L=['common','strong','clan','special'].flatMap(t=>ARTS[t]).filter(a=>reDone(a.id)&&a.id!=='brain'&&!RESTED.has(a.id)).map(a=>[Math.random(),a.id]).sort((a,b)=>a[0]-b[0]);return L.slice(0,2).map(q=>q[1])};
// 自己当咒灵的两种打法
const SIM_CURSE={maou:'第六天魔王',amberK:'咒灵的幻兽琥珀'},simName=k=>SIM_CURSE[k]||artById(k).n;
function simChar({art,foe,lv,shiki,ally,group,custom,panelOnly,lines}){
  // 第六天魔王没有生得术式，用的全是它自己那几招，沙门信玄已经吞下去了。后面写的是算哪一种咒灵
  const beast={maou:['','maou'],amberK:['amber','legend']}[art];if(beast)art=beast[0];
  newChar.wish=art; newChar.boon=[];
  const picks=[]; let res;
  for(let i=0;i<90;i++){res=replay(null,picks,false);if(!res.step)break;let s=res.step;let o=s.list.find(q=>q.id===art)||s.list.find(q=>q.id==='sorcerer')||s.list[0];picks.push(o.id)}
  const c=res.c; c.art=artById(art)||null;c.arts=art==='brain'?simHands():[]; c.trait=null;c.heaven=null;
  for(const k of Object.keys(c.stats))c.stats[k]=lv;
  c.trait=art==='infinity'?TRAITS.person.find(q=>q.id==='eyes'):null;
  c.era=ERAS.find(q=>q.id==='culling');c.age=17;c.boon=[];c.shiki=art==='shadow'?[...shiki]:[];c.seals=0;c.has=true;c.clan=CLANS.find(q=>q.id==='none');
  c.skills=SKILLS.filter(s=>['domain','ext','flash','simple','rct','amplify',...(art==='infinity'?['rev']:['volcano','spirit'].includes(art)?['max']:[])].includes(s.id));c.log=[];
  if(beast){c.kind=KINDS.find(q=>q.id==='curse');c.branch=BRANCH.curse.list.find(q=>q.id===beast[1]);c.skills=c.skills.filter(s=>(beast[0]?['domain','ext','flash','amplify']:['flash','amplify']).includes(s.id))}
  c.duelPreset=true;
  const axes=['body','out','cap','fight','ctl','eff'];
  const focus={
    shadow:['cap','ctl'],infinity:['ctl','eff'],shrine:['out','fight'],volcano:['out','cap'],
    blood:['body','ctl'],ice:['ctl','out'],frame:['fight','body'],boogie:['fight','ctl']
  }[art]||['out','cap'];
  const target=(CUT[lv-2]+CUT[lv-1])/2;
  let best=Infinity,stats={...c.stats};
  for(let n=0;n<=axes.length*17;n++){
    const base=1+Math.floor(n/axes.length);
    axes.forEach((key,i)=>c.stats[key]=base+(i<n%axes.length?1:0)+(focus.includes(key)?2:0));
    const powerNow=power(c),dist=Math.abs(powerNow-target)+(gradeOf(powerNow)===lv?0:10);
    if(dist<best){best=dist;stats={...c.stats}}
    if(powerNow>target+1.5)break;
  }
  if(lv===9||lv===10)for(const k of axes)stats[k]=lv+(focus.includes(k)?1:-1);
  if(custom)for(const key of axes)stats[key]=custom[key]??stats[key];
  c.stats=stats;
  if(panelOnly)return finish(c);
  lineFill(c,lines??clamp(Math.round((lv-5)*1.1),1,9));
  finish(c);startStory(c);c.st.i=0;c.st.sim=true;c.st.ch=[{n:'模拟对战',d:'',p:[]}];
  c.st.ev={id:'sim',n:'模拟对战',foe:[foe],gang:group?['g2','g2']:[],ally:ally?[ally]:[],...(foe==='maou'?{feast:'shingen',acts:2,soft:[3.5,1.2]}:{}),kill:1,full:1};
  c.st.seed=Math.floor(Math.random()*2147483646)+1;if(art==='spirit')c.jar=jarStock(c);if(beast?.[1]==='maou')(c.st.flags||=[]).push(ATE_MONK);startFight(c,foe);return c;
}
const portraits={shadow:'megumi',infinity:'gojo',shrine:'sukuna',blood:'choso',frame:'naoya',volcano:'jogo',ice:'uraume',boogie:'todo',spirit:'geto',amber:'kashimo',amberK:'kashimo',maou:'maou'};
const spirits=SHIKI.filter(q=>!q.fuse),comboSet=['k_dog','k_nue','k_toad','k_hare','k_elephant'];
let choice={art:'shadow',lv:9,foe:'jogo',ally:'',group:false,shiki:[...comboSet],custom:null};
const foeName=k=>FOE[k].nm||FOE[k].n, ownFace=k=>faceOf(foeFace({id:k},0))||window.NPC_FACES[({mahitoC:'mahito',sukunaT:'sukuna_ten'})[k]||k]||'';
// 同一个人有好几个时候的样子，没单独画的就借同名的那张
const faceUrl=k=>ownFace(k)||FOE[k]&&Object.keys(FMOVE).filter(j=>FOE[j]&&foeName(j)===foeName(k)).map(ownFace).find(Boolean)||'';
const faceTag=(url,n)=>url?`<img src="${url}" alt="" loading="lazy">`:`<span class="noface">${n[0]}</span>`;
function selectList(id,keys,name,val){$(id).replaceChildren(...keys.map(k=>new Option(name(k),k,false,k===val)))}
const LV_LOW=2,LV_TOP=15;selectList('dLv',Array.from({length:LV_TOP-LV_LOW+1},(_,i)=>i+LV_LOW),k=>TIER[k],choice.lv);
for(const q of spirits){const b=document.createElement('button');b.dataset.key=q.id;b.innerHTML=faceTag(faceUrl(q.id),q.n)+q.n;b.onclick=()=>{if(q.id!=='k_dog')choice.shiki=choice.shiki.includes(q.id)?choice.shiki.filter(j=>j!==q.id):[...choice.shiki,q.id];syncDuel()};$('spirits').append(b)}
// 挑术式、挑对手：点上面那两张脸，整页盖下来一张单子，点中一个就回去
function sheet(title,cls,groups,now,done,jump){
 const e=document.createElement('div');e.className='sheet';e.innerHTML=`<header><b>${title}</b><button aria-label="关掉">✕</button></header>${jump?`<nav>${jump.map(j=>`<button data-j="${j}">${j}</button>`).join('')}</nav>`:''}<div class="list ${cls}">${groups.map(([h,L])=>`<h3>${h}</h3>${L.map(([k,t])=>`<button data-k="${k}" aria-pressed="${k===now}">${t}</button>`).join('')}`).join('')}</div>`;
 $('simArena').append(e);e.querySelector('[aria-pressed=true]')?.scrollIntoView({block:'center'});
 e.onclick=v=>{const b=v.target.closest('button');if(!b)return;if(b.dataset.j){const l=e.querySelector('.list'),q=[...e.querySelectorAll('h3')].find(h=>h.textContent.startsWith(b.dataset.j))?.nextElementSibling;if(q)l.scrollTop+=q.getBoundingClientRect().top-l.getBoundingClientRect().top-38;return}if(b.dataset.k)done(b.dataset.k);e.remove()};
}
$('pickArt').onclick=()=>{const T=artsIn,seen=new Set();sheet('挑一个术式','',[['自己当咒灵',Object.keys(SIM_CURSE)],['有人用过的',Object.keys(portraits).map(artById)],...['clan','special','strong','common','origin'].map(t=>[t==='origin'?'咒灵的本源':ART_TIERS[t].n,T(t)])].map(([h,L])=>[h,L.filter(a=>SIM_CURSE[a]||a&&MOVES[a.id]&&!seen.has(a.id)&&seen.add(a.id)).map(a=>SIM_CURSE[a]?[a,SIM_CURSE[a]]:[a.id,a.n])]),choice.art,k=>{choice.art=k;syncDuel()})};
$('pickFoe').onclick=()=>{const L=Object.keys(FMOVE).filter(id=>FOE[id]&&!id.startsWith('k_')||id==='mahoraga').sort((a,b)=>fpow(FOE[b])-fpow(FOE[a])),G=[['人',id=>!CURSED.has(id)],['咒灵',id=>CURSED.has(id)&&!BROOD[id]],['小咒灵',id=>!!BROOD[id]]].flatMap(([n,own])=>{const M=new Map();for(const id of L.filter(own)){const g=TIER[foeGrade(id)];M.has(g)?M.get(g).push(id):M.set(g,[id])}return [...M].map(([g,A])=>[n+'　'+g,A.map(id=>[id,faceTag(faceUrl(id),foeName(id))+foeName(id)])])});
 sheet('挑一个对手','foes',G,choice.foe,k=>{choice.foe=k;syncDuel()},['人','咒灵','小咒灵'])};
const duelAxes={body:'体质',out:'咒强',fight:'体术',ctl:'咒操',eff:'咒效',cap:'咒总量'};
const AX=['body','fight','out','cap','ctl','eff'],duelBuilds={'按评级来':null,'新人':[5,5,4,5,4,4],'身子轻，拳脚好':[5,10,6,6,7,6],'六样一般高':[7,7,7,7,7,7],'拳脚特别好':[7,11,7,7,7,7],'十影，能撑很久':[8,8,8,10,10,8],'伤害高，费咒力':[8,6,11,9,6,5],'咒力特别多':[9,7,8,13,7,7],'身子硬，往前冲':[10,10,6,6,7,6],'自己调的':null};
const buildNames=Object.keys(duelBuilds);selectList('buildChoice',buildNames,k=>k,buildNames[0]);
for(const [key,name] of Object.entries(duelAxes)){const l=document.createElement('label');l.innerHTML=`<span>${name}</span><b></b><input type="range" min="1" max="21" step="1" id="axis_${key}" aria-label="${name}">`;$('axes').append(l);l.lastChild.oninput=()=>{choice.custom=Object.fromEntries(AX.map(k=>[k,+$('axis_'+k).value]));$('buildChoice').value=buildNames.at(-1);soon()}}
let due=0;const soon=()=>{due||=requestAnimationFrame(()=>{due=0;syncDuel()})};
$('buildChoice').onchange=()=>{const v=duelBuilds[$('buildChoice').value];choice.custom=v?Object.fromEntries(AX.map((k,i)=>[k,v[i]])):$('buildChoice').value===buildNames[0]?null:Object.fromEntries(AX.map(k=>[k,+$('axis_'+k).value]));syncDuel()};
// 招式范围：眼下这个术式、这个对手的每一招打得到哪几格，格子跟战场上用的是同一份
let spanTab='me';
function spanPic(f,span,o,foe){
 const [k,r,b,m]=span,c=(x,y)=>y*6+x,own=['pulse','ring','melee','arc'].includes(k),row=['ray','rush','wave','fan'].includes(k),d=Math.max(1,m||1,Math.min(r,3)),me=own?c(2,3):row?c(0,3):c(0,4),to=k==='ring'?c(2+r,3):own?c(3,3):row?c(2,3):c(d,4-Math.min(d,2)),
  more=k==='seek'?[c(1,2),c(4,2),c(3,4),c(5,3),c(2,1)].filter(j=>j!==to&&cellGap(me,j)<=r):[],units=[to,...more].map(cell=>({cell})),H=new Set(spanCells(f,span,me,to,{n:o.n},units[0],units)),at=j=>[j%6*20+10,Math.floor(j/6)*20+10];
 const dot=(j,t,ink,bg)=>{const [x,y]=at(j);return `<circle cx="${x}" cy="${y}" r="8" fill="${bg}" stroke="#121016"/>`+(t?`<text x="${x}" y="${y+4}" text-anchor="middle" font-size="11" font-weight="700" fill="${ink}">${t}</text>`:'')};
 let g='';for(let j=0;j<36;j++){const [x,y]=at(j);g+=`<rect x="${x-9}" y="${y-9}" width="18" height="18" fill="${H.has(j)?foe?'#e2503f':'#3fd0b7':'#2a2830'}"/>`}
 return `<svg viewBox="0 0 120 120" aria-hidden="true">${g}${more.map(j=>dot(j,'','','#ff8a7d')).join('')}${foe?dot(to,'你','#121016','#f6f2e6')+dot(me,'他','#fff','#7a1712'):dot(to,'','','#ff5b4d')+dot(me,'你','#121016','#f6f2e6')}</svg>`;
}
function drawSpans(){
 const foe=spanTab==='foe',c=simChar({...choice}),f=c.st.fight,K=kit(c),u=f.foes[0],seen=new Set(),G=[],q=foe&&quirkTell({id:choice.foe});
 const put=(t,L,who)=>{for(const o of L){if(!o.base||o.dom||o.relic||seen.has((who.id||'')+o.n))continue;seen.add((who.id||'')+o.n);const s=castSpec(f,who,o);G.push(`<div>${spanPic(f,s,o,foe)}<strong>${o.n}</strong><span>${t?t+' · ':''}${spanSay(s)}</span></div>`)}};
 if(foe)put('',K.foes[0].his,u);
 else{const M=[...K.mine].sort((a,b)=>rankOf(a)-rankOf(b));put('',M.filter(o=>o.tech),f);if(choice.art==='shadow')for(const id of choice.shiki){const p=K.recruit(id);if(p)put(p.nm,K.pal(p),p)}put('',M.filter(o=>!o.tech),f)}
 const box=$('spans'),x=box.dataset.for===spanTab+choice.art+choice.foe?box.scrollLeft:0;box.innerHTML=G.join('');box.scrollLeft=x;box.dataset.for=spanTab+choice.art+choice.foe;
 $('spanMe').setAttribute('aria-pressed',!foe);$('spanFoe').setAttribute('aria-pressed',foe);$('trait').hidden=!q;if(q)$('trait').textContent=[[q.n,q.d],...q.more].map(([n,d])=>n+'：'+d+'。').join('');
}
$('spanMe').onclick=()=>{spanTab='me';drawSpans()};$('spanFoe').onclick=()=>{spanTab='foe';drawSpans()};
function syncDuel(){
 const p=choice,preview=simChar({...p,panelOnly:true});
 for(const key in duelAxes){const e=$('axis_'+key),v=preview.stats[key];e.value=v;e.style.setProperty('--k',(v-1)/20*100+'%');e.previousElementSibling.textContent=TIER[v]}
 $('dLv').value=p.custom?clamp(preview.grade,LV_LOW,LV_TOP):p.lv;$('buildRead').textContent='不花点能走'+bodySteps(preview.stats.body)+'格';
 if(p.foe===p.ally)p.ally='';selectList('dAlly',['','kashimo','todo','yuta','nanami'].filter(k=>k!==p.foe),k=>k?'带上'+foeName(k):'一个人打',p.ally);
 $('dGang').disabled=p.foe==='sukunaT';if($('dGang').disabled)p.group=false;$('dGang').checked=p.group;
 $('myName').textContent=simName(p.art);$('oppName').textContent=foeName(p.foe);$('myPic').innerHTML=faceTag(portraits[p.art]?faceUrl(portraits[p.art]):'',simName(p.art));$('oppPic').innerHTML=faceTag(faceUrl(p.foe),foeName(p.foe));
 $('shPanel').hidden=p.art!=='shadow';$('owned').textContent='带哪几只式神，'+p.shiki.length+'只';
 for(const b of $('spirits').children)b.setAttribute('aria-pressed',p.shiki.includes(b.dataset.key));
 drawSpans();
}
// 动了评级就按评级重新折算
const byLv=v=>{choice.lv=clamp(v,LV_LOW,LV_TOP);choice.custom=null;$('buildChoice').value=buildNames[0];syncDuel()};
$('dLv').onchange=()=>byLv(+$('dLv').value);$('lvDown').onclick=()=>byLv(+$('dLv').value-1);$('lvUp').onclick=()=>byLv(+$('dLv').value+1);
$('dAlly').onchange=()=>{choice.ally=$('dAlly').value;syncDuel()};$('dGang').onchange=()=>{choice.group=$('dGang').checked;syncDuel()};
$('ritualPreset').onclick=()=>{Object.assign(choice,{art:'shadow',foe:'mahoraga',ally:'',group:false,shiki:spirits.filter(q=>q.id!=='mahoraga').map(q=>q.id)});byLv(11);$('simArena').scrollTop=0};
$('onlyDog').onclick=()=>{choice.shiki=['k_dog'];syncDuel()};
$('comboSet').onclick=()=>{choice.shiki=[...comboSet];syncDuel()};
$('fullSet').onclick=()=>{choice.shiki=spirits.map(q=>q.id);syncDuel()};
for(const [id,[name]] of Object.entries(naraPlaces)){
 if(id!=='southGate')$('battleScene').add(new Option(({n:'奈良',e:'平安',d:'江户',m:'江户',i:'明治',b:'现代',p:'现代',z:'现代'}[id[0]]+' · ')+(id==='n11'?'归途夜路':name),id),$('battleScene').options.length-1);
}
$('battleScene').onchange=()=>{
 const place=naraPlaces[$('battleScene').value];
 $('sceneIntro').hidden=!place;
 $('sceneIntro').textContent=place?.[1]||'';
};
function simLaunch(){
 shut();clearTimeout(timer);halt();Fx.stop();S.auto=false;label();
 const c=simChar(choice);c.battleScene=$('battleScene').value;S.on=true;S.base=snap(c);S.picks=[];S.hero=null;redo();keep();$('simArena').hidden=true;scenery();show();
 if(c.st.fight.log.length&&now.step?.key==='act')perform(c.st.fight.s0,c.st.fight.log);
}
function simLobby(){
 clearTimeout(timer);halt();Fx.stop();S.auto=false;label();shut();set('done');
 $('simArena').hidden=false;$('config').hidden=false;$('score').hidden=true;$('launch').textContent='开始对战';syncDuel();
}
function simResult(){
 simLobby();const st=now.c.st,f=st.fight;
 $('config').hidden=true;$('score').hidden=false;$('simArena').scrollTop=0;
 $('score').innerHTML='<strong>'+(st.won?'胜利':'败北')+'</strong>打了 '+Math.min(f.r,endOf(f))+' 轮，生命还剩 '+Math.max(0,Math.round(f.hp))+' / '+f.hpM+(f.spent&&amberOut(now.c)==='die'?'<br>你用过幻兽琥珀，在剧情里打完这一场就会死':'')+'<br><button id="configure">换人、改数值</button>';
 $('configure').onclick=simLobby;$('launch').textContent='再打一场';
}
const sceneNames={"home":"高专的电线杆和五重塔","nara1":"寺里日夜烧着烟","nara2":"大佛殿和还没拆脚手架的大佛","heian1":"城门和路边的牛车","heian2":"飞驒的山和山门","heian3":"神殿和篝火","edo1":"竹栅栏、旗子和天守阁","edo2":"海湾、松岛和帆船","edo3":"江户的町屋、火见橹和拱桥","meiji1":"洋楼、煤气灯和人力车","meiji2":"工厂的烟囱和蒸汽火车","pact":"坟地和枯树","birth":"五条家的门墙和远处的铁塔","plasma":"冲绳的海边","geto":"山里的旧村落","yuta":"小学的校舍和一棵樱花","parade":"圣诞夜的新宿和京都","finger":"塌了半面墙的高中和百叶箱","mahito":"电影院和河上的桥","event":"高专后山的林子和校舍","bridge":"八十八桥","shibuya":"109大楼、信号灯和高架电车","culling":"倒掉的楼和罩下来的结界","train":"没人的街和停着的电车","shinjuku":"被一刀斜着切开的高楼","modulo1":"停在头顶的船","modulo2":"山谷里比山还高的背影","modulo3":"断掉的高架和海面"};
const sceneRoute=$('sceneRoute');
for(const era of ERAS)sceneRoute.add(new Option(era.n,era.id));
function drawSceneBook(){
  const route=sceneRoute.value;
  const ids=route?pathOf(route):Object.keys(NODES).filter(id=>!NODES[id].swap);
  if(ids.includes('culling'))ids.splice(ids.indexOf('culling')+1,0,'november');
  if(ids.includes('parade'))ids.splice(ids.indexOf('parade')+1,0,'eve17');
  $('sceneCards').innerHTML=ids.map(id=>{
    const node=NODES[id],name=sceneNames[id]||'沿用高专的电线杆和五重塔';
    return '<article><div aria-hidden="true" style="background:linear-gradient('+node.sky[0]+','+node.sky[1]+')">'+Town.html(id)+'</div><b>'+(id==='november'?'<em>回游未发生</em>':id==='eve17'?'<em>百鬼夜行未发生</em>':'')+node.n+'</b><small>'+node.date+'<br>'+name+'</small></article>';
  }).join('');
}
$('sceneBook').ontoggle=()=>{if($('sceneBook').open)drawSceneBook()};
sceneRoute.onchange=drawSceneBook;
$('launch').onclick=simLaunch;$('b-reset').querySelector('b').textContent='调整阵容';$('b-reset').querySelector('small').textContent='换术式、换对手、换地图，再打一场';$('b-reset').onclick=()=>{Menu.shut();simLobby()};
useArt=true;FACE0=clean(window.NPC_FACES);artLabel();syncDuel();

