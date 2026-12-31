// 把新宿决战某一场摆上手机屏幕拍一张：node tools/boardshot.cjs xm2 out.png 级别 困难 走几步
const {g,open,S}=require('./boardrun.cjs');const shot=null;
const [,,qi='xm2',out='/tmp/board.png',lv='7',hard='0',steps='0',seed='13']=process.argv;
const c=open(+seed,qi,{lv:+lv,hard:+hard});for(let i=0;i<+steps;i++){const s=g.storyNext(c);if(!s)break;if(s.key==='bout'){s.put(s.list[0]);continue;}g.doMove(c,s.best());}
const save={v:5,base:g.snap(c),hero:g.snap(c),picks:[],on:true,id:1,rule:+(require('fs').readFileSync(require('path').join(__dirname,'../src/ui.js'),'utf8').match(/const RULE = (\d+)/)||[])[1]};
const http=require('http'),fs=require('fs'),path=require('path');const {chromium}=require('/opt/npm-tools/node_modules/playwright');const root=path.join(__dirname,'..');
(async()=>{const srv=http.createServer((q,r)=>{const f=path.join(root,decodeURIComponent(q.url.split('?')[0]));fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);return r.end();}r.writeHead(200,{'content-type':f.endsWith('.html')?'text/html; charset=utf-8':f.endsWith('.js')?'text/javascript; charset=utf-8':'application/octet-stream'});r.end(b);});});
 await new Promise(r=>srv.listen(0,'127.0.0.1',r));const br=await chromium.launch({executablePath:'/usr/bin/google-chrome',args:['--no-sandbox','--disable-gpu']});
 const cx=await br.newContext({viewport:{width:390,height:844},deviceScaleFactor:2,isMobile:true,hasTouch:true});await cx.addInitScript(([k,s])=>{try{if(!sessionStorage.getItem('_p')){localStorage.setItem(k,s);sessionStorage.setItem('_p','1')}}catch(e){}},['jujutsu-net-1',JSON.stringify(save)]);
 const p=await cx.newPage(),errs=[];p.on('pageerror',e=>errs.push(e.stack.split('\n').slice(0,3).join(' | ')));
 await p.goto(`http://127.0.0.1:${srv.address().port}/play.html`,{waitUntil:'load'});await p.waitForTimeout(2500);await p.screenshot({path:out});console.log('开页',errs.slice(0,3));await p.getByText('继续游戏').click({timeout:5000});await p.waitForTimeout(1500);await p.screenshot({path:out});console.log(qi,'err',errs.slice(0,3));await br.close();srv.close();})().catch(e=>{console.log(e.message.slice(0,300));process.exit(1)});
