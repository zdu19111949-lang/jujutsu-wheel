function simChar({art,foe,lv,shiki,ally,group,custom,panelOnly}){
  newChar.wish=art; newChar.boon=[];
  const picks=[]; let res;
  for(let i=0;i<90;i++){res=replay(null,picks,false);if(!res.step)break;let s=res.step;let o=s.list.find(q=>q.id===art)||s.list.find(q=>q.id==='sorcerer')||s.list[0];picks.push(o.id)}
  const c=res.c; c.art=artById(art);c.arts=[]; c.trait=null;c.heaven=null;
  for(const k of Object.keys(c.stats))c.stats[k]=lv;
  c.trait=art==='infinity'?TRAITS.person.find(q=>q.id==='eyes'):null;
  c.era=ERAS.find(q=>q.id==='culling');c.age=17;c.boon=[];c.shiki=art==='shadow'?[...shiki]:[];c.seals=0;c.has=true;c.clan=CLANS.find(q=>q.id==='none');
  c.skills=SKILLS.filter(s=>['domain','ext','flash','simple','rct','amplify',...(art==='infinity'?['rev']:['volcano','spirit'].includes(art)?['max']:[])].includes(s.id));c.log=[];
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
  finish(c);startStory(c);c.st.i=0;c.st.sim=true;c.st.ch=[{n:'模拟对战',d:'',p:[]}];
  c.st.ev={id:'sim',n:'模拟对战',foe:[foe],gang:group?['g2','g2']:[],ally:ally?[ally]:[],kill:1,full:1};
  c.st.seed=Math.floor(Math.random()*2147483646)+1;if(art==='spirit')c.jar=jarStock(c);startFight(c,foe);return c;
}
const portraits={shadow:'megumi',infinity:'gojo',shrine:'sukuna',blood:'choso',frame:'naoya',volcano:'jogo',ice:'uraume',boogie:'todo',spirit:'geto'};
const enemies=['nanami','jogo','hanami','dagon','mahitoC','toji','kashimo','mahoraga','gojo','sukunaT'];
const spirits=SHIKI.filter(q=>!q.fuse),comboSet=['k_dog','k_nue','k_toad','k_hare','k_elephant'];
let choice={art:'shadow',lv:9,foe:'jogo',ally:'',group:false,shiki:[...comboSet]};
const foeName=k=>FOE[k].nm||FOE[k].n, faceUrl=k=>window.NPC_FACES[({mahitoC:'mahito',sukunaT:'sukuna_ten'})[k]||k]||window.NPC_FACES[foeFace({id:k},0)]||'';
function selectList(id,keys,name,val){$(id).replaceChildren(...keys.map(k=>new Option(name(k),k,false,k===val)))}
// 每一种术式都能挑出来试，有头像的排在前面
selectList('dArt',[...Object.keys(portraits),...Object.keys(MOVES).filter(k=>!portraits[k]&&artById(k)?.n&&k!=='amber'),'amber'],k=>artById(k).n,choice.art);
selectList('dLv',Array.from({length:14},(_,i)=>i+2),k=>TIER[k],choice.lv);
function tiles(id,keys,name,click){
 for(const k of keys){const b=document.createElement('button'),im=new Image();im.src=faceUrl(k);im.alt='';b.append(im,name(k));b.dataset.key=k;b.onclick=()=>{click(k);syncDuel()};$(id).append(b)}
}
tiles('spirits',spirits.map(q=>q.id),k=>spirits.find(q=>q.id===k).n,k=>{if(k!=='k_dog')choice.shiki=choice.shiki.includes(k)?choice.shiki.filter(j=>j!==k):[...choice.shiki,k]});
tiles('enemies',enemies,foeName,k=>choice.foe=k);
// 其余的对手全列在下拉里，按强弱排，名字后面跟着他的特性
const moreFoes=document.createElement('select'),traitRead=document.createElement('small');
moreFoes.setAttribute('aria-label','全部对手');moreFoes.style.cssText='width:100%;margin-top:8px';traitRead.style.cssText='display:block;margin-top:6px;line-height:1.6';
moreFoes.add(new Option('更多对手，后面写着特性',''));
for(const [name,own] of [['人',id=>!CURSED.has(id)],['咒灵',id=>CURSED.has(id)&&!BROOD[id]],['小咒灵',id=>!!BROOD[id]]]){
 const box=document.createElement('optgroup');box.label=name;
 for(const id of Object.keys(FMOVE).filter(id=>FOE[id]&&!id.startsWith('k_')&&!enemies.includes(id)&&own(id)).sort((a,b)=>fpow(FOE[a])-fpow(FOE[b])))box.append(new Option(TIER[foeGrade(id)]+' '+foeName(id)+(quirkTell({id})?' · '+quirkTell({id}).n:''),id));
 moreFoes.append(box);
}
moreFoes.onchange=()=>{if(moreFoes.value){choice.foe=moreFoes.value;syncDuel()}};
$('enemies').after(moreFoes,traitRead);
const duelAxes={body:'体质',fight:'体术',out:'咒强',cap:'咒总量',ctl:'咒操',eff:'咒效'};
const duelBuilds={
 '按评级自动折算':null,
 '新人型':[5,5,4,5,4,4],
 '轻身体术型':[5,10,6,6,7,6],
 '均衡型':[7,7,7,7,7,7],
 '近战技巧型':[7,11,7,7,7,7],
 '十影 · 持续控场':[8,8,8,10,10,8],
 '高输出 · 低效率':[8,6,11,9,6,5],
 '咒力储备型':[9,7,8,13,7,7],
 '强体突进型':[10,10,6,6,7,6],
 '自定义':null
};
const buildNames=Object.keys(duelBuilds);
selectList('buildChoice',buildNames,k=>k,buildNames[0]);
for(const [key,name] of Object.entries(duelAxes)){
 const label=document.createElement('label'),sel=document.createElement('select'),bar=document.createElement('i');
 sel.id='axis_'+key;label.append(name,sel,bar);$('axesGrid').append(label);
 selectList(sel.id,TIER.map((_,i)=>i).slice(1),i=>i+' '+TIER[i],1);
 sel.onchange=()=>{$('buildChoice').value='自定义';syncDuel()};
}
$('buildChoice').onchange=()=>syncDuel();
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
 const foe=spanTab==='foe',c=simChar({...choice}),f=c.st.fight,K=kit(c),u=f.foes[0],seen=new Set(),G=[];
 const put=(t,L,who)=>{const A=L.filter(o=>o.base&&!o.dom&&!o.relic&&!seen.has((who.id||'')+o.n)&&seen.add((who.id||'')+o.n));if(A.length)G.push((t?`<h4>${t}</h4>`:'')+A.map(o=>{const s=castSpec(f,who,o);return `<div>${spanPic(f,s,o,foe)}<span><strong>${o.n}</strong>${spanSay(s)}</span></div>`}).join(''))};
 if(foe)put('',K.foes[0].his,u);
 else{const M=[...K.mine].sort((a,b)=>rankOf(a)-rankOf(b));put('术式',M.filter(o=>o.tech),f);if(choice.art==='shadow')for(const id of choice.shiki){const p=K.recruit(id);if(p)put(p.nm,K.pal(p),p)}put('拳脚和别的',M.filter(o=>!o.tech),f)}
 $('spanGrid').innerHTML=G.join('');$('spanMe').setAttribute('aria-pressed',!foe);$('spanFoe').setAttribute('aria-pressed',foe);
}
$('spanMe').onclick=()=>{spanTab='me';drawSpans()};$('spanFoe').onclick=()=>{spanTab='foe';drawSpans()};
function syncDuel(){
 const p=choice;
 const title=$('buildChoice').value,values=duelBuilds[title],auto=title===buildNames[0];
 $('dLv').disabled=!auto;
 p.custom=auto?null:Object.fromEntries(Object.keys(duelAxes).map((k,i)=>[k,values?.[i]??+$('axis_'+k).value]));
 const preview=simChar({...p,panelOnly:true});
 for(const key of Object.keys(duelAxes)){
   const sel=$('axis_'+key),v=preview.stats[key];sel.value=v;
   sel.parentNode.style.setProperty('--level',Math.min(100,v/13*100)+'%');
   sel.parentNode.style.setProperty('--axis',key==='body'?'#70e9df':'#b99bf4');
 }
 $('buildRead').textContent='实评 '+TIER[preview.grade]+' · 每轮 '+bodySteps(preview.stats.body)+' 格';
 if(p.foe===p.ally)p.ally='';
 selectList('dAlly',['','kashimo','todo','yuta','nanami'].filter(k=>k!==p.foe),k=>k?foeName(k):'单人',p.ally);
 $('dGang').disabled=p.foe==='sukunaT';if($('dGang').disabled)p.group=false;$('dGang').checked=p.group;
 {const face=portraits[p.art];$('myPic').style.visibility=face?'':'hidden';if(face)$('myPic').src=faceUrl(face)}$('oppPic').src=faceUrl(p.foe);
 $('myName').textContent=artById(p.art).n;$('oppName').textContent=foeName(p.foe);
 $('shPanel').hidden=p.art!=='shadow';$('owned').textContent='已调伏 '+p.shiki.length+' / 10';
 for(const b of $('spirits').children)b.setAttribute('aria-pressed',p.shiki.includes(b.dataset.key));
 for(const b of $('enemies').children)b.setAttribute('aria-pressed',p.foe===b.dataset.key);
 moreFoes.value=enemies.includes(p.foe)?'':p.foe;{const q=quirkTell({id:p.foe});traitRead.textContent=q?q.n+'。'+q.d+'。':''}
 $('tip').textContent=!auto?'试验面板仅用于模拟器。六维可单独修改，评级随术式、技巧和数值重算。':p.art==='shadow'?'十影侧重咒总量和咒操。点召唤牌，再选周围标「召」的格子。':'六维按所选评级折算，包含术式和技巧加成。战斗中可在菜单开启自动出招。';
 drawSpans();
}
$('ritualPreset').onclick=()=>{
 Object.assign(choice,{art:'shadow',lv:10,foe:'mahoraga',ally:'',group:false,shiki:spirits.filter(q=>q.id!=='mahoraga').map(q=>q.id)});
 $('buildChoice').value=buildNames[0];$('dLv').value='10';$('dArt').value='shadow';syncDuel();
 $('tip').textContent='进入战斗后点「替我出招」逐步看走位，或点「后面都替我打完」直接结算。';
};
$('onlyDog').onclick=()=>{choice.shiki=['k_dog'];syncDuel()};
$('comboSet').onclick=()=>{choice.shiki=[...comboSet];syncDuel()};
$('fullSet').onclick=()=>{choice.shiki=spirits.map(q=>q.id);syncDuel()};
for(const id of ['dArt','dLv','dAlly','dGang'])$(id).onchange=()=>{Object.assign(choice,{art:$('dArt').value,lv:+$('dLv').value,ally:$('dAlly').value,group:$('dGang').checked});syncDuel()};
for(const [id,[name]] of Object.entries(naraPlaces)){
 if(id!=='southGate')$('battleScene').add(new Option(({n:'奈良',e:'平安',d:'江户',m:'江户',i:'明治',b:'现代',p:'现代'}[id[0]]+' · ')+(id==='n11'?'归途夜路':name),id),$('battleScene').options.length-1);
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
 $('score').innerHTML='<strong>'+(st.won?'胜利':'败北')+'</strong>第 '+Math.min(f.r,endOf(f))+' 轮　·　剩余生命 '+Math.max(0,f.hp)+' / '+f.hpM+'<br><br><button id="configure">调整阵容</button>';
 $('configure').onclick=simLobby;$('launch').textContent='原阵容再战';
}
const sceneNames={"home":"高专的电线杆和五重塔","nara1":"寺里日夜烧着烟","nara2":"大佛殿和还没拆脚手架的大佛","heian1":"城门和路边的牛车","heian2":"飞驒的山和山门","heian3":"神殿和篝火","edo1":"竹栅栏、旗子和天守阁","edo2":"海湾、松岛和帆船","edo3":"江户的町屋、火见橹和拱桥","meiji1":"洋楼、煤气灯和人力车","meiji2":"工厂的烟囱和蒸汽火车","pact":"坟地和枯树","birth":"五条家的门墙和远处的铁塔","plasma":"冲绳的海边","geto":"山里的旧村落","yuta":"小学的校舍和一棵樱花","parade":"圣诞夜的新宿和京都","finger":"塌了半面墙的高中和百叶箱","mahito":"电影院和河上的桥","event":"高专后山的林子和校舍","bridge":"八十八桥","shibuya":"109大楼、信号灯和高架电车","culling":"倒掉的楼和罩下来的结界","train":"没人的街和停着的电车","shinjuku":"被一刀斜着切开的高楼","modulo1":"停在头顶的船","modulo2":"山谷里比山还高的背影","modulo3":"断掉的高架和海面"};
const sceneRoute=$('sceneRoute');
for(const era of ERAS)sceneRoute.add(new Option(era.n,era.id));
function drawSceneBook(){
  const route=sceneRoute.value;
  const ids=route?pathOf(route):Object.keys(NODES).filter(id=>id!=='november');
  if(ids.includes('culling'))ids.splice(ids.indexOf('culling')+1,0,'november');
  $('sceneCards').innerHTML=ids.map(id=>{
    const node=NODES[id],name=sceneNames[id]||'沿用高专的电线杆和五重塔';
    return '<article><div aria-hidden="true" style="background:linear-gradient('+node.sky[0]+','+node.sky[1]+')">'+Town.html(id)+'</div><b>'+(id==='november'?'<em>回游未发生</em>':'')+node.n+'</b><small>'+node.date+'<br>'+name+'</small></article>';
  }).join('');
}
$('sceneBook').ontoggle=()=>{if($('sceneBook').open)drawSceneBook()};
sceneRoute.onchange=drawSceneBook;
$('launch').onclick=simLaunch;$('b-reset').textContent='调整阵容';$('b-reset').onclick=simLobby;
useArt=true;FACE0=clean(window.NPC_FACES);artLabel();syncDuel();

