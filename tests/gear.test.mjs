import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createServer} from 'vite';
import {cardIdOf, equipItem, equippedItems, fitsSlot, newItem, separateCopies} from '../src/utils/items.js';
import {attachUpgrade, canAttach} from '../src/utils/upgradeSlots.js';
import {CLASS_STARTING_GEAR, grantStartingGear, missingStartingGear, startingGearFor} from '../src/data/items/startingGear.js';
import {gearCards} from '../src/data/items/gearCards.js';
import {HERO_CLASS_CARDS} from '../src/data/heroClassCards.js';
import {calculateCurrentStats} from '../src/utils/calculateStats.js';
import {applyChoices, getAttackOptions, weaponProfile} from '../src/utils/attackOptions.js';

const card = id => structuredClone(gearCards.find(c => c.id === id));
const names = hero => [...equippedItems(hero.gear).map(e => e.item), ...hero.inventory].map(i => i.name).sort();
const stats = {Combat:2, 'Melee To-Hit':'4+', 'Ranged To-Hit':'4+'};
const make = (heroClass, startingItems) => {
  const hero = {heroClass, stats, selectedClassCard:startingItems && {name:'x', startingItems}};
  return {...hero, ...grantStartingGear(hero)};
};

test('every class with a printed source starts with its gear equipped or in the inventory', () => {
  const expected = {
    Bandida:['Pistol'], Bandido:['Pistol'], Gunslinger:['Pistol'], 'Saloon Girl':['Hold-Out Pistol'],
    'US Marshal':['Marshal Badge','Shotgun'], Prospector:['Heavy Pick Axe',"Miner's Canteen"], Drifter:['Trusty Pistol'],
    'Frontier Doc':["Doc's Bag"], Cowboy:['Bandana','Lasso','Pistol'], Orphan:['Pistol'], 'Wandering Samurai':["Wanderer's Katana"], 'Dark Stone Shaman':['Dark Stone Satchel','Shaman Staff'],
    'Jargono Native':['Dark Stone Blade','Tribal Shield'],
    'Indian Scout':['Carbine','Indian Hatchet'], Lawman:['Peacekeeper Pistol','Sheriff Badge'], Preacher:['Holy Book'], Rancher:['Hunting Rifle'],
    'Trederran Veteran':['Trusty Trench Pistol',"Veteran's Breath Mask",'Worn Trench Coat'],
  };
  for (const [name, items] of Object.entries(expected)) assert.deepEqual(names(make(name)), items, name);
  assert.equal(Object.keys(CLASS_STARTING_GEAR).length, Object.keys(expected).length + 1 + 10 + 10); // plus Outlaw, Gambler, the Adventure and Forbidden Fortress Heroes
  for (const name of ['Homebrew']) assert.equal(startingGearFor({heroClass:name}).known, false);
});

test('every class card item has a definition', () => {
  for (const [heroClass, {classCards}] of Object.entries(HERO_CLASS_CARDS)) for (const c of classCards) {
    const cards = startingGearFor({heroClass, selectedClassCard:c}).cards;
    for (const item of cards) assert.ok(!item.id.startsWith('starter-'), c.name + ': ' + item.name);
  }
});

test('Twin Guns gets two separate Pistols, and granting twice adds nothing', () => {
  const hero = make('Bandida', ['Pistol']);
  const [a, b] = [hero.gear['Main Hand'], hero.gear['Off Hand']];
  assert.deepEqual([a.name, b.name], ['Pistol','Pistol']);
  assert.notEqual(a.id, b.id);
  assert.equal(missingStartingGear(hero).length, 0);
  assert.deepEqual(names({...hero, ...grantStartingGear(hero)}), ['Pistol','Pistol']);
  assert.equal(getAttackOptions(hero).find(o => o.id === 'ranged:both').parts.length, 2);
});

test('starting gear never replaces what a Hero is holding', () => {
  const held = {id:'custom', name:'Custom', slot:'Hand Weapon'};
  const hero = {heroClass:'US Marshal', gear:{'Main Hand':held}, inventory:[]};
  const next = grantStartingGear(hero);
  assert.equal(next.gear['Main Hand'], held);
  assert.equal(next.gear['Off Hand'], undefined);
  assert.deepEqual(next.inventory.map(i => i.name), ['Shotgun']);
});

