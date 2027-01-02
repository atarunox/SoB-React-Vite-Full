import { keepRolls } from './keepRolls.mjs';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';
import { resolve } from 'node:path';
import assert from 'node:assert/strict';
import { IncomingMessage, ServerResponse } from 'node:http';
import { Socket } from 'node:net';

// Run the same Vite middleware in process on hosts without browser loopback.
async function serveLocal(route) {
  const url = new URL(route.request().url());
  const req = new IncomingMessage(new Socket());
  req.method = 'GET';
  req.url = url.pathname + url.search;
  req.headers = {host:url.host, accept:route.request().headers().accept || '*/*'};
  const res = new ServerResponse(req);
  const chunks = [];
  res.write = chunk => { chunks.push(Buffer.from(chunk)); return true; };
  res.end = chunk => {
    if (chunk) res.write(chunk);
    return route.fulfill({status:res.statusCode, body:Buffer.concat(chunks),
      contentType:String(res.getHeader('content-type') || 'application/octet-stream')});
  };
  server.middlewares(req, res);
}

const docs = { 'shared/world': { name: 'Targa Plateau' } };
const writes = [], pages = [], errors = [];
const server = await createServer({
  configFile: false, envFile: false, logLevel: 'error',
  cacheDir: 'node_modules/.vite-walkthrough',
  server: { host: '127.0.0.1', port: 0, hmr: false, watch: null },
  resolve: { alias: { 'firebase/firestore': resolve('tests/memoryFirestore.js') } },
  plugins: [{
    name: 'isolated-gameplay', enforce: 'pre',
    load(id) {
      if (id.endsWith('/firebase/firebaseConfig.js')) return 'export const localMode=!!window.testOffline, db={localMode}, app=null';
    },
    transform(code, id) {
      if (id.endsWith('/src/App.jsx')) return code.replace('function AppShell() {',
        "import {useDeckRegistry} from './context/DeckRegistryContext'; import { useCombatState } from './hooks/useCombatState'; import { useAdventure } from './context/AdventureContext'; import { useWorld } from './context/WorldContext'; function AppShell() { window.game = { registry:useDeckRegistry(), combat:useCombatState(), posse: usePosse(), active: useHero(), adventure: useAdventure(), world: useWorld() };");
    },
  }],
});
let browser, pendingCommit;
async function raceCommits(actions, beforeRelease) {
  let release;
  const gate = new Promise(resolve => { release = resolve; });
  let waiting = 0;
  pendingCommit = () => {
    if (++waiting === 2) {
      beforeRelease?.();
      release();
    }
    return gate;
  };
  const timer = setTimeout(release,6000);
  try {
    await Promise.all(actions.map(action => action()));
    await gate;
    assert.ok(waiting >= 2, 'Both devices must attempt the same commit');
  } finally {
    clearTimeout(timer);
    pendingCommit = null;
    release();
  }
}
async function client(width, offline = false) {
  const page = await browser.newPage({ viewport: { width, height: 850 } });
  await keepRolls(page);
  if (offline) await page.addInitScript(() => { window.testOffline = true; });
  page.setDefaultTimeout(process.env.IN_PROCESS_VITE ? 30000 : 6000);
  if (process.env.IN_PROCESS_VITE) {
    await page.routeWebSocket('ws://127.0.0.1:*/**', socket => socket.send('{"type":"connected"}'));
  }
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', m => { if (m.type() === 'error') errors.push(m.text().slice(0,180)); });
  page.on('dialog', dialog => /^(Add a recovered copy|Close the fight|Completed\.)/.test(dialog.message()) ? dialog.accept() : dialog.dismiss());
  await page.route('**/*', route => {
    if (!route.request().url().startsWith(server.resolvedUrls.local[0])) return route.abort();
    return process.env.IN_PROCESS_VITE ? serveLocal(route) : route.continue();
  });
  await page.exposeFunction('readStore', () => docs);
  await page.exposeFunction('commitChanges', async (reads, changes) => {
    if (pendingCommit) await pendingCommit();
    if (Object.entries(reads).some(([key, value]) =>
      JSON.stringify(docs[key] ?? null) !== JSON.stringify(value))) return false;
    for (const [key, value] of changes) { docs[key] = value; writes.push(key); }
    const snapshot = structuredClone(docs);
    await Promise.all(pages.map(p => p.evaluate(([keys, data]) => {
      for (const key of keys) window.notifyStore?.(key, data);
    }, [changes.map(([key]) => key), snapshot])));
    return true;
  });
  await page.exposeFunction('writeAwards', async updates => {
    for (const [path, patch] of updates) {
      assert.ok(docs[path]);
      docs[path] = { ...docs[path], ...patch };
      writes.push(path);
    }
    const snapshot = structuredClone(docs);
    await Promise.all(pages.map(p => p.evaluate(data => window.notifyStore('heroes', data), snapshot)));
  });
  await page.exposeFunction('writeStore', async (path, value, merge) => {
    writes.push(path);
    if (!value) delete docs[path];
    else docs[path] = merge ? { ...docs[path], ...value } : value;
    const snapshot = structuredClone(docs);
    await Promise.all(pages.map(p => p.evaluate(([key, data]) => window.notifyStore?.(key, data), [path, snapshot])));
  });
  pages.push(page);
  await page.goto(server.resolvedUrls.local[0]);
  await page.waitForFunction(() => window.game?.posse.ready);
  return page;
}
async function click(p, name) {
  const phase = {Adventure:'Explore',Enemies:'Combat',Initiative:'Combat','Fight results':'Rewards','Loot Pool':'Rewards'}[name];
  if (phase) await p.getByRole('navigation',{name:'DM navigation'}).getByRole('button',{name:phase,exact:true}).click();
  if (name==='Stats') {
    await p.getByRole('group',{name:'Switch view'}).getByRole('button',{name:'Hero'}).click();
    await p.getByRole('navigation',{name:'Player navigation'}).getByRole('button',{name:'Hero'}).click();
  }
  return p.getByRole('button', {name, exact: true}).first().click();
}
try {
  await server.listen();
  browser = await chromium.launch({channel: process.env.BROWSER_CHANNEL || 'chrome', headless: true});
  const a = await client(390);
  assert.equal(docs['shared/world'].name, 'Targa Plateau');
  assert.equal(writes.length, 0);
  assert.equal(await a.locator('select').count(),0);
  await click(a,'Create your first hero');
  await a.getByLabel('Hero Name').fill('Test Ranger');
  const starters = () => a.locator('[aria-label="Starting gear"] li.card-row').evaluateAll((rows) => rows.map((r) => r.querySelector('strong').textContent + ' · ' + r.querySelector('strong + small').textContent));
  await a.getByLabel('Class',{exact:true}).selectOption({label:'Outlaw'});
  await a.locator('.keyword-chip').first().click();
  const keywordDialog = a.getByRole('dialog',{name:'Keyword reminders'});
  await keywordDialog.getByText('Starting classes',{exact:true}).waitFor();
  await keywordDialog.getByRole('button',{name:'Close'}).click();
  assert.equal(await a.getByLabel('Hero Name').inputValue(),'Test Ranger');
  await a.getByLabel('Class Card').selectOption({label:'Hitman'});
  assert.deepEqual(await starters(), ['Sawed-Off Shotgun · Hitman','Outlaw Pistol · Outlaw sheet','Bandana · Outlaw sheet']);
  await a.getByLabel('Class',{exact:true}).selectOption({label:'Bandida'});
  await a.getByLabel('Class Card').selectOption({label:'Twin Guns'});
  assert.deepEqual(await starters(), ['Pistol · Bandida sheet','Pistol · Twin Guns']);
  // Keep the boots test deterministic. Random Personal Items can grant Move.
  await a.getByRole('combobox',{name:'Personal Item',exact:true}).selectOption('personal_shackles');
  await click(a, 'Create Hero');
  // Capture both fields together. Sync may temporarily clear the selection.
  const created = await (await a.waitForFunction(() => {
    const h = window.game?.active?.hero;
    return h?.name === 'Test Ranger' && h.id && h.heroClass && {id:h.id, heroClass:h.heroClass};
  })).jsonValue();
  const splitHero=await a.evaluate(()=>game.active.hero);
  console.log('Created hero', created.heroClass);
  await a.getByText('Test Ranger saved',{exact:true}).waitFor();
  await a.locator('.hero-picker').click();
  const picker = a.getByRole('dialog',{name:'Choose a hero'});
  await picker.getByRole('button',{name:'Create new hero'}).click();
  await a.getByRole('dialog',{name:'Create new hero'}).getByLabel('Hero Name').fill('Canceled draft');
  await a.getByRole('dialog',{name:'Create new hero'}).getByRole('button',{name:'Cancel'}).click();
  assert.deepEqual(await a.evaluate(()=>game.posse.posse.map(h=>h.name)),['Test Ranger']);
  const b = await client(1100);
  await b.waitForFunction(() => window.game.active.hero?.name === 'Test Ranger');
  assert.match(await b.evaluate(()=>game.posse.posse[0].gear['Main Hand'].id), /^pistol/);
  // Twin Guns starts with two separate Pistols, one in each hand.
  assert.match(await b.evaluate(()=>game.posse.posse[0].gear['Off Hand'].id), /^pistol/);
  assert.equal(await b.evaluate(()=>game.posse.posse[0].inventory.length),0);
  // The battle below was written for a Hero who acts first.
  await a.evaluate(id => game.posse.updateHero(id, {gold: 321, stats: {...game.posse.posse[0].stats, Initiative: 6}}), created.id);
  await b.waitForFunction(() => game.posse.posse[0]?.gold === 321);
  await b.waitForFunction(() => game.active.hero?.gold === 321);
  await Promise.all([
    a.evaluate(id => game.posse.updateHero(id, {gold: 250}), created.id),
    b.evaluate(id => game.posse.updateHero(id, {xp: 45}), created.id),
  ]);
  for (const p of pages) await p.waitForFunction(() => game.active.hero?.gold === 250 && game.active.hero.xp === 45);
  console.log('World and active hero synced, concurrent XP and gold preserved');
  const move = () => a.getByText('Move', {exact:true}).first().locator('..').locator('strong').innerText();
  assert.equal(await move(),'D6');
  await a.evaluate(async () => {
    const { setHouseRule } = await import('/src/utils/houseRules.js');
    const { hexcrawlGear } = await import('/src/data/items/hexcrawlGear.js');
    setHouseRule('hexEnabled', true);
    const hero = game.active.hero;
    const boots = hexcrawlGear.find(g => g.id === 'hx_clockwork_boots');
    await game.posse.updateHero(hero.id, {gear: {...hero.gear, Feet: boots}});
    setHouseRule('hexEnabled', false);
  });
  await click(a, 'Town');
  await a.waitForFunction(() => !document.body.innerText.includes('Loading…') && !document.body.innerText.includes('Incoming hits,'));
  await click(a, 'Stay at Hotel');
  await b.waitForFunction(() => game.active.hero.lodging === 'Hotel');
  console.log('Hotel selection synced');
  await click(a, 'Stats');
  assert.equal(await move(), 'D6+2');
  await click(b, 'DM');
  await click(b, 'Adventure');
  await b.getByLabel('Mission objective').selectOption('fights');
  await click(b, 'Start Adventure');
  await a.waitForFunction(() => game.adventure.state.active);
  const search = a.locator('.player-search').first();
  await search.getByRole('button',{name:'Bandages',exact:true}).click();
  await b.waitForFunction(()=>game.active.hero.startingBagChoice==='Bandages');
  assert.equal(await a.getByRole('button',{name:'Hire an Ally'}).count(),0);
  const sheet=a.getByRole('dialog',{name:/Scavenge ·/});
  await click(a,'Scavenge');
  const face = name=>sheet.getByRole('button',{name,exact:true}).click();
  await face('Physical');
  for(const n of ['6','2','6']) await face(n);
  await face('Use dice');
  await sheet.getByText(/Tile marked/).waitFor();
  assert.equal(await sheet.locator('section').count(),2);
  await face('Close');
  await b.waitForFunction(()=>game.adventure.state['fit:1']?.scav===1);
  assert.ok(await a.locator('.topbar').evaluate(n=>n.scrollWidth<=n.clientWidth));
  console.log('Side Bag choice and two Scavenge cards from one physical roll synced');
  await click(b, 'Roll Hold Back the Darkness');
  await a.waitForFunction(() => game.adventure.state.turn === 2);
  const darkness = await a.evaluate(() => game.adventure.state.darkness);
  // The tile fixes its Threat deck when drawn. The battle fixture uses Mines
  // Tentacles, and Targa now has its own deck.
  await b.evaluate(() => game.world.setWorld('Mines'));
  for (const p of [a,b]) await p.waitForFunction(() => game.world.world === 'Mines');
  // This sync case needs a single depth step. A dead end adds a Cross
  // Passage first, which adventureWalkthrough tests separately.
  await b.evaluate(async()=>{
    const {MAP_DECKS}=await import('/src/data/maps/index.js');
    const pool=MAP_DECKS.Mines.flatMap(c=>Array(c.copies || 1).fill(c));
    const index=pool.findIndex(c=>c.id==='long_passage');
    if (index<0) throw Error('Missing Long Passage');
    window.originalRandom=Math.random;
    Math.random=()=>(index+0.5)/pool.length;
  });
  await click(b,'Map');
  try { await click(b, 'Draw Map Tile'); }
  finally { await b.evaluate(()=>{Math.random=window.originalRandom;}); }
  await a.waitForFunction(() => game.adventure.state.depth === 1);
  assert.equal(await a.evaluate(() => game.adventure.state.mission.tiles.at(-1).world), 'Mines');
  await Promise.all([
    a.evaluate(() => game.adventure.advanceDepth()),
    b.evaluate(() => game.adventure.advanceDarkness()),
  ]);
  for (const p of pages) {
    await p.waitForFunction(before => game.adventure.state.depth === 2 && game.adventure.state.darkness === before - 1, darkness);
    assert.equal(await p.evaluate(() => game.active.hero.gear.Feet?.id), 'hx_clockwork_boots');
  }
  console.log('Adventure started, depth and darkness synced, equipped boots retained');
  const hp = await a.evaluate(() => game.active.hero.currentHealth);
  await click(a,'Manual entry');
  const panel = a.getByRole('dialog');
  await panel.locator('select').first().selectOption({label: 'Enemy attack'});
  await panel.locator('[name=dice]').fill('2');
  await panel.locator('[name=target]').fill('2');
  await panel.locator('[name=damage]').fill('1');
  await a.evaluate(() => {
    const random = Math.random;
    const dice = [.99,.99,0,0,0,0];
    Math.random = () => dice.length ? dice.shift() : random();
    window.restoreRandom = () => { Math.random = random; };
  });
  await click(a, 'Roll attack & apply');
  await a.evaluate(() => window.restoreRandom());
  await b.waitForFunction(hp => game.active.hero.currentHealth === hp - 2, hp);
  await click(a,'Close');
  await a.getByTitle('Undo last stat change').click();
  await b.waitForFunction(hp => game.active.hero.currentHealth === hp, hp);
  await a.getByTitle('Redo last undone change').click();
  await b.waitForFunction(hp => game.active.hero.currentHealth === hp - 2, hp);
  await click(a,'Healing');
  await click(a, 'Roll D3 & heal');
  await b.waitForFunction(hp => game.active.hero.currentHealth > hp - 2, hp);
  await click(a,'Close');
  await a.evaluate(()=>game.active.updateHero({currentGrit:1,upgradeTree:[{name:'Barrage'}]}));
  await b.waitForFunction(()=>game.active.hero.currentGrit===1);
  await click(a,'Attack');
  await panel.locator('.weapon-list').getByRole('button',{name:/Pistol/}).first().click();
  await panel.getByRole('button',{name:/Basic melee/}).waitFor();
  await panel.getByRole('button',{name:/Barrage/}).click();
  await panel.getByRole('button',{name:/Why\?/}).click();
  await panel.getByText('Barrage · +1 shot').waitFor();
  await click(a,'Attack an Enemy that is only on the table');
  await panel.locator('[name=defense]').fill('3');
  await click(a, 'Roll hero attack');
  await panel.getByText(/Total wounds dealt/).waitFor();
  await click(a,'Close');
  await b.waitForFunction(()=>game.active.hero.currentGrit===0 && game.active.hero.attackUses?.some(u=>u.limit==='turn'));
  await click(a,'Attack');
  await panel.locator('.weapon-list').getByRole('button',{name:/Pistol/}).first().click();
  assert.ok(await panel.getByRole('button',{name:/Barrage/}).isDisabled());
  await click(a,'Close');
  await click(a,'Manual entry');
  await panel.locator('select').first().selectOption({label:'Hero attack'});
  assert.equal(await panel.getByLabel('Weapon',{exact:true}).inputValue(),'ranged:Main Hand');
  assert.equal(await panel.locator('[name=dice]').inputValue(),'2');
  assert.equal(await panel.locator('option[value=ranged]').count(),0);
  await panel.getByLabel('Weapon',{exact:true}).selectOption({label:'Basic melee'});
  assert.equal(await panel.locator('[name=target]').inputValue(),'4');
  await click(a,'Close');
  console.log('Equipped pistol, bonus shots, Grit charge and turn limit synced. Enemy attack, undo, redo and healing synced');
  await (await import('./battleWalkthrough.mjs')).battle(a, b, click);
  await click(b, 'Return to town');
  await a.waitForFunction(() => !game.adventure.state.active);
  // The Town stay is shared once, by whichever phone gets there first.
  await a.waitForFunction(() => game.adventure.state.townShared?.arrival === game.adventure.state.mission.arrival);
  await a.waitForTimeout(500);
  let totalWrites = writes.length;
  await a.reload();
  await a.waitForFunction(() => window.game?.active.hero?.xp === 165);
  await click(a, 'Stats');
  assert.equal(await a.evaluate(() => game.active.hero.gear.Feet?.id), 'hx_clockwork_boots');
  assert.equal(await move(), 'D6+2');
  assert.equal(writes.length, totalWrites, 'Reload must not write to the shared campaign');
  await click(b, 'Adventure');
  await (await import('./adventureWalkthrough.mjs')).journey(a,b,click,raceCommits);
  await (await import('./keywordsWalkthrough.mjs')).keywords(a,b,docs,writes,raceCommits,click);
  await (await import('./chartDelivery.mjs')).checkCharts(a,b,raceCommits);
  await (await import('./tileWalkthrough.mjs')).checkTileMoves(a,b);
  totalWrites = writes.length;
  const local = await client(375, true);
  await local.evaluate(() => game.posse.addHero({id:'solo', name:'Solo', gold:47, xp:10,
    heroClass:'Bandida', keywords:['Traveler'], flags:{spiritGuide:{value:2,name:'Wolf'}}}));
  await local.waitForFunction(() => game.active.hero?._classKeywordsFilled);
  assert.deepEqual(await local.evaluate(() => game.active.hero.keywords), ['Traveler','Outlaw']);
  await local.evaluate(() => game.active.updateHero({keywords:['Traveler']}));
  await local.evaluate(() => game.active.updateHero({gold:50}));
  await local.waitForFunction(() => JSON.parse(localStorage.getItem('posse'))[0]?.gold === 50);
  await local.reload();
  await local.waitForFunction(() => window.game?.active.hero?.gold === 50);
  await local.evaluate(() => game.posse.removeHero('solo'));
  await local.getByText('Save history & recovery').click();
  await local.locator('summary').filter({hasText:'1 hero'}).first().click();
  await click(local, 'Restore copy');
  await local.waitForFunction(() => game.active.hero?.name === 'Solo (recovered)');
  assert.equal(await local.evaluate(() => game.active.hero.gold), 50);
  await local.reload();
  await local.waitForFunction(() => window.game?.active.hero?.name === 'Solo (recovered)');
  assert.deepEqual(await local.evaluate(() => {
    const h = game.active.hero;
    return [h.keywords,h._classKeywordsFilled,h.flags.spiritGuide];
  }), [['Traveler'],true,{value:2,name:'Wolf'}]);
  await click(local,'DM');
  await click(local,'Adventure');
  await local.getByLabel('Mission objective').selectOption('clues');
  await click(local,'Start Adventure');
  await local.getByLabel('Explore dice mode').selectOption('manual');
  await local.evaluate(()=>{window.prompt=()=>null;});
  await click(local,'Enter Hold Back the Darkness');
  assert.equal(await local.evaluate(()=>game.adventure.state.turn),1);
  await local.evaluate(()=>{window.prompt=()=> '4 5';});
  await click(local,'Enter Hold Back the Darkness');
  await local.waitForFunction(()=>game.adventure.state.lastRoll?.roll===9);
  await local.getByLabel('Explore dice mode').selectOption('auto');
  await local.evaluate(() => game.world.setWorld('Caverns of Cynder'));
  await local.evaluate(async () => {
    const deck = (await import('/src/data/maps/index.js')).MAP_DECKS['Caverns of Cynder'];
    const index = deck.findIndex(c=>c.name==='Statue Chamber');
    window.savedRandom = Math.random;
    const n = (list) => list.reduce((sum, c) => sum + (c.copies || 1), 0);
    Math.random = () => (n(deck.slice(0, index)) + 0.5) / n(deck);
  });
  await click(local,'Map');
  try { await click(local,'Draw Map Tile'); }
  finally { await local.evaluate(()=>{Math.random=window.savedRandom;}); }
  await local.waitForFunction(()=>game.adventure.state.mission.tiles.at(-1)?.name==='Statue Chamber');
  await local.waitForFunction(()=>document.querySelector('.explore-tile img')?.naturalWidth>0);
  const advanced = local.getByRole('button',{name:'Play Stone Sentry'});
  assert.equal(await advanced.isVisible(),false);
  await local.getByText('Reveal advanced encounter',{exact:true}).click();
  await advanced.click();
  await click(local,'Resume encounter');
  await click(local,'Reveal card details');
  await local.getByText('Take D3 Burning markers.',{exact:true}).first().waitFor();
  await click(local,'Resolve encounter');
  await local.evaluate(() => game.world.setWorld('Jargono'));
  await click(local,'Map');
  await click(local,'Draw Map Tile');
  await local.waitForFunction(()=>game.adventure.state.mission.tiles.at(-1)?.key?.startsWith('jargono_'));
  await click(local,'Clear passage');
  console.log('Cynder map, optional advanced Encounter and switch to Jargono verified.');
  await local.evaluate(async()=>{
    const {adventure,combat:{battle},posse}=game;
    const h=posse.posse[0], id=h.id||h.localId;
    const track=adventure.state;
    const old={state:track,patch:{depth:99},updateAdventure:adventure.updateAdventure};
    adventure.updateAdventure({turn:track.turn+1});
    if(await battle.commit(f=>f,[],false,old))throw Error('Stale local adventure accepted');
    adventure.updateAdventure({turn:track.turn});
    await posse.updateHero(id,()=>({xp:(h.xp||0)+1}),{atomic:true});
    if(await battle.commit(f=>f,[{id,xp:999}]))throw Error('Stale local payout accepted');
    await posse.updateHero(id,()=>({xp:h.xp}),{atomic:true});
    battle.dismiss();
  });
  await click(local,'Adventure');
  await click(local,'Add clue');
  await local.getByText(/Objective met/).waitFor();
  await local.reload();
  await local.waitForFunction(() => window.game?.adventure.state.mission?.clues === 1);
  await click(local,'Adventure');
  await click(local,'Return to town');
  await click(local,'Town');
  await local.getByRole('button',{name:'Roll Travel Hazard'}).waitFor();
  await click(local,'Enemies');
  await local.evaluate(() => game.world.setWorld('Mines'));
  await local.getByLabel('Threat level').selectOption('high');
  await local.evaluate(async () => {
    const {threatPool} = await import('/src/utils/threatDraw.js');
    const pool = threatPool('Mines','high').cards;
    const index = pool.findIndex(c => c.name === '2 Ancient Horrors');
    if (index < 0) throw Error('Missing printed Ancient Horrors');
    window.originalRandom = Math.random;
    // Cards are drawn by how many copies the deck holds.
    const n = (list) => list.reduce((sum, c) => sum + (c.copies || 1), 0);
    Math.random = () => (n(pool.slice(0, index)) + 0.5) / n(pool);
  });
  try {
    await local.getByRole('button',{name:/Draw Threat Card .*Mines/}).click();
  } finally {
    await local.evaluate(() => { Math.random = window.originalRandom; });
  }
  await local.getByText(/standing$/).first().waitFor();
  const scan = local.locator('.threat-face:visible .threat-scan').first();
  await scan.click();
  const enlarged = local.getByRole('dialog',{name:'Threat: 2 Ancient Horrors'});
  await enlarged.locator('img').evaluate(img=>img.decode());
  assert.match(await enlarged.locator('img').getAttribute('src'),/mines-high-2-ancient-horrors.webp$/);
  await enlarged.getByRole('button',{name:'Zoom'}).click();
  await enlarged.getByRole('button',{name:'Fit'}).click();
  await enlarged.getByRole('button',{name:'Close'}).click();
  assert.match(await local.locator('.threat-face:visible').first().innerText(),/2×\s*Ancient Horror/);
  assert.deepEqual(await local.evaluate(() => {
    const [g] = JSON.parse(localStorage.getItem('sob_field_v1')).groups;
    return [g.name, g.count, g.modifiedStats.health];
  }), ['Ancient Horror',2,36]);
  await local.getByRole('button',{name:'Wound',exact:true}).first().click();
  await local.waitForFunction(() => JSON.parse(localStorage.getItem('sob_field_v1')).groups[0].figures?.[0]?.wounds === 1);
  await local.reload();
  await local.getByText(/#1 · .* HP/).first().waitFor();
  await scan.locator('img').evaluate(img=>img.decode());
  assert.equal(await local.evaluate(() => JSON.parse(localStorage.getItem('sob_field_v1')).groups[0].figures[0].wounds),1);
  // Local saves must reject the same stale actions as cloud transactions,
  // even if both requests are made before React renders the first change.
  assert.deepEqual(await local.evaluate(async()=>{
    const h=game.posse.posse[0], id=h.id || h.localId;
    const opts={atomic:true,expected:{xp:h.xp},requirePatch:true};
    const edit=()=>game.posse.updateHero(id,x=>({xp:(x.xp||0)+1}),opts);
    const results=await Promise.all([edit(),edit(),game.posse.updateHero(id,()=>null,{atomic:true,requirePatch:true})]);
    await game.posse.updateHero(id,()=>({xp:h.xp}),{atomic:true});
    return results;
  }),[true,false,false]);
  await (await import('./navigationWalkthrough.mjs')).navigation(local,click);
  // Starting an Adventure set this Hero to 1 Grit. The next check spends two.
  assert.equal(await local.evaluate(() => game.active.hero.currentGrit), 1);
  await local.evaluate(() => game.active.updateHero({currentGrit:2}));
  await local.waitForFunction(() => game.active.hero.currentGrit === 2 &&
    document.querySelector('[data-stat="Grit"] strong')?.innerText.startsWith('2'));
  await (await import('./heroDashboardWalkthrough.mjs')).heroDashboard(local,click);
  await (await import('./boardWalkthrough.mjs')).boardRound(local,click);
  assert.equal(writes.length, totalWrites, 'Local mode must not contact the shared campaign');
  console.log('Local save, reload, removal and recovery passed');
  await Promise.all(pages.splice(0).map(p=>p.close()));
  for (const key of Object.keys(docs)) delete docs[key];
  docs['shared/world']={name:'Targa Plateau'};
  const player=await client(390);
  await player.evaluate(h=>game.posse.addHero(h),splitHero);
  await (await import('./splitBattleWalkthrough.mjs')).splitBattle(player,await client(390),click);
  await Promise.all(pages.splice(0).map(p=>p.close()));
  for (const key of Object.keys(docs)) delete docs[key];
  docs['shared/world']={name:'Mines'};
  const campPlayer=await client(390);
  await campPlayer.evaluate(h=>game.posse.addHero(h),splitHero);
  const campDM=await client(390);
  await click(campDM,'DM');
  await click(campDM,'Town');
  await campDM.getByLabel('Which Town').selectOption('vikingCamp');
  await click(campDM,'Set up Camp');
  await campDM.getByLabel('Or pick the result').selectOption('15');
  await click(campDM,'Use this event');
  await click(campPlayer,'Town');
  await campPlayer.locator('.camp-place').filter({hasText:'Campfire'}).click();
  await click(campPlayer,'Visit');
  await campDM.waitForFunction(()=>Object.values(game.adventure.state.camp.stay.visits).includes('campfire'));
  await campDM.evaluate(()=>{ window.oldRand=Math.random; Math.random=()=>0.45; });
  await click(campDM,'End the Day');
  await campDM.getByRole('dialog').getByRole('button',{name:'End the Day'}).click();
  await click(campDM,'Day 2');
  await campDM.evaluate(()=>{ Math.random=window.oldRand; });
  await campPlayer.waitForFunction(()=>game.adventure.state.camp.stay.day===2);
  await campPlayer.reload();
  await campPlayer.waitForFunction(()=>window.game?.adventure.state.camp?.stay.day===2);
  assert.deepEqual(await campPlayer.evaluate(()=>game.adventure.state.camp.stay.visits),{});
  console.log('Viking Camp event, visit, night and next day synced across reload.');
  await Promise.all(pages.splice(0).map(p=>p.close()));
  for (const key of Object.keys(docs)) delete docs[key];
  docs['shared/world']={name:'Mines'};
  const mapPlayer=await client(390);
  await mapPlayer.evaluate(h=>game.posse.addHero(h),splitHero);
  const mapDM=await client(390);
  await (await import('./mapLootWalkthrough.mjs')).drawWithLoot(mapPlayer,mapDM,click);
  await (await import('./villageWalkthrough.mjs')).checkVillage(mapPlayer,mapDM,click);
  await Promise.all(pages.splice(0).map(p=>p.close()));
  for (const key of Object.keys(docs)) delete docs[key];
  docs['shared/world']={name:'Mines'};
  const western=await client(390);
  await western.evaluate(h=>game.posse.addHero(h),splitHero);
  await (await import('./themeWalkthrough.mjs')).checkTheme(western,await client(390),click);
  await Promise.all(pages.splice(0).map(p=>p.close()));
  for (const key of Object.keys(docs)) delete docs[key];
  docs['shared/world']={name:'Mines'};
  const slotPlayer=await client(390);
  await slotPlayer.evaluate(h=>game.posse.addHero(h),splitHero);
  await (await import('./campaignWalkthrough.mjs')).checkCampaigns(slotPlayer,await client(390),click);
  await Promise.all(pages.splice(0).map(p=>p.close()));
  for (const key of Object.keys(docs)) delete docs[key];
  const safety = await import('./syncSafetyWalkthrough.mjs');
  await safety.syncSafety(await client(390),await client(390),click,raceCommits);
  await Promise.all(pages.splice(0).map(p=>p.close()));
  for (const key of Object.keys(docs)) delete docs[key];
  docs['shared/world']={name:'Mines'};
  await safety.sharedCardSafety(await client(390),await client(390),raceCommits);
  assert.equal(docs['shared/world'].name,'Mines');
  assert.deepEqual(errors, []);
  console.log('Adventure ended and hero reloaded without browser errors');
} catch (err) {
  console.error(err.stack, errors.slice(0,5));
  for (const p of pages) console.log((await p.locator('body').innerText()).slice(-700));
  process.exitCode = 1;
} finally {
  await browser?.close();
  await server.close();
}

