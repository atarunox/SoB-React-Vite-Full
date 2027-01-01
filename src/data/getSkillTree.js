// src/data/getSkillTree.js
import skillTree_Bandido from './skillTrees/skillTree_Bandido.js';
import skillTree_Cowboy from './skillTrees/skillTree_Cowboy.js';
import skillTree_Drifter from './skillTrees/skillTree_Drifter.js';
import skillTree_DarkStoneShaman from './skillTrees/skillTree_DarkStoneShaman.js';
import skillTree_JargonoNative from './skillTrees/skillTree_JargonoNative.js';
import skillTree_TrederranVeteran from './skillTrees/skillTree_TrederranVeteran.js';
import skillTree_Outlaw from './skillTrees/skillTree_Outlaw.js';
import skillTree_Prospector from './skillTrees/skillTree_Prospector.js';
import skillTree_SaloonGirl from './skillTrees/skillTree_SaloonGirl.js';
import skillTree_USMarshall from './skillTrees/skillTree_USMarshall.js';
import skillTree_Gunslinger from './skillTrees/skillTree_Gunslinger.js';
import skillTree_Gambler from './skillTrees/skillTree_Gambler.js';
import skillTree_FrontierDoc from './skillTrees/skillTree_FrontierDoc.js';
import skillTree_IndianScout from './skillTrees/skillTree_IndianScout.js';
import skillTree_Orphan from './skillTrees/skillTree_Orphan.js';
import skillTree_WanderingSamurai from './skillTrees/skillTree_WanderingSamurai.js';
import skillTree_Assassin from './skillTrees/skillTree_Assassin.js';
import skillTree_Daimyo from './skillTrees/skillTree_Daimyo.js';
import skillTree_SamuraiWarrior from './skillTrees/skillTree_SamuraiWarrior.js';
import skillTree_Sorcerer from './skillTrees/skillTree_Sorcerer.js';
import skillTree_StrikeTeam from './skillTrees/skillTree_StrikeTeam.js';
import skillTree_Sumo from './skillTrees/skillTree_Sumo.js';
import skillTree_Viking from './skillTrees/skillTree_Viking.js';
import skillTree_Conquistador from './skillTrees/skillTree_Conquistador.js';
import skillTree_JaguarWarrior from './skillTrees/skillTree_JaguarWarrior.js';
import skillTree_GreekChampion from './skillTrees/skillTree_GreekChampion.js';
import skillTree_QuestingKnight from './skillTrees/skillTree_QuestingKnight.js';
import skillTree_TravelingMonk from './skillTrees/skillTree_TravelingMonk.js';
import skillTree_Soldier from './skillTrees/skillTree_Soldier.js';
import skillTree_Geisha from './skillTrees/skillTree_Geisha.js';
import skillTree_Kitsune from './skillTrees/skillTree_Kitsune.js';
import skillTree_Enforcer from './skillTrees/skillTree_Enforcer.js';
import skillTree_Lawman from './skillTrees/skillTree_Lawman.js';
import skillTree_Preacher from './skillTrees/skillTree_Preacher.js';
import skillTree_Rancher from './skillTrees/skillTree_Rancher.js';

function swap(tree, from, to) { return tree.map((row) => row.map((s) => (s.bonus?.includes(from) ? { ...s, bonus: s.bonus.replace(from, to) } : s))); }

const baseMap = {
  Bandido: skillTree_Bandido,
  Cowboy: skillTree_Cowboy,
  Drifter: skillTree_Drifter,
  DarkStoneShaman: skillTree_DarkStoneShaman,
  JargonoNative: skillTree_JargonoNative,
  TrederranVeteran: skillTree_TrederranVeteran,
  Outlaw: skillTree_Outlaw,
  Prospector: skillTree_Prospector,
  SaloonGirl: skillTree_SaloonGirl,
  USMarshall: skillTree_USMarshall,
  Gunslinger: skillTree_Gunslinger,
  Gambler: skillTree_Gambler,
  FrontierDoc: skillTree_FrontierDoc,
  IndianScout: skillTree_IndianScout,
  Orphan: skillTree_Orphan,
  WanderingSamurai: skillTree_WanderingSamurai,
  Assassin: skillTree_Assassin,
  Daimyo: skillTree_Daimyo,
  SamuraiWarrior: skillTree_SamuraiWarrior,
  Sorcerer: skillTree_Sorcerer,
  Sumo: skillTree_Sumo,
  Soldier: skillTree_Soldier,
  Geisha: skillTree_Geisha,
  Kitsune: skillTree_Kitsune,
  Enforcer: skillTree_Enforcer,
  'Trederran-Sergeant': skillTree_StrikeTeam,
  'Trederran-Engineer': skillTree_StrikeTeam,
  'Trederran-Legionnaire': skillTree_StrikeTeam,
  'Trederran-Specialist': skillTree_StrikeTeam,
  GreekChampion: skillTree_GreekChampion,
  JaguarWarrior: skillTree_JaguarWarrior,
  'Viking-Raider': skillTree_Viking,
  'Viking-Jarl': skillTree_Viking,
  // Printed on the same chart: a Huscarl shoots better, a Berserker and a Duelist worse.
  'Viking-Huscarl': swap(skillTree_Viking, 'Ranged To Hit 4+', 'Ranged To Hit 3+'),
  'Viking-Berserker': swap(skillTree_Viking, 'Melee To Hit 3+', 'Melee To Hit 4+'),
  'Conquistador-Explorer': skillTree_Conquistador,
  'Conquistador-ElCapitan': skillTree_Conquistador,
  'Conquistador-Soldier': skillTree_Conquistador,
  'Conquistador-Duelist': swap(skillTree_Conquistador, 'Ranged To Hit 3+', 'Ranged To Hit 4+'),
  QuestingKnight: skillTree_QuestingKnight,
  TravelingMonk: skillTree_TravelingMonk,
  Lawman: skillTree_Lawman,
  Preacher: skillTree_Preacher,
  Rancher: skillTree_Rancher,
};

// Map common variants → canonical keys used above
const aliases = {
  Bandida: 'Bandido',
  Sorceress: 'Sorcerer',
  TravellingMonk: 'TravelingMonk',
  LawMan: 'Lawman',
  USMarshal: 'USMarshall',   // no “second l” in your heroClass string
  'US Marshal': 'USMarshall',
  'US Marshall': 'USMarshall',
};

function resolveClassKey(heroClass = '') {
  const noSpace = String(heroClass).replace(/\s+/g, '');
  return aliases[heroClass] || aliases[noSpace] || noSpace;
}

export default function getSkillTree(heroClass) {
  const key = resolveClassKey(heroClass);
  return baseMap[key] || [];
}
