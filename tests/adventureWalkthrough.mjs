import assert from 'node:assert/strict';

export async function journey(a,b,click,raceCommits) {
  await b.getByLabel('Mission objective').selectOption('encounters');
  await click(b,'Start Adventure');
  await a.waitForFunction(() => game.adventure.state.active);
  await click(a,'DM');
  await click(a,'Explore');
  await click(b,'Map');
  // Force a dead end on the first draw so the route also includes a Cross Passage.
  await b.evaluate(async () => {
    const { MAP_DECKS } = await import('/src/data/maps/index.js');
    const pool = MAP_DECKS.Mines.flatMap(c => Array(c.copies || 1).fill(c));
    const at = pool.findIndex(c => c.id === 'vampire_nest');
    if (at < 0) throw Error('Missing Vampire Nest');
    window.random = Math.random;
    Math.random = () => (at + 0.5) / pool.length;
  });
  try { await click(b,'Draw Map Tile'); }
  finally { await b.evaluate(() => { Math.random = window.random; }); }
  await a.evaluate(() => { window.random = Math.random; Math.random = () => 0; });
  await click(a,'Draw encounter');
  await a.evaluate(() => { Math.random = window.random; });
  await b.getByText('Dark Stranger',{exact:true}).first().waitFor();
  assert.equal(await b.getByRole('button',{name:'Reveal card details'}).count(),0);
  await click(a,'Encounters');
  await b.getByRole('heading',{name:'Mission route'}).waitFor();
  const route = b.locator('.dm-explore:visible .tile-map');
  // A dead-end draw also places a Cross Passage. Check every face and board piece.
  const tiles = await b.evaluate(() => game.adventure.state.mission.tiles.filter(t => !t.start).map(t => t.name));
  assert.deepEqual(tiles, ['Cross Passage', 'Vampire Nest']);
  for (const selector of ['button[aria-label^="View card"] img', 'svg image']) {
    const images = route.locator(selector);
    assert.equal(await images.count(), tiles.length);
    await images.evaluateAll(nodes => Promise.all(nodes.map(node => {
      if (node instanceof HTMLImageElement) return node.decode();
      const image = new Image();
      image.src = node.href.baseVal;
      return image.decode();
    })));
  }
  await click(b,'Resume encounter');
  await b.getByRole('heading',{name:'Mission encounters'}).waitFor();
  assert.equal(await b.locator('.tile-map:visible').count(),0);
  await b.getByLabel('Threat difficulty').selectOption('high');
  await a.waitForFunction(()=>game.adventure.state.mission.pending.difficulty==='high');
  assert.equal(await a.getByLabel('Threat difficulty').inputValue(),'high');
  // Two phones vote at the same moment, and a DM vote changes nothing else. Both must be kept.
  const castVote = (page,i) => page.evaluate(async i => {
    const {promptOf,votePatch} = await import('/src/utils/encounterVote.js');
    const {state,editMap} = game.adventure, ids = game.posse.posse.map(h=>h.id);
    return editMap(state,latest=>votePatch(latest,promptOf(state),ids[i],ids[0]));
  },i);
  const rev = await a.evaluate(()=>game.adventure.state.mission.rev);
  assert.deepEqual(await Promise.all([castVote(a,0),castVote(b,1)]),[true,true]);
  for (const page of [a,b]) await page.waitForFunction(()=>Object.keys(game.adventure.state.encounterVotes?.who || {}).length===2);
  assert.equal(await a.evaluate(()=>game.adventure.state.mission.rev),rev);
  console.log('Two simultaneous encounter votes both kept');
  const hp = await a.evaluate(()=>game.posse.posse.map(h=>[h.id,h.currentHealth]));
  async function pickWound(page) {
    const panel = page.locator('.explore-journey');
    const effect = panel.getByLabel('Effect',{exact:true});
    if (!await effect.isVisible()) await panel.getByText('Do it by hand',{exact:true}).click();
    await effect.selectOption('wounds');
    return panel.getByRole('button',{name:'Apply',exact:true});
  }
  const applies = await Promise.all([a,b].map(pickWound));
  await raceCommits(applies.map(btn=>()=>btn.evaluate(el=>el.click())));
  for (const page of [a,b]) {
    await page.getByText('Already applied',{exact:true}).waitFor();
    await page.waitForFunction(before=>before.every(([id,n])=>game.posse.posse.find(h=>h.id===id).currentHealth===n-1),hp);
    const dismiss = page.getByRole('button',{name:'Dismiss',exact:true});
    if (await dismiss.count()) await dismiss.first().click();
  }
  await b.getByLabel('Encounter dice mode').selectOption('manual');
  await b.evaluate(() => { window.prompt = () => null; });
  await click(b,'Test Test Ranger · Cunning');
  assert.equal(await b.evaluate(()=>game.adventure.state.mission.pending.rolls.length),0);
  await b.evaluate(() => {
    window.prompt = msg => {
      const count = /Enter (\d+)D6/.exec(msg)?.[1];
      return count ? Array(Number(count)).fill(6).join(' ') : null;
    };
  });
  await click(b,'Test Test Ranger · Cunning');
  await b.reload();
  await b.getByText(/25 XP pending/).waitFor();
  assert.equal(await b.getByLabel('Threat difficulty').inputValue(),'high');
  assert.equal(await b.getByLabel('Encounter dice mode').inputValue(),'manual');
  await click(b,'Reveal card details');
  await b.getByText('Already applied',{exact:true}).waitFor();
  const again = await pickWound(b);
  await again.click(); // Dialog handler declines an intentional repeat.
  assert.deepEqual(await b.evaluate(()=>game.posse.posse.map(h=>[h.id,h.currentHealth])),hp.map(([id,n])=>[id,n-1]));
  assert.equal(await b.getByRole('button',{name:/^Roll Cunning/}).count(),0);
  assert.equal(await b.getByRole('button',{name:'25 XP',exact:true}).count(),0);
  await b.getByLabel('Encounter dice mode').selectOption('auto');
  await click(b,'Map');
  await click(b,'Resume encounter');
  console.log('Shared route, manual roll cancellation, pending XP and Threat difficulty survived encounter resume.');
  await a.getByText(/25 XP pending/).waitFor();
  // The dialog handler declines manual termination with pending XP.
  await click(a,'Adventure');
  await click(a,'End without Town');
  await click(a,'Encounters');
  assert.equal(await a.evaluate(() => game.adventure.state.active),true);
  await Promise.all([a,b].map(page => page.getByRole('button',{name:'Resolve encounter',exact:true,disabled:false}).waitFor()));
  async function roster(rosterStatus) {
    await a.evaluate(status => game.posse.updateHero(game.posse.posse.find(h=>h.name==='Test Ranger').id,
      {rosterStatus:status}),rosterStatus);
    for (const page of [a,b]) await page.waitForFunction(status=>
      game.posse.posse.find(h=>h.name==='Test Ranger').rosterStatus===status,rosterStatus);
  }
  await roster('benched');
  await b.getByText(/XP pending.*benched/).waitFor();
  const beforePayout = await a.evaluate(()=>game.adventure.state);
  await raceCommits([a,b].map(page => () =>
    page.getByRole('button',{name:'Resolve encounter',exact:true}).evaluate(el => el.click())));
  for (const page of [a,b]) {
    await page.waitForFunction(() => game.posse.posse.find(h => h.name === 'Test Ranger').xp === 190);
    assert.equal(await page.evaluate(() => game.adventure.state.mission.encounters.length),1);
    await page.evaluate(() => {
      localStorage.setItem('sob_town_state_v3',JSON.stringify({version:3,day:4,visitByDay:{4:{old:true}},
        heroFlags:{marshal:{dsPokerChip:true,enemyTraining:{keyword:'Void'}}},globalRules:{rerollFlexPlusMinus1:false}}));
    });
  }
  for (const page of [a,b]) await page.evaluate(async()=>{
    const events=await import('/src/utils/locationEventsEngine.js');
    events.setEventRoll('church',7);
    if (!events.getEventState('church')) throw Error('Could not seed prior location event');
  });
  await roster('active');
  // Restoring the track leaves hero XP and the independent payment record intact.
  const pending = beforePayout.mission.pending;
  pending.card = JSON.stringify({...JSON.parse(pending.card),effect:'Move Darkness 1 space forward'});
  await a.evaluate(old=>game.adventure.updateAdventure(now=>({...old,townShared:now.townShared || null}),true),beforePayout);
  await b.getByText(/25 XP already paid/).waitFor();
  const details = b.locator('.explore-journey').getByText('Do it by hand',{exact:true});
  const move = b.getByRole('button',{name:'Move Darkness 1',exact:true});
  if (!await move.isVisible()) await details.click();
  await b.evaluate(()=>{
    const original = window.commitChanges;
    window.commitChanges = () => {
      window.commitChanges = original;
      throw Error('Simulated connection loss');
    };
  });
  await move.click();
  await b.getByText('Darkness was not saved.',{exact:true}).waitFor();
  assert.equal(await b.evaluate(()=>game.adventure.state.darkness),beforePayout.darkness);
  await b.evaluate(()=>{
    const original = window.commitChanges;
    window.commitChanges = async (...args) => {
      window.commitChanges = original;
      await new Promise(resolve=>{window.releaseDarkness=resolve});
      return original(...args);
    };
  });
  await move.click();
  await b.waitForFunction(()=>!!window.releaseDarkness);
  assert.ok(await b.getByRole('button',{name:'Resolve encounter',exact:true}).isDisabled());
  await b.evaluate(()=>window.releaseDarkness());
  await click(b,'Resolve encounter');
  await a.waitForFunction(n=>game.adventure.state.darkness===n-1,beforePayout.darkness);
  await a.waitForFunction(()=>!game.adventure.state.mission.pending);
  assert.equal(await a.evaluate(()=>game.posse.posse.find(h=>h.name==='Test Ranger').xp),190);
  console.log('Concurrent wounds, declined repeat and restored XP verified on both clients.');
  await click(b,'Adventure');
  await click(b,'Return to town');
  await click(b,'Town');
  await b.getByRole('heading',{name:'Town Phase',exact:true}).first().waitFor();
  for (const page of [a,b]) {
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('sob_town_state_v3')).arrivalId === game.adventure.state.mission.id);
    const town = await page.evaluate(() => JSON.parse(localStorage.getItem('sob_town_state_v3')));
    assert.equal(town.day,1);
    assert.equal(await page.evaluate(async()=>(await import('/src/utils/locationEventsEngine.js')).getEventState('church')),null);
    assert.deepEqual(town.visitByDay,{});
    assert.equal(town.globalRules.rerollFlexPlusMinus1,false);
    assert.equal(town.heroFlags.marshal.dsPokerChip,true);
    assert.equal(town.heroFlags?.marshal?.enemyTraining,undefined);
    assert.equal(await page.evaluate(() => game.posse.posse.every(h => h.lodging === null && !h.isDone)),true);
  }
  assert.deepEqual(await b.evaluate(async()=>{
    const events=await import('/src/utils/locationEventsEngine.js');
    events.forceEventRoll('church',7);
    return [events.clearEventsForNewStay(game.adventure.state.mission.id),events.getEventState('church')?.roll];
  }),[false,7]);
  await click(b,'Draw Town Daily Event');
  await a.waitForFunction(()=>game.adventure.state.townDaily?.name);
  await b.getByLabel('Location for Marshal',{exact:true}).selectOption({index:1});
  await b.getByLabel('Location for Test Ranger',{exact:true}).selectOption({index:1});
  await click(b,'Choose lodging');
  await b.getByRole('button',{name:'Cancel',exact:true}).last().click();
  assert.equal(await b.evaluate(()=>JSON.parse(localStorage.getItem('sob_town_state_v3')).day),1);
  await click(b,'End Day 1');
  await click(b,'Confirm & Start Day 2');
  await b.getByRole('button',{name:'End Day 2',exact:true}).waitFor();
  await a.waitForFunction(()=>game.adventure.state.townDaily===null);
  assert.equal(await b.evaluate(async()=>(await import('/src/utils/locationEventsEngine.js')).getEventState('church')),null);
  // Visits are saved with each Hero now, so wait for that write to come back.
  await b.waitForFunction(()=>game.posse.posse.every(h=>!h.chosenLocation && !h.isDone));
  assert.equal(await b.getByLabel('Location for Marshal',{exact:true}).inputValue(),'');
  assert.equal(await b.evaluate(()=>JSON.parse(localStorage.getItem('sob_town_state_v3')).lodgingByDay[2].marshal),'Hotel');
  console.log('End Day advanced once, recorded lodging, reset visits and cleared the shared daily event.');
  await a.evaluate(() => {
    const key = 'sob_town_state_v3';
    localStorage.setItem(key,JSON.stringify({...JSON.parse(localStorage.getItem(key)), day:2}));
  });
  await a.reload();
  await a.waitForFunction(() => window.game?.adventure.state.mission?.arrival && game.active.hero?.xp === 190);
  assert.equal(await a.evaluate(() => JSON.parse(localStorage.getItem('sob_town_state_v3')).day),2);
  await a.getByRole('group',{name:'Switch view'}).getByRole('button',{name:'Hero'}).click();
  await click(a,'Town');
  await a.waitForFunction(()=>game.posse.posse.every(h=>h.lodging==='Hotel'));
  await a.getByRole('button',{name:'General Store'}).first().waitFor();
  const reopened=await a.evaluate(()=>JSON.parse(localStorage.getItem('sob_town_state_v3')));
  assert.equal(reopened.day,2);
  assert.equal(reopened.heroFlags.marshal.dsPokerChip,true);
  assert.equal(reopened.arrivalId,await a.evaluate(()=>game.adventure.state.mission.id));
  console.log('Shared map, encounter and single XP payout verified. Fresh town stay survived reload.');
}
