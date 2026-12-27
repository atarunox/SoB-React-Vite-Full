// src/components/CreateHero.jsx
import React, { useState } from 'react';
import { grantStartingGear } from '../data/items/startingGear.js';
import { HEROES } from '../data/heroes';
import { applyConditionMax } from '../utils/heroConditions';
import { HERO_CLASS_CARDS } from '../data/heroClassCards';
import { usePosse } from '../context/PosseContext';

function normalizeClassKey(heroClass) {
  return (heroClass || '')
    .replace(/\s+/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase().replace(/^bandida$/, 'bandido');
}

export default function CreateHero({ onCreate, onCancel, onCreatedId }) {
  const formId = React.useId();
  const { addHero } = usePosse(); // <-- use Firestore-backed addHero

  const [saving,setSaving] = useState(false);
  const [saveError,setSaveError] = useState('');
  const categories = Object.keys(HEROES);
  const [category, setCategory] = useState(categories[0] || '');
  const [heroClass, setHeroClass] = useState('');
  const [name, setName] = useState('');
  const [selectedCard, setSelectedCard] = useState('');
  const [selectedFaction, setSelectedFaction] = useState('');

  const classList = category && HEROES[category] ? Object.keys(HEROES[category]) : [];
  const heroData = category && heroClass ? HEROES[category][heroClass] : null;

  const heroClassKey = Object.keys(HERO_CLASS_CARDS).find(
    key => normalizeClassKey(key) === normalizeClassKey(heroClass)
  );
  const classCards = heroClassKey ? HERO_CLASS_CARDS[heroClassKey].classCards : [];
  const factions = heroClassKey ? HERO_CLASS_CARDS[heroClassKey].factions || [] : [];

  const selectedClassCardObj = classCards.find(c => c.id === selectedCard);
  const selectedFactionObj = factions.find(f => f.id === selectedFaction);

  async function handleCreate() {
    if (!name || !category || !heroClass) {
      alert('Please fill in all required fields.');
      return;
    }
    if (!heroData) {
      alert('No hero data found for this class.');
      return;
    }

    if (saving) return;
    const timestamp = Date.now();
    const stats = { Combat:heroData.combat ?? 1, ...(heroData.stats || {}) };

    // Apply Class Card Effects
    if (selectedClassCardObj?.effects) {
      for (const [key, val] of Object.entries(selectedClassCardObj.effects)) {
        stats[key] = typeof val === 'number' ? (stats[key] || 0) + val : val;
      }
    }

    // Apply Faction Effects
    if (selectedFactionObj?.effects) {
      for (const [key, val] of Object.entries(selectedFactionObj.effects)) {
        stats[key] = typeof val === 'number' ? (stats[key] || 0) + val : val;
      }
    }

    const newId = `hero_${timestamp}`;
    const hero = {
      ...heroData,            // keep base data
      ...(selectedClassCardObj?.extraSanity && {sanity:heroData.sanity + selectedClassCardObj.extraSanity}),
      stats,                  // with applied effects
      name,
      heroClass,
      heroCategory: category,
      id: newId,
      localId: newId,
      selectedClassCard: selectedClassCardObj || null,
      selectedFaction: selectedFactionObj || null,
    };

    setSaving(true);
    setSaveError('');
    try {
      Object.assign(hero, grantStartingGear(hero));
      // Starting gear such as a Worn Trench Coat raises Max Health from the start.
      Object.assign(hero, applyConditionMax({}, { ...hero, gearPools: { Health: 0, Sanity: 0 } }));
      if (!await addHero(hero)) throw new Error('Hero save failed');

      // optional callbacks for parent components
      onCreate?.(hero);
      onCreatedId?.(hero.id);
    } catch (e) {
      console.error('Failed to add hero:', e);
      setSaveError('Could not save this hero. Check your connection and try again.');
    } finally { setSaving(false); }
  }

  return (
    <div className="hero-create rounded border max-w-md mx-auto text-left">
      <h2 className="text-xl font-bold text-center mb-2">Create a New Hero</h2>

      <label htmlFor={formId+'-hero-name'} className="block font-semibold">Hero Name</label>
      <input id={formId+'-hero-name'}
        className="input w-full mb-2"
        value={name}
        onChange={e => setName(e.target.value)}
        placeholder="Enter hero name"
      />

      <label htmlFor={formId+'-category'} className="block font-semibold">Category</label>
      <select id={formId+'-category'}
        className="select w-full mb-2"
        value={category}
        onChange={e => {
          setCategory(e.target.value);
          setHeroClass('');
          setSelectedCard('');
          setSelectedFaction('');
        }}
      >
        {categories.map(cat => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>

      <label htmlFor={formId+'-class'} className="block font-semibold">Class</label>
      <select id={formId+'-class'}
        className="select w-full mb-2"
        value={heroClass}
        onChange={e => {
          setHeroClass(e.target.value);
          setSelectedCard('');
          setSelectedFaction('');
        }}
        disabled={!category}
      >
        <option value="">Select class</option>
        {classList.map(cls => (
          <option key={cls} value={cls}>{cls}</option>
        ))}
      </select>

      {heroData?.printedSheet && (
        <div className="bg-[#fdf6e3] rounded p-2 text-sm mb-2 border border-[#e0cfa2] space-y-1">
          <p className="font-semibold">{heroData.keywords.join(' · ')}</p>
          {heroData.abilities.map(a => <p key={a}>{a}</p>)}
          <p>Starts with {heroData.startingItems.join(', ')}. Use the printed cards for their rules.</p>
        </div>
      )}

      {classCards.length > 0 && (
        <>
          <label htmlFor={formId+'-class-card'} className="block font-semibold">Class Card</label>
          <select id={formId+'-class-card'}
            className="select w-full mb-2"
            value={selectedCard}
            onChange={e => setSelectedCard(e.target.value)}
          >
            <option value="">Choose class card</option>
            {classCards.map(card => (
              <option key={card.id} value={card.id}>{card.name}</option>
            ))}
          </select>
          {selectedClassCardObj?.description && (
            <div className="bg-[#fdf6e3] rounded p-2 text-sm mb-2 border border-[#e0cfa2]">
              {selectedClassCardObj.description}
            </div>
          )}
        </>
      )}

      {factions.length > 0 && (
        <>
          <label htmlFor={formId+'-faction'} className="block font-semibold">Faction</label>
          <select id={formId+'-faction'}
            className="select w-full mb-2"
            value={selectedFaction}
            onChange={e => setSelectedFaction(e.target.value)}
          >
            <option value="">Choose faction</option>
            {factions.map(f => (
              <option key={f.id} value={f.id}>{f.name}</option>
            ))}
          </select>
          {selectedFactionObj?.description && (
            <div className="bg-[#fdf6e3] rounded p-2 text-sm mb-2 border border-[#e0cfa2]">
              {selectedFactionObj.description}
            </div>
          )}
        </>
      )}

      {(!name.trim() || !heroClass || (classCards.length>0 && !selectedCard) || (factions.length>0 && !selectedFaction)) &&
        <p className="text-sm">{!name.trim()?'Enter a hero name.':!heroClass?'Choose a class.':
          classCards.length>0 && !selectedCard?'Choose a class card.':'Choose a faction.'}</p>}
      {saveError && <p role="alert">{saveError}</p>}
      <div className="flex gap-2">
        <button
          className="btn btn-primary flex-1"
          disabled={
            saving || !name.trim() ||
            !heroClass ||
            (classCards.length > 0 && !selectedCard) ||
            (factions.length > 0 && !selectedFaction)
          }
          onClick={handleCreate}
        >
          {saving?'Saving…':'Create Hero'}
        </button>
        <button className="btn btn-outline flex-1" disabled={saving} onClick={onCancel}>Cancel</button>
      </div>
    </div>
  );
}
