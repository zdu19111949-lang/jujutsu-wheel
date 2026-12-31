{
  // 有名有姓、又还没有画好头像的咒灵，先拿这里画的顶着。放一张 pic/编号.webp 就会换掉
  const tick = Array.from({ length: 24 }, (_, i) => `<path d="M0-61V-54.5" stroke="#fff" stroke-width="2.6" stroke-linecap="round" transform="rotate(${i * 15})"/>`).join(''), L = (d, f, w = 3) => `<path d="${d}" fill="${f}" stroke="#0A0A0D" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`, W = (d, c, w = 3) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
  const roach = [
    W('M-22-18C-34-40-48-44-52-30M-14-22C-20-46-6-56 8-52', '#0A0A0D', 7), W('M-22-18C-34-40-48-44-52-30M-14-22C-20-46-6-56 8-52', '#D79A4A', 3.4),
    W('M2 16-12 34-26 36M16 24 8 42-4 47M30 26 32 42 22 50', '#0A0A0D', 10), W('M2 16-12 34-26 36M16 24 8 42-4 47M30 26 32 42 22 50', '#8A4A22', 5.4), W('M-12 34-15 29M8 42 4 37M32 42 27 39', '#8A4A22', 2.4),
    L('M-6-20C14-38 44-30 56-2C62 14 56 32 46 40C30 34 6 26-8 12Z', '#A5562A'), L('M-4-18C12-34 40-28 52-4C38-14 14-14-6-4Z', '#C77A3C', 2.6), W('M-2-2C18-8 42 4 52 26M2 6C18 4 34 14 44 32M10-12C28-14 44-4 54 12', '#6B3216', 2.6),
    L('M-30-14C-28-28-10-34 0-24C10-14 8 6-2 14C-16 20-30 8-30-14Z', '#7A3A1C'), L('M-24-12C-22-22-10-26-3-19C-10-16-18-12-20-2C-23-5-25-8-24-12Z', '#A5562A', 0),
    L('M-40-4C-40-16-26-20-20-10C-16-2-18 10-26 14C-36 14-40 6-40-4Z', '#5C2A16'), L('M-35-6a5.5 7 0 1 0 11 0a5.5 7 0 1 0-11 0Z', '#F2C94C', 2.4), L('M-32.5-5a2 4.4 0 1 0 4 0a2 4.4 0 1 0-4 0Z', '#0A0A0D', 0),
    L('M-38 8C-46 10-48 18-42 23C-42 17-38 15-33 15ZM-26 13C-30 20-28 27-20 28C-23 22-21 18-18 14Z', '#EFE3C8', 2.4),
    L('M-40 40C-34 30-22 34-22 42C-12 36 0 40 4 50L-30 52C-44 50-48 44-40 40Z', '#6A5A78', 2.8), W('M-36 45C-32 38-26 42-29 46', '#0A0A0D', 2.4),
  ].join('');
  const IMPS = { kurourushi: ['#4C5A2C', roach] };
  ArtFx.imps = Object.fromEntries(Object.entries(IMPS).map(([id, [bg, art]]) => [id, `<svg xmlns="http://www.w3.org/2000/svg" width="256" height="256" viewBox="-64 -64 128 128"><circle r="64" fill="#0A0A0D"/>${tick}<circle r="50" fill="${bg}"/><path d="M-44-14C-30-20-26-34-10-34M24 40C34 34 40 26 46 18M-46 22C-38 24-36 32-28 32" fill="none" stroke="#fff" stroke-opacity=".12" stroke-width="7" stroke-linecap="round"/><clipPath id="imp-${id}"><path d="M-60 4A60 60 0 0 1 60 4L49 10A50 50 0 0 1-49 10Z"/></clipPath><g clip-path="url(#imp-${id})">${art}</g></svg>`]));
}
