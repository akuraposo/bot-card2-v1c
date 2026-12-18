// Bramble the Badger: a readable opponent. He hoards trump, ducks cheap tricks,
// and only spends a trump when the pot is worth it — so you can bait and counter him.
import { coinValue, rankPower } from './suits.js';
import { legalCards, trickWinner } from './deck.js';

const byPower = (a, b) => rankPower(a.rank) - rankPower(b.rank);

/** Bramble leads: long non-trump suit first, keeps trump back for later. */
export function aiLead(hand, trump) {
  const nonTrump = hand.filter((c) => c.suit !== trump);
  if (!nonTrump.length) return [...hand].sort(byPower)[0];
  const counts = {};
  for (const c of nonTrump) counts[c.suit] = (counts[c.suit] || 0) + 1;
  const longest = Object.entries(counts).sort((a, b) => b[1] - a[1])[0][0];
  const suitCards = nonTrump.filter((c) => c.suit === longest).sort(byPower);
  // Lead high when the suit is long (drain your trump), low when short.
  return suitCards.length >= 3 ? suitCards[suitCards.length - 1] : suitCards[0];
}

/** Bramble follows your lead: win cheaply, duck if the pot is poor, trump only for value. */
export function aiFollow(hand, leadCard, trump) {
  const legal = legalCards(hand, leadCard.suit);
  const pot = coinValue(leadCard.rank);
  const winners = legal.filter((c) => trickWinner(leadCard, c, trump) === 'follow').sort(byPower);
  const cheapestWin = winners[0];
  if (cheapestWin) {
    const spendsTrump = cheapestWin.suit === trump && leadCard.suit !== trump;
    if (!spendsTrump) {
      // Duck under a cheap lead with a worthless card instead of wasting a king.
      if (pot <= 1 && rankPower(cheapestWin.rank) >= rankPower('Q')) {
        const duck = legal.filter((c) => c.suit === leadCard.suit).sort(byPower)[0];
        if (duck && trickWinner(leadCard, duck, trump) === 'lead') return duck;
      }
      return cheapestWin;
    }
    if (pot >= 3) return cheapestWin; // trump in only when coins justify it
  }
  // Cannot / will not win: shed the least valuable non-trump card.
  const shed = legal.filter((c) => c.suit !== trump).sort((a, b) => coinValue(a.rank) - coinValue(b.rank) || byPower(a, b));
  return shed[0] || [...legal].sort(byPower)[0];
}
