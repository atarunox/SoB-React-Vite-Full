import React from 'react';
import { labelsFor } from '../../data/maps/tileLabels';
import './TileLabel.css';

export default function TileLabel({image, detail=false}) {
  const labels = labelsFor(image);
  if (!labels.length) return null;
  return <span className={'tile-labels' + (detail ? ' tile-labels-detail' : '')}>
    {labels.map(({code,reverse},i) => <React.Fragment key={code}>
      {i > 0 && !detail && <span>or</span>}
      <span className="tile-label-line">
        <span className="tile-sticker" data-set={code.replace(/\d+$/, '')} aria-label={'Tile code '+code}>{code}</span>
        {detail && (reverse ? 'Flip side · '+reverse : code.startsWith('P') ? 'Match this passage shape in the current world' : 'Check the back of this piece')}
      </span>
    </React.Fragment>)}
  </span>;
}
