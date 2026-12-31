// 十种影法术的召唤和影子
ArtFx.add('shadow', K => {
  const { TAU, out, lerp, rng, seg, poly, star, ring, line, fork, jolt, white, spin, beast, tape, splat, rays, puff, night, aim, pool, RIM, hasFace, sin, sign, raw, back, veil, oval, blade, mo } = K; let g, W, H; K.live(v => ({ g, W, H } = v));
  raw({
    // 阴影沿脚下的曲线流动。收回沿原路逆行，只在落点附近显出术式色。
    shadowGate(a,b,p,c,z,s,info={}) {
      const {id,back,delay=0,side:dir=1}=info;
      if(p<=delay)return;
      const t=back?1-p:seg(p,delay,1),R=rng(s),ink='#060813',rim='#97d5d1';
      const r=Math.max(13,b[2]*52),x=b[0],y=b[1]+.81*r,ax=a[0],ay=a[1]+a[2]*40;
      const dx=x-ax,dy=y-ay,d=Math.hypot(dx,dy)||1;
      const grow=out(seg(t,0,.34)),open=out(seg(t,.18,.46))*(1-seg(t,.62,.97)**2);
      g.save();g.lineJoin='round';g.lineCap='round';
      // 三道不规则的墨痕，前端汇合，尾端向落点收束
      if(t<.64){
        g.globalAlpha=1-seg(t,.34,.64);
        for(let j=-1;j<=1;j++){
          const edge=[],other=[];
          for(let k=0;k<=20;k++){
            const v=k/20,q=grow*lerp(seg(t,.29,.64),1,v),sin=Math.sin(q*Math.PI);
            const bend=r*sin*(dir*.16+j*.17+.06*Math.sin(9*q+j)+.035*R());
            const X=ax+dx*q-dy/d*bend,Y=ay+dy*q+dx/d*bend;
            const w=r*(j?.044:.15)*(.36+Math.sin(Math.PI*v)+R()*.26)*grow;
            edge.push([X+w*dy/d,Y-w*dx/d]);other.unshift([X-w*dy/d,Y+w*dx/d]);
          }
          poly(edge.concat(other),ink);if(j===dir)line(edge,rim,.8)
        }
      }
      g.restore();
      if(open<=0)return;
      g.translate(x,y);g.scale(r,r);
      const oval=(X,Y,w,h,paint,rot=0)=>{g.beginPath();g.ellipse(X,Y,w,h,rot,0,TAU);g.fillStyle=paint;g.fill()};
      const ring=(X,Y,w,h,paint,n=.04,start=0,end=TAU)=>{
        g.beginPath();g.ellipse(X,Y,w,h,0,start,end);g.strokeStyle=paint;g.lineWidth=n;g.stroke()
      };
      const burst=seg(t,.31,.90),lift=Math.sin(burst*Math.PI);
      const heavy=['k_elephant','k_ox','mahoraga'].includes(id);
      g.save();g.scale(open*(heavy?1.4:1.19),open*.39);
      const P=[];
      for(let i=0;i<80;i++){
        const th=TAU*i/80,rad=.97+.052*Math.sin(th*7-t*10)+.045*Math.cos(th*11+t*9)+R()*.08;
        P.push([Math.cos(th)*rad,Math.sin(th)*rad])
      }
      poly(P,ink,rim,.038);
      for(let j=0;j<4;j++)ring(0,0,.92-j*.12,.82-j*.12,j%2?'#47637a':c,.034,t*6+j*1.73,t*6+j*1.73+.83);
      g.restore();
      for(let j=0;j<24;j++){
        const sign=j%2?1:-1,u=seg(t,.21+R()*.21,.68+R()*.25);
        const X=sign*(.35+R()*.67+u*.53),Y=-Math.sin(u*Math.PI)*(.21+R()**2*1.45);
        const w=Math.sin(u*Math.PI)*(.02+.042*R());
        if(w>.001)oval(X,Y,w,w*2.3,j%5?ink:rim,sign*(.26+u*.6))
      }
      if(lift>0){
        for(let j=0;j<10;j++){
          const sign=j%2?1:-1,X=sign*(.35+R()*.65),h=lift*(.4+R()*1.25);
          poly([[X-.18,0],[X-.1,-h*.4],[X+sign*.23,-h],[X+.13,-h*.32],[X+.17,0]],ink)
        }
      }
      const u=seg(t,.42,.97),v=out(u),alpha=Math.sin(u*Math.PI);
      if(!alpha)return;
      g.globalAlpha=alpha;
      g.translate(0,-.76);
      // 每种式神的形状只占头像外围，不挡中央。
      if(id==='mahoraga'){
        g.rotate(v*Math.PI/4);ring(0,0,1.23,1.23,c,.095);
        for(let i=0;i<8;i++){g.rotate(TAU/8);line([[0,.87],[0,1.43]],c,.08);oval(0,1.43,.145,.145,ink);ring(0,1.43,.145,.145,c,.063)}
      }else if(id==='k_hare'){
        for(let j=-2;j<=2;j++){
          const X=j*.71*v,Y=.83-alpha*(1.52+R()*.72);
          oval(X,Y,.17,.15,c);for(const m of [-1,1])oval(X+m*.09,Y-.22,.054,.19,c,m*.26)
        }
      }else if(id==='k_deer'){
        for(const m of [-1,1]){
          const pts=[[m*.65,-.24],[m*1.16,-.84],[m*1.2,-1.46],[m*.99,-1.93]];
          line(pts,c,.083);line([pts[1],[m*1.65,-1.27],[m*1.75,-1.65]],c,.06);
          line([pts[2],[m*.75,-1.22],[m*.62,-1.48]],c,.048)
        }
        ring(0,0,1.42*v,1.42*v,c,.027)
      }else if(id==='k_ox'){
        for(const m of [-1,1]){
          g.save();g.scale(m,1);g.beginPath();g.moveTo(.58,-.19);g.quadraticCurveTo(1.9,-.2,1.73,-1.47*v);g.quadraticCurveTo(1.39,-.55,.56,-.66);g.fillStyle=c;g.fill();g.restore()
        }
        ring(0,.75,1.9*v,.37*v,c,.057)
      }else if(id==='k_nue'){
        for(const m of [-1,1])for(let j=0;j<3;j++){
          const X=m*(1.55+R()*.37)*v,Y=-1.56+j*.61;
          const bolt=[[m*.52,.1],[X*.8,Y*.67],[X*.58,Y*.72],[X,Y]];
          line(bolt,ink,.135);line(bolt,c,.071);line(bolt,'#fffce5',.024)
        }
      }else if(id==='k_dog'){
        for(const m of [-1,1]){
          g.save();g.scale(m,1);g.translate(.76+.25*(1-v),0);
          for(let i=0;i<3;i++){
            const q=i*.29;
            poly([[q,-1.12+q],[q+.26,-.92+q],[q-.12,.14+q*.57],[q+.03,-.54+q]],dir===1?'#f9f4dd':ink,c,.036)
          }
          g.restore()
        }
      }else if(id==='k_elephant'||id==='k_toad'){
        if(heavy)for(const m of [-1,1]){
          g.save();g.scale(m,1);g.translate(.12*v,.2);g.scale(1,alpha);
          g.beginPath();g.moveTo(.34,.68);g.quadraticCurveTo(1.42,.16,1.12,-1.45);
          g.quadraticCurveTo(1.7,-1.14,1.54,-.48);g.lineTo(1.91,-.91);
          g.quadraticCurveTo(1.8,.45,.34,.68);g.fillStyle='#2485c8';g.fill();
          g.strokeStyle='#bfefff';g.lineWidth=.066;g.stroke();g.restore()
        }
        for(let j=0;j<3;j++)ring(0,.77,(1.95-j*.34)*v,(.6-j*.11)*v,c,.074-j*.015);
        for(let j=0;j<14;j++){
          const X=(j%2?1:-1)*(.71+v*R()),Y=.7-alpha*(.47+R()*(heavy?1.67:.65));
          ring(X,Y,.035+R()*.071,.098,c,.031)
        }
      }else if(id==='k_orochi'){
        for(let j=0;j<4;j++)ring(0,.73-j*.54*v,1.3-j*.115,.49,c,.1,v*7+j*2,v*7+j*2+4.4)
      }else{
        const tiger=id==='k_tiger';g.globalAlpha*=.74;
        for(let j=-1;j<=1;j++){
          const X=j*.32,blade=[[X-dir*(.62+v*.66),.95],[X+dir*.41,-.72],[X+dir*1.22,-1.42],[X+dir*.25,-.23]];
          poly(blade,c,ink,.045)
        }
        if(tiger)for(let m of [-1,1])ring(0,0,1.27,1.27,c,.08,m*1.57,m*1.57+1.24)
      }
    },
    // 影中突袭：对手脚下摊开一片影子，一把黑刃捅上来
    spike(a, b, p, c, z, s) {
      const al = 1 - seg(p, .74, 1), gy = b[1] + 58 * b[2], w = b[2], q = out(seg(p, .18, .3)), dn = seg(p, .62, .8); pool(b[0], gy, 88 * w * out(seg(p, 0, .18)) * (1 - .6 * seg(p, .8, 1)), al);
      const blade = (x, h, m, tilt) => { if (h <= 2) return; const tip = [x + tilt * h, gy - h], k = [x + tilt * h * .55, gy - h * .55]; poly([[x - m, gy], [k[0] - m * .8, k[1]], tip, [k[0] + m * .8, k[1]], [x + m, gy]], '#120C22', '#000', 9); poly([[x - m, gy], [k[0] - m * .8, k[1]], tip, [x, gy]], '#4A4080'); line([[x, gy], tip], '#D9D2F2', 2); };
      const R = rng(s); for (let i = 0; i < 6; i++) { const o = (i - 2.5) * 25 * w, t = out(seg(p, .22 + R() * .08, .36)) * (1 - dn); blade(b[0] + o, (52 + R() * 34) * w * t, 6 * w, o / 320); } blade(b[0], 152 * w * q * (1 - dn), 13 * w, .03);
      const u = seg(p, .24, .95); splat(b[0], b[1] - 8 * w, 100 * w, u, '#FF2A2A', s, 13); rays(b[0], b[1], 104 * w, seg(p, .24, .7), '#D9D2F2', s, 10);
    },
    // 影缚：影子里伸出来好几条手臂，从四周卷住对手
    grasp(a, b, p, c, z, s) {
      const w = b[2], gy = b[1] + 58 * w, al = 1 - seg(p, .84, 1), R = rng(s); pool(b[0], gy, 92 * w * out(seg(p, 0, .2)), al); g.globalAlpha = al;
      for (let i = 0; i < 7; i++) { const m = i % 2 ? 1 : -1, bx = b[0] + m * (74 - i * 8) * w, t = out(seg(p, .1 + i * .035, .4 + i * .035)), wrap = seg(p, .36, .56), N = 16, top = 84 - i * 13, P = []; for (let j = 0; j <= N * t; j++) { const k = j / N, X = bx + m * Math.sin(k * 3.1) * 22 * w * (1 - .8 * wrap) - m * k ** 1.7 * (92 - i * 6) * w * (.45 + .55 * wrap), Y = gy - Math.sin(k * 1.9) * (top + 26) * w + k ** 3 * 14 * w + Math.sin(p * 20 + i + k * 5) * 2; P.push([X, Y]); } tape(P, 15 * w, 3, '#120C22', '#6E62B0', 2); } g.globalAlpha = 1;
      const u = seg(p, .56, 1); if (u > 0) for (let i = 0; i < 2; i++) ring(b[0], b[1], (92 - 34 * out(u * 1.4 - i * .2)) * w, 5 * (1 - u), '#8E86B8', 1 - u);
    },
    // 不知井底：一群带翅膀的虾蟆围上来，舌头一起缠住，再顺着舌头放电
    well(a, b, p, c, z, s) {
      const n = 6, w = b[2], R = rng(s), t = out(seg(p, 0, .24)), k = out(seg(p, .22 , .34)) * (1 - seg(p, .76, .84)), off = seg(p, .8, 1), Y = '#FFE36B', fr = Math.floor(p * 26), F = Array.from({ length: n }, (_, i) => { const an = Math.PI * (1.04 + .92 * i / (n - 1)) + (R() - .5) * .16, e = spin(b[0], b[1] + 14 * w, (112 + 14 * (i % 2)) * w, an), X = Math.min(W - 24, Math.max(24, e[0])), y = Math.max(30, e[1]), f = Math.sin(p * 40 + i * 1.7); return [lerp(a[0], X, t) + off * (X - b[0]) * .9, lerp(a[1], y, t) + f * 3 - off * 60, f]; });
      night(.3 * k); F.forEach(([x, y], i) => { if (k <= 0) return; const e = [lerp(x, b[0] + (i - 2.5) * 7 * w, k), lerp(y + 5, b[1], k)], m = [(x + e[0]) / 2 + (i - 2.5) * 5, (y + e[1]) / 2 + 12 * (1 - seg(p, .36, .44))], P = Array.from({ length: 9 }, (_, j) => { const u = j / 8; return [(1 - u) ** 2 * x + 2 * u * (1 - u) * m[0] + u * u * e[0], (1 - u) ** 2 * (y + 5) + 2 * u * (1 - u) * m[1] + u * u * e[1]]; }); tape(P, 5 * w, 7 * w, '#FF6F91', '', 1); if (p > .44 && p < .78) jolt(fork([x, y + 5], e, s + i * 13 + fr * 5, 20, 6), Y, .55); });
      if (k > 0) for (let i = 0; i < 3; i++) for (const [l, f] of [[14, '#000'], [9, '#FF6F91'], [2, '#FFC6D4']]) { g.globalAlpha = k; g.beginPath(); g.ellipse(b[0], b[1] + (i - 1) * 20 * w, 50 * w, 12 * w, i % 2 ? .2 : -.2, 0, Math.PI); g.strokeStyle = f; g.lineWidth = l * w; g.lineCap = 'round'; g.stroke(); } g.globalAlpha = 1;
      F.forEach(([x, y, f], i) => beast(hasFace('k_well') ? 'k_well' : 'k_toad', x, y, 30 * w * (.5 + .5 * t), { wing: !hasFace('k_well'), flap: f, rim: i % 2 ? Y : '#FF8FB0', eye: Y, al: 1 - off })); if (p > .44 && p < .8) for (let i = 0; i < 5; i++) jolt(fork(spin(b[0], b[1], 30 * w, i * 1.26 + fr), spin(b[0], b[1], 80 * w, i * 1.26 + fr + .4), s + i * 7 + fr, 24, 5), Y, .8 * (1 - seg(p, .5, .8))); white(p > .44 && p < .475 ? .4 : 0); rays(b[0], b[1], 118 * w, seg(p, .46, .95), Y, s, 14);
    },
    // 鵺和虾蟆的影子叠在一起，散开就是一群长翅膀的虾蟆
    wellup(a, b, p, c, z, s) {
      const M = [W / 2, H * .44], r = Math.min(72, W * .19), t = seg(p, .06, .24), q = seg(p, .3, .5) ** 2, al = 1 - seg(p, .52, .56), o = r * 1.5 * (1 - q), fl = Math.sin(p * 46), gy = M[1] + r * 1.1; night(.62 * Math.min(1, p * 8) * (1 - seg(p, .8, 1)));
      pool(M[0] - o, gy, r * 1.05 * out(seg(p, 0, .12)), al); pool(M[0] + o, gy, r * 1.05 * out(seg(p, 0, .12)), al); if (al > 0) { const rise = out(t), y = lerp(gy, M[1], rise); beast('k_toad', M[0] + o, y, r, { h: rise, w: 1.25 - .25 * rise, rim: RIM.k_toad, eye: '#FF8FB0', al }); beast('k_nue', M[0] - o, y - 8 * rise, r, { h: rise, w: (1.25 - .25 * rise) * (1 + .1 * fl), rim: RIM.k_nue, al: al * (1 - .4 * q) }); if (q > 0) for (let i = 0; i < 6; i++) tape([[M[0] - o, M[1] + (i - 2.5) * 13], [M[0], M[1] + (i - 2.5) * 6 + Math.sin(p * 40 + i) * 8], [M[0] + o, M[1] + (i - 2.5) * 13]], 3, 3, i % 2 ? RIM.k_nue : RIM.k_toad, '', 1); }
      white(p > .5 && p < .54 ? .75 : 0); const u = seg(p, .51, .8); rays(M[0], M[1], r * 2.3, u, RIM.k_nue, s, 18); splat(M[0], M[1], r * 2, u, '#5B4FA8', s, 18);
      const R = rng(s); if (p > .52) for (let i = 0; i < 9; i++) { const an = i / 9 * TAU + R(), e = out(seg(p, .52, .68)), g2 = seg(p, .68 + i * .008, .9 + i * .008) ** 1.6, S = spin(M[0], M[1], r * (1.1 + R() * .7) * e, an + e * .8), x = lerp(S[0], b[0], g2), y = lerp(S[1], b[1], g2) - Math.sin(g2 * Math.PI) * 26; if (g2 < 1) beast(hasFace('k_well') ? 'k_well' : 'k_toad', x, y, (24 + R() * 10) * (1 - .4 * g2), { wing: !hasFace('k_well'), flap: Math.sin(p * 60 + i), rim: i % 2 ? RIM.k_nue : RIM.k_toad }); } ring(b[0], b[1], 90 * b[2] * out(seg(p, .88, 1)), 8 * (1 - seg(p, .88, 1)), RIM.k_nue, p > .88 ? 1 - seg(p, .88, 1) : 0);
    },
    // 嵌合兽：挑中的几只各从一滩影子里站起来，被扯着打转，拧成一团，再从里面炸开。x 是材料
    merge(a, b, p, c, z, s, x) {
      const L = (Array.isArray(x) ? x : []).filter(i => RIM[i]), n = L.length || 1, ag = c === 'agito', V = ag ? '#FFE36B' : '#A99BFF', mv = seg(p, .56, .68) ** 1.5, M0 = [W / 2, H * .45], M = [lerp(M0[0], b[0], mv), lerp(M0[1], b[1], mv)], r = Math.min(56, W * .34 / Math.sqrt(n)), rx = Math.min(W * .34, 60 + n * 22), ry = n < 3 ? 0 : H * .19, sp = seg(p, .24, .54), pull = 1 - sp ** 1.7, fr = Math.floor(p * 26);
      night(.7 * Math.min(1, p * 9) * (1 - seg(p, .82, 1)));
      if (sp < 1) { const Q = L.map((id, i) => { const an = (n === 2 ? Math.PI : -Math.PI / 2 - (n % 2 ? 0 : Math.PI / n)) + i / n * TAU + sp * sp * 5, up = out(seg(p, .02 + i * .028, .16 + i * .028)); return { id, an, up, x: M[0] + Math.cos(an) * rx * pull, y: M[1] + Math.sin(an) * (ry || rx * sp * .5) * pull }; }).sort((m, k) => m.y - k.y);
        for (const o of Q) pool(o.x, o.y + r * .92, r * o.up, 1 - sp); if (sp > 0) for (const o of Q) { const P = Array.from({ length: 12 }, (_, j) => { const t = j / 11, an = o.an - t * 1.5 * sp, d = 1 - t; return [M[0] + Math.cos(an) * rx * pull * d, M[1] + Math.sin(an) * (ry || rx * sp * .5) * pull * d]; }); tape(P, 26 * (1 - sp * .4), 9, '#0B0714', RIM[o.id], 1.5); }
        const core = r * .9 * sp; if (core > 1) { g.beginPath(); g.arc(M[0], M[1], core + 5, 0, TAU); g.fillStyle = V; g.fill(); g.beginPath(); g.arc(M[0], M[1], core, 0, TAU); g.fillStyle = '#05030A'; g.fill(); }
        for (const o of Q) beast(o.id, o.x, lerp(o.y + r * .9, o.y, o.up), r * (1 - .45 * sp), { h: o.up, w: 1.3 - .3 * o.up, an: sp * sp * 2.2, d: Math.cos(o.an) > .1 ? -1 : 1, jaw: .4, rim: RIM[o.id], fill: o.id === 'k_hare' ? '#F6F2E6' : '', eye: RIM[o.id] }); }
      else if (p < .69) { const k = r * (.95 + .12 * Math.sin(p * 90)); for (const [m, f, e] of [[1.36, '#000', 0], [1.24, V, 0], [1.1, '#05030A', 2]]) poly(star(M[0], M[1], k * m, 11, s + fr * 3 + e, .74), f); L.forEach((id, i) => { const an = i / n * TAU + p * 26, [ex, ey] = spin(M[0], M[1], k * .45, an); g.beginPath(); g.ellipse(ex, ey, 6, 3.4, an, 0, TAU); g.fillStyle = RIM[id]; g.fill(); }); for (let i = 0; i < 4; i++) jolt(fork(spin(M[0], M[1], k * .8, i * 1.57 + fr), spin(M[0], M[1], k * 1.9, i * 1.57 + fr + .5), s + i * 9 + fr, 26, 5), V, .7); }
      white(p > .68 && p < .715 ? .85 : 0); const u = seg(p, .68, 1); if (u > 0) { const w = b[2]; if (ag && u < .7) for (let i = 0; i < 5; i++) jolt(fork([b[0] + (i - 2) * 42, -20], [b[0] + (i - 2) * 10, b[1] + 20 * w], s + fr * 7 + i * 31, 56, 9), V, (i === 2 ? 1.7 : .8) * (1 - u / .7)); for (let i = 0; i < 3; i++) ring(b[0], b[1], 210 * w * out(u * 1.2 - i * .14), 13 * (1 - u), i % 2 ? '#fff' : V, u * 1.2 > i * .14 ? 1 - u : 0); rays(b[0], b[1], 170 * w, u, V, s, 22); L.forEach((id, i) => splat(b[0], b[1], 150 * w, u, RIM[id] === '#F6F2E6' ? '#5B4FA8' : RIM[id], s + i * 13, 7)); puff(b[0], b[1] + 56 * w, 110 * w, u, '#2A2145', s, 11); }
    },
    // 玉犬·浑：散掉的那只化成白影流过来，绕着活下来的转，里面探出一颗更大的头。a 是散掉的那只
    hun(a, b, p, c, z, s) {
      const w = b[2], R = rng(s), M = [Math.min(W - 80 * w, Math.max(120 * w, b[0] + 26 * w)), b[1] - 8 * w], h = out(seg(p, .4, .56)), jaw = seg(p, .56, .64), al = 1 - seg(p, .86, 1); night(.6 * Math.min(1, p * 7) * al);
      if (p < .56) for (let i = 0; i < 9; i++) { const t = seg(p, i * .018, .4 + i * .016), a0 = R() * TAU, P = []; for (let j = 0; j < 12; j++) { const k = Math.max(0, t - j * .028), e = k ** .8, d = Math.sin(k * Math.PI) * (50 + R() * 6) * w + 40 * w * k * (1 - seg(k, .8, 1)); P.unshift([lerp(a[0], b[0], e) + Math.cos(a0 + k * 7) * d, lerp(a[1], b[1], e) + Math.sin(a0 + k * 7) * d * .8]); } if (t > 0 && t < 1) tape(P, 1, 11 * w, i % 3 ? '#F6F2E6' : '#C9BFF5', '', 1); }
      if (p > .3 && p < .9) for (let i = 0; i < 12; i++) { const an = i / 12 * TAU + p * 2, l = (70 + 24 * Math.sin(p * 30 + i * 2)) * w * seg(p, .3, .45) * al; tape([spin(b[0], b[1], 34 * w, an), spin(b[0], b[1], 34 * w + l * .6, an + .16), spin(b[0], b[1], 34 * w + l, an + .4)], 15 * w, 1, '#0B0714', '#F6F2E6', 1.2); }
      if (h > 0) { const k = Math.sin(p * 90) * 2.4 * jaw * al; beast('k_dog_h', M[0] + k, lerp(M[1] + 40 * w, M[1], h), 82 * w * h * (1 + .08 * Math.sin(jaw * Math.PI)), { d: 1, an: -.1 * jaw, ring: '#FF3B30', iris: '#FF3B30', al }); if (jaw > 0) for (let i = 0; i < 4; i++) { const q = seg(p, .6 + i * .07, .8 + i * .07); if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q; for (const [l, f] of [[12, '#000'], [6, i % 2 ? '#fff' : '#FF3B30']]) { g.beginPath(); g.arc(M[0] + 40 * w, M[1] + 6 * w, (26 + 170 * out(q)) * w, -.62, .62); g.strokeStyle = f; g.lineWidth = l * (1 - q * .5); g.stroke(); } } g.globalAlpha = 1; }
      white(p > .4 && p < .43 ? .6 : 0); splat(b[0], b[1], 130 * w, seg(p, .4, .8), '#F6F2E6', s, 16);
    },
    // 潜影：人沉进自己的影子里，只剩一圈波纹，再从里面冒出来
    sink(a, b, p, c, z, s, x) {
      const w = a[2], gy = a[1] + 52 * w, dn = seg(p, .16, .42) ** 1.6 * (1 - out(seg(p, .68, .84))), al = 1 - seg(p, .88, 1); night(.34 * al * Math.min(1, p * 7));
      g.globalAlpha = al; g.beginPath(); g.arc(a[0], a[1], 55 * w, 0, TAU); g.fillStyle = '#0B0714'; g.fill(); g.globalAlpha = 1; pool(a[0], gy, 92 * w * out(seg(p, 0, .2)), al);
      g.save(); g.beginPath(); g.rect(0, 0, W, gy); g.clip(); beast(x || 'me', a[0], a[1] + 112 * w * dn, 66 * w, { d: 1, al }); g.restore();
      for (let i = 0; i < 4; i++) { const q = seg(p, .3 + i * .1, .62 + i * .1); if (q <= 0 || q >= 1) continue; g.globalAlpha = 1 - q; for (const [l, f] of [[6, '#000'], [3, i % 2 ? '#D9D2F2' : '#6E62B0']]) { g.beginPath(); g.ellipse(a[0], gy, (24 + 84 * q) * w, (6 + 19 * q) * w, 0, 0, TAU); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } } g.globalAlpha = 1; splat(a[0], gy - 6 * w, 80 * w, seg(p, .38, .72), '#2A2148', s, 9); splat(a[0], gy - 6 * w, 80 * w, seg(p, .68, .98), '#2A2148', s + 4, 9);
    },
    // 一起扑上去：影子贴着地铺到对手脚下
    order(a, b, p, c, z, s) {
      const w = a[2], al = 1 - seg(p, .75, 1), d = aim(a, b)[0], gy = a[1] + 56 * w; night(.34 * al * Math.min(1, p * 7)); pool(a[0], gy, 86 * w * out(p * 3), al);
      for (let i = 0; i < 6; i++) { const t = out(seg(p, .1 + i * .04, .55 + i * .04)), m = i - 2.5; if (t <= 0) continue; const P = Array.from({ length: 15 }, (_, j) => { const k = j / 14 * t; return [lerp(a[0], b[0], k), lerp(gy, b[1] + 56 * b[2], k) + Math.sin(k * 8 + i * 2 + p * 10) * 9 + m * 16 * Math.sin(k * Math.PI)]; }); g.globalAlpha = al; tape(P, 22 * w, 2, '#0B0714', '#6E62B0', 2); } g.globalAlpha = 1; pool(b[0], b[1] + 58 * b[2], 90 * b[2] * out(seg(p, .4, .7)), al);
      for (let i = 0; i < 2; i++) { const q = seg(p, i * .12, .5 + i * .12); g.globalAlpha = q > 0 && q < 1 ? 1 - q : 0; for (const [l, f] of [[10, '#000'], [5, i ? '#fff' : '#8E86B8']]) { g.beginPath(); g.arc(a[0], a[1], (50 + 110 * out(q)) * w, (d > 0 ? 0 : Math.PI) - .8, (d > 0 ? 0 : Math.PI) + .8); g.strokeStyle = f; g.lineWidth = l; g.stroke(); } } g.globalAlpha = 1;
    },
  });
  mo('shadow', (x, y, z, k, al) => veil(al, () => { oval(x, y, z * .46, z * .46, '#000'); oval(x, y, z * .4, z * .4, '#5B4FA8'); oval(x, y, z * .34, z * .34, '#05030A'); for (const m of [-1, 1]) oval(x + m * z * .12, y - z * .04, z * .06, z * .045, '#D9D2FF'); }));
});
// 影子涨成了海
Realm.add('ink', ({ TAU, wash, dots }) => ({
  bg(g, W, H, r) {
    wash(g, W, H, [0, '#CFC6E8'], [.5, '#7B70A3'], [1, '#2B2445']); dots(g, W, H, 'rgba(20,12,40,.45)', (x, y) => 4.6 * y); g.fillStyle = '#05030A';
    for (let i = 0; i < 11; i++) { const x = W * (i + r() * .7) / 10.5, w = 6 + r() * 22, h = H * (.1 + r() ** 2 * .5); g.beginPath(); g.moveTo(x - w * 1.6, -2); g.quadraticCurveTo(x - w / 2, 2, x - w / 2, h - w / 2); g.arc(x, h - w / 2, w / 2, Math.PI, 0, true); g.quadraticCurveTo(x + w / 2, 2, x + w * 1.6, -2); g.fill(); }
  },
  fx(g, W, H, t, q) {
    g.fillStyle = '#05030A'; g.beginPath(); g.moveTo(-5, H + 5); for (let x = -5; x <= W + 10; x += 9) { let y = H * .7 + Math.sin(x * .02 + t * 1.3) * 7 + Math.sin(x * .051 - t * 1.9) * 4; for (let i = 0; i < 5; i++) { const c = W * (i + .5) / 5 + Math.sin(i * 9) * 20, a = Math.max(0, Math.sin(t * (.7 + q(i) * .5) + i * 2)); y -= a * H * (.16 + q(i + 8) * .16) * Math.exp(-(((x - c) / 26) ** 2)); } g.lineTo(x, y); } g.lineTo(W + 9, H + 5); g.fill();
    for (let i = 0; i < 9; i++) { const u = t * .4 + q(i + 20), n = Math.floor(u), p = u - n, x = W * q(i * 5 + n * 3), y = H * (.77 + q(i * 3 + n) * .22), s = p * W * .2; g.globalAlpha = 1 - p; g.strokeStyle = '#B9A8E8'; g.lineWidth = 1.8 * (1 - p) + .4; g.beginPath(); g.ellipse(x, y, s, s * .2, 0, 0, TAU); g.stroke(); } g.globalAlpha = 1;
  },
}));
