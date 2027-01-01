// node build.js  ->  ../../site/pin-12.png and january-declutter-2027.pdf
const { chromium } = require('playwright');
const out = __dirname + '/../../site/';
const t = ['Old receipts','Bathroom shelf','Dead pens','Sock pile','Fridge door','Your bag','Spare cables','One mug shelf','Shoe area','Old magazines','Medicine check','Towels','Junk drawer','Car or bike bag','Email inbox','Spice jars','Coat hooks','Phone apps','Under the sink','T-shirts','Bedside table','Lidless boxes','Makeup bag','Toy corner','Cleaning cloths','Desktop files','Gift wrap','Freezer shelf','Book stack','Keys and cards','Rest and admire'];
const css = `*{box-sizing:border-box;margin:0;padding:0}body{font-family:'DejaVu Sans',Arial,sans-serif;color:#2b1b17}h1{font-family:Georgia,'DejaVu Serif',serif;font-weight:400}
.g{display:grid;grid-template-columns:repeat(5,1fr)}.c{background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center}.c b{display:block}`;
const cells = t.map((x, i) => `<div class="c"><b>${i + 1}</b><span>${x}</span></div>`).join('');
const pin = `<style>${css}body{width:1000px;height:1500px;background:#ff6f59;padding:55px 45px;display:flex;flex-direction:column;text-align:center}
h1{font-size:88px;line-height:1.08;color:#fff}.k{font-size:31px;color:#fff;margin:18px 0 32px}.g{flex:1;grid-template-rows:repeat(7,1fr);gap:12px}.c{border-radius:50%/42%;padding:8px}.c b{font-size:36px;color:#ff6f59}.c span{font-size:19px;line-height:1.25}.f{color:#fff;font-size:29px;margin-top:28px}</style>
<h1>31 tiny declutters<br>for January</h1><p class="k">One a day. Cross it off.</p><div class="g">${cells}</div><p class="f">Missed a day? Skip it and carry on.</p>`;
const sheet = `<style>${css}@page{size:A4;margin:0}body{width:210mm;height:296mm;padding:14mm;display:flex;flex-direction:column}h1{font-size:25pt}p{font-size:10pt;color:#6d5a54;margin:2mm 0 5mm}
.g{flex:1;grid-template-rows:repeat(7,1fr);gap:3mm}.c{border:1px solid #d8c9c4;border-radius:3mm;padding:2mm}.c b{font-size:15pt}.c span{font-size:9pt;margin-top:1mm}</style>
<h1>January 2027: 31 tiny declutters</h1><p>About 10 minutes a day. Cross off each one. Skip what does not apply, and do not double up if you miss a day.</p><div class="g">${cells}</div>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(pin);
  await p.screenshot({ path: out + 'pin-12.png' });
  await p.setContent(sheet);
  await p.pdf({ path: out + 'january-declutter-2027.pdf', preferCSSPageSize: true, printBackground: true });
  await b.close();
})();
