// src/data/getLevelingChart.js
import bandido from './levelingCharts/bandidoLevelingChart';
import darkstoneshaman from './levelingCharts/darkstoneshamanLevelingChart';
import gunslinger from './levelingCharts/gunslingerLevelingChart';
import outlaw from './levelingCharts/outlawLevelingChart';
import saloongirl from './levelingCharts/saloongirlLevelingChart';
import trederranveteran from './levelingCharts/trederranveteranLevelingChart';
import wanderingsamurai from './levelingCharts/wanderingsamuraiLevelingChart';
import orphan from './levelingCharts/orphanLevelingChart';
import usmarshall from './levelingCharts/usmarshallLevelingChart';
import jargononative from './levelingCharts/jargononativeLevelingChart';
import cowboy from './levelingCharts/cowboyLevelingChart';
import drifter from './levelingCharts/drifterLevelingChart';
import frontierdoc from './levelingCharts/frontierdocLevelingChart';
import gambler from './levelingCharts/gamblerLevelingChart';
import indianscout from './levelingCharts/indianscoutLevelingChart';
import prospector from './levelingCharts/prospectorLevelingChart';
import assassin from './levelingCharts/assassinLevelingChart';
import daimyo from './levelingCharts/daimyoLevelingChart';
import samuraiwarrior from './levelingCharts/samuraiwarriorLevelingChart';
import sorcerer from './levelingCharts/sorcererLevelingChart';
import strikeTeam from './levelingCharts/strikeTeamLevelingChart';
import sumo from './levelingCharts/sumoLevelingChart';
import viking from './levelingCharts/vikingLevelingChart';
import conquistador from './levelingCharts/conquistadorLevelingChart';
import jaguarwarrior from './levelingCharts/jaguarwarriorLevelingChart';
import greekchampion from './levelingCharts/greekchampionLevelingChart';
import questingknight from './levelingCharts/questingknightLevelingChart';
import travelingmonk from './levelingCharts/travelingmonkLevelingChart';
import lawman from './levelingCharts/lawmanLevelingChart';
import preacher from './levelingCharts/preacherLevelingChart';
import rancher from './levelingCharts/rancherLevelingChart';

const baseMap = {
  Bandido: bandido,
  DarkStoneShaman: darkstoneshaman,
  Gunslinger: gunslinger,
  Outlaw: outlaw,
  SaloonGirl: saloongirl,
  TrederranVeteran: trederranveteran,
  WanderingSamurai: wanderingsamurai,
  Assassin: assassin,
  Daimyo: daimyo,
  SamuraiWarrior: samuraiwarrior,
  Sorcerer: sorcerer,
  Sumo: sumo,
  'Trederran-Sergeant': strikeTeam,
  'Trederran-Engineer': strikeTeam,
  'Trederran-Legionnaire': strikeTeam,
  'Trederran-Specialist': strikeTeam,
  GreekChampion: greekchampion,
  JaguarWarrior: jaguarwarrior,
  'Viking-Raider': viking,
  'Viking-Jarl': viking,
  'Viking-Huscarl': viking,
  'Viking-Berserker': viking,
  'Conquistador-Explorer': conquistador,
  'Conquistador-ElCapitan': conquistador,
  'Conquistador-Soldier': conquistador,
  'Conquistador-Duelist': conquistador,
  QuestingKnight: questingknight,
  TravelingMonk: travelingmonk,
  Lawman: lawman,
  Preacher: preacher,
  Rancher: rancher,
  Orphan: orphan,
  USMarshall: usmarshall,
  JargonoNative: jargononative,
  Cowboy: cowboy,
  Drifter: drifter,
  FrontierDoc: frontierdoc,
  Gambler: gambler,
  IndianScout: indianscout,
  Prospector: prospector,
};

const aliases = {
  Sorceress: 'Sorcerer',
  TravellingMonk: 'TravelingMonk',
  LawMan: 'Lawman',
  Bandida: 'Bandido',
  USMarshal: 'USMarshall',
  'US Marshal': 'USMarshall',
  'US Marshall': 'USMarshall',
};

function resolveClassKey(heroClass = '') {
  const noSpace = String(heroClass).replace(/\s+/g, '');
  return aliases[heroClass] || aliases[noSpace] || noSpace;
}

export default function getLevelingChart(heroClass) {
  const key = resolveClassKey(heroClass);
  const chart = baseMap[key];
  const levels = chart?.levelChart ?? chart;
  // No printed chart yet: the player types the rewards.
  return levels && !Array.isArray(levels) ? levels : {};
}
