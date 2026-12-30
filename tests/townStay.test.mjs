import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

// Opening Town must not start a new stay, and a new stay must forget old Location Events.
let server, browser, page;
const errors = [];
before(async () => {
  server = await createServer({
    configFile: false, envFile: false, logLevel: 'error',
    server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
    plugins: [{
      name: 'isolated-town', enforce: 'pre',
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
  for (const id of ['Ann', 'Bob']) await page.evaluate((id) => window.roster.addHero({ id, localId: id, name: id, heroClass: 'Outlaw', gold: 500,
    currentHealth: 10, maxHealth: 10, currentSanity: 10, maxSanity: 10, startingGearSettled: true, _classKeywordsFilled: true, keywords: ['Outlaw'],
    stats: { Agility: 3, Cunning: 3, Spirit: 3, Strength: 3, Lore: 3, Luck: 3 }, gear: {}, inventory: [], conditions: {}, lodging: 'Hotel' }), id);
});
after(async () => { await browser?.close(); await server?.close(); });

const nav = (name) => page.getByRole('button', { name, exact: true }).last().click();
const openTown = async () => { await nav('Town'); await page.getByRole('button', { name: /^Church/ }).first().waitFor(); };
const saloon = () => page.getByRole('button', { name: /^Saloon/ }).first();
const eventCard = () => page.getByText(/^(Pending|Resolved|You find out the Location Event when you Visit.)$/).first();
const town = () => page.evaluate(() => JSON.parse(localStorage.getItem('sob_town_state_v3')));
const heroes = () => page.evaluate(() => window.roster.posse.map((h) => [h.id, h.lodging, h.chosenLocation, h.isDone]));

test('the first Town visit saves one stay and keeps lodging', async () => {
  assert.equal(await town(), null);
  await openTown();
  const { startedAt, day } = await town();
  assert.equal(day, 1);
  assert.ok(startedAt);
  assert.deepEqual((await heroes()).map((h) => h[1]), ['Hotel', 'Hotel']);
  await saloon().click();
  await eventCard().waitFor();
  await page.evaluate(() => window.dispatchEvent(new CustomEvent('sobTownStateChanged')));
  await page.waitForTimeout(100);
  assert.ok(await eventCard().isVisible(), 'an ordinary update leaves the Location open');
  assert.equal((await town()).startedAt, startedAt);
});

test('reopening Town, reloading and adding a hero keep the stay', async () => {
  await nav('Gear');
  await page.evaluate(async () => {
    const T = await import('/src/utils/townState.js');
    T.saveTownState({ ...T.loadTownState(), day: 3, arrivalId: 'm1', flags: { limit_x_Ann: 1 }, shopMods: { church: { destroyed: true } },
      heroFlags: { Ann: { dsPokerChip: true } }, ejectedHeroes: { Bob: true }, dayStamp: 'Thu Jan 01 2026' });
    for (const id of ['Ann', 'Bob']) await window.roster.updateHero({ id, lodging: 'Hotel', chosenLocation: 'saloon', isDone: true });
  });
  const saved = await town(), visits = await heroes();
  const same = async (step) => { assert.deepEqual(await town(), saved, step); assert.deepEqual((await heroes()).slice(0, 2), visits, step); };
  await openTown();
  await same('reopened');
  await page.reload();
  await page.waitForFunction(() => window.roster?.ready);
  await openTown();
  await same('reloaded');
  await page.evaluate(() => { const [ann] = window.roster.posse; return window.roster.addHero({ ...ann, id: 'Cat', localId: 'Cat', name: 'Cat' }); });
  // The app switches to a new Hero's own page, so Town opens again here.
  await page.waitForFunction(() => window.roster.posse.length === 3);
  await openTown();
  await same('hero added');
});

test('a new stay closes the open Location and forgets its event once', async () => {
  await saloon().click();
  await eventCard().waitFor();
  const result = await page.evaluate(async () => {
    const T = await import('/src/utils/townState.js'), E = await import('/src/utils/locationEventsEngine.js');
    E.forceEventRoll('saloon', 2).resolved = true;
    T.arriveFromAdventure('m2');
    const out = [E.clearEventsForNewStay(), !!E.getEventState('saloon'), E.clearEventsForNewStay('m2'), !!E.getEventState('saloon')];
    E.forceEventRoll('saloon', 7);
    out.push(E.clearEventsForNewStay('m2'), E.getEventState('saloon').roll, !!E.getEventState('saloon').resolved);
    out.push(E.clearEventsForNewStay('m3'), !!E.getEventState('saloon'));
    return out;
  });
  assert.deepEqual(result, [false, true, true, false, false, 7, false, true, false]);
  await eventCard().waitFor({ state: 'detached' });
  assert.equal((await town()).day, 1);
  await saloon().click();
  assert.equal(await eventCard().innerText(), 'Pending');
});

test('an interrupted Poker roll can be retried without random dice or raw formatting', async () => {
  await page.evaluate(async () => {
    for (const {id} of window.roster.posse)
      await window.roster.updateHero({id, lodging:'Hotel', chosenLocation:'saloon', isDone:false, gold:500});
  });
  await page.getByLabel('Town dice mode').selectOption('manual');
  const sheet = page.getByRole('dialog',{name:'Manual roll'});
  async function play() {
    await page.getByLabel('Shop category').selectOption({label:'Entertainment'});
    await page.locator('article.shop-offer').filter({hasText:'Casual Poker'}).getByRole('button',{name:'Perform'}).click();
    await sheet.waitFor();
  }
  await play();
  await page.evaluate(async () => {
    const T = await import('/src/utils/townState.js');
    T.saveTownState({...T.loadTownState(), day:2});
  });
  await sheet.waitFor({state:'detached'});
  await saloon().click();
  await play();
  assert.deepEqual(await page.evaluate(()=>window.roster.posse.map(h=>h.gold)),[500,500,500]);
  const dice = sheet.locator('input');
  await dice.first().fill('7');
  const submit = sheet.getByRole('button',{name:'Use dice'});
  assert.ok(await submit.isDisabled());
  for (const die of await dice.all()) await die.fill('5');
  await submit.click();
  const result = page.getByRole('dialog',{name:'Service result'});
  await result.waitFor();
  assert.doesNotMatch(await result.innerText(), /<\/?b>/);
  assert.match(await result.locator('strong').first().innerText(), /^5(, 5)*$/);
});

test('no page errors', () => assert.deepEqual(errors, []));
