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
      }else await p.getByLabel('Faction',{exact:true}).selectOption({index:1});
      await click('Create Hero');
      await p.waitForFunction(()=>window.roster.posse.length===1);
      const hero=await p.evaluate(()=>window.roster.posse[0]);
      assert.equal(hero.heroClass,name);
      await p.getByRole('navigation',{name:'Player navigation'}).getByRole('button',{name:'Hero',exact:true}).click();
      if(card){
        await p.locator('.pack-hand summary').filter({hasText:hero.pack.choice}).click();
        if(name==='Greek Champion'){
          assert.equal(hero.sidebags.items[0].qty,2);
          await click('Draw Gift from Apollo');
          await p.waitForFunction(()=>window.roster.posse[0].pack.hand?.length===1);
          await click('Apollo');
          await p.waitForFunction(()=>document.querySelector('.pack-sheet[open] img')?.naturalWidth>0);
          await click('Rotate');
          await click('Zoom');
          await click('Close');
          await p.reload();
          await p.waitForFunction(()=>window.roster?.posse[0]?.pack?.hand?.length===1);
        } else {
          await p.locator('.pack-hand').getByRole('button',{name:'+',exact:true}).click();
          await p.waitForFunction(()=>window.roster.posse[0].pack.markers===1);
        }
      }else {
        assert.equal(hero.selectedFaction.name,'Royal Foundry');
        const town=async mode=>{
          await p.getByRole('group',{name:'Switch view'}).getByRole('button',{name:mode,exact:true}).click();
          await p.getByRole('navigation',{name:(mode==='DM'?'DM':'Player')+' navigation'}).getByRole('button',{name:'Town',exact:true}).click();
          const summary=p.locator('summary:visible').filter({hasText:'Trederran Camp'}).first();
          await summary.waitFor();
          if(!await summary.evaluate(s=>s.parentElement.open)) await summary.click();
        };
        await town('DM');
        await click('Start camp stay');
        await p.locator('.pack-hand:visible').getByRole('button',{name:'Dice · Auto',exact:true}).click();
        await p.getByLabel('Camp dice').fill('36');
        await click('Daily Event · D36');
        await town('Hero');
        p.on('dialog',dialog=>dialog.accept());
        await p.getByLabel('One visit today').selectOption('Field Hospital');
        await p.getByRole('button',{name:'Field Hospital 1',exact:true}).waitFor();
        await town('DM');
        await p.getByText('1 visit today',{exact:true}).waitFor();
        await p.getByLabel('Camp dice').fill('1');
        await click('End camp day · 1D6');
        await p.locator('summary:visible').filter({hasText:'Trederran Camp · ended'}).waitFor();
      }
      assert.deepEqual(errors,[]);
      assert.ok(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth));
      await p.close();
    }
  } finally {await browser?.close();await server.close()}
});
