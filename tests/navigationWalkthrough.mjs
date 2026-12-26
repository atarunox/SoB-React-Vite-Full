import assert from 'node:assert/strict';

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
      }
    }
    console.log('390px viewport · '+size+' text · 44px navigation targets and pinned footer verified');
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
