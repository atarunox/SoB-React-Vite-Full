import React, { useEffect, useState } from 'react';
import { usePosse } from '../context/PosseContext';
import { HERO_CLASS_CARDS } from '../data/heroClassCards';
import { factionOf } from '../data/factions';
import { gearPools } from '../utils/calculateStats';
import { mutationsOf } from '../utils/conditionList';
import './HeroAllies.css';

const key = (s) => String(s || '').toLowerCase().replace(/[^a-z]/g, '');

/** The Trederran Veteran's Faction card: what it does, and a way to pick or change it later. */
export default function HeroFaction({ hero }) {
  const { updateHero } = usePosse(), [said, setSaid] = useState('');
  const id = hero.id || hero.localId;
  const factions = HERO_CLASS_CARDS[Object.keys(HERO_CLASS_CARDS).find((k) => key(k) === key(hero.heroClass))]?.factions || [];
  const mine = hero.selectedFaction, rule = factionOf(hero);
  // Health from a Faction is saved with the Hero. One saved before the rule existed gets it here.
  const due = rule?.healthPerMutation ? gearPools(hero).Health : null, late = due != null && due !== Number(hero.gearPools?.Health || 0);
  useEffect(() => { if (late) updateHero(id, {}); }, [late, id]); // eslint-disable-line react-hooks/exhaustive-deps
  if (!factions.length || hero.isAlly) return null;
  const count = rule?.healthPerMutation ? mutationsOf(hero).length : 0;
  async function pick(e) {
    const next = factions.find((f) => f.id === e.target.value);
    if (!next || next.id === mine?.id || (mine && !window.confirm(`Change Faction from ${mine.name} to ${next.name}?`))) return;
    const saved = await updateHero(id, { selectedFaction: next });
    setSaid(saved === false ? 'Not saved. Try again.' : `${next.name} is your Faction.`);
  }
  const text = factions.find((f) => f.name === mine?.name)?.description || mine?.description;
  return <section className="hero-allies" aria-label="Faction">
    <h3>Faction{mine && ' · ' + mine.name}</h3>
    {text && <p>{text}</p>}
    {!!rule?.healthPerMutation && <p className="ally-note">{count} Mutation{count === 1 ? '' : 's'} = +{count * rule.healthPerMutation} Health</p>}
    <label className="ally-line"><b>{mine ? 'Change Faction' : 'Choose your Faction'}</b>
      <select value={factions.find((f) => f.name === mine?.name)?.id || ''} onChange={pick}><option value="" disabled>Choose</option>{factions.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}</select></label>
    {said && <p role="status">{said}</p>}
  </section>;
}
