// Renders icons.html to PNGs. Run from this folder with Playwright available:
//   npx -y -p playwright node render.cjs
// Then copy: icon-B.png -> ios/App/App/Assets.xcassets/AppIcon.appiconset/AppIcon-512@2x.png
//            splash.png -> ios/App/App/Assets.xcassets/Splash.imageset/ (all three files)
const { chromium } = require('playwright');
(async () => {
  const b = await chromium.launch();
  const pg = await b.newPage({ viewport: { width: 2732, height: 6000 } });
  await pg.goto('file://' + __dirname + '/icons.html');
  await pg.evaluate(() => document.fonts.ready);
  await pg.waitForTimeout(300);
  await pg.locator('#B').screenshot({ path: 'icon-B.png' });
  await pg.locator('#A').screenshot({ path: 'alternatives/icon-A.png' });
  await pg.locator('#C').screenshot({ path: 'alternatives/icon-C.png' });
  await pg.locator('#Splash').screenshot({ path: 'splash.png' });
  await b.close();
})();
