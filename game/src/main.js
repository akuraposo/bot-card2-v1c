// Mushroom Hollow Market — match flow: rounds of 8 tricks, rotating trump,
// coin race to 50, hearts lost by the round loser. Mouse + keyboard.
import { SUITS, coinValue } from './suits.js';
import { buildDeck, shuffled, sortHand, legalCards, trickWinner, makeRng } from './deck.js';
import { aiLead, aiFollow } from './ai.js';
import { $, cardEl, fanInto, paintHud, paintFireflies } from './render.js';
import { sfx, toggleSound } from './audio.js';

const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed') || (Date.now() % 100000));
const rng = makeRng(seed);
const HAND_SIZE = 8, GOAL = 50;
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const FAST = params.has('shot');

const state = {
  round: 0, trump: 'mushroom', leader: 'you', turn: 'you', busy: false, over: false,
  you: { hand: [], coins: 0, hearts: 5, tricks: 0 },
  foe: { hand: [], coins: 0, hearts: 5, tricks: 0 },
  trick: { you: null, foe: null }, selected: 0,
};

function show(id) {
  for (const s of ['screen-title', 'screen-table', 'screen-end'])
    $(s).classList.toggle('hidden', s !== id);
}
const log = (msg) => { $('log').textContent = msg; };
const banner = (msg) => { $('turn-banner').textContent = msg; };

function paintHands() {
  const foeBox = $('foe-hand'); foeBox.innerHTML = '';
  state.foe.hand.forEach(() => foeBox.appendChild(cardEl(null, { faceDown: true })));
  const youBox = $('you-hand'); youBox.innerHTML = '';
  const legal = state.turn === 'you' && !state.busy
    ? legalCards(state.you.hand, state.trick.foe?.suit) : [];
  state.you.hand.forEach((card, i) => {
    const el = cardEl(card, { trump: state.trump });
    const playable = legal.includes(card);
    el.classList.toggle('playable', playable);
    el.classList.toggle('dim', state.turn === 'you' && !state.busy && !playable);
    el.classList.toggle('selected', playable && legal.indexOf(card) === state.selected);
    const hint = document.createElement('span');
    hint.className = 'key-hint'; hint.textContent = i + 1; el.appendChild(hint);
    el.title = `${card.rank} of ${card.suit}${card.suit === state.trump ? ' (trump)' : ''} — ${coinValue(card.rank)} coins`;
    el.addEventListener('click', () => { if (playable) playYou(card); });
    youBox.appendChild(el);
  });
  const pot = [state.trick.you, state.trick.foe].filter(Boolean)
    .reduce((sum, c) => sum + coinValue(c.rank), 0);
  $('pot').textContent = `🪙 ${pot}`;
  paintHud(state);
}

function paintTrick(winnerSide = null) {
  for (const side of ['you', 'foe']) {
    const slot = $(`slot-${side}`);
    slot.querySelectorAll('.card').forEach((c) => c.remove());
    slot.classList.toggle('winner', winnerSide === side);
    if (state.trick[side]) slot.appendChild(cardEl(state.trick[side], { trump: state.trump }));
  }
  paintHands();
}

function startMatch() {
  state.round = 0; state.over = false; state.leader = 'you';
  for (const side of ['you', 'foe']) Object.assign(state[side], { coins: 0, hearts: 5, tricks: 0, hand: [] });
  show('screen-table');
  nextRound();
}

function nextRound() {
  state.round++;
  state.trump = SUITS[(state.round - 1) % SUITS.length].id; // trump rotates every round
  const deck = shuffled(buildDeck(), rng);
  state.you.hand = sortHand(deck.slice(0, HAND_SIZE));
  state.foe.hand = sortHand(deck.slice(HAND_SIZE, HAND_SIZE * 2));
  state.you.tricks = 0; state.foe.tricks = 0;
  state.trick = { you: null, foe: null };
  state.turn = state.leader; state.busy = false; state.selected = 0;
  const trumpName = SUITS.find((s) => s.id === state.trump);
  log(`Round ${state.round}: ${trumpName.glyph} ${trumpName.name} is trump. ${state.leader === 'you' ? 'You lead.' : 'Bramble leads.'}`);
  banner(state.leader === 'you' ? '⭐ Your lead — pick a card' : '🦡 Bramble leads…');
  paintTrick();
  if (state.leader === 'foe') foeLead();
}

