import assert from 'node:assert/strict';

export async function checkTheme(player,dm,click) {
  const both=[player,dm];
  async function verify(fortress) {
    for(const p of both){
      await p.waitForFunction(on=>(document.documentElement.dataset.scenery==='fortress')===on,fortress);
      assert.equal(await p.locator('.fortress-landscape').isVisible(),fortress);
      assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    }
  }
  await dm.waitForFunction(()=>game.active.hero?.name==='Test Ranger');
  await click(dm,'DM');
  await verify(false);
  await click(dm,'Tools');
  await click(dm,'Options');
  const crossover=dm.getByLabel('Allow theme crossover');
  const threats=dm.getByLabel('Mines Threat deck',{exact:true});
  await threats.selectOption('spanish');
  await dm.getByText('Add other enemies',{exact:true}).click();
  await dm.getByLabel('Add an enemy to Spanish Fort').selectOption('Tentacles');
  await player.waitForFunction(()=>game.adventure.state.minesThreats?.add?.includes('Tentacles'));
  await crossover.check();
  await player.waitForFunction(()=>game.adventure.state.crossThemes===true);
  await click(dm,'Adventure');
  await dm.getByLabel('Printed Mission (optional)').selectOption('riders_of_the_storm');
  await click(dm,'Start Adventure');
  await verify(true);
  await player.reload();
  await player.waitForFunction(()=>window.game?.adventure.state.active);
  await verify(true);
  for(const p of both){
    assert.equal(await p.evaluate(()=>game.adventure.state.crossThemes),true);
    assert.deepEqual(await p.evaluate(()=>game.adventure.state.minesThreats),{mode:'spanish',add:['Tentacles']});
    assert.equal(await p.evaluate(()=>game.registry.drawGear().feudal),true);
  }
  await click(dm,'Tools');
  await click(dm,'Options');
  await threats.selectOption('mixed');
  await player.waitForFunction(()=>game.adventure.state.minesThreats.mode==='mixed');
  await crossover.uncheck();
  await player.waitForFunction(()=>game.adventure.state.crossThemes===false);
  await dm.evaluate(()=>game.world.setWorld('Mines'));
  await player.waitForFunction(()=>game.world.world==='Mines');
  await verify(true);
  await crossover.check();
  await verify(false);
  await dm.evaluate(()=>game.adventure.updateAdventure({active:false,townKind:'feudal'}));
  await verify(true);
  await dm.evaluate(()=>game.adventure.updateAdventure({townKind:'frontier'}));
  await verify(false);
  console.log('Fortress theme, Gear, crossover, reload and Village override verified on two phones');
}
