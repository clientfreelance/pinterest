// node build.js  ->  ../../site/pin-8.png
const { chromium } = require('playwright');
const html = `<style>*{box-sizing:border-box;margin:0;padding:0}body{width:1000px;height:1500px;background:#14585a;padding:60px;font-family:'DejaVu Sans',Arial,sans-serif;color:#fff;display:flex;flex-direction:column}
h1{font-family:Georgia,'DejaVu Serif',serif;font-weight:400;font-size:92px;line-height:1.08;text-align:center}.k{text-align:center;font-size:30px;margin:20px 0 36px;color:#bfe3df}
.board{flex:1;background:#d9b98a;border:22px solid #8a6238;border-radius:18px;padding:34px;display:grid;grid-template-columns:1fr 1fr;grid-template-rows:1.35fr 1fr 1fr;gap:30px;color:#243029}
.n{padding:28px;box-shadow:0 10px 18px rgba(0,0,0,.22);position:relative;display:flex;flex-direction:column;justify-content:center}
.n:before{content:"";position:absolute;top:12px;left:50%;width:28px;height:28px;margin-left:-14px;border-radius:50%;background:#c0392b;box-shadow:0 3px 5px rgba(0,0,0,.35)}
h2{font-size:38px;margin-bottom:12px}p{font-size:27px;line-height:1.45}.f{text-align:center;font-size:30px;margin-top:34px}</style>
<h1>Set up one<br>family wall</h1><p class="k">One place to look before the week starts</p>
<div class="board">
<div class="n" style="grid-column:1/3;background:#fff"><h2>Month calendar</h2><p>One colour for each person.<br>Add school, work and appointments.</p></div>
<div class="n" style="background:#fff3a6;transform:rotate(-2deg)"><h2>This week</h2><p>Who is busy, and who cooks</p></div>
<div class="n" style="background:#ffd3dc;transform:rotate(2deg)"><h2>Shopping</h2><p>Write it down when it runs out</p></div>
<div class="n" style="background:#cfe8ff;transform:rotate(1.5deg)"><h2>Paper tray</h2><p>Forms and bills that need action</p></div>
<div class="n" style="background:#d8f2c9;transform:rotate(-1.5deg)"><h2>Keys</h2><p>A hook by the door or the board</p></div></div>
<p class="f">Start with the calendar. Add the rest only if you use it.</p>`;
(async () => {
  const b = await chromium.launch();
  const p = await b.newPage({ viewport: { width: 1000, height: 1500 } });
  await p.setContent(html);
  await p.screenshot({ path: __dirname + '/../../site/pin-8.png' });
  await b.close();
})();
