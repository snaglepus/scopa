// Capture Logic Module
// Handles capture validation, sum combinations, and mandatory capture rules

/**
 * Find all possible capture combinations for a played card
 * @param {number} targetValue - Value of the played card
 * @param {Card[]} tableCards - Cards currently on the table
 * @returns {Card[][]} Array of valid capture combinations
 */
export function findCaptureCombinations(targetValue, tableCards) {
    const combinations = [];

    // Find all subsets that sum to targetValue
    findSubsets(tableCards, targetValue, 0, [], combinations);

    return combinations;
}

/**
 * Recursive helper to find all subsets that sum to target
 */
function findSubsets(cards, target, index, current, results) {
    const currentSum = current.reduce((sum, card) => sum + card.value, 0);

    if (currentSum === target && current.length > 0) {
        results.push([...current]);
        // Don't return - continue to find other combinations
    }

    if (currentSum >= target || index >= cards.length) {
        return;
    }

    for (let i = index; i < cards.length; i++) {
        current.push(cards[i]);
        findSubsets(cards, target, i + 1, current, results);
        current.pop();
    }
}

/**
 * Check if there's a mandatory single-card capture
 * (If a single card matches, player MUST capture it instead of a combination)
 * @param {number} targetValue - Value of the played card
 * @param {Card[]} tableCards - Cards currently on the table
 * @returns {Card|null} The single card that must be captured, or null
 */
export function findMandatorySingleCapture(targetValue, tableCards) {
    const singleMatch = tableCards.find(card => card.value === targetValue);
    return singleMatch || null;
}

/**
 * Get valid capture options for a played card
 * Takes into account mandatory single-card capture rule
 * @param {Card} playedCard - The card being played
 * @param {Card[]} tableCards - Cards on the table
 * @returns {{ mandatory: Card|null, combinations: Card[][] }}
 */
export function getCaptureOptions(playedCard, tableCards) {
    const mandatory = findMandatorySingleCapture(playedCard.value, tableCards);

    if (mandatory) {
        // If there's a single card match, that's the only valid capture
        return {
            mandatory: mandatory,
            combinations: [[mandatory]]
        };
    }

    // No single match - find all sum combinations
    const combinations = findCaptureCombinations(playedCard.value, tableCards);
    return {
        mandatory: null,
        combinations: combinations
    };
}

/**
 * Check if a capture is valid
 * @param {Card} playedCard - Card being played
 * @param {Card[]} selectedCards - Cards selected for capture
 * @param {Card[]} tableCards - All cards on table
 * @returns {boolean}
 */
export function isValidCapture(playedCard, selectedCards, tableCards) {
    if (selectedCards.length === 0) return false;

    const options = getCaptureOptions(playedCard, tableCards);

    // Check if selectedCards matches any valid combination
    const selectedIds = new Set(selectedCards.map(c => c.id));

    for (const combo of options.combinations) {
        if (combo.length !== selectedCards.length) continue;

        const comboIds = new Set(combo.map(c => c.id));
        const match = [...selectedIds].every(id => comboIds.has(id)) &&
                      [...comboIds].every(id => selectedIds.has(id));

        if (match) return true;
    }

    return false;
}

/**
 * Check if a card can make any capture at all
 * @param {Card} card - Card to check
 * @param {Card[]} tableCards - Cards on table
 * @returns {boolean}
 */
export function canCapture(card, tableCards) {
    const options = getCaptureOptions(card, tableCards);
    return options.combinations.length > 0;
}

/**
 * Check if capture must be made (any card in hand can capture)
 * In Scopa, if you CAN capture, you MUST capture
 * @param {Card[]} hand - Player's hand
 * @param {Card[]} tableCards - Cards on table
 * @returns {boolean}
 */
export function mustCapture(hand, tableCards) {
    return hand.some(card => canCapture(card, tableCards));
}
