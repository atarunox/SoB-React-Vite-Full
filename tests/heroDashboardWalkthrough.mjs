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
  const mode = page.getByLabel('Hero dice mode');
  await mode.selectOption('manual');
  await page.reload();
  await mode.waitFor();
  assert.equal(await mode.inputValue(),'manual');
  await click(page,'Defend');
  const roll = page.locator('.hero-rolls');
  assert.equal(await roll.locator('select').first().inputValue(),'Physical');
  await click(page,'Enter dice & apply');
  await roll.getByText(/Roll cancelled/).waitFor();
  assert.deepEqual(await read(),initial);

  // Reject an out-of-range entry, then use a physical die for a Grit reroll.
  await page.evaluate(()=>{
    window.diceInputs = ['7','1','6'];
    window.prompt = () => window.diceInputs.shift() ?? null;
    window.confirm = () => true;
  });
  await click(page,'Enter dice & apply');
  await roll.getByText(/Grit reroll.*6/).waitFor();
  assert.deepEqual(await page.evaluate(()=>window.diceInputs),[]);
  assert.deepEqual(await read(),[initial[0],initial[1],initial[2]-1,initial[3]]);
  await page.getByTitle('Undo last stat change').click();
  assert.deepEqual(await read(),initial);
  await mode.selectOption('auto');
  await page.evaluate(()=>localStorage.setItem('sob:layoutEditMode','true'));
  await page.reload();
  await page.getByRole('button',{name:'Lock Drag',exact:true}).waitFor();
  assert.equal(await page.locator('.hero-grid > div:visible').count(),20);
  console.log('Hero resources, Undo, manual dice, Grit reroll and customizable grid verified');
}
