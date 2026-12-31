// 开始界面已经亮着了，代码在后面一块块按顺序装。先装开始和抽取要用的，装完就能玩，剧情和战斗的趁着抽取接着下
// 哪块没下下来自己再试几回，还不行就让人点一下接着下，下好的不用重来
{
  const go = document.getElementById('start-go'), cut = CODE.filter(x => x[2] === 1).length, sum = L => L.reduce((n, x) => n + x[1], 0), all = [sum(CODE.slice(0, cut)), sum(CODE.slice(cut))];
  // done 后一半到齐了没有，p 下到百分之几，tell 进度变了告诉谁，go 到齐以后做什么，stuck 断在半路时怎么接着下
  const R = window.REST = { done: cut === CODE.length, p: 0, tell: null, go: [], stuck: null }; let i = 0, got = 0, miss = 0;
  const say = () => { const p = Math.floor((i < cut ? got : got - all[0]) / all[i < cut ? 0 : 1] * 100); if (i < cut) { go.disabled = true; go.textContent = `正在加载 ${p}%`; go.style.setProperty('--p', p + '%'); } else { R.p = p; R.tell?.(p); } };
  const ask = (t, fn) => { go.disabled = false; go.textContent = t; go.onclick = fn; };
  const next = () => {
    const s = document.createElement('script'); s.src = CODE[i][0] + (miss ? '&r=' + miss : '');
    s.onload = () => {
      got += CODE[i++][1]; miss = 0;
      if (i === cut && go.disabled && !R.tell) return ask('没打开，点这里重来', () => location.reload());
      if (i === cut) for (const [u] of CODE.slice(cut)) document.head.append(Object.assign(document.createElement('link'), { rel: 'preload', as: 'script', href: u }));
      say(); if (i < CODE.length) return next(); R.done = true; for (const f of R.go.splice(0)) f();
    };
    s.onerror = () => {
      s.remove(); if (++miss < 5) return setTimeout(next, 400 * 2 ** miss); const again = () => { R.stuck = null; miss = 0; say(); next(); };
      if (i < cut) ask('没下载完，点这里接着下', again); else { R.stuck = again; R.tell?.(-1); }
    };
    document.body.append(s);
  };
  say(); next();
}
