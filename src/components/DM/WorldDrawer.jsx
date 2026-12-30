import {includedWorld} from '../../utils/expansions';
import React from 'react';
import {useDrawer} from '../../hooks/useCombatState';
import { WORLD_CARDS, drawableWorlds } from '../../data/worldCards';
import { filterHexWorlds } from '../../utils/hexContent';
import { homeDeck } from '../../utils/homeDecks';
import { crossThemesOn, themeWorlds } from '../../utils/themes';
import { useAdventure } from '../../context/AdventureContext';
import { useHouseRules } from '../../utils/houseRules';

function shuffle(array) {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

export default function WorldDrawer(props) {
  const { hexEnabled } = useHouseRules();
  const { state } = useAdventure() || {};
  const all = filterHexWorlds(WORLD_CARDS, hexEnabled).filter(includedWorld), cross = crossThemesOn(state), home = homeDeck(props.value, state);
  // During a Mission only its own theme can be picked. Between Missions the DM can go anywhere, but a draw keeps the theme.
  const own = themeWorlds(all, home, cross), worlds = state?.active ? own : all;
  return <WorldDeck key={[hexEnabled, cross, home].join()} {...props} worlds={worlds} draws={own} />;
}

function WorldDeck({ setWorld, onChange, value, compact, worlds, draws }) {
  const field=useDrawer('world:'+draws.map(c=>c.name).join('|'),()=>({deck:shuffle(drawableWorlds(draws)),current:null}),[]);
  const [deck,setDeck]=field('deck'),[current,setCurrent]=field('current');

  // Accept either setWorld or onChange prop
  const notify = onChange ?? setWorld;

  function drawWorld() {
    let currentDeck = deck;
    if (currentDeck.length === 0) {
      currentDeck = shuffle(drawableWorlds(draws));
    }
    const next = currentDeck[0];
    setCurrent(next);
    setDeck(currentDeck.slice(1));
    if (typeof notify === 'function' && next?.name) {
      notify(next.name);
    }
  }

  // The card to display: use drawn card if it matches the current world,
  // otherwise look up the externally-set world so the card stays in sync.
  const displayCard = current?.name === value
    ? current
    : (value ? worlds.find((c) => c.name === value) ?? current : current);

  if (compact) {
    return (<>
      <div className="flex items-center gap-2">
        <button onClick={drawWorld} className="btn btn-sm btn-primary">
          Draw World
        </button>
        <select aria-label="World" className="select select-bordered min-h-[44px] min-w-0 flex-1 text-sm font-semibold" value={displayCard?.name === value ? value : ''}
          onChange={(e) => e.target.value && notify?.(e.target.value)}>
          <option value="">{value || 'Choose a World'}</option>
          {worlds.map((c) => <option key={c.name} value={c.name}>{c.name}</option>)}
        </select>
      </div>
      {displayCard?.name === value && displayCard.rules !== 'No special effects.' && <details className="text-sm">
        <summary className="min-h-[44px] cursor-pointer py-2">World rules · {displayCard.name}</summary>
        <p>{displayCard.rules}</p>{displayCard.earth && <p>{displayCard.earth}</p>}</details>}
    </>);
  }

  return (
    <div className="p-4 bg-white rounded shadow-md space-y-4">
      <h2 className="text-xl font-bold">World Deck</h2>
      <button onClick={drawWorld} className="btn btn-primary">Draw World</button>

      {displayCard && (
        <div className="border p-3 rounded bg-blue-100">
          <h3 className="text-lg font-bold">{displayCard.name}</h3>
          <p><strong>Type:</strong> {displayCard.worldType}</p>
          {displayCard.weather && <p><strong>Weather:</strong> {displayCard.weather}</p>}
          <p><strong>Effect:</strong> {displayCard.effect}</p>
          {displayCard.lootNote && <p><strong>Loot:</strong> {displayCard.lootNote}</p>}
        </div>
      )}
    </div>
  );
}
