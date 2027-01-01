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
  await a.getByText(/^Backups ·/).click();
  await button(a,/^Recover checkpoint/).waitFor();
  const [download]=await Promise.all([a.waitForEvent('download'),button(a,'Export campaign').click()]);
  const input=a.getByLabel('Import campaign');
  await input.setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});
  await a.getByText('Choose a valid campaign backup file.').waitFor();
  const backup=JSON.parse(await (await import('node:fs/promises')).readFile(await download.path(),'utf8'));
  const track=JSON.parse(backup.values.sob_adventure_state);
  track.mission={tiles:[],encounters:[],pending:{card:'{broken'}};
  backup.values.sob_adventure_state=JSON.stringify(track);
  await input.setInputFiles({name:'invalid-card.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify(backup))});
  await a.getByText('Choose a valid campaign backup file.').waitFor();
  await input.setInputFiles(await download.path());
  await button(a,'Recover as copy').click();
  await button(a,/^Original campaign recovered/).waitFor();
  async function manage(name){
    await a.getByText('Manage campaigns & archives').click();
    await button(a,new RegExp('^Manage '+name)).click();
  }
  await manage('Original campaign recovered');
  await a.getByLabel('New name').fill('Reimport');
  await button(a,'Rename').click();
  await manage('Reimport');
  await button(a,'Archive campaign').click();
  await manage('Reimport');
  assert.ok(await button(a,'Delete permanently').isDisabled());
  await a.getByLabel('Type the campaign name to confirm').fill('Reimport');
  await button(a,'Delete permanently').click();
  await button(a,'Save a copy').click();
  await a.getByLabel('Campaign name').fill('Checkpoint');
  await button(a,'Save copy').click();
  await button(a,'Start new campaign').click();
  await a.getByLabel('Campaign name').fill('Kyoto');
  assert.equal(await a.getByLabel('Game type').inputValue(),'campaign');
  await a.getByLabel('Game type').selectOption({label:'One Shot'});
  await a.getByText(/^Expansions ·/).click();
  await a.getByLabel('Trederra',{exact:true}).uncheck();
  await a.getByLabel('Save location').selectOption('device');
  await a.getByLabel('Starting dice mode').selectOption('manual');
  await a.getByLabel('Player phones only keep records').check();
  await go(a,'Create campaign');
  await a.waitForSelector('html[data-scenery=fortress]');
  assert.deepEqual(await a.evaluate(()=>[game.posse.posse.length,game.world.world,game.adventure.state.recordOnly]),[0,'Forbidden Fortress',true]);

  assert.equal(await a.evaluate(()=>game.combat.battle.field.turn.round),1);
  assert.equal(await a.evaluate(()=>game.registry.drawOtherWorldArtifact('Trederra')),null);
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
  await a.getByText('On: One Shot game',{exact:true}).waitFor();
  await click(a,'Start Adventure');
  await a.waitForFunction(()=>game.adventure.state.active);
  assert.equal(await a.evaluate(()=>game.adventure.state.mission.modes?.oneShot?.on),true);
  assert.ok(!await a.evaluate(()=>game.adventure.state.startOneShot));
  const drawn=await a.evaluate(()=>game.registry.drawGear().id);
  await click(a,'Stats');
  await b.evaluate(()=>game.adventure.updateAdventure({turn:7}));
  await menu(a);await go(a,/^Checkpoint/);
  assert.equal(await a.evaluate(()=>game.posse.posse[0].name),hero.name);
  assert.equal(await a.evaluate(()=>game.combat.battle.field.turn.round),3);
  assert.notEqual(await a.evaluate(()=>game.adventure.state.turn),7);
  await menu(a);await go(a,/^Original campaign Shared/);
  await a.waitForFunction(()=>game.adventure.state.turn===7);
  await menu(b); // Already open when the DM creates a campaign.
  await menu(a);await button(a,'Start new campaign').click();
  await a.getByLabel('Campaign name').fill('Co-op');
  await a.getByLabel('Game type').selectOption({label:'One Shot'});
  assert.equal(await a.getByLabel('Save location').inputValue(),'cloud','shared is the usual choice');
  await go(a,'Create campaign');
  const invite=a.getByRole('dialog',{name:'Invite players to Co-op'});
  await invite.getByRole('img',{name:'QR code to join Co-op'}).waitFor();
  const link=await invite.getByRole('link').getAttribute('href');
  await invite.getByRole('button',{name:'Close'}).click();
  await b.goto(link);
  await go(b,'Join Co-op');
  assert.equal(new URL(b.url()).search,'');
  await b.waitForFunction(()=>game.world.world==='Forbidden Fortress' && game.adventure.state.startOneShot);
  assert.equal(await b.evaluate(()=>game.posse.posse.length),0);
  await click(b,'Create your first hero');
  await b.getByLabel('Hero Name').fill('Co-op hero');
  await b.getByLabel('Class',{exact:true}).selectOption({label:'Assassin'});
  await b.getByLabel('Class Card').selectOption({index:1});
  await click(b,'Create Hero');
  await a.waitForFunction(()=>game.posse.posse[0]?.name==='Co-op hero');
  await Promise.all([a,b].map((p,i)=>p.evaluate(i=>game.combat.addToHand({name:'Card '+i}),i)));
  for(const p of [a,b])await p.waitForFunction(()=>game.combat.dmHand.length===2);
  const cardId=await a.evaluate(()=>game.registry.drawGear(true).id);
  await b.waitForFunction(id=>{
    const prefix='sob:game:'+JSON.parse(localStorage.getItem('sob:campaign:current')).id+':';
    return JSON.parse(localStorage.getItem(prefix+'sob:drawPiles'))?.feudal?.some(([key])=>key===id);
  },cardId);
  await b.reload();
  await b.waitForFunction(()=>window.game?.combat.dmHand.length===2);
  await (await import('./fortressBattle.mjs')).fortressBattle(b,a,click);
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
  await menu(b);await go(b,/^Original campaign Shared/);
  await b.waitForFunction(()=>game.adventure.state.turn===7);
  assert.equal(await b.evaluate(()=>game.posse.posse[0].name),hero.name);
  await b.waitForFunction(()=>game.combat.battle.field.turn.round===3);
  await menu(a);
  await manage('Co-op');
  await button(a,'Archive campaign').click();
  await manage('Co-op');
  await a.getByLabel('Type the campaign name to confirm').fill('Co-op');
  await button(a,'Move to Trash').click();
  await manage('Co-op');
  await button(a,'Restore campaign').click();
  await button(a,/^Co-op/).waitFor();
  await menu(b);
  await button(b,/^Co-op/).waitFor();
  console.log('Campaign checkpoints, Fortress setup and two-client switching passed');
}
