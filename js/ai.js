// AI Opponent Module
// Heuristic-based AI for Scopa

import { getCaptureOptions, canCapture } from './captureLogic.js';

/**
 * Score a potential capture for AI decision making
 * Higher score = more desirable capture
 * @param {Card} playedCard - Card being played
 * @param {Card[]} capturedCards - Cards being captured
 * @returns {number} Score for this capture
 */
function scoreCaptureValue(playedCard, capturedCards) {
    let score = 0;

    const allCards = [playedCard, ...capturedCards];

    for (const card of allCards) {
        // Settebello (7 of Denari) is extremely valuable
        if (card.suit === 'denari' && card.value === 7) {
            score += 100;
        }
        // Denari cards are valuable
        else if (card.suit === 'denari') {
            score += 10;
        }

        // High primiera value cards
        score += card.primieraValue;

        // 7s are very valuable for primiera
        if (card.value === 7) {
            score += 15;
        }
    }

    // More cards captured is better
    score += capturedCards.length * 5;

    return score;
}

/**
 * Score a card for playing to the table (no capture)
 * Lower score = safer to discard
 * @param {Card} card - Card to evaluate
 * @param {Card[]} tableCards - Current table cards
 * @returns {number} Score (lower is better to discard)
 */
function scoreDiscardRisk(card, tableCards) {
    let risk = 0;

    // Don't give away Settebello
    if (card.suit === 'denari' && card.value === 7) {
        risk += 1000;
    }
    // Denari are valuable
    else if (card.suit === 'denari') {
        risk += 50;
    }

    // 7s are valuable for primiera
    if (card.value === 7) {
        risk += 30;
    }

    // Higher primiera value = more risk
    risk += card.primieraValue;

    // Check if playing this card would make table sum to easy capture
    const tableSum = tableCards.reduce((sum, c) => sum + c.value, 0);
    const newSum = tableSum + card.value;

    // If new total is <= 10, opponent might scopa
    if (newSum <= 10 && tableCards.length > 0) {
        risk += 20;
    }

    // If card value equals a common value (7, 1, 6), more likely to be captured
    if ([1, 6, 7].includes(card.value)) {
        risk += 10;
    }

    return risk;
}

/**
 * Determine the best move for AI
 * @param {Card[]} hand - AI's hand
 * @param {Card[]} tableCards - Cards on the table
 * @returns {{ card: Card, capture: Card[]|null }} Best move
 */
export function findBestMove(hand, tableCards) {
    let bestCapture = null;
    let bestCaptureScore = -Infinity;
    let bestCaptureCard = null;

    // First, find the best capture option
    for (const card of hand) {
        const options = getCaptureOptions(card, tableCards);

        for (const combo of options.combinations) {
            const score = scoreCaptureValue(card, combo);
            if (score > bestCaptureScore) {
                bestCaptureScore = score;
                bestCapture = combo;
                bestCaptureCard = card;
            }
        }
    }

    // If we can capture, do it
    if (bestCapture) {
        return {
            card: bestCaptureCard,
            capture: bestCapture
        };
    }

    // No capture possible - find safest card to discard
    let safestCard = hand[0];
    let lowestRisk = Infinity;

    for (const card of hand) {
        const risk = scoreDiscardRisk(card, tableCards);
        if (risk < lowestRisk) {
            lowestRisk = risk;
            safestCard = card;
        }
    }

    return {
        card: safestCard,
        capture: null
    };
}
