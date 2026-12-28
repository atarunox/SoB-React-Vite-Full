import assert from 'node:assert/strict';

// Two fresh clients, using the in-memory Firestore adapter from walkthrough.mjs.
export async function syncSafety(a,b,click,raceCommits) {
  const phones = [a,b];
  await Promise.all(phones.map(async (p,i)=>{
    await click(p,'Create your first hero');
    await p.getByLabel('Hero Name').fill('Simultaneous '+i);
    await p.getByLabel('Class',{exact:true}).selectOption({label:'Bandida'});
    await p.getByLabel('Class Card').selectOption({label:'Twin Guns'});
    await p.getByRole('combobox',{name:'Personal Item',exact:true}).selectOption('personal_shackles');
    await p.evaluate(()=>{window.clockNow=Date.now;Date.now=()=>1800000000991;});
  }));
  await Promise.all(phones.map(p=>click(p,'Create Hero')));
  await Promise.all(phones.map(async p=>{
    await p.evaluate(()=>{ Date.now=window.clockNow; });
    await p.waitForFunction(()=>game.posse.posse.length===2);
    assert.deepEqual(await p.evaluate(()=>game.posse.posse.map(h=>h.name).sort()),['Simultaneous 0','Simultaneous 1']);
  }));
  await a.evaluate(()=>game.posse.addHero({id:'test-pool',name:'Tester',heroClass:'Gambler',xp:0,currentHealth:10,startingGearSettled:true}));
  await a.waitForFunction(()=>game.active.hero?.id==='test-pool');
  await click(a,'Stats');
  const value = (key,n) => a.waitForFunction(([k,v])=>game.active.hero[k]===v,[key,n]);
  const undo = () => a.getByTitle('Undo last stat change').click();
  await click(a,'Decrease Fortune');
  await value('currentFortune',2);
  await undo();
  await value('currentFortune',3);
  await click(a,'Redo');
  await value('currentFortune',2);
  await click(a,'Decrease Health');
  await value('currentHealth',9);
  await b.evaluate(()=>game.posse.updateHero({id:'test-pool',currentHealth:6}));
  await value('currentHealth',6);
  await undo();
  await a.getByText(/Change not applied/).waitFor();
  assert.equal(await a.evaluate(()=>game.active.hero.currentHealth),6);
  console.log('Same-time creation, first Fortune Undo/Redo and conflicting Health Undo verified');

  for (const p of phones) { await click(p,'DM'); await click(p,'Adventure'); }
  await a.locator('#printed-mission').selectOption({label:'The Vengeful Spirit'});
  await click(a,'Start Adventure');
  for (const p of phones) {
    await p.getByText('End of the Mission',{exact:true}).click();
    await click(p,'Success');
  }
  await raceCommits(phones.map(p=>()=>p.getByRole('button',{name:'Apply to heroes',exact:true}).evaluate(el=>el.click())));
  for (const p of phones) {
    await p.getByText(/Mission result saved/).waitFor();
    assert.ok(await p.getByRole('button',{name:'Failure',exact:true}).isDisabled());
    await p.reload();
    await p.getByText('End of the Mission',{exact:true}).click();
    await p.getByText(/Mission result saved/).waitFor();
    assert.equal(await p.getByRole('button',{name:'Apply to heroes',exact:true}).count(),0);
    assert.deepEqual(await p.evaluate(()=>game.posse.posse.map(h=>h.xp)),[50,50,50]);
  }
  console.log('Mission result paid once across two DMs and reload');

  await a.evaluate(()=>game.adventure.updateAdventure({
    active:true,turn:1,darkness:16,depth:1,trackLength:16,
    mission:{id:'same-tile',goal:'free',rev:1,tiles:[{key:'cross_passage',world:'Mines',name:'Cross Passage'}],encounters:[]},
    'fit:1':{spin:0,shut:[],scav:1}
  },true));
  await b.waitForFunction(()=>game.adventure.state.mission?.id==='same-tile');
  await a.evaluate(()=>{window.staleView=game.adventure.state;});
  await raceCommits(phones.map((p,i)=>()=>p.evaluate(async index=>{
    const {turnPatch,scavengePatch}=await import('/src/utils/tileLayout.js');
    return game.adventure.editMap(game.adventure.state,s=>index?scavengePatch(s,1,4):turnPatch(s,1));
  },i)));
  for (const p of phones) await p.waitForFunction(()=>{
    const fit=game.adventure.state['fit:1'];
    return fit.spin===1 && fit.scav===2;
  });
  assert.equal(await a.evaluate(()=>game.adventure.restoreTrack(window.staleView,window.staleView)),false);
  assert.equal(await a.evaluate(()=>game.adventure.restoreTrack(game.adventure.state,window.staleView)),true);
  await b.waitForFunction(()=>game.adventure.state['fit:1']?.spin===0);
  console.log('Concurrent rotation and Scavenged marker preserved on one tile');

  await a.evaluate(()=>game.combat.setCombatGroups([{id:'mage',name:'Caster',count:1,
    baseStats:{health:4,initiative:2,abilities:['Shadow Magik']},modifiers:[],eliteAbilityList:[]}]));
  for (const p of phones) await click(p,'Enemies');
  const spells=p=>p.getByRole('region',{name:'Caster cards'});
  await spells(a).locator('select').selectOption('shadow_grip_of_destruction');
  await spells(b).getByText('Grip of Destruction',{exact:true}).waitFor();
  await b.reload();
  await spells(b).getByText('Grip of Destruction',{exact:true}).waitFor();
  await spells(b).getByRole('button',{name:'Done',exact:true}).click();
  await spells(a).locator('select').waitFor();
  console.log('Enemy spell shared, restored and dismissed across devices');
}
