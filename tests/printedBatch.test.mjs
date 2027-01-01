import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {MAP_DECKS} from '../src/data/maps/index.js';
import {ENCOUNTER_DECKS,advancedEncounter} from '../src/data/encounters/index.js';
import {otherWorldThreats} from '../src/data/enemies/otherWorldThreats.js';
import {printedArtifacts} from '../src/data/items/printedArtifacts.js';
import {personalItems} from '../src/data/items/personalItems.js';
import {gearCards} from '../src/data/items/gearCards.js';
import {mineArtifacts} from '../src/data/items/mineArtifacts.js';
import {otherWorldArtifacts} from '../src/data/items/otherWorldArtifacts.js';
import {townDailyEvents} from '../src/data/townDailyEvents.js';
import {HERO_CLASS_CARDS} from '../src/data/heroClassCards.js';
import {grantStartingGear} from '../src/data/items/startingGear.js';
import {printedReference} from '../src/data/printedHeroReference.js';
import {rollCheck,skillTest} from '../src/utils/mission.mjs';
import {getAttackOptions,applyChoices} from '../src/utils/attackOptions.js';
import {withScans,worldTag} from '../src/utils/printedDecks.js';
import {threatPool,quantity} from '../src/utils/threatDraw.js';
import {buildThreatGroups} from '../src/utils/threatGroups.js';
import {officialEnemies} from '../src/data/enemyCards/officialEnemies.js';

const unique = (list, key='name') => assert.equal(new Set(list.map(c=>c[key])).size,list.length);
test('scanned guns use printed costs, bonus choices and manual exceptions',()=>{
  const pistol=mineArtifacts.find(c=>c.id==='mine_bloodborn_pistol');
  const bullets=personalItems.find(c=>c.id==='personal_legacy_bullets');
  const hero={stats:{'Ranged To-Hit':'4+'},gear:{'Main Hand':pistol,Ammo:bullets}};
  const attack=getAttackOptions(hero).find(o=>o.type==='ranged');
  assert.equal(attack.parts[0].dice,2);
  const bonus=attack.choices.find(c=>c.max===3);
  const legacy=attack.choices.find(c=>c.limit==='adventure');
  const ready=applyChoices(attack,{[bonus.id]:3,[legacy.id]:1});
  assert.equal(ready.parts[0].damage,3);
  assert.equal(ready.oneHit.length,1);
  hero.gear={'Main Hand':printedArtifacts.find(c=>c.name==='Rift Gun')};
  assert.match(getAttackOptions(hero).find(o=>o.type==='ranged').blocked,/World/);
});
for (const [world,count,threats,tiles] of [['Jargono',33,7,18],['Caverns of Cynder',29,17,17]]) {
  test(world+' has separate printed maps, encounters and scaled Threats',()=>{
    const maps=MAP_DECKS[world], encounters=ENCOUNTER_DECKS[world];
    assert.equal(maps.length,tiles);
    assert.equal(encounters.length,count);
    unique(maps); unique(encounters);
    for(const tile of maps) {
      assert.equal(readFileSync('public'+tile.image).readUInt16BE(),0xffd8);
      const advanced=tile.advancedEncounter?.name;
      if(advanced) assert.ok(advancedEncounter(advanced,encounters),advanced);
    }
    for(const c of encounters) if(c.test) assert.ok(skillTest(c),c.name);
    assert.equal(threatPool(world,'medium').cards.length,threats);
    unique(threatPool(world,'low').cards);
    assert.ok(threatPool(world,'epic').cards.every(c=>c.level==='epic'));
  });
}
test('printed effects scale by roll, figures and Hero count',()=>{
  const jungle=ENCOUNTER_DECKS.Jargono;
  assert.equal(rollCheck(jungle.find(c=>c.name==='Ruins of the Past'),[6,4,6]).xp,80);
  assert.equal(rollCheck(jungle.find(c=>c.name==='Swampy Nest'),[1]).attack,true);
  const spawn=(name,n)=>buildThreatGroups(otherWorldThreats.find(c=>c.name===name),'Jargono',{any:officialEnemies},Array(n).fill({}));
  assert.equal(spawn('BogBats',5)[0].manualExtraElite,1);
  assert.equal(spawn('Serpentmen Shaman',1).length,1);
  assert.equal(spawn('Serpentmen Shaman',4).length,2);
  assert.equal(spawn('Young Swamp Raptor',6)[0].baseStats.health,55);
  assert.equal(spawn('Dark Lava Men',3)[0].baseStats.xp,15);
  assert.equal(quantity('D8+4',()=>.999),12);
});
test('physical copies do not multiply definitions or mix worlds and prices',()=>{
  assert.equal(printedArtifacts.length,49);
  unique(printedArtifacts); unique(personalItems);
  assert.equal(personalItems.length,106);
  assert.equal(personalItems.filter(c=>c.name==='Weathered Newspaper').length,1);
  assert.equal(gearCards.filter(c=>c.id==='dark_stone_blade').length,1);
  assert.ok(!otherWorldArtifacts.some(c=>c.id==='dark_stone_blade'));
  assert.equal(townDailyEvents.filter(c=>c.name==='Rolling Tumbleweed').length,4);
  assert.match(townDailyEvents.find(c=>c.name==='Killer on the Loose').effect,/2D6/);
  assert.equal(worldTag('Targa Plateau'),'Targa');
  assert.equal(worldTag('Caverns of Cynder'),'Cynder');
  const added=withScans([{name:'Bugle',value:300}],[{name:'Bugle',value:300},{name:'Bugle',value:1600}]);
  assert.equal(added.length,2);
  assert.deepEqual(MAP_DECKS['Targa Plateau'].filter(c=>c.copies===2).map(c=>c.name),['A Frozen Path','An Ancient Street']);
  assert.deepEqual(MAP_DECKS['Derelict Ship'].filter(c=>c.copies===2).map(c=>c.name),['A Hydroponic Garden','A Habitat Ring']);
  assert.equal(withScans(MAP_DECKS.Jargono,[{name:'t junction passage'}]).length,18);
  assert.ok(printedReference.some(d=>d.entries.some(e=>e.item==='Cleansing Fire')));
});
test('Jargono Bow replaces the shield and keeps its printed attack profile',()=>{
  const hero={heroClass:'Jargono Native',stats:{'Ranged To-Hit':'4+'},selectedClassCard:HERO_CLASS_CARDS['Jargono Native'].classCards.find(c=>c.id==='treetop_hunter')};
  Object.assign(hero,grantStartingGear(hero));
  const attacks=getAttackOptions(hero).filter(o=>o.type==='ranged');
  assert.equal(attacks.length,1);
  const [p]=attacks[0].parts;
  assert.deepEqual([p.range,p.dice,p.critOn,p.damageDie],[7,1,5,8]);
  assert.deepEqual(grantStartingGear(hero).inventory.map(i=>i.name),['Dark Stone Blade']);
});
