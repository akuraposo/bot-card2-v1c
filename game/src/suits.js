// The four market suits: told apart by colour, shape and name — never text alone.
export const SUITS = [
  { id: 'mushroom', name: 'MUSHROOM', glyph: '🍄', colour: '#ff6b6b' },
  { id: 'leaf',     name: 'LEAF',     glyph: '🌿', colour: '#51e07a' },
  { id: 'stone',    name: 'STONE',    glyph: '🪨', colour: '#c7cedb' },
  { id: 'dew',      name: 'DEW',      glyph: '💧', colour: '#5db4ff' },
];
export const suitById = (id) => SUITS.find((s) => s.id === id);
export const RANKS = ['2','3','4','5','6','7','8','9','10','J','Q','K','A'];
// Coins a card pays into the pot when its trick is captured.
export const coinValue = (rank) => ({ A: 5, K: 4, Q: 3, J: 2, '10': 2 }[rank] ?? 1);
export const rankPower = (rank) => RANKS.indexOf(rank);
