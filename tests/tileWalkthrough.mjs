import assert from 'node:assert/strict';

export async function checkTileMoves(a,b) {
  const players=[a,b];
  await b.evaluate(()=>game.active.setActiveHeroId('marshal'));
  await b.getByRole('group',{name:'Switch view'}).getByRole('button',{name:'Hero',exact:true}).click();
  await a.evaluate(()=>game.adventure.updateAdventure({
    active:true,turn:1,darkness:12,depth:3,trackLength:12,lanternBearerId:'keyword-test',
    mission:{id:'tile-test',goal:'free',rev:3,encounters:[],tiles:[{name:'Entrance'},{name:'Passage'},{name:'Chamber'}]},
    'link:3':[1,2],
  },true));
  const map=p=>p.getByRole('region',{name:'Your Map Tile'});
  const check=async (p,scout,marshal)=>{
    for(const [name,num,owner] of [['Scout',scout,a],['Marshal',marshal,b]]){
      const piece=map(p).locator('li[aria-label^="Tile '+num+',"] .tile-piece').filter({hasText:new RegExp('^'+name+'( ·|$)')});
      await piece.waitFor();
      assert.equal(await piece.isEnabled(),p===owner);
    }
  };
  await Promise.all(players.map(async p=>{
    await p.waitForFunction(()=>game.adventure.state.mission?.id==='tile-test');
    await p.getByRole('navigation',{name:'Player navigation'}).getByRole('button',{name:'Play'}).click();
    await check(p,3,3);
  }));
  await Promise.all([a,b].map((p,i)=>map(p).getByRole('button',{name:'Move to '+(i+1),exact:true}).click()));
  await Promise.all(players.map(p=>check(p,1,2)));
  await Promise.all(players.map(async p=>{
    await p.reload();
    await check(p,1,2);
    assert.deepEqual(await p.evaluate(()=>game.adventure.state['link:3']),[1,2]);
  }));
  console.log('Two simultaneous player moves preserved both heroes and tile links across reload');
}
