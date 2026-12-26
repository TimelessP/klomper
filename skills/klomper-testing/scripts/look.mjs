// node skills/klomper-testing/scripts/look.mjs <folder for pictures> [size ...] [dark]
// Opens the built page at each size, walks 12 seconds, opens every sheet by clicking, takes pictures and audits. Exit code 1 when something is wrong.
import fs from 'node:fs';
import path from 'node:path';
import { openPage, audit, close, SIZES } from './browser.mjs';
const [folder, ...rest] = process.argv.slice(2), dark = rest.includes('dark'), sizes = rest.filter((r) => r !== 'dark'); if (!folder || sizes.some((s) => !SIZES[s])) { console.error(`usage: look.mjs <folder> [${Object.keys(SIZES).join('|')}] [dark]`); process.exit(2); }
fs.mkdirSync(folder, { recursive: true }); let wrong = false;
const one = async (size) => { const { page, ctx, errors } = await openPage({ size, dark, touch: !['desktop', 'tablet'].includes(size), settings: { seen: true, picture: 'low' } }), found = [], see = async (what) => { await page.waitForTimeout(350); await page.screenshot({ path: path.join(folder, `${size}${dark ? '-dark' : ''}-${what}.png`) }); for (const f of await audit(page)) found.push(`${what}: ${f}`); };
  await page.evaluate(() => { K.INPUT.lever[0] = K.INPUT.lever[1] = 1; for (let i = 0; i < 720; i++) K.GAME.tick(1 / 60); }); await see('walking'); await page.click('[aria-label="Menu"]'); await see('menu');
  for (const [name, what] of [['Places', 'places'], ['How it works', 'help'], ['Settings', 'settings'], ['About', 'about']]) { await page.click(`.sheet:not([hidden]) .item:has-text("${name}")`); await see(what); await page.click('.sheet:not([hidden]) [aria-label="Back"]'); await page.waitForTimeout(250); }
  await page.goBack(); await page.waitForFunction(() => !K.LAYERS.stack.length, null, { timeout: 8000 }); await page.click('[aria-label="The machine"]'); await see('machine'); const x = await page.evaluate(() => K.SIM.deck.x); if (!(x > 1)) found.push(`it didn't walk: x = ${x}`); found.push(...errors); await ctx.close(); if (found.length) wrong = true; console.log(`${size}: ${found.length ? `\n  ${found.join('\n  ')}` : 'nothing wrong found'}`); };
const list = sizes.length ? sizes : Object.keys(SIZES); await one(list[0]).catch(async (e) => { await close(); throw e; }); await Promise.all(list.slice(1).map(one)); await close(); console.log(`pictures in ${folder}: look at them`); process.exit(wrong ? 1 : 0);
