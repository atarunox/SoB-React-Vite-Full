import assert from 'node:assert/strict';

export async function journey(a,b,click,raceCommits) {
  await b.getByLabel('Mission objective').selectOption('encounters');
  await click(b,'Start Adventure');
  await a.waitForFunction(() => game.adventure.state.active);
  await click(a,'DM');
  await click(a,'Adventure');
  await click(b,'Explore →');
  await a.evaluate(() => { window.random = Math.random; Math.random = () => 0; });
  await click(a,'Draw encounter');
  await a.evaluate(() => { Math.random = window.random; });
  await b.getByText('Dark Stranger',{exact:true}).first().waitFor();
  await b.evaluate(() => { window.random = Math.random; Math.random = () => .99; });
  await click(b,'Test Test Ranger · Cunning');
  await b.evaluate(() => { Math.random = window.random; });
  await a.getByText(/25 XP pending/).waitFor();
  // The dialog handler declines manual termination with pending XP.
  await click(a,'End Adventure');
  assert.equal(await a.evaluate(() => game.adventure.state.active),true);
  await Promise.all([a,b].map(page => page.getByRole('button',{name:'Resolve encounter',exact:true,disabled:false}).waitFor()));
  await raceCommits([a,b].map(page => () =>
    page.getByRole('button',{name:'Resolve encounter',exact:true}).evaluate(el => el.click())));
  for (const page of [a,b]) {
    await page.waitForFunction(() => game.posse.posse.find(h => h.name === 'Test Ranger').xp === 130);
    assert.equal(await page.evaluate(() => game.adventure.state.mission.encounters.length),1);
    await page.evaluate(() => {
      localStorage.setItem('sob_town_state_v3',JSON.stringify({version:3,day:4,visitByDay:{4:{old:true}},
        heroFlags:{marshal:{dsPokerChip:true,enemyTraining:{keyword:'Void'}}},globalRules:{rerollFlexPlusMinus1:false}}));
    });
  }
  await click(b,'Return to town');
  await click(b,'Town');
  await b.getByRole('heading',{name:'Town Phase',exact:true}).first().waitFor();
  for (const page of [a,b]) {
    await page.waitForFunction(() => JSON.parse(localStorage.getItem('sob_town_state_v3')).arrivalId === game.adventure.state.mission.id);
    const town = await page.evaluate(() => JSON.parse(localStorage.getItem('sob_town_state_v3')));
    assert.equal(town.day,1);
    assert.deepEqual(town.visitByDay,{});
    assert.equal(town.globalRules.rerollFlexPlusMinus1,false);
    assert.equal(town.heroFlags.marshal.dsPokerChip,true);
    assert.equal(town.heroFlags?.marshal?.enemyTraining,undefined);
    assert.equal(await page.evaluate(() => game.posse.posse.every(h => h.lodging === null && !h.isDone)),true);
  }
  await a.evaluate(() => {
    const key = 'sob_town_state_v3';
    localStorage.setItem(key,JSON.stringify({...JSON.parse(localStorage.getItem(key)), day:2}));
  });
  await a.reload();
  await a.waitForFunction(() => window.game?.adventure.state.mission?.arrival && game.active.hero?.xp === 130);
  assert.equal(await a.evaluate(() => JSON.parse(localStorage.getItem('sob_town_state_v3')).day),2);
  console.log('Shared map, encounter and single XP payout verified. Fresh town stay survived reload.');
}
