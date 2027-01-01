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
  await click(a,'Create Hero');
  await b.waitForFunction(()=>game.posse.posse.length===1);
  assert.equal(await b.getByLabel('Hero Name').inputValue(),'Simultaneous 1');
  await click(b,'Create Hero');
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

  await b.evaluate(()=>game.active.setActiveHeroId('test-pool'));
  await b.waitForFunction(()=>game.active.hero?.currentHealth===6);
  await click(b,'Stats');
  await raceCommits(phones.map(p=>()=>click(p,'Decrease Health')));
  for (const p of phones) await p.waitForFunction(()=>game.active.hero.currentHealth===4);
  await a.getByRole('button',{name:'Decrease Health',exact:true}).evaluate(el=>{el.click();el.click()});
  await value('currentHealth',2);
  await undo();
  await value('currentHealth',3);
  await b.waitForFunction(()=>game.active.hero.currentHealth===3);
  await raceCommits([()=>click(a,'Increase Health'),()=>click(b,'Decrease Health')]);
  for (const p of phones) await p.waitForFunction(()=>game.active.hero.currentHealth===3);
  console.log('Concurrent counter edits, rapid taps and Undo of a single tap verified');

  for (const p of phones) { await click(p,'DM'); await click(p,'Adventure'); }
  await a.locator('#printed-mission').selectOption({label:'The Vengeful Spirit'});
  // Hold the first start transaction until the other phone changes Rival cards.
  // Firestore retries with the new document but the original start configuration.
  await a.evaluate(()=>{
    const commit = window.commitChanges;
    window.commitChanges = async (reads,changes)=>{
      if (changes.some(([path,data])=>path==='gameState/adventure' && data.active)) {
        window.commitChanges = commit;
        await new Promise(resolve=>{window.resumeStart=resolve;});
      }
      return commit(reads,changes);
    };
  });
  await click(a,'Start Adventure');
  await a.waitForFunction(()=>!!window.resumeStart);
  await b.evaluate(()=>game.adventure.updateAdventure({rivalCards:'heroic'}));
  await a.evaluate(()=>window.resumeStart());
  for (const phone of phones) {
    await phone.waitForFunction(()=>game.adventure.state.active);
    assert.equal(await phone.evaluate(()=>game.adventure.state.rivalCards),'heroic');
  }
  console.log('Rival Specialty change survived a concurrent Adventure start on both phones');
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

  await raceCommits(phones.map((p,i)=>()=>p.evaluate(async index=>{
    const {changeMine}=await import('/src/utils/overland.js');
    return game.adventure.editOverland(o=>index?changeMine(o,9,{status:'sealed'}):{...o,party:[5,10]});
  },i)));
  for (const p of phones) await p.waitForFunction(()=>{
    const o=game.adventure.state.overland;
    return o?.party?.join()==='5,10' && o.mines[9]?.status==='sealed';
  });
  console.log('Posse move and Mine status from two phones both kept on the Overland Map');
  await raceCommits(phones.map((p,i)=>()=>p.evaluate(async index=>{
    const {addNote}=await import('/src/utils/overland.js');
    return game.adventure.editOverland(o=>addNote(o,'mine-9',{id:'n'+index,by:'Phone '+index,text:'Note '+index}));
  },i)));
  for (const p of phones) await p.waitForFunction(()=>game.adventure.state.overland?.notes?.['mine-9']?.length===2);
  console.log('Two notes written at once on one Mine both kept');
  await raceCommits(phones.map(p=>()=>p.evaluate(()=>game.adventure.editOverland(
    o=>({...o,day:o.day+1}),{expectedDay:1}))));
  for (const p of phones) await p.waitForFunction(()=>game.adventure.state.overland?.day===2);
  assert.equal(await b.evaluate(()=>game.adventure.editOverland(o=>({...o,day:8}),{initialOnly:true})),false);
  assert.equal(await a.evaluate(()=>game.adventure.restoreTrack(game.adventure.state,window.staleView)),true);
  for (const p of phones) {
    await p.reload();
    await p.waitForFunction(()=>window.game?.adventure.state.overland?.day===2);
    assert.deepEqual(await p.evaluate(()=>{
      const o=game.adventure.state.overland;
      return [o.party,o.mines[9].status];
    }),[[5,10],'sealed']);
  }
  console.log('One shared day advance, stale day import refused and map preserved across restore and reload');

  for (const method of ['advanceDepth','advanceDarkness']) {
    await raceCommits(phones.map(p=>()=>p.evaluate(m=>game.adventure[m](),method)));
  }
  for (const p of phones) await p.waitForFunction(()=>game.adventure.state.depth===3 && game.adventure.state.darkness===14);
  console.log('Concurrent Depth and Darkness taps each moved two spaces');

  // Hold a card open while the other device edits its target. The entire
  // transaction must fail, including the reward and track movement.
  await a.evaluate(()=>{window.openCard=game.combat.battle.commit; window.cardView=game.adventure.state;});
  await b.evaluate(()=>game.posse.updateHero({id:'test-pool',currentHealth:5}));
  await value('currentHealth',5);
  assert.equal(await a.evaluate(()=>window.openCard(f=>({...f,loot:[...f.loot,{id:'stale-loot'}]}),
    [{id:'test-pool',currentHealth:1}],false,{state:window.cardView,patch:{darkness:13}})),null);
  for (const p of phones) assert.deepEqual(await p.evaluate(()=>[
    game.adventure.state.darkness,game.combat.battle.field.loot.some(c=>c.id==='stale-loot'),
    game.posse.posse.find(h=>h.id==='test-pool').currentHealth]),[14,false,5]);
  console.log('Rejected stale card effect without partial loot or track changes');

  await a.evaluate(()=>game.posse.updateHero({id:'test-pool',currentGrit:4,
    gear:{Light:{id:'mining_lantern::test',slot:'Light Source',name:'Mining Lantern'}}}));
  for (const p of phones) await p.waitForFunction(()=>game.posse.posse.find(h=>h.id==='test-pool').currentGrit===4);
  await raceCommits(phones.map(p=>()=>p.evaluate(()=>game.adventure.rollHBtD([4,5],{rolledBy:'Tester'}))));
  for (const p of phones) await p.waitForFunction(()=>game.adventure.state.turn===2);
  const reroll = p=>p.getByRole('button',{name:/Mining Lantern.*Reroll for 2 Grit/});
  await raceCommits(phones.map(p=>()=>reroll(p).evaluate(el=>el.click())));
  for (const p of phones) {
    await p.waitForFunction(()=>game.adventure.state.lastRoll?.rerolled &&
      game.posse.posse.find(h=>h.id==='test-pool').currentGrit===2);
    await p.reload();
    await p.waitForFunction(()=>window.game?.adventure.state.lastRoll?.rerolled);
    assert.equal(await p.evaluate(()=>game.adventure.state.turn),2);
    assert.equal(await reroll(p).count(),0);
  }
  console.log('One Darkness roll and one Mining Lantern charge across two DMs and reload');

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
  await inventoryRaces(phones,click,raceCommits);
  await a.evaluate(()=>game.posse.removeHero('test-pool'));
  await b.waitForFunction(()=>!game.posse.posse.some(h=>h.id==='test-pool'));
  assert.equal(await b.evaluate(()=>game.posse.updateHero({id:'test-pool',xp:100})),false);
  await b.reload();
  await b.waitForFunction(()=>window.game?.posse.posse.length===2);
  assert.equal(await b.evaluate(()=>game.posse.posse.some(h=>h.id==='test-pool')),false);
  console.log('Delayed edits cannot recreate removed heroes');
}


