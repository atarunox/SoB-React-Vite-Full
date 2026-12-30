import {chromium} from 'playwright-core';
// Explicit opt-in only. Writes disposable data to a fresh live playtest room.
import {randomBytes} from 'node:crypto';
import {execFileSync} from 'node:child_process';
if(!process.argv.includes('--live-trial'))throw Error('Requires --live-trial to write a disposable Firebase playtest room');
const room=randomBytes(16).toString('hex');
execFileSync(process.execPath,['scripts/phoneTrial.mjs','127.0.0.1',room,'4192','--build-only']);
const browser=await chromium.launch({channel:process.env.BROWSER_CHANNEL||'chrome',headless:true});
const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'}).first();
async function page(){
 const p=await browser.newPage({viewport:{width:390,height:844}});
 p.setDefaultTimeout(12000);
 await p.route('http://127.0.0.1:4192/**',async route=>{
   const path=new URL(route.request().url()).pathname;
   const file=path==='/'?'/index.html':path;
   await route.fulfill({path:'node_modules/.sob-phone-'+room+file}).catch(()=>route.abort());
 });
 await p.goto('http://127.0.0.1:4192/?role=Player');
 await p.getByText(/Firebase · Live/).waitFor();
 await button(p,/^Campaigns/).click();
 return p;
}
try{
 const a=await page();
 const b=await page();
 await button(a,'Start new campaign').click();
 await a.getByLabel('Campaign name').fill('Disposable Fortress');
 await a.getByLabel('Save location').selectOption('cloud');
 await Promise.all([a.waitForEvent('load'),button(a,'Create campaign').click()]);
 await a.getByText('Disposable Fortress',{exact:true}).first().waitFor();

 await Promise.all([b.waitForEvent('load'),button(b,/^Disposable Fortress/).click()]);
 await button(a,'Create your first hero').click();
 await a.getByLabel('Hero Name').fill('Trial Yuki');
 await a.getByLabel('Class',{exact:true}).selectOption({index:1});
 await a.getByLabel('Class Card').selectOption({index:1});
 await button(a,'Create Hero').click();
 await b.getByText(/Trial Yuki/).first().waitFor();
 await b.reload();
 await b.getByText(/Trial Yuki/).first().waitFor();
 const health='[data-stat="Health"] .resource-reading strong';
 const hp=Number.parseInt(await a.locator(health).first().innerText(),10);
 await Promise.all([a,b].map(p=>button(p,'Decrease Health').click()));
 for(const p of [a,b])await p.waitForFunction(({health,hp})=>Number.parseInt(document.querySelector(health)?.textContent,10)===hp-2,{health,hp});
 console.log('Both simultaneous Health edits arrived on both clients');
 await button(a,'Device settings').click();
 await button(a,'Both').click();
 await button(a,'Done').click();
 await button(a,'DM').click();
 await a.getByLabel('More exploration tools').selectOption('growingDread');
 await button(a,'Draw Growing Dread').click();
 await a.getByText('Held Cards (1)').waitFor();
 await button(b,'Device settings').click();
 await button(b,'Both').click();
 await button(b,'Done').click();
 await button(b,'DM').click();
 await b.getByLabel('More exploration tools').selectOption('growingDread');
 await b.getByText('Held Cards (1)').waitFor();
 await b.getByText('Growing Dread (Face Down)',{exact:true}).first().waitFor();
 await b.reload();
 await b.getByText('Held Cards (1)').waitFor();
 console.log('Face-down Growing Dread synced and survived reload');
 await button(b,'Hero').click();
 await button(b,'Device settings').click();
 await button(b,/^Campaigns/).click();
 await Promise.all([b.waitForEvent('load'),button(b,/^Original campaign/).click()]);
 await button(b,'Create your first hero').waitFor();
 console.log('Live room verified: shared slot created, second client joined, hero arrived, reload and original isolation passed');
} finally{await browser.close()}