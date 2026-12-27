import test from 'node:test';
import assert from 'node:assert/strict';
import {createServer} from 'vite';
import fs from 'node:fs';
import {enemyMechanics} from '../src/utils/enemyMechanics.js';

let server, find;
test.before(async () => {
  server = await createServer({configFile:false, envFile:false, logLevel:'silent',
    server:{middlewareMode:true, hmr:false, watch:null}, optimizeDeps:{noDiscovery:true}});
  const {ENEMY_CARDS} = await server.ssrLoadModule('/src/data/enemyCards/index.js');
  const {normalizeEnemyData} = await server.ssrLoadModule('/src/utils/enemyUtils.js');
  // Made-up enemies the app used to list. Kept here because their wording exercises the text reader.
  const samples = JSON.parse(fs.readFileSync(new URL('./fixtures/sampleEnemies.json', import.meta.url)));
  const all = [...Object.values(ENEMY_CARDS).flat(), ...samples];
  find = (name, brutal = false) => {
    const card = all.find(e => e.name === name);
    assert.ok(card, name);
    return enemyMechanics({...normalizeEnemyData(card, brutal, 4), name, brutal});
  };
});
test.after(() => server.close());
const bare = list => list.map(({text, ...rest}) => rest);
const one = (text, extra) => enemyMechanics({abilities:[text], ...extra});

test('healing: plain numbers, dice, wording without the word Regeneration', () => {
  const heal = (...a) => { const {text, ...r} = find(...a).regeneration; return r; };
  assert.deepEqual(heal('Trolls'), {amount:3, at:'turnStart'});
  assert.deepEqual(heal('Dark Stone Hydra'), {amount:'D6', at:'turnStart', fewHeroes:'D3'});
  assert.deepEqual(heal('Cave Trolls'), {amount:'D3', at:'enemyTurnEnd'});
  assert.deepEqual(heal('Dire Werewolf'), {amount:1, at:'enemyTurnStart', stoppedBySilver:true});
  assert.deepEqual(heal('Targa Constructs'), {amount:2, at:'enemyTurnStart'});
  // Heals another model, heals by terrain, or heals on a chart roll.
  for (const name of ['Nerve Clusters','Lava Men','Harbinger','Hungry Dead']) assert.equal(find(name).regeneration, null, name);
});

test('automatic Horror Hits: reach, timing and two effects on one line', () => {
  assert.deepEqual(bare(find('Undead Outlaws', true).horror), [
    {hits:1, sanity:1, range:'tile', when:'heroStart'}, {hits:2, sanity:1, range:'adjacent', when:'heroStart'}]);
  assert.deepEqual(bare(find('Harbinger', true).horror), [{hits:4, sanity:1, range:'tileOrNext', when:'heroStart'}]);
  assert.deepEqual(bare(find('Vampire Lord').horror), [{hits:2, sanity:2, range:'tile', when:'heroStart'}]);
  assert.deepEqual(bare(find('Mutant Brute').horror), [{hits:2, sanity:1, range:3, when:'fight'}]);
  assert.deepEqual(bare(find('Cryo-Beasts').horror), [{hits:2, sanity:1, range:'all', when:'fight'}]);
  assert.deepEqual(bare(find('Bog Zombies').horror), [], '"Fearless Dead" is an immunity');
  assert.equal(find('HellBats', true).horrorSanity, 2);
});

test('an Elite ability replaces the printed Terror instead of adding to it', () => {
  const {horror} = enemyMechanics({abilities:['Terror (2) – A Hero starting their Activation on the same Map Tile automatically takes 2 Horror Hits.',
    {roll:3, text:'Gibbering Nightmare – Terror (2) is replaced with: Unspeakable Terror (2) - Any Hero starting on the same or adjacent Map Tile automatically takes 2 Horror Hits.'}]});
  assert.deepEqual(bare(horror), [{hits:2, sanity:1, range:'tileOrNext', when:'heroStart'}]);
});

