// The Library Knowledge chart (Gates of Valhalla), read off Bryan's scan. D8, +1 for each Library Knowledge beyond the first, no Grit.
// stats: what the app adds to every Targa Enemy for the rest of the Adventure.
export const LIBRARY_KNOWLEDGE = [
  { name: 'Collecting Data', text: 'Add D3 Archive markers to the Depth Track.', archive: true },
  { name: 'Intruders Identified', text: 'Every Hero must discard all Grit they have.' },
  { name: 'Predictive Algorithm 30%', text: 'All Targa Enemies are +1 Damage on their Attacks.', stats: { damage: 1 } },
  { name: 'Computational Lockout', text: 'Heroes roll 1 fewer die on all Skill tests (minimum 1) while there are any Targa Enemies on the board, or while in the Targa Plateau.' },
  { name: 'Counter Offense Pattern Gamma', text: 'All Targa Enemies are +1 Defense.', stats: { defense: 1 } },
  { name: 'Adaptive Technology', text: 'Heroes may not get Critical Hits against Targa Enemies.', stats: {} },
  { name: 'Predictive Algorithm 62%', text: 'All Targa Enemies are +2 Damage on their Attacks.', stats: { damage: 2 } },
  { name: 'Recognition Complete', text: 'Personal Items may not be used while there are any Targa Enemies on the board, or while in the Targa Plateau.' },
  { name: 'Predictive Algorithm 93%', text: 'All Targa Enemies are +3 Damage on their Attacks.', stats: { damage: 3 } },
  { name: 'Counter Offense Pattern Epsilon', text: 'All Targa Enemies are +2 Defense.', stats: { defense: 2 } },
  { name: 'Do Not Resist', text: 'Heroes may not Recover Grit.' },
  { name: 'The Omega Protocol', text: 'Heroes are -2 on their Defense rolls against Attacks from Targa Enemies, or while in the Targa Plateau. Natural Defense rolls of 6+ still succeed.' },
];
export const knowledgeRow = (total) => LIBRARY_KNOWLEDGE[Math.min(LIBRARY_KNOWLEDGE.length, Math.max(1, total)) - 1];