async function foeLead() {
  state.busy = true; paintHands();
  await wait(FAST ? 60 : 750);
  const card = aiLead(state.foe.hand, state.trump);
  state.foe.hand = state.foe.hand.filter((c) => c !== card);
  state.trick.foe = card; state.turn = 'you'; state.busy = false; state.selected = 0;
  sfx.play();
  banner(`Follow ${card.suit} if you can!`);
  log(`Bramble leads the ${card.rank} of ${card.suit}.`);
  paintTrick();
}

async function playYou(card) {
  if (state.busy || state.turn !== 'you' || state.over) return;
  state.busy = true;
  state.you.hand = state.you.hand.filter((c) => c !== card);
  state.trick.you = card;
  if (card.suit === state.trump && state.trick.foe && state.trick.foe.suit !== state.trump) sfx.trump();
  else sfx.play();
  paintTrick();
  if (state.trick.foe) { await wait(FAST ? 80 : 650); return resolveTrick('foe'); }
  // You led: Bramble answers.
  banner('🦡 Bramble is thinking…');
  await wait(FAST ? 60 : 800);
  const answer = aiFollow(state.foe.hand, card, state.trump);
  state.foe.hand = state.foe.hand.filter((c) => c !== answer);
  state.trick.foe = answer; sfx.play();
  paintTrick();
  await wait(FAST ? 80 : 700);
  resolveTrick('you');
}

async function resolveTrick(leadSide) {
  const lead = state.trick[leadSide];
  const followSide = leadSide === 'you' ? 'foe' : 'you';
  const winner = trickWinner(lead, state.trick[followSide], state.trump) === 'lead' ? leadSide : followSide;
  const pot = coinValue(state.trick.you.rank) + coinValue(state.trick.foe.rank);
  state[winner].coins += pot; state[winner].tricks++;
  paintTrick(winner);
  if (winner === 'you') { sfx.coins(); banner(`🎉 You take the trick! +${pot} 🪙`); }
  else { sfx.lose(); banner(`🦡 Bramble takes it. +${pot} 🪙`); }
  log(`${winner === 'you' ? 'Your' : "Bramble's"} ${state.trick[winner].rank} of ${state.trick[winner].suit} wins ${pot} coins.`);
  await wait(FAST ? 90 : 1150);
  state.trick = { you: null, foe: null };
  state.leader = winner; state.turn = winner; state.busy = false; state.selected = 0;
  if (state.you.hand.length === 0) return endRound();
  banner(winner === 'you' ? '⭐ Your lead — pick a card' : '🦡 Bramble leads…');
  paintTrick();
  if (winner === 'foe') foeLead();
}

function endRound() {
  const roundWinner = state.you.tricks === state.foe.tricks ? null
    : state.you.tricks > state.foe.tricks ? 'you' : 'foe';
  if (roundWinner) state[roundWinner === 'you' ? 'foe' : 'you'].hearts--;
  // Sweep bonus: take every trick in a round and the market throws in 5 extra coins.
  const sweeper = state.you.tricks === HAND_SIZE ? 'you' : state.foe.tricks === HAND_SIZE ? 'foe' : null;
  if (sweeper) { state[sweeper].coins += 5; log(`🧹 Sweep! ${sweeper === 'you' ? 'You take' : 'Bramble takes'} all 8 tricks: +5 bonus coins.`); }
  paintHud(state);
  if (state.you.coins >= GOAL || state.foe.hearts <= 0) return endMatch(true);
  if (state.foe.coins >= GOAL || state.you.hearts <= 0) return endMatch(false);
  log(roundWinner
    ? `${roundWinner === 'you' ? 'You win' : 'Bramble wins'} the round ${Math.max(state.you.tricks, state.foe.tricks)}–${Math.min(state.you.tricks, state.foe.tricks)} tricks. Trump rotates…`
    : 'Round tied — no heart lost. Trump rotates…');
  banner('🌙 Next market day…');
  state.leader = roundWinner === 'foe' ? 'foe' : 'you';
  setTimeout(nextRound, FAST ? 120 : 1600);
}

