import assert from 'node:assert/strict';

export async function boardRound(page,click) {
  // The isolated offline browser has two throwaway heroes and Both mode enabled.
  await page.evaluate(async()=>{
    const {officialEnemies}=await import('/src/data/enemyCards/officialEnemies.js');
    const {normalizeEnemyData}=await import('/src/utils/enemyUtils.js');
    const groups=['Stranglers','Void Spiders'].map((name,i)=>({
      id:'crowd'+i,name,count:i?12:6,modifiers:[],eliteAbilityList:[],
      baseStats:normalizeEnemyData(officialEnemies.find(s=>s.name===name),false,2),
    }));
    const {ARENA_TRICKS}=await import('/src/utils/locationHandlers/blastedWastesServices.js');
    const reflexes=ARENA_TRICKS.find(t=>t.id==='arena_reflexes');
    const heroes=game.posse.posse.map((h,i)=>({...h,name:i?'Rose':'Jack',stats:{...h.stats,Combat:2,Initiative:7+i},
      conditions:{permanent:i?[]:[reflexes]},
      currentHealth:10,currentSanity:10,currentGrit:0,gear:{},markers:{}}));
    localStorage.setItem('posse',JSON.stringify(heroes));
    localStorage.setItem('sob_field_v1',JSON.stringify({rev:1,fightId:'crowd',groups,turn:{round:1,done:[],resolved:{},excluded:{}},loot:[],healed:{}}));
    localStorage.setItem('sob:side','DM');
    localStorage.setItem('dm_current_drawer','battle');
  });
  await page.reload();
  const board=page.locator('.battle-board');
  const press=name=>click(page,name);
  await board.getByText('18 left').waitFor();
  await board.locator('.battle-status b').getByText('Jack').waitFor();
  const enemyEnd=page.locator('.turn-slot').getByRole('button',{name:'End turn',exact:true});
  assert.equal(await enemyEnd.count(),0);
  assert.equal(await board.locator('.battle-figures button').count(),18);
  for (const size of ['Normal','Large']) {
    await page.getByRole('button',{name:'Device settings'}).click();
    await press(size);await press('Done');
    const metrics=await board.evaluate(el=>{
      const list=el.querySelector('.battle-list');
      const bar=el.querySelector('.battle-actions');
      const bottom=bar.getBoundingClientRect().bottom;
      list.scrollTop=list.scrollHeight;
      return {fits:el.scrollWidth<=el.clientWidth && bottom<=document.querySelector('.tracker-footer').getBoundingClientRect().top+1,
        pinned:bottom===bar.getBoundingClientRect().bottom,
        small:[...el.querySelectorAll('button,select,summary')].filter(b=>b.offsetWidth && (b.offsetWidth<44 || b.offsetHeight<44)).map(b=>b.innerText)};
    });
    assert.deepEqual(metrics,{fits:true,pinned:true,small:[]});
  }
  const viewport=page.viewportSize();
  await page.setViewportSize({width:667,height:375});
  const short=await board.evaluate(el=>{
    const list=el.querySelector('.battle-list');
    const bar=el.querySelector('.battle-actions');
    const pane=el.closest('main').getBoundingClientRect();
    const rect=bar.getBoundingClientRect();
    list.querySelector('button:last-child').scrollIntoView({block:'center'});
    return {list:list.clientHeight>0,accessible:rect.top>=pane.top && rect.bottom<=pane.bottom,
      pinned:Math.abs(rect.bottom-bar.getBoundingClientRect().bottom)<1};
  });
  assert.deepEqual(short,{list:true,accessible:true,pinned:true});
  await page.setViewportSize(viewport);
  await board.locator('.battle-figures button').nth(9).click();
  const target=await board.locator('.battle-target').innerText();
  const swap=name=>page.getByRole('group',{name:'Switch view'}).getByRole('button',{name}).click();
  await swap('Hero');await swap('DM');
  assert.equal(await board.locator('.battle-target').innerText(),target);
  await press('Wound');
  await page.getByTitle('Undo last adjustment').click();
  await board.getByLabel('Hero strip').selectOption({label:'Rose'});
  await board.getByRole('button',{name:/Health /}).click();
  await page.getByRole('dialog').getByRole('button',{name:'−'}).click();
  await press('Close');
  await board.getByRole('button',{name:'Health 9'}).waitFor();
  await page.getByTitle('Undo last adjustment').click();
  await board.getByRole('button',{name:'Health 10'}).waitFor();
  await board.getByRole('button',{name:'Health 10'}).click();
  await page.getByRole('dialog').getByRole('button',{name:'−'}).click();
  await press('Close');
  await board.getByRole('button',{name:'Health 9'}).waitFor();
  await page.evaluate(()=>game.posse.updateHero({id:game.posse.posse.find(h=>h.name==='Rose').id,currentHealth:8}));
  await board.getByRole('button',{name:'Health 8'}).waitFor();
  await page.getByTitle('Undo last adjustment').click();
  assert.equal(await page.evaluate(()=>game.posse.posse.find(h=>h.name==='Rose').currentHealth),8);
  await page.evaluate(()=>game.posse.updateHero({id:game.posse.posse.find(h=>h.name==='Rose').id,currentHealth:10}));
  await board.getByLabel('Battle dice mode').selectOption('manual');
  await page.evaluate(()=>{
    window.answers=['6 6','3','1'];
    window.prompt=()=>window.answers.shift() ?? null;
  });
  await press('Attack');
  const dialog=page.getByRole('dialog');
  await dialog.getByRole('button',{name:/^#1 ·/}).first().click();
  await press('Enter To Hit');
  await dialog.getByRole('heading',{name:/Roll damage · 2 hits/}).waitFor();
  await dialog.getByRole('button',{name:/^#1 ·/}).first().click();
  await dialog.getByRole('button',{name:/^Hit 1 /}).click();
  await press('Enter damage dice');
  await dialog.getByRole('heading',{name:/Roll damage · 1 hit /}).waitFor();
  await press('Close');
  assert.equal(await board.getByRole('button',{name:'End turn'}).isDisabled(),true);
  await page.getByRole('button',{name:/Pending actions/}).click();
  await dialog.getByText(/Roll damage · 1/).waitFor();
  await press('Close');
  await page.reload();
  await press('Roll damage');
  await dialog.getByRole('button',{name:/^#2 ·/}).first().click();
  await page.evaluate(()=>{window.prompt=()=>'1';});
  await press('Enter damage dice');
  await dialog.getByText(/Total wounds dealt/).waitFor();
  await press('Close');
  await board.getByText('17 left').waitFor();
  await board.getByText('Defeated (1)').click();
  await press('Revive #1');
  await board.getByText('18 left').waitFor();
  await press('End turn');
  await board.locator('.battle-status b').getByText('Rose').waitFor();
  await press('End turn');
  await press('Attack a hero');
  // The app splits every figure between the Heroes. Two are enough here.
  for (const pick of await dialog.locator('.strike-count select').all()) await pick.selectOption('1');
  await page.evaluate(()=>{window.prompt=()=> '1 1';});
  await press('Roll against 2 heroes');
  await dialog.getByRole('status').waitFor();
  assert.equal(await dialog.getByText(/Enemy rolled/).count(),2);
  await press('Close');
  await board.getByRole('button',{name:'End turn'}).click();
  await board.locator('.battle-status b').getByText(/Stranglers/).waitFor();
  const stats = board.locator('.acting-enemy .enemy-combat-stats').first();
  await stats.waitFor();
  assert.deepEqual(await stats.locator('dt').allTextContents(),['To hit','Combat','Damage','Defense']);
  const screen = page.viewportSize();
  for (const width of [320,390]) {
    await page.setViewportSize({width,height:screen.height});
    assert.ok(await stats.evaluate(row=>row.scrollWidth<=row.clientWidth &&
      row.getBoundingClientRect().right<=innerWidth &&
      [...row.querySelectorAll('dd')].every(value=>value.innerText!=='—' &&
        parseFloat(getComputedStyle(value).fontSize)>=22)));
  }
  await page.setViewportSize(screen);
  // Roll the Stranglers at the table. Ending their activation must not roll again.
  const vitals=()=>page.evaluate(()=>game.posse.posse.map(h=>[h.currentHealth,h.currentSanity]));
  const before=await vitals();
  await enemyEnd.click();
  await board.getByText('R2',{exact:true}).waitFor();
  await board.locator('.battle-status b').getByText('Rose').waitFor();
  assert.equal(await enemyEnd.count(),0);
  assert.deepEqual(await vitals(),before);
  assert.equal(await dialog.count(),0);
  console.log('Both mode · 18 figures · manual split hits across reload, revival, strip, separate enemy rolls and full round verified');
}
