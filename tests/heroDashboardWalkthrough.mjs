import assert from 'node:assert/strict';

export async function heroDashboard(page,click) {
  const read = () => page.evaluate(() => {
    const h = game.active.hero;
    const grit = Number(document.querySelector('[data-stat="Grit"] strong').innerText.split('/')[0]);
    return [h.currentHealth,h.currentSanity,grit,h.currentCorruption];
  });
  const initial = await read();
  for (const [index,name] of ['Health','Sanity','Grit','Corruption'].entries()) {
    const change = index===3 ? 1 : -1;
    const expected = [...initial];
    expected[index]+=change;
    await click(page,(change===1?'Increase ':'Decrease ')+name);
    assert.deepEqual(await read(),expected);
    await page.getByTitle('Undo last stat change').click();
    assert.deepEqual(await read(),initial);
  }
  for (const [index,name] of [[2,'Grit'],[3,'Corruption']]) {
    assert.equal(await page.locator(`[data-stat="${name}"] .hero-token:not(.empty)`).count(),initial[index]);
  }
  for (const name of ['Dark Stone','Scrap','Tech']) {
    const tile = page.locator(`.hero-supply[data-stat="${name}"]`), total = tile.locator('strong');
    await tile.click();
    const before = Number(await total.innerText());
    await click(page,'Increase '+name);
    assert.equal(Number(await total.innerText()),before+1);
    await page.getByTitle('Undo last stat change').click();
    assert.equal(Number(await total.innerText()),before);
  }
  const mode = page.getByLabel('Hero dice mode');
  await mode.selectOption('manual');
  await page.reload();
  await mode.waitFor();
  assert.equal(await mode.inputValue(),'manual');
  await click(page,'Defend');
  const roll = page.getByRole('dialog');
  await roll.getByRole('button',{name:'Physical',pressed:true}).waitFor();
  await click(page,'Horror');
  await click(page,'Increase Hits');
  await click(page,'Hold hits for later');
  await click(page,'Close');
  await click(page,'Defend (1)');
  await roll.getByText(/Horror · 2 × 1/).waitFor();
  await click(page,'Discard');
  await click(page,'Physical');
  await click(page,'Enter dice & apply');
  await roll.getByText(/Roll cancelled/).waitFor();
  assert.deepEqual(await read(),initial);

  // Reject an out-of-range entry, then use a physical die for a Grit reroll.
  await page.evaluate(()=>{
    window.diceInputs = ['7','1','6'];
    window.prompt = () => window.diceInputs.shift() ?? null;
    window.confirm = () => true;
    window.spendGrit = true;
  });
  await click(page,'Enter dice & apply');
  await roll.getByText(/Grit reroll.*6/).waitFor();
  assert.deepEqual(await page.evaluate(()=>window.diceInputs),[]);
  assert.deepEqual(await read(),[initial[0],initial[1],initial[2]-1,initial[3]]);
  await click(page,'Close');
  await page.getByTitle('Undo last stat change').click();
  assert.deepEqual(await read(),initial);
  await click(page,'Manual entry');
  await roll.locator('select').first().selectOption({label:'Hero attack'});
  await roll.locator('[name=defense]').fill('3');
  await page.evaluate(()=>{window.diceInputs=['1','6','1','5'];});
  await click(page,'Enter dice & apply');
  await roll.getByText('Total wounds dealt: 5').waitFor();
  assert.deepEqual(await page.evaluate(()=>window.diceInputs),[]);
  assert.deepEqual(await read(),[initial[0],initial[1],initial[2]-2,initial[3]]);
  await click(page,'Close');
  await page.getByTitle('Undo last stat change').click();
  assert.deepEqual(await read(),initial);
  console.log('Manual attack rerolled To Hit and Damage, spent two Grit and restored both on Undo.');
  await mode.selectOption('auto');
  const order = () => page.locator('.hero-numbers span').allInnerTexts();
  const normal = ['Combat','Melee','Ranged','Defense','Armor','Initiative','Willpower','Spirit Armor','Move',
    'Agility','Cunning','Spirit','Strength','Lore','Luck'];
  assert.deepEqual(await order(),normal);
  await page.evaluate(()=>game.active.updateHero({statPositions:{Move:{x:11,y:23}}}));
  await click(page,'More');
  await click(page,'Display & layout');
  await click(page,'Edit layout');
  const grip = name => roll.locator('[aria-label="Drag '+name+'"]');
  await grip('Combat').dragTo(grip('Melee'));
  assert.equal(await grip('Combat').locator('..').getAttribute('data-layout-row'),'1');
  await click(page,'Move Combat up');
  await click(page,'Move Combat down');
  await click(page,'Hide Armor');
  await click(page,'Save layout');
  await page.getByRole('navigation',{name:'Player navigation'}).getByRole('button',{name:'Hero',exact:true}).click();
  assert.equal(await page.locator('.drag-grip').count(),0);
  const custom = ['Melee','Combat',...normal.slice(2).filter(stat=>stat!=='Armor')];
  assert.deepEqual(await order(),custom);
  await page.reload();
  await page.locator('[data-stat="Grit"]').first().waitFor();
  assert.deepEqual(await order(),custom);
  await page.evaluate(()=>game.posse.addHero({id:'extra',name:'Extra',heroClass:'Bandida'}));
  await page.waitForFunction(()=>game.active.hero?.name==='Extra');
  assert.deepEqual(await order(),custom);
  await click(page,'More');
  await click(page,'Display & layout');
  await click(page,'Edit layout');
  await click(page,'Reset to default');
  await click(page,'Save layout');
  await page.getByRole('navigation',{name:'Player navigation'}).getByRole('button',{name:'Hero',exact:true}).click();
  assert.deepEqual(await order(),normal);
  assert.deepEqual(await page.evaluate(()=>game.posse.posse.find(h=>h.name==='Solo (recovered)').statPositions),{Move:{x:11,y:23}});
  console.log('Hero resources, Undo, manual dice, Grit reroll and customizable grid verified');
}
