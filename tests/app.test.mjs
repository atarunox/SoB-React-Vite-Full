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