test('copies get their own id and keep their card', () => {
  const p = card('pistol');
  const next = separateCopies({gear:{}, inventory:[p, {...p}, {name:'Odd', slot:'Misc'}]});
  assert.equal(new Set(next.inventory.map(i => i.id)).size, 3);
  assert.equal(cardIdOf(next.inventory[1]), 'pistol');
  assert.equal(separateCopies({gear:{}, ...next}), null, 'settles after one pass');
  const rifle = card('repeating_rifle');
  assert.equal(separateCopies({gear:{'Main Hand':rifle,'Off Hand':rifle}, inventory:[]}), null);
});

test('ids made by the loot pool, saloon and shops lead back to the card', () => {
  for (const id of ['pistol', 'pistol::1766600000000::ab12cd', 'pistol_1766600000000_42', newItem(card('pistol')).id])
    assert.equal(weaponProfile({...card('pistol'), id}).range, 6, id);
});

test('every gear card that can be worn has a slot', () => {
  const slots = ['Main Hand','Off Hand','Head','Torso','Coat','Gloves','Hands','Pants','Feet','Shoulders','Face','Necklace',
    'Belt','Ring','Light Source','Container','Ally','Misc','Mark','Charm','Book','Injection','Blessed Aura','Ammo','Transport',
    'Badge','Glyph','Arrow','Extra 1','Extra 2'];
  const used = new Set(['Consumable','Tonic','Whiskey','Explosive','Hatchet','Transport Upgrade','Saddle','Spurs','Upgrade']);
  for (const c of gearCards) if (!used.has(c.slot)) assert.ok(slots.some(s => fitsSlot(c, s)), c.id + ' ' + c.slot);
  assert.ok(fitsSlot(card('traveling_boots'), 'Feet'));
  assert.ok(fitsSlot(card('battle_hat'), 'Head'));
  assert.ok(!fitsSlot(card('battle_hat'), 'Feet'));
  assert.ok(!fitsSlot(card('pistol'), 'Extra 1'));
});

test('swapping weapons neither loses nor duplicates them', () => {
  const [rifle, knife, gun] = ['repeating_rifle','hunting_knife','pistol'].map(card);
  let hero = {gear:{}, inventory:[rifle, knife, gun]};
  const total = () => names(hero);
  const all = total();
  for (const [slot, id] of [['Main Hand',rifle.id], ['Off Hand',knife.id], ['Main Hand',gun.id], ['Off Hand',rifle.id], ['Main Hand','']]) {
    hero = {...hero, ...equipItem(hero, slot, id)};
    assert.deepEqual(total(), all, slot + ' ' + id);
  }
  assert.equal(equippedItems(hero.gear).length, 0);
  assert.equal(equipItem(hero, 'Main Hand', 'missing'), null);
});

test('a two-handed weapon counts once and upgrades add their bonus', () => {
  const shovel = card('coal_shovel');
  const total = gear => calculateCurrentStats({stats, gear}).stats;
  assert.equal(total({'Main Hand':shovel,'Off Hand':shovel}).Combat, 3);
  const gun = {...card('pistol'), upgradeSlots:2};
  const blade = {id:'u1', name:'Axe Blade Attachment', type:'upgrade', requires:'Gun', tags:['Upgrade','Bayonet','Rust'],
    effects:['+1 Combat.'], modifiers:{combat:1}};
  const hero = {stats, gear:{'Main Hand':gun}, inventory:[blade, {...blade, id:'u2', name:'Chain Blade Attachment'}]};
  const next = attachUpgrade(hero, 'u1', 'pistol');
  assert.deepEqual(next.inventory.map(i => i.id), ['u2']);
  assert.equal(total(next.gear).Combat, 3);
  assert.equal(canAttach(hero.inventory[1], next.gear['Main Hand']), false, 'one Bayonet per Gun');
  assert.equal(canAttach(blade, card('hunting_knife')), false);
  const rifle = card('repeating_rifle');
  const two = attachUpgrade({gear:{'Main Hand':rifle,'Off Hand':rifle}, inventory:[blade]}, 'u1', rifle.id);
  assert.equal(two.gear['Off Hand'].upgrades.length, 1);
});

