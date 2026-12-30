import assert from 'node:assert/strict';

async function checkMore(page,pane,player,size) {
  const panel = pane.locator('.more-page');
  const click = (name,root=panel)=>root.getByRole('button',{name,exact:true}).click();
  const measure = async()=>{
    assert.equal(await pane.evaluate(n=>n.scrollWidth),390);
    assert.deepEqual(await panel.locator('button:visible,summary:visible,input:visible,select:visible').evaluateAll(nodes=>
      nodes.filter(n=>{
        const r=n.getBoundingClientRect();
        return r.width<44 || r.height<44 || r.left<0 || r.right>390.1;
      }).map(n=>n.outerHTML.slice(0,100))),[]);
  };
  await click('More',player);
  await panel.waitFor();
  await measure();
  await click('Display & layout');
  await panel.getByText('Edit layout',{exact:true}).waitFor();
  await page.goBack();
  await panel.getByRole('navigation',{name:'More sections'}).waitFor();
  await click('Heroes & posse');
  await panel.getByText('Delete options').click();
  await measure();
  assert.equal(await panel.getByText('Purge Duplicates').count(),0);
  await click('Back to More');
  await click('Backups & recovery');
  await panel.getByText('Save history & recovery').click();
  await panel.getByText('Export one hero').click();
  await measure();
  await click('Back to More');
  await click('Display & layout');
  assert.equal(await panel.getByRole('button',{name:size,exact:true}).first().getAttribute('aria-pressed'),'true');
  const scale = panel.getByRole('group',{name:/^UI scale/});
  await click('75%',scale);
  await measure();
  await click('Back to More');
  await measure();
  await click('Display & layout');
  await click('100%',scale);
  await measure();
  await click('Back to More');
  const saved = await page.evaluate(()=>{
    const c = game.combat;
    c.setDarknessActive([{name:'Open effect'},{name:'Secret effect',faceDown:true}]);
    c.setGrowingDreadHand([{name:'Secret hand'}]);
    return [c.darknessActive,c.growingDreadHand];
  });
  await click('Active effects');
  await panel.getByText('Open effect').waitFor();
  assert.doesNotMatch(await panel.innerText(),/Secret/);
  await measure();
  await page.evaluate(([cards,hand])=>{
    game.combat.setDarknessActive(cards);
    game.combat.setGrowingDreadHand(hand);
  },saved);
  await click('Back to More');
  await click('Reference library');
  await panel.getByLabel('Search the Reference Library').fill('Strangler');
  await measure();
  await click('Back to More');
  await click('Hero',player);
}

