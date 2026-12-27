import React from 'react';
import { ENCOUNTER_DECKS, advancedEncounter } from '../../data/encounters';
import { withScans } from '../../utils/printedDecks.js';
import { useScannedCards } from '../../hooks/useScannedCards';
import { EncounterCard } from './DMEncounterDrawer';

const STATUS = [['ready', 'Not played yet'], ['play', 'In play'], ['done', 'Done']];

/** What the encounter on a tile does. `onStatus` lets the DM say where an advanced encounter stands. */
export default function TileReminder({ mark, world, tile, onStatus = null, close }) {
  const deck = withScans(ENCOUNTER_DECKS[world] || ENCOUNTER_DECKS.Mines, useScannedCards('encounter', world));
  const card = mark.card || advancedEncounter(mark.name, deck);
  return <section className="tile-reminder" aria-label={`${mark.name}, tile ${tile}`}>
    <p><b>Tile {tile}{mark.advanced ? ' · Advanced encounter' : ' · In play'}</b></p>
    {card ? <EncounterCard card={card} /> : <p><b>{mark.name}</b>. This card is not in the app yet, so read it at the table.</p>}
    {onStatus && mark.advanced && !mark.card && <div className="tile-row" role="group" aria-label="Where it stands">{STATUS.map(([k, label]) =>
      <button key={k} type="button" className="btn" aria-pressed={mark.status === k} onClick={() => onStatus(k)}>{label}</button>)}</div>}
    <button type="button" className="btn" onClick={close}>Close</button>
  </section>;
}