async function inventoryRaces(phones,click,raceCommits) {
  const [a,b] = phones;
  const ids = await a.evaluate(()=>game.posse.posse.map(h=>h.id).filter(id=>id!=='test-pool'));
  await a.evaluate(async ids=>{
    for (const id of ids) await game.posse.updateHero({id,gold:200,scrap:0,inventory:[]});
    await game.adventure.updateAdventure({active:false,townType:'mining',townOffers:[
      {key:'offer',kind:'market',die:1,item:{id:'lamp',name:'Test Lamp',value:25}}
    ]});
  },ids);
  for (const p of phones) await p.waitForFunction(()=>game.adventure.state.townOffers?.length===1);
  await raceCommits(phones.map((p,i)=>()=>p.evaluate(async id=>{
    const {purchaseOffer}=await import('/src/utils/inventoryExchange.js');
    const offer=game.adventure.state.townOffers[0];
    return game.posse.commitInventory([id],([h],state)=>purchaseOffer(h,state,id,offer,50,
      {...offer.item,id:'lamp::'+id}),game.adventure);
  },ids[i])));
  for (const p of phones) await p.waitForFunction(()=>game.adventure.state.townOffers?.length===0);
  const buyers=await a.evaluate(ids=>game.posse.posse.filter(h=>ids.includes(h.id)).map(h=>({
    id:h.id,gold:h.gold,items:h.inventory.length
  })),ids);
  const winner=buyers.find(h=>h.items===1);
  assert.equal(winner.gold,150);
  const other=buyers.find(h=>h.items===0);
  assert.equal(other.gold,200);
  console.log('Two buyers, one Town offer, one debit and one item');

  await b.evaluate(id=>game.posse.updateHero({id,inventory:[{id:'lamp::other',name:'Test Lamp'}]}),other.id);
  for (const p of phones) {
    await click(p,'Rewards');
    await click(p,'Trade Items');
    await p.getByLabel('From Hero:',{exact:true}).selectOption(winner.id);
    await click(p,'Test Lamp');
    await p.getByLabel('To Hero:',{exact:true}).selectOption(other.id);
  }
  await raceCommits(phones.map(p=>()=>p.getByRole('button',{name:'Trade Item',exact:true}).evaluate(el=>el.click())));
  for (const p of phones) await p.waitForFunction(id=>game.posse.posse.find(h=>h.id===id).inventory.length===2,other.id);
  const undo = p=>p.getByRole('button',{name:'Undo Last Trade'});
  await Promise.race(phones.map(p=>undo(p).waitFor()));
  const saved=await undo(a).count() ? a : b;
  await undo(saved).click();
  await saved.getByText('Trade undone.',{exact:true}).waitFor();
  for (const p of phones) {
    await p.reload();
    await p.waitForFunction(()=>window.game?.posse.ready);
    assert.deepEqual(await p.evaluate(ids=>ids.map(id=>game.posse.posse.find(h=>h.id===id).inventory.map(i=>i.id)),
      [winner.id,other.id]),[['lamp::'+winner.id],['lamp::other']]);
  }
  console.log('Trade race and exact-copy Undo survived reload');
  const buy = (p,price,limit)=>p.evaluate(async ({id,price,limit})=>{
    const {shopPurchase}=await import('/src/utils/inventoryExchange.js');
    return game.posse.commitInventory([id],([h],state)=>shopPurchase(h,state,{gold:price},
      hero=>({scrap:(hero.scrap || 0)+1}),limit ? {visitKey:'limit',limit:1} : {}),game.adventure);
  },{id:winner.id,price,limit});
  await raceCommits(phones.map(p=>()=>buy(p,10,true)));
  await raceCommits(phones.map(p=>()=>buy(p,100,false)));
  for (const p of phones) {
    await p.reload();
    await p.waitForFunction(()=>window.game?.posse.ready && game.adventure.state.townVisitCounts?.limit===1);
    assert.deepEqual(await p.evaluate(id=>{
      const h=game.posse.posse.find(h=>h.id===id);
      return [h.gold,h.scrap,h.inventory.length];
    },winner.id),[40,2,1]);
  }
  console.log('Concurrent shop purchases respected one visit and the remaining Gold after reload');
}