async function checkConditions(page,pane,size) {
  const previous = await page.evaluate(async()=>{
    const h = game.active.hero;
    const saved = Object.fromEntries(['conditions','chartRolls','conditionNotes','parasites','curses',
      'inventory','gear','currentHealth','isDead','dead','hanged'].map(k=>[k,h[k] ?? null]));
    await game.active.updateHero({
      conditions:{injury:[{id:'foreign',name:'Foreign Object',surgeryLocked:true}],
        other:[{name:'Down a Dark Road',type:'other',permanent:true,effects:{Luck:1}}]},
      curses:['Trial curse'],parasites:['Trial parasite'],chartRolls:[],
      gear:{Head:{id:'hat',name:'Trial hat',slot:'Hat'}},inventory:[],
      conditionNotes:[{kind:'MaxChange',stat:'Max Health',delta:2},{kind:'Keep me'}]
    });
    return saved;
  });
  const panel = pane.locator('.conditions-page');
  const click = (name,root=panel)=>root.getByRole('button',{name,exact:true}).click();
  const measure = async()=>{
    assert.equal(await pane.evaluate(n=>n.scrollWidth),390);
    assert.deepEqual(await panel.locator('button:visible,input:visible,select:visible').evaluateAll(nodes=>
      nodes.filter(n=>{
        const r=n.getBoundingClientRect();
        return r.width<44 || r.height<44 || r.left<0 || r.right>390.1 || n.scrollWidth>n.clientWidth+1;
      }).map(n=>n.outerHTML.slice(0,110))),[]);
  };
  await click('Conditions',pane);
  await panel.getByText('Permanent · 1').waitFor();
  await panel.getByText('Trial curse').waitFor();
  await panel.getByText('Trial parasite').waitFor();
  await measure();
  await panel.getByLabel('Blocked slot').selectOption('Head');
  await page.waitForFunction(()=>game.active.hero.inventory.some(i=>i.id==='hat'));
  await click('Remove Foreign Object');
  const sheet = panel.getByRole('dialog');
  await sheet.getByText(/overrides the surgery lock/).waitFor();
  await measure();
  await click('Cancel',sheet);
  await click('Remove Max Health +2');
  await click('Remove',sheet);
  await page.waitForFunction(()=>game.active.hero.conditionNotes.length===1);
  assert.equal(await page.evaluate(()=>game.active.hero.conditionNotes[0].kind),'Keep me');
  await page.evaluate(()=>game.active.updateHero({chartRolls:[{type:'Injury',source:'Town'}]}));
  // The DM rolls in secret unless the shared option is on.
  await panel.getByText('1 chart roll owed · Injury').waitFor();
  assert.equal(await panel.getByLabel('First D66').count(),0);
  await page.evaluate(()=>game.adventure.updateAdventure({playerCharts:true,conditionCharts:'d66'}));
  const toggle = panel.locator('.condition-open');
  await toggle.getByText('1 owed · Injury').waitFor();
  await toggle.click();
  await click('Injury · from Town');
  const die = panel.getByLabel('First D66');
  await die.fill('23.5');
  await panel.getByText(/Use two digits/).waitFor();
  await die.fill('23');
  await click('Add second roll');
  await panel.getByLabel('Second D66').fill('24');
  await measure();
  await panel.locator('.condition-primary').evaluateAll(buttons=>{
    if (buttons.length!==2) throw Error('Expected two results');
    buttons[0].click();buttons[1].click();buttons[0].click();
  });
  await click('Roll again');
  assert.deepEqual(await page.evaluate(()=>[game.active.hero.conditions.injury.map(i=>i.name),game.active.hero.chartRolls.length]),
    [['Foreign Object','Gouged Eye'],0]);
  await click('Roll D66');
  assert.match(await die.inputValue(),/^[1-6]{2}$/);
  await die.fill('11');
  await click('Apply Eviscerated');
  await click('Cancel');
  await click('Apply Eviscerated');
  await click('Confirm death');
  await click('Record resurrection');
  await click('Record resurrection',sheet);
  await panel.getByText('Resurrection recorded.').waitFor();
  assert.deepEqual(await page.evaluate(()=>[game.active.hero.currentHealth,game.active.hero.conditions.injury.length]),[1,2]);
  await toggle.click();
  await click('Remove Foreign Object');
  await click('Remove',sheet);
  await panel.getByText('Foreign Object removed.').waitFor();
  assert.equal(await page.evaluate(()=>game.active.hero.conditions.injury[0].name),'Gouged Eye');
  await click('Stats',pane);
  await page.evaluate(()=>game.adventure.updateAdventure({playerCharts:false}));
  await page.evaluate(saved=>game.active.updateHero(saved),previous);
  console.log(size+' Conditions · notes, gear, owed rolls, single application and resurrection verified');
}

