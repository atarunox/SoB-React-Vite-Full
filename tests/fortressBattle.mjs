import assert from 'node:assert/strict';
import {fortressEncounters} from '../src/data/encounters/fortressEncounters.js';

export async function fortressBattle(player,dm,click){
  const press=name=>click(dm,name);
  const button=(p,name)=>p.getByRole('button',{name,exact:true}).first();
  const hp=await player.evaluate(()=>{const h=game.active.hero;return h.currentHealth ?? h.maxHealth ?? h.health;});
  await press('DM');
  await press('Adventure');
  await dm.getByLabel('Mission objective').selectOption('fights');
  await press('Start Adventure');
  await player.waitForFunction(()=>game.adventure.state.active);
  await press('Map');
  await press('Draw Map Tile');
  for(const p of [dm,player]) await p.waitForFunction(()=>game.adventure.state.mission.tiles.length===1);
  // Force the repeat card on a real tile without depending on shuffle order.
  await dm.evaluate(async c=>{
    const m=game.adventure.state.mission;
    await game.adventure.updateAdventure({mission:{...m,pending:{
      world:'Forbidden Fortress',tile:1,entry:{name:c.name,key:c.id},card:JSON.stringify(c),drawId:'retry',rolls:[]
    }}});
  },fortressEncounters.find(c=>c.id==='fortress_ittan_momen_attack'));
  await press('Encounters');
  const banner=player.locator('.encounter-banner:visible');
  await banner.waitFor();
  if(!await player.locator('.encounter-test').isVisible())await banner.click();
  await player.locator('.encounter-test').filter({hasText:/Strength 6\+/}).waitFor();
  await press('Roll at the table');
  await press('Apply to heroes');
  for(const die of [1,1,6]){
    const pad=dm.getByRole('group',{name:'Enter table dice'});
    await pad.waitFor();
    const n=Number((await pad.innerText()).match(/Roll (\d+)/)[1]);
    for(let i=0;i<n;i++)await button(pad,'Rolled '+die).click();
    await button(pad,'Use these dice').click();
  }
  await player.waitForFunction(()=>game.active.hero.xp===40);
  assert.equal(await player.evaluate(()=>game.active.hero.currentHealth),hp-2);
  await dm.reload();
  await button(dm,'Resolve encounter').waitFor();
  assert.equal(await button(dm,'Apply to heroes').isVisible(),false);
  await press('Resolve encounter');
  await player.waitForFunction(()=>!game.adventure.state.mission.pending);
  assert.equal(await player.evaluate(()=>game.active.hero.xp),40);
  console.log('Fortress encounter: two failures, one success, reload and one payout');
  await dm.evaluate(async()=>{
    const {officialEnemies}=await import('/src/data/enemyCards/officialEnemies.js');
    const {normalizeEnemyData}=await import('/src/utils/enemyUtils.js');
    const name='Acidic Tentacles';
    const baseStats=normalizeEnemyData(officialEnemies.find(s=>s.name===name),false,1);
    await game.combat.battle.setCombatGroups([{id:'acid',name,count:1,modifiers:[],eliteAbilityList:[],
      baseStats:{...baseStats,initiative:15,health:15}}]);
  });
  await press('Combat');
  const report=player.locator('.hero-battle-report:visible');
  await report.getByText(/Round 1 · Acidic/).waitFor();
  await dm.getByLabel('Battle dice mode').selectOption('manual');
  await press('Attack a hero');
  const dialog=dm.getByRole('dialog');
  assert.equal(await dialog.getByText(/Spits Acid/).count(),1);
  await dialog.getByRole('checkbox',{name:'Resolved or does not apply'}).check();
  await dialog.getByLabel('Dice each').fill('1');
  await dialog.getByLabel('To hit').fill('4');
  await dialog.getByLabel('Damage',{exact:true}).fill('1');
  await dm.evaluate(()=>{window.savedPrompt=window.prompt;let first=true;window.prompt=()=>{if(first){first=false;return '5';}return '1';};});
  await button(dialog,'Roll against 1 hero').click();
  await dialog.getByRole('status').waitFor();
  await dm.evaluate(()=>{window.prompt=window.savedPrompt;});
  await button(dialog,'Close').click();
  await report.getByText(/Last attack .*1 Wound$/).click();
  await report.getByText(/Defense .*Rolled/).first().waitFor();
  await player.waitForFunction(hp=>game.active.hero.currentHealth===hp-3,hp);
  await press('End turn');
  await report.getByText(/Your turn/).waitFor();
  const strip=dm.locator('.battle-hero-pick:visible');
  assert.ok(await strip.evaluate(el=>el.querySelector('select').getBoundingClientRect().bottom<=el.querySelector('small').getBoundingClientRect().top));
  await dm.getByLabel('Wounds to apply').selectOption('15');
  await press('Wound ×15');
  await report.getByText(/Victory/).waitFor();
  await press('Fight results');
  await press('Award posse XP');
  await dm.getByLabel('Recovery dice mode').selectOption('manual');
  await press('Healing for Co-op hero D3 3');
  await press('Heal +3 HP · +0 Sanity');
  await player.waitForFunction(hp=>game.active.hero.currentHealth===hp,hp);
  await press('Loot Pool');
  await press('Draw Loot for Each Hero');
  // One Shot Loot may require selecting a Side Bag Token instead of a direct claim.
  const token = dm.getByLabel('Token for Co-op hero',{exact:true});
  const direct = button(dm,'Claim as Co-op hero');
  await direct.or(token).first().waitFor();
  if (await token.isVisible()) await token.selectOption({index:1});
  else await direct.click();
  await dm.getByText(/0 unclaimed · 1 distributed/).waitFor();
  await press('Finish distribution');
  await press('Fight results');
  await press('Close fight');
  await player.waitForFunction(()=>game.adventure.state.mission.fights===1);
  await player.reload();
  await report.locator('summary').click();
  assert.match(await report.innerText(),/combat XP.*\+3 HP.*Loot:/);
  await press('Adventure');
  await press('Return to town');
  for(const p of [dm,player]) await p.waitForFunction(()=>!game.adventure.state.active && game.adventure.state.mission.result==='Completed');
  console.log('Fortress battle: activation, attack report, 15 Wounds, recovery, XP and Loot survived reload');
}
