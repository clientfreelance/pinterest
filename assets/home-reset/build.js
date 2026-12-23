// node build.js  ->  home-reset-planner.pdf and pin-1..3.png
const { chromium } = require('playwright');
const base = `*{box-sizing:border-box;margin:0;padding:0}body{font-family:Georgia,'DejaVu Serif',serif;color:#243029}
h1,h2{font-weight:400}.sans{font-family:'DejaVu Sans',Arial,sans-serif}
li{list-style:none;display:flex;gap:10px;align-items:center}li:before{content:"";width:13px;height:13px;border:1.5px solid #5d7a68;border-radius:3px;flex:none}`;

const page = (title, sub, body) => `<section><h1>${title}</h1><p class="sans sub">${sub}</p>${body}</section>`;
const list = (head, items) => `<div class="box"><h2>${head}</h2><ul class="sans">${items.map(i => `<li>${i}</li>`).join('')}</ul></div>`;
const lines = (head, n) => `<div class="box"><h2>${head}</h2>${'<div class="line"></div>'.repeat(n)}</div>`;

const planner = `<style>${base}
@page{size:A4;margin:0}section{width:210mm;height:296mm;padding:18mm 18mm;page-break-after:always;overflow:hidden;display:flex;flex-direction:column}
h1{font-size:30pt}.sub{color:#5d7a68;margin:4px 0 16px;font-size:11pt}.grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;flex:1}
.box{border:1px solid #c5d3c9;border-radius:10px;padding:14px 16px;display:flex;flex-direction:column}h2{font-size:16pt;margin-bottom:8px}ul{font-size:12.5pt;flex:1;display:flex;flex-direction:column;justify-content:space-evenly}
.line{border-bottom:1px solid #c5d3c9;flex:1;min-height:24px}</style>` +
page('Weekly Home Reset', 'Week of ______________  ·  15 minutes a day. Skip what does not apply.',
  `<div class="grid">${list('Monday · Kitchen', ['Clear the counters', 'Empty or run the dishwasher', 'Wipe the stovetop', 'Take out recycling'])}
  ${list('Tuesday · Bathroom', ['Wipe sink and tap', 'Clean the mirror', 'Swap the towels', 'Scrub the toilet'])}
  ${list('Wednesday · Bedroom', ['Change the sheets', 'Clear the nightstand', 'Put clothes away', 'Open the window'])}
  ${list('Thursday · Living area', ['Return things to their rooms', 'Dust open surfaces', 'Straighten cushions', 'Vacuum or sweep'])}
  ${list('Friday · Paper and bags', ['Sort the mail', 'Empty bags and pockets', 'Check bills due', 'Charge devices'])}
  ${list('Weekend · Look ahead', ['Plan five dinners', 'Write the shopping list', 'Start a laundry load', 'Pick one drawer to sort'])}</div>`) +
page('Fridge Reset', 'One shelf at a time. Check dates before you keep anything.',
  `<div class="grid">${list('Clear out', ['Take everything off one shelf', 'Discard anything past its use-by date', 'Wipe the shelf and dry it', 'Check sauce and jar lids'])}
  ${list('Put back', ['Raw meat and fish on the bottom, covered', 'Older food to the front', 'Leftovers labelled with the date', 'Group by how you cook'])}
  ${lines('Eat this first', 9)}${lines('Buy next', 9)}</div>`) +
page('Declutter Log', 'Pick one small area. Decide: keep, give, or bin.',
  `<div class="grid">${lines('Area', 3)}${lines('Date', 3)}${lines('Keep', 8)}${lines('Give away', 8)}${lines('Bin or recycle', 6)}${lines('How it feels now', 6)}</div>`);

const pin = (kicker, head, items, bg, ink) => `<style>${base}body{display:flex;flex-direction:column;width:1000px;height:1500px;background:${bg};padding:80px;color:${ink}}
.k{letter-spacing:6px;text-transform:uppercase;font-size:28px}h1{font-size:112px;line-height:1.05;margin:30px 0 50px}
.card{flex:1;display:flex;flex-direction:column;justify-content:center;background:#fff;color:#243029;border-radius:28px;padding:55px 60px}li{font-size:40px;gap:26px;margin:44px 0}li:before{width:42px;height:42px;border-width:3px;border-radius:8px}
.f{margin-top:50px;font-size:34px}</style><p class="sans k">${kicker}</p><h1>${head}</h1>
<div class="card sans"><ul>${items.map(i => `<li>${i}</li>`).join('')}</ul></div><p class="sans f">Free printable planner · 3 pages</p>`;

const pins = [
  pin('15 minutes a day', 'The weekly home reset', ['Mon · Kitchen', 'Tue · Bathroom', 'Wed · Bedroom', 'Thu · Living area', 'Fri · Paper and bags', 'Weekend · Look ahead'], '#dfe8df', '#243029'),
  pin('One shelf at a time', 'Fridge reset checklist', ['Empty one shelf', 'Check use-by dates', 'Wipe and dry', 'Raw meat on the bottom', 'Older food to the front', 'Label leftovers'], '#2f4a3c', '#f4f1ea'),
  pin('Small space, done today', 'Declutter one drawer', ['Set a 15 minute timer', 'Empty the drawer', 'Keep, give or bin', 'Wipe it out', 'Put back only what you use'], '#f0ddd0', '#4a2c1f'),
];

(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(planner);
  await p.pdf({ path: 'home-reset-planner.pdf', preferCSSPageSize: true, printBackground: true });
  for (const [i, html] of pins.entries()) {
    await p.setContent(html);
    await p.screenshot({ path: `pin-${i + 1}.png` });
  }
  await b.close();
})();
