import {Keyword} from './KeywordHelp';
import {withVitals} from '../utils/heroVitals';
import {campaign} from '../utils/campaignStorage';
const starters={city:['Bandida','Gunslinger','Saloon Girl','US Marshal'],swamps:['Indian Scout','Lawman','Preacher','Rancher']};
// src/components/CreateHero.jsx
import React, { useState } from 'react';
import {packUpgrade} from '../utils/packUpgrade';
import {deckPool} from '../utils/heroDecks';
import { setupFor,drawTwo } from '../data/packPages';
import {PageButton} from './PackPages';
import { grantStartingGear, startingGearFor } from '../data/items/startingGear.js';
import { addPersonal, drawPersonal, personalDeck, typedPersonal } from '../data/items/personalDecks.js';
import { HEROES } from '../data/heroes';
import { newHeroBase } from '../utils/heroCard';
import { applyConditionMax } from '../utils/heroConditions';
import { HERO_CLASS_CARDS } from '../data/heroClassCards';
import CardPicture, { pictureOf } from './CardPicture';
import { GearDetails } from './GearTab';
import { usePosse } from '../context/PosseContext';
import { useAdventure } from '../context/AdventureContext';
import { crossWorldOn, heroCategories, heroWorldOf } from '../utils/heroWorlds';

function normalizeClassKey(heroClass) {
  return (heroClass || '')
    .replace(/\s+/g, '')
    .replace(/[^a-zA-Z0-9]/g, '')
    .toLowerCase().replace(/^bandida$/, 'bandido');
}

