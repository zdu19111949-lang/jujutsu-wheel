// 752 · 东大寺南门外。绘图坐标以棋盘左上角为原点，每格 100 单位
Parts.scene('southGate',(g,w,h,left,top,size,lead)=>{
  let seed=752;
  const r=()=> (seed=seed*16807%2147483647)/2147483647;
  const rect=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};
  function path(d,c,n=0){
    const p=new Path2D(d);
    if(n){g.strokeStyle=c;g.lineWidth=n;g.stroke(p)}
    else{g.fillStyle=c;g.fill(p)}
  }
  function oval(x,y,a,b,c,t=0){
    g.beginPath();g.ellipse(x,y,a,b,t,0,Math.PI*2);g.fillStyle=c;g.fill()
  }
  function ramp(x,y,X,Y,...colors){
    const t=g.createLinearGradient(x,y,X,Y);
    colors.forEach((c,i)=>t.addColorStop(i/(colors.length-1),c));return t
  }
  function light(x,y,a,c){
    const t=g.createRadialGradient(x,y,0,x,y,a);t.addColorStop(0,c);t.addColorStop(1,c.slice(0,7)+'00');
    rect(x-a,y-a,a*2,a*2,t)
  }
  function both(draw){for(const s of [1,-1]){g.save();if(s<0){g.translate(600,0);g.scale(-1,1)}draw();g.restore()}}
  const scale=size/600,edge=left/scale+8,roof=top/scale,far=Parts.far(top,scale,lead);let margin=edge;
  rect(0,0,w,h,'#141d25');g.save();g.translate(left,top);g.scale(scale,scale);
  rect(-margin,-roof,600+2*margin,roof+900,'#364536');
  // 木廊与边沟
  both(()=>{
    rect(-margin,-8,margin,800,'#283930');
    for(let i=0;i<550;i++)oval(-r()*margin,r()*720,2+r()*7,1+r()*4,['#111f24','#68733d','#49523b','#a19453'][i%4]);
    for(let j=0;j<13;j++){
      rect(-19,j*53,18,51,'#82816b');rect(-17,j*53+2,16,48,'#505854')
    }
    for(let i=0;i<margin/12;i++){
      const x=-73-i*12;
      rect(x,0,11,750,ramp(x,0,x+12,0,'#462727','#955337','#653829'));
      for(let k=0;k<10;k++)rect(x+2+7*r(),700*r(),.7,50*r(),'#26182069');
    }
    rect(-71,0,10,750,'#361a1e');rect(-68,0,4,750,'#cd5322');
    for(let y=12;y<720;y+=118){
      rect(-83,y,30,32,'#1a191c');rect(-80,y+2,25,24,'#a94723');rect(-77,y+4,19,18,'#e57735')
    }
  });
  // 石板以不同大小交错砌筑，棱边向光，石纹随各自的切面变化。
  rect(0,0,600,600,'#222e33');
  for(let j=0;j<15;j++){
    const y=j*40;
    for(let x=0;x<600;){
      let b=57+Math.floor(r()*52);if(600-x-b<36)b=600-x;
      const a=x+1,z=x+b-1,k=y+39,m=1+r()*4;
      const c=['#7d8c8d','#767e82','#747e80','#969991','#829093','#919694'][Math.floor(r()*6)];
      const face=new Path2D('M'+a+' '+(y+m)+'L'+(a+m)+' '+(y+1)+'H'+(z-2)+'L'+z+' '+(y+3)+'V'+(k-2)+'L'+(z-m)+' '+k+'H'+(a+2)+'L'+a+' '+(k-m)+'Z');
      g.save();g.clip(face);
      rect(x,y,b,40,ramp(x,y,x+26,y+53,c,c,'#596c74'));
      for(let n=0;n<42;n++){
        const X=x+r()*b,Y=y+r()*40;
        oval(X,Y,2+r()*13,.4+r()*2,n%2?'#26354b14':'#f3e4d017',-.45+r()*.25)
      }
      rect(x,y,b,2.4,'#dedbb697');rect(x,y,2,40,'#e8e0c55a');
      rect(x,k-1,b,2,'#1a253a6b');
      if(r()<.24){
        let d='M'+(x+b*r())+' '+y;
        for(let i=0;i<6;i++)d+='l'+(r()*14-5)+' '+(2+r()*6);
        g.translate(1,0);path(d,'#fff1c866',1.2);g.translate(-1,0);path(d,'#344049b3',1.2)
      }
      g.restore();
      const moss=x===0||z>580||r()<.18;
      if(moss)for(let n=0;n<18;n++)oval((z>580?z:a)+(z>580?-1:1)*r()*26,y+r()*5,r()*6,r()*3,n%2?'#41582eaa':'#87974698');
      x+=b;
    }
  }
  rect(0,0,600,600,ramp(0,0,540,490,'#122338b3','#2c485956','#172a40a6'));

  // 南阶与石扶手
  for(let j=0;j<14;j++){
    const y=600+j*15;
    rect(102,y,396,15,ramp(0,y,0,y+15,'#d7c09b','#93938a','#757e7c','#3a4346','#1e272a'));
    for(let x=140+j%2*53;x<498;x+=126)rect(x,y,1.5,14,'#3a4545')
  }
  both(()=>{
    rect(0,600,100,180,'#354135');
    rect(79,600,31,200,'#303635');rect(82,600,22,200,'#7a7d70');rect(86,600,6,200,'#bab290');
    rect(73,602,40,33,'#333e40');rect(76,599,34,28,'#888a79');rect(79,602,28,18,'#b4ad93');
    oval(93,609,9,9,'#47493e');oval(91,606,7,6,'#dbbd83')
  });
  // 斜阳在越远的石板上越散，门柱与斗拱在地上留出缺口。
  g.save();g.beginPath();g.rect(0,0,600,600);g.clip();
  const k=Math.abs(g.getTransform().a);
  for(let y=0;y<600;y+=2){
    const spread=8+y*.16,x=188+.46*y,energy=.82*(1-y/720);
    const sun=g.createLinearGradient(x-spread,0,x+226+spread,0),q=spread/(226+2*spread);
    for(const [k,v] of [[0,0],[q,.42],[q*1.65,.79],[.52,.63],[1-q,.28],[1,0]])sun.addColorStop(k,'rgba(255,199,111,'+v*energy+')');
    rect(0,Math.round(y*k)/k,600,(Math.round((y+2)*k)-Math.round(y*k))/k,sun);
  }
  path('M0 0H165L229 109H191L180 90H125L160 154H134L72 63H0ZM421 0H600V165H550L498 87H467Z','#09182d45');
  for(let i=0;i<3900;i++)rect(r()*600,r()*600,1+r()*2,.6+r()*1.4,i%2?'#071d2b30':'#f8e0a433');
  g.restore();

  // 朱门、斗拱、瓦当与开着的门扇
  g.save();g.translate(300,0);g.scale(far,far);g.translate(-300,0);margin=(300+edge)/far-300;
  rect(-margin,-180,600+2*margin,180,'#281d24');
  rect(171,-127,258,111,ramp(0,-120,0,-15,'#331c1d','#ac4921','#f6ab48','#ffe6a6'));
  // 门内露出第二进回廊的檐口，日光从廊柱之间透过。
  rect(216,-103,169,53,ramp(0,-103,0,-51,'#f68d3c','#ffe09b'));
  path('M208 -99Q249 -92 277 -116H326Q350 -93 391 -99L385 -90H213Z','#673325');
  for(let x=224;x<394;x+=30){
    rect(x,-94,7,39,'#a94721');rect(x,-94,2,39,'#f58e31');rect(x-3,-91,13,5,'#7b3726')
  }
  rect(215,-70,178,3,'#af5127');rect(215,-61,178,5,'#9b3722');
  light(319,-65,53,'#ffec9cb3');

  for(let y=-56;y<0;y+=10){
    rect(150,y,300,10,ramp(0,y,0,y+10,'#ffc267','#9a4523','#4b2922'));
    rect(224,y,152,2,'#ffe89e')
  }
  both(()=>{
    rect(-margin,-111,margin+167,98,'#61291c');
    for(let x=-margin;x<154;x+=12){rect(x,-109,9,92,'#9a3a20');rect(x,-104,2,84,'#ce632f')}
    for(let y=-98;y<-10;y+=31){rect(-margin,y,margin+153,9,'#421d1a');rect(-margin,y,margin+153,2,'#dc6933')}
    path('M184 -123L228 -93V-31L184 -12Z','#761e16');
    for(let j=0;j<5;j++)rect(187+j*8,-113+j*5,6,93-j*7,'#bc4722');
    for(let j=0;j<3;j++)path('M184 '+(-97+j*33)+'l44 '+(16-j*13)+'v6l-44 '+(-16+j*13)+'Z','#43211e');
    for(let x of [40,167]){
      rect(x-20,-21,40,21,'#343035');rect(x-18,-23,36,13,'#8e8272');rect(x-20,-28,40,6,'#c6aa7e');
      rect(x-14,-113,28,85,ramp(x-14,0,x+14,0,'#5c1717','#c7391b','#f16f29','#a02a14','#451217'));
      rect(x-15,-36,30,6,'#462421');rect(x-15,-36,30,2,'#edb650');
    }
    for(let x=167;x>-margin;x-=64)for(let j=0;j<3;j++){
      rect(x-26+6*j,-107+j*9,52-12*j,11,'#541c1b');rect(x-24+6*j,-107+j*9,48-12*j,6,'#d05626')
    }
  });
  rect(-margin,-119,600+margin*2,14,'#2d1419');rect(-margin,-113,600+margin*2,5,'#bf3b1a');
  // 阴阳瓦：板瓦横向压茬，筒瓦露出一条受光棱。
  for(let x=300-Math.ceil((300+margin)/17)*17;x<600+margin;x+=17){
    const y=-124-Math.min(26,Math.max(0,Math.abs(x-300)-163)**2*.0009);
    for(let j=5;j>=0;j--){
      const Y=y-12*j;
      rect(x,Y-13,17.5,14,ramp(x,Y-13,x,Y,'#192230',r()<.5?'#445566':'#384656','#69717a','#192434'));
      rect(x,Y-1,17,1,'#afaba17d');
    }
    rect(x-2,y-70,6,70,ramp(x-2,0,x+4,0,'#111927','#7d8590','#374453','#162334'));
    for(let i=1;i<5;i++)rect(x-2,y-14*i,6,1.5,'#192130');
    oval(x+1,y,5.8,6,'#131824');oval(x+1,y-1,4.5,4.5,'#6d716f');oval(x+1,y-1,3.4,3.4,'#263444');oval(x+1,y-1,1.45,1.5,'#aca38b')
  }
  for(let j=0;j<320;j++)rect(r()*600,-110+r()*78,.35+r()*.6,r()*9,j%2?'#42141654':'#ffb96e33');
  for(const x of [40,167,433,560]){
    for(const y of [-83,-33])for(const i of [-8,0,8])oval(x+i,y,1.9,1.8,'#efb359');
    rect(x-12,-75,1,37,'#ed945470')
  }

  rect(281,-125,38,45,'#32191a');rect(284,-123,32,39,'#d79837');rect(286,-121,28,35,'#213441');
  path('M290 -106Q300 -104 300 -93Q290 -94 290 -106ZM310 -106Q300 -104 300 -93Q310 -94 310 -106ZM296 -104L300 -114L304 -104','#efbf65',2);
  for(const x of [109,491]){
    rect(x-1,-110,2,38,'#2c1720');light(x,-60,54,'#ff93349f');
    rect(x-13,-78,26,32,'#4e281b');rect(x-10,-75,20,26,'#ffda70');rect(x-6,-74,11,24,'#fff3b0');
    for(let y=-75;y<-45;y+=6)rect(x-10,y,20,1,'#d97927');
    rect(x-15,-80,30,5,'#30171d');rect(x-14,-49,28,5,'#371b21');rect(x-2,-44,4,13,'#d03819')
  }
  g.restore();margin=edge;
  light(306,0,162,'#ffbb4b73');
  // 柱脚香炉
  for(const x of [204,396]){
    g.save();g.translate(x,-5);
    oval(0,0,14,3,'#322724ad');rect(-6,-6,12,6,'#473d32');
    path('M-13 -17H13L9 -7H-9Z','#36423d');rect(-14,-18,28,3,'#caa66b');
    for(let i=-1;i<=1;i++){rect(i*4,-27,1,9,'#69291d');rect(i*4,-28,1,2,'#ffc15a')}
    for(let i=0;i<5;i++)path('M0 -29C'+(12+i*2)+' -39 -20 -42 4 -53S19 -68 7 -76','#fff4ce21',1+i*.65);
    g.restore()
  }
  const maple=new Path2D('M0 3L-6 4L-4 1L-10 -2L-5 -3L-7 -9L-2 -5L0 -13L2 -5L7 -9L5 -3L10 -2L4 1L6 4L0 3L0 8Z');
  function leaf(x,y,a,k,c){
    g.save();g.translate(x,y);g.rotate(a);g.scale(k,k);
    g.fillStyle=c;g.fill(maple);rect(-.5,-6,1,13,'#51261977');g.restore()
  }
  const autumn=['#631e1e','#96281a','#b63818','#df5516','#f47c1d','#ffb338','#ffd671'];
  const green=['#132b26','#263b27','#41502a','#697228','#929133','#bfb542','#ebce67'];
  function crown(y,len,angle,palette){
    const branches=[];
    function twig(x,y,t,l,n){
      const X=x+Math.cos(t)*l,Y=y+Math.sin(t)*l;
      branches.push([x,y,X,Y,n]);
      if(n>0){twig(X,Y,t-.36-r()*.44,l*.66,n-1);twig(X,Y,t+.22+r()*.69,l*.69,n-1)}
    }
    twig(-74,y,angle,len,4);
    g.save();g.translate(54,56);
    for(const [x,y,X,Y,n] of branches){
      path('M'+x+' '+y+'L'+X+' '+Y,'#0b1e3080',n*1.4+1);
      if(n<2)for(let i=0;i<9;i++)oval(X+r()*40-20,Y+r()*32-16,4+r()*10,3+r()*5,'#11253930',r()*3)
    }
    g.restore();
    for(const [x,y,X,Y,n] of branches){
      const d='M'+x+' '+y+'L'+X+' '+Y;
      path(d,'#261a1c',n*n*.94+1.7);path(d,'#68402d',n*1.5+.5);
      if(n>1)continue;
      for(let j=0;j<16;j++){
        const t=r()*6.28,m=r()*24,h=Math.sin(t)*m;
        leaf(X+Math.cos(t)*m,Y+h,t+1.57,.48+r()*.68,palette[Math.max(0,Math.min(6,Math.floor(2.5+j/8-h/8+r()-.8)))])
      }
    }
  }
  crown(144,49,-.87,autumn);crown(346,35,-.36,green);crown(571,45,-.82,green);
  g.save();g.translate(600,0);g.scale(-1,1);
  crown(15,44,.7,green);crown(322,38,-1.07,autumn);crown(514,44,.49,autumn);g.restore();
  for(let j=0;j<84;j++){
    const x=j<50?(j%2?600:0)+(j%2?-1:1)*r()*74:r()*600,y=r()*600;
    oval(x+2,y+2,5,2,'#131a2366',.25);
    leaf(x,y,r()*6,.22+r()*.38,autumn[2+Math.floor(r()*5)])
  }

  // 两盏石灯笼
  both(()=>{
    g.save();g.translate(39,672);g.scale(.8,.8);
    oval(12,7,36,12,'#15182780');rect(-18,-13,36,15,'#424638');rect(-15,-16,30,8,'#a2a083');
    rect(-8,-44,16,31,'#50554c');rect(-6,-44,6,29,'#a7a583');rect(-17,-44,34,9,'#888668');
    rect(-14,-68,28,25,'#38342a');rect(-10,-65,20,19,'#ffd777');rect(-1,-65,2,19,'#ac612d');
    path('M-25 -68L-11 -76L0 -87L12 -76L25 -68V-65H-25Z','#484942');
    path('M-26 -69L0 -84L-6 -72L22 -69Z','#a7a991');oval(0,-86,5,6,'#676d5d');
    light(0,-56,42,'#ffae308c');g.restore()
  });
  // 半透明战术网格，保留外围的完整落点。
  for(let j=0;j<=600;j+=100){
    rect(j-1,0,2,600,'#19232988');rect(0,j-1,600,2,'#19232988');
    rect(j,0,1.5,600,'#fff0c69c');rect(0,j,600,1.5,'#fff0c682');
    for(let i=0;i<=600;i+=100){rect(i-5,j-1,10,2,'#fff2c2');rect(i-1,j-5,2,10,'#fff2c2')}
  }
  rect(-margin,610,600+2*margin,200,ramp(0,610,0,710,'#08112200','#0c1019ad'));
  g.restore()
});
