import assert from 'node:assert/strict';

// The preceding keyword check leaves both clients on the same throwaway Scout.
export async function checkCharts(player,dm,raceCommits) {
  const press=(root,name)=>root.getByRole('button',{name,exact:true}).click();
  await press(player.getByRole('group',{name:'Switch view'}),'Hero');
  await press(dm.getByRole('group',{name:'Switch view'}),'DM');
  await press(player,'Conditions');
  await player.locator('.conditions-page').waitFor();
  assert.equal(await player.getByText('Roll on a chart').count(),0);
  await press(dm.getByRole('navigation',{name:'DM navigation'}),'Tools');
  await press(dm.getByRole('navigation',{name:'DM sections'}),'Charts');
  const panel=dm.locator('.chart-tool:visible');
  const news=player.locator('.condition-news:visible');
  await panel.getByLabel('Hero',{exact:true}).selectOption('keyword-test');
  await press(panel,'Hexcrawl · D66');
  const die=panel.getByLabel('First D66');
  await die.fill('23');
  await panel.getByText('Gouged Eye',{exact:true}).waitFor();
  assert.doesNotMatch(await player.locator('body').innerText(),/Gouged Eye/);
  await press(panel,'Send to Scout');
  await news.getByText(/Gouged Eye/).waitFor();
  await player.reload();
  await news.getByText(/Gouged Eye/).waitFor();
  await press(panel,'Roll again');
  await die.fill('24');
  await raceCommits([()=>press(news,'Got it'),()=>press(panel,'Send to Scout')]);
  await player.waitForFunction(()=>game.active.hero.chartNews?.length===1 &&
    game.active.hero.chartNews[0].name==='Fractured Ribs');
  await press(news,'Got it');
  await dm.waitForFunction(()=>game.active.hero.chartNews?.length===0);
  await player.reload();
  await player.locator('.conditions-page').getByText('Fractured Ribs',{exact:true}).first().waitFor();
  assert.equal(await news.count(),0);
  await player.getByText('Gouged Eye',{exact:true}).first().waitFor();
  console.log('Secret preview, DM delivery, reload and concurrent acknowledgement verified');
}
