import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {pages} from '../src/data/packPages.js';
import {officialEnemies} from '../src/data/enemyCards/officialEnemies.js';
import {missionPackThreats} from '../src/data/enemies/missionPackThreats.js';
import {buildThreatGroups} from '../src/utils/threatGroups.js';
import {allyNumbers,hire,hireProblem,mutate,wear} from '../src/utils/allies.js';
import {campAction,eventPage} from '../src/utils/expeditionCamp.js';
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

test('Trench Mutant needs the right faction or a second Mutation, keeps die movement and ignores Sanity damage',()=>{
  const hero={heroClass:'Trederran',gold:500};
  assert.match(hireProblem([hero],'trenchMutant','basic',{hero}),/Royal Foundry/);
  assert.ok(hireProblem([hero],'trenchMutant','advanced',{hero}));
  const soldier=hire(hero,{card:'trenchSoldier',kind:'advanced'},150,[hero]).allies[0];
  const mutant=mutate(mutate(soldier,3),5);
  assert.equal(mutant.card,'trenchMutant');
  assert.equal(allyNumbers(mutant).stats.Move,'D8');
  assert.equal(!!wear(mutant,{currentSanity:0}).dead,false);
});

test('Independent Camp visits coexist, a stale night roll and second visits are rejected',()=>{
  assert.equal(townKind({},'Norse Lands'),'viking');
  assert.equal(townKind({},'Spanish Fort'),'conquistador');
  assert.equal(eventPage('viking',15),167);
  assert.equal(eventPage('conquistador',56),212);
  const act=(c,type,args={},seen=c)=>campAction('viking',seen,c,{type,...args});
  const start=act(null,'start',{id:'one'});
  const day=act(start,'event',{dice:[2,1]});
  const a=act(day,'visit',{shop:232,hero:'a'});
  const both=act(a,'visit',{shop:234,hero:'b'},day);
  assert.deepEqual(both.visits,{a:232,b:234});
  assert.equal(act(both,'visit',{shop:243,hero:'a'},day),null);
  assert.equal(act(both,'night',{dice:[2]},a),null);
  const night=act(both,'night',{dice:[3]});
  const day2=act(act(night,'next'),'event',{dice:[1,2]});
  assert.deepEqual(day2.visits,{});
  const end=act(day2,'night',{dice:[1,1]});
  assert.equal(end.phase,'ended');
  assert.deepEqual(end.night.hazards,['Attacked in the Night']);
});
