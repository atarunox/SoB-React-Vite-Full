// Cross-catalog safety checks. Printed rule expectations live in the individual rule tests.
import test from 'node:test';
import assert from 'node:assert/strict';
import {CLASSIC_HEROES} from '../src/data/classicHeroes.js';
import {FORTRESS_HEROES} from '../src/data/fortressHeroes.js';
import {ADVENTURE_HEROES} from '../src/data/adventureHeroes.js';
import {HERO_CLASS_CARDS} from '../src/data/heroClassCards.js';
import {newHeroBase} from '../src/utils/heroCard.js';
import {grantStartingGear} from '../src/data/items/startingGear.js';
import {withVitals} from '../src/utils/heroVitals.js';
import {applyConditionMax} from '../src/utils/heroConditions.js';
import {calculateCurrentStats} from '../src/utils/calculateStats.js';
import {getAttackOptions} from '../src/utils/attackOptions.js';
import {planCard,cardChoices} from '../src/utils/cardPlan.js';
import {runPlan} from '../src/utils/runPlan.js';
import {ENCOUNTER_DECKS} from '../src/data/encounters/index.js';
import {combatPool,blindMaster,isDice} from '../src/utils/enemyAttack.js';
import {officialEnemies} from '../src/data/enemyCards/officialEnemies.js';
import {normalizeEnemyData} from '../src/utils/enemyUtils.js';
import {attackProfile} from '../src/utils/battle.mjs';
import {resolveFullEnemyAttack} from '../src/utils/combatResolution.js';
import {enemyMechanics} from '../src/utils/enemyMechanics.js';

test('starting gear, displayed pools and attack options agree across printed hero sheets',()=>{
  for(const [name,card] of Object.entries({...CLASSIC_HEROES,...FORTRESS_HEROES,...ADVENTURE_HEROES})){
    for(const choice of [null,...(HERO_CLASS_CARDS[name]?.classCards||[])]){
      const raw={...newHeroBase(card,choice),heroClass:name,id:'h',name,selectedClassCard:choice};
      const hero=withVitals(applyConditionMax({},{...raw,...grantStartingGear(raw),gearPools:{Health:0,Sanity:0}}));
      const {stats}=calculateCurrentStats(hero);
      assert.ok(getAttackOptions(hero,null).length,name);
      assert.ok(hero.currentHealth>0 && hero.currentSanity>0,name);
      assert.deepEqual([hero.maxHealth,hero.maxSanity],[stats.Health,stats.Sanity],name);
    }
  }
});

test('encounter branches with low and high dice return finite hero changes',async()=>{
  for(const deck of Object.values(ENCOUNTER_DECKS))for(const card of deck){
    const choices=cardChoices(card);
    for(const choice of choices.length?choices.keys():[null])for(const die of [1,6]){
      const plan=planCard(card,{choice,die});
      if(!plan.steps.length)continue;
      let calls=0;
      const roll=async(n,s)=>{
        assert.ok(++calls<=250,card.name+' did not finish');
        return Array(n).fill(Math.min(die,s||6));
      };
      const ui={roll,peril:()=>3,promptChoice:async()=>1,choose:async()=>0};
      const heroes=['a','b'].map(id=>({id,name:id,health:13,sanity:8,level:1,currentGrit:0,gear:{},xp:0,inventory:[],
        stats:{Strength:2,Agility:3,Cunning:3,Lore:3,Luck:2,Spirit:3,Willpower:'5+',Defense:'4+'}}));
      const picks=Object.fromEntries(plan.asks.map(a=>[a.id,a.type==='target'?'each':a.type==='heroes'?['a','b']:'a']));
      const result=await runPlan({plan,heroes,ui,picks,random:()=>0,board:{depth:3,darkness:9,dread:1,blood:1}});
      for(const patch of result.patches)for(const [key,value] of Object.entries(patch)){
        if(typeof value!=='number')continue;
        assert.ok(Number.isFinite(value),card.name+' '+key);
        if(key.startsWith('current'))assert.ok(value>=0,card.name+' '+key);
      }
    }
  }
});

test('normal and brutal attacks resolve at one and six heroes or explicitly require the table',async()=>{
  const manual=new Set(['MkIIs Scout Tank','Dark Stone Brutes','Hell Cannon','Trun Gladiators','Wasteland Scavengers','Wasteland Scavenger Heavy']);
  for(const enemy of officialEnemies)for(const brutal of [false,true])for(const size of [1,6]){
    const stats=normalizeEnemyData(enemy,brutal,size);
    const mechanics=enemyMechanics(stats);
    for(const type of ['melee','ranged']){
      const profile=attackProfile(stats,type);
      if(!profile.toHit)continue;
      const combat=combatPool(profile.shots??profile.combat??stats.combat,stats.abilities,size,2,4);
      const damage=profile.damage??stats.damage;
      if(!isDice(combat) && !(combat>=1 && combat<=30)){
        assert.ok(manual.has(enemy.name),enemy.name+' needs a Combat value');
        continue;
      }
      assert.ok(parseInt(profile.toHit,10)||blindMaster(stats.abilities),enemy.name);
      assert.ok(damage!=null,enemy.name);
      const attack={combat,damage,type,name:enemy.name,toHit:profile.toHit,abilities:stats.abilities,mechanics,die:mechanics.toHitDie[type],brutal};
      const ui={roll:(n,s,label)=>Array(n).fill(label.startsWith('Enemy Attack')?s:1),
        nameFace:()=>2,krakenMarker:()=>'Bite',peril:()=>4,promptChoice:()=>1};
      const result=await resolveFullEnemyAttack({hero:{health:13,sanity:8,currentGrit:0},heroId:'a',attack,ui,
        getStat:(_,k)=>k==='Willpower'?'5+':k==='Defense'?'4+':'-'});
      assert.ok(Number.isFinite(result.physicalWounds+result.sanityWounds),enemy.name);
      assert.doesNotMatch(result.log.join(),/NaN/,enemy.name);
    }
  }
});
