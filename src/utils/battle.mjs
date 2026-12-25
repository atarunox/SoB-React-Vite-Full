import { resolveActivationMarkers } from './statusMarkers.js';

// Only use explicit printed attack values. Leave positional abilities and
// expressions such as "Shots = number of Heroes" to the player.
export function attackProfile(stats, mode) {
  const profile = { ...stats[mode] };
  for (const line of stats.abilities || []) {
    if (!/Ranged Attack:.*Shots \d+, Damage \d+/i.test(line)) continue;
    const [normal, brutal] = String(line).split(/\(Brutal:\s*/i);
    const text = stats.brutal && brutal ? brutal : normal;
    const toHit = text.match(/\b(Melee |Ranged )?To Hit (\d+)\+/i);
    if (toHit && (toHit[1]?.trim().toLowerCase() || 'ranged') === mode) profile.toHit = toHit[2] + '+';
    if (mode === 'ranged') {
      const values = text.match(/Shots (\d+), Damage (\d+)\b/i);
      if (values) {
        // Older cards only specify the weapon in prose. Printed sheets may
        // already include fight-specific adjustments to that weapon.
        if (stats.stats?.[stats.brutal ? 'brutal' : 'normal']?.ranged == null) {
          profile.shots = Number(values[1]);
          profile.damage = Number(values[2]);
        }
      }
    }
    break;
  }
  return profile;
}

export function enemyMax(group) {
  const value = Number(group?.healthOverride ?? group?.modifiedStats?.health ?? group?.baseStats?.health);
  return Number.isFinite(value) && value > 0 ? value : null;
}

// Figure numbers stay stable after a defeat, including when healing a mistake.
export function figures(group) {
  const max = enemyMax(group);
  return Array.from({length: Number(group?.count) || 0}, (_, index) => {
    const saved = group.figures?.[index] || {};
    const hp = max == null ? null : Math.max(0, max - (saved.wounds || 0));
    return { index, hp, max, markers: saved.markers || {}, alive: hp !== 0 };
  });
}

export const survivors = group => figures(group).filter(f => f.alive);

export function changeFigure(group, index, damage, markers, attacker) {
  const target = figures(group)[index];
  if (!target?.max || !Number.isFinite(damage)) return group;
  const hp = Math.min(target.max, Math.max(0, target.hp - damage));
  const previous = group.figures?.[index] || {};
  const credit = {...previous.credit};
  if (attacker && hp < target.hp) credit[attacker] = (credit[attacker] || 0) + target.hp - hp;
  const changed = { wounds: target.max - hp, markers: markers ?? target.markers, credit,
    killer: hp ? null : target.alive ? attacker || null : previous.killer || null };
  return { ...group, figures: { ...group.figures, [index]: changed } };
}

export function victory(groups) {
  return groups.length > 0 && groups.every(g => g.count > 0 && !survivors(g).length);
}

export function scoreBattle(groups) {
  const awards = {};
  const kills = [];
  function row(id) {
    return awards[id] ??= { killXP:0, woundXP:0, bonusLoot:0 };
  }
  for (const group of groups) {
    const stats = {...group.baseStats, ...group.modifiedStats};
    const match = String(stats.xp ?? '').trim().match(/^(\d+)(?:\s*\+\s*(\d+))?$/);
    const base = Number(match?.[1] || 0);
    const each = Number(stats.xpEach ?? match?.[2]) || 0;
    const bonus = stats.abilities?.some(a => /hero that kills him draws 1 additional loot/i.test(a));
    for (const f of figures(group)) {
      const saved = group.figures?.[f.index] || {};
      for (const [id, amount] of Object.entries(saved.credit || {})) row(id).woundXP += each * amount;
      if (f.alive) continue;
      kills.push({ groupId:group.id, index:f.index, name:group.name, killer:saved.killer, base, unknown:!match });
      if (saved.killer) {
        row(saved.killer).killXP += base;
        if (bonus) row(saved.killer).bonusLoot++;
      }
    }
  }
  return { awards, kills };
}

export function changeMarker(group, index, type, delta) {
  const target = figures(group)[index];
  if (!target?.alive) return group;
  const markers = { ...target.markers };
  markers[type] = Math.max(0, (markers[type] || 0) + delta);
  return changeFigure(group, index, 0, markers);
}

export function regeneration(group) {
  const abilities = group.modifiedStats?.abilities || group.baseStats?.abilities || [];
  for (const text of abilities) {
    const match = String(text).match(/^regeneration\s*\(?(\d+)/i);
    if (match) return Number(match[1]);
  }
  return 0;
}

// Share the existing marker rules with heroes. The DM decides when a card
// permits a marker on an enemy. Defeated figures never regenerate.
export async function activateEnemies(group, roll) {
  const regen = regeneration(group);
  let next = group;
  const log = [];
  for (const f of survivors(group)) {
    if (!f.max) continue;
    const heal = Math.min(regen, f.max - f.hp);
    const result = await resolveActivationMarkers({ hero: f, ui: { roll } });
    const markers = { ...f.markers };
    for (const [key, count] of Object.entries(result.markersRemoved)) {
      markers[key] = Math.max(0, markers[key] - count);
    }
    next = changeFigure(next, f.index, result.wounds - heal, markers);
    if (heal || result.log.length) {
      log.push('#' + (f.index + 1) + ' healed ' + heal + ', took ' + result.wounds + ' wounds.', ...result.log);
    }
  }
  return { group: next, log };
}
