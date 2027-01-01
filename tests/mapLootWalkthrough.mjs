import assert from 'node:assert/strict';

// Reproduce Missing Patrol starting with two outstanding cards in the Loot Pool.
export async function drawWithLoot(player,dm,click) {
  await dm.waitForFunction(()=>game.active.hero?.name==='Test Ranger');
  await dm.evaluate(async()=>{
    await game.posse.addHero({...game.active.hero,id:'gambler',localId:'gambler',name:'Gambler'});
  });
  await click(dm,'DM');
  await click(dm,'Loot Pool');
  await click(dm,'Draw Loot for Each Hero');
  await dm.getByText(/2 unclaimed · 0 distributed/).waitFor();
  const loot=p=>p.evaluate(()=>game.combat.battle.field.loot);
  const original=await loot(dm);
  await dm.getByRole('button',{name:'Pending actions · 1'}).click();
  await dm.getByRole('dialog').getByRole('button',{name:/Unclaimed loot · 2/}).click();
  await dm.getByRole('button',{name:'Sync details · Live'}).waitFor();
  await dm.context().setOffline(true);
  await dm.getByRole('button',{name:'Sync details · Offline'}).click();
  await dm.getByText(/This device is offline/).waitFor();
  await dm.context().setOffline(false);
  await click(dm,'Close');
  await dm.getByRole('button',{name:'Sync details · Live'}).waitFor();
  console.log('Pending loot shortcut and offline connection warning verified');
  await click(dm,'Explore');
  await dm.getByLabel('Printed Mission (optional)').selectOption({label:'Missing Patrol'});
  await click(dm,'Start Adventure');
  await player.waitForFunction(()=>game.adventure.state.active);
  // Missing Patrol starts in the Canyons. This test draws from the Mines.
  await dm.waitForFunction(()=>game.world.world==='The Canyons');
  await dm.evaluate(()=>game.world.setWorld('Mines'));
  await player.waitForFunction(()=>game.world.world==='Mines' && game.adventure.state.mission.tiles.map(t=>t.name).join()==='The Canyons Entrance');
  await click(player,'Map');
  const draw=p=>p.getByRole('button',{name:'Draw Map Tile',exact:true});
  assert.equal(await draw(player).count(),0);
  assert.equal(await draw(dm).count(),0);
  await dm.locator('.next-step').filter({hasText:'First tile'}).waitFor();
  await dm.getByRole('button',{name:/View Map · 0 tiles explored/}).click();
  await draw(dm).waitFor();
  const expectLoot=async()=>{
    for(const p of [dm,player]) assert.deepEqual(await loot(p),original);
    await dm.getByRole('button',{name:/Unclaimed loot · 2/}).waitFor();
  };
  const seeMap=async(p,names)=>{
    const map=p.locator('main[aria-hidden=false] .tile-map:visible');
    const cards=map.getByRole('region',{name:'Drawn map cards'});
    await cards.waitFor();
    const images=map.locator('svg image');
    assert.equal(await images.count(),names.length);
    await images.evaluateAll(nodes=>Promise.all(nodes.map(node=>{
      const img=new Image();
      img.src=node.href.baseVal;
      return img.decode();
    })));
    for(const [i,name] of names.entries()){
      const card=cards.getByRole('button',{name:'View card '+(i+2)+' · '+name,exact:true});
      await card.locator('img').evaluate(img=>img.decode());
      assert.equal(await card.locator('.tile-sticker').innerText(),name==='Long Passage'?'P3':'JA3');
    }
    await cards.getByRole('button').first().click();
    await cards.locator('img.rounded-lg').evaluate(img=>img.decode());
    if(names.length===2) assert.match(await cards.locator('.tile-labels-detail').innerText(),/Boneyard Lake/);
    await cards.getByRole('button',{name:'Close',exact:true}).click();
  };
  async function drawMine(id) {
    await dm.evaluate(async id=>{
      const {MAP_DECKS}=await import('/src/data/maps/index.js');
      const used=game.adventure.state.mission.tiles.map(t=>t.key);
      const pool=MAP_DECKS.Mines.flatMap(c=>Array((c.copies || 1)-used.filter(k=>k===c.id).length).fill(c));
      const index=pool.findIndex(c=>c.id===id);
      if(index<0) throw Error('Missing test card '+id);
      window.restoreDraw=Math.random;
      Math.random=()=>(index+0.5)/pool.length;
    },id);
    try {await draw(dm).click();}
    finally {await dm.evaluate(()=>{Math.random=window.restoreDraw;});}
    for(const p of [player,dm]) await p.waitForFunction(id=>game.adventure.state.mission.tiles.at(-1)?.key===id,id);
    assert.equal(await draw(dm).count(),0);
    await expectLoot();
  }
  await expectLoot();
  await click(dm,'Encounters');
  assert.equal(await draw(dm).count(),0);
  await dm.getByRole('button',{name:/View Map · 0 tiles explored/}).click();
  await drawMine('long_passage');
  for(const p of [dm,player]) await seeMap(p,['Long Passage']);
  await click(dm,'Clear passage');
  await click(dm,'Adventure');
  assert.equal(await dm.locator('.tile-map:visible').count(),0);
  assert.equal(await draw(dm).count(),0);
  await click(dm,'Tools');
  await click(dm,'Explore');
  await drawMine('underground_lake');
  for(const p of [dm,player]) {
    await p.reload();
    await seeMap(p,['Long Passage','Underground Lake']);
  }
  await expectLoot();
  await dm.getByRole('button',{name:/Unclaimed loot · 2/}).click();
  await dm.getByText(/2 unclaimed · 0 distributed/).waitFor();
  assert.deepEqual(await loot(dm),original);
  await click(dm,'Explore');
  await dm.evaluate(async()=>{
    const {ENCOUNTER_DECKS}=await import('/src/data/encounters/index.js');
    const deck=ENCOUNTER_DECKS.Mines.flatMap(c=>Array(c.copies||1).fill(c));
    const i=deck.findIndex(c=>c.choices?.length);
    if(i<0) throw Error('No choice encounter');
    window.rand=Math.random;
    Math.random=()=>(i+.5)/deck.length;
  });
  try { await click(dm,'Draw encounter'); }
  finally { await dm.evaluate(()=>{Math.random=window.rand;}); }
  await click(dm,'Resume encounter');
  const vote=player.getByRole('group',{name:'Vote',exact:true});
  await vote.waitFor();
  await click(player,'Close');
  await player.getByRole('button',{name:'Pending actions · 2'}).click();
  await player.getByRole('button',{name:/Vote on encounter/}).click();
  await vote.getByRole('button').first().click();
  await dm.getByText(/Votes · 1 of 2/).waitFor();
  await click(player,'Close');
  await player.getByRole('button',{name:'Pending actions · 1'}).waitFor();
  for(const p of [dm,player]) assert.deepEqual(await loot(p),original);
  console.log('Player reopened vote from pending actions, DM saw vote and loot stayed intact');
  console.log('Missing Patrol · Adventure shortcut, Explore default, Map draws, both boards and enlarged cards, reload and 2 unclaimed loot cards verified');
}
