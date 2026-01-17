// Scopa Deck Module
// 40 cards: 4 suits x 10 values (1-10)

const SUITS = ['denari', 'coppe', 'spade', 'bastoni'];

const SUIT_SYMBOLS = {
    denari: '◆',
    coppe: '🏆',
    spade: '⚔',
    bastoni: '♣'
};

const SUIT_COLORS = {
    denari: '#DAA520',
    coppe: '#DC143C',
    spade: '#4169E1',
    bastoni: '#228B22'
};

// Sprite sheet row indices (top to bottom: Denari, Coppe, Bastoni, Spade)
const SPRITE_ROWS = {
    denari: 0,
    coppe: 1,
    bastoni: 2,
    spade: 3
};

// Primiera values for each card value
const PRIMIERA_VALUES = {
    7: 21,
    6: 18,
    1: 16,  // Ace
    5: 15,
    4: 14,
    3: 13,
    2: 12,
    8: 10,
    9: 10,
    10: 10
};

/**
 * Creates a single card object
 */
function createCard(suit, value) {
    return {
        id: `${suit}-${value}`,
        suit: suit,
        value: value,
        primieraValue: PRIMIERA_VALUES[value],
        symbol: SUIT_SYMBOLS[suit],
        color: SUIT_COLORS[suit]
    };
}

/**
 * Creates a full 40-card Italian deck
 */
export function createDeck() {
    const deck = [];
    for (const suit of SUITS) {
        for (let value = 1; value <= 10; value++) {
            deck.push(createCard(suit, value));
        }
    }
    return deck;
}

/**
 * Fisher-Yates shuffle algorithm
 */
export function shuffle(deck) {
    const shuffled = [...deck];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
}

/**
 * Deal cards from the deck
 * @param {Card[]} deck - The deck to deal from
 * @param {number} count - Number of cards to deal
 * @returns {{ dealt: Card[], remaining: Card[] }}
 */
export function deal(deck, count) {
    const dealt = deck.slice(0, count);
    const remaining = deck.slice(count);
    return { dealt, remaining };
}

/**
 * Initial deal for a new game
 * @param {Card[]} deck - Shuffled deck
 * @returns {{ playerHand: Card[], aiHand: Card[], table: Card[], deck: Card[] }}
 */
export function initialDeal(deck) {
    let remaining = deck;

    // Deal 3 to player
    const playerDeal = deal(remaining, 3);
    remaining = playerDeal.remaining;

    // Deal 3 to AI
    const aiDeal = deal(remaining, 3);
    remaining = aiDeal.remaining;

    // Deal 4 to table
    const tableDeal = deal(remaining, 4);
    remaining = tableDeal.remaining;

    return {
        playerHand: playerDeal.dealt,
        aiHand: aiDeal.dealt,
        table: tableDeal.dealt,
        deck: remaining
    };
}

/**
 * Deal new hands when both players are out of cards
 * @param {Card[]} deck - Remaining deck
 * @returns {{ playerHand: Card[], aiHand: Card[], deck: Card[] }}
 */
export function dealNewHands(deck) {
    let remaining = deck;

    const playerDeal = deal(remaining, 3);
    remaining = playerDeal.remaining;

    const aiDeal = deal(remaining, 3);
    remaining = aiDeal.remaining;

    return {
        playerHand: playerDeal.dealt,
        aiHand: aiDeal.dealt,
        deck: remaining
    };
}

export { SUITS, SUIT_SYMBOLS, SUIT_COLORS, PRIMIERA_VALUES, SPRITE_ROWS };