async function checkUpgrade(page,pane,size) {
  const original = await page.evaluate(async()=>{
    const h = game.active.hero;
    const previous = {heroClass:h.heroClass,level:h.level ?? 1,skills:h.skills ?? [],upgradeTree:h.upgradeTree ?? [],
      levelTrack:h.levelTrack ?? {},levelBonuses:h.levelBonuses ?? {},currentHealth:h.currentHealth,
      currentSanity:h.currentSanity,currentGrit:h.currentGrit};
    await game.active.updateHero({heroClass:'USMarshal',level:4,skills:[],upgradeTree:[{name:'Earlier skill'}],
      levelTrack:{},levelBonuses:{},currentHealth:2,currentSanity:3,currentGrit:0});
    return previous;
  });
  const button = (name,root=pane)=>root.getByRole('button',{name,exact:true});
  const content = pane.locator('.upgrade-page');
  const measure = async()=>{
    assert.equal(await pane.evaluate(el=>el.scrollWidth),390);
    assert.deepEqual(await content.locator('button:visible,input[type=number]:visible,.upgrade-check:visible').evaluateAll(nodes=>
      nodes.filter(n=>{
        const r=n.getBoundingClientRect();
        return r.height<44 || r.width<44 || r.left<0 || r.right>390.1 || n.scrollWidth>n.clientWidth+1;
      }).map(n=>n.outerHTML.slice(0,100))),[]);
  };
  await button('Upgrade').click();
  const skills = content.locator('.upgrade-skill');
  await skills.first().waitFor();
  await measure();
  // Four paths side by side, four skills deep.
  assert.deepEqual(await skills.evaluateAll(nodes=>['left','top'].map(side=>
    new Set(nodes.map(n=>Math.round(n.getBoundingClientRect()[side]))).size)),[4,4]);
  await skills.nth(1).click();
  await content.getByText(/Earlier skills still open/).waitFor();
  await page.keyboard.press('Escape');
  assert.equal(await page.evaluate(()=>game.active.hero.skills.length),0);
  await skills.first().click();
  await measure();
  await button('Learn skill').click();
  await content.locator('.learned').waitFor();
  assert.equal(await content.locator('.learned').evaluate(n=>getComputedStyle(n).animationName),'skill-glow');
  assert.deepEqual(await page.evaluate(()=>game.active.hero.upgradeTree.map(s=>s.name)),['Earlier skill','A Story to Tell']);
  await skills.first().click();
  await button('Remove skill').click();
  await button('Level-Up Chart').click();
  const next = content.getByRole('region',{name:'Level up',exact:true});
  const roll = next.getByLabel('2D6 result');
  await button('Roll 2D6',next).click();
  assert.ok(Number(await roll.inputValue())>=2 && Number(await roll.inputValue())<=12);
  await next.getByRole('status').waitFor();
  await roll.fill('13');
  await next.getByText('Enter a whole number from 2 to 12.').waitFor();
  // Result 5 is a dice result, not level 5.
  await roll.fill('5');
  const apply = button('Level up to 5',next);
  await button('+1 Strength',next).click();
  await button('Roll D6',next).click();
  const die = next.getByLabel('Health and Sanity roll');
  assert.match(await die.inputValue(),/^[1-6]$/);
  await die.fill('7');
  assert.ok(await apply.isDisabled());
  await die.fill('5');
  const share = next.getByLabel('To Health');
  await share.fill('1.5');
  assert.ok(await apply.isDisabled());
  await share.fill('2');
  await measure();
  await apply.evaluate(el=>{el.click();el.click();});
  const fifth = content.getByRole('region',{name:'Result 5',exact:true});
  await fifth.getByText('✓ Level 5').waitFor();
  assert.deepEqual(await page.evaluate(()=>{
    const h=game.active.hero;
    return [h.level,h.currentGrit,h.currentHealth===h.maxHealth,h.currentSanity===h.maxSanity,h.levelBonuses[5].effects];
  }),[5,1,true,true,{Strength:1,Health:2,Sanity:3}]);
  await roll.fill('5');
  await next.getByText('You already have result 5. Roll again.').waitFor();
  assert.equal(await button('Level up to 6',next).count(),0);
  await roll.fill('');
  await fifth.getByRole('button').click();
  await button('Undo result 5').click();
  await button('Cancel',fifth).click();
  await button('Undo result 5').click();
  await measure();
  await button('Remove result 5').click();
  await next.getByText('Level 4 → 5').waitFor();
  assert.deepEqual(await page.evaluate(()=>[game.active.hero.level,game.active.hero.levelBonuses]),[4,{}]);
  await button('Stats').click();
  await page.evaluate(prev=>game.active.updateHero(prev),original);
  console.log(size+' Upgrade · skill preview, legacy selection, 2D6 results, no repeats, split dice, double tap and Undo verified');
}

