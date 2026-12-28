import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

// The Gear screen must never lose an item or undo a change made somewhere else.
let server, browser, page;
const errors = [];
before(async () => {
  server = await createServer({
    // Town runs another browser server concurrently. Keep optimized dependencies separate.
    cacheDir: 'node_modules/.vite-gear-screen',
    configFile: false, envFile: false, logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    plugins: [{
      name: 'isolated-gear', enforce: 'pre',
      load(id) { if (id.endsWith('/firebase/firebaseConfig.js')) return 'export const localMode=true, db={localMode}, app=null'; },
      transform(code, id) { if (id.endsWith('/src/App.jsx')) return code.replace('function AppShell() {', 'function AppShell() { window.roster = usePosse();'); },
    }],
  });
  await server.listen();
  browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true });
  page = await browser.newPage({ viewport: { width: 390, height: 844 } });
  page.setDefaultTimeout(15000);
  page.on('pageerror', (e) => errors.push(e.message));
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.roster?.ready);
  page.on('dialog', (d) => d.accept());
  await page.evaluate((h) => window.roster.addHero(h), { id: 'Ann', localId: 'Ann', name: 'Ann', heroClass: 'Outlaw', gold: 500, darkStone: 2,
    currentHealth: 10, maxHealth: 10, currentSanity: 10, maxSanity: 10, startingGearSettled: true, _classKeywordsFilled: true, keywords: ['Outlaw'],
    stats: { Agility: 3, Cunning: 3, Spirit: 3, Strength: 3, Lore: 3, Luck: 3 }, conditions: {},
    gear: { Head: { id: 'hat', name: 'Old Hat', slot: 'Hat' }, Torso: { id: 'vest', name: 'Vest', slot: 'Torso' } },
    inventory: [{ id: 'boots', name: 'Boots', slot: 'Boots', darkStone: true }, { id: 'pin', name: 'Star Pin', slot: 'Badge', darkStone: 1 }, { id: 'sight', name: 'Sight', slot: 'Upgrade', attachTo: 'Any', description: 'Test' },
      { id: 'rifle', name: 'Rifle', slot: 'Gun', upgradeSlots: 1 }] });
  await nav('Gear');
});
after(async () => { await browser?.close(); await server?.close(); });

const nav = (name) => page.getByRole('button', { name, exact: true }).last().click();
const hero = () => page.evaluate(() => window.roster.posse[0]);
const update = (patch) => page.evaluate((p) => window.roster.updateHero({ id: 'Ann', ...p }), patch);
const worn = (h) => Object.entries(h.gear).filter(([, i]) => i.name !== 'Empty Slot').map(([s, i]) => `${s}:${i.name}`).sort();
const bag = (h) => h.inventory.map((i) => i.name).sort();
const card = (name) => page.locator('div.rounded-xl.border.p-3.bg-white').filter({ hasText: name }).last();

test('built-in Dark Stone counts whichever way the card marks it', async () => {
  assert.match(await page.getByText(/Dark Stone carried/).innerText(), /Dark Stone carried: 4/);
});
test('equipping keeps a change made in the same moment', async () => {
  await page.evaluate(() => { const g = window.roster; g.updateHero({ id: 'Ann', currentHealth: 4, gold: 111 });
    const s = [...document.querySelectorAll('select')].find((x) => [...x.options].some((o) => o.value === 'boots'));
    Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(s, 'boots'); s.dispatchEvent(new Event('change', { bubbles: true })); });
  await page.waitForTimeout(150);
  const h = await hero();
  assert.deepEqual([h.currentHealth, h.gold, worn(h).includes('Feet:Boots'), bag(h).includes('Boots')], [4, 111, true, false]);
});
test('an Injury that forbids two slots takes both items off and keeps them', async () => {
  await update({ conditions: { injury: [{ id: 'x', type: 'Injury', name: 'Test', rules: { forbidSlots: ['Head', 'Torso'] } }] } });
  await page.waitForTimeout(250);
  const h = await hero();
  assert.deepEqual(worn(h), ['Feet:Boots']);
  assert.ok(['Old Hat', 'Vest'].every((n) => bag(h).includes(n)));
  await update({ conditions: {} });
});
test('loot handed out while a dialog is open is kept', async () => {
  await page.getByRole('button', { name: 'Inventory', exact: true }).click();
  const award = (name) => page.evaluate((name) => { window.confirm = () => { window.confirm = () => true; window.roster.saveAwards([{ id: 'Ann', inventory: [...window.roster.getLatestHero('Ann').inventory, { id: name, name, slot: 'Misc' }] }]); return true; }; }, name);
  await award('Loot One');
  await card('Star Pin').getByRole('button', { name: 'Drop to Pool' }).click();
  await page.waitForTimeout(150);
  let h = await hero();
  assert.deepEqual([bag(h).includes('Loot One'), bag(h).includes('Star Pin')], [true, false]);
  assert.equal((await page.evaluate(() => JSON.parse(localStorage.getItem('sob:treasurePool')))).at(-1).name, 'Star Pin');
  await card('Sight').getByRole('button', { name: 'Attach to an Item' }).click();
  await award('Loot Two');
  await page.evaluate(() => window.confirm());
  await page.locator('dialog[open] .gear-choice').first().click();
  await page.waitForTimeout(150);
  h = await hero();
  assert.deepEqual([bag(h).includes('Loot Two'), bag(h).includes('Sight'), h.inventory.find((i) => i.id === 'rifle').upgrades[0].name], [true, false, 'Sight']);
});
test('a token bought before its rules text existed still shows it', async () => {
  await update({ sidebags: { capacity: 5, items: [{ id: 'w', name: 'Whiskey', qty: 1, description: '' }] } });
  await page.getByRole('button', { name: 'Sidebags', exact: true }).click();
  await page.getByText('Discard to Heal D6 Sanity Damage from yourself or an adjacent Hero.').first().waitFor();
});
test('starting item picker only offers missing copies from the sheet and chosen card', async () => {
  await update({selectedClassCard:{name:'Hitman', startingItems:['Sawed-Off Shotgun'], replaces:['Outlaw Pistol']}});
  await nav('Inventory');
  await page.locator('.gear-add summary').click();
  const picker = page.getByLabel(/Missing starting gear/);
  const options = picker.locator('option:not([value=""])');
  await picker.waitFor();
  assert.deepEqual(await options.allTextContents(), ['Sawed-Off Shotgun','Outlaw Pistol','Bandana']);
  await picker.selectOption({label:'Outlaw Pistol'});
  await options.filter({hasText:'Outlaw Pistol'}).waitFor({state:'detached'});
  assert.deepEqual(await options.allTextContents(), ['Sawed-Off Shotgun','Bandana']);
  assert.equal(bag(await hero()).filter(n => n === 'Outlaw Pistol').length, 1);
});
test('no page errors', () => assert.deepEqual(errors, []));
