import assert from 'node:assert/strict';

// Exercise the real drawers on one DM device. A second browser observes
// hero changes. Randomness is fixed only during the indicated test action.
export async function battle(page, observer, click) {
  const button = name => click(page, name);
  async function fixed(value, action) {
    await page.evaluate(n => { window.originalRandom = Math.random; Math.random = () => n; }, value);
    try { await action(); }
    finally { await page.evaluate(() => { Math.random = window.originalRandom; }); }
  }
  const ranger = await page.evaluate(() => game.active.hero.id);
  await page.evaluate(async () => {
    game.world.setWorld('Mines');
    const h = game.active.hero;
    const stats={...h.stats,Combat:2};
    await game.active.updateHero({stats});
    await game.posse.addHero({ ...h, id: 'marshal', localId:'marshal', name:'Marshal', gold:0,
      stats:{ ...stats, Initiative:5 }, currentHealth:10, markers:{ poison:1 } });
  });
  await page.waitForFunction(() => game.posse.posse.length === 2 && game.world.world === 'Mines');
  await page.evaluate(id => game.active.setActiveHeroId(id), ranger);
  await button('DM');
  await button('Explore');
  // The checks below need three Tentacles, so put that fight on top of the Low deck.
  await page.evaluate(async () => {
    const {printedThreats} = await import('/src/data/enemies/printedThreats.js');
    printedThreats.unshift({name:'3x Tentacles',world:'Mines',level:'low',enemies:[{heroes:'all',name:'Tentacles',quantity:'3',sheet:'Tentacles'}]});
  });
  await fixed(0, () => button('Spawn enemies · Mines'));
  await page.evaluate(async () => (await import('/src/data/enemies/printedThreats.js')).printedThreats.shift());
  await page.getByRole('button',{name:'Resume fight'}).waitFor();
  await button('Initiative');
  await page.getByRole('heading').filter({hasText:/Activation/}).first().waitFor();
  await button('Enemies');
  await page.getByText('3 of 3 standing').waitFor();
  await click(observer,'Enemies');
  await observer.getByText('3 of 3 standing').waitFor();
  const results=p=>p.locator('.elite-result');
  await fixed(0,()=>button('+1 Elite · Roll'));
  for (const p of [page,observer]) await results(p).filter({hasText:/D6 · 1.*Entangle/}).waitFor();
  await fixed(0,()=>button('+1 Elite · Roll'));
  await results(observer).filter({hasText:/D6 · 2.*Eruption/}).waitFor();
  await click(observer,'−1 Elite');
  await results(page).nth(1).waitFor({state:'detached'});
  assert.match(await results(page).innerText(),/Entangle/);
  await page.getByText('Elite chart · Enter a roll').click();
  assert.equal(await page.locator('.elite-row').first().isDisabled(),true);
  await page.locator('.elite-row').filter({hasText:'Swift'}).click();
  await results(observer).filter({hasText:/D6 · 6.*Swift/}).waitFor();
  await page.getByText('Elite chart · Enter a roll').click();
  await button('−1 Elite');
  await results(observer).nth(1).waitFor({state:'detached'});
  await button('−1 Elite');
  await results(observer).first().waitFor({state:'detached'});
  console.log('Automatic and manual elite rolls, unique results and removal synced.');
  await button('Enter hits on #1');
  const table=page.getByRole('dialog',{name:'Enter table hits'});
  const pad=table.getByRole('group',{name:'Damage of a hit'});
  await table.getByRole('button',{name:'Test Ranger'}).click();
  await table.getByRole('button',{name:'Ignores Defense'}).click();
  await pad.getByRole('button',{name:'1',exact:true}).click();
  await table.getByRole('button',{name:'Deal 1 Wound'}).click();
  await observer.getByText(/#1 · 3\/4 HP/).waitFor();
  await table.getByRole('button',{name:'Undo'}).click();
  await observer.getByText(/#1 · 4\/4 HP/).waitFor();
  await pad.getByRole('button',{name:'3',exact:true}).click();
  await click(observer,'Wound');
  await table.getByText(/The target changed/).waitFor();
  assert.ok(await table.getByRole('button',{name:/^Deal /}).isDisabled());
  await table.getByRole('button',{name:/^#1 · 3 HP/}).click();
  assert.ok(await table.getByRole('button',{name:'Deal 1 Wound'}).isEnabled());
  await table.getByRole('button',{name:'Close'}).click();
  await click(observer,'Heal');
  await page.getByText(/#1 · 4\/4 HP/).waitFor();
  console.log('Table hits Undo and changed-target confirmation synced');
  await Promise.all([button('Wound'), click(observer,'Wound')]);
  for (const p of [page, observer]) await p.getByText(/#1 · 2\/4 HP/).waitFor();
  console.log('Concurrent damage from two devices applied to the same enemy');
  await click(observer,'Initiative');
  await page.getByText('Markers #3').click();
  const pane = page.locator('main[aria-hidden="false"]');
  const offset = await pane.evaluate(el => el.scrollTop);
  assert.ok(offset>0);
  await page.getByRole('group',{name:'Switch view'}).getByRole('button',{name:'Hero'}).click();
  await button('DM');
  assert.equal(await pane.evaluate(el => el.scrollTop),offset);
  await page.getByRole('button',{name:'Add poison #3'}).waitFor();
  await button('Add poison #3');
  await button('Initiative');
  const activation = name => page.getByRole('heading').filter({hasText:name}).first().waitFor();
  const next = () => button('End Turn → Next');
  async function strike(id, figure) {
    await page.evaluate(id => game.active.setActiveHeroId(id), id);
    await page.waitForFunction(id => game.active.hero?.id === id, id);
    await button('Stats');
    await button('Attack');
    const attack = page.getByRole('dialog',{name:'Attack'});
    await attack.locator('.weapon-list button').first().click();
    assert.ok(await attack.getByRole('button',{name:'Roll to hit'}).isDisabled(),'a target comes first');
    await attack.getByRole('button',{name:new RegExp('^#'+(figure+1)+' ')}).click();
    await fixed(.99,()=>button('Roll to hit'));
    await attack.getByRole('heading',{name:/Roll damage · 2 hits/}).waitFor();
    await observer.waitForFunction(id=>game.combat.battle.field.attacks?.[id]?.hits.length===2,id);
    if (figure===0) {
      await button('Close');
      await button('Roll damage (2)');
    }
    for (const [n,index] of [figure,figure===0 ? 1 : figure].entries()) {
      const target=attack.getByRole('button',{name:new RegExp('^#'+(index+1)+' ')});
      if (n===0) assert.equal(await target.getAttribute('aria-pressed'),'true','the first hit goes to the target');
      await target.click();
      // Tapping a hit rolls it alone.
      if (n===0) await attack.getByRole('button',{name:/^Hit 1 /}).click();
      await fixed((figure===0 ? n===0 : n===1) ? .99 : 0,()=>attack.locator('button[type=submit]').click());
      await observer.waitForFunction(([id,n])=>(game.combat.battle.field.attacks?.[id]?.hits.length ?? 0)===1-n,[id,n]);
      await (n===0?attack.getByRole('heading',{name:/Roll damage · 1 hit /}):attack.getByText(/Total wounds dealt/)).waitFor();
    }
    await button('Close');
    if (id==='marshal' && figure===1) {
      await page.locator('.turn-slot').getByRole('button',{name:'End turn'}).click();
      await observer.waitForFunction(()=>game.combat.battle.field.turn.done.includes('marshal'));
    }
    await button('DM');
    await button('Initiative');
  }
  await activation(/Test Ranger.*Activation/);
  await strike(ranger, 0);
  await next();
  await activation(/Marshal.*Activation/);
  await observer.getByRole('heading').filter({hasText:/Marshal.*Activation/}).waitFor();
  await click(observer,'Battle');
  const board=observer.locator('.battle-board');
  await board.locator('.battle-reminder').click();
  await board.locator('.battle-start').getByText(/Poison/i).waitFor();
  assert.ok(await board.getByRole('button',{name:'End turn'}).isDisabled());
  await click(observer,'Initiative');
  await fixed(0,()=>button('Resolve start effects'));
  await observer.waitForFunction(() => game.posse.posse.find(h => h.id === 'marshal')?.currentHealth === 9);
  await strike('marshal', 1);
  await activation(/Tentacles.*×1.*Activation/);
  const smash=page.locator('.ability-trigger:visible').filter({hasText:'Smash'});
  await smash.first().waitFor();
  await fixed(0,()=>button('Resolve start effects'));
  await button('Enemies');
  await page.getByText(/#3 · 3\/4 HP/).waitFor();
  await smash.first().waitFor();
  await button('Initiative');
  await button('← Prev');
  await next();
  assert.equal(await page.getByRole('button',{name:'Resolve start effects'}).count(), 0);
  await button('Stats');
  await button('Manual entry');
  const form = page.getByRole('dialog').locator('form');
  await form.locator('select').first().selectOption({label:'Enemy attack'});
  await form.locator('select').nth(1).selectOption({index:1});
  await form.locator('.ability-trigger').filter({hasText:'Smash'}).waitFor();
  assert.equal(await form.locator('[name=count]').inputValue(), '1');
  await form.locator('[name=dice]').fill('1');
  await fixed(.99, () => button('Roll attack & apply'));
  await form.locator('..').getByText(/Enemy rolled \[6\] → 1 hit/).waitFor();
  // Smash: a 6 ignores Defense, so the 6 the Hero would have rolled cannot block it.
  await form.locator('..').getByText(/Smash: triggered by a 6/).waitFor();
  await observer.waitForFunction(() => game.posse.posse.find(h => h.id === 'marshal').currentHealth === 6);
  await button('Close');
  await button('DM');
  await button('Initiative');
  await next();
  await page.getByText('Round 2', {exact:true}).waitFor();
  await strike(ranger, 2);
  await button('Enemies');
  await page.getByText('Group defeated').waitFor();
  await Promise.all([button('Fight results'),click(observer,'Fight results')]);
  for (const p of [page, observer]) {
    await p.getByText('Victory',{exact:true}).waitFor();
    assert.equal(await p.getByLabel('Test Ranger XP award').inputValue(),'60');
    assert.equal(await p.getByLabel('Marshal XP award').inputValue(),'30');
  }
  await Promise.all([page,observer].map(p => p.getByRole('button',{name:'Award posse XP'}).evaluate(el => el.click())));
  for (const p of [page, observer]) {
    await p.getByText('XP awarded',{exact:true}).waitFor();
    await p.waitForFunction(id => game.posse.posse.find(h => h.id === id).xp === 105 &&
      game.posse.posse.find(h => h.id === 'marshal').xp === 75, ranger);
    const dismiss = p.getByRole('button',{name:'Dismiss',exact:true});
    if (await dismiss.count()) await dismiss.first().click();
  }
  await page.getByLabel('Recovery dice mode').selectOption('manual');
  await button('Healing for Marshal D3 3');
  await observer.getByText('D3 rolled 3',{exact:false}).first().waitFor();
  await page.getByLabel('Recovery dice mode').selectOption('auto');
  await button('Heal +3 HP · +0 Sanity');
  await observer.waitForFunction(() => game.posse.posse.find(h => h.id === 'marshal').currentHealth === 9);
  console.log('Kill XP awarded once across simultaneous requests. Shared healing verified.');
  await button('Loot Pool');
  await click(observer,'Loot Pool');
  await fixed(.2, () => button('Draw Loot for Each Hero'));
  for (const p of [page,observer]) await p.getByText(/2 unclaimed · 0 distributed/).waitFor();
  await Promise.all([page,observer].map(p => p.getByRole('button',{name:'Claim as Test Ranger'})
    .first().evaluate(el => el.click())));
  await page.getByText(/1 unclaimed · 1 distributed/).waitFor();
  await observer.getByText(/1 unclaimed · 1 distributed/).waitFor();
  for (const p of [page,observer]) {
    const dismiss = p.getByRole('button',{name:'Dismiss',exact:true});
    if (await dismiss.count()) await dismiss.first().click();
  }
  await click(observer,'Fight results');
  await page.reload();
  await page.getByText(/1 unclaimed · 1 distributed/).waitFor();
  await button('Claim as Marshal');
  await page.getByText(/0 unclaimed · 2 distributed/).waitFor();
  await observer.waitForFunction(id => game.posse.posse.find(h => h.id === id)?.gold === 350 &&
    game.posse.posse.find(h => h.id === 'marshal')?.gold === 250, ranger);
  assert.equal(await observer.evaluate(() => game.posse.posse.find(h => h.id === 'marshal').currentHealth), 9);
  await button('Finish distribution');
  console.log('Two heroes defeated three Tentacles over two rounds. One got 100 Gold and one 250, dealt from one deck, across a reload.');
  // A rolled award must retain its amount if it changes hands or returns.
  await fixed(0, () => button('Draw Loot for Each Hero'));
  await fixed(.99, () => button('Claim as Marshal'));
  const gold = async (id, value) => observer.waitForFunction(([key, amount]) =>
    game.posse.posse.find(h => h.id === key)?.gold === amount, [id, value]);
  await gold('marshal',550);
  await page.getByLabel(/^Transfer /).first().selectOption(ranger);
  await gold('marshal',250);
  await gold(ranger,650);
  await button('Return to Pool');
  await gold(ranger,350);
  await page.getByText(/2 unclaimed · 0 distributed/).waitFor();
  await fixed(0, () => button('Claim as Marshal'));
  await gold('marshal',550);
  await button('Claim as Test Ranger');
  await button('Finish distribution');
  await fixed(.85, () => button('Draw Loot for Each Hero'));
  await button('Claim as Marshal');
  const instances = () => observer.evaluate(() => game.posse.posse.flatMap(h =>
    (h.inventory || []).filter(item => item._instanceId).map(item => [h.id, item._instanceId])));
  await observer.waitForFunction(() => game.posse.posse.some(h => h.inventory?.some(item => item._instanceId)));
  const [[owner, itemId]] = await instances();
  assert.equal(owner,'marshal');
  await page.getByLabel(/^Transfer /).first().selectOption(ranger);
  await page.getByText('Claimed by Test Ranger', {exact:true}).waitFor();
  await observer.waitForFunction(id => game.posse.posse.find(h => h.id === id)?.inventory?.some(i => i._instanceId), ranger);
  assert.deepEqual(await instances(), [[ranger,itemId]]);
  await button('Return to Pool');
  await observer.waitForFunction(() => !game.posse.posse.some(h => h.inventory?.some(i => i._instanceId)));
  console.log('Rolled gold and gear survived transfer and return without duplication');
  await button('Claim as Test Ranger');
  await button('Claim as Marshal');
  await page.getByText(/0 unclaimed · 2 distributed/).waitFor();
  await button('Fight results');
  await page.getByText('XP awarded',{exact:true}).waitFor();
  // 105 from the fight and 20 for each of the three Loot cards each Hero kept.
  assert.deepEqual(await page.evaluate(() => [game.active.hero.xp, game.posse.posse.find(h => h.id === "marshal").xp]),[165,135]);
  await button('Close fight');
  await observer.getByText('No active fight.',{exact:false}).waitFor();
  assert.equal(await observer.evaluate(() => game.adventure.state.active), true);
  await click(observer,'Adventure');
  await observer.waitForFunction(() => game.adventure.state.mission.fights === 1);
  await observer.getByText(/Objective met/).waitFor();
}
