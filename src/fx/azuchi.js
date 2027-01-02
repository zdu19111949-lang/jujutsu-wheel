// 第六天魔王：三段击、压切长谷部、天下布武、黑甲突骑、火烧比叡山、他化自在，还有天下布武的领域
ArtFx.add('azuchi', K => {
  const { TAU, ring, jolt, white, puff, sin, cos, min, max, abs, floor, PI, def, mug, at, arc, path, orb, den, sky, ridge, land, lanes, float, pulse } = K; let g, W, H, WHO, TO; K.live(v => ({ g, W, H, WHO, TO } = v));
  // 里头的名字跟公用画笔有重的，单独圈起来
  (() => {
const seals=[new Path2D("M779 826 709 739H115L122 711H416C416 616 416 529 409 448H56L63 420H406C383 219 304 59 29 -75L37 -90C384 20 493 178 529 392C561 223 642 26 871 -89C881 -23 916 9 975 20L976 32C701 121 580 268 542 420H939C952 420 963 425 966 435C919 479 839 537 839 537L769 448H537C546 528 548 616 550 711H877C890 711 902 716 904 726C857 769 779 826 779 826Z"),new Path2D("M842 845 768 751H30L39 723H416V-89H439C501 -89 541 -61 541 -53V518C638 446 751 339 807 244C952 176 1006 457 541 541V723H946C962 723 973 728 976 739C925 782 842 845 842 845Z"),new Path2D("M487 601V444H362L315 461C360 519 397 580 428 641H938C953 641 964 646 967 657C919 698 840 758 840 758L770 669H442C459 707 475 745 488 782C514 782 523 789 527 801L364 853C352 795 335 732 311 669H41L49 641H301C243 493 152 344 24 239L32 230C110 269 176 317 233 372V-14H255C313 -14 348 12 348 21V415H487V-90H509C552 -90 602 -66 602 -55V415H748V140C748 128 744 122 729 122C710 122 631 127 631 127V113C673 106 691 93 704 75C715 58 720 30 722 -8C847 4 863 49 863 126V396C884 401 898 409 905 417L789 503L738 444H602V562C626 565 633 574 635 587Z"),new Path2D("M131 726 139 697H521C535 697 546 702 549 713C507 752 437 808 437 808L374 726ZM731 804 724 798C758 768 799 717 812 670C821 664 831 661 839 659L775 580H690C686 652 685 726 687 801C712 805 721 817 722 829L565 845C565 753 567 665 573 580H36L44 551H575C594 314 647 113 789 -28C831 -69 911 -114 960 -71C977 -54 973 -20 939 41L962 211L951 213C933 170 907 117 891 91C881 73 875 73 861 87C748 187 705 357 691 551H939C954 551 965 556 968 567C930 600 870 644 851 658C927 658 954 801 731 804ZM28 43 95 -88C106 -85 117 -76 123 -64C363 11 522 68 629 114L627 127L419 96V296H576C590 296 600 301 603 312C567 349 504 406 504 406L450 325H419V491C442 494 450 503 451 516L307 529V80L229 69V394C251 398 257 406 259 418L126 430V55Z")];
    const hiei = (() => {
      const {sin,cos,PI,pow,abs,min,max,floor}=Math;
      const rnd=i=>{let a=sin(i*43.13+2)*9812;return a-floor(a)},cl=x=>max(0,min(1,x)),ease=x=>(x=cl(x),x*x*(3-2*x)),S=(x,y,t)=>ease((t-x)/(y-x));
      let t,g;
      function rect(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
      function path(c,d){g.fillStyle=c;g.fill(new Path2D(d))}
      function circle(x,y,r,c){g.beginPath();g.arc(x,y,r,0,7);g.fillStyle=c;g.fill()}
      function gradient(y,h,...cs){let l=g.createLinearGradient(0,y,0,h);cs.forEach((c,i)=>l.addColorStop(i/(cs.length-1),c));return l}
      function glow(x,y,r,c){let l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,'#f3362900');rect(x-r,y-r,2*r,2*r,l)}
      function group(x,y,z,f,alpha=1){if(alpha<=0||z<=0)return;g.save();g.translate(x,y);g.scale(z,z);g.globalAlpha*=min(1,alpha);f();g.restore()}
      const ink='#100c10';
      // 一帧要画几十上百遍的东西先画成小图，放的时候只贴图，手机才不卡
      const tiles={};
      function tile(k,w,h,z,fn){if(!tiles[k]){const old=g,c=tiles[k]=document.createElement('canvas');c.width=Math.ceil(w*z);c.height=Math.ceil(h*z);g=c.getContext('2d');g.scale(z,z);fn();g=old}return tiles[k]}
      function pine(x,y,s,c){
       group(x,y,s,()=>{rect(-2,-72,4,74,c);for(let j=0;j<6;j++){
       let w=7+3*j,h=-90+11*j;path(c,`M0 ${h} l${w} 24 -${w*.65} -4 -${w*.25} 6 -${w*1.1} -2Z`)}})
      }
      function ridge(x,i){return 268+i*52+sin(x*.009+i*3)*40+cos(x*.021+i)*14+sin(x*.067)*4}
      const hills=[];
      function mountain(i,c){
       if(!hills[i]){
       const old=g, tile=hills[i]=document.createElement('canvas');
       tile.width=1200;tile.height=700;g=tile.getContext('2d');g.translate(100,0);
       paintHill(i,c);g=old;
       }
       g.drawImage(hills[i],-100,0)
      }
      function paintHill(i,c){
       g.beginPath();g.moveTo(-100,680);for(let x=-100;x<=1100;x+=6)g.lineTo(x,ridge(x,i)+rnd(x)*6);g.lineTo(1100,680);g.fillStyle=c;g.fill();
       for(let j=0;j<112;j++){let x=j*11-120;pine(x,ridge(x,i)+12,.12+rnd(j+6*i)*(.24+i*.07),c)}
      }
      function roof(y,w){
       group(0,y,w/100,()=>{
       path(ink,'M-105 -11 Q-80 3 -26 -32 L-23 -37H23L26 -32Q80 3 105 -11L96 1Q65 13 0 9Q-65 13 -96 1Z');
       path('#a41120','M-104 -10Q-76 0 -24 -33H24Q76 0 104 -10Q79 4 22 -29H-22Q-79 4 -104 -10');
       path('#bd5030','M-102 -6 Q0 10 102 -6Q0 15 -102 -6');
       for(let j=-8;j<=8;j++){rect(j*10,6-abs(j)*.5,4,7,ink);rect(j*10,7-abs(j)*.5,1,5,'#d31c23')}
       })
      }
      function temple(x,y,z,n,burn){
       group(x,y,z,()=>{
       rect(-89,-8,178,11,ink);rect(-79,-16,158,9,ink);
       for(let k=0;k<n;k++){
       let w=69-k*6,h=-k*50-14;
       rect(-w,h-51,w*2,53,ink);
       rect(-w+4,h-40,w*2-8,33,gradient(h-40,h-7,'#351117',burn>0?'#eeba69':'#ad4424'));
       for(let j=-5;j<=5;j++)rect(j*w/5-3,h-41,6,38,ink);
       for(let j=1;j<4;j++)rect(-w,h-40+j*8,w*2,2,ink);
       rect(-w-11,h-9,2*w+22,5,ink);
       for(let j=-4;j<=4;j++)rect(j*w/4,h-15,3,12,ink);
       roof(h-49,w*1.52)
       }
       let top=-n*50-28;
       if(n>1){rect(-2,top-60,4,63,ink);for(let i=0;i<8;i++)rect(i-10,top-10-i*5,20-2*i,3,ink);circle(0,top-54,4,ink)}
       })
      }
      // 火苗有二十四个样子，按时间一张一张换着贴
      function flamePic(n){
       const f=n*.38,lean=sin(f*.45)*.48+.26,twist=sin(f)*.36;
       return tile('flame'+n,2.9,1.32,92,()=>{g.translate(1.5,1.16);for(let k=0;k<3;k++){
       g.save();g.scale(1-k*.22,1-k*.29);
       path(['#d31c23','#ff6040','#ffdbc0'][k],`M-1 .1 C-1.4 -.17 -.36 -.32 -.68 -.61 Q-.15 -.37 -.29 -.26 C${-.5+twist} -.64 ${lean-.35} -.67 ${lean} -1 C${lean-.06} -.7 ${.8+twist} -.6 .47 -.31 Q.9 -.41 1 -.58 Q.86 -.38 1.03 -.2 Q1.18 .04 .6 .1Z`);
       g.restore()}})
      }
      function flame(x,y,w,h,i){
       if(h<1)return;
       const f=t*(10+5*rnd(i))+i*2.31,W1=w*(.74+rnd(i+2)*.56),H1=h*(.93+.15*sin(f));
       g.drawImage(flamePic(floor(f/.38)%24),x-1.5*W1,y-1.16*H1,2.9*W1,1.32*H1)
      }
      function smoke(x,y,j,v){
       if(v<=0)return;
       for(let k=11;k>=0;k--){
       let p=(k/12+t*.36+rnd(j))%1,u=p*v,r=(17+u*58)*v;
       const puff=tile('puff'+k%2,2.3,2.3,70,()=>{g.translate(1.15,1.1);circle(0,.06,1.03,'#a41120');circle(0,0,1,k%2?'#37212a':'#27171c');circle(-.52,-.18,.6,'#27171c')}),al=(1-p*p)*.96*S(0,.12,p);
       if(al>.02){const was=g.globalAlpha;g.globalAlpha=was*al;g.drawImage(puff,x+u*128+sin(j+k*3+u*6)*31-1.15*r,y-u*315-1.1*r,2.3*r,2.3*r);g.globalAlpha=was}
       }
      }
      function sky(){
       rect(-160,-150,1300,840,gradient(0,420,'#1d1015','#770e1c','#ff6040'));
       glow(356,193,310,'#f33629bc');circle(356,193,104,'#eeba69');
       for(let j=0;j<20;j++){
       let x=rnd(j)*1300-240+t*(6+j%3*4),y=rnd(j+77)*230,w=35+220*rnd(j+4);
       group(x,y,1,()=>path('#351117',`M0 0l${w*.38} -4q12 -14 37 -5L${w} -4Z`),.5)
       }
      }
      function scene(){
       let push=S(0,3.1,t),z=1+push*.12+S(2.65,3.32,t)*.17;
       sky();
       group(480,270,1+push*.05,()=>{g.translate(-480,-270);mountain(0,'#770e1c');mountain(1,'#540f1b')});
       group(480,270,z,()=>{
       g.translate(-480,-270);
       const buildings=[[116,390,.63,1],[267,369,.85,1],[426,400,.72,1],[615,386,.89,4],[829,410,1.1,1]];
       for(let [x,y,s,n] of buildings)smoke(x,y-60,x,S(.83+x*.0017,1.66+x*.0017,t));
       for(let j=0;j<54;j++){let x=j*21-60;flame(x,397,25,S(.51+x*.0016,.99+x*.0016,t)*(80+92*rnd(j)),j)}
       mountain(2,'#261522');
       for(let [x,y,s,n] of buildings){
       let v=S(.88+x*.0018,1.39+x*.0018,t);
       if(v)glow(x,y-60,172,'#f33629c0');
       {const H0=n*50+110,pic=tile('temple'+x+(v>0?'b':''),230,H0+20,1.2*s,()=>temple(115,H0,1,n,v));g.drawImage(pic,x-115*s,y-H0*s,230*s,(H0+20)*s)}
       for(let j=-4;j<=4;j++)flame(x+j*17*s,y-10,20*s,v*(47+rnd(x+j)*100)*s,x+j);
       if(n>1)for(let j=0;j<14;j++)flame(x+sin(j*4)*52,y-53-floor(j/4)*45,14,S(2.2+j*.042,2.57+j*.042,t)*(40+rnd(j)*60),j)
       }
       let tip=-40+1120*cl((t-.32)/1.46);
       g.beginPath();for(let x=-40;x<tip;x+=12)g.lineTo(x,ridge(x,2)+8);g.strokeStyle='#eeba69';g.lineWidth=4;g.stroke();
       glow(tip,ridge(tip,2),75,'#eeba69');
       for(let j=0;j<63;j++){let x=j*17-30;flame(x,ridge(x,2)+42+12*sin(j*32),21,S(0,250,tip-x)*(24+96*rnd(j)),j)}
       mountain(3,ink);
       g.drawImage(tile('front',1100,420,.9,()=>{g.translate(60,-160);for(let j=0;j<9;j++){pine(8+j*19,498,3.4-j*.26,ink);pine(962-j*17,515,3-j*.22,ink)}}),-60,160,1100,420);
       for(let j=0;j<45;j++)flame(j*24-33,522,36,S(1.88+j*.014,3.38,t)*(130+150*rnd(j)),j);
       })
      }
      
      // 直接画在台上，不再另开一层，手机少搬一遍整张画
      function draw(ctx,w,h,b,p){
       g=ctx;t=p*5.25;g.save();g.scale(w/960,h/540);
       let impact=S(3.05,3.24,t),a=S(0,.37,t)*(1-S(3.19,3.46,t));
       if(a>0)group(sin(t*91)*impact*9,cos(t*68)*impact*7,1,scene,a);
       if(t>3.15)group(b[0]*960/w,b[1]*540/h,cl(b[2]*960/w)*.8+.2,()=>{
       glow(0,0,370,'#f33629b0');
       for(let i=0;i<21;i++){let r=90+rnd(i)*148;g.rotate(2.4);path('#100c10','M25 0L84 -10L101 -6L'+r+' -20L100 0L83 -5Z')}
       for(let j=0;j<18;j++)flame((j-9)*18,60+sin(j)*18,17,(35+rnd(j)*86)*(1-S(3.68,4.72,t)),j)
       },1-S(4.14,5.18,t));
       if(t>2.61&&t<3.82){
       let w=S(2.61,3.32,t),y=630-850*S(3.2,3.84,t);
       for(let j=0;j<30;j++)flame(j*37-45,y,55,w*(435+335*rnd(j))*(1-.37*sin(j*.18)),j);
       glow(500,y-170,720,'#ff642811')
       }
       group(0,0,1,()=>rect(0,0,960,540,'#ffdbc0'),S(3.12,3.25,t)*(1-S(3.31,3.64,t)));
       for(let i=0;i<120;i++){
       let u=(rnd(i)+t*(.27+.35*rnd(i+19)))%1,x=rnd(i+32)*1150-170+u*180+20*sin(t*4+i),y=580-640*u;
       let z=(1+3*rnd(6*i))*sin(PI*u);
       group(x,y,z,()=>{g.rotate(.42+sin(i+t*5)*.45);rect(-.52,-1,1.2,2+impact*2,t>3.95?'#cdb7a2':i%4?'#eeba69':'#ffdbc0')},S(.5,2,t)*(1-S(4.2,5.2,t)))
       }
       g.restore()
      }
      return draw;
    })();
const kama=new Path2D("M254 119Q212 119 173.5 133.5Q135 148 104 173Q71 199 51.0 235.0Q31 271 31 311Q31 353 52.0 384.5Q73 416 108.5 434.0Q144 452 187 452Q231 452 267.0 438.0Q303 424 331 404V526H-8L-61 612V626H745L798 540V526H456V384Q473 396 493.5 402.5Q514 409 538 409Q577 409 608.5 393.5Q640 378 662 352Q706 302 706 237Q706 188 688.0 144.5Q670 101 636 60L537 135Q579 177 602.5 211.0Q626 245 626 274Q626 295 614.5 308.0Q603 321 583 321Q554 321 523.5 300.5Q493 280 456 243V-8H442L331 63V143Q295 119 254 119ZM124 268Q124 241 142.5 224.5Q161 208 193 208Q228 208 261.5 225.5Q295 243 331 276V337Q313 346 291.5 351.0Q270 356 244 356Q191 356 157.5 330.0Q124 304 124 268ZM919 -8 808 63V526H729L676 612V626H1011L1064 540V526H933V-8ZM1203 135Q1166 135 1131.5 157.5Q1097 180 1074.5 214.5Q1052 249 1052 286Q1052 316 1071.0 328.0Q1090 340 1127 343V526H995L942 612V626H1608L1661 540V526H1530V-8H1516L1405 63V236Q1372 237 1332.0 237.5Q1292 238 1266 238H1253V208Q1253 175 1242.0 155.0Q1231 135 1203 135ZM1253 340Q1293 336 1333.0 331.0Q1373 326 1405 321V526H1253Z");
function desire(g,a,b,p){
 const {PI,sin,cos,max,min}=Math,T=PI*2,cl=x=>min(1,max(0,x)),s=(x,y)=>{let u=cl((p-x)/(y-x));return u*u*(3-2*u)},pulse=(x,y,z)=>s(x,y)*(1-s(y,z));
 const [ax,ay]=a,[bx,by]=b,r=52*b[2],h=52*a[2],lav='#ff9976',gold='#eeba69',fade=1-s(.9,1);
 function at(x,y,k,z,o,f){if(o<=0||z<=0)return;g.save();g.translate(x,y);g.rotate(k);g.scale(z,z);g.globalAlpha*=o;f();g.restore()}
 function light(x,y,R,c){if(R<=0)return;let l=g.createRadialGradient(x,y,0,x,y,R);l.addColorStop(0,c);l.addColorStop(1,'#35111700');g.fillStyle=l;g.fillRect(x-R,y-R,R*2,R*2)}
 function ring(R,c,w){g.beginPath();g.arc(0,0,R,0,T);g.strokeStyle=c;g.lineWidth=w;g.stroke()}
 function glyph(R){
 g.save();g.scale(R*1.52/1722,-R*1.52/1722);g.translate(-800.0,-309.0);g.lineJoin='round';
 g.strokeStyle='#1d1015';g.lineWidth=104;g.stroke(kama);
 g.strokeStyle='#a95812';g.lineWidth=37;g.stroke(kama);
 let grad=g.createLinearGradient(0,626,0,-8);grad.addColorStop(0,'#fffbd5');grad.addColorStop(.31,'#ffd767');grad.addColorStop(.61,'#ffae2d');grad.addColorStop(1,'#fff3aa');
 g.fillStyle=grad;g.fill(kama);g.restore()
 }
 function lotus(x,y,R,q,open,opacity){
 at(x,y,q,R/100,opacity,()=>{
 for(let layer=0;layer<2;layer++){
 for(let j=0;j<12;j++)at(0,0,j*PI/6+layer*PI/12,1,1,()=>{
 const L=(layer?67:95)*open+9,w=18*open;
 g.beginPath();g.moveTo(0,-26);g.bezierCurveTo(-w,-46,-w,-L*.8,0,-L);g.bezierCurveTo(w,-L*.8,w,-46,0,-26);
 g.fillStyle=layer?'#540f1bab':'#27171c99';g.fill();g.strokeStyle=layer?gold:'#ff6040';g.lineWidth=1.1;g.stroke();
 g.beginPath();g.moveTo(0,-36);g.lineTo(0,-L+8);g.strokeStyle=lav;g.stroke()
 })}
 ring(37,lav,2);ring(40,gold,.8);ring(99*open,lav,.6)
 })
 }
 g.save();g.globalAlpha*=fade*s(0,.08);g.fillStyle='#100c1098';g.fillRect(0,0,W,H);
 light(bx,by,r*4,'#d31c238a');light(ax,ay,h*4*s(.44,.8),'#ff604083');

 function orb(x,y,R,alpha){
 at(x,y,0,R,alpha,()=>{
 g.globalCompositeOperation='lighter';
 const l=g.createRadialGradient(0,0,0,0,0,3.1);
 for(const [k,c] of [[0,'#ffdbc0'],[.17,'#ffdbc0'],[.29,'#ff6739'],[.34,'#a41120'],[.52,'#770e1c80'],[1,'#35111700']])l.addColorStop(k,c);
 g.fillStyle=l;g.fillRect(-3.1,-3.1,6.2,6.2);ring(1,'#ff997699',.065)
 })
 }
 const seize=s(.29,.413),release=s(.52,.66);
 lotus(bx,by,r*2.94,p*1.7,.45+.55*s(.07,.26),.78*(1-release));
 at(bx,by,0,1,1-release,()=>{ring(r*(2.18-seize*1.35),lav,2);ring(r*(2.26-seize*1.35),gold,1)});
 for(let i=0;i<12;i++){
 for(let j=5;j>=0;j--){
 let q=p-j*.005,u=cl((q-i*.009)/.177),z=u*u*(3-2*u),v=cl((q-.29)/.123),pull=v*v*(3-2*v);
 let angle=i*T/12+q*4.1+pull*1.06,R=r*2.24*(1-pull);
 let x=ax+(bx+cos(angle)*R-ax)*z,y=ay+(by+sin(angle)*R-ay)*z-sin(PI*z)*r*(1.5+i%3*.39)*(i%2?1:-.63);
 orb(x,y,r*(j?.135:.218)*(.65+.35*z),cl(u*6)*(1-s(.399,.422))*(j?(6-j)*.044:1))
 }}
 const burst=s(.403,.445)*(1-s(.536,.584));
 at(bx,by,0,1,pulse(.377,.413,.47),()=>{light(0,0,r*2.7,'#ffdbc0ed');ring(r*(.1+2.4*s(.396,.47)),lav,3)});
 at(bx,by,0,burst*(1+.12*pulse(.409,.44,.49)),1,()=>{light(0,0,r*2,'#ffdbc0ed');glyph(r*2.25)});
 lotus(ax,ay,h*3.15,-p*1.5,(.45+.55*s(.64,.87)),s(.64,.78));
 const dx=ax-bx,dy=ay-by,D=max(1,Math.hypot(dx,dy));
 function point(u,k){
 let m=sin(PI*u)*r*(k*1.7+.47*sin(u*T-p*9+k));
 return [bx+dx*u-dy*m/D,by+dy*u+dx*m/D]
 }
 for(let k of [-1,0,1]){
 let t=cl((p-.582-.022*k)/.274),end=cl((p-.696-.022*k)/.263);
 if(t>end){
 for(let j=0;j<3;j++){
 g.beginPath();
 for(let side of [1,-1])for(let i=0;i<=42;i++){
 let u=side===1?i/42:1-i/42,v=end+u*(t-end),[x,y]=point(v,k),w=side*r*[.26,.15,.04][j]*sin(PI*u);
 g.lineTo(x-dy*w/D,y+dx*w/D)}
 g.fillStyle=['#351117','#f33629',k?lav:gold][j];g.fill()
 }
 let [x,y]=point(t,k);orb(x,y,r*.32,s(.556,.58)*(1-s(.877,.918)))
 }}
 for(let i=0;i<60;i++){
 let u=cl((p-.568-(i%13)*.009)/.274);if(u<=0||u>=1)continue;
 let [x,y]=point(u,sin(i*77)*1.7);
 at(x,y+sin(i*22)*12,PI/4,(1+i%4)*sin(u*PI),1,()=>{g.fillStyle=i%3?lav:gold;g.fillRect(-.7,-.7,1.4,1.4)})
 }
 at(ax,ay,0,1,pulse(.8,.877,.99),()=>{
 light(0,0,h*2,'#fff3d1');ring(h*(1+2*s(.71,.96)),gold,2)
 })
 g.restore()
}
const tau=2*Math.PI,{cos,sin,PI}=Math,cl=x=>Math.min(1,Math.max(0,x)),rnd=n=>(Math.sin(n*31+77)*88888%1+1)%1;
const black='#100c10',gold='#eeba69',white='#ffdbc0',red='#f33629';

function render(g,id,p,A,B,x){
 const S=(a,b)=>{let u=cl((p-a)/(b-a));return u*u*(3-2*u)},pulse=(a,b,c)=>S(a,b)*(1-S(b,c));
 function tr(x,y,a,s,f,o=1){if(o<=0||s<=0)return;g.save();g.translate(x,y);g.rotate(a);g.scale(s,s);g.globalAlpha*=o;f();g.restore()}
 function fill(c){g.fillStyle=c;g.fill()}
 function box(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 function path(c,d){g.fillStyle=c;g.fill(new Path2D(d))}
 function arc(x,y,r,c,w=0,a=0,b=tau){g.beginPath();g.arc(x,y,r,a,b);if(w){g.strokeStyle=c;g.lineWidth=w;g.stroke()}else fill(c)}
 function grad(y,h,...c){let l=g.createLinearGradient(0,y,0,h);c.forEach((v,i)=>l.addColorStop(i/(c.length-1),v));return l}
 function glow(x,y,r,c){if(r<=0)return;let l=g.createRadialGradient(x,y,0,x,y,r);l.addColorStop(0,c);l.addColorStop(1,'#f3362900');box(x-r,y-r,2*r,2*r,l)}
 function pollen(t,n=65){for(let j=0;j<n;j++){let u=(t*(.5+rnd(j))+rnd(j+4))%1;tr(1000*rnd(j+7)+47*sin(u*4+j),555-600*u,j+u*7,1+3*rnd(j+1),()=>box(-1,-1,2,2,j%3?gold:white),sin(PI*u))}}
 function flash(x,y,u,c=gold){if(u<=0||u>=1)return;tr(x,y,0,1,()=>{
 glow(0,0,168,'#ff6341ed');arc(0,0,120*u,c,3);
 for(let i=0;i<32;i++)tr(0,0,i*2.4,1,()=>{let l=(65+rnd(i)*169)*Math.sqrt(u);path(i%3?c:white,'M'+l+' 0 l'+(32+45*rnd(i))+' -3 -58 8Z')})
 },1-u)}
 function crest(x,y,r,c){tr(x,y,0,r/48,()=>{arc(0,0,45,c,3);for(let i=0;i<5;i++)tr(0,0,i*tau/5,1,()=>path(c,'M0 -7Q-26 -29 -5 -38L0 -32L5 -38Q26 -29 0 -7Z'));arc(0,0,6,c)})}

 const unit=(x,y,me)=>mug(me?WHO:TO,x,y,51);
 if(id===3){
 const a=A,b=B,px=v=>v[0],py=v=>v[1],d=Math.atan2(b[1]-a[1],b[0]-a[0]),D=Math.hypot(b[0]-a[0],b[1]-a[1]),n=x.steps||Math.max(1,Math.round(D/(100*a[2]))),vx=Math.cos(d),vy=Math.sin(d);
  const release=S(.32,.605),q=release**1.62,jolt=pulse(.592,.625,.705),recoil=pulse(.18,.32,.45),u=(n-1)*q+(.19*jolt-.12*recoil),hx=px(a)+u*D/n*vx,hy=py(a)+u*D/n*vy;

 const img=Fx.tools.picOf('maou')?.im;
  function lord(x,y,z,dir,lean){
 tr(x,y,0,z,()=>{
 g.scale(dir,1);
 path('#100c10','M-41 30L-92 73L-139 158H143L93 65L40 27Z');
 for(let j=0;j<4;j++){
 let h=62+j*18;path('#27171c','M-90 '+h+'l78 8 -4 19 -100 -7Z');box(-94,h,73,3,gold);
 path('#540f1b','M20 '+h+'l70 -8 25 21 -95 8Z');box(19,h,77,3,red)
 }
 crest(-45,113,21,gold);
 tr(lean*17,lean*8,lean*.16,1,()=>{
 g.save();g.scale(-1,1);arc(0,0,82,black);g.clip();if(img)g.drawImage(img,-83,-83,166,166);else mug(WHO,0,0,80);g.restore()
 })
 })
 }

 g.save();g.translate(a[0],a[1]);const zoom=Math.max(.28,a[2]*1.45);g.scale(zoom,zoom);g.translate(-a[0],-a[1]);
 const X=a[0]+(hx-a[0])/zoom,Y=a[1]+(hy-a[1])/zoom;
 Fx.tools.hide(0,1);
  tr(px(a),py(a),d,1,()=>{
 let L=D/zoom*(n-1)/n*q;
 for(let j=0;j<36;j++){
 let Y=76*rnd(j)-38,X=L*rnd(j+67);box(X,Y,(L-X)*.95,1+rnd(j+7)*4,[red,gold,black,'#a41120'][j%4])
 }
 path('#f33629','M0 0L'+L+' -19V19Z');box(0,-3,L,6,white)
 },S(.31,.53)*(1-S(.602,.83)));
 const transform=S(.12,.29)*(1-S(.7,.85));
 glow(X,Y,86*transform,'#f33629b0');
 tr(X,Y,0,.59,()=>unit(0,0,true),1-transform);
 tr(X,Y,0,.49,()=>{
 const drive=S(.3,.49)*(1-S(.62,.8));
 tr(0,0,d,1,()=>{
 for(let j=0;j<4;j++)path(j%2?red:black,'M-23 '+(j*19-24)+'l'+(-85-85*q-30*sin(73*p+j))+' '+(j*23-45)+' 68 28 -39 6 121 14Z')
 });
 tr(0,0,d,1,()=>{
 path('#770e1c','M28 -17Q-55 -67 -183 -37L-136 -22L-208 13L-87 2L-148 47L-19 19Z');
 path(gold,'M-41 -30L-160 -37L-85 -39Z');
 },drive);
 tr(0,0,(vx<0?-1:1)*.48*drive,.81,()=>{
 const facing=vx<0?-1:1;
 tr(0,0,0,1,()=>{
 g.scale(facing,1);
 path(black,'M-42 48L-32 95L-101 115L-103 138L-7 119L8 77L49 99L18 149L61 143L68 102L70 77L32 46Z');
 path(gold,'M-85 111L-34 98L-62 112ZM47 120L64 101L56 120Z')
 });
 g.save();g.beginPath();g.rect(-120,-140,240,221);g.clip();lord(0,-50,.96,facing,recoil+drive);g.restore()
 });
 tr(0,0,d-.83*recoil,1,()=>{box(-79,14,163,10,black);box(-79,16,163,3,gold);path(white,'M50 11L146 0L74 23H49Z');box(47,5,6,26,gold)})
 },transform);
 if(p>.595)tr((px(a)+(px(b)-px(a))/zoom),(py(a)+(py(b)-py(a))/zoom),0,.45+.09*n,()=>flash(0,0,cl((p-.595)/.251)));
 if(p>.601)tr((px(a)+(px(b)-px(a))/zoom),(py(a)+(py(b)-py(a))/zoom),d-.44,1,()=>{path(red,'M-174 -5L139 0L-43 9Z');box(-129,-1,231,3,white)},1-S(.625,.76));

 g.restore();return
 }
 if(id===5)return hiei(g,W,H,B,p);
 if(id===6)return desire(g,A,B,p);
 g.save();g.scale(W/960,H/540);
  const fade=id===2?S(0,.026)*(1-S(.962,1)):S(0,.085)*(1-S(.89,1));
 tr(0,0,0,1,()=>{
 box(0,0,960,540,'#100c10c9');
 if(id===0){
 box(0,0,960,540,grad(0,540,'#1d1015','#a41120','#540f1b','#100c10'));
 arc(700,221,154,'#f33629');crest(700,221,135,'#ff6544');
 for(let i=0;i<14;i++)tr(i*84,177+rnd(i)*95,-.14+sin(p*8+i)*.04,.6+rnd(i),()=>{box(-3,-112,6,465,black);box(0,-105,55,149,'#351117');crest(28,-70,21,'#d31c23')});
 for(let i=0;i<35;i++)arc(i*30,460+rnd(i)*60,113,black);
 unit(736,270,false);
 for(let k=0;k<3;k++){
 let start=.235+k*.228,q=S(start,start+.085),kick=pulse(start,start+.023,start+.111);
 for(let j=-1;j<=1;j++){
 let x=304+58*k-135*(1-S(.01+k*.072,.16+k*.072))-kick*29,y=137+k*134+j*30;
 tr(x,y,Math.atan2(270-y,736-x)-kick*.05,1,()=>{
 box(-570,-10,573,20,black);box(-565,-6,563,12,'#53505a');box(-565,-6,563,3,'#bda78f');
 path('#770e1c','M-570 2H-46L-52 11L-253 17L-570 36Z');
 for(let v of [-11,-75,-156,-245]){box(v,-10,7,22,gold);box(v,1,7,8,'#ac5628')}
 if(q>0&&q<1){let d=q*Math.hypot(736-x,270-y);glow(0,0,107,'#ff6741');path(gold,'M0 0L73 -23L43 -6L'+d+' 0L67 6L83 18Z');box(d*.56,-2,d*.44,4,white)}
 });
 }
 flash(736,270,cl((p-start-.074)/.18));
 for(let j=0;j<11;j++){let v=S(start,start+.32);tr(292+k*58+j*14+v*107,136+k*134+sin(j*7)*40-v*87,0,1,()=>arc(0,0,14+39*v,'#ffdcaf'),.22*sin(PI*v))}
 }
 pollen(p)
 }
 if(id===1){
 let q=S(.42,.51),cut=S(.49,.55);
 tr(0,0,0,1,()=>{arc(736,270,187,'#a41120');arc(736,270,193,gold,1);crest(736,270,149,'#d31c23')},1-cut);
 tr(736,270,-.54,1,()=>{
 for(let i=-1;i<=1;i+=2)tr(i*cut*63,i*cut*41,i*cut*.08,1,()=>{g.beginPath();g.rect(-180,i<0?-180:0,360,180);g.clip();unit(0,0,false);for(let j=-1;j<=1;j++){box(j*92-8,-156,16,312,'#770e1c');box(j*92-8,-156,3,312,gold)}box(-156,i*109-5,312,10,'#a15033')},1-S(.61,.87));
 tr(-442+S(.07,.41)*144,-181+q*215,.05-q*.06,1,()=>{
 path(grad(-25,16,'#fffdea','#77778a','#f8ece0'),'M0 -20Q275 -4 478 -34Q455 -8 425 -6Q240 14 0 8Z');
 path(white,'M0 4Q288 12 455 -20Q394 12 0 9Z');
 box(-270,-18,270,30,black);for(let j=0;j<11;j++)tr(-25-j*21,-3,PI/4,1,()=>box(-6,-6,12,12,gold));box(-12,-44,17,81,gold);
 glow(450*S(.12,.4),-7,89,'#ffe07ecf')
 },1-S(.51,.57));
 tr(0,0,0,1,()=>{box(-1200,-9,1800,18,red);box(-1200,-3,1800,6,white)},pulse(.45,.5,.75))
 });
 flash(736,270,cl((p-.49)/.39));pollen(p*.53,32)
 }

  if(id===2){
 const t=p*1.8,step=(a,b)=>S(a/1.8,b/1.8);
 function label(str,x,y,size,c=white){g.fillStyle=c;g.textAlign='center';g.textBaseline='middle';g.font='bold '+size+'px "Noto Serif CJK SC","Songti SC",serif';g.fillText(str,x,y)}
 function stamp(x,y,s,angle=0){tr(x,y,angle,s,()=>{
 box(-147,-147,294,294,'#351117');g.strokeStyle='#f33629';g.lineWidth=10;g.strokeRect(-142,-142,284,284);g.lineWidth=2;g.strokeStyle=gold;g.strokeRect(-131,-131,262,262);
 for(let j=0;j<4;j++)tr(j<2?63:-63,j%2?62:-62,0,.117,()=>{g.scale(1,-1);g.translate(-500,-380);g.fillStyle=t<1.31?gold:'#f33629';g.fill(seals[j])},step(.14+j*.12,.33+j*.12))
 })}

 const fold=step(1.27,1.84);
 box(0,0,960,540,grad(0,540,'#100c10','#540f1b','#d31c23','#1d1015',black));
 arc(480,236,183,'#f33629');
 for(let i=0;i<32;i++){let x=i*34-30,y=288+42*sin(i*3);path('#351117','M'+x+' '+y+'l84 72h-192Z')}
 for(let side of [-1,1])for(let i=0;i<7;i++)tr(480+side*(495-i*55),360-i*6,side*(.13-i*.015),1-.077*i,()=>{
 box(-3,-316,6,480,black);box(-44,-300,88,191,i%2?'#351117':'#770e1c');crest(0,-243,32,gold);box(-40,-133,80,3,gold)
 })
 for(let j=0;j<79;j++){let x=j*13,y=392+22*sin(j*5);arc(x,y,21,black);box(x-15,y,33,156,black);tr(x,y,j%2?.18:-.13,1,()=>{box(0,-98,3,151,black);path(black,'M-3 -93L1 -122L6 -93Z')})}
 pollen(p*1.6,102);
 if(fold<1){
 tr(480,250,-.11*(1-fold),1+step(.91,1.28)*.15+fold*3,()=>{stamp(0,0,.92)},1-fold);
 label('领  域  展  开',480,63,31);label('天  下  布  武',480,451,36,gold);
 }

 }
 },fade);g.restore()
}
def('azuchiGuns',2400,.31,(a,b,p,x)=>render(g,0,p,a,b,x));def('azuchiEdge',2050,.5,(a,b,p,x)=>render(g,1,p,a,b,x));def('tenkaSeal',1550,.72,(a,b,p,x)=>render(g,2,p,a,b,x));
def('azuchiRush',2100,.605,(a,b,p,x)=>render(g,3,p,a,b,x));def('azuchiPeak',3200,3.25/5.25,(a,b,p,x)=>render(g,5,p,a,b,x));def('azuchiDesire',3000,.445,(a,b,p,x)=>render(g,6,p,a,b,x));
  })();
  for(const id of ['天下布武','maou'])den(id,()=>{sky([0,'#180b12'],[.6,'#7b1418'],[1,'#100b10']);g.fillStyle='#f33629';g.beginPath();g.arc(W*.5,H*.28,Math.min(W,H)*.2,0,TAU);g.fill();
    for(const side of [-1,1])for(let i=0;i<6;i++){g.save();g.translate(W*(.5+side*(.47-i*.06)),H*(.13+i*.052));g.rotate(side*.12);g.scale(W/960,H/540);g.fillStyle='#120d12';g.fillRect(-3,-15,6,420);g.fillStyle=i%2?'#230c13':'#670e19';g.fillRect(-29,0,58,144);g.strokeStyle='#eeba69';g.lineWidth=3;g.beginPath();g.arc(0,41,20,0,TAU);g.stroke();g.restore()}
    land(H*.68,'#381419','#110b10');lanes(H*.68,'rgba(252,175,86,.24)')},(t,q)=>float(36,t,q,.22,(x,y,i,u)=>{g.fillStyle=i%3?'#ff5230':'#f9bf6b';g.fillRect(x+sin(i+t)*12,y,3,3)}));
});
