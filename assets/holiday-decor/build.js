// node build.js  ->  pin-4.png and decor-box-list.pdf in ../../site
const { chromium } = require('playwright');
const out = __dirname + '/../../site/';
const base = `*{box-sizing:border-box;margin:0;padding:0}body{font-family:Georgia,'DejaVu Serif',serif;color:#243029}
h1{font-weight:400}.sans{font-family:'DejaVu Sans',Arial,sans-serif}li{list-style:none}`;

const items = ['Sort: keep, give or bin', 'Check lights and cords for damage', 'Take batteries out', 'Dry everything before packing', 'Wind lights around cardboard', 'Wrap fragile pieces', 'Label every box'];
const pin = `<style>${base}body{display:flex;flex-direction:column;width:1000px;height:1500px;background:#1f3b4d;padding:80px;color:#f4f1ea}
.k{letter-spacing:6px;text-transform:uppercase;font-size:28px}h1{font-size:102px;line-height:1.08;margin:30px 0 50px}
.card{flex:1;display:flex;flex-direction:column;justify-content:space-evenly;background:#fff;color:#243029;border-radius:28px;padding:40px 55px}
li{display:flex;gap:28px;align-items:center;font-size:37px}li b{flex:none;width:64px;height:64px;border-radius:50%;background:#dce7ee;display:flex;align-items:center;justify-content:center;font-weight:400;font-size:30px}
.f{margin-top:50px;font-size:32px}</style><p class="sans k">Before the boxes close</p><h1>Pack away holiday decor</h1>
<ul class="card sans">${items.map((t, i) => `<li><b>${i + 1}</b>${t}</li>`).join('')}</ul><p class="sans f">Free printable box list · 1 page</p>`;

const sheet = `<style>${base}@page{size:A4;margin:0}body{width:210mm;height:296mm;padding:16mm;display:flex;flex-direction:column}
h1{font-size:28pt}p{color:#5d7a68;margin:4px 0 14px;font-size:11pt}.g{flex:1;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:repeat(3,1fr);gap:12px}
.b{border:1px solid #c5d3c9;border-radius:10px;padding:12px 14px;display:flex;flex-direction:column;font-size:11pt}.l{border-bottom:1px solid #c5d3c9;flex:1}</style>
<h1>Decor Box List</h1><p class="sans">One panel per box. Put the same number on the box, and keep this page somewhere you will find it.</p>
<div class="g">${Array.from({ length: 6 }, () => `<div class="b sans">Box number: ________<br><br>Where it is stored: ______________<br><br>Inside:${'<div class="l"></div>'.repeat(4)}</div>`).join('')}</div>`;

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(pin);
  await p.screenshot({ path: out + 'pin-4.png' });
  await p.setContent(sheet);
  await p.pdf({ path: out + 'decor-box-list.pdf', preferCSSPageSize: true, printBackground: true });
  await b.close();
})();
