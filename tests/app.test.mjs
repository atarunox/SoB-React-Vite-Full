import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';

// Use Vite for the app's JSX and extensionless imports. Keep cloud access
// disabled and avoid starting a network listener during these tests.
test('isolated app checks', async t => {
  const mocks = {
    '/src/context/PosseContext.jsx': 'export const usePosse=()=>({ready:true})',
    '/src/context/HeroContext.jsx': 'export const useHero=()=>({})',
    '/src/context/AdventureContext.jsx': 'export const useAdventure=()=>({})',
    '/src/firebase/firebaseConfig.js': 'export const localMode=true, db={localMode:true}',
  };
  const server = await createServer({
    configFile: false, envFile: false,
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
    plugins: [{
      name: 'isolated', enforce: 'pre',
      load(id) { return Object.entries(mocks).find(([key]) => id.endsWith(key))?.[1]; },
    }],
  });
  t.after(() => server.close());
  await t.test('active Necronaut reminders use the correct side and only rolled elites',async()=>{
    const {default:Abilities}=await server.ssrLoadModule('/src/components/DM/EnemyAbilities.jsx');
    const {officialEnemies}=await server.ssrLoadModule('/src/data/enemyCards/officialEnemies.js');
    const {normalizeEnemyData}=await server.ssrLoadModule('/src/utils/enemyUtils.js');
    const sheet=officialEnemies.find(e=>e.name==='Necronauts');
    for (const brutal of [false,true]) {
      const baseStats=normalizeEnemyData(sheet,brutal,2);
      const group={name:sheet.name,baseStats,eliteAbilityList:[{roll:1,text:baseStats.eliteChart[0]}]};
      const html=renderToStaticMarkup(React.createElement(Abilities,{group,compact:true}));
      const visible=html.split('<details>')[0];
      assert.match(visible,/On hit/);
      assert.ok(visible.includes(brutal?'Very Nightmarish':'Nightmarish'));
      assert.ok(visible.includes(brutal?'also takes 2 Horror Hits':'also takes 1 Horror Hit'));
      assert.ok(visible.includes('Cold Hunger'));
      assert.ok(!html.includes('Tangling Hoses'));
      assert.match(html,/Endurance/);
    }
  });
  await t.test('catalog armor and critical rules on normal and brutal enemy cards',async()=>{
    const {ENEMY_CARDS}=await server.ssrLoadModule('/src/data/enemyCards/index.js');
    const {normalizeEnemyData}=await server.ssrLoadModule('/src/utils/enemyUtils.js');
    const {enemyDefense}=await server.ssrLoadModule('/src/utils/enemyDefense.js');
    const found={armor:new Set(),immune:new Set(),partial:new Set()};
    for(const sheet of Object.values(ENEMY_CARDS).flat()) {
      for(const brutal of [false,true]) {
        const stats=normalizeEnemyData(sheet,brutal,4);
        const rules=enemyDefense(stats);
        if(rules.armor) found.armor.add(sheet.name);
        if(rules.critImmune===true) found.immune.add(sheet.name);
        if(rules.critDefense) found.partial.add(sheet.name);
        if(sheet.name==='Undead Outlaws' && stats.abilities.some(a=>a.includes('Infamous Undead Outlaws Only'))) {
          assert.equal(rules.critDefense,undefined);
          assert.equal(enemyDefense({...stats,name:'Infamous Undead Outlaws'}).critDefense,2);
        }
      }
    }
    for (const [field,names] of Object.entries({
      armor:'Conquistadors|Feljeagór Deathbringers|Feljeagór Slayers|Feral Vampires|Frost Giant|Samurai War Party|Scafford Highwaymen|Shikarri Nomad Crusaders|Frozen Sentinels|Targa Constructs|Centurions|Temple Guard|Dark Stone Construct|Magma Golem|Security Automatons|Scavenger Raiders|Junk Golems|Avalanche Golem|Fallen Samurai|Crab Spiders',
      immune:'Ghost Warriors|Harvester Drill Team|Frozen Sentinels|Mire Stalkers|Dark Stone Construct|Magma Golem|Security Automatons|Acidic Amoebas|Avalanche Golem',
      partial:'The Lost Marshals|Sand Crabs|Slashers|Swamp Slashers|Targa Pylons|Guardian|Archive Guardian|Targa Librarian|Wasteland Terralisk|The Devil of Black Rock',
    })) for(const name of names.split('|')) assert.ok(found[field].has(name),field+' · '+name);
    assert.ok(!found.immune.has('Mutant Brute') && !found.immune.has('Hell Cannon'));
  });
  const {sanitizeHero}=await server.ssrLoadModule('/src/utils/sanitizeHero.js');
  const {calculateCurrentStats}=await server.ssrLoadModule('/src/utils/calculateStats.js');
  await t.test('equipped corruption bonus stays separate from the base cap',()=>{
    let hero={maxCorruption:5,currentCorruption:5,gear:{Head:{id:'cap',name:'Cap',mods:{'Max Corruption':1}}}};
    for (let i=0;i<5;i++) {
      hero=sanitizeHero(hero);
      assert.equal(hero.maxCorruption,5);
      assert.equal(calculateCurrentStats(hero).stats['Max Corruption'],6);
      assert.equal(hero.currentCorruption,5);
    }
    const unequipped=sanitizeHero({...hero,gear:{}});
    assert.equal(unequipped.mutations.length,1);
    assert.equal(unequipped.currentCorruption,0);
  });
  await t.test('loading a hero never adds or renames equipment',()=>{
    const hero=sanitizeHero({stats:{Combat:4},selectedClassCard:{startingItems:['Pistol']},
      gear:{'Main Hand':{id:'pistol',name:'Pistol',slot:'Gun'},Head:{id:'hat',name:'Hat',slot:'Hat'}}});
    assert.equal(hero.stats.Combat,4);
    assert.equal(hero.gear['Main Hand'].slot,'Gun');
    assert.equal(hero.gear.Head.slot,'Hat');
    assert.equal(hero.gear['Off Hand'].slot,'Off Hand');
    assert.equal(hero.inventory.length,0);
  });
  for (const [file, label] of [['IncomingHits','Manual entry'], ['RecoveryPanel','Save history'], ['DM/WorldDrawer','Draw World']]) {
    await t.test(file + ' renders', async () => {
      const { default: Panel } = await server.ssrLoadModule('/src/components/' + file + '.jsx');
      assert.ok(renderToStaticMarkup(React.createElement(Panel)).includes(label));
    });
  }
  await t.test('carry weight includes equipped gear and ignores empty slots', async () => {
    const { getTotalLoad } = await server.ssrLoadModule('/src/components/TownTab/townTabHelpers.jsx');
    assert.equal(getTotalLoad({
      gear: { Head: { weight: 2 }, Face: null },
      inventory: [{ name: 'Bag', weight: 3 }, { name: 'Empty Slot', weight: 1 }],
    }), 5);
  });
  await t.test('a declined purchase changes nothing and approval adds one item', async () => {
    const { performDocItemPurchase } = await server.ssrLoadModule('/src/utils/locationHandlers/docsOfficeServices.js');
    const hero = { id: 'a', inventory: [], gold: 75 };
    const item = { id: 's', name: 'Supplies', cost: 25 };
    const buy = pay => performDocItemPurchase({ hero, item, io: { pay } });
    assert.equal((await buy(() => false)).patch, undefined);
    const { patch } = await buy(amount => amount === 25);
    assert.equal(patch.gold, 50);
    assert.deepEqual(patch.inventory, [item]);
    assert.deepEqual(hero.inventory, []);
  });
});