export async function sharedCardSafety(a,b,raceCommits) {
  const phones = [a,b];
  const create = (page,id) => page.evaluate(id => game.posse.addHero({
    id, name:id, heroClass:'Greek Champion', startingGearSettled:true,
    deckCards:[{uid:'patron',deck:'patron',id:'apollo',from:'start:0'}]
  },{createOnly:true}),id);
  await raceCommits(phones.map((p,i)=>()=>create(p,'champion'+i)));
  for (const p of phones) {
    await p.waitForFunction(()=>game.posse.posse.length===1);
    assert.equal(await p.evaluate(()=>game.posse.posse[0].deckCards[0].id),'apollo');
  }
  await a.evaluate(()=>game.posse.addHero({id:'second',name:'Second',heroClass:'Greek Champion',startingGearSettled:true}));
  for (const p of phones) await p.waitForFunction(()=>game.posse.posse.length===2);
  await raceCommits(phones.map((p,i)=>()=>p.evaluate(i=>{
    const h=game.posse.posse[i];
    return game.posse.commitHeroDraw(h,{deckDraw:{deck:'nemesis',key:'start:1',ids:['ares'],keep:1}});
  },i)));
  for (const p of phones) {
    await p.reload();
    await p.waitForFunction(()=>window.game?.posse.ready && game.posse.posse.length===2);
    assert.equal(await p.evaluate(()=>game.posse.posse.filter(h=>h.deckDraw?.ids.includes('ares')).length),1);
  }
  console.log('Two phones reserved one Apollo at creation and one pending Ares after reload');

  await a.evaluate(async()=>{
    await game.posse.addHero({id:'sergeant',name:'Camp tester',heroClass:'Trederran - Sergeant',startingGearSettled:true});
    await game.adventure.updateAdventure({townKind:'camp'});
  });
  for (const p of phones) {
    await p.waitForFunction(()=>game.posse.posse.length===3 && game.adventure.state.townKind==='camp');
    await p.getByRole('group',{name:'Switch view'}).getByRole('button',{name:'DM',exact:true}).click();
    await p.getByRole('navigation',{name:'DM navigation'}).getByRole('button',{name:'Town',exact:true}).click();
  }
  await a.getByRole('button',{name:'Set up Camp',exact:true}).click();
  for (const p of phones) await p.getByLabel('Or pick the result').selectOption('53');
  await raceCommits(phones.map(p=>()=>p.getByRole('button',{name:'Use this event',exact:true}).click()));
  for (const p of phones) {
    await p.waitForFunction(()=>game.adventure.state.camp?.stay.phase==='visit');
    await p.reload();
    await p.waitForFunction(()=>window.game?.adventure.state.camp?.stay.phase==='visit');
    assert.equal(await p.evaluate(()=>game.adventure.state.camp.stay.today.price),50);
  }
  console.log('Two DMs selected Camp Prices Up, one $50 increase survived reload');

  await a.evaluate(async()=>{
    const {packUpgrade}=await import('/src/utils/packUpgrade.js');
    const hero={id:'knight',heroClass:'Questing Knight',name:'Valor',maxHealth:12,currentHealth:0,startingGearSettled:true};
    const {deckCards}=packUpgrade({...hero,pack:{choice:'Grail Knight',other:'Quest of Valor',markers:30}});
    await game.posse.addHero({...hero,deckCards:deckCards.slice(1)});
  });
  for (const p of phones) await p.waitForFunction(()=>game.posse.posse.some(h=>h.id==='knight'));
  await raceCommits(phones.map(p=>()=>p.evaluate(async()=>{
    const {deckOf,finishQuest}=await import('/src/utils/heroDecks.js');
    const card=deckOf(game.posse.posse.find(h=>h.id==='knight')).find(c=>c.quest);
    return game.posse.updateHero('knight',h=>finishQuest(h,card),{atomic:true,requirePatch:true});
  })));
  for (const p of phones) {
    await p.waitForFunction(()=>game.posse.posse.find(h=>h.id==='knight')?.questsDone?.length);
    assert.deepEqual(await p.evaluate(()=>{
      const h=game.posse.posse.find(h=>h.id==='knight');
      return [h.currentHealth,h.maxHealth,h.questsDone];
    }),[2,14,['Quest of Valor']]);
  }
  console.log('Two Quest completions paid once and raised zero Health to two');

}
