import test from 'node:test';
import assert from 'node:assert/strict';
import { deckOf, finishQuest, startDraw, keepDrawn, takeStored, discardGift } from '../src/utils/heroDecks.js';
import { canClaimCards, reserveCards, drawStillCurrent } from '../src/utils/heroCardClaims.js';
import { packUpgrade } from '../src/utils/packUpgrade.js';
import { planCampAction, withCampBonus } from '../src/utils/campAction.js';
import { campOf, startStay } from '../src/utils/camp.js';
import { runDaily, runNight, runService } from '../src/utils/campServices.js';

test('a Quest reward preserves zero and requires the saved markers and card', () => {
  const knight = { heroClass: 'Questing Knight', currentHealth: 0, maxHealth: 12,
    ...packUpgrade({ heroClass: 'Questing Knight', pack: { choice: 'Grail Knight', other: 'Quest of Valor', markers: 30 } }) };
  const card = deckOf(knight).find(c => c.quest);
  assert.ok(card);
  const reward = finishQuest(knight, card);
  assert.deepEqual([reward.currentHealth, reward.maxHealth], [4,16]);
  assert.equal(finishQuest({...knight,...reward}, card), null);
  assert.equal(finishQuest({...knight, deckCards: knight.deckCards.map(e => ({...e, marks: 0}))},card), null);
  const plain = {...knight, deckCards: knight.deckCards.slice(1)};
  assert.equal(finishQuest(plain, card).currentHealth, 2);
});

test('Guided Hand converts with dice, repairs once and rejects stale use or discard', () => {
  const h = {heroClass:'Greek Champion', pack:{choice:'Apollo',other:'Ares',hand:[2]}};
  const hero = {...h,...packUpgrade(h)};
  const card = deckOf(hero).find(c=>c.stored);
  assert.equal(card.dice.length,3);
  const broken = {...hero, deckCards: hero.deckCards.map(({dice,...e})=>e)};
  const repaired = {...broken,...packUpgrade(broken)};
  assert.equal(deckOf(repaired).find(c=>c.stored).dice.length,3);
  assert.equal(packUpgrade(repaired),null);
  const spent = {...hero,...takeStored(hero,card,0,'one')};
  assert.equal(packUpgrade(spent), null);
  assert.equal(takeStored(spent,card,2,'two'), null);
  const gone = {...hero,...discardGift(hero,card,'one',3)};
  assert.equal(discardGift(gone,card,'two',3), null);
});

test('two phones choosing Apollo cannot both reserve it, including during creation', async () => {
  const [a,b] = ['a','b'].map(id=>({id,heroClass:'Greek Champion'}));
  const draw = startDraw(a,'start:0','patron',[a,b],()=>0);
  const keep = keepDrawn({...a,...draw},['apollo'],()=> 'first');
  const docs = new Map();
  const tx = {get: async ref=>({data:()=>docs.get(ref)}),set:(ref,data)=>docs.set(ref,data)};
  const reserve = (hero,patch)=>reserveCards(tx,'index',x=>x,[],hero.id,hero,patch);
  assert.ok(await reserve(a,draw));
  docs.set('a',{...a,...draw});
  assert.equal(await reserve(b,draw),false);
  assert.equal(await reserve(b,keep),false);
  assert.ok(await reserve({...a,...draw},keep));
  docs.set('a',{...a,...keep});
  assert.equal(await reserve(b,keep),false);
  assert.equal(drawStillCurrent(a,docs.get('a')),false);
  assert.ok(canClaimCards(b,{deckDraw:{deck:'patron',ids:['poseidon']}},[docs.get('a')]));
  docs.delete('a');
  assert.ok(await reserve(b,keep));
});

test('Camp publishes one price change and one night even with simultaneous prompts',async()=>{
  const before = startStay(campOf({}));
  const ctx = {heroes:()=>[],roll:async n=>Array(n).fill(6)};
  const daily = ()=>planCampAction(ctx,before,c=>runDaily(c,53));
  const [a,b] = await Promise.all([daily(),daily()]);
  const after = a.recipe(before).camp;
  assert.equal(after.stay.today.price,50);
  assert.equal(b.recipe(after),null);
  const night = await planCampAction(ctx,after,runNight);
  const next = night.recipe(after).camp;
  assert.equal(next.stay.track,1);
  assert.equal(night.recipe(next),null);
});

test('Camp effects remain unpublished on cancellation or a conflicting Hero edit',async()=>{
  const before=startStay(campOf({})), h={id:'a',currentGrit:2};
  const ctx={heroes:()=>[h]};
  const plan=await planCampAction(ctx,before,async c=>{
    c.set('a',{currentGrit:1});
    await runDaily(c,53);
  });
  assert.equal(h.currentGrit,2);
  assert.equal(plan.recipe(before,{...h,currentGrit:0}),null);
  assert.equal(plan.recipe(before,h).heroes[0].currentGrit,1);
  assert.equal(await planCampAction(ctx,before,()=>{}),null);
});

test('a service saves payment, XP and healing together even without a change of phase', async()=>{
  const camp=startStay(campOf({}));
  const h={id:'a',currentGrit:1,currentSanity:2,maxSanity:9,currentCorruption:2,xp:5};
  const ctx={me:'a',heroes:()=>[h],roll:async()=>[4]};
  const plan=await planCampAction(ctx,camp,async c=>{
    c.set('a',{currentGrit:0});
    await runService(c,{run:'ancestors'});
  });
  const [patch]=plan.recipe(camp,h).heroes;
  assert.deepEqual([patch.currentGrit,patch.currentSanity,patch.currentCorruption,patch.xp],[0,4,1,15]);
  assert.equal(plan.recipe(camp,{...h,...patch}),null);
  const updated=withCampBonus(h,patch,{...camp,levels:{fieldHospital:2}});
  assert.equal(updated.currentGrit,0);
  assert.equal(updated.xp,15);
  assert.ok(updated.conditions.permanent.some(c=>c.id==='trederran_camp'));
});
