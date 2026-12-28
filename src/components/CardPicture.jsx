import React, { useState } from 'react';
import HeroSheet from './HeroSheet';
import { cardPicture } from '../data/items/cardPictures';
import { cardIdOf } from '../utils/items';
import './CardPicture.css';

export const pictureOf = (item) => (item ? cardPicture(cardIdOf(item)) : null);

/** A small picture of the printed card. Tap it to see the whole card. */
export default function CardPicture({ item, children }) {
  const [open, setOpen] = useState(false), src = pictureOf(item);
  if (!src) return null;
  return <>
    <button type="button" className="card-thumb" aria-label={`See the ${item.name} card`} onClick={() => setOpen(true)}>
      <img src={src} alt="" loading="lazy" width="380" height="530" /></button>
    {open && <HeroSheet title={item.name} close={() => setOpen(false)}>
      <img className="card-full" src={src} alt={`${item.name} card`} width="380" height="530" />{children}</HeroSheet>}
  </>;
}
