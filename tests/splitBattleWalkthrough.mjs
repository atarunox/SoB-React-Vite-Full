import assert from 'node:assert/strict';

// Two independent browser contexts in an isolated copy of the shared store.
export async function splitBattle(a,b,click) {
  await b.waitForFunction(()=>game.active.hero?.name==='Test Ranger');

  await b.evaluate(async()=>{
    const h=game.active.hero;
    await game.posse.addHero({...h,id:'rose',localId:'rose',name:'Rose'});
  });
  await click(b,'DM');
  await click(b,'Adventure');
  await b.getByLabel('Mission objective').selectOption('fights');
  await click(b,'Start Adventure');
  await a.waitForFunction(()=>game.adventure.state.active);
  // The tile numbers below are for a map without the Entrance, as in older saves.
  await b.evaluate(()=>game.adventure.updateAdventure({mission:{...game.adventure.state.mission,tiles:[]}}));
  await a.waitForFunction(()=>!game.adventure.state.mission.tiles.length);
  await click(b,'Explore');
  const press=(el,name)=>el.getByRole('button',{name,exact:true}).click();
  await press(a.getByRole('navigation',{name:'Player navigation'}),'Map');
  const pane=b.locator('main[aria-hidden=false]');
  // Fixed draws keep the same three tiles, Threat and reward amounts.
  async function fixed(value,action) {
    await b.evaluate(v=>{window.rand=Math.random;Math.random=()=>v},value);
    try {await action();}
    finally {await b.evaluate(()=>{Math.random=window.rand});}
  }
  for(let i=0;i<3;i++){
    await fixed(0.15,()=>click(b,'Draw Map Tile'));
    await a.waitForFunction(()=>game.adventure.state.mission.pending);
    if(i<2){
      await click(b,'Clear passage');
      await a.waitForFunction(()=>!game.adventure.state.mission.pending);
    }
  }
  const tiles=await a.evaluate(()=>game.adventure.state.mission.tiles.map(t=>t.name));
  assert.deepEqual(tiles,['Ruined Lift','The Furnace','Cryo Chamber']);
  await click(b,'Map');
  const map=p=>p.locator('main[aria-hidden=false] .tile-map:visible').first();
  const row=(el,n)=>el.locator('li[aria-label^="Tile '+n+',"]');
  const move=async(el,n)=>{
    if(!await row(el,n).isVisible()) await press(el,'Show all '+tiles.length+' tiles');
    // A Hero may already be there: exploring no longer moves anyone.
    const go=row(el,n).getByRole('button',{name:'Move to '+n,exact:true});
    if(await go.count()) await go.click();
  };
  const hero=(el,name)=>el.locator('.tile-piece.hero').filter({hasText:name});
  await hero(map(b),'Rose').click();
  await move(map(b),1);
  await hero(row(map(a),1),'Rose').waitFor();
  await hero(map(b),'Test Ranger').click();
  await move(map(b),2);
  await hero(row(map(a),2),'Test Ranger').waitFor();

  await fixed(0.53,()=>pane.getByRole('button',{name:/^Spawn enemies/}).click());
  const face = pane.locator('.threat-face').first();
  await face.waitFor();
  assert.match(await face.innerText(),/3×\s*Shikarri Nomad Crusaders/);
  await press(b,'Keyword help');
  const help=b.getByRole('dialog',{name:'Keyword reminders'});
  await help.getByText('Shikarri',{exact:true}).first().waitFor();
  await help.getByRole('searchbox').fill('Terror');
  await help.getByText(/same Map Tile.*Willpower/).first().waitFor();
  await press(help,'Close');
  await face.waitFor();
  await click(b,'Combat');
  const board=b.locator('.battle-board:visible');
  await press(board,'Tiles');
  const sheet=b.getByRole('dialog',{name:'Who is where'});
  const enemies=el=>el.locator('.tile-piece.enemy');
  await enemies(sheet).first().waitFor();
  assert.deepEqual(await enemies(sheet).allTextContents(),['Shikarri Nomad Crusaders ×3']);

  const check=(el,n,label)=>enemies(row(el,n)).filter({hasText:label}).waitFor();
  const split=async(i,n)=>{
    await enemies(sheet).filter({hasText:'×'}).click();
    await press(sheet,'#'+i);
    await move(sheet,n);
    await check(map(a),n,'#'+i);
  };
  await split(1,1);
  await split(2,2);
  const verify=async el=>{
    await check(el,1,'#1');
    await check(el,2,'#2');
    await check(el,tiles.length,'#3');
    await hero(row(el,1),'Rose').waitFor();
    await hero(row(el,2),'Test Ranger').waitFor();
  };
  await verify(sheet);
  await verify(map(a));
  assert.equal(await enemies(map(a)).first().isEnabled(),false);
  await press(sheet,'Close');
  await a.reload();
  await b.reload();
  await press(board,'Tiles');
  await verify(sheet);
  await verify(map(a));
  await press(sheet,'Close');
  await board.getByLabel('Battle dice mode').selectOption('manual');
  await b.evaluate(()=>{window.prompt=()=> '1 1 1'});
  await press(board,'Attack a hero');
  const dlg=b.getByRole('dialog');
  await dlg.getByLabel('Rose').selectOption('3');
  await dlg.getByText(/More attacks than living figures/).waitFor();
  await dlg.getByLabel('Rose').selectOption('1');
  await dlg.getByLabel('Test Ranger').selectOption('1');
  await dlg.getByRole('button',{name:/^Roll against/}).click();
  await dlg.getByRole('status').waitFor();
  assert.match(await dlg.getByRole('status').textContent(),/Test Ranger[\s\S]*#2 attacked[\s\S]*Rose[\s\S]*#1 attacked/);
  await press(dlg,'Close');
  assert.equal(await board.locator('[aria-label="Attacked"]').count(),2);
  await press(board,'End turn');
  const fig=board.locator('.battle-figures button');
  await fig.nth(1).click();
  for(let hp=3;hp>=0;hp--){await press(board,'Wound');if(hp)await fig.nth(1).getByText(hp+'/4',{exact:true}).waitFor();}
  await board.getByText('2 left').waitFor();
  await enemies(row(map(a),2)).waitFor({state:'detached'});
  await check(map(a),1,'#1');
  await check(map(a),tiles.length,'#3');
  await board.getByText('Defeated (1)').click();
  await press(board,'Revive #2');
  await verify(map(a));

  await press(board,'End turn');
  await press(board,'End turn');
  await board.getByText('R2',{exact:true}).waitFor();
  assert.equal(await board.locator('[aria-label="Attacked"]').count(),0);
  await press(board,'Tiles');
  await verify(sheet);
  await enemies(sheet).filter({hasText:'#1'}).click();
  await press(row(sheet,2),'On the edge with 1');
  await check(map(a),1,'edge of 1/2');
  await check(map(a),2,'edge of 1/2');
  await enemies(sheet).filter({hasText:'#3'}).click();
  await move(sheet,2);
  await check(map(a),2,'×2');
  await check(map(a),1,'edge of 1/2');
  await press(sheet,'Close');
  await board.getByRole('button',{name:/^Move .*×2/}).click();
  await press(sheet,'Regroup all (3)');
  await move(sheet,2);
  await check(map(a),2,'×3');
  await press(sheet,'Close');
  await press(board,'End turn');
  for(let i=0;i<3;i++){
    await fig.first().click();
    const hp=Number((await fig.first().locator('b').innerText()).split('/')[0]);
    for(let j=hp;j>0;j--){await press(board,'Wound');if(j>1)await fig.first().getByText((j-1)+'/4',{exact:true}).waitFor();}
    await board.getByText((2-i)+' left',{exact:true}).waitFor();
  }
  await enemies(map(a)).first().waitFor({state:'detached'});
  await press(board,'Fight results');
  await pane.getByText('Victory',{exact:true}).waitFor();

  await press(pane,'Award posse XP');
  await pane.getByText('XP awarded',{exact:true}).waitFor();
  await a.waitForFunction(()=>game.posse.posse.find(h=>h.name==='Test Ranger').xp===105);
  await click(b,'Loot Pool');
  await fixed(0.2,()=>press(pane,'Draw Loot for Each Hero'));
  await pane.getByRole('button',{name:'Claim as Test Ranger'}).first().click();
  await pane.getByRole('button',{name:'Claim as Rose'}).first().click();
  await pane.getByText(/0 unclaimed · 2 distributed/).waitFor();
  await click(b,'Fight results');
  await press(pane,'Close fight');
  await a.waitForFunction(()=>game.adventure.state.mission.fights===1);
  await click(b,'Adventure');
  await click(b,'Return to town');
  for(const p of [a,b]) {
    await p.waitForFunction(()=>!game.adventure.state.active && game.adventure.state.mission.result==='Completed');
    await p.waitForFunction(()=>JSON.parse(localStorage.getItem('sob_town_state_v3'))?.day===1);
    assert.deepEqual(await p.evaluate(()=>game.posse.posse.map(h=>[h.name,h.xp,h.gold]).sort()),[['Rose',20,250],['Test Ranger',125,100]]);
  }

  console.log('Three-way split, attacks, defeat, edge, regroup, rewards and Town day 1 synced');
}
