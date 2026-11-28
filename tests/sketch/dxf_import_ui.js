// Imports a DXF through the real picker and checks counts + screenshot. usage: node dxf_import_ui.js <file.dxf> [png]
const { chromium } = require('playwright');
(async () => {
  const file = process.argv[2], png = process.argv[3] || '/tmp/dxf.png';
  const b = await chromium.launch(), p = await b.newPage({ viewport: { width: 1180, height: 820 } });
  const errs = []; p.on('pageerror', (e) => errs.push(e.message)); p.on('dialog', (d) => { errs.push('ALERT ' + d.message()); d.dismiss(); });
  await p.goto('http://localhost:8765/index.html'); await p.waitForTimeout(1500);
  const [fc] = await Promise.all([p.waitForEvent('filechooser'), p.evaluate(() => cadPickDxfFile())]);
  await fc.setFiles(file); await p.waitForTimeout(2500);
  const n = await p.evaluate(async () => { const id = location.hash.split('/').pop(); const d = (await DB.listCadDrawings()).find((x) => x.id === id) || (await DB.listCadDrawings())[0]; const c = {}; d.entities.forEach((e) => c[e.t] = (c[e.t] || 0) + 1); return { hash: location.hash, c }; });
  console.log(JSON.stringify(n)); await p.screenshot({ path: png });
  console.log('errors:', errs.length ? errs : 'none'); await b.close();
})();
