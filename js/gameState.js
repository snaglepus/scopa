// Game State Management Module

import { createDeck, shuffle, initialDeal, dealNewHands } from './deck.js';

// Match-level state (persists across rounds)
let matchState = {
    playerMatchScore: 0,
    aiMatchScore: 0,
    roundNumber: 0,
    matchWinner: null  // 'player', 'ai', or null if match ongoing
};

/**
 * Creates initial round state
 */
function createInitialState() {
    return {
        deck: [],
        playerHand: [],
        aiHand: [],
        table: [],
        playerCaptures: [],
        aiCaptures: [],
        playerScopaCount: 0,
        aiScopaCount: 0,
        playerScopaCards: [],  // Cards that achieved Scopas (shown face-up)
        aiScopaCards: [],      // Cards that achieved Scopas (shown face-up)
        currentPlayer: 'player',
        lastCapturedBy: null,
        selectedCard: null,
        selectedTableCards: [],
        gamePhase: 'start', // 'start', 'playing', 'roundOver', 'matchOver'
        isProcessing: false
    };
}

let gameState = createInitialState();

/**
 * Get current game state (read-only copy)
 */
export function getState() {
    return { ...gameState, ...matchState };
}

/**
 * Get match state only
 */
export function getMatchState() {
    return { ...matchState };
}

/**
 * Start a new match (resets everything)
 */
export function startNewMatch() {
    matchState = {
        playerMatchScore: 0,
        aiMatchScore: 0,
        roundNumber: 0,
        matchWinner: null
    };
    return startNewRound();
}

/**
 * Start a new round (preserves match scores)
 */
export function startNewRound() {
    const deck = shuffle(createDeck());
    const deal = initialDeal(deck);

    matchState.roundNumber++;

    gameState = {
        ...createInitialState(),
        deck: deal.deck,
        playerHand: deal.playerHand,
        aiHand: deal.aiHand,
        table: deal.table,
        currentPlayer: 'player',
        gamePhase: 'playing'
    };

    return getState();
}

/**
 * Update match scores after a round
 * @param {number} playerPoints - Points player earned this round
 * @param {number} aiPoints - Points AI earned this round
 */
export function updateMatchScores(playerPoints, aiPoints) {
    matchState.playerMatchScore += playerPoints;
    matchState.aiMatchScore += aiPoints;
    return getMatchState();
}

/**
 * Check and set match winner if conditions are met
 * Winner: 11+ points AND more points than opponent
 * @returns {string|null} 'player', 'ai', or null if no winner yet
 */
export function checkMatchWinner() {
    const { playerMatchScore, aiMatchScore } = matchState;

    // Need at least 11 points
    if (playerMatchScore >= 11 || aiMatchScore >= 11) {
        // Must have a lead (no ties)
        if (playerMatchScore > aiMatchScore) {
            matchState.matchWinner = 'player';
        } else if (aiMatchScore > playerMatchScore) {
            matchState.matchWinner = 'ai';
        }
        // If tied at 11+, no winner yet - keep playing
    }

    return matchState.matchWinner;
}

/**
 * Select a card from player's hand
 */
export function selectPlayerCard(card) {
    gameState.selectedCard = card;
    gameState.selectedTableCards = [];
    return getState();
}

/**
 * Toggle selection of a table card
 */
export function toggleTableCardSelection(card) {
    const index = gameState.selectedTableCards.findIndex(c => c.id === card.id);
    if (index === -1) {
        gameState.selectedTableCards.push(card);
    } else {
        gameState.selectedTableCards.splice(index, 1);
    }
    return getState();
}

/**
 * Clear all selections
 */
export function clearSelection() {
    gameState.selectedCard = null;
    gameState.selectedTableCards = [];
    return getState();
}

/**
 * Execute a capture
 * @param {string} player - 'player' or 'ai'
 * @param {Card} playedCard - Card being played
 * @param {Card[]} capturedCards - Cards being captured from table
 */
