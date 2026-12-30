// node build.js  ->  ../../site/pin-10.png
const { chromium } = require('playwright');
const shelves = [['1', 'Take out', 'Clear one shelf and wipe it dry', ['#c8553d', '#e0a458', '#7a9e7e']], ['2', 'Check cans', 'Bin leaking, bulging, rusty or badly dented ones', ['#8d99ae', '#8d99ae', '#8d99ae']], ['3', 'Check packs', 'Look for tears, pests and odd smells', ['#e0a458', '#c8553d', '#e0a458']], ['4', 'Use first', 'Put older food at the front', ['#7a9e7e', '#e0a458', '#c8553d']], ['5', 'List gaps', 'Write what you need before you shop', ['#f4f1de', '#7a9e7e', '#8d99ae']]];
const jar = (c, i) => `<i style="background:${c};height:${[92, 116, 80][i]}px;width:${[92, 74, 108][i]}px"></i>`;
const html = `<style>*{box-sizing:border-box;margin:0;padding:0}body{width:1000px;height:1500px;background:#3a2a24;padding:60px 55px;font-family:'DejaVu Sans',Arial,sans-serif;color:#f7efe2;display:flex;flex-direction:column}
h1{font-family:Georgia,'DejaVu Serif',serif;font-weight:400;font-size:88px;line-height:1.08}.k{font-size:30px;margin:18px 0 20px;color:#e0a458}
.w{flex:1;display:flex;flex-direction:column}.s{flex:1;display:flex;flex-direction:column;justify-content:flex-end;border-bottom:20px solid #b9895a}
.r{display:flex;align-items:flex-end;gap:28px;padding:0 6px}.j{display:flex;align-items:flex-end;gap:8px;width:300px;flex:none}i{display:block;border-radius:14px 14px 4px 4px;border-top:14px solid #5b463d}
.t{padding-bottom:16px}h2{font-size:38px;margin-bottom:6px}p{font-size:27px;line-height:1.35}</style>
<h1>New Year pantry check</h1><p class="k">One shelf at a time</p>
<div class="w">${shelves.map(([n, h, t, c]) => `<div class="s"><div class="r"><div class="j">${c.map(jar).join('')}</div><div class="t"><h2>${n}. ${h}</h2><p>${t}</p></div></div></div>`).join('')}</div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(html);
  await p.screenshot({ path: __dirname + '/../../site/pin-10.png' });
  await b.close();
})();
