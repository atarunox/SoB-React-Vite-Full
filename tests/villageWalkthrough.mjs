import assert from 'node:assert/strict';

export async function checkVillage(player,dm,click) {
  const result=await dm.evaluate(async()=>{
    const {gearCards}=await import('/src/data/items/gearCards.js');
    const {copiesOf}=await import('/src/data/items/itemCopies.js');
    const {id}=gearCards.find(c=>c.feudal && copiesOf(c)===1);
    const d=game.registry;
    // Give by name before drawing anything, then undo the gift.
    const taken=d.take(id), duplicate=d.take(id);
    d.release(id);
    return [taken,duplicate,d.take(id),d.take(id)];
  });
  assert.deepEqual(result,[true,false,true,false]);
  await click(dm,'Tools');
  await click(dm,'Card Library');
  for(const deck of ['fortressDarkness','fortressDread','villageDaily']){
    await dm.locator('.library-tool select').selectOption(deck);
    await dm.locator('.library-open').first().waitFor();
  }
  const village=await dm.evaluate(async()=>{
    const {buildVillage}=await import('/src/utils/townTypes.js');
    const fields={townKind:'feudal',...buildVillage('medium',null)};
    await game.adventure.updateAdventure(fields);
    return fields;
  });
  const traits={brotherhoodTraining:2,templeTrials:['initiate'],arcaneResearch:3,feudalTattoos:['Hat']};
  const id=await player.evaluate(async traits=>{
    const id=game.active.hero.id;
    await game.posse.updateHero(id,()=>traits,{atomic:true});
    return id;
  },traits);
  for(const p of [dm,player]){
    await p.reload();
    await p.waitForFunction(id=>window.game?.adventure.state.townKind==='feudal' &&
      game.posse.posse.find(h=>h.id===id)?.arcaneResearch===3,id);
    for(const [key,value] of Object.entries(village))
      assert.deepEqual(await p.evaluate(k=>game.adventure.state[k],key),value);
    for(const [key,value] of Object.entries(traits))
      assert.deepEqual(await p.evaluate(([id,k])=>game.posse.posse.find(h=>h.id===id)[k],[id,key]),value);
  }
  console.log('Fortress Gear take and return, three library decks and seven shared fields across reload verified');
}
