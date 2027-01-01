import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {sheetStats} from '../src/utils/threatDraw.js';
import {defensesFor} from '../src/utils/enemyDefense.js';
import {pages} from '../src/data/packPages.js';
import {officialEnemies} from '../src/data/enemyCards/officialEnemies.js';
import {missionPackThreats} from '../src/data/enemies/missionPackThreats.js';
import {buildThreatGroups} from '../src/utils/threatGroups.js';
import {allyNumbers,hire,hireProblem,mutate,wear} from '../src/utils/allies.js';
import {campOf,startStay} from '../src/utils/camp.js';
import {MISSIONS} from '../src/data/missions.js';
import {townKind} from '../src/utils/townTypes.js';

test('Printed references keep stable numbers and have readable image files',()=>{
  assert.ok(pages.length>=260);
  pages.forEach(({number},i)=>{
    assert.equal(number,i+1);
    assert.ok(fs.statSync('public/assets/images/adventure-packs/'+number+'.jpg').size>1000);
  });
});

test('Three mission packs scale on both sides, including shared and distinct Traits',()=>{
  assert.equal(missionPackThreats.length,18);
  assert.equal(missionPackThreats.reduce((s,c)=>s+c.copies,0),30);
  for (const card of missionPackThreats) for (const level of [1,5]) for (const n of [1,3,5]) {
    const groups=buildThreatGroups(card,card.world,{Mines:officialEnemies},Array(n).fill({level}));
    assert.ok(groups.length,card.name);
    if(groups.length===2) {
      assert.equal(groups[0].traits.length,1,card.name);
      assert.equal(groups[0].traits[0].name,groups[1].traits[0].name,card.name);
    } else if(card.level==='epic') {
      assert.equal(groups[0].traits.length,2,card.name);
      assert.notEqual(groups[0].traits[0].name,groups[0].traits[1].name,card.name);
    }
  }
});

test('Trench Mutant checks faction and transforms on the second Mutation, keeps die movement and ignores Sanity damage',()=>{
  const hero={heroClass:'Trederran',gold:500};
  assert.match(hireProblem([hero],'trench_mutant','basic',{hero}),/Royal Foundry/);
  const soldier=hire(hero,{card:'trench_soldier',kind:'advanced'},150,[hero]).allies[0];
  const mutant=mutate(mutate(soldier,3),5);
  assert.equal(mutant.card,'trench_mutant');
  assert.equal(allyNumbers(mutant).stats.Move,'D8');
  assert.equal(!!wear(mutant,{currentSanity:0}).dead,false);
});

test('All three Camps share one save path and keep separate stores',()=>{
  assert.equal(townKind({},'Norse Lands'),'vikingCamp');
  assert.equal(townKind({},'Spanish Fort'),'conquistadorCamp');
  let camp=startStay(campOf({},'viking'));
  camp.store.gold=80;
  camp=campOf({camp},'conquistador');
  assert.equal(camp.store.gold,0);
  camp.store.gold=25;
  camp=campOf({camp},'trederran');
  assert.equal(camp.store.gold,0);
  assert.equal(campOf({camp},'viking').store.gold,80);
  assert.equal(campOf({camp},'conquistador').store.gold,25);
});

test('Merged adventure and mission books link once to each scanned mission',()=>{
  const linked=MISSIONS.filter(m=>m.page>=89 && m.page<=204);
  assert.equal(linked.length,27);
  assert.equal(new Set(linked.map(m=>m.page)).size,27);
  for (const m of linked) {
    for (const n of [m.page, m.continuation, ...(m.references || [])].filter(Boolean))
      assert.equal(pages[n-1].group,pages[m.page-1].group,m.name);
  }
});

test('Scout Tank keeps Defense on critical hits and uses Armor 5+ for rear or explosive attacks',async()=>{
  for(const brutal of [false,true]) {
    const tank=sheetStats({Mines:officialEnemies},'Trederra','MkIIs Scout Tank',brutal,2);
    for (const rear of [true,false]) {
      const d=await defensesFor(tank,'ranged',{confirmRule:()=>rear});
      assert.equal(d.critDefense,tank.defense);
      assert.equal(d.armor,rear?5:3);
    }
  }
});
