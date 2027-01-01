import PackPages from '../PackPages';

import {campaignStorage} from '../../utils/campaignStorage.js';
import './Town.css';
import { useTownPrompt } from './TownPrompt';
import TownEvents from './TownEvents';
import CampTab from './CampTab';
import TownTypeGoods from './TownTypeGoods';
import { TOWN_KINDS, townKind, townRules } from '../../utils/townTypes';
import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  loadTownState,
  isHeroEjected,
  saveTownState,
  eventFlags,
  isLocationDestroyed,
  isDebugMode,
  resetAllLocationEvents,
  resetVisitsForToday,
} from '../../utils/townState';
import { usePosse } from '../../context/PosseContext';
import { calculateCurrentStats } from '../../utils/calculateStats';
import { useHouseRules } from '../../utils/houseRules';
import { shopDataById, BLASTED_WASTES_TOWN_IDS, FEUDAL_VILLAGE_IDS, FRONTIER_TOWN_IDS } from '../../data/shopDataByID';
import { useWorld } from '../../context/WorldContext';
import { otherWorldArtifacts } from '../../data/items/otherWorldArtifacts.js';
import { tabsByShop } from '../../data/townLocations/tabsByShop.js';
import { forIdol } from '../../data/townLocations/BlastedWastesTown/Temple/templeItems.js';
import { templeIdols } from '../../data/townLocations/BlastedWastesTown/Temple/templeIdols.js';
import { useAdventure } from '../../context/AdventureContext';
import { gateTest, gateTestStamp } from '../../utils/locationHandlers/frontierOutpostHandler';
import { dailyRules } from '../../utils/dailyEvents';
import { makeLocEventCtx } from '../../utils/locationEventContext';
// 🔧 FIXED PATH: now points into FrontierTown/Church
import { applyChurchRitual } from '../../data/townLocations/FrontierTown/Church/churchRituals.js';

import BlackMarketPanel from './BlackMarketPanel';
import { addKeyword, hasKeyword, removeKeyword } from '../../utils/keywords';

// --- Service Executors ---
import { performSaloonService } from '../../utils/locationHandlers/saloonServices.js';
import { RichText } from '../../utils/richText.jsx';
import { listedPrice, matchesOffer, ServiceResult } from './ShopMenu';
import { performGamblingHallService } from '../../utils/locationHandlers/gamblingHallServices.js';
import { performHexService } from '../../utils/locationHandlers/hexServices.js';
import { filterHexGear } from '../../utils/hexContent';
import { gearCards } from '../../data/items/gearCards';
import { performSheriffsOfficeService } from '../../utils/locationHandlers/sheriffsOfficeServices.js';
import { performMiningOperationService } from '../../utils/locationHandlers/miningOperationServices.js';

import {
  canUseTribalTent,
  normalizeINDIAN_TP_Item,
} from '../../utils/locationHandlers/indianTradingPostHandler';
import {
  performSpiritCleansing,
  performVisionQuest,
} from '../../utils/locationHandlers/indianTradingPostServices';

import { performOutpostBankService } from '../../utils/locationHandlers/frontierOutpostBankServices';
import { performOutpostTrainingService } from '../../utils/locationHandlers/frontierOutpostTrainingServices';
import { performFrontierOutpostBounty } from "../../utils/locationHandlers/frontierOutpostBountiesHandler";
import { offerGritReroll, rollPeril } from '../../utils/diceHelpers.js';



import {
  performStreetGambling,
  performBathHouse,
  performSellDarkStone,
} from '../../utils/locationHandlers/streetMarketServices';

import {
  ensureEventRolled as ensureLocEventRolled,
  getEventState as _getLocEventState,
  resolveEvent as resolveLocEvent,
  setEventRoll as setLocEventRoll,
  resetAllEvents as resetAllEngineEvents,
} from '../../utils/locationEventsEngine';

import {
  performBackAlleyDoc,
  performBlackMarketGoods,
  performDownDarkRoad,
  performBuyRoundOfShots,
  performBankHeist,
  performRustleCattle,
  performShadyContacts,
} from '../../utils/locationHandlers/smugglersDenServices';

import {
  performMqSurgeon,
  performMqProphet,
  performMqAid,
} from '../../utils/locationHandlers/mutantQuarterServices';

import {
  performSurgery,
  performTreatCorruption,
  performInjectionPurchase,
  performDocItemPurchase,
} from '../../utils/locationHandlers/docsOfficeServices';

// UI pieces
import TownEventCard from './TownEventCard';
import RareFindPanel from './RareFindPanel';
import BlacksmithUpgradeReward from '../BlacksmithUpgradeReward';
import { cardIdOf, newItem } from '../../utils/items.js';
import { heroPrice, isDead, revivePatch, skillTest, visitBlock } from '../../utils/heroConditions';
import { onlyBlock, performVillageService, villagePrice } from '../../utils/locationHandlers/feudalVillage.js';
import { villageContext } from '../../utils/locationHandlers/feudalVillageHandler.js';
import { useDeckRegistry } from '../../context/DeckRegistryContext';
import { performWastesService } from '../../utils/locationHandlers/blastedWastesServices.js';
import { drawWorldCardAndArtifact } from '../../utils/locationHandlers/worldCardDraw.js';
import { sameTown, shopPurchase } from '../../utils/inventoryExchange';
import { sameSavedValue } from '../../utils/sameSavedValue';
import { limitKey as serviceLimitKey, serviceLimit } from '../../utils/serviceLimits.js';
import { getConditionRules } from '../../utils/conditionRules';
import { FREE_ATTACK_UPGRADE } from '../../utils/locationHandlers/blacksmithHandler';

// icons / helpers
import {
  labelForCategory,
  buildCategoriesForShop,
  isInjection,
  isRitualService,
  isBanishCorruptionService,
  isResurrectionService,
  isTokenPurchase,
  tokenGrant,
  willExceedCarryLikeGearTab,
  getCarryCapacityLikeGearTab,
  getTotalLoad,
  getItemWeight,
  getCost,
  normalizeCostObject,

  deriveHandsRequired,
  ASSETS,
  IconRowComposite,
  IconRowRepeat,
  getInjuryList,
  getMutationList,
  nextSideBag,
} from './townTabHelpers';

// Apply shopMods (priceDelta / saleActive) to a cost object for any location
// ---- Town Status Tracker (visible banner for active town flags) ----
function TownStatusTracker({ state }) {
  if (!state) return null;

  const track = state.darknessTrack || 1;
  const max = state.darknessMax || 6;
  const endsToday = state.townStayEndsToday;
  const nextAdv = state.nextAdventure;
  const noGrit = state.globalRules?.noGritNextAdventure;
  const allWanted = state.globalRules?.allWantedThisStay;
  const hasAlerts = endsToday || nextAdv || noGrit || allWanted;

  // Darkness track pips
  const pips = [];
  for (let i = 1; i <= max; i++) {
    const isCurrent = i <= track;
    pips.push(
      <div
        key={i}
        className={`w-6 h-6 rounded border flex items-center justify-center text-xs font-bold ${
          i === track
            ? 'bg-purple-700 border-purple-900 text-white'
            : isCurrent
            ? 'bg-purple-200 border-purple-400 text-purple-700'
            : 'bg-gray-100 border-gray-300 text-gray-400'
        }`}
      >
        {i}
      </div>
    );
  }

  return (
    <div className="town-box town-status space-y-1.5">
      {/* Darkness / Town Event Track */}
      <div className="flex items-center gap-2 flex-wrap">
        <strong>Day {state.day || 1} · {state.townStayActive === false ? 'Stay ended' : 'Town event'}</strong>
        <div className="town-pips">{pips}</div>
        <span className="town-hint">D6 ≤ {track} triggers a Town Event
        </span>
      </div>

      {/* Active alerts */}
      {hasAlerts && (
        <div className="space-y-1">
          {endsToday && (
            <div className="text-xs font-bold text-red-700 bg-red-100 border border-red-300 rounded px-2 py-1">
              TOWN STAY ENDS TODAY — Heroes must leave at end of current day.
              {nextAdv === 'Town:Jailbreak' && ' Next Adventure: Jailbreak.'}
              {noGrit && ' All Heroes start next Adventure with NO Grit.'}
            </div>
          )}
          {!endsToday && noGrit && (
            <div className="text-xs font-bold text-red-700 bg-red-100 border border-red-300 rounded px-2 py-1">
              NO GRIT — All Heroes start next Adventure with 0 Grit.
            </div>
          )}
          {allWanted && (
            <div className="text-xs font-bold text-orange-700 bg-orange-100 border border-orange-300 rounded px-2 py-1">
              ALL HEROES WANTED — Until end of this Town Stay.
            </div>
          )}
        </div>
      )}


    </div>
  );
}

const SHOPS_WITH_PRICE_MODS = {
  generalStore:      { saleFloor: 25 },
  blacksmith:        { saleFloor: 10 },
  streetMarket:      { saleFloor: 25 },
  indianTradingPost: { saleFloor: 0 },
  smugglersDen:      { saleFloor: 0 },
};

function applyShopPriceMods(costRaw, townState, shopId) {
  const cfg = SHOPS_WITH_PRICE_MODS[shopId];
  if (!cfg) return costRaw;
  const mods = townState?.shopMods?.[shopId];
  if (!mods || (!mods.priceDelta && !mods.saleActive)) return costRaw;
  if (costRaw == null || typeof costRaw === 'string') return costRaw;
  const delta = Number(mods.priceDelta || 0);
  const floor = cfg.saleFloor || 0;
  if (typeof costRaw === 'number') {
    let g = costRaw + delta;
    if (floor > 0 && costRaw > 0) g = Math.max(floor, g);
    return Math.max(0, g);
  }
  if (typeof costRaw === 'object') {
    let g = Number(costRaw.gold || 0) + delta;
    if (floor > 0 && Number(costRaw.gold || 0) > 0) g = Math.max(floor, g);
    return { ...costRaw, gold: Math.max(0, g) };
  }
  return costRaw;
}

// --- Derived stat reader (uses calculateCurrentStats, with debug logs)
function getStatTotal(hero, statName) {
  if (!hero) return 0;
  const totals = calculateCurrentStats(hero);

  const fromTotals =
    totals?.[statName] ??
    totals?.stats?.[statName] ??
    totals?.derived?.[statName];

  const fromHero =
    hero?.[statName] ??
    hero?.stats?.[statName] ??
    hero?.derived?.[statName];

  const resolved = Number.isFinite(fromTotals)
    ? fromTotals
    : Number.isFinite(fromHero)
    ? fromHero
    : 0;

  try {
    console.log('[TownTab:getStat]', {
      heroId: hero.id || hero.localId,
      statName,
      fromTotals,
      fromHero,
      resolved,
    });
  } catch {}

  return resolved;
}
function withTotalStatsView(hero) {
  if (!hero) return hero;
  return {
    ...hero,
    Luck: getStatTotal(hero, 'Luck'),
    Cunning: getStatTotal(hero, 'Cunning'),
    Agility: getStatTotal(hero, 'Agility'),
    Lore: getStatTotal(hero, 'Lore'),
    Grit: getStatTotal(hero, 'Grit'),
  };
}

// --- text safety helper (prevents [object Object]) ---
const safeText = (v, fallback = '') => {
  if (v == null) return fallback;
  if (typeof v === 'string' || typeof v === 'number') return String(v);
  if (typeof v === 'object') {
    if (typeof v.text === 'string') return v.text;
    if (typeof v.label === 'string') return v.label;
    if (typeof v.name === 'string') return v.name;
  }
  try {
    return JSON.stringify(v);
  } catch {
    return fallback || String(v);
  }
};

// If staying at Camp, only these are available
const CAMP_SHOPS = ['campSite', 'villageCamp'];

// tiny helpers
const isObj = (v) => v && typeof v === 'object';
const getItemId = (item, idx = 0) => item?.id || item?.name || `item_${idx}`;

// Event read wrapper (engine is in-memory; takes a single shopId)
const getLocEventState = (shopId) => _getLocEventState(shopId);

// --- Frontier Outpost Dark Stone rate helpers ---
const getFoEvent = () => getLocEventState('frontierOutpost');
const foRateFromEvent = (ev) => {
  const roll = Number(ev?.roll);
  if (roll === 5) return 10; // D6 × $10
  if (roll === 9) return 50; // D6 × $50
  return 25; // default D6 × $25
};

// Per-hero Doc's Office modifiers (4–5 : outcome −1 min 0, 9–10 : outcome +1)
function getDocsOfficeModsForHero() {
  const rec = getLocEventState('docsOffice');
  const r = Number(rec?.roll);

  const mods = {
    costMult: 1,
    outcomeDelta: 0,
    outcomeFloor: null,
  };

  if (Number.isFinite(r)) {
    if (r >= 4 && r <= 5) {
      mods.outcomeDelta = -1;
      mods.outcomeFloor = 0; // "min 0"
    } else if (r >= 9 && r <= 10) {
      mods.outcomeDelta = +1;
    }
  }

  try {
    console.log('[DocsOffice Mods]', { roll: r, mods });
  } catch {}
  return mods;
}

/**
 * Frontier Outpost Trading Post UI:
 * Shows the artifact offer from stayMods.foWorldArtifactOffer (event #7)
 * and lets the currently active hero purchase it once.
 */
