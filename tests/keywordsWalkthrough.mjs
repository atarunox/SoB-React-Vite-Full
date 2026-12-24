import assert from 'node:assert/strict';

export async function keywords(a,b,docs,writes,raceCommits,click) {
  const path = 'heroes/keyword-test';
  const guide = {value:2,name:'Wolf',grantedAt:12345};
  const initial = {id:'keyword-test',name:'Scout',heroClass:'US Marshal',keywords:['Scout'],gold:10};
  docs[path] = initial;
  // Both devices read an unfilled hero. Change the server copy before
  // either commit succeeds, forcing the clients to retry on newer data.
  await raceCommits([a,b].map(page => () => page.evaluate(data =>
    window.notifyStore('heroes',data),docs)), () => {
    docs[path] = {...initial,keywords:['Outlaw','Scout'],flags:{spiritGuide:guide},gold:77,updatedAt:999};
  });
  for (const page of [a,b]) {
    await page.waitForFunction(() => game.posse.posse.find(h => h.id === 'keyword-test')?._classKeywordsFilled);
    await page.evaluate(() => game.active.setActiveHeroId('keyword-test'));
  }
  assert.deepEqual(docs[path],{...initial,keywords:['Outlaw','Scout','Traveler'],flags:{spiritGuide:guide},
    gold:77,updatedAt:999,_classKeywordsFilled:true});
  assert.equal(writes.filter(key => key === path).length,1);
  await click(a,'Stats');
  const toggle = a.getByRole('button',{name:/Keywords & Traits/});
  if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
  await a.getByText('Spirit Guide: Wolf',{exact:true}).waitFor();
  await click(a,'Edit keywords');
  await click(a,'Remove Traveler');
  await b.waitForFunction(() => game.active.hero?.id === 'keyword-test' && game.active.hero.keywords.length === 2);
  for (const page of [a,b]) {
    await page.reload();
    await page.waitForFunction(() => window.game?.active.hero?.id === 'keyword-test');
    const hero = await page.evaluate(() => game.active.hero);
    assert.deepEqual(hero.keywords,['Outlaw','Scout']);
    assert.equal(hero._classKeywordsFilled,true);
    assert.deepEqual(hero.flags.spiritGuide,guide);
    assert.equal(hero.gold,77);
  }
  assert.equal(writes.filter(key => key === path).length,2,'One fill and one explicit edit');
  console.log('Two simultaneous fills preserved a newer edit. One fill write, Spirit Guide synced, removed keyword stayed removed.');
}
