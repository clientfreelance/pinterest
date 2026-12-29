// node build.js  ->  ../../site/pin-9.png
const { chromium } = require('playwright');
const folders = [['ACT', 'Bills to pay, forms to send, dates to book', '#e4572e'], ['KEEP', 'ID, property, insurance, tax records', '#1f6feb'], ['ARCHIVE', 'Last year’s statements, in one envelope with the year on it', '#6d597a'], ['SHRED', 'Old papers you no longer need that show names or account numbers', '#2d2d2d'], ['RECYCLE', 'Flyers, envelopes, expired offers', '#2a9d5c']];
const html = `<style>*{box-sizing:border-box;margin:0;padding:0}body{width:1000px;height:1500px;background:#f8f8f6;padding:65px;font-family:'DejaVu Sans',Arial,sans-serif;color:#14213d;display:flex;flex-direction:column}
h1{font-size:92px;line-height:1.08;letter-spacing:-2px}.k{font-size:32px;margin:22px 0 40px}
.w{flex:1;display:flex;flex-direction:column;gap:18px}.d{flex:1;display:flex;flex-direction:column}
.t{align-self:flex-start;color:#fff;font-weight:bold;font-size:34px;letter-spacing:3px;padding:10px 40px 6px;border-radius:18px 18px 0 0}
.b{flex:1;border:6px solid;border-radius:0 18px 18px 18px;background:#fff;display:flex;align-items:center;padding:0 32px;font-size:30px;line-height:1.4}.f{font-size:28px;text-align:center;margin-top:36px}</style>
<h1>Sort last year’s<br>papers</h1><p class="k">One pile in, five folders out</p>
<div class="w">${folders.map(([n, t, c], i) => `<div class="d"><div class="t" style="background:${c};margin-left:${i * 90}px">${n}</div><div class="b" style="border-color:${c};border-radius:${i ? 18 : 0}px 18px 18px 18px">${t}</div></div>`).join('')}</div>
<p class="f">Check your local rules before you shred.</p>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(html);
  await p.screenshot({ path: __dirname + '/../../site/pin-9.png' });
  await b.close();
})();
