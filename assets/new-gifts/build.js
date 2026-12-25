// node build.js  ->  ../../site/pin-5.png
const { chromium } = require('playwright');
const steps = [['Today', 'Unpack, recycle the packaging, keep receipts'], ['Place', 'Put each gift in the room where you will use it'], ['Compare', 'Do you own something that does the same job?'], ['Let one go', 'Give away or recycle the one you use less'], ['Not sure?', 'Box it, date it, check again in a month']];
const html = `<style>*{box-sizing:border-box;margin:0;padding:0}body{width:1000px;height:1500px;background:#f4f1ea;color:#3b1f26;padding:80px;display:flex;flex-direction:column;font-family:Georgia,'DejaVu Serif',serif}
.s{font-family:'DejaVu Sans',Arial,sans-serif}.k{letter-spacing:6px;text-transform:uppercase;font-size:28px;color:#8a3446}h1{font-weight:400;font-size:100px;line-height:1.08;margin:30px 0 45px}
.w{flex:1;display:flex;flex-direction:column;gap:20px}.r{flex:1;border-radius:24px;background:#8a3446;color:#fff;padding:0 44px;display:flex;flex-direction:column;justify-content:center}
.r:nth-child(even){background:#fff;color:#3b1f26;border:2px solid #d9c3c7}b{font-weight:400;font-family:Georgia,'DejaVu Serif',serif;font-size:50px}span{font-size:30px;margin-top:8px}</style>
<p class="s k">After the unwrapping</p><h1>Make room for new gifts</h1><div class="w">${steps.map(([h, t]) => `<div class="r"><b>${h}</b><span class="s">${t}</span></div>`).join('')}</div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(html);
  await p.screenshot({ path: __dirname + '/../../site/pin-5.png' });
  await b.close();
})();
