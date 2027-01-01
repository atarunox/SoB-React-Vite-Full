import test from 'node:test';
import assert from 'node:assert/strict';
import {officialEnemies} from '../src/data/enemyCards/officialEnemies.js';
import {threatPool,drawThreat} from '../src/utils/threatDraw.js';
import {startThreat} from '../src/utils/threatGroups.js';
import {countsFor,isFortCard,extraEnemies} from '../src/utils/threatThemes.js';

const fort={mode:'spanish',add:[]},west={mode:'western'};
const sheets={Mines:officialEnemies};
const tiers=['low','medium','high'];
test('Mines presets split physical copies by printing, leaving old saves mixed',()=>{
  assert.deepEqual(countsFor(),[70,98,98]);
  assert.deepEqual(countsFor(fort),[2,2,4]);
  assert.deepEqual(countsFor(west),[68,96,94]);
  for(const tier of tiers){
    const pool=d=>threatPool('Mines',tier,undefined,d).cards;
    assert.deepEqual(pool(),pool({mode:'mixed',add:['Tentacles']}));
    assert.ok(pool(fort).every(isFortCard));
    assert.ok(!pool(west).some(isFortCard));
    const fight=startThreat('Mines',tier,sheets,[{level:1}],null,undefined,fort);
    assert.ok(['Creeping Shadows','Shadow Lurkers'].includes(fight.groups[0].name));
  }
});
test('extra Enemies enable only matching cards, not unrelated lines',()=>{
  const deck={...fort,add:['Tentacles']};
  assert.ok(extraEnemies.includes('Tentacles'));
  const cards=tiers.flatMap(t=>threatPool('Mines',t,null,deck).cards).filter(c=>!isFortCard(c));
  assert.ok(cards.length);
  assert.ok(cards.every(c=>c.enemies.every(e=>e.sheet==='Tentacles')));
  assert.deepEqual(countsFor(fort),[2,2,4]);
});
test('other decks and forced mission cards stay intact, secondary Mines draws honor the setting',()=>{
  for(const [world,tier] of [['Mines','epic'],['Jargono','low'],['Forbidden Fortress','medium'],['Hexcrawl','high']]){
    assert.deepEqual(threatPool(world,tier,null,fort),threatPool(world,tier));
  }
  const forced={name:'Boss',enemies:[{name:'Tentacles',sheet:'Tentacles',quantity:1}],extras:[{name:'Low Threat Card',quantity:1}]};
  const got=drawThreat('Mines','high',sheets,2,false,()=>0,{world:'Mines',cards:[forced]},undefined,fort);
  assert.deepEqual(got.enemies.map(e=>e.sheet),['Tentacles','Creeping Shadows']);
});
