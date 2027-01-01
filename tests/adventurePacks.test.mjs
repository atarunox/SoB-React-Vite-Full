import test from 'node:test';
import assert from 'node:assert/strict';
import {existsSync} from 'node:fs';
import {HERO_CLASS_CARDS} from '../src/data/heroClassCards.js';
import {newHeroBase,printedHero} from '../src/utils/heroCard.js';
import {personalDeck} from '../src/data/items/personalDecks.js';
import {grantStartingGear,startingGearFor} from '../src/data/items/startingGear.js';
import {getAttackOptions} from '../src/utils/attackOptions.js';
import {heroPool} from '../src/utils/heroPools.js';
import {pages,drawTwo,patrons,gifts,enemyPages,packName,campClass} from '../src/data/packPages.js';
import {campOf} from '../src/utils/camp.js';
import {packUpgrade} from '../src/utils/packUpgrade.js';
import {deckOf,owedDraws} from '../src/utils/heroDecks.js';
import {ownedItemsPatch} from '../src/utils/ownedItems.js';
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
    const hero=make('Trederran - '+role,-1);
    assert.equal(heroPool(hero).max,max);
    assert.equal(HERO_CLASS_CARDS[hero.heroClass].factions.length,6);
    assert.ok(startingGearFor(hero).cards.every(c=>!c.needsCard));
  }
});
test('preview saves keep physical Gifts and completed choices without repeating a draw',()=>{
  assert.equal(new Set(drawTwo(patrons,()=>0)).size,2);
  for(const [index,choice] of patrons.entries()) for(let i=0;i<6;i++){
    const hero={heroClass:'GreekChampion',pack:{choice,other:'Circe',hand:[i]}};
    Object.assign(hero,packUpgrade(hero));
    assert.equal(deckOf(hero)[2]?.name,gifts[index][i].replace('Water’s',"Kraken's"));
    assert.equal(owedDraws(hero).length,0);
    assert.equal(packUpgrade(hero),null);
  }
  const knight={heroClass:'QuestingKnight',pack:{choice:'Blue Knight',other:'Crusade',markers:3}};
  const patch=packUpgrade(knight);
  assert.equal(patch.deckCards[1].marks,3);
  assert.equal(packUpgrade({...knight,deckCards:patch.deckCards}),null);
  assert.equal(packName('GreekChampion'),'Greek Champion');
  assert.ok(campClass('Trederran-Sergeant'));
  assert.deepEqual(enemyPages('Dread Inquisitors'),[50,51]);
});
test('preview equipment keeps its identity while gaining a printed weapon profile',()=>{
  const item={id:'starter_t_16_field_pistol::test',name:'T-16 Field Pistol',needsCard:true,upgrades:[{name:'scope'}]};
  const next=ownedItemsPatch({inventory:[item]});
  assert.equal(next.inventory[0].cardId,'strike_t_16_field_pistol');
  assert.equal(next.inventory[0].id,item.id);
  assert.deepEqual(next.inventory[0].upgrades,item.upgrades);
  assert.equal(ownedItemsPatch(next),null);
});
test('a shared Camp supersedes preview visits and the old event',()=>{
  const old={overland:{camp:{night:2,event:36,visits:{A:'Field Hospital'}}}};
  const c=campOf(old);
  assert.deepEqual([c.stay.phase,c.stay.track,c.stay.event,c.stay.visits.A],['visit',2,36,'fieldHospital']);
  assert.equal(campOf({...old,camp:{stay:{phase:'over'}}}).stay.phase,'over');
});
test('Each printed mission links to its matching bundled page',()=>{
  assert.equal(pages.length,260);
  for(const p of pages) assert.ok(existsSync('public/assets/images/adventure-packs/'+p.number+'.jpg'));
  const printed = MISSIONS.filter(m => m.page);
  assert.equal(printed.length,32);
  const normalize = s => s.replaceAll('’',"'");
  for (const m of printed) assert.ok(normalize(pages[m.page-1].title).includes(normalize(m.name)),m.name);
});

test('preview Strike factions convert once and leave Veterans unchanged',()=>{
  const selectedFaction={id:'royal_foundry',name:'Royal Foundry'};
  const hero={heroClass:'Trederran-Engineer',selectedFaction};
  const patch=packUpgrade(hero);
  assert.equal(patch.selectedFaction.id,'strike_royal_foundry');
  assert.equal(packUpgrade({...hero,...patch}),null);
  assert.equal(packUpgrade({...hero,heroClass:'TrederranVeteran'}),null);
});
