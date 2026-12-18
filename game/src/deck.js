// Deck building, seeded shuffle (deterministic for staged screenshots) and trick rules.
import { SUITS, RANKS, rankPower } from './suits.js';

export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return () => { a |= 0; a = (a + 0x6D2B79F5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

export function buildDeck() {
  const deck = [];
  for (const suit of SUITS) for (const rank of RANKS) deck.push({ suit: suit.id, rank });
  return deck;
}

export function shuffled(deck, rng) {
  const d = [...deck];
  for (let i = d.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [d[i], d[j]] = [d[j], d[i]]; }
  return d;
}

export const sortHand = (hand) => hand.sort((a, b) =>
  SUITS.findIndex((s) => s.id === a.suit) - SUITS.findIndex((s) => s.id === b.suit) ||
  rankPower(b.rank) - rankPower(a.rank));

/** Cards `hand` may legally play: follow the led suit if able, else anything. */
export function legalCards(hand, ledSuit) {
  if (!ledSuit) return [...hand];
  const follow = hand.filter((c) => c.suit === ledSuit);
  return follow.length ? follow : [...hand];
}

/** Who wins a two-card trick: trump beats led suit, else higher rank of led suit. */
export function trickWinner(lead, follow, trump) {
  if (follow.suit === lead.suit) return rankPower(follow.rank) > rankPower(lead.rank) ? 'follow' : 'lead';
  if (follow.suit === trump) return 'follow';
  return 'lead';
}
