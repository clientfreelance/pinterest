// node build.js  ->  ../../site/pin-11.png
const { chromium } = require('playwright');
const steps = [['2 min', 'Glasses and plates to the sink', '#f4c95d'], ['2 min', 'Rubbish and recycling out of sight', '#ef8354'], ['2 min', 'Wipe one kitchen surface', '#8fd0c4'], ['2 min', 'Shoes, bags and coats to their places', '#b8a1e3'], ['2 min', 'Set out what you need tomorrow', '#f7a8b8']];
const pt = (f, r) => [330 + r * Math.sin(f * 2 * Math.PI), 330 - r * Math.cos(f * 2 * Math.PI)].map(n => n.toFixed(1)).join(' ');
const slices = steps.map(([, , c], i) => `<path d="M330 330 L${pt(i / 5, 300)} A300 300 0 0 1 ${pt((i + 1) / 5, 300)} Z" fill="${c}" stroke="#101a33" stroke-width="8"/><text x="${pt((i + .5) / 5, 195).split(' ')[0]}" y="${pt((i + .5) / 5, 195).split(' ')[1]}" font-size="64" font-weight="bold" fill="#101a33" text-anchor="middle" dominant-baseline="middle">${i + 1}</text>`).join('');
const html = `<style>*{box-sizing:border-box;margin:0;padding:0}body{width:1000px;height:1500px;background:#101a33;padding:55px 65px;font-family:'DejaVu Sans',Arial,sans-serif;color:#fff;display:flex;flex-direction:column;align-items:center}
h1{font-family:Georgia,'DejaVu Serif',serif;font-weight:400;font-size:74px;line-height:1.12;text-align:center}.k{font-size:30px;margin:14px 0 26px;color:#f4c95d}svg{flex:none}
.l{flex:1;width:100%;display:flex;flex-direction:column;justify-content:space-evenly;margin-top:20px}.r{display:flex;align-items:center;gap:22px;font-size:31px}.r b{flex:none;width:56px;height:56px;border-radius:50%;color:#101a33;display:flex;align-items:center;justify-content:center}.r em{margin-left:auto;font-style:normal;color:#9fb0d8;font-size:26px}</style>
<h1>10 minutes before<br>the New Year</h1><p class="k">Set a timer. Stop when it rings.</p>
<svg width="620" height="620" viewBox="0 0 660 660">${slices}<circle cx="330" cy="330" r="80" fill="#101a33"/><text x="330" y="332" font-size="46" fill="#fff" text-anchor="middle" dominant-baseline="middle">10:00</text></svg>
<div class="l">${steps.map(([m, t, c], i) => `<div class="r"><b style="background:${c}">${i + 1}</b>${t}<em>${m}</em></div>`).join('')}</div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(html);
  await p.screenshot({ path: __dirname + '/../../site/pin-11.png' });
  await b.close();
})();