async function checkGear(page, pane, player, size) {
  page.setDefaultTimeout(6500);
  const original = await page.evaluate(async()=>{
    const {gear={},inventory=[],sidebags,oncePerAdventure=[]} = game.active.hero;
    await game.active.updateHero({
      gear:{},
      inventory:[
        {id:'trial-rifle',name:'Trial Rifle',slot:'Gun',twoHanded:true},
        ...['A','B'].map(id=>({id:'trial-'+id,name:'Test Pistol',slot:'Gun'}))
      ],
      sidebags:{capacity:6,items:[{id:'trial',name:'Whiskey',qty:1}]},
      oncePerAdventure:[{id:'trial',name:'Trial buff',source:'War Stories',usesRemaining:2}]
    });
    return {gear,inventory,sidebags:sidebags ?? null,oncePerAdventure};
  });
  await player.getByRole('button',{name:'Gear',exact:true}).click();
  const gear = pane.locator('.gear-page');
  const press = name=>gear.getByRole('button',{name,exact:true}).click();
  const measure = async()=>{
    assert.equal(await pane.evaluate(n=>n.scrollWidth),390);
    const bad=await gear.locator('button:visible, summary:visible, select:visible, input:not([type=checkbox]):visible, label:has(input[type=checkbox]):visible').evaluateAll(nodes=>
      nodes.filter(n=>{
        const r=n.getBoundingClientRect();
        return r.width<44 || r.height<44 || r.left<0 || r.right>390.1;
      }).map(n=>n.outerHTML.slice(0,120)));
    assert.deepEqual(bad,[]);
  };
  await gear.getByLabel('Equip Main Hand').selectOption('trial-rifle');
  await gear.getByText('Both hands',{exact:true}).waitFor();
  const rifle = gear.getByRole('button',{name:/^Trial Rifle/});
  assert.equal(await rifle.count(),1);
  await rifle.click();
  const manage=gear.getByRole('dialog',{name:'Trial Rifle · Both hands'});
  await manage.getByRole('button',{name:'Unequip'}).waitFor();
  await manage.getByRole('button',{name:'Done'}).click();
  await gear.getByText(/Other slots ·/).click();
  await gear.getByText('Extra 2',{exact:true}).waitFor();
  await measure();
  await press('Inventory');
  await gear.getByLabel('Search inventory').fill('Pistol');
  assert.equal(await gear.getByRole('button',{name:'Equip',exact:true}).count(),2);
  await gear.getByRole('button',{name:'Equip',exact:true}).first().click();
  const sheet=gear.getByRole('dialog');
  await sheet.getByText('Returns Trial Rifle to Inventory').first().waitFor();
  await measure();
  await sheet.getByRole('button',{name:/Main Hand/}).click();
  await press('Clear');
  await gear.getByText('Trial Rifle',{exact:true}).waitFor();
  assert.equal(await page.evaluate(()=>game.active.hero.inventory.filter(i=>i.id==='trial-rifle').length),1);
  await page.evaluate(()=>{
    window.gearMocks={confirm:window.confirm,update:game.posse.updateHero};
    window.confirm=()=>true;
    game.posse.updateHero=async()=>false;
  });
  try {
    await gear.getByRole('button',{name:'Drop to Pool'}).first().click();
    await gear.getByText(/Drop failed/).waitFor();
    assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('sob:treasurePool')||'[]').some(i=>i.id.startsWith('trial-'))),false);
  } finally {
    await page.evaluate(()=>{
      game.posse.updateHero=window.gearMocks.update;
      window.confirm=window.gearMocks.confirm;
      delete window.gearMocks;
    });
  }
  await press('Sidebags');
  const capacity=gear.getByLabel('Sidebag capacity');
  await capacity.fill('');
  assert.equal(await page.evaluate(()=>game.active.hero.sidebags.capacity),6);
  await capacity.fill('8');
  await capacity.press('Enter');
  await gear.getByRole('button',{name:'Add one Whiskey'}).evaluate(b=>{b.click();b.click();b.click();});
  await gear.getByText('Qty: 4',{exact:true}).waitFor({timeout:4000});
  await measure();
  await press('Buffs');
  await gear.getByRole('checkbox').check();
  assert.equal(await page.evaluate(()=>game.active.hero.oncePerAdventure[0].usesRemaining),2);
  await press('+ Add Buff');
  await gear.getByLabel('Name',{exact:true}).fill('Canceled');
  await measure();
  await press('Cancel');
  assert.equal(await gear.getByText('Canceled').count(),0);
  await page.evaluate(patch=>game.active.updateHero(patch),original);
  page.setDefaultTimeout(30000);
  console.log(size+' Gear · slots, swap, failed drop, sidebags and buffs verified');
}