function endMatch(won) {
  state.over = true;
  show('screen-end');
  $('end-emoji').textContent = won ? '🏆🍄' : '🦡🌧️';
  $('end-title').textContent = won ? 'YOU WIN THE HOLLOW!' : 'BRAMBLE KEEPS THE STALL';
  $('end-sub').textContent = won
    ? 'Bramble tips his hat and hands over the market keys. The Hollow is yours!'
    : 'Bramble chuckles, pockets your coins, and hangs the “closed” sign.';
  $('end-score').textContent =
    `Final score — 🧺 You ${state.you.coins} 🪙 · ${state.you.hearts} ❤️   vs   🦡 Bramble ${state.foe.coins} 🪙 · ${state.foe.hearts} ❤️`;
  fanInto($('end-fan'), [
    { suit: 'mushroom', rank: 'A' }, { suit: 'leaf', rank: 'K' },
    { suit: 'dew', rank: 'Q' }, { suit: 'stone', rank: 'J' }, { suit: 'mushroom', rank: '10' },
  ], state.trump);
  if (won) sfx.win(); else sfx.defeat();
}

// Keyboard: 1–8 play, arrows move selection, Enter plays, R restart, M sound.
document.addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (k === 'm') { log(`Sound ${toggleSound() ? 'on' : 'off'}.`); return; }
  if (k === 'r') { startMatch(); return; }
  if (!$('screen-title').classList.contains('hidden') && (k === 'enter' || k === ' ')) { startMatch(); return; }
  if (state.busy || state.turn !== 'you') return;
  const legal = legalCards(state.you.hand, state.trick.foe?.suit);
  if (/^[1-8]$/.test(k)) {
    const card = state.you.hand[Number(k) - 1];
    if (card && legal.includes(card)) playYou(card);
  } else if (k === 'arrowright' || k === 'arrowleft') {
    state.selected = (state.selected + (k === 'arrowright' ? 1 : -1) + legal.length) % legal.length;
    paintHands();
  } else if (k === 'enter' && legal[state.selected]) playYou(legal[state.selected]);
});

$('btn-start').addEventListener('click', startMatch);
$('btn-again').addEventListener('click', startMatch);
paintFireflies();
fanInto($('title-fan'), [
  { suit: 'leaf', rank: 'Q' }, { suit: 'dew', rank: 'K' }, { suit: 'mushroom', rank: 'A' },
  { suit: 'stone', rank: 'J' }, { suit: 'dew', rank: '10' },
], 'mushroom');

// Staged screenshot states (?shot=title|table|win|loss): real game screens, seeded.
const shot = params.get('shot');
if (shot === 'table') {
  startMatch();
  // Stage a mid-trick table: Bramble has led, your hand is lit, score is live.
  state.round = 2; state.trump = 'leaf';
  state.you.coins = 23; state.foe.coins = 18; state.you.tricks = 3; state.foe.tricks = 2;
  state.you.hearts = 5; state.foe.hearts = 4;
  state.you.hand = sortHand([
    { suit: 'mushroom', rank: 'A' }, { suit: 'mushroom', rank: '7' }, { suit: 'leaf', rank: 'K' },
    { suit: 'leaf', rank: '4' }, { suit: 'stone', rank: 'Q' }, { suit: 'dew', rank: 'J' },
    { suit: 'dew', rank: '9' }, { suit: 'stone', rank: '5' },
  ]);
  state.foe.hand = state.foe.hand.slice(0, 7);
  state.trick = { you: null, foe: { suit: 'leaf', rank: '10' } };
  state.turn = 'you'; state.busy = false;
  banner('Follow LEAF if you can — or trump it!');
  log('Bramble leads the 10 of leaf. Your K of leaf wins it… or save it?');
  paintTrick();
} else if (shot === 'win' || shot === 'loss') {
  const won = shot === 'win';
  Object.assign(state.you, { coins: won ? 54 : 31, hearts: won ? 4 : 0 });
  Object.assign(state.foe, { coins: won ? 37 : 52, hearts: won ? 2 : 4 });
  state.trump = 'mushroom';
  endMatch(won);
}
window.__game = state; // handy for headless playtests
