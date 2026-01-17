// Scoring Module
// Calculates end-of-round scores including Primiera

import { SUITS } from './deck.js';

/**
 * Calculate Primiera score for a set of captured cards
 * Primiera = sum of best card (by primiera value) from each suit
 * Must have at least one card in each suit to score
 * @param {Card[]} captures - Captured cards
 * @returns {number} Primiera total (0 if missing a suit)
 */
export function calculatePrimiera(captures) {
    const bestBySuit = {};

    // Find best primiera value card in each suit
    for (const card of captures) {
        const current = bestBySuit[card.suit];
        if (!current || card.primieraValue > current.primieraValue) {
            bestBySuit[card.suit] = card;
        }
    }

    // Must have all 4 suits
    if (Object.keys(bestBySuit).length < 4) {
        return 0;
    }

    // Sum primiera values
    return Object.values(bestBySuit).reduce((sum, card) => sum + card.primieraValue, 0);
}

/**
 * Count Denari (coins) cards in captures
 * @param {Card[]} captures - Captured cards
 * @returns {number}
 */
export function countDenari(captures) {
    return captures.filter(card => card.suit === 'denari').length;
}

/**
 * Check if captures include Settebello (7 of Denari)
 * @param {Card[]} captures - Captured cards
 * @returns {boolean}
 */
export function hasSettebello(captures) {
    return captures.some(card => card.suit === 'denari' && card.value === 7);
}

/**
 * Calculate full scores for both players
 * @param {Object} state - Game state with captures and scopa counts
 * @returns {Object} Score breakdown for both players
 */
export function calculateScores(state) {
    const playerCaptures = state.playerCaptures;
    const aiCaptures = state.aiCaptures;

    const playerPrimiera = calculatePrimiera(playerCaptures);
    const aiPrimiera = calculatePrimiera(aiCaptures);

    const playerDenariCount = countDenari(playerCaptures);
    const aiDenariCount = countDenari(aiCaptures);

    const scores = {
        player: {
            scope: state.playerScopaCount,
            carte: playerCaptures.length > 20 ? 1 : 0,
            denari: playerDenariCount > 5 ? 1 : 0,
            settebello: hasSettebello(playerCaptures) ? 1 : 0,
            primiera: 0,
            total: 0,
            details: {
                cardsCount: playerCaptures.length,
                denariCount: playerDenariCount,
                primieraValue: playerPrimiera
            }
        },
        ai: {
            scope: state.aiScopaCount,
            carte: aiCaptures.length > 20 ? 1 : 0,
            denari: aiDenariCount > 5 ? 1 : 0,
            settebello: hasSettebello(aiCaptures) ? 1 : 0,
            primiera: 0,
            total: 0,
            details: {
                cardsCount: aiCaptures.length,
                denariCount: aiDenariCount,
                primieraValue: aiPrimiera
            }
        }
    };

    // Primiera - 1 point to whoever has higher value (if both have all suits)
    if (playerPrimiera > 0 && aiPrimiera > 0) {
        if (playerPrimiera > aiPrimiera) {
            scores.player.primiera = 1;
        } else if (aiPrimiera > playerPrimiera) {
            scores.ai.primiera = 1;
        }
        // Tie = no points
    } else if (playerPrimiera > 0) {
        scores.player.primiera = 1;
    } else if (aiPrimiera > 0) {
        scores.ai.primiera = 1;
    }

    // Calculate totals
    scores.player.total = scores.player.scope +
                          scores.player.carte +
                          scores.player.denari +
                          scores.player.settebello +
                          scores.player.primiera;

    scores.ai.total = scores.ai.scope +
                      scores.ai.carte +
                      scores.ai.denari +
                      scores.ai.settebello +
                      scores.ai.primiera;

    return scores;
}

/**
 * Determine the winner
 * @param {Object} scores - Score breakdown from calculateScores
 * @returns {string} 'player', 'ai', or 'tie'
 */
export function determineWinner(scores) {
    if (scores.player.total > scores.ai.total) {
        return 'player';
    } else if (scores.ai.total > scores.player.total) {
        return 'ai';
    }
    return 'tie';
}