function FrontierOutpostArtifactOfferPanel({ townStateApi, posseApi, uiApi }) {
  // Require minimal APIs
  if (!townStateApi?.get || !posseApi) return null;

  const state = townStateApi.get() || {};
  const stayMods = state.stayMods || {};
  const offer = stayMods.foWorldArtifactOffer;

  // No offer or already purchased → nothing to render
  if (!offer || offer.purchasedBy) return null;

  // Resolve active hero
  const getActiveHeroId =
    posseApi.getActiveHeroId ||
    posseApi.getCurrentHeroId ||
    (() => null);

  const activeHeroId = getActiveHeroId();
  const hero = activeHeroId ? posseApi.getHero(activeHeroId) : null;

  // If we somehow have no hero, just don't show the panel – consistent with other TownTab bits
  if (!hero) return null;

  const heroId = hero.id || hero.localId;

  // Look up full artifact data so we can show stats (slot/weight/dark stone/value/effects)
  const artifactFromOffer = offer.artifact || null;
  const artifactFromData =
    !artifactFromOffer && offer.artifactId
      ? (otherWorldArtifacts || []).find((a) => a.id === offer.artifactId)
      : null;

  const baseArtifact = {
    id: offer.artifactId,
    name: offer.artifactName,
    world: offer.world,
    type: 'Artifact',
    source: 'Frontier Outpost – Trading Post',
  };

  const art = {
    ...baseArtifact,
    ...(artifactFromData || {}),
    ...(artifactFromOffer || {}),
  };

  const price = Number(offer.price || 0);
  const gold = Number(hero.gold || 0);
  const hasVisited = hero.chosenLocation === (offer.locationId || 'frontierOutpost');
  const canAfford = gold >= price;

  // Normalize some display fields
  const slotLabel = art.slot || 'Artifact (no gear slot)';
  const weight = Number.isFinite(art.weight) ? art.weight : null;
  const isDarkStone = !!art.darkStone;
  const baseValue = Number.isFinite(art.value) ? art.value : null;
  const upgradeSlots = Number.isFinite(art.upgradeSlots) ? art.upgradeSlots : 0;
  const hands = deriveHandsRequired(art);

  // Convert effects object (stat modifiers) into a list
  const statEffectEntries =
    art.effects && !Array.isArray(art.effects)
      ? Object.entries(art.effects).filter(
          ([, v]) => v !== null && v !== undefined && v !== 0
        )
      : [];

  // Combine any rules/effects text lines
  const rulesLines = [
    ...(Array.isArray(art.rules) ? art.rules : []),
    ...(Array.isArray(art.effects) ? art.effects : []),
  ].filter(Boolean);

  const tags = Array.isArray(art.tags) ? art.tags : [];

  const handleBuy = async () => {
    if (!heroId) return;

    if (!hasVisited) {
      if (uiApi?.toast) {
        uiApi.toast('Visit the Frontier Outpost before purchasing the Trading Post artifact.');
      } else if (typeof window !== 'undefined') {
        uiApi.notice('Visit the Frontier Outpost before purchasing this artifact.');
      }
      return;
    }

    if (!canAfford) {
      if (uiApi?.toast) {
        uiApi.toast('Not enough gold to purchase this artifact.');
      } else if (typeof window !== 'undefined') {
        uiApi.notice('Not enough gold to purchase this artifact.');
      }
      return;
    }

    // Build the item that will actually be stored in the hero inventory
    const artifactItem = {
      ...art,
      id: art.id || offer.artifactId || `fo_world_artifact_${Date.now()}`,
      name: art.name || offer.artifactName || 'OtherWorld Artifact',
      world: art.world || offer.world,
      type: art.type || 'Artifact',
      source: art.source || 'Frontier Outpost – Trading Post',
    };

    // 1) Pay and take the item in one save
    const bought = { ...newItem(artifactItem) };
    if (!await posseApi.buy(heroId, { gold: price }, h=>({inventory:[...(h.inventory || []),bought]}),
      {once:true,key:'frontier:'+artifactItem.id})) return;

    // 2) Mark the offer as purchased in town state
    if (typeof townStateApi.set === 'function') {
      const prevState = townStateApi.get?.() || {};
      const prevStayMods = prevState.stayMods || {};
      const prevOffer = prevStayMods.foWorldArtifactOffer || offer;

      const nextStayMods = {
        ...prevStayMods,
        foWorldArtifactOffer: {
          ...prevOffer,
          ...offer,
          artifact: artifactItem,
          purchasedBy: heroId,
        },
      };

      townStateApi.set({
        ...prevState,
        stayMods: nextStayMods,
      });
    }

    if (uiApi?.toast) {
      uiApi.toast(`Purchased ${artifactItem.name} for $${price} at the Trading Post.`);
    }
  };

  return (
    <div className="mt-2 p-2 rounded border bg-amber-50">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-xs text-gray-600">Trading Post Offer</div>
          <div className="font-semibold">
            {art.name || offer.artifactName || 'OtherWorld Artifact'}
          </div>
          <div className="text-[0.7rem] text-gray-600">
            World: {art.world || offer.world || 'Unknown'}
          </div>
        </div>
        <div className="text-sm font-semibold">
          Price: ${price || 0}
        </div>
      </div>

      {/* Stats row – icons, like a normal shop item */}
      <div className="mt-2 flex flex-wrap items-center gap-2 leading-none">
        {upgradeSlots > 0 && (
          <IconRowComposite
            map={ASSETS.slot}
            count={upgradeSlots}
            title={`Upgrade Slots: ${upgradeSlots}`}
          />
        )}
        {weight !== null && weight > 0 && (
          <IconRowRepeat
            src={ASSETS.weight}
            count={weight}
            title={`Weight: ${weight}`}
          />
        )}
        {isDarkStone && (
          <IconRowRepeat
            src={ASSETS.ds}
            count={1}
            title="Dark Stone Artifact"
          />
        )}
        {hands > 0 && (
          <IconRowComposite
            map={ASSETS.hand}
            count={hands}
            title={`Hands Required: ${hands}`}
          />
        )}
      </div>

      {/* Slot + base value */}
      <div className="mt-1 text-xs text-gray-800 space-y-0.5">
        <div>
          <span className="font-semibold">Slot:</span>{' '}
          {slotLabel}
        </div>
        {baseValue !== null && (
          <div>
            <span className="font-semibold">Base Value:</span>{' '}
            ${baseValue}
          </div>
        )}
      </div>

      {/* Tags */}
      {tags.length > 0 && (
        <div className="mt-1">
          {tags.map((t, i) => (
            <span
              key={`fo_tag_${i}`}
              className="inline-block text-[10px] px-2 py-0.5 rounded-full bg-gray-100 border text-gray-700 mr-1 mt-1"
            >
              {t}
            </span>
          ))}
        </div>
      )}

      {/* Stat modifiers as readable text */}
      {statEffectEntries.length > 0 && (
        <div className="mt-2 text-xs text-gray-800">
          <div className="font-semibold">Stat Modifiers</div>
          <ul className="list-disc list-inside">
            {statEffectEntries.map(([k, v]) => (
              <li key={k}>
                {k}: {Number.isFinite(v) && v > 0 ? `+${v}` : String(v)}
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Rules / effect text */}
      {rulesLines.length > 0 && (
        <div className="mt-2 text-xs text-gray-800">
          <div className="font-semibold">Effects</div>
          <ul className="list-disc list-inside">
            {rulesLines.map((line, idx) => (
              <li key={`fo_rule_${idx}`}>{line}</li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings + button */}
      <div className="mt-2 flex flex-col items-start gap-1">
        {!hasVisited && (
          <div className="text-[0.7rem] text-yellow-700">
            Choose <b>Visit</b> for the Frontier Outpost to purchase this artifact.
          </div>
        )}
        {!canAfford && hasVisited && (
          <div className="text-[0.7rem] text-red-700">
            Not enough gold to purchase this artifact.
          </div>
        )}
        <button
          className="btn btn-xs btn-primary mt-1"
          disabled={!hasVisited || !canAfford}
          title={
            !hasVisited
              ? 'Visit this location first'
              : !canAfford
              ? 'Not enough gold'
              : ''
          }
          onClick={handleBuy}
        >
          Buy Artifact
        </button>
      </div>
    </div>
  );
}


/** The Trederran Camp has its own rules and its own screen. */
import ExpeditionCamp from './ExpeditionCamp';
export default function TownTab(props) {
  const { state } = useAdventure(), { world } = useWorld();
  const kind = townKind(state, world);
  if (kind === 'viking' || kind === 'conquistador') return <ExpeditionCamp kind={kind} heroId={props.heroId} />;
  return kind === 'camp' ? <><CampTab {...props} /><PackPages group="Trederran Camp"/></> : <Town {...props} />;
}

function Town({ heroId, diceMode, changeDice }) {

  const hexServicesOn = useHouseRules().hexEnabled;
  const confirmTown = async (message, action='Continue') =>
    !!(await askTown({ title:'Confirm', message, action }));
  const notice = message => askTown({ kind:'notice', title:'Town', message });
  const { posse, activeHeroId, updateHero, getLatestHero, commitInventory } = usePosse();
  const townContext = useAdventure();
  const adventure = townContext.state;
  const townType = townRules(adventure);
  const { world } = useWorld();
  const resolvedHeroId = heroId ?? activeHeroId;
  // Determine which town to show based on the current world
  const kindOfTown = townKind(adventure, world), feudal = kindOfTown === 'feudal';
  const activeTownIds = { wastes: BLASTED_WASTES_TOWN_IDS, feudal: FEUDAL_VILLAGE_IDS, frontier: FRONTIER_TOWN_IDS }[kindOfTown];
  const townLabel = TOWN_KINDS[kindOfTown];
  const registry = useDeckRegistry();

  const readMode = () => {
    try { return campaignStorage.getItem('sob_rollMode') || null; } catch { return diceMode; }
  };

  const hero = useMemo(
    () =>
      posse.find((h) => (h.id || h.localId) === resolvedHeroId) ?? null,
    [posse, resolvedHeroId]
  );

  // debug: snapshot of totals when hero changes
  useEffect(() => {
    if (!hero) return;
    const totals = calculateCurrentStats(hero);
    try {
      console.log('[TownTab:totals snapshot]', {
        id: hero.id || hero.localId,
        Luck: getStatTotal(hero, 'Luck'),
        Cunning: getStatTotal(hero, 'Cunning'),
        Agility: getStatTotal(hero, 'Agility'),
        Lore: getStatTotal(hero, 'Lore'),
        totals,
      });
    } catch {}
  }, [hero?.id, hero?.localId, hero]);

  // ---- EFFECTIVE STAT RESOLVER ---------------------------------------------
  const effStatsRaw = useMemo(
    () => (hero ? calculateCurrentStats(hero) : {}),
    [hero]
  );

  const normalizeStatName = (s) => {
    const m = String(s || '').trim().toLowerCase();
    switch (m) {
      case 'agility':
      case 'agi':
        return 'Agility';
      case 'cunning':
      case 'cun':
        return 'Cunning';
      case 'spirit':
      case 'spr':
        return 'Spirit';
      case 'strength':
      case 'str':
        return 'Strength';
      case 'law':
      case 'lore':
      case 'lr':
        return 'Lore';
      case 'luck':
      case 'lck':
        return 'Luck';
      case 'combat':
        return 'Combat';
      case 'range':
      case 'ranged':
        return 'Range';
      default:
        return s;
    }
  };

  const pickNumber = (v) => {
    const n = Number(v);
    return Number.isFinite(n) ? n : null;
  };

  const deepRead = (obj, key) => {
    if (!obj) return null;
    if (Object.prototype.hasOwnProperty.call(obj, key)) {
      const n = pickNumber(obj[key]);
      if (n !== null) return n;
    }
    const containers = ['stats', 'effective', 'current', 'derived', 'merged', 'totals'];
    for (const c of containers) {
      const bucket = obj?.[c];
      if (!bucket) continue;
      if (Object.prototype.hasOwnProperty.call(bucket, key)) {
        const n = pickNumber(bucket[key]);
        if (n !== null) return n;
      }
    }
    return null;
  };

  const getStat = (name) => {
    const key = normalizeStatName(name);

    let n =
      deepRead(effStatsRaw, key) ??
      deepRead(effStatsRaw, String(key).toLowerCase());

    if (n === null) {
      n =
        deepRead(hero, key) ??
        deepRead(hero, String(key).toLowerCase());
    }

    return n ?? 0;
  };

  try {
    console.debug('[TownTab:getStat] sample', {
      Luck_from_calc: deepRead(effStatsRaw, 'Luck'),
      Luck_from_hero: deepRead(hero, 'Luck'),
      effStatsRawSample: effStatsRaw,
    });
  } catch {}

  // town state snapshot for this component
  const [state, setState] = useState(loadTownState());

const foWorldArtifactOffer =
  state?.stayMods?.foWorldArtifactOffer &&
  !state.stayMods.foWorldArtifactOffer.purchasedBy
    ? state.stayMods.foWorldArtifactOffer
    : null;

  // UI state
  const [openLocationId, setOpenLocationId] = useState(null);
  const promptScope = JSON.stringify([resolvedHeroId,state.startedAt,state.day,state.arrivalId,openLocationId]);
  const [askTown, townSheet] = useTownPrompt(promptScope);
  const currentScope = useRef(promptScope);
  currentScope.current = promptScope;
  const [locationQuery, setLocationQuery] = useState('');
  const locationPanel = useRef(null);
  const directory = useRef(null);
  const requestedLocation = useRef(false);
  useEffect(() => {
    if (requestedLocation.current && openLocationId) {
      locationPanel.current?.focus({ preventScroll: true });
      locationPanel.current?.scrollIntoView({ block:'start' });
      requestedLocation.current = false;
    }
  }, [openLocationId]);
  useEffect(() => setLocationQuery(''), [resolvedHeroId, state?.day, state?.startedAt, hero?.lodging]);
  const [offerQuery, setOfferQuery] = useState('');
  const [openSubshopId, setOpenSubshopId] = useState(null);
  const [openSubcatId, setOpenSubcatId] = useState(null);
  useEffect(()=>setOfferQuery(''), [openLocationId, openSubshopId, openSubcatId, resolvedHeroId]);
  const [visitPurchases, setVisitPurchases] = useState({});
  const [eventNonce, setEventNonce] = useState(0);
  const [peeked, setPeeked] = useState('');
  const [serviceUi, showServiceUi] = useState(null);
  useEffect(()=>showServiceUi(null), [resolvedHeroId]);
  const lastServiceUi = useRef(null);
  const bmDiceRef = useRef({});
  const performingRef = useRef(false);
  const setServiceUi = (result) => {
    // Handler notes such as "[Surgery] Healed" show without the tag.
    const ui = result && { ...result, outcome: [result.outcome ?? result.body ?? result.log ?? []].flat().map((x) => (typeof x === 'string' ? x.replace(/^\[[A-Za-z' ]+\]\s*/, '') : x)) };
    lastServiceUi.current = ui;
    if (currentScope.current===promptScope) showServiceUi(ui);
  };

  // Opening Town must preserve the current stay, even across calendar days.
  useEffect(() => {
    saveTownState(loadTownState());
    setState(loadTownState());
  }, []);

  useEffect(() => {
    setOpenLocationId(null);
    setOpenSubcatId(null);
    setOpenSubshopId(null);
    setServiceUi(null);
    setVisitPurchases({});
    bmDiceRef.current = {};
  }, [state.startedAt, state.day, state.arrivalId]);

  // listen for broadcast changes
  useEffect(() => {
    const onChange = () => setState(loadTownState());
    window.addEventListener('sobTownStateChanged', onChange);
    return () => window.removeEventListener('sobTownStateChanged', onChange);
  }, []);

  if (!hero) return <div className="p-4">Loading hero data…</div>;

  const ejected = isHeroEjected(state, resolvedHeroId);
  const canVisit = !hero.chosenLocation && !!hero.lodging && !ejected;

  const daily = dailyRules(adventure?.townDaily);
  const eventDice = (shopId) => ({
    dice: daily.eventDice,
    delta: getConditionRules(hero).locationEventDelta + (Number(hero.adventureDebuffs?.locationEventMod) || 0) + (daily.eventDelta || 0),
  });
  const handleOpenLocation = (shopId) => {
    setOpenLocationId(shopId);
    setOpenSubcatId(null);
    const shop = shopDataById[shopId];
    const child =
      Array.isArray(shop?.shops) && shop.shops.length
        ? shop.shops[0]?.id || null
        : null;
    setOpenSubshopId(child);
    ensureLocEventRolled(shopId, eventDice(shopId));
    setState(loadTownState());
    setServiceUi(null);
  };

  const handleCloseLocation = () => {
    setOpenLocationId(null);
    setOpenSubcatId(null);
    setOpenSubshopId(null);
    setServiceUi(null);
  };

  const handleVisit = async (shopId) => {
    if (hero.chosenLocation) return;

    const shut = townType.closed(shopId);
    if (shut) {
      notice(shut);
      return;
    }
    // Destroyed locations cannot be visited
    if (isLocationDestroyed(shopId)) {
      notice('This location has been destroyed and cannot be visited this town stay.');
      return;
    }

    const blocked = visitBlock(hero, shopId, { posse, day: state?.day, churchOpen: !isLocationDestroyed('church') && !townType.closed('church') });
    if (blocked) {
      notice(blocked);
      return;
    }

    const town = loadTownState();
    if (town.stayMods?.foDailyGateTest && hero.gateTestDay !== gateTestStamp(town)) {
      await gateTest(makeLocEventCtx({ posseApi, uiApi, townStateApi }), hero);
      setState(loadTownState());
      if (isHeroEjected(loadTownState(), hero.id || hero.localId)) return;
    }

    // Smuggler's Den: Law heroes get a warning but can still visit (look only)
    if (shopId === 'smugglersDen' && hasKeyword(hero, 'Law')) {
      notice(
        "Law heroes are not welcome in the Smuggler's Den.\n\nYou may look around, but you cannot buy anything or use its services."
      );
    }

    // Saloon: Conversion check — D6 roll, on 1-2 lose the blessing
    const heroId = hero.id || hero.localId;
    if (shopId === 'saloon' && cardIdOf(hero.gear?.['Blessing']) === 'ch_conversion') {
      const goAhead = await confirmTown(
        'You have been Converted (Holy).\n\n' +
        'Visiting the Saloon means rolling a D6 — on a 1 or 2 you lose\n' +
        'your Conversion bonus (+1 Spirit and the Holy keyword).\n\n' +
        'Do you still want to visit the Saloon?'
      );
      if (!goAhead) return;

      const roll = Math.floor(Math.random() * 6) + 1;
      if (roll <= 2) {
        // Lost the Conversion
        const gear = { ...(hero.gear || {}) };
        delete gear['Blessing'];
        const keywords = removeKeyword(hero, 'Holy');
        updateHero({ id: heroId, gear, keywords });
        notice(
          `Saloon Conversion Check: Rolled ${roll}\n\n` +
          `You have lost your Conversion!\n` +
          `-1 Spirit and the Holy keyword removed.`
        );
      } else {
        notice(
          `Saloon Conversion Check: Rolled ${roll}\n\n` +
          `Your faith holds. You keep your Conversion blessing.`
        );
      }
    }

    // Church: second thoughts about going Down a Dark Road
    const darkRoad = (hero.conditions?.other || []).filter((c) => c?.id === 'cond_down_dark_road' && !c.removed);
    if (shopId === 'church' && darkRoad.length) {
      const goAhead = await confirmTown('You went Down a Dark Road (+1 Luck, Outlaw).\n\nVisiting the Church means rolling a D6. On a 1 or 2 you lose this bonus.\n\nDo you still want to visit the Church?');
      if (!goAhead) return;
      const roll = Math.floor(Math.random() * 6) + 1;
      if (roll <= 2) updateHero({ id: heroId, keywords: removeKeyword(hero, 'Outlaw'), conditions: { ...hero.conditions, other: hero.conditions.other.filter((c) => !darkRoad.includes(c)) } });
      notice(`Rolled ${roll}. ${roll <= 2 ? 'You have second thoughts: -1 Luck and the Outlaw keyword removed.' : 'You keep the +1 Luck and the Outlaw keyword.'}`);
    }

    const id = heroId;
    setVisitPurchases((v) => ({ ...v, [id]: v[id] || {} }));
    // "-1 on Location Event rolls tomorrow" is used up by this visit.
    const { locationEventMod, ...debuffs } = hero.adventureDebuffs || {};
    updateHero({ id, chosenLocation: shopId, isDone: true, ...(locationEventMod ? { adventureDebuffs: debuffs } : {}) });

    // --- Show Location Event flavor/effect on Visit ---
    try {
      // Ensure the event is rolled
      ensureLocEventRolled(shopId, eventDice(shopId));
      const ev = getLocEventState(shopId);
      // Another Hero already played it today: the shop shows the result.
      if (typeof window === 'undefined' || !ev || ev.resolved) return;

      const entry = ev.entry || ev.result || ev;
      const shopName = shopDataById[shopId]?.name || 'Location';
      const title =
        entry?.name ||
        entry?.title ||
        (ev.roll != null ? `Event Result (Roll: ${ev.roll})` : 'Event Result');

      const flavorParts = [];
      if (Array.isArray(entry?.flavor)) flavorParts.push(...entry.flavor);
      else if (entry?.flavor) flavorParts.push(entry.flavor);
      if (Array.isArray(entry?.lore)) flavorParts.push(...entry.lore);
      else if (entry?.lore) flavorParts.push(entry.lore);

      const effectParts = [];
      if (Array.isArray(entry?.effect)) effectParts.push(...entry.effect);
      else if (entry?.effect) effectParts.push(entry.effect);
      if (Array.isArray(entry?.rules)) effectParts.push(...entry.rules);
      else if (entry?.rules && typeof entry.rules === 'string')
        effectParts.push(entry.rules);
      if (Array.isArray(entry?.text)) effectParts.push(...entry.text);
      else if (entry?.text && typeof entry.text === 'string')
        effectParts.push(entry.text);

      const lines = [];
      lines.push(`${shopName} – Location Event`);
      if (title) lines.push('', title);
      if (flavorParts.length) {
        lines.push('', flavorParts.join('\n'));
      }
      if (effectParts.length) {
        lines.push('', 'Effect:', effectParts.join('\n'));
      }

      if (lines.length > 1) {
        const now = await askTown({title:lines[0],message:lines.slice(1).join('\n').trim(),options:['Resolve it now','Not yet, let me set my own roll']});
        if (now === 0) await resolveShopEvent(shopId);
      }
    } catch (e) {
      console.error('[TownTab] Error showing Location Event popup', e);
    }
  };

  async function resolveShopEvent(shopId) {
    const ctx = makeLocEventCtx({ posseApi, uiApi, townStateApi });
    const payload = await resolveLocEvent(shopId, { ...ctx, village: villageInfo });
    await applyEventActions(payload);
    setState(loadTownState());
  }

  // Visit purchase counters
  const stockKey = itemId => encodeURIComponent(JSON.stringify([resolvedHeroId,openLocationId,itemId])).replaceAll('.', '%2E');
  const getVisitCount = (itemId) => {
    const id = hero.id || hero.localId;
    if (!id) return 0;
    return Math.max(visitPurchases?.[id]?.[itemId] || 0,adventure.townVisitCounts?.[stockKey(itemId)] || 0);
  };
  const incVisitCount = (itemId) => {
    const id = hero.id || hero.localId;
    if (!id) return;
    setVisitPurchases((v) => {
      const prevForHero = v[id] || {};
      const prev = prevForHero[itemId] || 0;
      return {
        ...v,
        [id]: { ...prevForHero, [itemId]: prev + 1 },
      };
    });
  };

  // --------------------------------- helpers ---------------------------------
  const applyActions = (actions) => {
    if (!actions) return;

    const id = hero.id || hero.localId;
    if (!id) return;
    const current = getLatestHero(id) || hero;

    // Plain object of deltas (Gambling Hall mini-games, etc.)
    if (!Array.isArray(actions)) {
      if (typeof actions !== 'object') return;

      const patch = {};
      const asNum = (v, def = 0) => {
        const n = Number(v);
        return Number.isFinite(n) ? n : def;
      };

      // ---- SPECIAL CASE: GRIT (delta) ----------------------------------
      let gritDelta = 0;

      if (typeof actions.currentGrit === 'number') {
        gritDelta += asNum(actions.currentGrit);
      }
      if (typeof actions.grit === 'number') {
        gritDelta += asNum(actions.grit);
      }

      if (gritDelta !== 0) {
        const baseGrit = asNum(
          current.currentGrit ??
            0,
          0
        );

        let nextGrit = baseGrit + gritDelta;
        if (!Number.isFinite(nextGrit)) nextGrit = 0;
        if (nextGrit < 0) nextGrit = 0;

        patch.currentGrit = nextGrit;
      }

      // ---- Everything else stays delta-based -------------------
      for (const [key, val] of Object.entries(actions)) {
        if (key === 'currentGrit' || key === 'grit') continue;

        if (typeof val === 'number') {
          const baseRaw = current[key];
          const base = Number.isFinite(Number(baseRaw)) ? Number(baseRaw) : 0;
          patch[key] = base + val;
        } else {
          patch[key] = val;
        }
      }

      if (Object.keys(patch).length) {
        updateHero({ id, ...patch });
      }
      return;
    }

    // Array of { type: 'update', ...patch }
    if (!actions.length) return;

    const merged = {};
    for (const a of actions) {
      if (a?.type === 'update') {
        const { type, ...rest } = a;
        Object.assign(merged, rest);
      }
    }

    if (Object.keys(merged).length) {
      updateHero({ id, ...merged });
    }
  };

  // prompt helpers
  const promptNumber = async (
    label,
    { min = 0, max = 9999, step = 1, initial = 0 } = {}
  ) => {
    const raw = await askTown({kind:'number', title:'Choose an amount', message:label, min,max,step,initial});
    if (raw == null) return 0;
    const v = Number(raw);
    if (Number.isNaN(v)) return 0;
    return Math.max(min, Math.min(max, Math.round(v / step) * step));
  };

  // A dismissed service must not supply an empty array to handlers that
  // substitute random dice when an incomplete roll is returned.
  const interrupted = useRef(Symbol('interrupted Town service'));
  const promptRoll = async (n, sides, label) => {
    const auto = () =>
      Array.from(
        { length: n },
        () => Math.floor(Math.random() * sides) + 1
      );

    let mode = readMode();
    if (!mode) {
      const choice = await askTown({title:'Dice mode', message:'How would you like to roll?',
        options:['Roll digitally','Enter physical dice']});
      if (choice == null && performingRef.current) throw interrupted.current;
      mode = choice===1 ? 'manual' : 'auto';
      changeDice(mode);
    }
    if (mode==='auto' || !n) return auto();
    const dice = await askTown({kind:'dice', title:'Manual roll', message:label, count:Number(n),
      sides:Number(sides), action:'Use dice'});
    if (dice == null && performingRef.current) throw interrupted.current;
    return dice==='auto' ? auto() : dice || [];
  };

  const promptPay = async (_h, amount, label = 'Pay') =>
    confirmTown(label, 'Pay $'+amount);

  // Pay and receive in one save that starts from the stored hero, so loot the DM
  // hands out while a shop dialog is open is kept.
  const buy = async (id,cost,gain,options) => {
    const others = options?.stageCoach ? posse.map(h=>h.id || h.localId).filter(key=>key!==id) : [];
    const saved = await commitInventory([id,...others],(heroes,latest)=>{
      const current = heroes[0];
      if (options?.stageCoach && posseHasStageCoach(heroes)) return null;
      if (!sameTown(adventure,latest) || current.chosenLocation !== hero.chosenLocation ||
          ['townToday','townLasting','townPriceUp','townDestroyed'].some(k=>!sameSavedValue(adventure[k],latest[k])) ||
          townRules(latest).closed(openLocationId)) return null;
      const result = shopPurchase(current,latest,cost,gain,options);
      if (result) result.heroes.push(...others.map(()=>null));
      return result;
    },townContext);
    if (!saved) notice('Purchase not saved. Check the current shop, funds, inventory and purchase limits.');
    return saved;
  };

  // Posse & UI APIs for handlers
  const feudalShop = (id) => id === 'villageCamp' || FEUDAL_VILLAGE_IDS.includes(id);
  /** What the Feudal Village rules need to know about this Village. */
  const villageInfo = {
    typeId: townType.typeId, size: townType.size, has: townType.has, standing: activeTownIds.filter((id) => !townType.closed(id) && !isLocationDestroyed(id)),
    close: (ids) => townContext.updateAdventure((now) => ({ townDestroyed: [...new Set([...(now.townDestroyed || []), ...ids])] })),
    price: (cost, entry) => shopPrice({ ...entry, cost }), drawGear: () => registry.drawGear(true), drawArtifact: (name) => registry.drawOtherWorldArtifact(name),
  };
  const posseApi = {
    getActiveHeroId: () => resolvedHeroId,
    // Events change a hero several times in a row. Always read the latest one,
    // or the second change undoes the first.
    getHero: (id) => getLatestHero(id),
    updateHero: (id, patchOrFn) => {
      const target = getLatestHero(id) || {};
      const patch =
        typeof patchOrFn === 'function'
          ? patchOrFn(target)
          : patchOrFn || {};
      updateHero({ id, ...patch });
    },
    buy,
    addToken: (id, tokenName) => {
      const target = getLatestHero(id) || {};
      const sidebags = nextSideBag(target, tokenName, 1);
      updateHero({ id, sidebags });
    },
    getAllHeroes: () => posse.filter((h) => (h.rosterStatus ?? 'active') === 'active').map((h) => getLatestHero(h.id || h.localId) || h),
    getHeroesAtShop: (sid) => {
      if (!sid) return [resolvedHeroId].filter(Boolean);
      return posse
        .filter(
          (h) =>
            (h.id || h.localId) && h.chosenLocation === sid
        )
        .map((h) => h.id || h.localId);
    },
    getTotalsForHero: (id) => {
      const target = getLatestHero(id || resolvedHeroId);
      if (!target) return null;
      try {
        const totals = calculateCurrentStats(target) || {};
        return { ...totals, ...totals.stats };
      } catch {
        return {};
      }
    },
  };

  // ---------- Black Market price helpers ----------
  const _ensureBmPriceReg = (s) => {
    s.shopMods = s.shopMods || {};
    s.shopMods.smugglersDen = s.shopMods.smugglersDen || {};
    s.shopMods.smugglersDen.blackMarketPrices =
      s.shopMods.smugglersDen.blackMarketPrices || {};
    return s.shopMods.smugglersDen.blackMarketPrices;
  };
  function getBmPriceDieForToday(townState, itemId) {
    const s = townState || loadTownState() || {};
    const day = `day_${s.day || 1}`;
    const saved = s.shopMods?.smugglersDen?.blackMarketPrices?.[day]?.[itemId];
    if (Number.isFinite(saved)) return saved;
    const key = `${day}_${itemId}`;
    if (!bmDiceRef.current[key]) {
      bmDiceRef.current[key] = Math.floor(Math.random() * 6) + 1;
      // Saved after the screen is drawn.
      setTimeout(() => {
        const latest = loadTownState() || {};
        const reg = _ensureBmPriceReg(latest);
        reg[day] = { ...(reg[day] || {}), [itemId]: bmDiceRef.current[key] };
        saveTownState(latest);
      }, 0);
    }
    return bmDiceRef.current[key];
  }
  function priceForBlackMarketItem(item, townState) {
    const s = townState || loadTownState() || {};
    const die = getBmPriceDieForToday(s, item.id);
    const base = Number(item.baseGold ?? item.value ?? 0);
    return { die, total: base + die * 25, base };
  }

  const uiApi = {
    notice,
    roll: (n, sides, label) => promptRoll(n, sides, label),
    rollPeril: async () => {
      const r = await promptRoll(1, 6, 'Peril die');
      return Array.isArray(r) ? r[0] : r;
    },
    promptChoice: async (message, options) => {
      if (!options?.length) return -1;
      if (options.length===1) {
        await askTown({kind:'notice',title:'Town event',message,action:options[0]?.label || options[0] || 'Continue'});
        return 0;
      }
      return (await askTown({title:'Choose an option',message,options})) ?? -1;
    },
    promptNumber: (spec, opts) => typeof spec==='string' ? promptNumber(spec,opts)
      : promptNumber(spec.title || spec.message || 'Enter a number', {
        min:spec.min, max:spec.max, initial:spec.defaultValue,
      }),
    promptYesNo: request => confirmTown((typeof request==='string' ? request : request?.message) || 'Are you sure?', 'Yes'),
    promptText: async ({message, defaultValue}) => (await askTown({
      kind:'text', title:'Enter text', message, initial:defaultValue,
    })) ?? '',
    chooseRerollFlex: async ({result, dieSides, target, allowed}) => {
      const index = await askTown({title:'Adjust reroll',message:'Result '+result+'/'+dieSides+(target?' · Target '+target:''),
        options:allowed.map(n=>n>0?'+'+n:String(n)),faces:true});
      return allowed[index] ?? 0;
    },
    toast: (msg) => {
      try {
        console.log('[Event]', msg);
      } catch {}
    },
  };

  const townStateApi = {
    get: () => loadTownState(),
    set: (next) => {
      saveTownState(next);
      setState(loadTownState());
      window.dispatchEvent(new Event('sobTownStateChanged'));
    },
  };

  // ---- Event action applier (used after resolveLocEvent) ----
  async function applyEventActions(payload) {
    const actions = Array.isArray(payload?.actions)
      ? payload.actions
      : [];
    const heroId = hero?.id || hero?.localId;

    for (const a of actions) {
      switch (a.type) {
        case 'LOSE_GRIT': {
          if (!heroId) break;
          const lose = Number.isFinite(a.amount) ? a.amount : 1;
          updateHero({
            id: heroId,
            currentGrit: Math.max(0, (hero?.currentGrit ?? hero?.grit ?? 0) - lose),
          });
          break;
        }
        case 'ADD_GRIT': {
          if (!heroId) break;
          const add = Number.isFinite(a.amount) ? a.amount : 1;
          updateHero({
            id: heroId,
            currentGrit: Math.max(0, (hero?.currentGrit ?? hero?.grit ?? 0) + add),
          });
          break;
        }
        case 'HEAL_TO_FULL': {
          if (!heroId) break;
          updateHero({
            id: heroId,
            health: {
              ...(hero?.health || {}),
              current:
                hero?.health?.max ??
                hero?.maxHealth ??
                0,
              max:
                hero?.health?.max ??
                hero?.maxHealth ??
                0,
            },
            sanity: {
              ...(hero?.sanity || {}),
              current:
                hero?.sanity?.max ??
                hero?.maxSanity ??
                0,
              max:
                hero?.sanity?.max ??
                hero?.maxSanity ??
                0,
            },
          });
          break;
        }
        case 'MODIFY_GOLD': {
          if (!heroId) break;
          const delta = Number(a.delta || 0);
          updateHero({
            id: heroId,
            gold: Math.max(0, (hero?.gold ?? 0) + delta),
          });
          break;
        }
        case 'GRANT_REROLL_TAG': {
          if (!heroId) break;
          updateHero(heroId, (prev) => {
            const temp = {
              id: 'war_stories_damage_reroll',
              name: 'War Stories',
              type: 'temporary',
              effect:
                'May reroll one Damage roll for one Hit during the next Adventure.',
              cap: 1,
              active: true,
              expires: 'nextAdventure',
              addedAt: Date.now(),
            };
            const cond = prev?.conditions || {};
            const tempList = Array.isArray(cond.temporary)
              ? cond.temporary.slice()
              : [];
            if (!tempList.find((x) => x.id === temp.id))
              tempList.push(temp);
            return {
              ...prev,
              conditions: { ...cond, temporary: tempList },
            };
          });
          break;
        }
        case 'ADD_KEYWORD': {
          if (!heroId || !a.keyword) break;
          updateHero(heroId, (prev) => {
            const kw = Array.isArray(prev?.keywords)
              ? prev.keywords.slice()
              : [];
            if (!kw.includes(a.keyword)) kw.push(a.keyword);
            return { ...prev, keywords: kw };
          });
          break;
        }
        case 'REPLACE_KEYWORD': {
          if (!heroId) break;
          updateHero(heroId, (prev) => {
            let kw = Array.isArray(prev?.keywords)
              ? prev.keywords.slice()
              : [];
            if (a.from) kw = kw.filter((k) => k !== a.from);
            if (a.to && !kw.includes(a.to)) kw.push(a.to);
            return { ...prev, keywords: kw };
          });
          break;
        }
        default:
          break;
      }
    }

    if (payload?.townState) {
      saveTownState(payload.townState);
    } else if (payload?.stayMods || payload?.shopMods) {
      const cur = loadTownState() || {};
      const next = {
        ...cur,
        stayMods: {
          ...(cur.stayMods || {}),
          ...(payload.stayMods || {}),
        },
        shopMods: {
          ...(cur.shopMods || {}),
          ...(payload.shopMods || {}),
        },
      };
      saveTownState(next);
    }

    setState(loadTownState());
    window.dispatchEvent(new Event('sobTownStateChanged'));
  }

  // ------- Perform (services) -------
  const handlePerform = async (shopId, svc, idx = 0) => {
    if (hero.chosenLocation !== shopId || !svc || performingRef.current) return;
    if (isLocationDestroyed(shopId) || townType.closed(shopId)) {
      notice('This location has been destroyed. Its services are closed for the rest of this Town Stay.');
      return;
    }
    const id = hero.id || hero.localId;
    // Hexcrawl, Trading Post and Tunnel services keep their own count.
    const limit = svc.source === 'Hexcrawl' || ['indianTradingPost', 'miningOperation'].includes(shopId) ? null : serviceLimit(svc);
    const town = loadTownState();
    // Low Attendance: one Bet on a Match today.
    if (svc.id === 'arena_bet' && eventFlags(town, shopId).betLimitOnce) limit.times = 1;
    const key = limit && serviceLimitKey(svc, limit, id, town.day);
    const used = Number(town.flags?.[key]) || 0;
    if (limit && used >= limit.times && !isDebugMode(town) &&
      !await confirmTown(svc.name+' · Already used '+limit.times+' per '+(limit.scope==='visit'?'visit':'Town stay')+
        (limit.shared?' for the whole posse.':'.'),'Use again')) return;
    lastServiceUi.current = null;
    performingRef.current = true;
    try {
      await performService(shopId, svc, idx);
    } catch (error) {
      if (error === interrupted.current) return;
      throw error;
    } finally {
      performingRef.current = false;
    }
    const result = lastServiceUi.current;
    if (limit && result && result.used !== false && !/cancel|not enough|insufficient|declined|no shards|you have no |requires at least/i.test([result.outcome].flat().join(' '))) {
      const ts = loadTownState();
      saveTownState({ ...ts, flags: { ...ts.flags, [key]: used + 1 } });
      setState(loadTownState());
    }
  };

  const performService = async (shopId, svc, idx = 0) => {

    // ---------- HEXCRAWL SERVICES (any shop) ----------
    if (svc?.source === 'Hexcrawl') {
      const hid = hero.id || hero.localId;
      const showResult = (outcome) =>
        setServiceUi({
          title: svc.name,
          description: Array.isArray(svc?.rules?.text) ? svc.rules.text : [],
          outcome,
        });

      // Class restriction, e.g. requiresKeyword: 'Law'. Not every class's printed
      // keywords are on file, so an untagged Hero gets a confirmation, not a block.
      if (
        svc.requiresKeyword &&
        !hasKeyword(hero, svc.requiresKeyword) &&
        !await confirmTown(
          `${svc.name} is for ${svc.requiresKeyword} Heroes only, and ${hero.name || 'this Hero'} is not marked ${svc.requiresKeyword}. Continue anyway?`
        )
      ) {
        return;
      }

      // Once-per limits live in per-stay town flags
      const town = loadTownState();
      const limitKey = {
        oncePerVisit: `${svc.id}_${hid}_day${town.day || 1}`,
        oncePerHeroPerStay: `${svc.id}_${hid}`,
        oncePerTownStay: svc.id,
      }[svc.limit];
      if (limitKey && town.flags?.[limitKey] && !isDebugMode(town)) {
        showResult([
          svc.limit === 'oncePerVisit'
            ? 'Already used this visit.'
            : 'Already used this Town Stay.',
        ]);
        return;
      }

      const res = await performHexService(svc.id, {
        hero: withTotalStatsView(hero),
        posse,
        // Two-argument form reads the latest hero, so several changes in a row all stick
        updateHero: (id, fn) => updateHero(id, fn),
        roll: (n, sides, label) => promptRoll(n, sides, label),
        promptChoice: uiApi.promptChoice,
        promptText: message => askTown({kind:'text',title:'Enter text',message}),
        stat: (name, id) =>
          getStatTotal(
            getLatestHero(id || hid) || hero,
            name
          ),
        takeToken: (id, re) => {
          const h = getLatestHero(id) || hero;
          const token = nextSideBag(h, '', 0).items.find(
            (t) => re.test(t.name || '') && (t.qty ?? 1) > 0
          );
          if (!token) return false;
          updateHero(id, (cur) => ({ sidebags: nextSideBag(cur, token.name, -1) }));
          return true;
        },
        drawGear: () => {
          const pool = filterHexGear(gearCards);
          return pool[Math.floor(Math.random() * pool.length)] || null;
        },
        ejectFromTown: (id) => {
          const ts = loadTownState();
          saveTownState({ ...ts, ejectedHeroes: { ...ts.ejectedHeroes, [id]: true } });
        },
        setHeroFlag: (id, key, value) => {
          const ts = loadTownState();
          const flags = ts.heroFlags || {};
          saveTownState({
            ...ts,
            heroFlags: { ...flags, [id]: { ...(flags[id] || {}), [key]: value } },
          });
        },
      });

      if (res.used && limitKey) {
        const ts = loadTownState();
        saveTownState({ ...ts, flags: { ...ts.flags, [limitKey]: true } });
      }
      showResult(res.log);
      setState(loadTownState());
      return;
    }

    // ---------- SALOON ----------
    if (shopId === 'saloon') {
      const heroView = withTotalStatsView(hero);

      const ctx = {
        getActiveHeroId: () => heroView.id || heroView.localId,
        getHeroById: (id) => {
          const h =
            getLatestHero(id) || null;
          return withTotalStatsView(h);
        },
        getHero: (id) => {
          const h =
            getLatestHero(id) || null;
          return withTotalStatsView(h);
        },
        updateHero: (id, patchOrFn) => {
          const target =
            getLatestHero(id) || {};
          const patch =
            typeof patchOrFn === 'function'
              ? patchOrFn(target)
              : patchOrFn || {};
          updateHero({ id, ...patch });
        },
        toast: (msg) => {
          try {
            console.log('[Saloon]', msg);
          } catch {}
        },

        ui: {
          ...uiApi,
          roll: async (n, sides, label) =>
            promptRoll(n, sides, label || 'Roll'),
          rollCunning: async () => {
            const n = Math.max(1, heroView.Cunning || 1);
            return promptRoll(
              n,
              6,
              `Cunning test (${n}d6) — Cunning: ${heroView.Cunning}`
            );
          },
          rollLuck: async () => {
            const n = Math.max(1, heroView.Luck || 1);
            return promptRoll(
              n,
              6,
              `Luck test (${n}d6) — Luck: ${heroView.Luck}`
            );
          },
          rollAgilityMany: async (count) => {
            const n = Number.isFinite(count)
              ? Math.max(1, count)
              : Math.max(1, heroView.Agility);
            return promptRoll(
              n,
              6,
              `Performance (Agility) — Agility: ${heroView.Agility} (rolling ${n}d6)`
            );
          },
          rollLoreMany: async (count) => {
            const n = Number.isFinite(count)
              ? Math.max(1, count)
              : Math.max(1, heroView.Lore);
            return promptRoll(
              n,
              6,
              `Storytelling (Lore) — Lore: ${heroView.Lore} (rolling ${n}d6)`
            );
          },
          rollAgility: async () => {
            const n = Math.max(1, heroView.Agility || 1);
            return promptRoll(
              n,
              6,
              `Agility test (${n}d6) — Agility: ${heroView.Agility}`
            );
          },
        },
      };

      const res = await performSaloonService(svc.id, {}, ctx);
      applyActions(res?.actions);
      setServiceUi({
        title: svc.name,
        description: Array.isArray(svc?.rules?.text)
          ? svc.rules.text
          : [],
        outcome: Array.isArray(res?.log) ? res.log : ['Performed.'],
      });
      setState(loadTownState());
      return;
    }

    // ---------- Street Market ----------
    if (shopId === 'streetMarket') {
      const ctx = {
        hero,
        townState: state,
        posseApi,
        ui: uiApi,
        params: {},
      };

      if (svc.id === 'sm_bath_house') {
        const res = await performBathHouse(ctx);
        applyActions(res?.actions);
        if (res?.log?.length) console.log(res.log.join('\n'));
        setServiceUi(
          res?.ui || { title: svc.name, outcome: ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      if (svc.id === 'sm_sell_dark_stone') {
        const res = await performSellDarkStone(ctx);
        applyActions(res?.actions);
        if (res?.log?.length) console.log(res.log.join('\n'));
        setServiceUi(
          res?.ui || { title: svc.name, outcome: ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      if (svc.id === 'sm_street_gambling') {
        const res = await performStreetGambling(ctx);
        applyActions(res?.actions);
        if (res?.log?.length) console.log(res.log.join('\n'));
        setServiceUi(
          res?.ui || { title: svc.name, outcome: ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }
    }

    // ---------- Mutant Quarter ----------
    if (shopId === 'mutantQuarter') {
      const mqUi = {
        ...uiApi,
        promptInjuryOrMutation: async (h) => {
          const rawInj =
            getInjuryList(h) ??
            h?.injuries ??
            h?.conditions?.injuries ??
            h?.status?.injuries ??
            [];
          const rawMut =
            getMutationList(h) ??
            h?.mutations ??
            h?.conditions?.mutations ??
            h?.status?.mutations ??
            [];

          const injuriesAll = Array.isArray(rawInj) ? rawInj : [];
          const mutationsAll = Array.isArray(rawMut) ? rawMut : [];

          const injuries = injuriesAll.filter(
            (c) => !c?.surgeryLocked
          );
          const mutations = mutationsAll.filter(
            (c) => !c?.surgeryLocked
          );

          const options = [
            ...injuries.map((c, i) => ({
              label: `Injury: ${
                c?.name || c?.title || 'Injury'
              }`,
              kind: 'injury',
              _idx: i,
              id: c?.id,
              name: c?.name,
            })),
            ...mutations.map((c, i) => ({
              label: `Mutation: ${
                c?.name || c?.title || 'Mutation'
              }`,
              kind: 'mutation',
              _idx: i,
              id: c?.id,
              name: c?.name,
            })),
          ];

          if (!options.length) {
            const lockedOnly =
              injuriesAll.length + mutationsAll.length > 0 &&
              injuries.length + mutations.length === 0;
            notice(
              lockedOnly
                ? 'All current Injuries/Mutations are "Too Far Gone". None can be operated on.'
                : 'No Injuries or Mutations found on this hero.'
            );
            return null;
          }

          if (options.length === 1) return options[0];

          const choice = await askTown({title:'Choose a condition',message:'Which condition should the surgeon treat?',options});
          return options[choice] ?? null;
        },
      };

      if (svc?.id === 'mq_mutant_surgeon') {
        const res = await performMqSurgeon({ hero, ui: mqUi });
        applyActions(res?.actions);
        if (res?.patch)
          updateHero({
            id: hero.id || hero.localId,
            ...res.patch,
          });
        setServiceUi(
          res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      if (svc?.id === 'mq_visit_prophet') {
        const res = await performMqProphet({ hero, ui: mqUi, posseApi });
        applyActions(res?.actions);
        if (res?.patch)
          updateHero({
            id: hero.id || hero.localId,
            ...res.patch,
          });
        setServiceUi(
          res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      if (svc?.id === 'mq_meet_revolutionaries') {
        const res = await performMqAid({
          hero,
          ui: mqUi,
          posseApi,
          shopId: 'mutantQuarter',
        });
        applyActions(res?.actions);
        if (res?.patch)
          updateHero({
            id: hero.id || hero.localId,
            ...res.patch,
          });
        setServiceUi(
          res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }
    }

    // ---------- Indian Trading Post ----------
    if (
      shopId === 'indianTradingPost' &&
      (svc.id === 'spirit_cleansing' || svc.id === 'vision_quest')
    ) {
      const hid = hero.id || hero.localId;
      const town = loadTownState();
      const limitKey = `${svc.id}_${hid}_day${town.day || 1}`;
      const showResult = (outcome) =>
        setServiceUi({
          title: svc.name,
          description: Array.isArray(svc?.rules?.text) ? svc.rules.text : [],
          outcome,
        });
      if (town.flags?.[limitKey] && !isDebugMode(town)) {
        showResult(['Already used this visit.']);
        return;
      }
      if (town.shopMods?.indianTradingPost?.spiritCleansingDisabled) {
        showResult(['The Shaman is possessed. No Spirit Cleansing or Vision Quests today.']);
        return;
      }
      const perform =
        svc.id === 'spirit_cleansing' ? performSpiritCleansing : performVisionQuest;
      const res = await perform({
        hero,
        spirit: getStatTotal(hero, 'Spirit'),
        io: { roll: promptRoll, promptChoice: uiApi.promptChoice },
        posseApi: { updateHero: (id, fn) => updateHero(id, fn) },
      });
      if (res.used) {
        const ts = loadTownState();
        saveTownState({ ...ts, flags: { ...ts.flags, [limitKey]: true } });
      }
      showResult(res.log);
      setState(loadTownState());
      return;
    }

    // ---------- Doc's Office ----------
    if (shopId === 'docsOffice') {
      const io = {
        roll: promptRoll,
        pay: (amount, label) => promptPay(hero, amount, label),
        promptNumber: (label, opts) =>
          promptNumber(label, opts),
        promptInjuryOrMutation: async (h) => {
          const rawInj =
            getInjuryList(h) ??
            h?.injuries ??
            h?.conditions?.injuries ??
            h?.status?.injuries ??
            [];
          const rawMut =
            getMutationList(h) ??
            h?.mutations ??
            h?.conditions?.mutations ??
            h?.status?.mutations ??
            [];

          const injuriesAll = Array.isArray(rawInj) ? rawInj : [];
          const mutationsAll = Array.isArray(rawMut) ? rawMut : [];

          const injuries = injuriesAll.filter(
            (c) => !c?.surgeryLocked
          );
          const mutations = mutationsAll.filter(
            (c) => !c?.surgeryLocked
          );

          const options = [
            ...injuries.map((c, i) => ({
              label: `Injury: ${
                c?.name || c?.title || 'Injury'
              }`,
              kind: 'injury',
              _idx: i,
              id: c?.id,
              name: c?.name,
            })),
            ...mutations.map((c, i) => ({
              label: `Mutation: ${
                c?.name || c?.title || 'Mutation'
              }`,
              kind: 'mutation',
              _idx: i,
              id: c?.id,
              name: c?.name,
            })),
          ];

          if (!options.length) {
            const lockedOnly =
              injuriesAll.length + mutationsAll.length > 0 &&
              injuries.length + mutations.length === 0;
            notice(
              lockedOnly
                ? 'All current Injuries/Mutations are marked as "Too Far Gone" (surgeryLocked). None can be operated on.'
                : 'No Injuries or Mutations found on this hero.'
            );
            return null;
          }

          if (options.length === 1) return options[0];

          const choice = await askTown({title:'Choose a condition',message:'Which condition should the surgeon treat?',options});
          return options[choice] ?? null;
        },
        notify: (msg) => console.log('[Doc]', msg),
        alert: (msg) => notice(msg),
      };

      if (svc?.id === 'doc_surgery') {
        const meId = hero.id || hero.localId;
        const mods = getDocsOfficeModsForHero();
        const res = await performSurgery({
          hero,
          townState: state,
          io,
          mods,
        });
        if (res?.patch) posseApi.updateHero(meId, res.patch);
        if (res?.ui) setServiceUi(res.ui);
        else setServiceUi({ title: svc.name, outcome: res?.log?.length ? res.log : ['Cancelled.'] });
        if (res?.log?.length) console.log(res.log.join('\n'));
        setState(loadTownState());
        return;
      }

      if (svc?.id === 'doc_treat_corruption') {
        const maxByCor = Math.max(
          0,
          Number(hero?.currentCorruption ?? 0)
        );
        const maxByGold = Math.floor(
          Math.max(0, Number(hero?.gold ?? 0)) / 100
        );
        const max = Math.min(maxByCor, maxByGold);
        if (max <= 0) {
          notice(
            'You either have no Corruption to remove or not enough gold ($100 per point).'
          );
          return;
        }

        const { actions, log, ui } = await performTreatCorruption({
          hero,
          io: {
            ...io,
            promptNumber: async (
              _label,
              { defaultValue = Math.min(1, max) } = {}
            ) => {
              const msg =
                `Treat Corruption\n\n` +
                `How many Corruption to remove? (0–${max})\n` +
                `Cost: $100 each (you can afford up to ${maxByGold})\n` +
                `Current: ${maxByCor}`;
              return Math.floor((await askTown({kind:'number',title:'Treat Corruption',message:msg, min:0,max,initial:defaultValue,
                action:'Continue'})) ?? 0);
            },
          },
        });
        applyActions(actions);
        if (log?.length) console.log(log.join('\n'));
        setServiceUi(ui || { title: svc.name, outcome: log?.length ? log : ['Cancelled.'] });
        setState(loadTownState());
        return;
      }

      if (isInjection(svc)) {
        const { actions, patch, log, ui } =
          await performInjectionPurchase({
            hero,
            item: svc,
            townState: state,
            io,
          });
        if (patch) updateHero(patch);
        applyActions(actions);
        if (log?.length) console.log(log.join('\n'));
        setServiceUi(ui || { title: svc.name, outcome: log?.length ? log : ['Cancelled.'] });
        setState(loadTownState());
        return;
      }
    }

    // ---------- Church rituals ----------
    const meId = hero.id || hero.localId;
    const serviceCtx = {
      getHero: () => getLatestHero(meId) || hero,
      posse: () => posse.map((h) => getLatestHero(h.id || h.localId) || h),
      updateHero: (patchOrFn) => posseApi.updateHero(meId, patchOrFn),
      updateOther: (id, patchOrFn) => posseApi.updateHero(id, patchOrFn),
      roll: promptRoll,
      promptChoice: uiApi.promptChoice,
      promptNumber,
    };
    if (String(svc?.id || '').startsWith('ch_ritual_')) {
      const res = await applyChurchRitual(serviceCtx, String(svc.id));
      setServiceUi({ title: svc.name, used: res.used, outcome: res.log });
      setState(loadTownState());
      return;
    }

    // ---------- Feudal Village ----------
    if (feudalShop(shopId)) {
      const block = onlyBlock(serviceCtx.getHero(), svc);
      if (block && (svc.notFor || !await confirmTown(`${svc.name}: ${block} Continue anyway?`))) {
        if (svc.notFor) notice(block);
        return;
      }
      const ctx = villageContext({ ...serviceCtx, shopId, heroId: meId, getHero: posseApi.getHero, updateHero: posseApi.updateHero, heroesHere: () => posseApi.getHeroesAtShop(shopId), village: villageInfo });
      const io = Object.defineProperties({ allowed: !!block }, Object.getOwnPropertyDescriptors(ctx));
      const res = await performVillageService(svc.id, io);
      setServiceUi({ title: svc.name, used: res?.used, outcome: res?.log || ['Not available.'] });
      setState(loadTownState());
      return;
    }

    // ---------- Blasted Wastes Town ----------
    if (['desertMarketplace', 'temple', 'scavengerDoc', 'gladiatorArena'].includes(shopId)) {
      const res = await performWastesService(svc.id, {
        ...serviceCtx,
        flags: eventFlags(loadTownState(), shopId),
        gritReroll: async (rolls) => (await offerGritReroll(rolls, getLatestHero(meId) || hero, {
          promptChoice: uiApi.promptChoice, updateHero: posseApi.updateHero, heroId: meId, sides: 6,
        })).rolls,
        drawArtifact: () => {
          const { artifact, worldName } = drawWorldCardAndArtifact();
          return artifact ? { artifact, world: worldName } : null;
        },
        endVisit: () => posseApi.updateHero(meId, { chosenLocation: null, isDone: true }),
      });
      if (res) {
        setServiceUi({ title: svc.name, used: res.used, outcome: res.log });
        setState(loadTownState());
        return;
      }
    }

       // ---------- Frontier Outpost ----------
    if (shopId === 'frontierOutpost') {
      const ctx = {
        hero,
        posseApi,
        townStateApi,
        io: {
          roll: promptRoll,
          promptNumber: (label, opts) => promptNumber(label, opts),
          toast: (msg) => console.log('[FO]', msg),
        },
      };

      const foEvent = getFoEvent();
      const foRate = foRateFromEvent(foEvent);
      const FO_TEXT = {
        fo_bank_sell_dark_stone: [
          `You may sell Dark Stone shards at the Outpost Bank for <b>D6 × $${foRate}</b> each.`,
          'Roll once <i>per shard</i> at the time of sale.',
        ],
        fo_bank_hold_up: [
          'Make an <b>Agility 5+</b> test to rob the Outpost Bank.',
          'For each success, gain <b>D6 × $50</b>.',
          'For each <b>1</b> rolled, take <b>D6 Damage</b> during the shootout (ignores Defense).',
          'If you score <b>0 successes</b>, you are arrested and set to hang in the morning — make a <b>Cunning 3+</b> test to escape (<b>gain 20 XP</b> and leave Town for the rest of this stay).',
          'If you fail the escape, you are <b>hung at dawn</b> — your Hero is <b>killed</b>.',
        ],
      };
      const getFoDescriptionForItem = (item) =>
        FO_TEXT[String(item?.id || '')] || null;

      // Bank services
      if (
        svc.id === 'fo_bank_sell_dark_stone' ||
        svc.id === 'fo_bank_hold_up'
      ) {
        const res = await performOutpostBankService({
          serviceId: svc.id,
          ...ctx,
          frontierOutpostEvent: foEvent,
        });

        if (res?.log?.length) console.log(res.log.join('\n'));
        const ui = res?.ui || {
          title: svc.name,
          description:
            getFoDescriptionForItem(svc) ||
            (Array.isArray(svc.rules?.text) ? svc.rules.text : []),
          outcome: Array.isArray(res?.log) ? res.log : ['Performed.'],
        };
        setServiceUi(ui);
        setState(loadTownState());
        return;
      }

      // Training with soldiers
      if (svc.id === 'fo_train_with_soldiers') {
        const res = await performOutpostTrainingService({
          serviceId: svc.id,
          ...ctx,
        });
        if (res?.log?.length) console.log(res.log.join('\n'));
        const ui = res?.ui || {
          title: svc.name,
          description: Array.isArray(svc.rules?.text)
            ? svc.rules.text
            : [],
          outcome: Array.isArray(res?.log) ? res.log : ['Performed.'],
        };
        setServiceUi(ui);
        setState(loadTownState());
        return;
      }

      // Bounty board (separate handler)
      if (svc.id === 'fo_bounty_board') {
        const result = await performFrontierOutpostBounty({
          ...ctx,
          hero,
          note: (msg) =>
            uiApi.toast?.(msg) ?? console.log('[FO Bounty]', msg),
        });

        setServiceUi({
          title: svc.name,
          description:
            getFoDescriptionForItem(svc) ||
            (Array.isArray(svc.rules?.text) ? svc.rules.text : []),
          outcome: Array.isArray(result?.log)
            ? result.log
            : [
                result?.name || 'Bounty Result',
                result?.reward || result?.note || '',
              ].filter(Boolean),
        });

        setState(loadTownState());
        return;
      }
    }


    // ---------- Smuggler's Den ----------
    if (shopId === 'smugglersDen') {
      // Heroes without access may look, but cannot use services
      if (hasKeyword(hero, 'Law')) {
        notice(
          "Law heroes may not make deals in the Smuggler's Den. You can look around, but cannot use these services."
        );
        return;
      }

      const io = {
        roll: promptRoll,
        pay: (amount, label) => promptPay(hero, amount, label),
        promptNumber: (label, opts) =>
          promptNumber(label, opts),
        promptInjuryOrMutation: async (h) => {
          const rawInj =
            getInjuryList(h) ??
            h?.injuries ??
            h?.conditions?.injuries ??
            h?.status?.injuries ??
            [];
          const rawMut =
            getMutationList(h) ??
            h?.mutations ??
            h?.conditions?.mutations ??
            h?.status?.mutations ??
            [];

          const injuriesAll = Array.isArray(rawInj) ? rawInj : [];
          const mutationsAll = Array.isArray(rawMut) ? rawMut : [];

          const injuries = injuriesAll.filter(
            (c) => !c?.surgeryLocked
          );
          const mutations = mutationsAll.filter(
            (c) => !c?.surgeryLocked
          );

          const options = [
            ...injuries.map((c, i) => ({
              label: `Injury: ${
                c?.name || c?.title || 'Injury'
              }`,
              kind: 'injury',
              _idx: i,
              id: c?.id,
              name: c?.name,
            })),
            ...mutations.map((c, i) => ({
              label: `Mutation: ${
                c?.name || c?.title || 'Mutation'
              }`,
              kind: 'mutation',
              _idx: i,
              id: c?.id,
              name: c?.name,
            })),
          ];

          if (!options.length) {
            const lockedOnly =
              injuriesAll.length + mutationsAll.length > 0 &&
              injuries.length + mutations.length === 0;
            notice(
              lockedOnly
                ? 'All current Injuries/Mutations are "Too Far Gone". None can be operated on.'
                : 'No Injuries or Mutations found on this hero.'
            );
            return null;
          }

          if (options.length === 1) return options[0];

          const choice = await askTown({title:'Choose a condition',message:'Which condition should the surgeon treat?',options});
          return options[choice] ?? null;
        },
        promptYesNo: uiApi.promptYesNo,
        notify: (msg) => console.log('[Smugglers]', msg),
      };

      if (svc?.id === 'buy_round_of_shots') {
        const res = await performBuyRoundOfShots({
          hero,
          posseApi,
          ui: io,
        });
        applyActions(res?.actions);
        setServiceUi(
          res?.ui || {
            title: svc.name,
            outcome: [
              'Recovered +1 Grit and took D3 Wounds.',
            ],
          }
        );
        setState(loadTownState());
        return;
      }

      if (svc?.id === 'back_alley_doc') {
        const res = await performBackAlleyDoc({
          hero,
          posseApi,
          ui: io,
          svc,
        });
        applyActions(res?.actions);
        if (res?.patch)
          updateHero({
            id: hero.id || hero.localId,
            ...res.patch,
          });
        setServiceUi(
          res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      if (svc?.id === 'black_market_goods') {
        const res = await performBlackMarketGoods({
          hero,
          posseApi,
          ui: io,
          item: svc,
          shopId: 'smugglersDen',
        });
        applyActions(res?.actions);
        setServiceUi(
          res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      if (svc?.id === 'down_a_dark_road') {
        const res = await performDownDarkRoad({
          hero,
          posseApi,
          ui: io,
        });
        applyActions(res?.actions);
        setServiceUi(
          res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      if (svc?.id === 'join_bank_heist') {
        const res = await performBankHeist({
          hero,
          posseApi,
          ui: io,
        });
        applyActions(res?.actions);
        setServiceUi(
          res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      if (svc?.id === 'rustle_cattle') {
        const res = await performRustleCattle({
          hero,
          posseApi,
          ui: io,
        });
        applyActions(res?.actions);
        setServiceUi(
          res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      if (svc?.id === 'shady_contacts') {
        const res = await performShadyContacts({
          hero,
          posseApi,
          ui: io,
        });
        applyActions(res?.actions);
        setServiceUi(
          res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
        );
        setState(loadTownState());
        return;
      }

      setServiceUi({
        title: svc.name,
        description: Array.isArray(svc?.rules?.text)
          ? svc.rules.text
          : [],
        outcome: ['Performed.'],
      });
      setState(loadTownState());
      return;
    }

    // ---------- Gambling Hall ----------
    if (shopId === 'gamblingHall') {
      const heroView = withTotalStatsView(hero);

      // Context expected by gamblingHallServices.js
      const ghCtx = {
        // hero lookup
        getActiveHeroId: () => heroView.id || heroView.localId,
        getHeroById: (id) => {
          const h =
            getLatestHero(id) || null;
          return h ? withTotalStatsView(h) : null;
        },
        getHero: (id) => {
          const h =
            getLatestHero(id) || null;
          return h ? withTotalStatsView(h) : null;
        },

        // mutation-style updater
        updateHero: (id, patchOrFn) => {
          const target =
            getLatestHero(id) || {};
          const patch =
            typeof patchOrFn === 'function'
              ? patchOrFn(target)
              : patchOrFn || {};
          updateHero({ id, ...patch });
        },

        // UA markers → just bump unwantedAttention for now
        addCondition: (id, payload) => {
          if (payload?.type === 'UnwantedAttention') {
            const delta = Number(payload.delta || 1);
            posseApi.updateHero(id, (prev) => ({
              ...prev,
              unwantedAttention: (prev.unwantedAttention || 0) + delta,
            }));
          }
        },

        // "Heroes at this shop" (for Devil's Wheel jackpot)
        getHeroesAtShop: (sid) => posseApi.getHeroesAtShop(sid),

        // stat reader used by fallback doSkillCheck
        getEffectiveStat: (_id, stat) => getStat(stat),

        // logging — use visible toast from uiApi, not just console
        toast: (msg) => {
          if (typeof uiApi.toast === 'function') {
            uiApi.toast(msg);
          } else {
            try { console.log('[GamblingHall]', msg); } catch {}
          }
        },

        // choice prompt (needed for High Stakes Bet world/artifact selection)
        promptChoice: uiApi.promptChoice,

        // simple numeric prompt helper, matches ctx.promptNumber(msg, key?)
        promptNumber: message => askTown({kind:'number', title:'Enter a number', message}),
        promptYesNo: ({message,defaultValue}) => confirmTown(message || (defaultValue?'OK?':'Are you sure?'),'Yes'),

        // skill check — roll dice equal to the hero's stat value
        doSkillCheck: async (_heroId, { stat, target = 4, message = '', returnDetails = false } = {}) => {
          const rules = skillTest(getLatestHero(heroView.id || heroView.localId) || hero);
          const statVal = rules.dice(Math.max(1, getStat(stat) || 1));
          const mechLabel = `${stat} ${target}+ test (${statVal}d6)`;
          const label = message ? `${message}\n\n${mechLabel}` : mechLabel;
          const rolls = await promptRoll(statVal, 6, label);
          let arr = Array.isArray(rolls) ? rolls : [rolls];

          // Offer grit reroll
          const gritResult = await offerGritReroll(arr, getLatestHero(heroView.id || heroView.localId) || heroView, {
            promptChoice: uiApi.promptChoice,
            updateHero: (id, patchOrFn) => ghCtx.updateHero(id, patchOrFn),
            heroId: heroView.id || heroView.localId,
            sides: 6,
          });
          arr = gritResult.rolls;

          const successes = arr.filter((r) => rules.result(r) >= target).length;
          const passed = successes > 0;
          if (returnDetails) return { passed, rolls: arr, successes, gritRerolled: gritResult.rerolled };
          return passed;
        },
      };

      // If the service has its own exec() (e.g. games from gamblingHallGames),
      // call it directly so it gets the full uiApi and posseApi
      let res;
      if (typeof svc.exec === 'function') {
        res = await svc.exec(heroView, posseApi, uiApi);
      } else {
        res = await performGamblingHallService(
          svc.id || svc.name,
          {},
          ghCtx
        );
      }

      applyActions(res?.actions);

      // High Stakes Bet (event 12): if poker was won, award bonus artifact
      const isPokerGame = /poker/i.test(svc.id || svc.name || '');
      const pokerWon = isPokerGame && Array.isArray(res?.log) && res.log.some(l => /SUCCESS/i.test(l));
      if (pokerWon) {
        const ts = loadTownState() || {};
        if (ts.gamblingHallFlags?.firstPokerWinAwardsArtifact) {
          // Build world → artifact map from imported data
          const worldMap = {};
          for (const art of (otherWorldArtifacts || [])) {
            const w = art?.world || 'Unknown';
            if (!worldMap[w]) worldMap[w] = [];
            worldMap[w].push(art);
          }
          const worlds = Object.keys(worldMap).filter(w => worldMap[w]?.length);

          if (worlds.length) {
            // Randomly draw a World card
            const chosenWorld = worlds[Math.floor(Math.random() * worlds.length)];
            const pool = worldMap[chosenWorld] || [];
            const artifact = pool[Math.floor(Math.random() * pool.length)];

            if (artifact) {
              const artName = artifact.name || artifact.id || 'Artifact';
              const heroId = heroView.id || heroView.localId;
              const currentHero = getLatestHero(heroId) || heroView;
              const inv = Array.isArray(currentHero.inventory) ? [...currentHero.inventory] : [];
              inv.push({
                ...newItem(artifact),
                name: artName,
                slot: artifact.slot || 'Misc',
                type: artifact.type || 'Artifact',
                originWorld: chosenWorld,
                source: 'High Stakes Bet',
              });
              updateHero({ id: heroId, inventory: inv });

              // Format artifact details for display
              const detailLines = [];
              if (artifact.effects && typeof artifact.effects === 'object') {
                const stats = Object.entries(artifact.effects)
                  .map(([k, v]) => `${k}: ${v > 0 ? '+' : ''}${v}`)
                  .join(', ');
                if (stats) detailLines.push(`Stats: ${stats}`);
              }
              if (artifact.range != null) detailLines.push(`Range: ${artifact.range}`);
              if (artifact.shots != null) detailLines.push(`Shots: ${artifact.shots}`);
              if (Array.isArray(artifact.rules) && artifact.rules.length) detailLines.push(...artifact.rules);
              if (artifact.weight != null) detailLines.push(`Weight: ${artifact.weight}`);
              if (artifact.darkStone) detailLines.push('Contains Dark Stone');
              if (artifact.upgradeSlots) detailLines.push(`Upgrade Slots: ${artifact.upgradeSlots}`);
              const artDetails = detailLines.join('\n');

              if (res.log) res.log.push(`High Stakes Bet: Drew ${chosenWorld} Artifact — ${artName}.`);
              uiApi.toast?.(`High Stakes Bet: Drew ${artName} from ${chosenWorld}!`);

              await uiApi.promptChoice?.(
                `HIGH STAKES BET — ARTIFACT DRAWN!\n\nWorld: ${chosenWorld}\nArtifact: ${artName}\n\n${artDetails}`,
                [{ label: 'Continue' }]
              );
            }
          }

          // Clear the flag (one-time reward)
          saveTownState({
            ...ts,
            gamblingHallFlags: {
              ...(ts.gamblingHallFlags || {}),
              firstPokerWinAwardsArtifact: false,
            },
          });
        }
      }

      if (res?.log?.length) console.log(res.log.join('\n'));
      setServiceUi(
        res?.ui || {
          title: svc.name,
          description: Array.isArray(svc?.rules?.text)
            ? svc.rules.text
            : [],
          outcome: Array.isArray(res?.log)
            ? res.log
            : ['Performed.'],
        }
      );
      setState(loadTownState());
      return;
    }

    // ---------- Sheriff's Office ----------
    if (shopId === 'sheriffsOffice') {
      const getStatSheriff = (h, statName) => {
        try {
          const totals = window.__sobTotals?.(h);
          const fromTotals =
            totals?.[statName] ?? totals?.stats?.[statName];
          if (Number.isFinite(fromTotals)) return fromTotals;
        } catch {}
        const byFlat = h?.[statName];
        if (Number.isFinite(byFlat)) return byFlat;
        const byStats = h?.stats?.[statName];
        if (Number.isFinite(byStats)) return byStats;
        if (typeof byFlat === 'string') {
          const m = byFlat.match(/\d+/);
          if (m) return Number(m[0]);
        }
        if (typeof byStats === 'string') {
          const m = byStats.match(/\d+/);
          if (m) return Number(m[0]);
        }
        return NaN;
      };

      const res = await performSheriffsOfficeService({
        minesThreats: adventure?.minesThreats,
        hero,
        svc,
        ui: uiApi,
        posseApi,
        getStat: getStatSheriff,
      });
      applyActions(res?.actions);
      if (res?.used !== false && (svc.endsVisit || res?.endsVisit)) posseApi.updateHero(hero.id || hero.localId, { chosenLocation: null, isDone: true });
      setServiceUi({ title: svc.name, used: res?.used, outcome: res?.log || [], ...(res?.ui || {}) });
      setState(loadTownState());
      return;
    }

    // ---------- Mining Operation ----------
    if (shopId === 'miningOperation') {
      const moId = hero.id || hero.localId;

      // Enforce "1 of 3 Work Down in the Tunnels per Location Visit"
      const workIds = ['mo_work_refinery', 'mo_work_fungus_farms', 'mo_work_mines'];
      if (workIds.includes(svc.id)) {
        const usedAny = workIds.some((wid) => (getVisitCount(wid) || 0) > 0);
        if (usedAny) {
          notice('You may only do 1 of the 3 "Work Down in the Tunnels" services per visit.');
          return;
        }
      }

      const moCtx = {
        ui: uiApi,
        getActiveHeroId: () => moId,
        getHeroById: (hid) => getLatestHero(hid) || null,
        getHero: (hid) => getLatestHero(hid) || null,
        updateHero: posseApi.updateHero,
      };
      const res = await performMiningOperationService(svc.id, {}, moCtx);
      applyActions(res?.actions);
      if (workIds.includes(svc.id)) {
        // Mark all 3 as used so the UI grays them out
        workIds.forEach((wid) => incVisitCount(wid));
      }
      if (res?.log?.length) console.log(res.log.join('\n'));
      setServiceUi(
        res?.ui || { title: svc.name, outcome: res?.log || ['Performed.'] }
      );
      setState(loadTownState());
      return;
    }

    // ---------- Services the app has no rules for ----------
    setServiceUi({
      title: svc.name,
      used: false,
      description: [svc.rules?.text].flat().filter(Boolean),
      outcome: ['The app cannot do this one yet. Follow the text on the card and change your Hero by hand.'],
    });
  };

  // ------- Buy (items/tokens/injections) -------
  const canAfford = (cost = {}) => {
    if (typeof cost === 'number') return (hero.gold ?? 0) >= cost;
    if (!cost || typeof cost !== 'object') return true;
    return (
      (hero.gold ?? 0) >= (cost.gold ?? 0) &&
      (hero.darkStone ?? 0) >= (cost.darkStone ?? 0) &&
      (hero.scrap ?? 0) >= (cost.scrap ?? 0) &&
      (hero.tech ?? 0) >= (cost.tech ?? 0)
    );
  };

  const isTransportItem = (item) =>
    item?.transport?.type ||
    (Array.isArray(item?.tags) &&
      item.tags.includes('Transport'));
  const isStageCoach = (item) =>
    item?.transport?.type === 'StageCoach' ||
    (Array.isArray(item?.tags) &&
      item.tags.includes('Stage Coach'));
  const posseHasStageCoach = (ps) =>
    ps.some(
      (h) =>
        Array.isArray(h?.inventory) &&
        h.inventory.some((it) => isStageCoach(it))
    );
  const heroHasTransport = (h) =>
    Array.isArray(h?.inventory) &&
    h.inventory.some((it) => it?.transport?.type);

  // Listings and checkout must apply the same modifiers in the same order.
  const shopPrice = item => {
    if (feudalShop(openLocationId)) {
      const today = villagePrice(item?.cost ?? item?.value, eventFlags(state, openLocationId), { holy: hasKeyword(hero, 'Holy'), shopId: openLocationId });
      return heroPrice(hero, townType.price(openLocationId, today, item), daily.price);
    }
    const adjusted = applyShopPriceMods(getCost(item), state, openLocationId);
    return heroPrice(hero, townType.price(openLocationId, adjusted), daily.price);
  };

  const handleBuy = async (shopId, item, idx = 0) => {
    if (
      shopId === 'docsOffice' &&
      (item?.id === 'doc_treat_corruption' ||
        item?.id === 'doc_surgery')
    ) {
      await handlePerform(shopId, item, idx);
      return;
    }

    if (hero.chosenLocation !== shopId) return;
    if (!item) return;

    // "Samurai Only": not every class's printed keywords are on file, so ask instead of blocking.
    const only = feudalShop(shopId) && onlyBlock(hero, item);
    if (only && !await confirmTown(`${item.name}: ${only} Continue anyway?`)) return;

    // Smuggler's Den — heroes without access may look but cannot buy
    if (shopId === 'smugglersDen' && hasKeyword(hero, 'Law')) {
      notice(
        "Law heroes may not buy from the Smuggler's Den. You can look around, but cannot purchase anything here."
      );
      return;
    }

    // Indian Trading Post — Tribal Tent gating
    if (shopId === 'indianTradingPost') {
      const restricted =
        Array.isArray(item?.keywords) &&
        item.keywords.some(
          (k) =>
            String(k).toLowerCase() === 'restricted:tribalorscout'
        );
      if (restricted && !canUseTribalTent(hero)) {
        notice(
          'Only Tribal or Scout heroes may purchase from the Tribal Tent.'
        );
        return;
      }
    }

    // Doc's Office purchases. Tokens go to the Side Bag like in any other shop.
    if (shopId === 'docsOffice' && !isTokenPurchase(item)) {
      const io = {
        pay: (amount, label) => promptPay(hero, amount, label),
        roll: promptRoll,
        promptNumber: (label, opts) =>
          promptNumber(label, opts),
        notify: (msg) => console.log('[Doc]', msg),
        alert: (msg) => notice(msg),
      };

      if (isInjection(item)) {
        const { actions, patch, log } = await performInjectionPurchase({
          hero,
          item,
          townState: state,
          io,
        });
        if (patch) updateHero(patch);
        applyActions(actions);
        if (log?.length) console.log(log.join('\n'));
        setState(loadTownState());
        return;
      }

      const { actions, patch, log } = await performDocItemPurchase({
        hero,
        item,
        io,
      });
      if (patch) updateHero(patch);
      applyActions(actions);
      if (log?.length) console.log(log.join('\n'));
      setState(loadTownState());
      return;
    }

    // Rituals attempted via "Buy" -> route to Perform
    if (
      isRitualService(item) ||
      isBanishCorruptionService(item) ||
      isResurrectionService(item)
    ) {
      await handlePerform(shopId, item, idx);
      return;
    }

    // Restrictions — class gate via allowedClasses
    if (item?.restrictions?.allowedClasses) {
      const allowed = item.restrictions.allowedClasses.map(String);
      const heroClass = String(
        hero?.heroClass || hero?.class || hero?.name || ''
      );
      if (!allowed.includes(heroClass)) {
        notice(`Only ${allowed.join('/')} may purchase this.`);
        return;
      }
    }

    // One Mount per hero
    const isMount =
      item?.slot === 'Mount' ||
      (Array.isArray(item?.tags) &&
        item.tags.includes('Mount')) ||
      item?.transport?.type === 'Horse';
    const heroHasMount =
      Array.isArray(hero?.inventory) &&
      hero.inventory.some(
        (it) =>
          isMount &&
          (it?.slot === 'Mount' ||
            it?.tags?.includes('Mount'))
      );
    if (isMount && heroHasMount) {
      notice(
        'You already have a Mount. A hero can only own one Mount at a time.'
      );
      return;
    }

    const itemId = getItemId(item, idx);
    const costAdjusted = shopPrice(item);
    let costObj = normalizeCostObject(costAdjusted);

    // Smuggler's Den — Black Market pricing (for tagged Black Market goods)
    if (openLocationId === 'smugglersDen') {
      const isBlackMarket =
        Array.isArray(item?.tags) &&
        item.tags.some((t) =>
          /black\s*market/i.test(String(t))
        );
      if (isBlackMarket) {
        const picked = await askTown({title:'Black Market price die',message:'Choose your D6 result or roll digitally.',
          options:[1,2,3,4,5,6,'Roll digitally'],faces:true});
        if (picked==null) return;
        const raw = picked+1;
        const die = (() => {
          const n = Math.floor(Number(raw));
          if (!Number.isFinite(n) || n < 1 || n > 6)
            return Math.floor(Math.random() * 6) + 1;
          return n;
        })();
        const surcharge = die * 25;
        const goldBase = Number(costObj?.gold || 0);
        costObj = {
          ...(costObj || {}),
          gold: goldBase + surcharge,
        };
      }
    }

    if (!canAfford(costObj)) {
      notice('Cannot afford.');
      return;
    }

    // --- Transport limits ---
    if (isTransportItem(item)) {
      if (isStageCoach(item)) {
        if (posseHasStageCoach(posse)) {
          notice(
            'Your posse already owns a Stage Coach (limit 1 per posse).'
          );
          return;
        }
      } else {
        if (heroHasTransport(hero)) {
          notice(
            'You already own a Transport. A hero can only own one Transport at a time.'
          );
          return;
        }
      }
    }

    // Weight guard for regular gear (token buys have no weight)
    if (
      !isTokenPurchase(item) &&
      willExceedCarryLikeGearTab(hero, item)
    ) {
      const cap = getCarryCapacityLikeGearTab(hero);
      const cur = getTotalLoad(hero);
      const w = getItemWeight(item);
      notice(
        `Too heavy to carry. Capacity ${cur}/${cap}. Item weighs ${w}. Make room first.`
      );
      return;
    }

    // Token purchases
    if (isTokenPurchase(item)) {
      const perVisitLimit =
        item.purchaseLimitPerVisit ||
        item?.rules?.purchaseLimitPerVisit ||
        null;
      if (perVisitLimit) {
        const used = getVisitCount(itemId);
        if (used >= perVisitLimit) {
          notice(
            'You are at the per-visit limit for this token.'
          );
          return;
        }
      }

      const grant =
        tokenGrant(item);
      const amount = Number(grant.amount || 1);
      const type = String(
        grant.type || item.name || 'Token'
      );

      const saved = await buy(hero.id || hero.localId,costObj,h=>({sidebags:nextSideBag(h,type,amount)}),
        perVisitLimit ? {visitKey:stockKey(itemId),limit:perVisitLimit} : {});
      if (saved && !perVisitLimit) incVisitCount(itemId);
      return;
    }

    // Loose Scrap goes to the Hero's Scrap, not into the inventory.
    if (item.id === 'mo_scrap_heap') {
      const got = rollPeril();
      if (!await buy(hero.id || hero.localId, costObj, (h) => ({ scrap: (Number(h.scrap) || 0) + got }))) return;
      notice(`You gain ${got} Scrap Tokens (Peril Die).`);
      return;
    }

    // Conversion is a blessing on the Hero, not something to carry.
    if (item.id === 'ch_conversion') {
      if (hasKeyword(hero, 'Holy')) {
        notice('Holy Heroes cannot be Converted.');
        return;
      }
      const blessing = newItem({ ...item, name: 'Conversion', slot: 'Blessing', mods: { Spirit: 1 } });
      await buy(hero.id || hero.localId, costObj, (h) => ({ gear: { ...(h.gear || {}), Blessing: blessing }, keywords: addKeyword(h, 'Holy') }), {allow:h=>!hasKeyword(h,'Holy')});
      return;
    }

    // Regular gear purchase
    const bought = newItem({ ...item, id: itemId });
    await buy(hero.id || hero.localId,costObj,h=>({inventory:[...(h.inventory || []),bought]}),{
      stageCoach:isTransportItem(item) && isStageCoach(item),
      allow:h=>!willExceedCarryLikeGearTab(h,item) &&
        !(isTransportItem(item) && !isStageCoach(item) && heroHasTransport(h)) &&
        !(isMount && h.inventory?.some(i=>i.slot==='Mount'||i.tags?.includes('Mount')))
    });
  };

  // ---------- rare find helpers ----------
  const readRareFind = (shopId) => {
    const s = state || loadTownState();
    return s?.shopMods?.[shopId]?.rareFind || null;
  };
  const clearRareFind = (shopId) => {
    const s = loadTownState();
    const cur = s.shopMods?.[shopId] || {};
    const next = { ...cur };
    delete next.rareFind;
    s.shopMods = {
      ...(s.shopMods || {}),
      [shopId]: next,
    };
    saveTownState(s);
    setState(loadTownState());
  };
  const handleBuyRareFind = async (shopId) => {
    if (hero.chosenLocation !== shopId) {
      notice('Visit this location first.');
      return;
    }
    const rf = readRareFind(shopId);
    if (!rf || !rf.artifact) return;

    const priceDS = Number(rf.priceDS || 0);
    const dsOnHero = Number(hero.darkStone ?? 0);
    if (dsOnHero < priceDS) {
      notice(`Not enough Dark Stone (need ${priceDS}).`);
      return;
    }

    if (
      willExceedCarryLikeGearTab(hero, rf.artifact)
    ) {
      const cap = getCarryCapacityLikeGearTab(hero);
      const cur = getTotalLoad(hero);
      const w = getItemWeight(rf.artifact);
      notice(
        `Too heavy to carry. Capacity ${cur}/${cap}. Artifact weighs ${w}. Make room first.`
      );
      return;
    }

    const bought = newItem(rf.artifact);
    if (!await buy(hero.id || hero.localId,{darkStone:priceDS},h=>({inventory:[...(h.inventory || []),bought]}),
      {once:true,key:'rare:'+shopId+':'+(rf.artifact.id || rf.artifact.name),allow:h=>!willExceedCarryLikeGearTab(h,rf.artifact)})) return;

    clearRareFind(shopId);
    notice(
      `Purchased Artifact: ${rf.artifact.name} for ${priceDS} Dark Stone.`
    );
  };

  // allowed shops: filter by current town (world), then by lodging (Camp limitation)
  const allowedShops = Object.entries(shopDataById).filter(([id, s]) => {
    // Camp Site is always available if staying at Camp
    if (id === 'campSiteTents') {
      return hero.lodging === 'Camp' && !feudal;
    }
    // A Village's Camp Site can be visited on any Day.
    if (id === 'villageCamp') return feudal;
    // Only show locations belonging to the active town
    if (!activeTownIds.includes(id) || townType.absent(id)) return false;
    // Camp lodging restricts to camp only
    if (hero.lodging === 'Camp') return CAMP_SHOPS.includes(id);
    return true;
  });
  const visibleShops = allowedShops.filter(([,s]) =>
    !locationQuery.trim() || (s.name || '').toLowerCase().includes(locationQuery.trim().toLowerCase()));

  // derive subshop + categories
  const shop = openLocationId
    ? shopDataById[openLocationId]
    : null;
  const subshops =
    shop && Array.isArray(shop.shops)
      ? shop.shops
      : null;
  const activeSubshop =
    subshops?.find((s) => s.id === openSubshopId) ||
    (subshops ? subshops[0] : null);

  const shopForCategories = activeSubshop
    ? activeSubshop.id
      ? activeSubshop
      : { ...activeSubshop, id: openLocationId }
    : shop
    ? shop.id
      ? shop
      : { ...shop, id: openLocationId }
    : null;

  const categories = buildCategoriesForShop(
    shopForCategories,
    tabsByShop
  ).filter((c) => hexServicesOn || c.id !== 'hexServices');
  const activeCat =
    categories.find((c) => c.id === openSubcatId) ||
    categories[0];
  const entries = openLocationId === 'temple' ? forIdol(activeCat?.entries || [], state?.templeIdol) : (activeCat?.entries || []).filter((e) => !e.villageType || e.villageType === townType.typeId);
  // Keep the source index for purchases and per-visit tracking even when filtering.
  const offers = entries.map((entry,idx)=>({
    idx, item: openLocationId==='indianTradingPost' ? normalizeINDIAN_TP_Item(entry) : entry,
  })).filter(({item})=>item && matchesOffer(item, offerQuery));
  const visitNote = ejected ? 'Ejected from town'
    : !hero.lodging ? 'Choose lodging above before visiting.'
    : hero.chosenLocation && hero.chosenLocation !== openLocationId
      ? 'Browsing only · Already visited '+(shopDataById[hero.chosenLocation]?.name || 'another location')
    : !hero.chosenLocation ? 'Browsing only · Visit to buy or use services.' : '';

  const debugMode = isDebugMode(state);

  const handleDebugResetDay = async () => {
    const townStockDay = globalThis.crypto?.randomUUID?.() || String(Date.now());
    if (!await commitInventory([],(_,latest)=>sameTown(adventure,latest)
      ? {heroes:[],town:{townVisitCounts:{},townStockDay}} : null,townContext)) {
      notice('Day not reset. Check the latest Town and connection.');
      return;
    }
    const s = loadTownState();
    const day = s.day || 1;
    s.visitByDay[day] = {};
    s.dailyEventByDay[day] = { drawn: false, card: null, drawerId: null, at: null };
    s.dayMods = {};
    saveTownState(s);
    resetAllLocationEvents();
    resetAllEngineEvents();
    posse.forEach((h) => {
      const id = h.id || h.localId;
      if (id) updateHero({ id, chosenLocation: '', isDone: false, lodging: '' });
    });
    setOpenLocationId(null);
    setOpenSubshopId(null);
    setOpenSubcatId(null);
    setServiceUi(null);
    setVisitPurchases({});
    setState(loadTownState());
  };

  return (
    <div className="hero-town">
      {townSheet}

      <div className="town-row">
        <h2 className="text-xl font-bold">
          {townLabel}
        </h2>
        <select aria-label="Town dice mode" value={diceMode} onChange={e=>changeDice(e.target.value)}>
          <option value="auto">Dice · Auto</option>
          <option value="manual">Dice · Manual</option>
        </select>
        {debugMode && (
          <button
            onClick={handleDebugResetDay}
            className="px-3 py-1 text-xs font-bold rounded bg-red-600 text-white hover:bg-red-700 border border-red-800"
          >
            Reset Day (Debug)
          </button>
        )}
      </div>
      {isDead(hero) && (
        <div role="alert" className="mb-3 rounded border border-red-700 bg-red-50 p-3 text-sm text-stone-900">
          <strong>{hero.name || 'This Hero'} is dead.</strong>{' '}
          Another Hero can pay for a Resurrection at the Church.
          {hero.hanged && (
            <>
              {' '}The Posse can also save this Hero by winning the Hanging High Town Adventure.
              <button
                type="button"
                className="btn mt-2 min-h-[44px]"
                onClick={async () => await confirmTown('Did the Posse rescue '+hero.name+' in Hanging High?') && posseApi.updateHero(resolvedHeroId, (h) => revivePatch(h, 1))}
              >
                Rescued in Hanging High
              </button>
            </>
          )}
        </div>
      )}
      <div className="town-wallet">
        {hero.lodging && <strong>{feudal && hero.lodging === 'Hotel' ? 'Inn' : hero.lodging}</strong>}
        {ejected && <strong role="alert">Ejected from town</strong>}
        {hero.gold != null && <span>Gold <b>${hero.gold}</b></span>}
        {hero.darkStone != null && <span>Dark Stone <b>{hero.darkStone}</b></span>}
        {hero.scrap != null && <span>Scrap <b>{hero.scrap}</b></span>}
        {hero.tech != null && <span>Tech <b>{hero.tech}</b></span>}
        {(hero.currentGrit ?? hero.grit ?? hero.stats?.Grit) != null &&
          <span>Grit <b>{hero.currentGrit ?? hero.grit ?? hero.stats?.Grit}</b></span>}
        {(hero.unwantedAttention ?? hero.unwanted) != null &&
          <span>Unwanted <b>{hero.unwantedAttention ?? hero.unwanted}</b></span>}
      </div>

      {!ejected && <ol className="town-steps" aria-label="Town day">
        {['Lodging','Location','Done'].map((label,i)=>{
          const step=hero.isDone ? 2 : hero.lodging ? 1 : 0;
          return <li key={label} aria-current={step===i?'step':undefined}>{i<step?'✓':i+1} {label}</li>;
        })}
      </ol>}
      <TownStatusTracker state={state} />
      <TownEvents adventure={adventure} type={townType.type}/>
      {townType.type && (
        <details className="border p-3 rounded bg-yellow-50 mb-3 text-base">
          <summary className="min-h-[44px] cursor-pointer py-2 font-bold">{townType.type.name}</summary>
          <ul className="list-disc pl-5 space-y-1">{townType.type.special.map((t) => <li key={t}>{t}</li>)}</ul>
          {townType.type.name === 'River Town' && <p className="mt-2 text-sm">Shop prices already include the +$10. Add it yourself for services, and for Gold from gambling or selling.</p>}
        </details>
      )}

      {/* Lodging selection */}
      {!hero.lodging && (
        <div className="town-box">
          <h3>Choose lodging</h3>
          <p>The {feudal ? 'Inn' : 'Hotel'} allows any location. Camping limits your next day to the Camp Site and its events.</p>
          <div className="town-pair">
            <button
              className="btn btn-primary"
              onClick={() => {
                const id =
                  hero.id || hero.localId;
                if (!id) return;
                updateHero({
                  id,
                  lodging: 'Hotel',
                });
              }}
            >
              {feudal ? 'Stay at the Inn' : 'Stay at Hotel'}
            </button>
            <button
              className="btn btn-secondary"
              onClick={() => {
                const id =
                  hero.id || hero.localId;
                if (!id) return;
                updateHero({
                  id,
                  lodging: 'Camp',
                });
              }}
            >
              Camp Outside
            </button>
          </div>
        </div>
      )}

      {/* Locations */}
      <section className="town-directory" ref={directory} tabIndex={-1}>
        <div className="town-row">
          <h3>Locations</h3>
          {hero.chosenLocation && shopDataById[hero.chosenLocation] &&
            <span>Visited · {shopDataById[hero.chosenLocation].name}</span>}
        </div>
        {allowedShops.length > 4 && <input type="search" aria-label="Find a location"
          placeholder="Find a location" value={locationQuery} onChange={e=>setLocationQuery(e.target.value)}/>}
        {!visibleShops.length && locationQuery && <button className="btn" onClick={()=>setLocationQuery('')}>Show all locations</button>}
        <div className="town-locations">
        {visibleShops.map(([sid, s]) => {
          const isVisited = hero.chosenLocation === sid;
          const isSmugglers = sid === 'smugglersDen';
          const lawWarning = isSmugglers && hasKeyword(hero, 'Law');
          const isDestroyed = isLocationDestroyed(sid) || !!townType.closed(sid);

          return (
            <button
              key={sid}
              className={`btn justify-between ${
                isDestroyed
                  ? 'btn-outline opacity-50 line-through'
                  : isVisited
                  ? 'btn-success'
                  : lawWarning
                  ? 'btn-outline border-red-400 text-red-700'
                  : 'btn-outline'
              }`}
              aria-expanded={openLocationId===sid}
              onClick={() => {
                if (openLocationId === sid) {
                  locationPanel.current?.scrollIntoView({block:'start'});
                  return;
                }
                requestedLocation.current = true;
                handleOpenLocation(sid);
              }}
              title={
                isDestroyed
                  ? 'This location is destroyed and cannot be visited this town stay.'
                  : lawWarning
                  ? 'Law heroes are not welcome here. You may look around, but cannot buy anything or use services.'
                  : ''
              }
            >
              <span>{s.name}</span>
              {isDestroyed && (
                <span className="ml-2 text-xs text-red-600">
                  (Closed)
                </span>
              )}
              {isVisited && !isDestroyed && (
                <span className="ml-2 text-xs">
                  (Visited)
                </span>
              )}
            </button>
          );
        })}
        </div>
      </section>

      {/* Location panel */}
      {openLocationId && (
        <div className="town-box town-shop" ref={locationPanel} tabIndex={-1}>
          <div className="town-row town-shop-head">
            <div>
              <h3 className="font-bold text-lg">
                {safeText(
                  shop?.name,
                  'Location'
                )}
              </h3>

              <div className="shop-balance" aria-label="Available funds" aria-live="polite">
                <span>${hero.gold ?? 0}</span>
                <span>{hero.darkStone ?? 0} Dark Stone</span>
                {!!hero.scrap && <span>{hero.scrap} Scrap</span>}
                {!!hero.tech && <span>{hero.tech} Tech</span>}
              </div>
            </div>
            <div className="flex gap-2">
              <button
                className="btn btn-secondary"
                onClick={() => {
                  handleCloseLocation();
                  directory.current?.focus({preventScroll:true});
                  directory.current?.scrollIntoView({block:'start'});
                }}
              >
                Close
              </button>
              {!hero.chosenLocation && (
                <button
                  className="btn btn-primary"
                  disabled={!canVisit}
                  title={ejected ? "You have been ejected from town and cannot visit locations" : !hero.lodging ? "Choose lodging first" : ""}
                  onClick={() =>
                    handleVisit(
                      openLocationId
                    )
                  }
                >
                  Visit
                </button>
              )}
            </div>
          </div>
          <p className="shop-access">{visitNote || 'Visiting today · '+(hero.name || 'Hero')}</p>
          {townType.type?.name==='River Town' &&
            <p className="shop-warning">Item prices include $10. Add $10 manually for services, gambling winnings and sales.</p>}
          {/* Description / rules */}
          {shop?.description && (
            <p className="italic text-sm mb-2 mt-2">
              {shop.description}
            </p>
          )}
          {Array.isArray(shop?.rules) &&
            shop.rules.length > 0 && (
              <ul className="list-disc list-inside mb-2">
                {shop.rules.map(
                  (rule, idx) => (
                    <li
                      key={idx}
                      className="text-sm"
                    >
                      {rule}
                    </li>
                  )
                )}
              </ul>
            )}

                           {/* Event Card */}
                   <TownEventCard
            key={`${openLocationId}-${eventNonce}`}
            shopId={openLocationId} askTown={askTown}
            onSetRoll={(n) => {
              setLocEventRoll(openLocationId, n);
              setState(loadTownState());
              window.dispatchEvent(new Event('sobTownStateChanged'));
              setEventNonce((x) => x + 1);
            }}
            visiting={hero.chosenLocation === openLocationId}
            shown={peeked === openLocationId + state.day} onShow={() => setPeeked(openLocationId + state.day)}
            onResolve={() => resolveShopEvent(openLocationId)}
          />




          {serviceUi && <ServiceResult result={serviceUi}/>}

          {/* Subshops */}
          {Array.isArray(subshops) &&
            subshops.length > 0 && (
              <div className="shop-subshops" role="group" aria-label="Departments">
                {subshops.map((s) => (
                  <button
                    key={s.id} aria-pressed={activeSubshop?.id===s.id}
                    className={`btn btn-sm ${
                      openSubshopId === s.id
                        ? 'btn-primary'
                        : 'btn-outline'
                    }`}
                    onClick={() => {
                      setOpenSubshopId(
                        s.id
                      );
                      setOpenSubcatId(null);
                    }}
                  >
                    {safeText(
                      s.name,
                      s.id
                    )}
                  </button>
                ))}
              </div>
            )}

          {categories.length>0 && <div className="shop-filters">
            <label>Category
              <select aria-label="Shop category" value={activeCat.id}
                onChange={e=>setOpenSubcatId(categories[e.target.selectedIndex].id)}>
                {categories.map(cat=>{
                  const locked = openLocationId==='smugglersDen' && cat.id==='outlaw' && !hasKeyword(hero,'Outlaw');
                  return <option key={cat.id} value={cat.id} disabled={locked}>
                    {safeText(cat.label || labelForCategory(cat.id), cat.id)}{locked ? ' · Outlaw only' : ''}
                  </option>;
                })}
              </select>
            </label>
            {(entries.length>3 || offerQuery) && <input type="search" value={offerQuery}
              onChange={e=>setOfferQuery(e.target.value)} aria-label="Search this category"
              placeholder="Search this category"/>}
            <span role="status">{offerQuery ? offers.length+' of '+entries.length : entries.length} {entries.length===1?'listing':'listings'}</span>
          </div>}

          <TownTypeGoods hero={hero} rules={townType} shopId={openLocationId} bought={adventure?.townBought} buy={buy}
            canBuy={hero.chosenLocation === openLocationId && !(openLocationId === 'smugglersDen' && hasKeyword(hero, 'Law'))}
          />

          {openLocationId === 'temple' && templeIdols[state?.templeIdol] && (
            <p className="mt-3 text-sm"><strong>Idol: {templeIdols[state.templeIdol].name}.</strong> Only this Idol's Blessing, items and services are here during this Town Stay.</p>
          )}

          <div className="shop-list">
            {!entries.length && <p>No entries in this category.</p>}
            {!!entries.length && !offers.length && <div className="town-row">
              No matching listings.
              <button className="btn" onClick={()=>setOfferQuery('')}>Clear search</button>
            </div>}
            {offers.map(({item,idx}) => {

              const isSmugs =
                openLocationId ===
                'smugglersDen';
              const heroIsLaw =
                hasKeyword(hero, 'Law');
              const heroIsOutlaw =
                hasKeyword(hero, 'Outlaw');

              const outlawTagged =
                (Array.isArray(item?.tags) &&
                  item.tags.some((t) =>
                    /outlaw\s*only/i.test(
                      String(t)
                    )
                  )) ||
                !!item?.restrictions
                  ?.outlawOnly;

              const gatedByLaw =
                isSmugs && heroIsLaw;
              const gatedOutlaw =
                isSmugs &&
                outlawTagged &&
                !heroIsOutlaw;

              const costRaw = shopPrice(item);
              const costObj =
                typeof costRaw ===
                  'number' ||
                (costRaw &&
                  typeof costRaw ===
                    'object')
                  ? typeof costRaw ===
                    'number'
                    ? { gold: costRaw }
                    : costRaw
                  : null;

              const isDocMedical =
                item?.id === 'doc_surgery' ||
                item?.id ===
                  'doc_treat_corruption';

              let looksService =
                String(item?.type || '')
                  .toLowerCase() ===
                  'service' ||
                (Array.isArray(item?.tags) &&
                  item.tags
                    .map(String)
                    .includes('Service')) ||
                isDocMedical ||
                isInjection(item) ||
                (!isTokenPurchase(item) &&
                  !item.slot &&
                  !(
                    item.type &&
                    String(
                      item.type
                    )
                      .toLowerCase()
                      .includes('gear')
                  ) &&
                  !item.value &&
                  (isRitualService(item) ||
                    isBanishCorruptionService(
                      item
                    ) ||
                    (typeof item.cost !==
                      'number' &&
                      (typeof item.cost !==
                        'object' ||
                        item.cost ===
                          null)) ||
                    'resultTable' in item ||
                    'requirement' in item ||
                    String(
                      item?.name || ''
                    )
                      .toLowerCase()
                      .includes(
                        'surgery'
                      )));

              const afford = costObj
                ? canAfford(costObj)
                : true;
              const canBuy =
                hero.chosenLocation ===
                  openLocationId &&
                afford &&
                !gatedByLaw &&
                !gatedOutlaw;

              const idForCount = getItemId(
                item,
                idx
              );
              const perVisitLimit =
                item.purchaseLimitPerVisit ||
                item?.rules
                  ?.purchaseLimitPerVisit ||
                null;
              const usedCount =
                isTokenPurchase(item)
                  ? getVisitCount(
                      idForCount
                    ) || 0
                  : 0;
              const atLimit =
                isTokenPurchase(item) &&
                perVisitLimit &&
                usedCount >=
                  perVisitLimit;

              const hands =
                deriveHandsRequired(item);
              const weight = Number(
                item?.weight || 0
              );
              const dsCost =
                typeof costObj === 'object'
                  ? Number(
                      costObj?.darkStone ||
                        0
                    )
                  : 0;

              // Dark Stone contained vs cost
              let dsCarry = Number(
                item?.grantsCurrency?.darkStone ||
                  item?.carries?.darkStone ||
                  0
              );
              if (!dsCarry && item?.darkStone === true) {
                dsCarry = 1;
              }
              const dsShown =
                dsCarry > 0
                  ? dsCarry
                  : dsCost > 0
                  ? dsCost
                  : 0;

              // Decide which action is primary
              const showBuyPrimary =
                !(
                  String(item?.type || '')
                    .toLowerCase() ===
                  'service'
                ) &&
                (!looksService ||
                  isTokenPurchase(item) ||
                  !!item.slot ||
                  String(
                    item?.type || ''
                  )
                    .toLowerCase()
                    .includes('gear'));

              // Restrictions label for display
              const restrictionsLabel = (() => {
                const lines = [];

                if (
                  Array.isArray(
                    item.restrictions
                  )
                ) {
                  lines.push(
                    item.restrictions.join(
                      ' | '
                    )
                  );
                } else if (
                  item.restrictions &&
                  typeof item.restrictions ===
                    'object'
                ) {
                  if (
                    Array.isArray(
                      item.restrictions
                        .allowedClasses
                    )
                  ) {
                    lines.push(
                      `Only ${item.restrictions.allowedClasses.join(
                        '/'
                      )}`
                    );
                  }
                  if (
                    item.restrictions
                      .outlawOnly
                  ) {
                    lines.push(
                      'Outlaw Only'
                    );
                  }
                  if (
                    item.restrictions
                      .note
                  ) {
                    lines.push(
                      String(
                        item
                          .restrictions
                          .note
                      )
                    );
                  }
                }

                if (
                  Array.isArray(item.tags)
                ) {
                  const tagText = [];
                  if (
                    item.tags.includes(
                      'PerformerOnly'
                    ) &&
                    item.tags.includes(
                      'ShowmanOnly'
                    )
                  ) {
                    tagText.push(
                      'Performer/Showman Only'
                    );
                  } else if (
                    item.tags.includes(
                      'PerformerOnly'
                    )
                  ) {
                    tagText.push(
                      'Performer Only'
                    );
                  } else if (
                    item.tags.includes(
                      'ShowmanOnly'
                    )
                  ) {
                    tagText.push(
                      'Showman Only'
                    );
                  }
                  if (
                    item.tags.includes(
                      'NoHoly'
                    )
                  ) {
                    tagText.push(
                      'No Holy Heroes'
                    );
                  }
                  if (
                    item.tags.includes(
                      'NoTribal'
                    )
                  ) {
                    tagText.push(
                      'No Tribal Heroes'
                    );
                  }
                  if (tagText.length) {
                    lines.push(tagText.join(' | '));
                  }
                }

                return lines.length
                  ? lines.join(' | ')
                  : null;
              })();

              const reason = gatedByLaw ? 'Law heroes cannot trade here.'
                : gatedOutlaw ? 'Outlaw only'
                : hero.chosenLocation !== openLocationId ? visitNote
                : atLimit ? 'Visit limit reached'
                : !afford ? 'Cannot afford' : '';
              return (
                <article className="shop-offer" key={JSON.stringify([openLocationId,openSubshopId,activeCat?.id,item.id,idx])}>
                  <div className="shop-title">
                    <h4>{item.name}</h4>
                    <strong>{listedPrice(item, costRaw, !showBuyPrimary)}</strong>
                    {isTokenPurchase(item) &&
                      perVisitLimit !=
                        null && (
                        <span
                          className={`text-[10px] px-2 py-0.5 rounded-full border ${
                            atLimit
                              ? 'bg-red-100 text-red-700 border-red-200'
                              : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          }`}
                        >
                          {usedCount}/
                          {
                            perVisitLimit
                          }{' '}
                          this visit
                        </span>
                      )}
                  </div>

                  <div className="shop-info">
                  <div className="mt-2 flex flex-wrap items-center gap-2 leading-none">
                    {typeof item.upgradeSlots ===
                      'number' && (
                      <IconRowComposite
                        map={ASSETS.slot}
                        count={
                          item.upgradeSlots
                        }
                        title={`Upgrade Slots: ${item.upgradeSlots}`}
                      />
                    )}
                    {weight > 0 && (
                      <IconRowRepeat
                        src={ASSETS.weight}
                        count={weight}
                        title={`Weight: ${weight}`}
                      />
                    )}
                    {dsShown > 0 && (
                      <IconRowRepeat
                        src={ASSETS.ds}
                        count={dsShown}
                        title={
                          dsCarry &&
                          dsCost
                            ? `Dark Stone: ${dsCarry} contained, ${dsCost} cost`
                            : dsCarry
                            ? `Dark Stone Contained: ${dsCarry}`
                            : `Dark Stone Cost: ${dsCost}`
                        }
                      />
                    )}
                    {hands > 0 && (
                      <IconRowComposite
                        map={ASSETS.hand}
                        count={hands}
                        title={`Hands Required: ${hands}`}
                      />
                    )}
                  </div>

                  {Array.isArray(item.tags) && item.tags.length>0 &&
                    <p className="shop-tags">{item.tags.join(' · ')}</p>}

                  {/* Effects / description */}
                  {Array.isArray(
                    item?.rules?.text
                  ) &&
                    item.rules.text.length >
                      0 && (
                      <div className="text-xs text-gray-800 mt-1 space-y-1">
                        {item.rules.text.map(
                          (line, i) => (
                            <p
                              key={`rt_${i}`}
                            >
                              <RichText text={line} />
                            </p>
                          )
                        )}
                      </div>
                    )}
                  {item?.rules?.description && (
                    <div className="text-xs text-gray-700 mt-1">
                      <RichText text={item.rules.description} />
                    </div>
                  )}
                  {item?.note && (
                    <div className="text-[11px] text-gray-600 mt-1 italic">
                      {item.note}
                    </div>
                  )}
                  {item?.rules?.note && (
                    <div className="text-[11px] text-gray-600 mt-1 italic">
                      {item.rules.note}
                    </div>
                  )}
                  {item?.effects &&
                    Array.isArray(
                      item.effects
                    ) &&
                    item.effects.length >
                      0 && (
                      <ul className="text-xs list-disc list-inside mt-1 text-gray-800">
                        {item.effects.map(
                          (e, i) => (
                            <li
                              key={`eff_${i}`}
                            >
                              {typeof e ===
                              'string'
                                ? e
                                : JSON.stringify(
                                    e
                                  )}
                            </li>
                          )
                        )}
                      </ul>
                    )}
                  {item?.effect && (
                    <div className="text-xs text-gray-700 mt-1">
                      <RichText text={item.effect} />
                    </div>
                  )}
                  {item?.description && (
                    <div className="text-xs text-gray-700 mt-1">
                      <RichText text={item.description} />
                    </div>
                  )}

                  {/* Result table preview for services */}
                  {!showBuyPrimary &&
                    item.resultTable && (
                      <details
                        className="mt-2"
                        open={
                          item?.rules
                            ?.showTableOpen
                        }
                      >
                        <summary className="text-xs cursor-pointer">
                          Result Table
                        </summary>
                        <div className="text-xs bg-gray-50 border rounded p-2 mt-1">
                          {Object.entries(
                            item.resultTable
                          ).map(
                            ([
                              roll,
                              out,
                            ]) => (
                              <div
                                key={
                                  roll
                                }
                              >
                                <b>
                                  {roll}:
                                </b>{' '}
                                {String(out)}
                              </div>
                            )
                          )}
                        </div>
                      </details>
                    )}

                  </div>
                  <div className="shop-action" role="group" aria-label={item.name}>
                      {showBuyPrimary ? (
                        <button
                          className="btn btn-sm btn-primary"
                          onClick={() =>
                            handleBuy(
                              openLocationId,
                              item,
                              idx
                            )
                          }
                          disabled={!canBuy || (isTokenPurchase(item) && atLimit)}
                          title={reason}
                        >
                          Buy
                        </button>
                      ) : (() => {
                          const tunnelIds = ['mo_work_refinery', 'mo_work_fungus_farms', 'mo_work_mines'];
                          const isTunnelWork = openLocationId === 'miningOperation' && tunnelIds.includes(item?.id);
                          const tunnelWorkUsed = isTunnelWork && tunnelIds.some((wid) => (getVisitCount(wid) || 0) > 0);
                          const blockedSvc = !!state?.blockedServices?.[item?.id];
                          const performDisabled =
                            hero.chosenLocation !== openLocationId ||
                            gatedByLaw ||
                            gatedOutlaw ||
                            blockedSvc ||
                            tunnelWorkUsed;
                          const performTitle = gatedByLaw
                            ? "Law heroes may not use the Smuggler's Den."
                            : gatedOutlaw
                            ? 'Outlaw only.'
                            : blockedSvc
                            ? 'Blocked today by a Location Event.'
                            : tunnelWorkUsed
                            ? 'You may only do 1 of the 3 Tunnels Work services per visit.'
                            : hero.chosenLocation !== openLocationId ? visitNote : '';
                          return (
                            <><button
                              className="btn btn-sm btn-primary"
                              disabled={performDisabled}
                              title={performTitle}
                              onClick={() =>
                                handlePerform(
                                  openLocationId,
                                  item,
                                  idx
                                )
                              }
                            >
                              Perform
                            </button>
                            {performDisabled && performTitle && hero.chosenLocation===openLocationId &&
                              <small>{performTitle}</small>}</>
                          );
                        })()}
                      {showBuyPrimary && reason && hero.chosenLocation===openLocationId &&
                        <small>{reason}</small>}
                  </div>
                  {openLocationId === 'miningOperation' &&
                        ['mo_work_refinery', 'mo_work_fungus_farms', 'mo_work_mines'].includes(item?.id) && (
                          <>
                            {state?.blockedServices?.[item?.id] && (
                              <span className="text-[10px] text-red-700 bg-red-50 border border-red-200 rounded px-2 py-0.5">
                                Closed today (Location Event)
                              </span>
                            )}
                            <span className="text-[10px] text-amber-700 bg-amber-50 border border-amber-200 rounded px-2 py-0.5">
                              Pick 1 of 3 per visit
                            </span>
                          </>
                        )}

                      {restrictionsLabel && (
                        <span className="text-[10px] text-red-700 bg-red-50 border border-red-200 rounded px-2 py-0.5">
                          {restrictionsLabel}
                        </span>
                      )}
                </article>
              );
            })}
          </div>

         {/* Blacksmith Rare Find */}
          {openLocationId === 'blacksmith' && (
            <RareFindPanel
              shopId={openLocationId}
              readRareFind={readRareFind}
              hero={hero}
              onBuy={() =>
                handleBuyRareFind(openLocationId)
              }
            />
          )}

          {/* Blacksmith Unique Forging (Roll 12) */}
          {openLocationId === 'blacksmith' && state?.shopMods?.blacksmith?.uniqueForging && (
            <div className="mt-3">
              <BlacksmithUpgradeReward
                listedUpgrade={FREE_ATTACK_UPGRADE}
                onDone={() => {
                  const s = loadTownState();
                  const cur = s.shopMods?.blacksmith || {};
                  const next = { ...cur };
                  delete next.uniqueForging;
                  s.shopMods = { ...(s.shopMods || {}), blacksmith: next };
                  saveTownState(s);
                  setState(loadTownState());
                }}
              />
            </div>
          )}

          {/* Frontier Outpost — Trading Post Artifact Offer */}
          {openLocationId === 'frontierOutpost' && (
            <FrontierOutpostArtifactOfferPanel
              townStateApi={townStateApi}
              posseApi={posseApi}
              uiApi={uiApi}
            />
          )}

          {(openLocationId === 'smugglersDen' ||
            openLocationId === 'frontierOutpost') && (
            <BlackMarketPanel
              shopId={openLocationId}
              hero={hero}
              computePrice={(it, s) =>
                priceForBlackMarketItem(it, s)
              }
              onBuy={(it, total) =>
                handleBuyBlackMarketItem(
                  openLocationId,
                  it,
                  total
                )
              }
            />
          )}

        </div>
      )}
    </div>
  );

  // --- Black Market panel buy helper ---
  async function handleBuyBlackMarketItem(shopId, item, totalCost) {
    if (!hero || hero.chosenLocation !== shopId) {
      notice('Visit this location first.');
      return;
    }

    // Smuggler's Den: Law heroes may look but cannot buy
    if (shopId === 'smugglersDen' && hasKeyword(hero, 'Law')) {
      notice(
        "Law heroes may not buy from the Smuggler's Den. You can look around, but cannot purchase anything here."
      );
      return;
    }

    if ((hero.gold ?? 0) < totalCost) {
      notice('Cannot afford.');
      return;
    }

    const added = { ...item };

    // Strip runtime/market-only flags
    delete added.forSaleAtSmugglers;
    delete added.shop;
    delete added.remainsInPool;
    delete added.drawnFor;
    delete added._source;
    delete added.soldOut;

    const bought = newItem(added);
    if (!await buy(hero.id || hero.localId,{gold:totalCost},h=>({inventory:[...(h.inventory || []),bought]}),
      {once:true,key:'black-market:'+item.id})) return;

    // Mark that instance as SOLD OUT in the shared lootPool
    const s = loadTownState() || {};
    const idx = (s.lootPool || []).findIndex((x) => x.id === item.id);
    if (idx >= 0) {
      s.lootPool[idx] = {
        ...s.lootPool[idx],
        soldOut: true,
      };
    }
    saveTownState(s);

    setState(loadTownState());
    notice(`Purchased: ${item.name} for $${totalCost}.`);
  }
}