test('a melee Free Attack uses its own Combat and no other weapon bonus', () => {
  const dagger = {id:'mine_phase_dagger', name:'Phase Dagger', slot:'Hand Weapon', effects:['Free Attack (once per Fight).','+1 Combat.']};
  const hatchet = {id:'indian_hatchet', name:'Indian Hatchet', slot:'Hand Weapon', tags:['Blade'], effects:['Your Combat Hits are +1 Damage']};
  const hero = {stats:{...stats, Combat:4}, gear:{'Main Hand':hatchet, 'Off Hand':dagger}};
  assert.equal(calculateCurrentStats(hero).stats.Combat, 4);
  const [normal, free] = getAttackOptions(hero);
  assert.deepEqual([normal.parts[0].dice, normal.parts[0].damage, normal.free], [4, 1, false]);
  assert.deepEqual([free.parts[0].dice, free.parts[0].damage, free.parts[0].damageDie, free.free], [1, 0, 'Peril', true]);
});

test('town shops: weapon stats match the shop text and work', async t => {
  const server = await createServer({configFile:false, envFile:false, logLevel:'silent',
    server:{middlewareMode:true, hmr:false, watch:null}, optimizeDeps:{noDiscovery:true}});
  t.after(() => server.close());
  const seen = new Map(), visited = new Set();
  const walk = x => {
    if (!x || typeof x !== 'object' || visited.has(x)) return;
    visited.add(x);
    if (x.id && x.name && x.slot) seen.set(x.id, x);
    Object.values(x).forEach(walk);
  };
  const files = fs.readdirSync('src/data/townLocations', {recursive:true}).filter(f => f.endsWith('.js'));
  for (const f of files) walk(Object.values(await server.ssrLoadModule('/src/data/townLocations/' + f)));
  let guns = 0;
  for (const item of seen.values()) {
    if (!['Gun','Bow','Hand Weapon'].includes(item.slot)) continue;
    const p = weaponProfile(item);
    assert.ok(p, item.id);
    for (const o of getAttackOptions({stats, gear:{'Main Hand':item}})) {
      const all = applyChoices(o, Object.fromEntries(o.choices.map(c => [c.id, c.max])));
      for (const part of all.parts) assert.ok([part.dice, part.toHit, part.damage].every(Number.isFinite), item.id);
    }
    if (p.type !== 'ranged') continue;
    guns++;
    const text = item.effects.join(' / ');
    assert.ok(!p.check, item.id + ' has no checked profile');
    assert.equal(p.range, Number(text.match(/Range\W*(\d+)/)[1]), item.id);
    const shots = text.match(/Shots\W*(\d+)/);
    assert.equal(p.shots, shots ? Number(shots[1]) : 'Spirit', item.id);
    assert.equal(p.hitDie || 6, /D8 for To/.test(text) ? 8 : 6, item.id);
  }
  assert.ok(guns > 20, String(guns));
});

test("an Outlaw Pistol only gets Critical Hits against adjacent targets", () => {
  const gun = {id:'outlaw_pistol', name:'Outlaw Pistol', slot:'Gun'};
  const o = getAttackOptions({stats, gear:{'Main Hand':gun}}).find(x => x.type === 'ranged');
  assert.equal(o.parts[0].canCrit, false);
  assert.equal(applyChoices(o, {[o.choices[0].id]:1}).parts[0].canCrit, true);
  const both = getAttackOptions({stats, gear:{'Main Hand':gun, 'Off Hand':{...gun, id:'outlaw_pistol::2'}}}).find(x => x.id === 'ranged:both');
  assert.equal(both.choices.length, 0, 'never when firing two guns');
});

test('shop items that only have tags still fit, and tokens never do', () => {
  assert.ok(fitsSlot({name:'Loodus Saw', tags:['Gear','Hand Weapon']}, 'Main Hand'));
  assert.ok(fitsSlot({name:'Filter Mask', tags:['Gear','Clothing','Face']}, 'Face'));
  assert.ok(!fitsSlot({name:'Whiskey', tags:['Gear','Whiskey','Token']}, 'Extra 1'));
});

