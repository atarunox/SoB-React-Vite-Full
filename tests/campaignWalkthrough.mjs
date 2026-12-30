import assert from 'node:assert/strict';

export async function checkCampaigns(a,b,click){
  const button=(p,name)=>p.getByRole('button',{name,exact:typeof name==='string'});
  async function menu(p){
    if(await button(p,'Device settings').isVisible())await button(p,'Device settings').click();
    await button(p,/^Campaigns/).first().click();
    await p.getByRole('dialog',{name:'Campaigns'}).waitFor();
  }
  async function go(p,name){
    await Promise.all([p.waitForEvent('load'),button(p,name).click()]);
    await p.waitForFunction(()=>window.game?.posse.ready);
  }
  const hero=await a.evaluate(()=>game.posse.posse[0]);
  await a.evaluate(()=>game.combat.battle.commit(f=>({...f,turn:{...f.turn,round:3}})));
  await menu(a);
  await button(a,'Save a copy').click();
  await a.getByLabel('Campaign name').fill('Checkpoint');
  await button(a,'Save copy').click();
  await button(a,'Start new campaign').click();
  await a.getByLabel('Campaign name').fill('Kyoto');
  await a.getByLabel('Starting dice mode').selectOption('manual');
  await a.getByLabel('Player phones only keep records').check();
  await go(a,'Create campaign');
  await a.waitForSelector('html[data-scenery=fortress]');
  assert.deepEqual(await a.evaluate(()=>[game.posse.posse.length,game.world.world,game.adventure.state.recordOnly]),[0,'Forbidden Fortress',true]);

  assert.equal(await a.evaluate(()=>game.combat.battle.field.turn.round),1);
  await click(a,'Create your first hero');
  assert.equal(await a.getByLabel('Category',{exact:true}).inputValue(),'Forbidden Fortress');
  await a.getByLabel('Hero Name').fill('Yuki');
  await a.getByLabel('Class',{exact:true}).selectOption({index:1});
  await a.getByLabel('Class Card').selectOption({index:1});
  await click(a,'Create Hero');
  await a.waitForFunction(()=>game.active.hero?.name==='Yuki');

  await click(a,'DM');
  await click(a,'Adventure');
  const mission=a.getByLabel('Printed Mission (optional)');
  assert.equal(await mission.locator('optgroup').first().getAttribute('label'),'Forbidden Fortress: Basic Missions');
  await mission.selectOption('riders_of_the_storm');
  await click(a,'Start Adventure');
  await a.waitForFunction(()=>game.adventure.state.active);
  const drawn=await a.evaluate(()=>game.registry.drawGear().id);
  await click(a,'Stats');
  await b.evaluate(()=>game.adventure.updateAdventure({turn:7}));
  await menu(a);await go(a,/^Checkpoint/);
  assert.equal(await a.evaluate(()=>game.posse.posse[0].name),hero.name);
  assert.equal(await a.evaluate(()=>game.combat.battle.field.turn.round),3);
  assert.notEqual(await a.evaluate(()=>game.adventure.state.turn),7);
  await menu(a);await go(a,/^Original campaign/);
  await a.waitForFunction(()=>game.adventure.state.turn===7);
  await menu(a);await button(a,'Start new campaign').click();
  await a.getByLabel('Campaign name').fill('Co-op');
  await a.getByLabel('Save location').selectOption('cloud');
  await go(a,'Create campaign');
  await menu(b);await go(b,/^Co-op/);
  await b.waitForFunction(()=>game.world.world==='Forbidden Fortress');
  assert.equal(await b.evaluate(()=>game.posse.posse.length),0);
  await b.evaluate(h=>game.posse.addHero({...h,name:'Co-op hero'}),hero);
  await a.waitForFunction(()=>game.posse.posse[0]?.name==='Co-op hero');
  await a.evaluate(()=>game.adventure.updateAdventure({turn:4}));
  await b.waitForFunction(()=>game.adventure.state.turn===4);
  await a.evaluate(()=>game.combat.battle.commit(f=>({...f,turn:{...f.turn,round:5}})));
  await b.waitForFunction(()=>game.combat.battle.field.turn.round===5);
  await menu(a);await go(a,/^Kyoto/);
  await a.waitForFunction(()=>game.active.hero?.name==='Yuki');
  assert.equal(await a.evaluate(()=>game.adventure.state.active),true);
  assert.equal(await a.evaluate(()=>game.adventure.state.recordOnly),true);
  assert.equal(await a.evaluate(id=>{
    const prefix='sob:game:'+JSON.parse(localStorage.getItem('sob:campaign:current')).id+':';
    return JSON.parse(localStorage.getItem(prefix+'sob:drawPiles')).feudal.some(([key,n])=>key===id && n===1);
  },drawn),true);
  await menu(b);await go(b,/^Original campaign/);
  await b.waitForFunction(()=>game.adventure.state.turn===7);
  assert.equal(await b.evaluate(()=>game.posse.posse[0].name),hero.name);
  await b.waitForFunction(()=>game.combat.battle.field.turn.round===3);
  console.log('Campaign checkpoints, Fortress setup and two-client switching passed');
}
