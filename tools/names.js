const fs=require('fs'),vm=require('vm');const x={console};vm.createContext(x);
const src=['data.js','engine.js','people.js','moves.js','foes.js','nodes.js','daily.js','story.js'].map(f=>fs.readFileSync(__dirname+'/../src/'+f,'utf8')).join('\n');
vm.runInContext(src+`
const out=[];const add=(...a)=>a.forEach(v=>v&&out.push(String(v)));
Object.values(WHO).forEach(w=>add(w.n));Object.values(FOE).forEach(f=>add(f.n,f.nm));Object.values(MOVES).flat().forEach(m=>add(m[0]));Object.values(SKILL_MOVE).forEach(m=>add(m[0]));TOOLS.forEach(t=>add(t.n,t.s));
Object.values(NODES).forEach(n=>{add(n.n,n.date);(n.ev||[]).forEach(e=>add(e.n,e.flag))});DAILY.forEach(e=>add(e.n));HURT.forEach(e=>add(e.n));Object.values(HURT_X).flat().forEach(e=>add(e.n));
Object.values(BOND).forEach(b=>add(b.n));BOND_NEXT.forEach(b=>add(b.n));FATE.forEach(b=>add(b.n));GROW.forEach(b=>add(b.n));Object.values(AFTER).flat().forEach(b=>add(b.n));Object.values(COMMON).flat().forEach(e=>add(e[1]));add(HOST_RISE.n,HOST_RISE.flag);
[ERAS,SKILLS,TRAITS.person,TRAITS.curse,TRAITS.corpse,HEAVEN].flat().forEach(o=>add(o.n,o.s,o.date));
add('术式反转近身压制连打过肩摔咒力灌注徒手拆墙五感全开蛮力撕咬放出恐惧铁拳换核抡灭火器扬沙子往亮处跑怨灵出手援护看结局养伤怎么选下个节点觉醒什么哪个术式哪件咒具后来呢倒在被祓除收服换一具身体天元咒灵球得到特级咒具高专术师胜负黑闪平静的日子谁也没遇到和解仇更深了签下契约讨价还价自己动手他没看上你拒绝');
Object.values(FMOVE).flat().forEach(m=>add(m.slice(1).split('|')[0]));Object.values(GO).forEach(g=>add(g));TIER.forEach(t=>add(t));
add('签下契约和他讨价还价自己动手不让他碰拒绝谈成了各退一步谈崩了他收下了你他没看上你把一个月全花在拳脚上把一个月全花在咒力上关起门来琢磨新招陪在大家身边苦练拳脚打磨咒力钻研新招穿越时间点交给转盘最后一个月接招出几招的第招敌招还没出对手你？');
Object.values(DRILL).flat().forEach(e=>add(e.n));console.log(out.join(''));`,x);
