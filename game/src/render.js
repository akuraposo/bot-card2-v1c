// Rendering: builds card faces and paints the HUD. Pure DOM, no images.
import { suitById, coinValue } from './suits.js';

export const $ = (id) => document.getElementById(id);
const hearts = (n) => '❤️'.repeat(Math.max(0, n)) + '🖤'.repeat(Math.max(0, 5 - n));

export function cardEl(card, { trump = null, faceDown = false } = {}) {
  const el = document.createElement('div');
  if (faceDown) { el.className = 'card back'; el.textContent = '🍄'; return el; }
  const suit = suitById(card.suit);
  el.className = `card suit-${card.suit}` + (card.suit === trump ? ' trump-card' : '');
  el.dataset.suit = card.suit; el.dataset.rank = card.rank;
  el.innerHTML =
    `<div class="corner">${card.rank}<small>${suit.glyph}</small></div>` +
    `<div class="coin">🪙${coinValue(card.rank)}</div>` +
    `<div class="pip">${suit.glyph}</div>` +
    `<div class="suit-name">${suit.name}${card.suit === trump ? ' ♛' : ''}</div>` +
    `<div class="corner br">${card.rank}<small>${suit.glyph}</small></div>`;
  return el;
}

export function fanInto(el, cards, trump) {
  el.innerHTML = '';
  cards.forEach((card, i) => {
    const c = cardEl(card, { trump });
    const mid = (cards.length - 1) / 2;
    c.style.transform = `rotate(${(i - mid) * 7}deg) translateY(${Math.abs(i - mid) * 9}px)`;
    c.style.margin = '0 -12px'; c.style.zIndex = i;
    el.appendChild(c);
  });
}

export function paintHud(state) {
  const trump = suitById(state.trump);
  $('round-label').textContent = `ROUND ${state.round} · MARKET DAY`;
  $('trump-label').innerHTML = `TRUMP&nbsp; <span style="color:${trump.colour}">${trump.glyph} ${trump.name}</span>`;
  $('you-coins').textContent = `🪙 ${state.you.coins}`;
  $('foe-coins').textContent = `🪙 ${state.foe.coins}`;
  $('you-hearts').textContent = hearts(state.you.hearts);
  $('foe-hearts').textContent = hearts(state.foe.hearts);
  $('you-tricks').textContent = `tricks ${state.you.tricks}`;
  $('foe-tricks').textContent = `tricks ${state.foe.tricks}`;
}

export function paintFireflies() {
  const box = $('fireflies');
  for (let i = 0; i < 26; i++) {
    const f = document.createElement('i');
    f.style.left = `${(i * 37.7) % 100}%`; f.style.top = `${(i * 23.3) % 92}%`;
    f.style.animationDelay = `${(i % 7) * 0.9}s`;
    box.appendChild(f);
  }
}