test('To Hit rolls that do more', () => {
  const roll = (...a) => bare(find(...a).rolls);
  assert.deepEqual(roll('Tentacles'), [{on:6, attack:'any', ignores:['defense']}]);
  assert.deepEqual(roll('Stranglers'), [{on:6, attack:'any', hits:3}]);
  assert.deepEqual(roll('Rock Elementals'), [{on:5, attack:'any', ignores:['armor']}]);
  assert.deepEqual(roll('Lava Men', true), [{on:6, attack:'any', marker:{type:'fire', count:'D3'}}]);
  assert.deepEqual(roll('Trun Gladiators'), [{on:6, attack:'any', double:true, heroDefense:-1}]);
  assert.deepEqual(roll('Viking Raiding Party'), [{on:6, attack:'any', damageDie:'Peril', heal:2}]);
  assert.deepEqual(roll('Serpent Warriors'), [{on:6, attack:'any', extraWounds:{count:1, ignores:['armor']}}]);
  assert.deepEqual(roll('Swamp Stingers'), [{on:6, attack:'melee', ignores:['armor'], marker:{type:'potentPoison', count:1}, needsWound:true}]);
  assert.deepEqual([roll('Outlaw')[0].on, roll('Outlaw', true)[0].on], [6, 5]);
});

test('text the fields cannot cover is flagged, never dropped', () => {
  for (const name of ['Feral Vampires','Guardian','Targa Librarian','Gastric Horror','Lava Serpents','Hell Bear'])
    assert.equal(find(name).rolls[0].alsoRead, true, name);
  assert.equal(find('Targa Librarian').rolls[0].damage, undefined, '+1 for each Archive marker is not a flat +1');
});

test('Hero rolls, re-rolls and jams are not enemy triggers', () => {
  for (const name of ['Ghost Warriors','Razorback Mountain Beasts','Corrupted Crew','Coffin Breakers','Gremians'])
    assert.deepEqual(find(name).rolls, [], name);
});

test('effects on any Hit or Wound', () => {
  const hit = (...a) => bare(find(...a).onHit);
  assert.deepEqual(hit('Necronauts', true), [{attack:'any', horrorHits:2}]);
  assert.deepEqual(hit('Void Spiders', true), [{attack:'melee', needsWound:true, marker:{type:'voidVenom', count:1}}]);
  assert.deepEqual(hit('Wasteland Warlord'), [{attack:'melee', needsWound:true, marker:{type:'bleeding', count:1}, test:{stat:'Agility', target:5}}]);
  assert.deepEqual(bare(one('Poisoned Weapons – Any Hero that takes one or more Wounds from Serpentmen Warrior Attacks during the turn also gains a Poison marker.').onHit),
    [{attack:'any', needsWound:true, oncePerTurn:true, marker:{type:'poison', count:1}}]);
});

test('D8 attacks, deaths and reinforcements', () => {
  assert.deepEqual(find('Magma Giant').toHitDie, {melee:8, ranged:8});
  assert.deepEqual(find('The Lost Marshals').toHitDie, {melee:6, ranged:8});
  assert.deepEqual(find('Croxin Beast').toHitDie, {melee:6, ranged:6}, 'only its extra tail attack uses the D8');
  assert.equal(find('Alien Drones').onDeath.length, 1);
  assert.deepEqual(bare(find('Egg Sacks', true).reinforcements), [{name:'Void Spider', dice:3, on:4}]);
  assert.deepEqual(bare(find('Void Hive', true).reinforcements), [{name:'Void Swarm', dice:2, on:3}]);
});

test("a card's own mechanics win", () => {
  assert.equal(one('Regeneration (2) – Heals 2 Wounds at the start of each turn.', {mechanics:{regeneration:null}}).regeneration, null);
});

test('a defended Necronaut hit still triggers Nightmarish exactly once', async () => {
  const {resolveFullEnemyAttack} = await server.ssrLoadModule('/src/utils/combatResolution.js');
  for (const brutal of [false, true]) {
    const saves = [];
    const result = await resolveFullEnemyAttack({
      hero:{currentHealth:10, currentSanity:10, currentGrit:0},
      attack:{name:'Necronauts', brutal, mechanics:find('Necronauts', brutal),
        type:'melee', combat:1, toHit:4, damage:1, die:6},
      getStat:(_,key)=>({Willpower:'5+',Defense:'4+'})[key],
      ui:{roll(count, sides, label) {
        if (/Willpower/.test(label)) { saves.push(count); return Array(count).fill(1); }
        return Array(count).fill(6);
      }},
    });
    assert.deepEqual(saves,[brutal ? 2 : 1]);
    assert.equal(result.physicalWounds,0);
    assert.equal(result.sanityWounds,brutal ? 2 : 1);
  }
});