// Use the offline client, after the printed-threat walkthrough.
export async function navigation(page, click) {
  await page.setViewportSize({width:390,height:844});
  const settings = page.getByRole('button',{name:'Device settings'});
  const dialog = page.getByRole('dialog',{name:'Device settings'});
  const choose = async name => {
    await settings.click();
    await dialog.getByRole('button',{name,exact:true}).click();
    await dialog.getByRole('button',{name:'Done'}).click();
  };
  const swap = name => page.getByRole('group',{name:'Switch view'}).getByRole('button',{name}).click();
  const visiblePane = page.locator('main[aria-hidden="false"]');
  async function measure() {
    const result = await page.evaluate(() => {
      const buttons = [...document.querySelectorAll('.topbar button, .phase-nav button, main[aria-hidden=false] .subnav button, .next-step, .dm-tools summary')]
        .filter(el=>el.getBoundingClientRect().width && !el.closest('[aria-hidden=true]'));
      const bad = buttons.filter(el=>{
        const rect = el.getBoundingClientRect();
        return rect.width<44 || rect.height<44 || rect.left<0 || rect.right>innerWidth+0.1 ||
          el.scrollWidth > el.clientWidth+1 || el.scrollHeight > el.clientHeight+1;
      });
      return {bad:bad.map(el=>el.innerText),count:buttons.length,
        footer:document.querySelector('footer.tracker-footer').getBoundingClientRect().bottom};
    });
    assert.ok(result.count>=9);
    assert.equal(result.footer,844);
    assert.deepEqual(result.bad,[]);
  }
  for (const size of ['Normal','Large']) {
    await choose(size);
    await page.waitForFunction(size=>document.documentElement.dataset.fontSize===size,size==='Large'?'lg':'md');
    await swap('Hero');
    await measure();
    const player = page.getByRole('navigation',{name:'Player navigation'});
    await checkMore(page,visiblePane,player,size);
    await visiblePane.locator('.hero-dashboard').getByRole('button',{name:'Attack',exact:true}).click();
    await page.locator('dialog[open]').waitFor();
    await page.goBack();
    await page.locator('dialog[open]').waitFor({state:'hidden'});
    await visiblePane.locator('.hero-dashboard').waitFor();
    await player.getByRole('button',{name:'Posse',exact:true}).click();
    const roster = visiblePane.locator('.posse-page');
    const press = (name,root=roster)=>root.getByRole('button',{name,exact:true}).click();
    const checkRoster = async () => {
      assert.equal(await visiblePane.evaluate(el=>el.scrollWidth),390);
      assert.deepEqual(await roster.locator('button:visible, summary:visible, input:visible, textarea:visible').evaluateAll(nodes=>
        nodes.filter(node=>{
          const r=node.getBoundingClientRect();
          return r.width<44 || r.height<44 || r.left<0 || r.right>390.1 || node.scrollWidth>node.clientWidth+1;
        }).map(node=>node.outerHTML.slice(0,120))),[]);
    };
    const member = roster.locator('article').first();
    await member.locator('summary').first().click();
    assert.equal(await member.locator('dt').count(),7);
    await member.getByText('Remove hero',{exact:true}).click();
    await press('Delete permanently',member);
    const sheet = page.locator('.posse-sheet[open]');
    await press('Cancel',sheet);
    await checkRoster();
    await press('Buffs');
    await press('Add buff');
    await sheet.getByLabel('Name').fill('Bounty '+size);
    await press('Add buff',sheet);
    const buff = roster.locator('article').filter({hasText:'Bounty '+size});
    await press('Active · Mark used',buff);
    await press('Items');
    await press('Add item');
    await sheet.getByLabel('Name').fill('Map '+size);
    await checkRoster();
    await press('Add item',sheet);
    const item = roster.locator('article').filter({hasText:'Map '+size});
    await press('Increase quantity',item);
    await item.getByText('Qty 2').waitFor();
    await checkRoster();
    await press('Buffs');
    await buff.getByText('Used · Reactivate').waitFor();
    await checkRoster();
    if (size==='Normal') await page.evaluate(()=>{
      localStorage.setItem('sob:treasurePool',JSON.stringify([{id:'test-rope',name:'Test rope',effects:['Printed line']}]));
      window.savedUpdate = game.posse.updateHero;
      game.posse.updateHero = async ()=>false;
    });
    await press('Treasure');
    if (size==='Normal') {
      const give = async()=>{
        await roster.getByText('Printed line').waitFor();
        await roster.getByText('Give to a hero').click();
        await roster.getByRole('button',{name:/^Give to /}).first().click();
      };
      await give();
      await roster.getByText(/still in Treasure/).waitFor();
      assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('sob:treasurePool')).length),1);
      await page.evaluate(()=>{game.posse.updateHero = window.savedUpdate;});
      await press('Roster');
      await press('Treasure');
      await give();
      await roster.getByText(/Test rope given/).waitFor();
      await page.waitForFunction(()=>game.posse.posse.flatMap(h=>h.inventory || []).filter(i=>i.id==='test-rope').length===1);
    }
    await checkRoster();
    await checkGear(page,visiblePane,player,size);
    await press('Hero',player);
    await checkUpgrade(page,visiblePane,size);
    await checkConditions(page,visiblePane,size);
    const dashboard = page.locator('.hero-dashboard');
    assert.equal(await dashboard.locator('.hero-numbers > div').count(),15);
    assert.equal(await dashboard.locator('.hero-bar').count(),4);
    const badControls = await page.locator('.hero-heading select, .hero-dashboard button:visible').evaluateAll(nodes =>
      nodes.filter(node=>{
        const r = node.getBoundingClientRect();
        return r.height<44 || r.width<44 || r.left<0 || r.right>innerWidth+0.1 || node.scrollWidth>node.clientWidth+1;
      }).map(node=>node.outerHTML));
    assert.deepEqual(badControls,[]);
    assert.equal(await visiblePane.evaluate(el=>el.scrollWidth),390);
    await swap('DM');
    for (const phase of ['Explore','Rewards','Town','Tools','Combat']) {
      await click(page,phase);
      await page.locator('main[aria-hidden=false] nav button[aria-current=page]').waitFor();
      await measure();
      if (phase==='Explore') {
        const saved=await page.evaluate(()=>{
          const c=game.combat;
          c.setDmHand([{_handId:'test',type:'growingDread',hidden:true,name:'Never exposed'}]);
          return c.dmHand;
        });
        const hand=visiblePane.locator('.dm-hand');
        const clear=hand.getByRole('button',{name:'Clear All'});
        await clear.waitFor();
        assert.ok((await clear.boundingBox()).height>=44);
        assert.doesNotMatch(await hand.innerText(),/Never exposed/);
        await clear.click();
        await hand.getByRole('button',{name:'Cancel'}).click();
        await clear.click();
        await hand.getByRole('button',{name:'Discard all cards'}).click();
        await hand.waitFor({state:'hidden'});
        await page.evaluate(cards=>game.combat.setDmHand(cards),saved);
      }
      if (phase==='Town') {
        const checkTown = async () => {
          const bad = await visiblePane.evaluate(root=>{
            const issues = root.scrollWidth>root.clientWidth+1 ? ['Town page overflow'] : [];
            for (const el of root.querySelectorAll('.dm-town, .hero-town')) {
              for (const target of el.querySelectorAll('button,select,summary,input[type=search],.lodging-choice label')) {
                const r=target.getBoundingClientRect();
                if (r.width && (r.width<44 || r.height<44 || r.left<0 || r.right>390.1))
                  issues.push(target.outerHTML.slice(0,110));
              }
            }
            return issues;
          });
          assert.deepEqual(bad,[]);
        };
        await visiblePane.getByRole('combobox',{name:'Town type'}).waitFor();
        await checkTown();
        const type = visiblePane.getByRole('combobox',{name:'Town type'});
        await type.selectOption('mining');
        await click(page,'Enter event roll');
        const eventRoll = page.getByRole('dialog',{name:'Enter event roll'});
        await checkTown();
        await eventRoll.getByRole('button',{name:'5',exact:true}).click();
        await visiblePane.getByText('Today · Dust',{exact:true}).waitFor();
        await type.selectOption('');
        const confirm = page.getByRole('dialog',{name:'Change Town type?'});
        await confirm.getByRole('button',{name:'Cancel'}).click();
        assert.equal(await type.inputValue(),'mining');
        await type.selectOption('');
        await confirm.getByRole('button',{name:'Change Town',exact:true}).click();
        await page.waitForFunction(()=>document.querySelector('select[aria-label="Town type"]')?.value==='');
        await click(page,'Travel');
        assert.equal(await page.evaluate(()=>document.activeElement.classList.contains('town-travel')),true);
        await click(page,'End Day 1');
        const lodging = page.getByRole('dialog',{name:'Choose lodging'});
        const hotels = await lodging.getByRole('radio',{name:/Hotel/}).count();
        assert.ok(hotels>0);
        await lodging.getByRole('radio',{name:/Camp/}).first().check();
        await lodging.getByText('Hotel total · $'+(hotels-1)*10,{exact:true}).waitFor();
        await checkTown();
        await lodging.getByRole('button',{name:'Cancel'}).click();
        await visiblePane.getByRole('button',{name:'End Day 1'}).waitFor();
        await click(page,'Upkeep');
        await visiblePane.getByLabel('Recovering hero').waitFor();
        await checkTown();
        await click(page,'Town Phase');
        await swap('Hero');
        await click(page,'Town');
        const find = visiblePane.getByLabel('Find a location');
        await find.fill('church');
        const shops = visiblePane.locator('.town-locations button');
        assert.equal(await shops.count(),1);
        await checkTown();
        const shop = visiblePane.locator('.town-shop');
        const closeShop = () => shop.locator('.town-shop-head').getByRole('button',{name:'Close'}).click();
        await shops.first().click();
        const ritual = shop.locator('article').filter({hasText:'Exorcism of Madness'});
        assert.match(await ritual.innerText(),/D6 × \$50/);
        assert.match(await shop.locator('article').filter({hasText:'Resurrection'}).innerText(),/\$500 × target level/);
        assert.ok(await ritual.getByRole('button',{name:'Perform'}).isDisabled());
        await ritual.locator('summary').click();
        await checkTown();
        await closeShop();
        // The second font-size pass needs a fresh unresolved card.
        if (size==='Large') await page.evaluate(async()=>{
          const engine = await import('/src/utils/locationEventsEngine.js');
          engine.resetAllEvents();
        });
        await find.fill('general store');
        await shops.first().click();
        await shop.getByRole('button',{name:'Show it now'}).click();
        await shop.getByRole('button',{name:'Set roll…'}).click();
        const rollDialog = page.getByRole('dialog',{name:'Location event roll'});
        await rollDialog.getByRole('button',{name:size==='Normal'?'5':'9',exact:true}).click();
        await shop.getByRole('button',{name:'Resolve',exact:true}).click();
        await page.getByRole('dialog',{name:'Town event',exact:true}).getByRole('button',{name:'Continue'}).click();
        await shop.getByText('Resolved',{exact:true}).waitFor();
        const search = shop.getByLabel('Search this category');
        await search.fill('bandages');
        assert.equal(await shop.locator('article').count(),1);
        assert.equal(await shop.locator('.shop-title strong').innerText(),size==='Normal'?'$100':'$25');
        assert.ok(await shop.getByRole('group',{name:'Bandages'}).getByRole('button',{name:'Buy'}).isDisabled());
        await shop.getByLabel('Shop category').selectOption({label:'Guns'});
        await page.waitForFunction(()=>!document.querySelector('.shop-filters input')?.value);
        await checkTown();
        await closeShop();
        await find.fill('');
        await page.getByRole('navigation',{name:'Player navigation'}).getByRole('button',{name:'Hero',exact:true}).click();
        await swap('DM');
      }
      if (phase==='Tools') {
        const hero = visiblePane.locator('.player-overview').first();
        for (const value of await visiblePane.locator('.player-values b').allTextContents()) {
          assert.doesNotMatch(value,/NaN|undefined|\/\s*0$/);
        }
        await hero.click();
        const details = visiblePane.locator('.player-details:visible').first();
        await details.getByText('Roll on a chart',{exact:true}).waitFor();
        assert.equal(await details.getByRole('button',{name:/Delete .* permanently/}).count(),0);
        await click(page,'Charts');
        await click(page,'Players');
        assert.equal(await hero.getAttribute('aria-expanded'),'true');
        assert.equal(await visiblePane.evaluate(el=>el.scrollWidth),390);
        assert.deepEqual(await visiblePane.locator('.dm-player :is(button,select,input,summary):visible').evaluateAll(nodes=>
          nodes.filter(el=>el.offsetHeight<44 || el.offsetWidth<44 || el.getBoundingClientRect().right>390.1).map(el=>el.outerHTML.slice(0,120))),[]);
        await hero.click();
        const panel = visiblePane.locator('.dm-tool:visible');
        async function checkTool() {
          await panel.waitFor();
          const bad = await panel.evaluate(root=>{
            const failures = [];
            if (root.scrollWidth>root.clientWidth+1) failures.push('panel overflow');
            for (const el of root.querySelectorAll('button,input,select,summary,textarea')) {
              if (!el.offsetWidth) continue;
              const target = el.matches('[type=checkbox],[type=radio]') ? el.closest('label') : el;
              const r = target.getBoundingClientRect();
              if (r.height<44 || r.width<44 || r.left<0 || r.right>390.1) failures.push(el.outerHTML.slice(0,110));
            }
            return failures;
          });
          assert.deepEqual(bad,[]);
        }
        await click(page,'Item Generator');
        await panel.getByLabel('Name',{exact:true}).fill('Trail lantern');
        const mods = panel.locator('summary',{hasText:'Stat Modifiers'});
        await mods.click();
        await panel.getByLabel('Agility',{exact:true}).fill('2');
        await checkTool();
        await mods.click();
        await click(page,'Charts');
        // Printed 2D6 charts first, then the Hexcrawl D66 ones.
        if (await panel.getByRole('button',{name:'Printed · 2D6',exact:true}).count()) await panel.getByRole('button',{name:'Printed · 2D6',exact:true}).click();
        await panel.getByLabel('First 2D6').fill('8');
        await panel.getByText('Crushed Arm',{exact:true}).waitFor();
        await panel.getByRole('button',{name:'Hexcrawl · D66',exact:true}).click();
        const die = panel.getByLabel('First D66');
        await die.fill('17');
        await panel.getByText(/Use two digits/).waitFor();
        await die.fill('23');
        await panel.getByRole('button',{name:'Choose a hero first'}).waitFor();
        await panel.getByLabel('Hero',{exact:true}).selectOption({index:1});
        assert.equal(await die.inputValue(),'');
        await die.fill('23');
        await panel.getByRole('button',{name:/Send to /}).waitFor();
        await checkTool();
        await die.fill('');
        await panel.getByLabel('Hero',{exact:true}).selectOption('');
        await click(page,'Scan Cards');
        await panel.getByLabel('Deck type').selectOption('enemy');
        await click(page,'AI Settings');
        await checkTool();
        await click(page,'AI Settings');
        await click(page,'Card Library');
        const deck = panel.getByRole('combobox');
        const search = panel.getByRole('searchbox');
        await deck.selectOption('artifact');
        assert.equal(await panel.getByText(/Swampheart Idol|Cryo-Node of the Ancients|Embercore Shard|War-Relic Capacitor|Sunscorched Totem|Echo Stone/).count(),0);
        await deck.selectOption('gear');
        const loadMore = panel.getByRole('button',{name:/^Show more cards/});
        assert.equal(await panel.locator('.library-row').count(),24);
        while (await loadMore.count()) await loadMore.click();
        assert.equal(await panel.getByText(/Town only$/).count(),7);
        await deck.selectOption('map');
        await search.fill('cynder');
        const tile = panel.locator('.library-open').filter({hasText:'A Lava Bridge'});
        assert.match(await tile.innerText(),/2 copies/);
        await tile.click();
        await page.waitForFunction(()=>document.querySelector('dialog[open] .library-tile')?.naturalWidth>0);
        await page.getByRole('dialog',{name:'A Lava Bridge'}).getByRole('button',{name:'Close'}).click();
        await panel.getByRole('checkbox').check();
        await panel.getByRole('button',{name:'Clear filters'}).click();
        await checkTool();
        await click(page,'Options');
        await checkTool();
        await click(page,'Item Generator');
        assert.equal(await panel.getByLabel('Name',{exact:true}).inputValue(),'Trail lantern');
        await click(page,'Reset Form');
        await click(page,'Players');
      }
    }
    console.log('390px viewport · '+size+' text · Town, DM Tools, 44px navigation targets and pinned footer verified');
  }
  await click(page,'Enemies');
  // A second group makes the current enemy selection distinguishable.
  await page.getByRole('button',{name:/Draw Threat Card .*Mines/}).click();
  await click(page,'← Prev');
  const selection = () => visiblePane.locator('button[title].ring-2').first().innerText();
  const selected = await selection();
  const scroll = await visiblePane.evaluate(el=>{el.scrollTop=180;return el.scrollTop;});
  assert.ok(scroll>0);
  await swap('Hero');
  await visiblePane.evaluate(el=>{el.scrollTop=100;});
  await swap('DM');
  assert.equal(await visiblePane.evaluate(el=>el.scrollTop),scroll);
  assert.equal(await selection(),selected);
  await swap('Hero');
  assert.equal(await visiblePane.evaluate(el=>el.scrollTop),100);
  await choose('Player');
  await page.reload();
  await page.getByRole('navigation',{name:'Player navigation'}).waitFor();
  assert.equal(await page.getByRole('group',{name:'Switch view'}).count(),0);
  await choose('DM');
  await page.reload();
  await page.getByRole('navigation',{name:'DM navigation'}).waitFor();
  assert.equal(await page.getByRole('group',{name:'Switch view'}).count(),0);
  await choose('Both');
  await swap('Hero');
  console.log('Device mode persistence and Both view scroll and enemy selection verified');
}
