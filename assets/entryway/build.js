// node build.js  ->  ../../site/pin-13.png
const { chromium } = require('playwright');
const F = "font-family:'DejaVu Sans',Arial,sans-serif";
const tag = (x, y, n) => `<circle cx="${x}" cy="${y}" r="36" fill="#c2410c"/><text x="${x}" y="${y + 2}" fill="#fff" font-size="34" font-weight="bold" text-anchor="middle" dominant-baseline="middle">${n}</text>`;
const shoe = (x, y, c) => `<path d="M${x} ${y} v-34 q30 -8 48 12 q30 6 58 10 q10 4 6 12 z" fill="${c}"/>`;
const legend = ['Keys: one small dish', 'Bags and coats: one hook each', 'Shoes: only the pairs in use', 'Mail: one tray, emptied weekly'];
const html = `<style>body{margin:0}svg{display:block;${F}}</style><svg width="1000" height="1500" viewBox="0 0 1000 1500">
<rect width="1000" height="1500" fill="#dcd6ee"/>
<text x="500" y="125" font-size="84" text-anchor="middle" fill="#2a2140" font-family="Georgia,DejaVu Serif,serif">A home for what</text>
<text x="500" y="225" font-size="84" text-anchor="middle" fill="#2a2140" font-family="Georgia,DejaVu Serif,serif">you carry in</text>
<text x="500" y="285" font-size="30" text-anchor="middle" fill="#4b4168">New Year reset: four spots by the door</text>
<rect x="60" y="330" width="880" height="720" rx="24" fill="#f6f1e7"/><rect x="60" y="970" width="880" height="80" fill="#c9a87c"/>
<rect x="110" y="480" width="430" height="34" rx="8" fill="#8b5e3c"/>
<g stroke="#3d2b1f" stroke-width="12" fill="none" stroke-linecap="round"><path d="M180 514 v28 q0 20 22 16"/><path d="M325 514 v28 q0 20 22 16"/><path d="M470 514 v28 q0 20 22 16"/></g>
<path d="M135 590 q45 -70 90 0 M140 590 h80" stroke="#365c4a" stroke-width="12" fill="none"/><rect x="128" y="590" width="106" height="130" rx="20" fill="#4f7d65"/>
<path d="M325 555 l-60 60 20 35 20 -14 v170 h80 v-170 l20 14 20 -35 -60 -60 q-20 20 -40 0z" fill="#d97757"/>
<path d="M440 620 q30 -55 60 0" stroke="#33415c" stroke-width="10" fill="none"/><rect x="428" y="620" width="84" height="104" rx="12" fill="#5b7099"/>
<rect x="620" y="730" width="270" height="30" rx="8" fill="#8b5e3c"/><path d="M645 760 v210 M865 760 v210" stroke="#8b5e3c" stroke-width="18"/>
<path d="M665 730 q40 36 80 0z" fill="#e0b64f"/><circle cx="696" cy="722" r="11" fill="none" stroke="#3d2b1f" stroke-width="6"/><path d="M706 722 h28" stroke="#3d2b1f" stroke-width="6"/>
<path d="M778 730 l14 -34 h84 l10 34z" fill="#7c6a9c"/><path d="M798 696 l6 -22 h60 l4 22" fill="#fff" stroke="#999" stroke-width="3"/>
<rect x="110" y="948" width="430" height="22" fill="#8b5e3c"/>${shoe(135, 948, '#2f4a63')}${shoe(275, 948, '#8a3446')}${shoe(415, 948, '#3f6b4f')}
${tag(755, 660, 1)}${tag(325, 430, 2)}${tag(325, 880, 3)}${tag(850, 640, 4)}
${legend.map((t, i) => `${tag(120, 1135 + i * 92, i + 1)}<text x="185" y="${1137 + i * 92}" font-size="36" fill="#2a2140" dominant-baseline="middle">${t}</text>`).join('')}
</svg>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(html);
  await p.screenshot({ path: __dirname + '/../../site/pin-13.png' });
  await b.close();
})();
