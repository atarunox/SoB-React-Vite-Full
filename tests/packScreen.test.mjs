import test from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';
import { chromium } from 'playwright-core';

test('phone creation, saved Gift, Knight quest and Trederran gear',async()=>{
  const server=await createServer({
    cacheDir:'node_modules/.vite-packs',configFile:false,envFile:false,logLevel:'error',
    server:{host:'127.0.0.1',port:0,hmr:false,watch:null},
    plugins:[{name:'local-packs',enforce:'pre',
      load(id){if(id.endsWith('/firebase/firebaseConfig.js')) return 'export const localMode=true, db={localMode}, app=null'},
      transform(code,id){if(id.endsWith('/src/App.jsx')) return code.replace('function AppShell() {','function AppShell() { window.roster=usePosse();')}
    }]
  });
  let browser;
  try {
    await server.listen();
    browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL || 'chrome',headless:true});
    for(const [name,card] of [['Greek Champion',"Hunter's Calling"],['Questing Knight','Dragon Slayer'],['Trederran - Sergeant',null]]){
      const p=await browser.newPage({viewport:{width:390,height:844}});
      const errors=[];
      p.on('pageerror',e=>errors.push(e.message));
      p.setDefaultTimeout(7500);
      await p.goto(server.resolvedUrls.local[0]);
      const click=title=>p.getByRole('button',{name:title,exact:true}).click();
      await click('Create your first hero');
      await p.getByLabel('Hero Name').fill('Test');
      await p.getByLabel('Category',{exact:true}).selectOption({label:'Adventures'});
      await p.getByLabel('Class',{exact:true}).selectOption({label:name});
      if(card){
        await p.getByLabel('Class Card').selectOption({label:card});
        await p.locator('select').filter({hasText:name==='Greek Champion'?'Choose Patron':'Choose Heraldry'}).selectOption({index:1});
        await p.getByLabel('Starting Side Bag token').selectOption({index:4});
      }else {
        await p.getByLabel('Class Card').selectOption({index:1});
        await p.getByLabel('Faction',{exact:true}).selectOption({label:'Royal Foundry'});
      }
      await click('Create Hero');
      await p.waitForFunction(()=>window.roster.posse.length===1);
      const hero=await p.evaluate(()=>window.roster.posse[0]);
      assert.equal(hero.heroClass,name);
      await p.getByRole('navigation',{name:'Player navigation'}).getByRole('button',{name:'Hero',exact:true}).click();
      if(card){
        assert.equal(hero.deckCards.length,2);
        await p.getByText(name+' reference',{exact:true}).click();
        await p.locator('.pack-pages button').first().click();
        await p.waitForFunction(()=>document.querySelector('.pack-sheet[open] img')?.naturalWidth>0);
        await click('Rotate');
        await click('Zoom');
        await click('Close');
        if(name==='Greek Champion'){
          assert.equal(hero.sidebags.items[0].qty,2);
          await p.locator('.deck-owed').first().click();
          await click('Draw in the app');
          await p.locator('.deck-choice button').first().click();
          await p.getByRole('button',{name:/^Keep /}).click();
          await p.waitForFunction(()=>window.roster.posse[0].deckCards.length===3);
          await p.reload();
          await p.waitForFunction(()=>window.roster?.posse[0]?.deckCards?.length===3);
        } else {
          await p.locator('.deck-cards button').nth(1).click();
          await p.getByRole('button',{name:/One more: Quest markers/}).click();
          await p.waitForFunction(()=>window.roster.posse[0].deckCards[1].marks===1);
          await p.keyboard.press('Escape');
        }
      }else {
        assert.equal(hero.selectedFaction.name,'Royal Foundry');
        await p.getByRole('group',{name:'Switch view'}).getByRole('button',{name:'DM',exact:true}).click();
        await p.getByRole('navigation',{name:'DM navigation'}).getByRole('button',{name:'Town',exact:true}).click();
        await p.getByLabel('Which Town').selectOption('camp');
        await click('Set up Camp');
        await p.getByText('Day 1: Daily Event',{exact:true}).waitFor();
        await p.getByLabel('Or pick the result').selectOption('53');
        await click('Use this event');
        await p.getByRole('button',{name:'End the Day',exact:true}).waitFor();
      }
      assert.deepEqual(errors,[]);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await p.close();
    }
  } finally {await browser?.close();await server.close()}
});
