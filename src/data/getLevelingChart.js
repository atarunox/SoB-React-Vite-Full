// src/data/getLevelingChart.js
import bandido from './levelingCharts/bandidoLevelingChart.js';
import darkstoneshaman from './levelingCharts/darkstoneshamanLevelingChart.js';
import gunslinger from './levelingCharts/gunslingerLevelingChart.js';
import outlaw from './levelingCharts/outlawLevelingChart.js';
import saloongirl from './levelingCharts/saloongirlLevelingChart.js';
import trederranveteran from './levelingCharts/trederranveteranLevelingChart.js';
import wanderingsamurai from './levelingCharts/wanderingsamuraiLevelingChart.js';
import orphan from './levelingCharts/orphanLevelingChart.js';
import usmarshall from './levelingCharts/usmarshallLevelingChart.js';
import jargononative from './levelingCharts/jargononativeLevelingChart.js';
import cowboy from './levelingCharts/cowboyLevelingChart.js';
import drifter from './levelingCharts/drifterLevelingChart.js';
import frontierdoc from './levelingCharts/frontierdocLevelingChart.js';
import gambler from './levelingCharts/gamblerLevelingChart.js';
import indianscout from './levelingCharts/indianscoutLevelingChart.js';
import prospector from './levelingCharts/prospectorLevelingChart.js';
import assassin from './levelingCharts/assassinLevelingChart.js';
import daimyo from './levelingCharts/daimyoLevelingChart.js';
import samuraiwarrior from './levelingCharts/samuraiwarriorLevelingChart.js';
import sorcerer from './levelingCharts/sorcererLevelingChart.js';
import strikeTeam from './levelingCharts/strikeTeamLevelingChart.js';
import sumo from './levelingCharts/sumoLevelingChart.js';
import viking from './levelingCharts/vikingLevelingChart.js';
import conquistador from './levelingCharts/conquistadorLevelingChart.js';
import jaguarwarrior from './levelingCharts/jaguarwarriorLevelingChart.js';
import greekchampion from './levelingCharts/greekchampionLevelingChart.js';
import questingknight from './levelingCharts/questingknightLevelingChart.js';
import travelingmonk from './levelingCharts/travelingmonkLevelingChart.js';
import soldier from './levelingCharts/soldierLevelingChart.js';
import geisha from './levelingCharts/geishaLevelingChart.js';
import kitsune from './levelingCharts/kitsuneLevelingChart.js';
import enforcer from './levelingCharts/enforcerLevelingChart.js';
import lawman from './levelingCharts/lawmanLevelingChart.js';
import preacher from './levelingCharts/preacherLevelingChart.js';
import rancher from './levelingCharts/rancherLevelingChart.js';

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
  Soldier: soldier,
  Geisha: geisha,
  Kitsune: kitsune,
  Enforcer: enforcer,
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
