// 平安、江户、明治、现代共用绘图函数和六格坐标。
Parts.scene('e1 e2 e4 e7 e8 e9 e12 e15 e16 e19 d1 d3 d4 d5 d6 mw1 d8 d9 d10 d11 d13 d14 d17 d18 i1 i3 i5 i7 i8 i11 b1 b4 b6 b7 p2 p3 p12 p9',(g,w,h,left,top,size,lead,id)=>{
function stonePaving(g,left,width,height,base,palette,dy=19){
 let seed=103;
 const rand=()=> (seed=seed*16807%2147483647)/2147483647;
 g.save();g.beginPath();g.rect(left,0,width,height);g.clip();
 g.fillStyle=base;g.fillRect(left,0,width,height);
 for(let row=0,y=0;y<height;row++,y+=dy){
  for(let x=left-(row%2?17:0);x<left+width;){
   const w=29+Math.floor(12*rand());
   g.fillStyle=palette[Math.floor(rand()*palette.length)];
   g.fillRect(x,y,w-.85,dy-.85);
   g.fillStyle='#ffe7bd20';g.fillRect(x+1,y,w-3,.8);
   g.fillStyle='#0c122219';g.fillRect(x+1,y+dy-2,w-2,1);
   for(let i=0;i<3;i++){
    g.fillStyle=i===0?'#ffffec13':'#120e2212';
    g.fillRect(x+1+rand()*(w-10),y+2+rand()*(dy-5),1+rand()*7,.5+rand())
   }
   x+=w;
  }
 }
 g.restore()
}
 let seed=(id==='mw1'?81:parseInt(id.slice(1)))*7369;
 const r=()=> (seed=seed*16807%2147483647)/2147483647;
 const pick=a=>a[Math.floor(r()*a.length)];
 const B=(x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(x,y,w,h)};
 function P(d,c,n=0){const p=new Path2D(d);if(n){g.lineWidth=n;g.strokeStyle=c;g.stroke(p)}else{g.fillStyle=c;g.fill(p)}}
 function E(x,y,a,b,c,t=0){g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fillStyle=c;g.fill()}
 function G(x,y,X,Y,...cols){const q=g.createLinearGradient(x,y,X,Y);cols.forEach((c,i)=>q.addColorStop(i/(cols.length-1),c));return q}
 const V=(y,a,...cols)=>G(0,y,0,y+a,...cols);
 function glow(x,y,a,c){const q=g.createRadialGradient(x,y,0,x,y,a);q.addColorStop(0,c);q.addColorStop(1,c.slice(0,7)+'00');B(x-a,y-a,a*2,a*2,q)}
 function at(x,y,angle,fn,s=1){g.save();g.translate(x,y);g.rotate(angle);g.scale(s,s);fn();g.restore()}
 function sides(fn){fn();g.save();g.translate(600,0);g.scale(-1,1);fn();g.restore()}
 const k=size/600,m0=left/k+5,H=top/k,far=Parts.far(top,k,lead);let m=m0,W=600+2*m;
 // 棋盘上面的远景整块按比例缩，不能只压高度，不然月亮和屋顶都是扁的。缩小以后照着更宽的屏幕画，两边才铺得满
 const back=()=>{g.save();g.translate(300,0);g.scale(far,far);g.translate(-300,0);m=(300+m0)/far-300;W=600+2*m},front=()=>{g.restore();m=m0;W=600+2*m};
 const ward=id==='n1',tower=id==='n2',estate=id==='n3',market=id==='n5',road=id==='n11',altar=id==='n12';
 B(0,0,w,h,'#10151c');g.save();g.translate(left,top);g.scale(k,k);g.lineJoin='round';
 function grain(x,y,a,b,n,cols,len=4){for(let j=0;j<n;j++)E(x+r()*a,y+r()*b,.5+r()*len,.25+r()*1.15,pick(cols),-.25+r()*.5)}
 function boards(x,y,a,b,pal,dy=26){
   B(x,y,a,b,'#1c141a');
   for(let Y=y;Y<y+b;Y+=dy){
    const ht=Math.min(y+b-Y,dy);
    B(x,Y,a,ht-1,V(Y,ht,pick(pal),pal[1],pal[0]));B(x,Y,a,1,'#ffda9361');
    for(let j=0;j<a/9;j++)B(x+r()*(a-55),Y+r()*ht,5+r()*50,.35+r()*.8,j%2?'#160d1840':'#ffe3a81a');
    for(let X=x+40+80*r();X<x+a;X+=150+r()*80){B(X,Y,1,ht,'#170e166e');for(const s of [-4,4])E(X+s,Y+4,1,1,'#170e16a1')}
   }
 }
 function post(x,y,a,b,c='#bc4329'){
   B(x-a/2,y,a,b,G(x-a/2,0,x+a/2,0,'#24151c',c,c,'#40181a','#190f18'));
   B(x-a*.27,y,1.5,b,'#ffd18d73');
   for(const Y of [y+5,y+b-12]){B(x-a*.57,Y,a*1.14,7,'#271922');B(x-a*.57,Y+1,a*1.14,1.6,'#c79553');E(x,Y+4,1.8,1.8,'#dfae59')}
 }
 function roof(x,y,a,dy){
   for(let i=0;i<a;i+=13){
    const Y=y-Math.max(0,Math.abs(i/a-.5)-.31)**2*520;
    B(x+i,Y-dy,14,dy,V(Y-dy,dy,'#111827','#465467','#1d2a35'));
    for(let j=0;j<dy;j+=11)B(x+i,Y-j-3,13,1.4,'#111423');
    B(x+i,Y-dy,5,dy,G(x+i,0,x+i+5,0,'#1c2634','#82919b','#2b394c'));
    E(x+i+2,Y,4.4,4.6,'#121724');E(x+i+2,Y,3,3,'#68717b');E(x+i+2,Y,1.9,2,'#253040')
   }
 }
 function tree(x,y,a,colors){
   at(x,y,0,()=>{
    for(let n=0;n<10;n++){
     let t=r()*6.28,X=Math.cos(t)*a*.68,Y=Math.sin(t)*a*.63;
     P('M0 0Q'+X*.5+' '+Y*.8+' '+X+' '+Y,'#211b22',3+r()*5);
     for(let j=0;j<45;j++){
       const dx=(r()-.5)*a*.72,dy=(r()-.5)*a*.7;
       E(X+dx,Y+dy,a*(.035+r()*.09),a*.034,pick(colors.slice(dy<0?1:0,dy<0?4:3)),r()*3)
     }
    }
   })
 }
 function stone(x,y,a){
   at(x,y,0,()=>{
    E(0,4,32,17,'#07101e66');
    P('M-29 1L-15 -19L4 -23L23 -13L31 3L18 14L-12 15Z','#202936');
    P('M-29 1L-15 -19L4 -23L23 -13L5 -4L-16 8Z','#627377');
    P('M-15 -19L4 -23L23 -13L3 -14L-13 -9Z','#96a59a');
    P('M5 -4L23 -13L31 3L15 11Z','#374651');
    grain(-17,-14,26,9,12,['#34474577','#fff0ba55'],2)
   },a)
 }
 function lamp(x,y,s=1,red=false){
  at(x,y,0,()=>{
   B(-1,-86,2,86,'#1a1318');B(-13,-18,26,38,'#23161c');
   E(0,0,17,22,G(-17,0,17,0,red?'#832022':'#a44b1b',red?'#ff7140':'#ffdb63','#fff7b0',red?'#f44324':'#ffc339','#9e351a'));
   for(let i=-15;i<=15;i+=5)B(-15,i,30,1,'#863219a1');
   for(const j of [-25,20])B(-11,j,22,5,'#312128');
   B(-1,25,2,9,'#d4873f');B(-3,34,6,10,'#b33c21');glow(0,0,66,red?'#ff4a2070':'#ffad2870')
  },s)
 }
 function paper(x,y,t,s=1){
   at(x,y,t,()=>{B(-8,-18,19,42,'#180f1866');B(-10,-20,18,41,'#f0cb76');B(-8,-18,14,1,'#b33826');
   P('M-6 -11H4L-4 -7L3 -3L-6 2M0 -15L0 12L4 8M-6 5L4 3','#82252a',1.6);B(-5,13,8,5,'#b52d24')},s)
 }
 function flame(x,y,s){
  at(x,y,0,()=>{E(0,2,9,3,'#271720');B(-5,-13,10,14,'#d9b076');B(0,-18,1,6,'#332026');P('M0 -14Q-10 -15 2 -32Q1 -26 4 -22Q7 -16 0 -14','#ffb62d');E(0,-19,2,5,'#fffcc5');glow(0,-20,39,'#ffaf298f')},s)
 }
 function steps(y,a,n,warm=false){
  for(let j=0;j<n;j++){
   const w=a+j*11,Y=y+j*13;
   B(300-w/2,Y,w,13,V(Y,13,...(warm?['#ddaa67','#a36d45','#4d2b2a','#1a121d']:['#92a4a8','#5d6e78','#313948','#151926'])));
   B(300-w/2,Y,w,1.5,'#fff1cc81');for(let x=300-w/2+35+17*(j%2);x<300+w/2;x+=90)B(x,Y,1,11,'#16141a75')
  }
 }
 const green=['#0b2726','#214634','#5b742e','#acb240'],blue=['#091525','#112738','#214354','#427278'];
 const wood=['#382025','#824628','#b67139'];
  const gate=id==='e1',court=id==='e2',room=id==='e4',moor=id==='e7';
  const line=(a,b,c,d,t,col)=>P('M'+a+' '+b+'L'+c+' '+d,col,t);
  const silk=['#291432','#733653','#a46270'];
  function crest(x,y,s){
   at(x,y,0,()=>{
    for(let u of [-1,1])for(let i=0;i<12;i++){
     let t=i*.22;E(u*24*Math.sin(t),-23+22*(1-Math.cos(t)),3,6,'#f6dda1',u*(1.4-t))}
    for(let u=-1;u<=1;u++)for(let j=0;j<5-Math.abs(u)*2;j++)
     E(u*9+2*(j%2),j*6-12,4-j*.5,4,'#eed292',.5);
   },s)
  }
  function banner(x,y,s,white){
   at(x,y,white?.09:-.015,()=>{
    B(-2,-12,4,154,'#23161b');B(-1,-12,1,147,'#cc9259');E(0,-10,4,5,'#e2b566');
    B(-23,-2,46,4,'#3d2726');
    B(-18,1,36,95,G(-18,0,18,0,...(white?['#897b7d','#e1d9be','#b4ada1','#ddd2b6']:silk)));
    B(-15,5,1,87,'#ebc890');B(14,5,1,87,'#ebc890');
    if(white){for(let j=0;j<6;j++)B(-18+j*6,94,5,7+r()*16,'#c4b99d');for(let j=0;j<6;j++)B(-3+r()*3,17+10*j,5,7,'#4a3a42')}
    else crest(0,38,.52)
   },s)
  }
  function doll(x,y,t,s){
   at(x,y,t,()=>{E(2,8,19,6,'#160e2277');P('M-4 -7L-5 -13H5L4 -7L16 -5L14 1L6 0L10 13L3 14L0 7L-3 14L-10 13L-6 0L-14 1L-16 -5Z','#f6e2be');B(-3,-4,6,2,'#af382c')},s)
  }
  const march=id==='e8',duel=id==='e9',ruin=id==='e12',shrine=id==='e15',hall=id==='e16',soup=id==='e19';
  function planted(x,y,t,s,pole=false){
   E(x+12,y+2,32*s,5*s,'#10101b69',.1);
   E(x,y,12*s,4*s,'#15121f');
   g.save();g.beginPath();g.rect(x-120,y-260,240,260);g.clip();
   at(x,y,t,()=>relic(pole?'pole':'sword',pole?6:10,pole?-60:-88,Math.PI,1),s);
   g.restore();
   for(const [u,v,a] of [[-9,1,5],[4,2,6],[14,0,3],[-2,3,4]]){E(x+u*s,y+v,a*s,2.7*s,'#30272b');E(x+u*s,y+v-1,a*s*.8,1.1*s,'#967958')}
  }
  function relic(kind,x,y,t,s){
   at(x,y,t,()=>{
    const metal=V(-137,146,'#ffefc1','#a2c7cf','#506179','#fdfff7','#778da9','#d1dece');
    g.shadowColor='#100e19ae';g.shadowOffsetY=3;g.shadowBlur=3;
    if(kind==='bow'){
     P('M-5 -123Q-10 -110 5 -84Q23 -42 9 -1Q1 24 4 53L-5 69','#201525',6);
     g.shadowColor='transparent';
     P('M-5 -123Q-10 -110 5 -84Q23 -42 9 -1Q1 24 4 53L-5 69','#c08445',2.5);
     P('M-5 -122L-20 1L-5 69','#ede0ba',1);
     for(let [a,b] of [[-4,-115],[11,-62],[11,-12],[3,42]])for(let j=0;j<4;j++)B(a-4,b+j*3,8,1.8,'#efba79');
     return
    }
    if(kind==='armor'){
     for(let j=0;j<6;j++){
      let a=22+j*1.2;B(-a,j*8,a*2,10,'#171726');B(-a,j*8,a*2,2,'#997444');
      for(let u=-17;u<=17;u+=7){B(u,j*8+1,3,6,j===4?'#eab87a':'#aa3930');B(u+1,j*8+2,1,4,'#f4a56a')}
     }
     P('M-25 0Q-24 -30 0 -28Q23 -28 25 0Z','#20202b');
     for(let n=-2;n<=2;n++)P('M0 -28Q'+(n*9)+' -19 '+(n*11)+' 0','#866644',1.6);
     E(0,-1,32,5,'#17141f');E(0,-3,29,2,'#c2965b');E(0,-26,5,2,'#edc878');return
    }
    if(kind==='arrow'){
     B(-1.3,-31,2.6,67,'#c99354');P('M-4 -27L0 -40L4 -27Z','#b7c4c1');P('M0 16L5 23V37L0 32L-5 37V23Z','#e3d9bc');return
    }
    const pole=kind==='pole';
    if(pole){B(-3,-6,6,116,'#26161a');B(-1,-6,1.6,116,'#b97237');for(let y of [7,13,42,91,105])B(-4,y,8,3,'#d5a15b')}
    g.save();if(pole)g.scale(1.38,.67);
    const d='M-5 0Q-3 -67 23 -137Q29 -130 23 -115Q7 -67 5 0Z';
    P(d,'#191b29',3);g.shadowColor='transparent';P(d,metal);
    P('M-3 -1Q-1 -68 23 -136Q6 -76 0 -1Z','#384657');
    P('M4 -3Q6 -70 23 -115L24 -123Q24 -115 22 -110Q8 -61 3 -3Z','#ecffff');
    P('M18 -117L23 -136L25 -125L23 -116Z','#f3f7eb');
    P('M2 -9Q4 -23 3 -26T7 -51T12 -78T20 -110','#ebf3e8',1.2);
    g.restore();E(0,0,pole?7:15,4,'#231923');E(0,-1,pole?6:13,2,'#d5994a');
    B(-5,-8,10,6,'#ce9653');B(-4,-8,3,6,'#ffdc8a');
    if(!pole){
     B(-4,2,8,42,'#161a28');
     for(let j=3;j<40;j+=6){line(-4,j,4,j+5,1.7,'#ad6840');line(4,j,-4,j+5,1.7,'#d9a45e')}
     B(-5,41,10,5,'#c89351');B(-4,42,3,3,'#ffe098')
    }
   },s)
  }
  function bowl(x,y,s,c='#d3b068'){
   at(x,y,0,()=>{
    E(2,4,19,7,'#150d1888');E(0,-1,16,10,'#2c171c');E(0,-5,17,9,'#e79143');E(0,-5,15,8,'#58201c');E(0,-4,13,6,c);E(-5,-6,4,1,'#fff8c2a0')
   },s)
  }
  function brazier(x,y,s){
   at(x,y,0,()=>{
    for(let i of [-1,1])line(i*20,0,-i*15,-38,5,'#291c22');
    E(0,-33,28,11,'#23131b');E(0,-38,29,8,'#b27138');E(0,-39,26,7,'#ff721c');
    for(let i=0;i<14;i++)at(r()*39-19,-39,r()*.5-.24,()=>P('M-5 0Q-12 -10 4 -29Q0 -20 6 -12Q11 -5 5 0Z',pick(['#ff611b','#ffba25','#fff29a'])),.58+r()*.95);
    glow(0,-52,90,'#ff9623ab');for(let i=0;i<18;i++)E(r()*56-28,-50-r()*50,1,2,'#ffc741',.4)
   },s)
  }
  if(id[0]==='b'||id[0]==='p'){
   function pine(x,y,s){
    at(x,y,0,()=>{
     P('M0 10Q-35 -17 -3 -30T24 -65M-9 -18L-54 -37M3 -34L48 -27','#392729',5);
     for(let [a,b] of [[-49,-38],[39,-30],[18,-66],[-7,-43]])for(let i=0;i<43;i++)E(a+r()*48-25,b+r()*14-7,5+r()*8,1+r()*4,pick(['#264344','#28453a','#5b663c','#102f33']))
    },s)
   }
   const snow=id==='b1',porch=id==='b4',store=id==='b6',out=id==='b7',hotel=id==='p2',school=id==='p3',tomb=id==='p12',sea=id==='p9';
   function arc(x,y,a,b,c,l=2){g.beginPath();g.ellipse(x,y,a,b,0,0,Math.PI*2);g.lineWidth=l;g.strokeStyle=c;g.stroke()}
   function sky(y,w,h){
    for(let x=0;x<w;){let a=19+r()*40,b=r()*h;B(x,y-b,a,b,'#162138');for(let j=6;j<b;j+=9)for(let i=4;i<a-4;i+=8)if(r()<.32)B(x+i,y-j,4,4,pick(['#b4eaf6','#ffc06a','#447690']));x+=a}
   }
   function carton(x,y,t,s){
    at(x,y,t,()=>{
     B(-34,-28,79,75,'#0a112592');B(-37,-26,72,67,'#6d402b');B(-37,-39,72,58,'#bc8958');B(-37,-15,72,8,'#e1b574');B(-37,-12,72,1,'#6e4a34');B(-31,24,22,12,'#e8dbbe');
     for(let j=0;j<8;j++)B(-29+j*2.3,26,1,7,'#393137')
    },s)
   }
   function exit(x,y){
    B(x-27,y-10,54,20,'#153637');B(x-25,y-8,50,16,'#51db9e');B(x-18,y-6,9,13,'#f3ffe7');line(x+2,y,x+17,y,2,'white');line(x+12,y-4,x+17,y,2,'white');line(x+12,y+4,x+17,y,2,'white');glow(x,y,43,'#37ffb642')
   }
   function parasol(x,y,s,col){
    at(x,y,0,()=>{
     E(9,11,51,45,'#3f4d606e');
     for(let i=0;i<10;i++){g.rotate(Math.PI/5);P('M0 0L-16 -48Q0 -41 16 -48Z',i%2?'#fff2cd':col);line(0,0,16,-48,1,'#873e303d')}
     E(0,0,5,5,'#fffce5')
    },s)
   }
   function winter(){
    for(let i=0;i<170;i++)E(r()*W-m,r()*(H+654)-H,1+r()*2,1+r()*2,'#ecfcffb0')
   }
   B(-m,-H,W,H+821,'#141b2b');
   if(snow){
    B(-m,0,W,780,V(0,740,'#506981','#b4c7d4','#8ba2bc','#425c74'));
    for(let j=0;j<13;j++){let y=28+49*j,x=302+28*Math.sin(j*.6);E(x,y,29+r()*9,22,'#405873');E(x,y-3,35,19,'#72859a');E(x-4,y-9,23+r()*10,13,'#c8deeb',.35*r())}
    for(let i=0;i<22;i++){let x=512-i*6+16*(i%2),y=11+i*18;E(x,y,5,10,'#58748caa',.29);E(x,y+4,5,3,'#e4f2f892')}
   }else if(porch){
    boards(-m,0,W,729,['#181620','#604038','#83533a'],22);
    for(let j=0;j<5;j++){let y=j*136;P('M0 '+y+'l600 -88v22l-600 88Z','#11132888');B(-m,y,W,5,'#291c20')}
    B(-m,0,W,740,G(0,0,600,0,'#ffc76454','#4a2b3014','#10244c93'))
   }else if(hotel){
    B(-m,0,W,754,G(-m,0,600+m,0,'#241423','#752634','#511827','#862f3b','#241023'));
    for(let j=0;j<37;j++)for(let i=-m;i<670+m;i+=23)at(i+j%2*11,j*21,0,()=>P('M0 -6L5 0L0 6L-5 0Z','#dda86531',1));
    for(let x of [23,32,565,574])B(x,0,3,750,'#d6a158')
   }else if(sea){
    B(-m,0,W,780,V(0,742,'#268a9e','#68b8b6','#ddcc96','#d8ae70'));
    grain(-m,0,W,690,2745,['#8057362b','#fff2c446'],2);
    for(let j=0;j<5;j++){
     let d='M'+(-m)+' -4';for(let x=-m;x<650+m;x+=8)d+='L'+x+' '+(241-31*j+Math.sin(x*.021+j*.23)*31+Math.sin(x*.05)*7+r()*6);d+='V-4Z';
     P(d,['#ebdec18c','#fffde4b8','#60cec5','#2eb6bf','#1389aa'][j])
    }
    for(let i=0;i<380;i++)E(r()*W-m,r()*160,2+r()*12,.4+r(),'#fafffd6a');
    for(let j=0;j<2;j++)at(148+329*j,78+45*j,j?.65:-.41,()=>{E(0,4,14,18,'#073e636b');for(let n=-2;n<=2;n++)line(n*5,0,n*9,-26+Math.abs(n)*6,4,'#073e636b');line(0,12,4,33,11,'#073e6355')})
   }else{
    const bg=school?['#80877c','#858980','#8c9087']:tomb?['#393846','#34333e','#413949']:out?['#273048','#2a344b','#2c384f']:['#5f6669','#696d6f','#656767'];
    stonePaving(g,-m,W,762,bg[0],bg,18);
    if(store){
     for(let x of [66,528]){B(x,0,6,690,'#efbd5b');for(let j=0;j<14;j++)B(x+12,j*52,3,31,'#ebc67399')}
     for(let j=0;j<6;j++)P('M0 '+j*119+'l600 -88v18l-600 88Z','#19233375')
    }
    if(tomb){for(let a of [166,173,244,249])arc(300,309,a,a,'#bba87360',1.8);for(let j=0;j<12;j++)at(300,309,j*Math.PI/6,()=>paper(0,-214,.07,.61))}
    if(out)for(let j=0;j<4;j++)P('M0 '+(84+j*164)+'l424 91v45L0 '+(129+j*164)+'Z','#7284af24')
    if(school)for(let j=0;j<58;j++){let x=r()*600,y=r()*620;E(x,y,r()*36,4+r()*14,'#152f2842',-.38)}
   }
   if(!sea)B(-m,0,W,740,G(0,0,600,0,'#09142974','#0918270c','#0d152675'));
   back();g.beginPath();g.rect(-m,-183,W,184);g.clip();
   B(-m,-183,W,185,V(-182,182,...(sea?['#1689cf','#89e5fb','#ffeec5']:school?['#447ea1','#91bcb0','#dddb9c']:['#10132a','#344565','#67809c'])));
   if(snow||porch){
    E(470,-125,32,32,'#def9ff');glow(470,-125,89,'#b4f5ff70');
    B(-m,-70,W,71,V(-70,70,'#213144','#66809c'));roof(-m,-70,W,17);B(-m,-88,W,5,'#d8e7ed');
    at(porch?98:35,0,0,()=>{
     boards(-m-110,-142,426+m,143,wood,20);
     for(let x=-110;x<293;x+=50){B(x,-122,47,99,V(-122,99,'#a8643b','#ffe39b','#bf6c42'));for(let u=0;u<48;u+=9)B(x+u,-121,2,98,'#613938');for(let y=-111;y<-21;y+=18)B(x,y,47,2,'#6c4234')}
     for(let x of [4,156,311])post(x,-150,16,152,'#62352a');
     roof(-135,-129,492,54);P('M-145 -188H362V-156H-145Z','#cbe1f0');lamp(270,-58,.7)
     if(snow){E(89,-25,56,9,'#361d24');E(89,-38,53,20,'#956239');E(89,-44,50,17,'#e4bd85');E(90,-43,42,13,'#f6ecd6');for(let i=0;i<8;i++)B(53+i*10,-35,3,11,'#603e29')}
    });
    pine(562,-19,1.31);pine(430,-12,.84);
    if(porch){boards(-m,-27,W,33,wood,12);for(let x=22;x<620;x+=72)post(x,-40,9,43,'#773828');B(-m,-39,W,7,'#933e30')}
   }else if(store||out||hotel){
    sky(0,650,150);
    if(store){
     B(-m,-185,W,187,'#2b303d');
     for(let x=-m;x<659+m;x+=15)B(x,-183,4,182,'#414854');
     B(123,-143,354,146,'#111c2d');B(139,-66,321,66,V(-66,66,'#ffa552','#5d6382','#222331'));
     for(let y=-140;y<-48;y+=8){B(134,y,332,7,V(y,7,'#87939d','#353d48'))}
     for(let x of [124,472]){B(x,-148,13,151,'#111624');for(let y=-138;y<-2;y+=23)line(x,y,x+12,y+10,6,'#e7ab35')}
     for(let i=0;i<9;i++)carton(13+r()*75+(i%2)*441,-32-r()*70,r()*.15,.76);
     for(let i=0;i<7;i++){B(143+45*i,-23,23,4,'#ffbe64');B(143+45*i,-18,23,15,'#111725')}B(226,-159,149,6,'#dcf8ff');glow(301,-158,92,'#c3edfd6a')
    }else if(out){
     B(-m,-184,226+m,185,'#1d2437');B(374,-184,226+m,185,'#1d2437');
     for(let x of [226,296,370])B(x,-184,7,184,'#101622');
     for(let x of [11,425]){
      B(x,-136,160,138,'#101627');B(x+12,-123,136,122,'#34405a');B(x+46,-96,68,21,'#1c2437');E(x+123,-47,4,4,'#9e9981')
     }
     exit(92,-155);
     for(let j=0;j<6;j++)P('M'+(300+j*9)+' -184l-14 42 -32 21 4 29','#0a0d15',4);
     E(326,-163,28,22,'#0a0d15')
    }else{
     B(-m,-184,W,187,'#764637');B(162,-184,276,187,'#211827');
     for(let j=0;j<12;j++){let x=219-j*5;B(x,-142+j*12,600-2*x,12,V(-142+j*12,12,'#c49770','#6c382a','#351f22'))}
     for(let x of [137,453]){B(x,-182,12,182,'#291821');B(x,-182,2,182,'#dbb871')}
     B(12,-145,103,119,'#213253');g.save();g.beginPath();g.rect(12,-145,103,119);g.clip();sky(-27,132,102);g.restore();P('M14 -33L60 -79L113 -60M60 -79L41 -112L76 -144M60 -79L81 -85L112 -126','#c3e3ef',2);
     B(505,-140,29,74,'#fff0be');glow(520,-98,83,'#ffc052a0');exit(300,-163)
    }
   }else if(school||tomb){
    if(tomb)B(-m,-188,W,190,V(-188,190,'#0b1021','#393241','#98714c'));
    sides(()=>{
     for(let x of [6,57,104,146]){
      let y=-110-r()*58;B(x,y,22,-y,V(y,-y,'#14211e','#302327'));tree(x,y,64,tomb?blue:green)
     }
     for(let i=0;i<16;i++)stone(r()*184,-17*r(),.53+r()*.65)
    });
    if(tomb){
     E(300,-61,105,106,'#181520');E(300,-58,84,92,'#070b19');glow(300,-28,71,'#61c8ef77');
     sides(()=>{for(let i=0;i<18;i++){let u=108+r()*110;P('M'+u+' -200Q'+(u+44)+' -83 '+(u-2)+' -41T'+(u-54)+' 3',pick(['#221b23','#674239','#422d30']),5+r()*12)}});
     P('M143 -121Q300 -39 457 -121','#b08047',9);for(let j=0;j<7;j++)paper(173+j*42,-69-3.1*(j-3)**2,.09,.62)
     for(let j=0;j<6;j++)B(235-j*7,-43+j*8,130+j*14,8,V(-43+j*8,8,'#879191','#282533'))
    }else{
     for(let j=0;j<7;j++)B(187-j*9,-61+j*9,226+j*18,9,V(-61+j*9,9,'#d2c4a8','#636363','#343c36'));
     for(let x of [182,405])post(x,-145,19,109,'#563124');
     B(169,-142,268,14,'#321f20');roof(105,-132,382,51);
     for(let x of [157,443]){B(x-6,-47,12,46,'#4b534a');B(x-13,-63,26,21,'#e1e4bb');B(x-20,-69,40,7,'#384537')}
     for(let i=0;i<15;i++){let x=208+r()*185;B(x,-123,4,64,'#225043');tree(x,-99,23,green)}
     for(let y of [-55,-50])P('M0 '+y+'Q300 -173 600 '+y,'#b4fff9a3',1.6);
     for(let n of [214,376]){B(n,-90,8,37,'#52271c');B(n-3,-83,14,4,'#b28049')}
    }
   }else{
    for(let x of [25,298,527]){for(let j=0;j<33;j++){let dx=r()*158-79;E(x+dx,-120-r()*(48-Math.abs(dx)*.5),6+r()*23,6+r()*10,'#f4ffff80')}}
    B(-m,-79,W,81,V(-79,80,'#045690','#009cc0','#26b8c2'));grain(-m,-78,W,78,492,['#d6fdff99','#137ba290'],15);
    P('M392 -78L468 -105L505 -101L552 -119L665 -91V-75Z','#216664');
    for(let u of [0,14])P('M-54 '+(-54+u)+'q101 -10 185 1t230 -3t335 0','#cef7edaa',2.6);
    at(120,-13,0,()=>{
     for(let x of [-29,29]){line(0,-50,x,12,6,'#724234');B(x,-69,5,78,'#f2ebca')}
     B(-54,-109,108,52,'#fff2d1');B(-44,-103,88,23,'#337789');B(-62,-69,124,12,'#de4626');
     P('M-70 -108L-49 -126H48L67 -108Z','#cf3219');arc(0,-61,15,15,'#fff4d1',6);arc(0,-61,15,15,'#f94625',3);
     B(39,-164,3,52,'#fff3c9');P('M42 -164L86 -159L42 -145Z','#ec3525')
    })
   }
   front();
   if(snow||school||tomb){
    sides(()=>{for(let j=0;j<14;j++){let y=j*49;stone(2,y,.65+r()*.45);if(snow){E(0,y-9,23,9,'#daecf8');if(j%3===1)tree(-13,y,45,['#263b53','#42546b','#a8c4d8','#eefaff'])}else tree(-23,y,44,tomb?blue:green)}
     if(tomb){for(let y of [50,329,585]){flame(19,y,1.35);glow(14,y,74,'#e4973f66')}}
    });steps(606,320,7);
    if(snow)winter();else for(let j=0;j<95;j++)E(r()*600,r()*610,3,1.5,tomb?'#e7b96680':'#a1b95bba',r()*5)
   }else if(porch){
    for(let y=0;y<701;y+=119){post(4,y,26,111,'#894632');post(581,y,15,111,'#502620');B(585,y,32,12,'#311722')}
    for(let y of [95,478])lamp(13,y,.78);
    for(let j=0;j<150;j++)E(584+r()*81,r()*720,2,2,'#fffbf2bf')
   }else if(store){
    for(let [x,y,t] of [[5,132,.1],[52,211,-.2],[586,402,.12],[573,484,-.12],[19,552,.3]])carton(x,y,t,1.04);
    for(let j=0;j<6;j++)P('M'+(145+j*53)+' 0h34l105 287h-40Z','#ffcc8521')
   }else if(out||hotel){
    sides(()=>{for(let y=42;y<681;y+=152){B(-m,y-8,m+13,84,'#121828');B(0,y,10,69,hotel?'#a57355':'#4a5262');E(7,y+57,4,4,'#dab26f');if(hotel)glow(0,y,69,'#ffbf5269')}});
    if(hotel)for(let i=0;i<48;i++)at(r()*209,r()*164,r()*6,()=>P('M0 0L6 1L-3 12Z','#a4c8d981'));
    else {glow(61,0,144,'#26947547');B(-m,0,W,710,V(0,710,'#00092316','#07091a89','#09091a14'));glow(578,555,138,'#cf18264a');E(593,541,8,8,'#ff5346')}
   }else{
    parasol(17,517,1.34,'#eb5c42');parasol(569,385,1.1,'#187fa0');parasol(515,634,1.23,'#f6af27');
    for(let j=0;j<19;j++)E(131+j*6+j%2*21,627-j*18,4,8,'#9c643958',.49);
    arc(77,326,22,22,'#f8ebd2',10);for(let j=0;j<4;j++)at(77,326,j*Math.PI/2,()=>B(-6,-28,12,11,'#e64b33'))
   }
  }else
  if(id[0]==='i'||id[0]==='d'||id==='mw1'){
   const pit=id==='d1',yard=id==='d3',night=id==='d4',bridge=id==='d5',fog=id==='d6',fire=id==='mw1';
   const cold=night||bridge, sky=fire?['#1c1225','#911f1a','#ffae42']:fog?['#40555e','#95a5a3','#dbdac1']:cold?['#0d1532','#25486c','#7aa7b8']:pit?['#486278','#d5b194','#ffdb9a']:['#7ea5b3','#dfd8ba','#fff2ce'];
   function pine(x,y,s){
    at(x,y,0,()=>{
     P('M0 10Q-35 -17 -3 -30T24 -65M-9 -18L-54 -37M3 -34L48 -27','#392729',5);
     for(let [a,b] of [[-49,-38],[39,-30],[18,-66],[-7,-43]])for(let i=0;i<43;i++)E(a+r()*48-25,b+r()*14-7,5+r()*8,1+r()*4,pick(['#264344','#28453a','#5b663c','#102f33']))
    },s)
   }
   function flag(x,y,t,s,c){
    at(x,y,t,()=>{
     B(-2,-110,4,125,'#211822');B(-1,-110,1,122,'#be946a');B(0,-106,36,3,'#281c24');
     P('M3 -103H34V-31L26 -40L27 -21L19 -28L16 -25L14 -39L10 -20L4 -24Z',c);
     B(5,-100,1,63,'#eedfb78a');B(30,-100,1,57,'#e4daae62');
     for(let i=0;i<3;i++)B(9,-86+6*i,19,3.2,'#eee1bc')
    },s)
   }
   function rack(x,y,t){
    at(x,y,t,()=>{
     for(let i of [-34,34]){B(i-3,-73,7,78,'#22181a');B(i-9,0,18,5,'#361e18')}
     for(let j=0;j<4;j++){
      let v=-65+j*16;
      line(-47,v,52,v-4,6,'#26191d');line(-47,v-1,52,v-5,2,'#cb8544');B(-26,v-7,4,12,'#bf8f4d')
     }
    })
   }
   function ripple(x,y,s){
    for(let i=1;i<=3;i++){g.beginPath();g.ellipse(x,y,i*12*s,i*4*s,0,0,7);g.strokeStyle='#b7e7e763';g.lineWidth=1.2;g.stroke()}
   }
   function rubble(x,y,s){
    at(x,y,r()*.5-.25,()=>{P('M-23 4L-12 -11L11 -15L21 -4L19 8L0 12Z',fire?'#231824':'#513f3c');P('M-23 4L-12 -11L11 -15L4 -4Z',fire?'#a74729':'#cca37a');P('M-23 4L4 -4L19 8L0 12Z',fire?'#632a24':'#8c6e59')},s)
   }
   function blaze(x,y,s){
    at(x,y,0,()=>{
     glow(0,-16,77,'#fe521898');
     for(let i=0;i<15;i++)at(40*r()-20,0,r()*.42,()=>{
      P('M0 4C-21 -11 4 -26 -6 -54C12 -40 1 -24 13 -29Q16 -8 0 4Z','#ff641fcb');
      P('M0 3Q-10 -7 4 -28Q2 -16 8 -10Z','#ffdb5e')
     },.2+r()*.83)
    },s)
   }
   B(-m,-H,W,H+840,'#131a26');
   if(id[0]==='i'||(id[0]==='d'&&+id.slice(1)>=8)){
    const wall=id==='d8',mine=id==='d9',dusk=id==='d18',dojo=id==='d10'||dusk,pier=id==='d11',boat=id==='d13',rain=id==='d14',ash=id==='d17';
    function rope(d,n=5){
     P(d,'#30212a',n+2);P(d,'#c19258',n);g.save();g.setLineDash([2,4]);P(d,'#69472f',n);g.restore()
    }
    function box(x,y,t,s=1){
     at(x,y,t,()=>{
      E(5,7,52,46,'#10101a88');boards(-40,-29,80,76,wood,13);boards(-40,-45,80,64,['#553123','#975a32','#bf8847'],13);
      for(let i of [-33,27]){B(i,-45,8,92,'#252127');B(i+1,-44,2,61,'#9d8762');E(i+5,26,2,2,'#dfba72')}
      rope('M-39 -18H39',4);rope('M0 -45V45',4);paper(8,-10,.21,.55)
     },s)
    }
    function net(x,y,t,s){
     at(x,y,t,()=>{let d='M-22 -80Q55 -10 53 80Q11 114 -35 83L-16 1Z';
      P(d,'#17263396');g.save();g.clip(new Path2D(d));
      for(let j=-180;j<=180;j+=13){line(-65,j,86,j+147,1.8,'#c7ab78');line(-65,j,86,j-144,1.8,'#8a9275')}
      g.restore();rope(d,3);
      for(let j=0;j<6;j++)E(-25+15*j,88+9*Math.sin(j*.6),4,6,'#db9959')
     },s)
    }
    function bolt(x,y,s){
     at(x,y,0,()=>{
      const d='M10 -15L-11 28L1 24L-29 68L-9 63L-47 110L-35 105L-76 164';
      g.save();g.shadowColor='#72bfff';g.shadowBlur=17;
      P(d,'#6ca6ffd9',8);P(d,'#fafcff',3);
      P('M-13 48L12 60L24 57L40 83L51 90M-40 103L-75 95L-79 107L-109 124M-12 28L-47 37L-55 60L-74 66','#c6edff',1.6);g.restore()
     },s)
    }
    function dead(x,y,t,s){
     at(x,y,t,()=>{
      P('M-23 4L-8 -29L-9 -63L-36 -89L-44 -117L-30 -94L-9 -81L-14 -150L0 -129L4 -170L9 -86L32 -110L55 -116L32 -99L8 -62L13 -20L26 2Z','#181724');
      P('M-14 0L-5 -32L-6 -69L-29 -90L-2 -72L0 -121L3 -48L1 -14Z','#704039');
      P('M-5 -13L1 -47L-3 -60L0 -84','#ec6b34',1.8);
      P('M29 -106L33 -141L25 -156M-32 -89L-63 -96L-78 -126M-47 -94L-53 -126','#181624',3);
      glow(2,-32,35,'#f54b132f')
     },s)
    }
    const sea=boat||pier;
    if(id[0]==='i'){
     const temple=id==='i1',field=id==='i3',city=id==='i5',dawn=id==='i8',tunnel=id==='i11',inn=id==='i7'||dawn;
     function gas(x,y,on,s){
      at(x,y,0,()=>{
       E(3,0,19,6,'#10101b84');B(-9,-15,18,16,'#11131b');B(-4,-88,8,83,'#131823');B(-2,-83,1,82,'#827769');
       for(let u of [-84,-72,-16])B(-7,u,14,3,'#816747');
       P('M-19 -122H19L12 -84H-12Z','#151825');P('M-15 -118H15L10 -89H-10Z',on?'#ffda78':'#435062');
       P('M-21 -122L0 -140L21 -122Z','#191824');E(0,-140,3,5,'#b59252');
       if(on){glow(0,-103,102,'#ffa5349f');glow(0,-103,38,'#fffbc6');E(0,-103,4,8,'#fffbe4')}
       B(-1,-120,2,35,'#251d2588')
      },s)
     }
     if(temple){
      boards(-m,0,W,775,['#231724','#61302b','#8a4c32'],24);
      B(92,0,416,718,G(92,0,508,0,'#251729','#702230','#3c1624'));
      for(let x of [94,101,498,505])B(x,0,2,720,'#ad7e46');
      for(let j=0;j<3;j++){let a=177+j*11;g.beginPath();g.arc(300,300,a,0,Math.PI*2);g.strokeStyle='#dd965640';g.lineWidth=2;g.stroke()}
      for(let i=0;i<9;i++)at(300,300,i*.698,()=>paper(0,-190,.03,.67))
     }else if(city){
      stonePaving(g,-m,W,770,'#202635',['#414454','#3b4454','#353e50','#444753'],15);
      for(let i=0;i<94;i++){let x=r()*600,y=r()*680;E(x,y,r()*45,3+r()*10,'#10213651');line(x,y,x+23,y,1,'#95bfd34c')}
      for(let x of [97,502])for(let j=0;j<180;j++){let y=r()*607;B(x+(r()-.5)*70,y,4+r()*15,1.5,x<200?'#ffc87254':'#81cce932')}
     }else if(tunnel){
      B(-m,0,W,780,V(0,730,'#121526','#4d4642','#252636'));
      grain(-m,0,W,719,2800,['#090a149f','#8882757a'],3);
      for(let y=0;y<759;y+=45)boards(116,y,368,24,['#181624','#523b30','#97613e'],24);
      for(let x of [177,414]){
       B(x-5,0,23,790,'#11131b');B(x,0,11,790,G(x,0,x+11,0,'#483f3a','#ae9c82','#514942'));
       for(let j=0;j<759;j+=45)for(let a of [-9,19])E(x+a,j+10,4,4,'#251c20')
      }
     }else{
      B(-m,0,W,800,V(0,709,...(field?['#7e7460','#716652','#383e3c']:dawn?['#88684a','#b99666','#725843']:['#242438','#544853','#212433'])));
      if(field){
       for(let x=-m;x<630+m;x+=41){
        P('M'+x+' 0q23 170 4 349t5 415l15 0q-20 -192 -4 -408t-4 -356Z','#30292c6e');
        for(let j=0;j<110;j++){let y=r()*718,a=x+9*Math.sin(y*.009);line(a,y,a+12*r(),y-18*r(),1.8,'#c4ac6757')}
       }
       for(let [x,y,a] of [[54,227,-.3],[482,507,.4],[396,72,-.52]]){relic('armor',x,y,a,.73);relic('sword',x+28,y+29,a+1,.7)}
      }else{
       for(let x of [196,402])for(let i=0;i<2;i++)B(x+i*13,0,7,730,'#1c142536');
       for(let y=21;y<600;y+=22)E(284+29*Math.sin(y*.018)+(y%4)*12,y,6,11,'#1d162437',.22)
      }
      grain(-m,0,W,714,2500,['#e9cb862f','#18152555'],3)
     }
     back();
     B(-m,-186,W,188,V(-180,180,...(dawn?['#42607c','#eda778','#ffda96']:field?['#2f283f','#b45142','#efa067']:['#101328','#323958','#696882'])));
     if(temple){
      boards(-m,-182,W,187,['#28121e','#5b2523','#823b29'],19);
      for(let x of [3,116,483,597])post(x,-189,26,193,'#902b22');
      for(let j=0;j<2;j++){
       let y=-119+77*j;B(123,y,354,13,'#29141a');B(123,y,354,2,'#d89c56');
       for(let i=0;i<4+j;i++){
        let x=144+(1-j)*39+78*i;
        E(x,y-3,26,4,'#22101e');B(x-21,y-51,42,48,G(x-21,0,x+21,0,'#26303b','#7b5140','#5a2b29','#161926'));
        E(x,y-33,11,14,'#321921');E(x-4,y-23,7,8,'#321921');B(x-23,y-55,46,8,'#20151b');B(x-21,y-53,42,2,'#ca8f50');B(x-16,y-43,3,32,'#ffefc57a');paper(x+8,y-24,.1,.52)
       }
      }
      for(let x of [47,70,93,508,531,554])flame(x,-12,1+r());
      for(let j=0;j<2;j++)rope('M111 -'+(158-j*75)+'Q300 -'+(112-j*75)+' 489 -'+(158-j*75),3)
     }else if(tunnel){
      B(-m,-190,W,192,'#10111d');
      for(let j=0;j<9;j++){
       let z=.77**j,a=282*z,y=-55+55*z;
       g.beginPath();g.ellipse(300,y,a,a*.88,0,Math.PI,2*Math.PI);g.fillStyle=j===8?'#090c19':V(y-a,a,'#10111b','#42323a','#211c26');g.fill();
       g.lineWidth=4*z;g.strokeStyle='#735041';g.stroke();
       for(let u=0;u<25;u++){let t=u*Math.PI/24;line(300+a*Math.cos(t),y-a*.88*Math.sin(t),300+a*.84*Math.cos(t),y-a*.74*Math.sin(t)-9*z,2*z,'#100e1a99')}
       if(j%2===0)for(let side of [-1,1])glow(300+side*a*.8,y-42*z,25*z,'#ffab4488')
      }
      P('M18 0L281 -55H319L582 0Z','#312935');
      for(let j=0;j<15;j++){let z=.84**j,y=-55+55*z;B(300-184*z,y,368*z,5*z,'#987155')}
      for(let x of [182,420]){line(x,0,300,-57,6,'#1c1622');line(x,0,300,-57,2,'#d0a579')}
      for(let x of [63,537]){post(x,-181,20,184,'#855132');lamp(x,-71,.83)}
      glow(300,-45,39,'#669ddb71')
     }else if(city){
      for(let i=-1;i<6;i++){
       const x=i*130-16,y=i===2?-174:-145;
       B(x,y,128,-y,i%2?'#713e39':'#744941');
       for(let j=y;j<0;j+=6)for(let k=0;k<126;k+=17)B(x+k+(j%4?3:0),j,14,4,'#431e292e');
       for(let j of [y,y+63,-12]){B(x,j,128,7,'#b1a18c');B(x,j+6,128,3,'#2b2432')}
       for(let a of [x+24,x+64,x+104])for(let b of [y+30,y+96]){
        E(a,b,14,14,'#c9b49a');B(a-14,b,28,31,'#b6a996');let c=r()>.56?'#ffbe68':'#1a273b';E(a,b,10,10,c);B(a-10,b,20,27,c);B(a-1,b-10,2,38,'#202132');B(a-10,b,20,2,'#232637')
       }
      }
      for(let x of [30,204,395,572])gas(x,-1,x<260,.9)
     }else{
      E(393,inn?-159:-130,inn?15:26,inn?15:26,dawn?'#fff6ce':field?'#ffbd6c':'#d7e9fa');glow(393,-130,72,'#ffe59369');
      for(let j=0;j<3;j++){
       let d='M'+(-m)+' 0';for(let x=-m;x<730+m;x+=17)d+='L'+x+' '+(-65+j*17+Math.sin(.027*x+j)*13+r()*9);
       P(d+'V0Z',['#483647','#322a41','#1b2130'][j])
      }
      if(field){
       for(let j=0;j<3;j++){
        let x=114+j*17,y=-65-37*j,a=150-34*j;
        B(x,y,a,39,'#262331');B(x,y+3,a,6,'#c3bba4');for(let u=10;u<a;u+=16)B(x+u,y+14,5,12,'#a99680');roof(x-20,y,a+32,14)
       }
       for(let i=0;i<47;i++){let x=r()*W-m,y=-r()*27;E(x,y-18,4,5,'#191825');B(x-6,y-14,12,29,'#191825');line(x-3,y,x+14,y-48,2,'#151926')}
       B(-m,-58,W,58,V(-58,58,'#66546400','#b8997f88'))
      }else{
       boards(-m,-94,W,99,['#211b25','#573937','#895132'],15);
       for(let x of [5,72,142,390,460,530]){
        B(x,-70,51,51,dawn?'#76645b':'#ffb25b');for(let i=0;i<51;i+=7)B(x+i,-70,3,51,'#322127')
       }
       B(209,-97,169,97,'#161922');for(let i=0;i<5;i++){B(216+i*31,-91,29,53,'#293750');E(230+i*31,-60,7,7,'#bfb093')}
       roof(-m,-92,W,43);for(let x of [193,393])lamp(x,-39,.67,true)
      }
     }
     front();
     if(temple){
      sides(()=>{for(let y of [60,231,403,570]){E(21,y,31,10,'#281420');flame(21,y,1.62);glow(20,y-43,96,'#ffa03364')}});
      steps(603,333,7,true)
     }else if(city){
      sides(()=>{for(let j=0;j<30;j++)B(-m,j*26,m+17,24,V(j*26,24,'#7a7b80','#3c3c49'))});
      gas(18,241,true,.94);gas(582,276,false,1);gas(14,595,false,1.15);gas(590,580,false,1.08);
      glow(305,630,174,'#ff8c3182');lamp(304,640,.77)
     }else if(tunnel){
      sides(()=>{for(let j=0;j<42;j++)stone(-m+r()*(m+14),j*17,.38+r()*.75);for(let y of [56,305,558]){post(39,y-49,20,91,'#714835');lamp(39,y,.62)}});
      B(-m,-187,W,188,V(-187,187,"#06091500","#06091550"));for(let x of [155,442])glow(x,330,112,'#689fc620')
     }else{
      sides(()=>{for(let j=0;j<189;j++){let x=r()*74-54,y=r()*683;line(x,y,x+18*r(),y-r()*44,1.9,pick(['#464837','#837438','#2d352a']))}});
      if(field){for(let y of [109,294,459])B(-m,y,W,103,V(y,103,'#b9c5d300','#bbcbd92c','#b9c5d300'));planted(42,408,.22,.9);planted(413,620,-.42,.93,true)}
      if(inn){
       for(let j=0;j<9;j++)box(j<4?20:578,59+(j<4?j*159:(j-4)*128),r()*.24-.12,.78);
       if(!dawn){B(-m,0,W,755,'#11163935');for(let x of [99,501])brazier(x,628,.92)}
       else for(let i=0;i<3;i++)P('M'+(30+i*114)+' 0h78l291 610h-78Z','#ffdd9717')
      }
     }
    }else{
    if(boat||pier||dojo){
     B(-m,0,W,820,'#154661');
     if(sea){
      grain(-m,0,W,770,1050,['#95e4e575','#0c1e4379','#46768a'],19);
      for(let y=8;y<730;y+=33)ripple(-28+r()*650,y,.5+r())
     }
     const a=sea?0:-m;
     boards(a,0,600-2*a,788,boat?['#191e30','#54413a','#82543e']:pier?['#3b282a','#805134','#a67342']:['#432420','#95562f','#d39a59'],dojo?39:27);
     B(a,0,600-2*a,765,G(0,0,600,0,...(boat?['#12192ac9','#1330584d','#0a1831a9']:dusk?['#1b1334b3','#781d1850','#251433bf']:['#211525aa','#42272017','#2417278a'])));
     if(dojo){
      for(let x of [69,531])B(x,0,2,600,'#eac38a70');
      for(let x of [242,348])B(x,293,13,2,'#fff4c8');
      for(let j=0;j<6;j++)P('M'+(15+j*43)+' 0h32l193 576h-32Z',dusk?'#ffa03c1f':'#ffe5a72b');
      for(let j=0;j<10;j++)P('M0 '+(j*48)+'l442 59v7L0 '+(j*48+7)+'Z','#2a142328')
     }else if(boat){
      for(let j=0;j<8;j++)B(68+j*66,0,2,730,'#25182255');
      for(let i=0;i<24;i++)ripple(42+r()*515,r()*660,.18+r()*.64);
      E(285,243,25,190,'#0d142348',.38)
     }else{
      for(let j=0;j<6;j++)line(0,j*116,600,j*116+100,13,'#25142941')
     }
    }else{
     const pal=rain?['#243253','#455477','#1a2034']:mine?['#20191e','#714d38','#261d24']:ash?['#543943','#615461','#322f42']:['#60534d','#ba9573','#7d604c'];
     B(-m,0,W,800,V(0,740,...pal));
     grain(-m,0,W,747,2200,['#e7d9c342','#1512225c'],3);
     if(wall){
      stonePaving(g,-m,W,730,'#716960',['#a29583','#9e9486','#958b7e','#9e9281'],21);
      grain(-m,0,W,724,2200,['#261d2436','#ffe4b941'],3);B(-m,0,W,740,V(0,740,'#28213777','#28243223','#15203b66'));for(let i=0;i<14;i++)at(420,58,r()*6.28,()=>P('M0 0L44 8L74 -3L'+(76+r()*105)+' 15L73 0L45 12Z','#271d29ac'))
     }
     if(mine){
      for(let i=0;i<19;i++)boards(194,2+i*40,212,14,['#322025','#673927','#98603a'],14);
      for(let x of [215,376]){B(x,0,9,720,'#1c1720');B(x+2,0,3,720,'#988779')}
      B(-m,0,W,744,G(0,0,600,0,'#0f0b16b0','#3b23235c','#140f19ad'))
     }
     if(rain||ash){
      for(let i=0;i<135;i++){let x=r()*660-30,y=r()*690;E(x,y,r()*36,1+r()*8,rain?'#12244070':'#14142260');if(rain&&i%2)ripple(x,y,r()*.52)}
      if(rain){
       for(let j=0;j<105;j++){let y=r()*606;B(240+r()*98-y*.19,y,5+r()*68,1+r()*2,'#b3eaff42')}
      }else{
       for(let j=0;j<38;j++)at(r()*600,r()*680,r()*5,()=>{B(-10,-2,18+r()*26,4,'#1a1520aa');B(-10,-2,5,2,'#ee6b3880')})
      }
     }
    }
    back();
    const colors=boat?['#0d1637','#305b85','#a6c1bd']:pier?['#645278','#ee8660','#ffd279']:rain?['#15132e','#4d4681','#adb4e2']:ash?['#422b41','#98494b','#ffb365']:['#387592','#9ccad5','#fbe0b1'];
    B(-m,-184,W,185,V(-182,182,...colors));
    if(mine){
     B(-m,-185,W,186,'#100e19');
     for(let j=0;j<125;j++){let x=r()*W-m,y=r()*182-182;if(Math.abs(x-300)>80||y<-103)stone(x,y,.74+r()*.92)}
     for(let j=0;j<3;j++)at(300,0,0,()=>{
      for(let x of [-138,122])post(x,-151,23,164,'#7e5039');
      boards(-165,-156,317,24,['#432527','#8b5032','#ae7443'],24)
     },.36+j*.31);
     for(let j=0;j<44;j++)stone(161+r()*247,-r()*51,.45+r()*.84);
     at(375,-53,-.76,()=>boards(-74,-11,171,20,wood,20));
     lamp(185,-78,.91);glow(186,-75,118,'#ff9b346a')
    }else if(dojo){
     B(-m,-183,W,185,dusk?'#231724':'#5a392b');
     for(let x=-60;x<687;x+=54){
      B(x,-139,50,111,V(-139,111,...(dusk?['#8f3436','#fd7543','#ffcf72']:['#a89473','#fff3bf','#d7ba92'])));
      for(let i=0;i<5;i++)B(x+10*i,-139,2,111,'#522d27');
      for(let i=0;i<9;i++)B(x,-139+13*i,50,2,'#522d27')
     }
     boards(178,-176,244,180,wood,19);
     for(let x of [31,176,424,571])post(x,-182,16,184,'#64392a');
     boards(-m,-178,W,28,wood,26);
     B(267,-144,66,115,'#201e24');B(273,-139,54,104,'#d7c598');
     g.save();g.font='bold 34px "Noto Serif CJK SC"';g.textAlign='center';g.fillStyle='#282022';g.fillText('無',300,-93);g.fillText('心',300,-53);g.restore();
     B(263,-32,74,5,'#32201b');rack(99,-8,0);rack(501,-8,0);
     for(let x of [210,390]){flame(x,-9,1.1);if(dusk)glow(x,-30,99,'#f79e3a73')}
    }else{
     if(!rain){let x=boat?431:pier?209:105;E(x,-112,32,32,boat?'#e1f4ee':'#ffdfa3');glow(x,-112,88,'#fff8cc51')}
     for(let j=0;j<3;j++){
      let d='M'+(-m)+' 0';for(let x=-m;x<740+m;x+=13)d+='L'+x+' '+(-73+j*19+12*Math.sin(x*.027+j)+r()*13);
      P(d+'V0Z',['#45597780','#3237569b','#212943dd'][j])
     }
     if(sea){
      B(-m,-45,W,48,V(-45,48,boat?'#32668a':'#9a6475','#112344'));grain(-m,-43,W,45,430,['#f5eacba0','#191a31b2'],13);
      if(pier){
       for(let i=0;i<4;i++)at(21+i*167,-17,0,()=>{
        P('M-81 -16H79L57 2H-53Z','#251d2c');B(-3,-141,6,125,'#2f2430');
        P('M-54 -123H47Q73 -72 43 -35H-55Q-33 -74 -54 -123Z',V(-125,90,'#ded2b2','#ad785b'));
        for(let u=0;u<8;u++)B(-47,-120+11*u,97,2,'#876048');line(-72,-16,-3,-135,1,'#413140')
       },[.52,.88,.63,1.18][i])
      }else{
       B(-m,-17,W,20,'#251b24');B(284,-182,32,188,G(284,0,316,0,'#251925','#986344','#241c2a'));
       for(let j=0;j<4;j++){rope('M120 -3L300 -'+(120+j*21)+'L480 -3',3);rope('M281 -'+(22+j*6)+'H318',5)}
       rope('M-13 -74L106 -125L290 -146',3);rope('M28 -13L105 -124',3);lamp(338,-43,.63,true);net(76,-59,.57,.79)
      }
     }else if(wall){
      for(let j=0;j<36;j++){let x=r()*720-60,y=-36+r()*30;B(x,y,33,28,'#bfa587');P('M'+x+' '+y+'l8 -9h28l9 9Z','#18283c')}
      for(let x=-m;x<610+m;x+=48){
       if(x>317&&x<496)continue;
       B(x,-76,49,80,V(-76,76,'#817772','#ecdcb8','#a48f77'));B(x+15,-46,14,13,'#251d24');B(x,-84,50,12,'#303644');for(let t=0;t<48;t+=8){B(x+t,-85,4,13,'#586477');E(x+t+2,-73,3,3,'#1a2633')}
      }
      B(49,-160,147,156,'#decfb0');roof(12,-151,214,46);roof(23,-84,190,25);
      for(let i=0;i<7;i++)B(65+i*18,-136,9,27,'#162235');for(let x of [49,185])post(x,-151,9,155,'#474046');
      for(let j=0;j<5;j++){B(54,-68+j*13,127,11,'#3a393d');B(54,-67+j*13,127,2,'#73614c')}
      B(113,-66,9,64,'#241e25');for(let x of [102,135])E(x,-33,3,3,'#e7b968');
      flag(247,-2,-.05,1.37,'#193343');
      for(let i=0;i<31;i++)stone(305+r()*190,-r()*17,.28+r()*.62)
     }else if(rain){
      for(let j=0;j<48;j++)E(r()*W-m,-187+r()*77,45+r()*94,5+r()*24,pick(['#171933','#2c2c52','#343561']));
      glow(303,-80,160,'#939aff78');bolt(356,-168,1.06);bolt(153,-141,.76);
      dead(498,-2,.12,.71)
     }else{
      for(let x of [36,209,472,587])at(x,0,0,()=>{
       boards(-71,-68,144,69,['#221825','#553036','#7b3e2e'],14);
       B(-25,-55,43,55,'#181624');P('M-95 -53L-51 -119H38L93 -53Z','#201c28');
       for(let i=0;i<14;i++)line(-50+i*6,-117,-91+i*13,-58,2,'#634239')
      },x===209?.72:1);
      for(let i=0;i<37;i++){let x=r()*675-32;B(x,-18,r()*6+2,19,'#201928');line(x,-13,x+25,-9,2,'#433136')}
      for(let x of [61,455,615]){B(x,-43,19,28,'#161324');for(let i=0;i<3;i++)B(x+3+5*i,-42,2,26,'#714037')}
      dead(332,-2,.14,1.03);dead(113,-3,-.24,.58)
     }
    }
    front();
    if(wall){
     sides(()=>{for(let i=0;i<11;i++){let y=60*i;B(-m,y,m+24,58,'#514543');B(-m,y,m+24,42,V(y,42,'#a89983','#746e6a'));B(8,y,4,41,'#382938')};flag(4,244,.04,1.15,'#202f4c')});
     for(let j=0;j<39;j++)stone(353+r()*166,r()*129,.13+r()*.58);
     steps(606,353,8)
    }else if(mine){
     sides(()=>{for(let j=0;j<100;j++)stone(r()*(m+11)-m,j*7,.38+r()*1.05);for(let y of [147,434]){at(3,y,.12,()=>boards(-31,-80,36,164,wood,50));brazier(8,y,.73)}});
     at(301,621,.07,()=>{
      for(let i of [-88,87]){E(i,22,26,23,'#191620');E(i,23,17,14,'#624c44');E(i,22,7,6,'#1f1822')}
      boards(-115,-27,230,66,wood,22);for(let i of [-99,88])B(i,-29,11,66,'#211d26');
      for(let j=0;j<19;j++)stone(r()*181-90,-25-r()*21,.37+r()*.55)
     })
    }else if(dojo){
     sides(()=>{for(let y of [109,436])at(0,y,1.57,()=>rack(0,24,0),.84)});
     if(dusk){
      B(-m,0,W,726,V(0,726,'#6924313a','#3a123353','#1c152a9c'));
      for(let x of [23,575])for(let y of [79,534]){flame(x,y,1.43);glow(x,y-22,108,'#ff812958')}
     }
     boards(-m,606,W,122,wood);for(let x of [136,463])at(x,632,-.1,()=>{B(-79,0,162,7,'#c18c56');B(-79,0,47,8,'#2a1f27');B(-33,-6,5,18,'#47302a')})
    }else if(pier){
     sides(()=>{for(let y of [28,320,588]){E(7,y,26,26,'#211720');E(7,y-8,22,23,'#b47c4a');E(7,y-9,15,16,'#503126');E(7,y-8,12,12,'#98603d')}});
     box(33,105,.13,1.12);box(565,560,-.06,1.22);box(549,474,.14,.77);box(32,620,.33,.99);
     rope('M7 588Q-72 455 7 319Q-56 157 7 28',6);net(594,146,-.18,.91)
    }else if(boat){
     sides(()=>{for(let x of [4,20])B(x,0,7,727,'#231a24');for(let i=0;i<6;i++){let y=i*117;rope('M11 '+y+'q30 55 0 116',5);post(10,y,14,23,'#895735')}});
     net(24,446,-.19,1.12);net(551,587,1.23,1.09);box(569,57,-.07,.87);
     for(let i=0;i<6;i++){let a=53-i*6;g.beginPath();g.ellipse(147,628,a,a*.61,.1,0,7);g.strokeStyle='#ae8051';g.lineWidth=4;g.stroke()}
    }else if(rain){
     sides(()=>{for(let j=0;j<115;j++){let x=r()*59-40,y=r()*696;line(x,y,x+21,y-r()*74,1.7,pick(['#131d34','#68789a']))}});
     for(let j=0;j<340;j++){let x=r()*W-m,y=r()*(H+687)-H;line(x,y,x-5,y+14+r()*25,1.1,'#b4eaff4f')}
     glow(276,8,159,'#6999ff6b');glow(161,560,112,'#6794f738')
    }else{
     dead(7,322,.03,.98);dead(591,543,-.23,1.08);
     for(let x of [50,536]){at(x,625,.19,()=>boards(-68,-29,136,62,['#1f1924','#402330','#693c39'],14));dead(x,641,.39,.55)}
     for(let j=0;j<16;j++)at(80+454*r(),42*r(),r()*2,()=>boards(-19,-2,46,7,['#291f22','#41303b','#754433'],7));
     sides(()=>{for(let i=0;i<82;i++){let x=r()*62-35,y=r()*640;line(x,y,x+23*r(),y-40*r(),2,'#1f192799')}});
     for(let j=0;j<48;j++)E(r()*600,r()*656,1+r(),1+r()*3,'#efb6829c',.49)
    }
    }
   }else{
   const ground=pit?['#88705c','#c9ae8b','#97765f']:yard?['#987655','#d4b584','#b08d62']:night?['#16263c','#435568','#122035']:fog?['#4b5752','#646451','#2e3838']:['#41232a','#573737','#201928'];
   B(-m,0,W,786,V(0,720,...ground));
   if(bridge){
    B(-m,0,W,790,V(0,750,'#487987','#1e405c','#0a1629'));
    grain(-m,0,W,719,1604,['#94d9e942','#060d285e'],18);
    boards(-1,0,602,810,['#241d28','#62453b','#916852'],27);
    for(let i of [9,585])B(i,0,6,760,'#211a26');
    B(0,0,600,720,G(0,0,600,0,'#0c1021b3','#23345042','#16264044','#0b1021ad'));
    for(let y=60;y<670;y+=132)P('M0 '+y+'l600 76v12l-600 -76Z','#0c142462');
    for(let [x,y,t] of [[110,217,-.52],[129,212,-.61],[410,432,.37],[393,459,.42]])at(x,y,t,()=>{
     P('M-81 1L-18 -4L85 1L16 4Z','#120f19');line(-66,2,12,5,1,'#e4b07a')
    })
   }else{
    grain(-m,0,W,730,2800,['#120b2544','#eac58d29','#18132725'],2);
    if(yard){
     for(let j=0;j<5;j++){g.beginPath();g.ellipse(300,300,200+j*3,200+j*3,0,0,7);g.strokeStyle='#fff2ce52';g.lineWidth=1.7;g.stroke()}
     for(let x of [236,361])B(x,270,4,60,'#fff3ce88')
    }
    if(night){
     for(let y=0;y<690;y+=3)B(-m,y,W,.7,'#d5e7ed21');
     for(let y=25;y<690;y+=68){let x=285+35*Math.sin(y*.015);at(x,y,Math.sin(y)*.46,()=>{
     let d='M-44 5L-28 -21L1 -27L34 -16L43 5L18 26L-22 23Z';P(d,'#111c2ea1');g.translate(0,-4);P(d,V(-27,54,'#879bad77','#52627b88'));grain(-23,-13,50,28,29,['#16213666','#cedde926'],2)
     })}
     B(-m,0,W,712,G(-m,0,620+m,0,'#091325cb','#1821361f','#b4deec20','#091127d4'))
    }
    if(pit){
     at(372,173,-.34,()=>{
      for(let i=0;i<26;i++){
       let t=r()*6.28;at(0,0,t,()=>{let a=137+r()*132;P('M68 0L131 7L148 -4L'+a+' 18L150 1L134 13Z','#281f2a91')})
      }
      for(let j=0;j<6;j++){
       let d='';for(let i=0;i<54;i++){let t=i*.1164,a=159-j*16+r()*16;d+=(i?'L':'M')+Math.cos(t)*a+' '+Math.sin(t)*a*.71}
       P(d+'Z',['#bfa07a','#7a5e4f','#524043','#493638','#342936','#201d29'][j])
      }
      for(let i=0;i<78;i++){let t=r()*6.28,a=140+r()*52;rubble(Math.cos(t)*a,Math.sin(t)*a*.71,r()*.65)}
      E(0,0,158,112,'#ceab8730')
     })
    }
    if(fog){
     for(let j=0;j<380;j++){
      let x=r()*W-m,y=r()*730;line(x,y,x+7+r()*16,y-r()*32,1.4,pick(['#b9af6e55','#12242866']))
     }
     for(let [x,y,t] of [[125,216,.63],[369,483,-.37],[85,529,1.1],[420,132,1.73]]){relic('armor',x,y,t,.7);relic('arrow',x+29,y,t+.74,.79)}
     relic('pole',392,385,.92,.93);relic('bow',232,634,-1.6,.93);
     flag(485,565,1.08,1.25,'#562b2a');flag(90,418,-.48,1.06,'#192e39')
    }
    if(fire){
     stonePaving(g,-m,W,740,'#211922',['#34252d','#2e242e','#392730','#30212c'],18);
     for(let j=0;j<90;j++)rubble(r()*600,r()*670,r()*.49)
    }
   }
   back();
   B(-m,-185,W,187,V(-180,180,...sky));
   const sun=night?358:bridge?206:444;
   if(cold||fog){glow(sun,-123,78,'#fff9d67a');E(sun,-123,27,27,cold?'#fff6d6':'#dcdac3')}
   for(let i=0;i<23;i++)E(-m+r()*W,-75-r()*85,24+r()*78,1+r()*3,'#fff3dc22');
   for(let j=0;j<3;j++){
    let d='M'+(-m)+' 0';for(let i=-m;i<720+m;i+=13)d+='L'+i+' '+(-67+17*j+14*Math.sin(i*.02+2*j)+r()*11);
    P(d+'V0Z',fire?['#8a3429','#58232b','#29121d'][j]:fog?['#829390','#657977','#3e5357'][j]:['#425468','#293c4b','#162836'][j])
   }
   if(yard||night||pit){
    B(-m,-80,W,82,V(-80,80,...(night?['#263444','#8594a2','#313142']:['#8f7862','#eee1ba','#b49273'])));
    for(let i=-m;i<640+m;i+=61)B(i,-80,5,80,night?'#152134':'#63402c');
    roof(-m,-77,W,23);
    if(pit){
     for(let j=0;j<5;j++){
      let y=-68+j*14;boards(-m,y,369+m-j*17,15,wood,14);
      for(let x=5;x<308-j*16;x+=33)B(x,y,24,5,'#472339')
     }
     B(63,-139,177,83,'#231e29');
     for(let x of [66,228])post(x,-143,14,91,'#8f4d30');
     for(let x of [79,124,169]){B(x,-135,44,45,'#44304c');crest(x+22,-112,.59)}
     roof(25,-137,243,45);B(121,-74,60,12,'#a03425');
     for(let x of [23,265])flag(x,-32,.04,1.09,'#61263a');
     for(let j=0;j<13;j++)at(487+r()*120,-11-r()*45,r()*1.6-.8,()=>boards(-99,-9,160,17,wood,16))
    }else if(yard){
     pine(106,-87,1.25);pine(523,-70,1.15);
     for(let x of [56,539])rack(x,-4,0);
     B(183,-125,234,127,'#342424');boards(195,-105,209,105,wood,16);
     for(let x of [183,300,417])post(x,-113,14,112,'#654430');
     roof(139,-111,319,55);
     for(let x of [199,309]){B(x,-107,93,61,'#61401d');crest(x+47,-78,.82)}
     B(266,-10,68,10,'#34212a');bowl(300,-13,.83);B(299,-44,2,26,'#241c22');E(300,-44,2,2,'#ff592a');P('M300 -46q15 -12 1 -19t6 -26','#eeeacc99',2)
    }else{
     B(-m,-143,229+m,144,'#151527');
     for(let x=-m;x<212;x+=49){B(x,-121,46,102,V(-121,102,'#96562c','#f9cd77','#a46941'));for(let j=0;j<46;j+=9)B(x+j,-121,2,102,'#482832');for(let y=-115;y<-20;y+=16)B(x,y,47,2,'#522637')}
     roof(-m,-125,256+m,62);boards(-m,-22,242+m,22,wood,11);
     pine(504,-15,1.95);pine(451,-18,1.33);lamp(206,-64,.66)
    }
   }else if(bridge){
    for(let i=0;i<28;i++){let x=r()*W-m,y=-46+r()*29;B(x,y,47,34,'#101626');P('M'+(x-8)+' '+y+'l15 -14h35l12 14Z','#151527');for(let j=0;j<5;j++)B(x+8+j*6,y+3,4,7,pick(['#fab45e','#151322','#313341']))}
    for(let i=0;i<3;i++){
     let x=357+i*15,y=-57-i*32;
     B(x,y,128-i*30,36,'#8b9aaa');for(let k=x+6;k<480-15*i;k+=12)B(k,y+6,6,11,'#101e32');let w=128-i*30;
     B(x,y+24,w,6,'#293040');B(x,y+25,w,1,'#899aa3');
     for(let j=0;j<w;j+=12)B(x+j,y+6,1,18,'#27334755');
     at(x+w/2,y,0,()=>{
      const a=w/2+18;
      P('M-'+a+' -8Q-'+(a-19)+' -6 -28 -24H28Q'+(a-19)+' -6 '+a+' -8L'+(a-9)+' 1H-'+(a-9)+'Z','#111726');
      P('M-'+a+' -8Q0 2 '+a+' -8','#8095a5',1.9);
      P('M-25 -5L0 -22L25 -5Z','#afbec5');P('M-31 -3L0 -23L31 -3','#151d2b',5);
      P('M-13 -8L0 -16L13 -8Z','#2b364c')
     })
    }
    B(-m,-11,W,13,'#132236');
    for(let x of [42,560]){post(x,-84,11,84,'#583128');lamp(x,-51,.62,true)}
   }else if(fog){
    for(let i=0;i<115;i++){let x=r()*W-m,y=-r()*44;line(x,0,x+5,y-28,1.4,'#283f43');P('M'+x+' '+y+'l6 -37 1 34Z','#273e43')}
    for(let j=0;j<13;j++)flag(r()*W-m,-2-r()*16,r()*.76-.36,.51+r()*.66,pick(['#334048','#723937','#686357']));
    for(let j=0;j<5;j++)B(-m,-99+j*22,W,49,V(-99+j*22,49,'#ccdcd500','#c2d1ca79','#ccdcd500'))
   }else{
    for(let j=0;j<6;j++)for(let i=-m-34;i<600+m;i+=55){
     let x=i+j%2*24,y=-57+j*11;B(x,y,53,10,V(y,10,'#85442a','#321924'))
    }
    for(let x=16;x<650;x+=52)blaze(x,-55,.63+r());
    for(let i=0;i<15;i++)at(143+r()*330,-53,r()*.51-.23,()=>{let h=33+r()*98;B(-6,-h,12,h,'#1a1420');B(-6,-h,2,h,'#c4411d')});
    for(let j=0;j<2;j++)at(295,-73-j*57,-.09+j*.22,()=>{
     let a=152-j*53;P('M-'+a+' 0q44 -6 66 -34h'+(a*2-132)+'q24 24 66 34Z','#1c1621');line(-a,0,a,0,4,'#8d3520');
     for(let x=-a+19;x<a;x+=23)B(x,1,7,18,'#251523')
    });
    for(let x of [145,199,333,380,467])blaze(x,-26,1.57)
   }
   front();
   if(pit){
    for(let j=0;j<9;j++)at(504+r()*70,r()*94,-.88+r()*.74,()=>boards(-71,0,152,14,wood,13));
    sides(()=>{B(0,100,8,495,'#5c321f');for(let j=0;j<20;j++){let y=100+j*25;B(-m,y,m+19,11,'#593322');B(-m,y,m+19,3,'#bb8550')}});
    for(let j=0;j<50;j++)rubble(504+r()*97,r()*166,r()*.65);
    boards(-m,613,W,119,wood)
   }else if(yard){
    sides(()=>{for(let y of [89,490]){
     E(4,y+9,30,31,'#281d233f');
     for(let j=0;j<8;j++)E(6,y,29-j*3.8,29-j*3.8,['#332226','#c59654','#e7c480','#fff0ca','#201f23','#f4e4c8','#201f25','#c3281c'][j]);
     relic('arrow',22,y+15,-.77,.55)
    }});
    boards(-m,612,W,115,wood);rack(300,674,0);sides(()=>{for(let j=0;j<3;j++)relic('arrow',11+j*7,244+j*33,.05,.8)})
   }else if(night){
    sides(()=>{for(let j=0;j<7;j++){stone(1,43+j*85,.65+r()*.52);tree(-19,43+j*89,43,blue)}});
    tree(-1,49,78,['#301b35','#591c3e','#8d3051','#d87169']);tree(594,532,79,blue);
    for(let i=0;i<155;i++)E(r()**2*510,r()*490,3,1.26,'#f3a5979a',r()*5);
    B(0,0,237,206,V(0,206,'#ffaf542e','#ffb45e00'));steps(605,238,8)
   }else if(bridge){
    sides(()=>{
     for(let x of [-24,9]){
      B(x-6,0,13,780,G(x-6,0,x+7,0,'#181727','#9d4c34','#4f2529','#1e1c2b'))
     }
     for(let y=5;y<720;y+=108){
      E(6,y+9,20,15,'#1a101e8a');B(-6,y-11,24,22,'#50232b');
      E(6,y,13,12,'#151522');E(6,y-2,10,10,'#657774');E(6,y-3,7,7,'#354745');E(4,y-5,3,3,'#f9c37e');
      ripple(-52,y+59,.71)
     }
    });
    for(let x of [10,590]){lamp(x,590,.81,true);glow(x,590,119,'#ff672d5a')}
   }else if(fog){
    for(let i=0;i<6;i++){let y=106*i-51;B(-m,y,W,144,V(y,144,'#b2cbc300','#c1d6d052','#c1d6d000'))}
    sides(()=>{for(let j=0;j<96;j++){let x=r()*46-26,y=r()*723;line(x,y,x+r()*36,y-r()*65,2,'#302e30aa');E(x+16,y-29,9,1.9,'#d5c88c94',-.97)}});
    for(let i=0;i<31;i++){let x=r()*600,y=r()*606;glow(x,y,15,'#97ffda5a');E(x,y,1.6,2,'#c8fff3')}
    planted(33,252,.16,.88,true);planted(553,369,-.41,.84);planted(155,604,-.18,1.06);
   }else{
    sides(()=>{for(let j=0;j<44;j++)rubble(r()*46-24,r()*665,.26+r()*.99);for(let y of [50,291,586])blaze(3,y,.74+r()*.49)});
    for(let [x,y,t] of [[20,203,.94],[495,54,-.39],[119,526,-.52]])at(x,y,t,()=>{boards(-92,-8,151,16,['#190f14','#32161b','#8e3921'],16);for(let j=0;j<11;j++)E(r()*136-88,r()*10-5,3,1,'#eb4c1a')});
    for(let i=0;i<140;i++)E(r()*W-m,r()*716,1+r(),r()*4,'#ff994ead',.62);
    for(let j=0;j<5;j++)at(205+r()*202,637,r()-.5,()=>boards(-94,0,187,18,['#14121b','#26181f','#a34325'],18))
   }
   }
  }else 
if(march||duel||ruin){
   seed=87452;
   const pal=march?['#244964','#9ac2cf','#ffdaa3','#7596a0','#3b5962','#183543','#7e8984','#324b53']:duel?['#2e1026','#d03326','#ffb339','#9e3433','#60212a','#271523','#845044','#43212c']:['#1d2545','#706381','#f4b59d','#635475','#3c3a59','#1a2138','#676477','#34354b'];
   B(-m,-H,W,H+900,V(0,715,pal[7],pal[6],pal[7]));
   for(let j=0;j<235;j++){
    let x=r()*W-m,y=r()*745,a=5+r()*40;
    E(x,y,a,a*.32,'#12142018',-.13);line(x-a,y,x,y-a*.29,1,'#fcebd92a')
   }
   grain(-m,0,W,695,2300,['#fcf2da38','#11162457','#25263238'],2);
   back();
   B(-m,-182,W,183,V(-182,182,...pal.slice(0,3)));
   glow(329,-97,113,'#ffd27ca3');E(329,-97,34,34,duel?'#ffde78':'#fff2d5');
   for(let i=0;i<27;i++)E(r()*600,-85-r()*80,12+r()*103,1+r()*2,'#ffe5cf38');
   for(let i=0;i<3;i++){
    let d='M'+(-m)+' 0';
    for(let x=-m;x<660+m;x+=11)d+='L'+x+' '+(-55+i*20-Math.abs(x-308)*(.31+i*.085)-r()*16+14*Math.sin(x*.032-i));
    P(d+'V2Z',pal[3+i])
   }
   function crag(x,y,a,h){
    at(x,y,0,()=>{
     g.scale(a/100,h/100);
     let d='M-59 0';
     for(let n=0;n<=20;n++)d+='L'+(n*5-50)+' '+(-97+Math.pow(Math.abs(n-11)/11,1.6)*43+r()*12);
     d+='L54 0Z';P(d,V(-94,94,pal[4],pal[5],'#121828'));
     g.clip(new Path2D(d));
     for(let i=0;i<22;i++){
      let u=r()*100-50;P('M'+u+' -99l-9 47 3 -4 -17 49 17 -31 6 -28 14 -31Z',pick(['#0d102546','#e5ba921a','#08092457']))
     }
     for(let i=0;i<103;i++){let u=r()*92-46;E(u,-93+r()*28+Math.abs(u)*.55,3+r()*8,1+r()*4,pick([pal[5],pal[4],pal[3]+'65','#12182e66']))}
    })
   }
   sides(()=>{
    for(let i=0;i<6;i++)crag(210-i*54,4,110+r()*43,51+i*31+r()*34);
    for(let i=0;i<72;i++){
     let x=-65+r()*299,y=-5-r()*27-(240-x)*.2;
     at(x,y,0,()=>{
      B(-1,-58,2,60,'#151925');
      for(let j=0;j<11;j++){let a=2+j*1.15,b=-60+j*5;P('M0 '+b+'l'+(-a)+' 12 6 -2 -2 4 '+a+' -3 '+a+' 2Z',pick([pal[5],'#0f1a27','#151d2a']))}
     },.2+r()*.73)
    }
   });
   crag(302,9,169,61);crag(234,5,73,25);crag(378,7,48,23);
   B(270,-45,72,5,'#281721');B(270,-45,72,1,'#eab271');
   for(let x of [275,332])B(x,-41,5,7,'#180f1b');
   if(!ruin)bowl(duel?282:305,-47,.63);
   if(duel){
    for(let j=0;j<44;j++){let x=r()*600,y=-175+r()*150;at(x,y,r(),()=>P('M-4 -7L4 -3L7 3L-3 6Z',pal[5]),.3+r()*.95)}
    for(let j=0;j<7;j++)line(20+r()*370,-r()*150,510+r()*160,-r()*180,1,'#ffae6344')
   }
   front();
   sides(()=>{
    B(-m,0,m+20,735,G(-m,0,20,0,'#0f1326e8',pal[5]+'99',pal[5]+'00'));
    for(let j=0;j<14;j++){
     let y=45*j+24,x=-11-r()*32;
     for(let q=0;q<3;q++)stone(x+r()*31-18,y+r()*35-21,.23+r()*.98);
     for(let q=0;q<5;q++)stone(x+25+r()*20,y+r()*36-12,.06+r()*.21)
    }
    for(let y of [102,376,591])tree(-16,y,38,march?green:duel?['#32121d','#581924','#b53519','#e66524']:blue);
   });
   if(march){
    sides(()=>{for(let y of [42,302,500])banner(-5,y,.88,false);relic('pole',24,499,.18,.83)});
    for(let j=0;j<38;j++){
     let x=r()*600,y=32+r()*536;E(x,y,8,3,'#15262f45',.3)
    }
    for(let y of [105,428])B(-m,y-79,W,158,V(y-79,158,'#aeddec00','#bcebf433','#aeddec00'));
   }else{
    for(let j=0;j<10;j++){
     let x=r()*600,y=r()*600,d='M'+x+' '+y;for(let a=0;a<6;a++)d+='l'+(r()*78-25)+' '+(r()*85-35);
     P(d,'#100d208c',2.6)
    }
    if(ruin){for(let [x,y,X,Y] of [[-40,142,653,486],[345,-20,32,640],[0,507,580,112]]){line(x,y,X,Y,7,'#100f2647');line(x,y+3,X,Y+3,1,'#f5e6de4d')}}
    if(duel){
     for(let [x,y,X,Y] of [[-40,142,653,486],[345,-20,32,640],[0,507,580,112]]){
      line(x,y,X,Y,12,'#300d1875');line(x,y+4,X,Y+4,1.8,'#ff915a9c');line(x,y,X,Y,4,'#1c1020')
     }
     for(let j=0;j<115;j++)E(r()*600,r()*665,1+r()*1.6,2,'#ffa543a8',.68);
     sides(()=>{for(let y of [110,340,575]){glow(0,y,148,'#fc320f75');stone(5,y,.9+r()*.55)}})
    }else{
     for(let j=0;j<14;j++)relic('arrow',r()*550+25,r()*538+25,r()*6,.45+r()*.44);
     relic('bow',112,96,1.99,.76);relic('armor',76,115,.41,.73);
     relic('pole',465,135,.56,.91);relic('sword',375,498,1.34,.78);
     relic('armor',489,449,-.45,.83);relic('sword',108,424,-2.55,.9);
     relic('bow',252,591,1.87,.69);
     for(let j=0;j<23;j++){let x=r()*600,y=60+r()*545;E(x,y,28,6,'#d1c3cd12')}
     sides(()=>{relic('armor',11,298,.18,.86);relic('pole',8,447,.07,.75)})
    }
    at(212,633,-1.42,()=>banner(0,0,.95,false));relic('sword',415,630,1.43,1.05)
    if(ruin){planted(30,242,-.27,.78);planted(568,253,-.22,.96,true);planted(520,605,-.07,1.06)}
   }
  }else if(shrine||hall||soup){
   B(-m,-H,W,H+880,'#181525');
   if(hall){
    boards(-m,0,W,799,['#332225','#64402c','#9e7044'],34);
    for(let i=0;i<4;i++)for(let j=0;j<3;j++){
     let x=73+i*114,y=j*216;
     B(x,y,114,215,'#182a31');B(x+5,y+1,104,214,V(y,215,'#a88b5f','#967b59','#826348'));
     for(let u=0;u<213;u+=3)B(x+5,y+u,104,.8,'#35202b5a');
     for(let u=5;u<213;u+=12)for(let a of [x+1,x+113])E(a,y+u,2.5,1.8,'#d9b57f')
    }
    B(-m,0,W,675,V(0,675,'#24132788','#21182431','#2a1a2973'));
   }else if(shrine){
    stonePaving(g,-m,W,740,'#48404c',['#655964','#605362','#695b64','#625662'],17);
    B(-m,0,W,700,G(-m,0,600+m,0,'#130e23ad','#271a3533','#28203b44','#180e29ac'))
   }else{
    B(-m,0,W,786,V(0,680,'#494259','#585564','#343144'));
    for(let x of [103,111,477,485])B(x,0,4,670,'#19162a4d');
    for(let i=0;i<36;i++){
     let y=22+i*17;E(270+Math.sin(i*.16)*23+i%2*22,y,5,10,'#1e192b45',i%2?.19:-.22)
    }
   }
   grain(-m,0,W,645,1600,['#f8bd8b21','#120f252e'],2);
   back();
   function eaves(x,y,w,h){
    B(x,y-h,w,h,V(y-h,h,'#594335','#251f21','#50342a','#1c1b20'));
    for(let i=0;i<h;i+=3)B(x,y-i,w,.85,i%2?'#ffd69037':'#100e14a3');
    for(let i=0;i<w-5;i+=14){B(x+i,y,7,9,'#1d1415');B(x+i,y+2,6,4,'#bb8657')}
    B(x,y-3,w,4,'#936f51');B(x,y+9,w,5,'#1f171b')
   }
   function blind(x,y,w,h){
    B(x,y,w,h,V(y,h,'#755337','#ca975a','#f8ca79'));
    for(let j=0;j<h;j+=2.9)B(x,y+j,w,1.15,'#533923a6');
    for(let n=0;n<w;n+=11)B(x+n,y,1,h,'#543b30a6');
    B(x,y+h-7,w,8,'#244142');B(x,y+h-5,w,1,'#91af94');
    for(let a of [x+2,x+w-9]){
     B(a,y,7,h+5,'#283745');B(a+2,y,1,h+5,'#8da4a1');
     for(let j=3;j<h;j+=8)E(a+4,y+j,1.6,1.3,'#deb782');
     B(a+3,y+h,1,15,'#9c3024');E(a+3,y+h+15,2,5,'#bd4426')
    }
   }
   function woodpost(x,y,b){post(x,y,20,b,'#825136');B(x-7,y,3,b,'#ffe2a336')}
   function pine(x,y,s){
    at(x,y,0,()=>{
     P('M0 10Q-35 -17 -3 -30T24 -65M-9 -18L-54 -37M3 -34L48 -27','#392729',5);
     for(let [a,b] of [[-49,-38],[39,-30],[18,-66],[-7,-43]])for(let i=0;i<43;i++)E(a+r()*48-25,b+r()*14-7,5+r()*8,1+r()*4,pick(['#264344','#28453a','#5b663c','#102f33']))
    },s)
   }
   B(-m,-190,W,192,V(-182,182,'#191931','#4c5260','#deaa77'));
   if(soup){
    E(529,-139,24,24,'#fff2d2');glow(529,-139,52,'#ffeeae58');
    pine(479,-72,.97);pine(78,-47,1.12);
    B(-m,-84,W,88,V(-84,87,'#28313e','#848080','#464355'));
    for(let y of [-73,-17])B(-m,y,W,5,'#322933');
    eaves(-m,-87,W,18);
    for(let x of [178,423])woodpost(x,-113,119);
    boards(182,-119,236,124,['#241d24','#46302b','#503632'],27);
    for(let j=0;j<28;j++)B(188+j*8,-113,2,114,'#140f187d');
    for(let j of [-91,-29]){B(188,j,223,9,'#19171f');for(let i=0;i<12;i++)E(195+i*19,j+4,1.5,1.7,'#bd9169')}
    B(298,-109,3,110,'#ffd789');glow(300,-1,56,'#ff942e90');
    P('M92 -125Q132 -129 169 -167H431Q468 -129 508 -125Z','#312728');for(let i=0;i<12;i++){let x=104+i*6;B(x,-126-i*3.3,600-2*x,3.4,i%2?'#5a4033':'#493327')}eaves(101,-124,398,5);
    sides(()=>{
     B(-m,-73,121+m,76,'#161925');
     for(let x of [8,48,88]){B(x,-72,35,57,'#363c53');B(x,-72,2,56,'#93856a');for(let n=0;n<3;n++)P('M'+(x+5)+' '+(-45+n*5)+'q6 -6 12 0t12 0','#c7b798',1.65)}
     B(-m,-79,143+m,8,'#6b5345');post(131,-77,7,78,'#9a6a42');
     boards(-m,-17,124+m,19,wood,10);bowl(47,-17,.7);bowl(73,-17,.7);brazier(153,-3,.58)
    })
   }else{
    B(-m,-180,W,183,'#251c22');
    B(63,-143,474,117,V(-143,117,'#524337','#bca779','#ede0b7'));
    for(let j=0;j<11;j++){let x=63+j*43;B(x,-142,3,117,'#211c23');B(x+3,-142,2,117,'#c0aa85')}
    for(let y of [-116,-44])B(63,y,474,3,'#2a2927');
    if(hall){
     pine(131,-45,.88);pine(461,-43,.67);
     for(let j=0;j<5;j++)E(304+j*14,-76+j*6,57,4,'#d29e5666');
    }else{
     B(171,-141,258,109,V(-141,109,'#27212a','#534144','#bc814b'));
     for(let x of [190,240,360,410]){B(x,-134,5,98,'#372625');flame(x,-46,.85)}
    }
    boards(-m,-39,W,40,['#332226','#875639','#bc8956'],13);
    sides(()=>{
     B(-m,-157,m+78,127,'#29201e');
     for(let y=-154;y<-35;y+=10){B(-m,y,m+78,6,'#513829');B(-m,y,m+78,1,'#a98054')}
     for(let x=59;x>-m;x-=23)B(x,-151,6,123,'#20191c');
     woodpost(82,-168,163);if(!hall)woodpost(170,-159,142);
     if(hall){woodpost(170,-80,63);B(160,-82,20,4,'#f0c18d');woodpost(151,-166,74)}
     flame(116,-16,1.36)
    });
    if(hall){
     B(212,-55,176,21,'#361d21');B(214,-55,172,4,'#9a5535');
     B(234,-65,132,11,'#483652');B(234,-65,132,2,'#c0a68a');
     for(let x of [218,376])B(x,-101,5,53,'#3b2724');
     B(214,-103,170,5,'#251921');B(253,-36,94,9,'#311519');bowl(301,-39,.56);
     for(let i=0;i<5;i++)blind(55+i*98,-169,98,i===2?46:73);
     for(let x of [146,446]){
      for(let j=0;j<5;j++)B(x+j*2,-142,1.8,104,['#965242','#d58664','#c5ab69','#76857a','#3f414e'][j]);
     }
    }else{
     for(let j=0;j<5;j++)blind(66+j*94,-157,94,j===2?51:83);
     eaves(-m,-151,W,40);
     for(let j=0;j<3;j++){B(178-9*j,-27+j*10,244+18*j,10,V(-27+j*10,10,'#c29262','#51392f','#231c22'))}
     sides(()=>{for(let x of [4,74,144])post(x,-39,9,42,'#9f6138');B(-m,-33,m+152,7,'#a16940');B(-m,-32,m+152,2,'#efbd86')})
    }
   }
   front();
   if(shrine){
    sides(()=>{
     for(let y of [47,581])brazier(4,y,1.07);tree(-49,311,71,green);
     for(let j=0;j<28;j++)E(r()**2*149,r()*600,4,1.55,pick(['#ec9b42','#e5542b','#fdc154']),r()*4)
    });steps(606,356,8)
   }else if(hall){
    sides(()=>{
     for(let y of [58,208,358,508]){
      E(11,y+7,58,59,'#2610167a');B(-18,y-51,70,102,'#220e1a');B(-15,y-53,64,98,'#bc8655');B(-13,y-51,60,94,'#44242a');
      bowl(10,y-21,1);bowl(29,y+12,.82,'#eac89d');bowl(0,y+21,.68,'#a82c1e');
      for(let x of [38,41])B(x,y-39,1.6,35,'#ffcb77');
      flame(10,y+78,.86)
     }
    });
    for(let y of [121,456]){line(-m,y,600+m,y-16,4,'#290f24');line(-m,y+2,600+m,y-14,1.3,'#ffe7b49c')}
    for(let i=0;i<27;i++)E(300+r()*94,626+r()*22,4,2,'#db9644',r()*4);bowl(280,632,1.3)
   }else{
    sides(()=>{
     for(let j=0;j<9;j++){let y=70*j+7;B(-m,y,42+m,68,V(y,68,'#242439','#404561','#162138'));B(34,y,4,68,'#997955');E(33,y+27,7,6,'#d6bf8c');B(26,y+33,14,2,'#d6bf8c')}
     for(let y of [120,408]){boards(-m,y,54+m,68,wood,17);for(let j=0;j<2;j++)bowl(19,y+17+j*30,1.03,'#f7e6b5')}
     for(let y of [3,246,567])post(0,y,13,47,'#815135')
    });
    for(let x of [118,470]){
     E(x,626,53,23,'#14131d');E(x,615,53,20,'#7f6551');E(x,616,46,16,'#eee0bd');
     for(let j=0;j<18;j++)E(x+r()*60-30,601-r()*46,6+r()*12,8+r()*10,'#fff8dc13',r())
    }
    for(let j=0;j<53;j++)E(r()*600,r()*600,1.4,1.7,'#ede8e578')
   }
  }else{
  B(-m,-H,W,H+880,'#19151f');
  if(gate||room){
   boards(-m,-4,W,810,gate?['#241a25','#543237','#885443']:['#422129','#813e31','#995433'],35);
   if(room){
    for(let i=0;i<3;i++)for(let j=0;j<3;j++){
     const x=i*200,y=j*200;
     B(x,y,200,200,'#2c192b');B(x+6,y,188,198,V(y,200,'#a77a58','#c49b70','#93644e'));
     for(let a=2;a<198;a+=3)B(x+6,y+a,188,1,'#3c212657');
     for(let a=5;a<200;a+=10)E(x+1,y+a,3,2,'#c8955a')
    }
    B(0,0,600,610,G(0,0,600,0,'#31142bc9','#36162d40','#2c142964','#32112ccd'));
    for(let i=0;i<14;i++)doll(75+r()*450,60+r()*500,r()*6,.35+r()*.43)
   }else{
    for(let i=0;i<4;i++)P('M'+(180*i+50)+' 0l-215 602h-86l203 -602Z','#91c6e313');
    for(let j=0;j<23;j++)at(r()*600,r()*600,r()*3,()=>P('M0 0q18 -27 45 -14t55 7','#160d19a6',1));
    B(-m,0,W,640,V(0,640,'#170e2099','#12172b22','#0d0e1d99'))
   }
  }else{
   B(-m,0,W,880,V(0,750,...(court?['#947566','#dfc49c','#c8ab87','#886958']:['#423747','#504455','#302f44','#161929'])));
   grain(-m,0,W,680,4100,['#120f202f','#fff3d128','#28182533'],2.2);
   if(court){
    for(let x=0;x<600;x+=6)B(x,0,1,600,'#61453222');
    for(let i=0;i<9;i++){g.beginPath();g.arc(300,300,87+i*7,0,Math.PI*2);g.strokeStyle='#543e342e';g.lineWidth=2;g.stroke()}
    for(let i=0;i<4;i++)post(8+584*(i%2),6+Math.floor(i/2)*580,13,21);
   }else{
    for(let i=0;i<130;i++){let x=r()*600,y=r()*650;E(x,y,r()*13,3,'#17152a40');for(let j=0;j<5;j++)line(x,y,x+15*r(),y-r()*16,1,'#be94613b')}
   }
  }
  back();
  B(-m,-220,W,220,V(-190,190,...(gate?['#10182e','#4c7491','#ccd6bf']:court?['#82b3c7','#ffe4ac','#f5b87b']:['#211632','#964053','#f19b55'])));
  if(gate||moor){
   const x=gate?380:226;
   glow(x,-117,94,gate?'#c0efff85':'#ff824580');E(x,-117,32,32,gate?'#f1fff0':'#ffcc87');
   for(let i=0;i<28;i++)E(r()*690-45,-55-r()*90,r()*84,1+r()*3,'#dfced52b');
   for(let j=0;j<3;j++){
    let path='M'+(-m)+' 0';
    for(let i=-m;i<700+m;i+=14){
     let h=43+Math.abs(i-300)*.15+15*Math.sin(i*.022+j)+r()*9-j*13;
     path+='L'+i+' '+(-h)
    }
    P(path+'L'+(700+m)+' 0Z',['#45364c','#30283d','#191d30'][j])
   }
   if(gate){
    for(let j=0;j<4;j++)for(let i=-40;i<680;i+=47+j*6){
     const y=-69+j*18+r()*10;
     B(i,y,51,19,'#1b1a2a');P('M'+(i-5)+' '+y+'l13 -13h35l13 13Z','#101426');B(i+8,y+4,6,4,r()<.2?'#ffd075':'#353249')
    }
    for(let j=0;j<4;j++){let y=-86-20*j;B(190,y,33,22,'#221c2c');P('M172 '+y+'q24 1 35 -17q11 18 35 17l-8 5h-54Z','#131629')}
    B(206,-187,2,34,'#151626');
    boards(-m,-22,W,24,wood);for(const x of [0,99,501,600])post(x,-200,34,200,'#774236');
    boards(-m,-185,W,33,wood);sides(()=>P('M0 -166L125 -166L0 -52Z','#321d24'));
    lamp(55,-86,.76,true)
   }else{
    for(let j=0;j<90;j++){let x=r()*W-m,y=-5-r()*43;B(x,y,5,-y,'#171529');B(x-1,y,7,2,'#715063')}
    for(let i=0;i<7;i++){let x=r()*600;glow(x,-22,52,'#ff561886');for(let j=0;j<28;j++)E(x+r()*38-19,-10-r()*25,2,r()*12,'#ff9e3890',.52)}
    for(let i=0;i<4;i++)banner([17,78,507,577][i],-133+r()*60,.89,true)
   }
  }else{
   boards(-m,-160,W,161,wood);
   for(let x=-45;x<660;x+=69){
    B(x,-137,67,102,V(-137,100,...(room?['#864130','#ffbc54','#ac4324']:['#503034','#332031','#130f1b'])));
    for(let j=0;j<67;j+=8)B(x+j,-136,1,98,'#180f1e5c');
    B(x,-137,3,104,'#23172a')
   }
   if(room){
    for(let i=0;i<6;i++){
     let x=135+55*i,y=-104+i%2*8;B(x,y,55,85,'#412229');B(x+2,y+3,51,78,V(y,80,i%2?'#b57834':'#f1be65','#8b462f'));
    }
    P('M137 -33Q191 -65 253 -60L308 -88M224 -61L198 -87','#522632',5);
    for(let i=0;i<86;i++)E(171+146*r(),-85+23*r(),3,2,pick(['#fcdb9d','#fff2d2','#be4248']));
    sides(()=>{for(let j=0;j<98;j+=8)P('M'+(j+55)+' -154Q'+(j+70)+' -71 '+(j-11)+' -9l14 0Q'+(j+88)+' -83 '+(j+76)+' -154Z',pick(silk));flame(106,-17,1.7)})
   }else{
    for(let x=0;x<600;x+=100){B(x,-139,99,53,V(-139,53,...silk));crest(x+50,-112,.71);B(x,-88,99,3,'#ecbf77');B(x+24,-42,52,10,'#862738');B(x+24,-42,52,2,'#ffc879')}
    for(let j=0;j<2;j++)B(-m,-23+j*14,W,6,'#a62c17');
    for(let x=0;x<=600;x+=50)post(x,-27,7,28)
   }
   for(let x of [0,110,490,600])post(x,-154,21,154);
   roof(-m,-140,W,65)
  }
  front();
  sides(()=>{
   if(gate){
    for(let y of [63,293,516]){
     at(-8,y,0,()=>{P('M-21 -50H30L15 -19L39 -21L23 12L7 20L18 54H-21Z','#0f1020');for(let j=0;j<3;j++){B(-22,-40+j*24,34,16,'#29354c');B(-21,-42+j*24,35,6,'#0c1022');B(1,-34+j*24,4,3,'#e99349')};P('M32 -50L16 -20L40 -22L24 13L8 21L19 54','#ab7757',3)});
     post(-15,y-64,22,141,'#733636')
    }
   }else if(moor){
    for(let i=0;i<44;i++){let y=i*15,x=r()*44-28;stone(x,y,.45+r()*.64);for(let j=0;j<9;j++)line(x,y,x+r()*36,y-r()*54,1.4,'#c8966296')}
    for(let i=0;i<4;i++){
     let y=i*145+42;at(1,y,r()*.42-.21,()=>{
      B(-13,-33,26,55,'#161b2c');B(-11,-32,19,49,V(-30,46,'#81707a','#42374c'));B(-16,-35,31,6,'#b0927b');for(let j=0;j<4;j++)B(-4,-25+j*9,5,6,'#241e31')
     });glow(19,y+19,47,'#54d8c179');E(19,y+19,3,5,'#bbffeb',.4)
    }
   }else if(court){
    for(let y of [46,405])banner(-6,y,1.1,false);
    tree(-42,234,.73,['#45222c','#99352c','#d56027','#efb841']);
    for(let i=0;i<96;i++)E(r()**2*240,600*r(),4,1.7,pick(['#a54923','#ef922e','#96421a']),r()*4)
   }else{
    for(let y of [68,278,506]){E(-4,y,33,16,'#271723');flame(-1,y,1.57);glow(0,y-25,103,'#ff9a3557');doll(19,y+22,.28,.88)}
   }
  });
  if(moor){
   for(let j=0;j<100;j++)E(r()*600,r()*590,1,r()*2,'#ffb770a8');
   at(224,630,-.14,()=>{boards(-85,-30,170,72,wood,15);for(let i of [-1,1]){B(i*63,-65,7,115,'#643c30');E(i*93,3,8,42,'#1a1421');B(i*93,0,8,6,'#bc8b5c')}})
  }else if(gate){
   boards(-m,608,W,72,wood);
   for(let x of [43,523])at(x,628,-.19,()=>boards(-58,-15,120,28,wood,28))
  }else if(court)steps(604,320,8,true);
  else {boards(-m,604,W,84,wood);for(let j=0;j<9;j++)doll(185+j*31,622+9*r(),r()-.5,.91)}
  }

 B(-m,597,W,164,V(597,132,'#0d0f1c00','#0d0f1ccf'));
 for(let j=0;j<=600;j+=100){
  B(j-1,0,2,600,'#11172491');B(0,j-1,600,2,'#11172491');
  B(j,0,1.5,600,'#fff2c894');B(0,j,600,1.5,'#fff2c894');
  for(let i=0;i<=600;i+=100){B(i-5,j-1,10,2,'#fff5cf');B(i-1,j-5,2,10,'#fff5cf')}
 }
 g.restore()
});
