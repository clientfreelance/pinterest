// node build.js  ->  ../../site/pin-7.png
const { chromium } = require('playwright');
const rows = [['Mail keeps piling up', 'Paper'], ['Cooking feels cramped', 'One kitchen counter'], ['You trip at the door', 'Shoes and bags'], ['Decor is still out', 'Pack one box'], ['Everything feels big', 'One drawer, 10 minutes']];
const html = `<style>*{box-sizing:border-box;margin:0;padding:0}body{width:1000px;height:1500px;background:#f2b632;color:#1d1d1b;padding:70px 65px;display:flex;flex-direction:column;font-family:'DejaVu Sans',Arial,sans-serif}
h1{font-size:118px;line-height:1;letter-spacing:-3px}.k{font-size:34px;margin:24px 0 40px}
.w{flex:1;display:flex;flex-direction:column;justify-content:space-between}.r{display:flex;flex-direction:column;align-items:flex-start}
.q{background:#fff;border-radius:40px 40px 40px 6px;padding:22px 34px;font-size:34px}.a{align-self:flex-end;background:#1d1d1b;color:#fff;border-radius:40px 40px 6px 40px;padding:22px 34px;font-size:36px;font-weight:bold;margin-top:12px}
.f{font-size:30px;text-align:center;margin-top:40px}</style>
<h1>New Year.<br>Start here.</h1><p class="k">Pick the line that sounds like your home.</p>
<div class="w">${rows.map(([q, a]) => `<div class="r"><div class="q">${q}</div><div class="a">→ ${a}</div></div>`).join('')}</div><p class="f">One small area first. The rest can wait.</p>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(html);
  await p.screenshot({ path: __dirname + '/../../site/pin-7.png' });
  await b.close();
})();
