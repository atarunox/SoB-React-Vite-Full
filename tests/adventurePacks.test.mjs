import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {HERO_CLASS_CARDS} from '../src/data/heroClassCards.js';
import {newHeroBase,printedHero} from '../src/utils/heroCard.js';
import {personalDeck} from '../src/data/items/personalDecks.js';
import {grantStartingGear,startingGearFor} from '../src/data/items/startingGear.js';
import {getAttackOptions} from '../src/utils/attackOptions.js';
import {heroPool} from '../src/utils/heroPools.js';
import {pages,changePack,drawTwo,patrons,gifts} from '../src/data/packPages.js';
import {campEdit,campNight} from '../src/utils/trederranCamp.js';
import {MISSIONS} from '../src/data/missions.js';
const make=(heroClass,index)=>{
  const selectedClassCard=HERO_CLASS_CARDS[heroClass].classCards[index];
  const hero={heroClass,selectedClassCard,...newHeroBase(printedHero(heroClass),selectedClassCard)};
  return {...hero,...grantStartingGear(hero)};
};
test('Hunter swaps the Shield for a two handed Bow, leaving the Sword in inventory',()=>{
  const hero=make('Greek Champion',1);
  assert.equal(hero.gear['Main Hand'].name,'Bow of the Hunt');
  assert.equal(hero.gear['Off Hand'].id,hero.gear['Main Hand'].id);
  assert.equal(hero.inventory[0].name,"Hero's Sword");
  assert.deepEqual(hero.toHit,{melee:'4+',ranged:'3+'});
  const shot=getAttackOptions(hero).find(o=>o.type==='ranged').parts[0];
  assert.deepEqual([shot.dice,shot.range,shot.critOn,shot.toHit],[2,10,5,3]);
  assert.equal(getAttackOptions(make('Greek Champion',2))[0].parts[0].critDamageDie,8);
});
test('Knight sword replacement, class pools and private personal decks',()=>{
  const hero=make('Questing Knight',0);
  assert.deepEqual(startingGearFor(hero).cards.map(c=>c.name),['Dragon Sword','Platemail Armor',"Knight's Helm",'Chivalric Shield']);
  assert.equal(heroPool(make('Questing Knight',2)).value,3);
  assert.equal(heroPool(make('Greek Champion',2)).max,5);
  const cards=['Greek Champion','Questing Knight'].flatMap(name=>personalDeck(name).cards.map(c=>c.id));
  assert.equal(new Set(cards).size,12);
  assert.ok(!personalDeck('Cowboy').cards.some(c=>cards.includes(c.id)));
});
test('Trederran role pools, faction selection and gear',()=>{
  for(const [role,max] of Object.entries({Sergeant:4,Specialist:4,Legionnaire:5,Engineer:6})){
    const hero=make('Trederran - '+role,0);
    assert.equal(heroPool(hero).max,max);
    assert.equal(HERO_CLASS_CARDS[hero.heroClass].factions.length,6);
    assert.ok(startingGearFor(hero).cards.every(c=>c.needsCard));
  }
});
test('Patron draws respect one Gift slot and duplicate physical copies',()=>{
  assert.equal(new Set(drawTwo(patrons,()=>0)).size,2);
  let pack={choice:'Apollo'};
  const names=[];
  for(let i=0;i<6;i++){
    pack=changePack(pack,'draw',0);
    assert.equal(changePack(pack,'draw'),null);
    names.push(gifts[0][pack.hand[0]]);
    pack=changePack(pack,pack.hand[0]);
  }
  assert.equal(names.filter(n=>n==='Burning Arrow').length,2);
  assert.equal(changePack(pack,'draw').used.length,0);
});
test('Trederran camp refuses stale saves and second visits, including after reload',()=>{
  let map=campEdit({notes:'kept'},null,{type:'start'});
  assert.equal(campEdit(map,map.camp,{type:'event',roll:17}),null);
  map=campEdit(map,map.camp,{type:'event',roll:66});
  const view=map.camp;
  const visit={type:'visit',hero:'A',place:'Field Hospital'};
  map=JSON.parse(JSON.stringify(campEdit(map,view,visit)));
  assert.equal(campEdit(map,view,{type:'night',dice:[3]}),null);
  assert.equal(campEdit(map,map.camp,visit),null);
  map=campEdit(map,map.camp,{type:'night',dice:[3]});
  assert.deepEqual(map.camp.visits,{});
  assert.equal(map.notes,'kept');
  assert.equal(map.camp.night,1);
  assert.deepEqual(campNight([1,3,3,3,5,5]).doubles,[3,5]);
  assert.equal(campNight([2,2]).ended,true);
});
test('Every reference and all five new missions have a bundled page',()=>{
  assert.equal(pages.length,63);
  for(const p of pages) assert.ok(existsSync('public/assets/images/adventure-packs/'+p.number+'.jpg'));
  assert.equal(MISSIONS.filter(m=>m.page && pages[m.page-1].title.includes(m.name)).length,5);
});

import {packCharts,packTrees} from '../src/data/packProgression.js';
import {levelParts,skillEffects} from '../src/utils/progression.js';
import {giftSlots,enemyPages,packName,campClass} from '../src/data/packPages.js';

test('the printed upgrade paths and Peril split are usable on saved class names',()=>{
  for(const name of ['GreekChampion','QuestingKnight']){
    const chart=packCharts[name];
    assert.equal(packName(name).replaceAll(' ',''),name);
    assert.equal(packTrees[name].flat().length,16);
    for(let n=3;n<=12;n++) assert.ok(levelParts(chart[n]).length);
    assert.deepEqual(levelParts(chart[7]),[{mix:'Peril'}]);
  }
  assert.deepEqual(skillEffects(packTrees.QuestingKnight[3][1]),{'Max Honor':2});
  assert.deepEqual(skillEffects(packTrees.GreekChampion[2][1]),{Combat:1,Initiative:2});
  const extra=giftSlots({upgradeTree:[{name:'Vested Interest'}]});
  assert.deepEqual(changePack({choice:'Zeus',hand:[0]},'draw',0,extra).hand,[0,1]);
  assert.ok(campClass('Trederran-Sergeant'));
  assert.deepEqual(enemyPages('Dread Inquisitors'),[50,51]);
});