export default function CreateHero({ onCreate, onCancel, onCreatedId }) {
  const formId = React.useId();
  const { addHero, posse } = usePosse(); // <-- use Firestore-backed addHero

  const [saving,setSaving] = useState(false);
  const [saveError,setSaveError] = useState('');
  const adventure = useAdventure()?.state;
  const categories = heroCategories(adventure);
  const [picked, setCategory] = useState('');
  // The DM can change the setting while this form is open.
  const category = categories.includes(picked) ? picked : categories.find(cat=>cat===heroWorldOf(adventure)) || categories[0] || '';
  const [heroClass, setHeroClass] = useState('');
  const [name, setName] = useState('');
  const [selectedCard, setSelectedCard] = useState('');
  const [selectedFaction, setSelectedFaction] = useState('');
  const setup=setupFor(heroClass);
  const firstDeck=heroClass==='Greek Champion'?'patron':'heraldry';
  const secondDeck=heroClass==='Greek Champion'?'nemesis':'quest';
  const available=deck=>deckPool(deck,posse||[]).map(c=>c.name);
  const choices=setup?available(firstDeck):[];
  const others=setup?available(secondDeck):[];
  const [pair,setPair]=useState([]);
  const remainingPair = pair.filter(n => choices.includes(n));
  const [choice,setChoice]=useState('');
  const [other,setOther]=useState('');
  const [token,setToken]=useState('');
  function resetPack(){setPair([]);setChoice('');setOther('');setToken('')}
  const [personal, setPersonal] = useState([]); // card id, or a typed name, for each draw

  const classList = category && HEROES[category] ? Object.keys(HEROES[category]) : [];
  const first=starters[campaign.core];
  if(category==='Western' && first)classList.sort((a,b)=>Number(first.includes(b))-Number(first.includes(a)));
  const heroData = category && heroClass ? HEROES[category][heroClass] : null;

  const heroClassKey = Object.keys(HERO_CLASS_CARDS).find(
    key => normalizeClassKey(key) === normalizeClassKey(heroClass)
  );
  const classCards = heroClassKey ? HERO_CLASS_CARDS[heroClassKey].classCards : [];
  const factions = heroClassKey ? HERO_CLASS_CARDS[heroClassKey].factions || [] : [];

  const selectedClassCardObj = classCards.find(c => c.id === selectedCard);
  const selectedFactionObj = factions.find(f => f.id === selectedFaction);

  const deck = personalDeck(heroClass);
  const start = startingGearFor({ heroClass, selectedClassCard: selectedClassCardObj });
  const setPick = (i, value) => setPersonal(prev => Array.from({ length: deck.count }, (_, n) => (n === i ? value : prev[n] || '')));
  // Whatever was not chosen is drawn now, so every Hero starts with one.
  function personalCards() {
    if (!deck.cards.length) return personal.filter(n => n?.trim()).map(typedPersonal);
    const taken = personal.filter(Boolean);
    for (let i = taken.length; i < deck.count; i++) taken.push(drawPersonal(heroClass, taken)?.id);
    return taken.map(id => deck.cards.find(c => c.id === id)).filter(Boolean);
  }

  async function handleCreate() {
    if (!name || !category || !heroClass) {
      alert('Please fill in all required fields.');
      return;
    }
    if (!categories.includes(category) || !heroData) {
      alert('No hero data found for this class.');
      return;
    }

    if (saving) return;
    if (setup && choices.length && others.length && (!choices.includes(choice) || (other && !others.includes(other)))) {
      setSaveError('Check the remaining cards and choose again.');return;
    }
    // Different phones can submit in the same millisecond, even on an HTTP LAN.
    const newId = globalThis.crypto?.randomUUID?.() ??
      Array.from(globalThis.crypto.getRandomValues(new Uint8Array(16)), n => n.toString(16).padStart(2,'0')).join('');
    const hero = {
      ...newHeroBase(heroData, selectedClassCardObj),
      name,
      heroClass,
      heroCategory: category,
      id: newId,
      localId: newId,
      selectedClassCard: selectedClassCardObj || null,
      selectedFaction: selectedFactionObj || null,
      ...(setup && choice && others.length ? packUpgrade({heroClass,pack:{choice,other:other || others[Math.floor(Math.random()*others.length)]}}) : {}),
    };

    setSaving(true);
    setSaveError('');
    try {
      Object.assign(hero, grantStartingGear(hero));
      if (setup && token) hero.startingBagChoice=token;
      if (setup && token) hero.sidebags={capacity:6,items:[{id:'starting-'+token.toLowerCase(),name:token,qty:token==='Javelin'?2:1}]};
      Object.assign(hero, addPersonal(hero, personalCards()));
      // Starting gear such as a Worn Trench Coat raises Max Health from the start.
      Object.assign(hero, applyConditionMax({}, { ...hero, gearPools: { Health: 0, Sanity: 0 } }));
      if (!await addHero(withVitals(hero), {createOnly:true})) throw new Error('Hero save failed');

      // optional callbacks for parent components
      onCreate?.(hero);
      onCreatedId?.(hero.id);
    } catch (e) {
      console.error('Failed to add hero:', e);
      setSaveError(setup ? 'Could not save this hero. Check the remaining cards and your connection, then try again.' : 'Could not save this hero. Check your connection and try again.');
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
          resetPack();
          setHeroClass('');
          setPersonal([]);
          setSelectedCard('');
          setSelectedFaction('');
        }}
      >
        {categories.map(cat => (
          <option key={cat} value={cat}>{cat}</option>
        ))}
      </select>

      {!crossWorldOn(adventure) && <p className="text-sm mb-2">This game uses {heroWorldOf(adventure)} heroes. The DM can change that in Options.</p>}

      <label htmlFor={formId+'-class'} className="block font-semibold">Class</label>
      <select id={formId+'-class'}
        className="select w-full mb-2"
        value={heroClass}
        onChange={e => {
          resetPack();
          setHeroClass(e.target.value);
          setPersonal([]);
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
          <p className="font-semibold">{heroData.keywords.map((name,i)=><React.Fragment key={name}>{i>0 && ' · '}<Keyword name={name}/></React.Fragment>)}</p>
          {heroData.abilities.map(a => <p key={a}>{a}</p>)}
        </div>
      )}

      {setup && <div className="pack-hand" key={heroClass}>
        <button type="button" disabled={!!remainingPair.length || choices.length<2} onClick={()=>{setPair(drawTwo(choices));setChoice('')}}>Draw two · {setup.first}</button>
        <label>{setup.first} · {remainingPair.length?'keep one':'or select a physical card'}
          <select value={choice} onChange={e=>setChoice(e.target.value)}>
            <option value="">Choose {setup.first}</option>
            {(remainingPair.length?remainingPair:choices).map(n=><option key={n}>{n}</option>)}
          </select>
        </label>
        <PageButton number={setup.first==='Patron'?18:19}/>
        {setup.first==='Patron' && <PageButton number={3}>Apollo</PageButton>}
        <label>{setup.second}
          <select value={other} onChange={e=>setOther(e.target.value)}>
            <option value="">Draw when created</option>
            {others.map(n=><option key={n}>{n}</option>)}
          </select>
        </label>
        <label>Starting Side Bag token
          <select value={token} onChange={e=>setToken(e.target.value)}>
            <option value="">Choose later</option>
            {['Bandages','Whiskey','Tonic',setup.bag].map(n=><option key={n} value={n}>{n==='Javelin'?'2 Javelins':n}</option>)}
          </select>
        </label>
      </div>}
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

      {heroClass && <section className="hero-create-gear" aria-label="Starting gear">
        <h3 className="font-semibold">Starting gear</h3>
        {start.entries.length > 0 && <ul className="hero-create-cards">{start.entries.map(({ card: c, fromUpgrade }, i) => <li key={c.id + i} className="card-row">
          <CardPicture item={c}><GearDetails item={c} /></CardPicture>
          <div><strong>{c.name}</strong>
            <small>{fromUpgrade ? selectedClassCardObj.name : heroClass + ' sheet'}</small>
            {c.needsCard ? <p>Not in the app yet. Use the printed card.</p> : <GearDetails item={c} />}</div></li>)}</ul>}
        {start.spells.map((name) => <p key={name}>{name} is ready in your own card deck.</p>)}
        {Object.entries(selectedClassCardObj?.startingTokens || {}).map(([token, qty]) => <p key={token}>{qty} {token} tokens go in the Side Bag.</p>)}
        {selectedClassCardObj?.replaces && <p>{selectedClassCardObj.name} replaces the {selectedClassCardObj.replaces.join(', ')}.</p>}
        {classCards.length > 0 && !selectedCard && <p>Your class card may change this.</p>}
        {!start.complete && <p>{start.cards.length ? 'This may be missing something.' : "This class's starting gear isn't in the app yet."} Check
          the Starting Items on your Hero sheet, then add anything else under Gear.</p>}
      </section>}

      {heroClass && <section className="hero-create-gear" aria-label="Personal Item">
        <h3 className="font-semibold">Personal Item{deck.count > 1 ? 's · draw ' + deck.count : ''}</h3>
        {deck.own && <p>This class draws from its own {deck.name} deck.</p>}
        {Array.from({ length: deck.count }, (_, i) => {
          const pick = deck.cards.find(c => c.id === personal[i]);
          const label = 'Personal Item' + (deck.count > 1 ? ' ' + (i + 1) : '');
          return <div key={i}>
            {deck.cards.length ? <>
              <div className="flex gap-2">
                <select aria-label={label} className="select flex-1 min-w-0" value={personal[i] || ''} onChange={e => setPick(i, e.target.value)}>
                  <option value="">Drawn at random</option>
                  {deck.cards.filter(c => c.id === personal[i] || !personal.includes(c.id)).map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
                </select>
                <button type="button" className="btn" onClick={() => setPick(i, drawPersonal(heroClass, personal.filter((_, n) => n !== i))?.id || '')}>Draw</button>
              </div>
              {pick && <div className="hero-create-personal" role="status">
                {pictureOf(pick) && <img key={pick.id} className="card-reveal" src={pictureOf(pick)} alt="" width="380" height="530" />}
                <strong>{pick.name}</strong><p>{pick.effects.join(' ')}</p></div>}
            </> : <>
              <p>Those cards aren't in the app yet. Type the name of the one you drew, or leave it blank.</p>
              <input aria-label={label} className="input w-full" value={personal[i] || ''} placeholder="Name on the card" onChange={e => setPick(i, e.target.value)} />
            </>}
          </div>;
        })}
      </section>}

      {(!name.trim() || !heroClass || (setup && choices.length && others.length && !choice) || (classCards.length>0 && !selectedCard) || (factions.length>0 && !selectedFaction)) &&
        <p className="text-sm">{!name.trim()?'Enter a hero name.':!heroClass?'Choose a class.':
          setup && choices.length && others.length && !choice?'Choose your '+setup.first+'.':classCards.length>0 && !selectedCard?'Choose a class card.':'Choose a faction.'}</p>}
      {saveError && <p role="alert">{saveError}</p>}
      <div className="flex gap-2">
        <button
          className="btn btn-primary flex-1"
          disabled={
            saving || !name.trim() ||
            !heroClass || (setup && choices.length && others.length && !choice) ||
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
