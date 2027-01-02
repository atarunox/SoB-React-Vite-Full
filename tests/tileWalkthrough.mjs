import assert from 'node:assert/strict';

export async function checkTileMoves(a,b) {
  const players=[a,b];
  await b.evaluate(()=>game.active.setActiveHeroId('marshal'));
  await b.getByRole('group',{name:'Switch view'}).getByRole('button',{name:'Hero',exact:true}).click();
  await a.evaluate(()=>game.adventure.updateAdventure({
    active:true,turn:1,darkness:12,depth:3,trackLength:12,lanternBearerId:'keyword-test',
    mission:{id:'tile-test',goal:'free',rev:3,encounters:[],tiles:[{name:'Cross Passage',world:'Mines',key:'cross_passage'},{name:'Long Passage',world:'Mines',key:'long_passage'},{name:'Short Passage',world:'Mines',key:'short_passage'}]},
    'link:3':[2],
  },true));
  const map=p=>p.getByRole('region',{name:'Map',exact:true});
  const check=async (p,scout,marshal)=>{
    for(const [name,num,owner] of [['Scout',scout,a],['Marshal',marshal,b]]){
      const piece=map(p).locator('li[aria-label^="Tile '+num+',"] .tile-piece').filter({hasText:new RegExp('^'+name+'( ·|$)')});
      await piece.waitFor();
      assert.equal(await piece.isEnabled(),p===owner);
    }
  };
  await Promise.all(players.map(async p=>{
    await p.waitForFunction(()=>game.adventure.state.mission?.id==='tile-test');
    await p.getByRole('navigation',{name:'Player navigation'}).getByRole('button',{name:'Map',exact:true}).click();
    await check(p,3,3);
    assert.equal(await map(p).locator('svg image').count(),3);
  }));
  await b.evaluate(()=>game.adventure.updateAdventure({recordOnly:true}));
  for(const p of players){
    await map(p).getByText('The DM moves everyone on this map.').waitFor();
    assert.equal(await map(p).locator('svg image').count(),3);
    assert.equal(await map(p).locator('.tile-piece:enabled').count(),0);
    assert.equal(await map(p).getByRole('button',{name:/^(Move to |Mark tile |Roll for |Use Matches)/}).count(),0);
  }
  await b.evaluate(()=>game.adventure.updateAdventure({recordOnly:false}));
  for(const p of players) await map(p).locator('.tile-piece:enabled').first().waitFor();
  console.log('Record keeping only locked both player maps and restored movement when disabled');
  await map(a).getByRole('button',{name:'Show all 3 tiles'}).click();
  await Promise.all([a,b].map((p,i)=>map(p).getByRole('button',{name:'Move to '+(i+1),exact:true}).click()));
  await Promise.all(players.map(p=>check(p,1,2)));
  await Promise.all(players.map(async p=>{
    await p.reload();
    await check(p,1,2);
    assert.deepEqual(await p.evaluate(()=>game.adventure.state['link:3']),[2]);
  }));
  const scavenge=a.getByRole('button',{name:'Scavenge',exact:true});
  await scavenge.click();
  const dialog=a.getByRole('dialog',{name:/Scavenge ·/});
  await dialog.getByRole('button',{name:'Digital'}).click();
  await a.evaluate(()=>{window.beforeSearch=Math.random;Math.random=()=>.2;});
  try {
    await dialog.getByRole('button',{name:'Roll 3D6'}).click();
    await dialog.getByText(/No sixes/).waitFor();
  } finally {await a.evaluate(()=>{Math.random=window.beforeSearch;});}
  await dialog.getByRole('button',{name:'Close'}).click();
  const searchKey=await a.evaluate(()=>'search:'+(game.active.hero.id || game.active.hero.localId));
  await b.waitForFunction(k=>game.adventure.state[k]?.dice.length===3,searchKey);
  await scavenge.click();
  await dialog.getByText(/No sixes/).waitFor();
  await dialog.getByRole('button',{name:'Close'}).click();
  console.log('Digital Scavenge synced and reopening showed the saved result');
  const tile=p=>p.locator('main[aria-hidden=false] .tile-board:visible .board-tile').nth(2).locator('image').locator('..');
  const before=await tile(a).getAttribute('transform');
  await b.getByRole('group',{name:'Switch view'}).getByRole('button',{name:'DM',exact:true}).click();
  await b.getByRole('navigation',{name:'DM navigation'}).getByRole('button',{name:'Explore'}).click();
  await b.getByRole('button',{name:'Edit tiles & doors'}).click();
  await Promise.all([
    b.getByRole('button',{name:/Attach to tile 1,/}).first().click(),
    map(a).getByRole('button',{name:'Move to 2',exact:true}).click()
  ]);
  await b.locator('.tile-fit:visible').getByRole('button',{name:'Done'}).click();
  const verify=async p=>{
    await p.waitForFunction(()=>{
      const state=game.adventure.state;
      return state['fit:3']?.from===1 && state['at:keyword-test']?.[0]===2 && state['at:marshal']?.[0]===2;
    });
    assert.deepEqual(await p.evaluate(()=>game.adventure.state['link:3']),[1]);
    const after=await tile(p).getAttribute('transform');
    assert.notEqual(after,before);
    return after;
  };
  assert.equal(await verify(a),await verify(b));
  await Promise.all(players.map(p=>p.reload()));
  assert.equal(await verify(a),await verify(b));
  console.log('Tile reattachment and simultaneous hero movement survived reload');
  console.log('Two simultaneous player moves preserved both heroes and tile links across reload');

  // The DM edits the Warrant. The Player sees its marker count live and on reload.
  await b.evaluate(() => game.adventure.updateAdventure({
    mission: {...game.adventure.state.mission, modes:{warrants:{card:'search_and_seizure', markers:0}}}
  }));
  const warrant = p => p.getByText('Warrant · Search and Seizure', {exact:true});
  await warrant(a).click();
  await a.getByText('Sanity markers on this Warrant · 0').waitFor();
  assert.equal(await warrant(b).isVisible(),false);
  await b.getByRole('button',{name:'Adventure',exact:true}).click();
  await warrant(b).click();
  await b.getByRole('button',{name:'Add a marker',exact:true}).click();
  await a.getByText('Sanity markers on this Warrant · 1').waitFor();
  await a.reload();
  await warrant(a).click();
  await a.getByText('Sanity markers on this Warrant · 1').waitFor();
  console.log('DM Warrant markers reached the Player and survived reload');
}