test("Doc's Office injections fill their slot, count, and are limited to one", async t => {
  const server = await createServer({configFile:false, envFile:false, logLevel:'silent',
    server:{middlewareMode:true, hmr:false, watch:null}, optimizeDeps:{noDiscovery:true}});
  t.after(() => server.close());
  const {performInjectionPurchase:buy} = await server.ssrLoadModule('/src/utils/locationHandlers/docsOfficeServices.js');
  const {tokenGrant} = await server.ssrLoadModule('/src/components/TownTab/townTabHelpers.jsx');
  const {shopDataById} = await server.ssrLoadModule('/src/data/shopDataByID.js');
  assert.ok(shopDataById.docsOffice);
  const file = fs.readdirSync('src/data/townLocations', {recursive:true}).find(f => /injections\.js$/i.test(f));
  const {default:list} = await server.ssrLoadModule('/src/data/townLocations/' + file);
  const item = list.find(i => i.id === 'inj_sycorrath');
  const hero = {id:'a', gold:600, currentCorruption:1, stats:{Initiative:4}, move:0, gear:{}};
  const {patch} = await buy({hero, item, io:{pay:() => true}});
  assert.deepEqual([patch.gold, patch.currentCorruption, patch.gear.Injection.name], [350, 2, item.name]);
  const after = calculateCurrentStats({...hero, ...patch}).stats;
  assert.deepEqual([after.Initiative, after.Move], [5, 1]);
  let asked = 0;
  const second = await buy({hero:{...hero, ...patch}, item:list[0], io:{pay:() => { asked++; return true; }}});
  assert.equal(second.patch, undefined);
  assert.equal(asked, 0, 'no payment is asked for');
  assert.deepEqual(tokenGrant({name:'Scavenger Rot Gut', effects:['Gain 1 Whiskey Token.']}), {type:'Whiskey', amount:1});
  assert.equal(tokenGrant({name:'Pistol', effects:['Range 6']}), null);
});

test('every token a shop sells has its rules text', async () => {
  const { flattenTokens } = await import('../src/data/SidebagLibrary.js');
  const known = new Set(flattenTokens().filter((t) => t.description).map((t) => t.name.toLowerCase()));
  const sold = new Set();
  const shops = import.meta.dirname + '/../src/data/townLocations';
  for (const f of fs.readdirSync(shops, { recursive: true }).filter((f) => /\.jsx?$/.test(f))) {
    for (const m of fs.readFileSync(`${shops}/${f}`, 'utf8').matchAll(/grantsToken: \{ type: '([^']+)'|"type": "([^"]+)",\s*"amount"|Gain (?:\d|D3|D6) ([A-Z][A-Za-z ]+?) (?:Side Bag )?Tokens?\b/g)) sold.add(m[1] || m[2] || m[3]);
  }
  // Resources, not Side Bag Tokens.
  const notBag = ['Scrap', 'Tech', 'Revive', 'Magik'];
  const missing = [...sold].filter((n) => !known.has(n.toLowerCase())).sort();
  assert.ok(sold.size > 5);
  assert.deepEqual(missing.filter((n) => !notBag.includes(n)), []);
});

test('recovered cards give their printed stats and attack bonuses', async () => {
  const {otherWorldArtifacts} = await import('../src/data/items/otherWorldArtifacts.js');
  const art = id => structuredClone(otherWorldArtifacts.find(c => c.id === id));
  const totals = item => calculateCurrentStats({stats, maxHealth:10, maxSanity:10, gear:{x:newItem(item)}}).stats;
  const base = calculateCurrentStats({stats, maxHealth:10, maxSanity:10, gear:{}}).stats;
  const change = (item, stat) => totals(item)[stat] - base[stat];
  assert.equal(change(art('rusted_shackles'),'Spirit'), 1);
  assert.equal(totals(art('twelfth_cavalry_jacket')).Armor, '6+');
  assert.equal(change(art('twelfth_cavalry_jacket'),'Move'), 2);
  assert.equal(change(art('sand_boots'),'Luck'), 1);
  assert.equal(change(card('telescope'),'Cunning'), 1);
  assert.equal(change(card('vicious_axe'),'Initiative'), 1);
  assert.equal(weaponProfile(newItem(card('long_arm_of_the_law'))).hitDie, 8);
  assert.equal(weaponProfile(newItem(card('outlaw_pistol'))).shots, 3);
  for (const list of [gearCards, otherWorldArtifacts]) for (const c of list) assert.ok(c.name && (c.effects || c.rules), c.id);
  const ids = gearCards.map(c => c.id); assert.equal(new Set(ids).size, ids.length);
});
