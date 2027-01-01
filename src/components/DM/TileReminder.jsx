import React from 'react';
import { advancedEncounter } from '../../data/encounters';
import { encounterDeckOf } from '../../utils/worldDecks';
import { withScans } from '../../utils/printedDecks.js';
import { useScannedCards } from '../../hooks/useScannedCards';
import CardActions from './CardActions';
import { EncounterCard } from './DMEncounterDrawer';

const STATUS = [['ready', 'Not played yet'], ['play', 'In play'], ['done', 'Done']];

/**
 * What the encounter on a tile does. Only the DM gets the buttons:
 * onStatus(status) says where an advanced encounter stands, onPlay(card) plays it in the
 * mission (`wait` says why not now), onEnd() discards one in play.
 * `apply` works the card out right here, for a map without a mission.
 */
export default function TileReminder({ mark, world, tile, onStatus = null, onPlay = null, onEnd = null, wait = null, apply = false, manual = false, secret = false, close }) {
  const deck = withScans(encounterDeckOf(world), useScannedCards('encounter', world));
  const card = mark.card || advancedEncounter(mark.name, deck);
  return <section className="tile-reminder" aria-label={`${mark.name}, tile ${tile}`}>
    <p><b>Tile {tile}{mark.advanced ? ' · Advanced encounter' : ' · In play'}</b></p>
    {secret && card ? <><p><b>{mark.name}</b></p>{(card.flavor || card.flavorText) && <p className="italic">{card.flavor || card.flavorText}</p>}<p>The DM tells you what it does when it is played.</p></>
      : card ? <EncounterCard card={card} /> : <p><b>{mark.name}</b>. This card is not in the app yet. {onStatus ? 'Find the printed Encounter card with this name, read it aloud and do what it says. Then tap Done.' : 'Find the printed Encounter card with this name and read it aloud.'}</p>}
    {onPlay && card && !mark.card && mark.status !== 'done' && (wait ? <p role="status">{wait}</p>
      : <button type="button" className="btn btn-primary" onClick={() => onPlay(card)}>Play this encounter</button>)}
    {mark.card && onEnd && <>
      <CardActions card={mark.card} choice={mark.choice ?? null} manual={manual} inPlay world={world} tile={tile} />
      <button type="button" className="btn" onClick={onEnd}>Discard effect</button>
    </>}
    {apply && card && mark.status !== 'done' && <CardActions card={card} manual={manual} world={world} inPlay={mark.status === 'play' && !!card.remainsInPlay} />}
    {onStatus && mark.advanced && !mark.card && <div className="tile-row" role="group" aria-label="Where it stands">{STATUS.map(([k, label]) =>
      <button key={k} type="button" className="btn" aria-pressed={mark.status === k} onClick={() => onStatus(k)}>{label}</button>)}</div>}
    <button type="button" className="btn" onClick={close}>Close</button>
  </section>;
}
