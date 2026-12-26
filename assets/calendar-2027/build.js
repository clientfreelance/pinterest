// node build.js  ->  ../../site/pin-6.png and home-reset-calendar-2027.pdf
const { chromium } = require('playwright');
const out = __dirname + '/../../site/';
const months = [
 ['January','Paper and files',['Sort last year’s papers','Shred what you can','Label one folder','Clear the mail spot']],
 ['February','Wardrobe',['Empty one shelf','Pair the socks','Fill a give-away bag','Check the shoes']],
 ['March','Windows and floors',['Wipe the windows','Wash the curtains','Vacuum under beds','Mop the corners']],
 ['April','Kitchen cupboards',['Check dates','Wipe one cupboard','Match lids to boxes','Clear the spice shelf']],
 ['May','Bathroom',['Bin old products','Scrub the grout','Wash bath mats','Restock basics']],
 ['June','Bags and entryway',['Empty every bag','A hook for keys','Wipe the shoe area','Sort umbrellas']],
 ['July','Phone and photos',['Delete duplicates','Back up photos','Remove unused apps','Tidy downloads']],
 ['August','Desk and study',['Test the pens','Coil the cables','Clear one drawer','File or bin notes']],
 ['September','Kids and hobbies',['Sort one toy box','Check craft supplies','Pass on outgrown items','Label the tubs']],
 ['October','Storage and boxes',['Open one box','Keep, give or bin','Label the lid','List what is inside']],
 ['November','Guest ready',['Wash spare bedding','Clear the sofa area','Polish the taps','Plan where coats go']],
 ['December','Gifts and decor',['Make room first','Check the lights','Sort gift wrap','Pack with a list']]];
const colors = ['#2f4a63','#8a3446','#3f6b4f','#a0562b','#2a6b70','#6b4a7a','#8a6a1f','#3d5a80','#9c4f63','#56603a','#7a4a36','#2f5d50'];
const grid = m => {
  const first = (new Date(Date.UTC(2027, m, 1)).getUTCDay() + 6) % 7, days = new Date(Date.UTC(2027, m + 1, 0)).getUTCDate();
  const cells = ['M','T','W','T','F','S','S'].map(d => `<i class="h">${d}</i>`).concat(Array(first).fill('<i></i>'), Array.from({ length: days }, (_, i) => `<i>${i + 1}</i>`));
  return `<div class="g">${cells.join('')}</div>`;
};
const css = `*{box-sizing:border-box;margin:0;padding:0}body{font-family:'DejaVu Sans',Arial,sans-serif;color:#243029}h1,h2{font-family:Georgia,'DejaVu Serif',serif;font-weight:400}
.g{display:grid;grid-template-columns:repeat(7,1fr);text-align:center}i{font-style:normal}.h{font-weight:bold;opacity:.6}`;
const sheet = `<style>${css}@page{size:A4;margin:0}body{width:210mm;height:296mm;padding:9mm;display:flex;flex-direction:column}
h1{font-size:22pt}p{font-size:8.5pt;color:#56655c;margin:1mm 0 3mm}.y{flex:1;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,1fr);gap:2.5mm}
.m{border:1px solid #ccd5ce;border-radius:3mm;padding:2mm 2.5mm;display:flex;flex-direction:column;justify-content:space-between}h2{font-size:11.5pt}.f{font-size:8pt;font-weight:bold}
.g{font-size:6.8pt;line-height:1.55}.t{font-size:7.3pt;line-height:1.5}.t div:before{content:"";display:inline-block;width:2.4mm;height:2.4mm;border:1px solid #777;border-radius:.6mm;margin-right:1.5mm}</style>
<h1>2027 Home Reset Calendar</h1><p>One part of the home each month, four small tasks. Do one a week, skip what does not apply.</p>
<div class="y">${months.map(([n, f, t], i) => `<div class="m"><div><h2 style="color:${colors[i]}">${n}</h2><div class="f">${f}</div></div>${grid(i)}<div class="t">${t.map(x => `<div>${x}</div>`).join('')}</div></div>`).join('')}</div>`;
const pin = `<style>${css}body{width:1000px;height:1500px;background:#f7f3ea;padding:60px 50px;display:flex;flex-direction:column}
.k{letter-spacing:6px;font-size:26px;text-align:center;color:#8a3446}h1{font-size:70px;text-align:center;line-height:1.1;margin:12px 0 24px}
.y{flex:1;min-height:0;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(4,minmax(0,1fr));gap:12px}.m{background:#fff;border-radius:18px;overflow:hidden;display:flex;flex-direction:column}
.top{color:#fff;padding:10px 14px}h2{font-size:28px}.f{font-size:17px}.g{font-size:14px;line-height:1.6;padding:5px 10px}.b{text-align:center;font-size:28px;margin-top:22px}</style>
<p class="k">ONE ROOM OR AREA A MONTH</p><h1>2027 Home<br>Reset Calendar</h1>
<div class="y">${months.map(([n, f], i) => `<div class="m"><div class="top" style="background:${colors[i]}"><h2>${n}</h2><div class="f">${f}</div></div>${grid(i)}</div>`).join('')}</div>
<p class="b">Free printable · 1 page · 48 small tasks</p>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(pin);
  await p.screenshot({ path: out + 'pin-6.png' });
  await p.setContent(sheet);
  await p.pdf({ path: out + 'home-reset-calendar-2027.pdf', preferCSSPageSize: true, printBackground: true });
  await b.close();
})();