export function executeCapture(player, playedCard, capturedCards) {
    const hand = player === 'player' ? 'playerHand' : 'aiHand';
    const captures = player === 'player' ? 'playerCaptures' : 'aiCaptures';

    // Remove played card from hand
    gameState[hand] = gameState[hand].filter(c => c.id !== playedCard.id);

    // Remove captured cards from table
    const capturedIds = new Set(capturedCards.map(c => c.id));
    gameState.table = gameState.table.filter(c => !capturedIds.has(c.id));

    // Add all cards to capture pile
    gameState[captures].push(playedCard, ...capturedCards);

    // Track who last captured
    gameState.lastCapturedBy = player;

    // Check for Scopa (table cleared and not final turn)
    const isScopa = gameState.table.length === 0 && !isFinalTurn();
    if (isScopa) {
        if (player === 'player') {
            gameState.playerScopaCount++;
            gameState.playerScopaCards.push(playedCard);
        } else {
            gameState.aiScopaCount++;
            gameState.aiScopaCards.push(playedCard);
        }
    }

    // Check if Settebello (7 of Denari) was captured
    const allCaptured = [playedCard, ...capturedCards];
    const capturedSettebello = allCaptured.some(c => c.id === 'denari-7');

    // Clear selection
    gameState.selectedCard = null;
    gameState.selectedTableCards = [];

    return { state: getState(), isScopa, capturedSettebello };
}

/**
 * Play a card without capturing (card goes to table)
 * @param {string} player - 'player' or 'ai'
 * @param {Card} playedCard - Card being played
 */
export function playCardToTable(player, playedCard) {
    const hand = player === 'player' ? 'playerHand' : 'aiHand';

    // Remove from hand
    gameState[hand] = gameState[hand].filter(c => c.id !== playedCard.id);

    // Add to table
    gameState.table.push(playedCard);

    // Clear selection
    gameState.selectedCard = null;
    gameState.selectedTableCards = [];

    return getState();
}

/**
 * Switch to next player's turn
 */
export function nextTurn() {
    gameState.currentPlayer = gameState.currentPlayer === 'player' ? 'ai' : 'player';
    return getState();
}

/**
 * Check if both hands are empty
 */
export function handsEmpty() {
    return gameState.playerHand.length === 0 && gameState.aiHand.length === 0;
}

/**
 * Check if deck is empty
 */
export function deckEmpty() {
    return gameState.deck.length === 0;
}

/**
 * Check if this is the final turn of the game
 */
export function isFinalTurn() {
    const totalCardsInHands = gameState.playerHand.length + gameState.aiHand.length;
    return gameState.deck.length === 0 && totalCardsInHands <= 2;
}

/**
 * Deal new hands to both players
 */
export function dealHands() {
    if (gameState.deck.length === 0) return getState();

    const deal = dealNewHands(gameState.deck);
    gameState.playerHand = deal.playerHand;
    gameState.aiHand = deal.aiHand;
    gameState.deck = deal.deck;

    return getState();
}

/**
 * End the round - give remaining table cards to last capturer
 */
export function endRound() {
    // Remaining table cards go to last player who captured
    if (gameState.lastCapturedBy && gameState.table.length > 0) {
        const captures = gameState.lastCapturedBy === 'player' ? 'playerCaptures' : 'aiCaptures';
        gameState[captures].push(...gameState.table);
        gameState.table = [];
    }

    gameState.gamePhase = 'roundOver';
    return getState();
}

/**
 * Set game phase to match over
 */
export function endMatch() {
    gameState.gamePhase = 'matchOver';
    return getState();
}

/**
 * Set processing flag (to prevent double-clicks)
 */
export function setProcessing(processing) {
    gameState.isProcessing = processing;
    return getState();
}

/**
 * Reset to start screen (resets match as well)
 */
export function resetToStart() {
    matchState = {
        playerMatchScore: 0,
        aiMatchScore: 0,
        roundNumber: 0,
        matchWinner: null
    };
    gameState = createInitialState();
    return getState();
}
