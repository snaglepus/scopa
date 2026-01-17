// Main Game Module
// Game initialization and main loop

import * as state from './gameState.js';
import * as ui from './ui.js';
import * as capture from './captureLogic.js';
import { findBestMove } from './ai.js';
import { calculateScores, determineWinner } from './scoring.js';

const AI_DELAY = 1200; // ms delay for AI moves

/**
 * Initialize the game
 */
function init() {
    ui.setGameButtonHandlers({
        onNewGame: startNewMatch,
        onStartGame: startNewMatch,
        onNextRound: startNextRound
    });

    ui.setButtonHandlers({
        onConfirm: confirmCapture,
        onCancel: cancelSelection,
        onNoCapture: playWithoutCapture
    });

    ui.showStartOverlay();
}

/**
 * Start a new match (first round)
 */
function startNewMatch() {
    state.startNewMatch();
    ui.hideStartOverlay();
    ui.hideRoundOver();
    ui.hideMatchOver();
    updateUI();
}

/**
 * Start the next round in ongoing match
 */
function startNextRound() {
    state.startNewRound();
    ui.hideRoundOver();
    updateUI();
}

/**
 * Update the UI based on current state
 */
function updateUI() {
    const currentState = state.getState();

    ui.render(currentState, {
        onPlayerCardClick: handlePlayerCardClick,
        onTableCardClick: handleTableCardClick
    });

    // Hide all action buttons by default
    ui.setButtonVisibility({ confirm: false, cancel: false, noCapture: false });
}

/**
 * Handle player clicking a card in their hand
 */
function handlePlayerCardClick(card) {
    const currentState = state.getState();

    // Ignore clicks if not player's turn or processing
    if (currentState.currentPlayer !== 'player' || currentState.isProcessing) {
        return;
    }

    // Select the card
    state.selectPlayerCard(card);
    const newState = state.getState();

    // Check capture options
    const options = capture.getCaptureOptions(card, currentState.table);

    if (options.mandatory) {
        // Mandatory single-card capture - auto-select it
        state.toggleTableCardSelection(options.mandatory);
        updateUI();
        ui.setButtonVisibility({ confirm: true, cancel: true, noCapture: false });
    } else if (options.combinations.length === 1) {
        // Only one combination possible - auto-select all cards
        for (const tableCard of options.combinations[0]) {
            state.toggleTableCardSelection(tableCard);
        }
        updateUI();
        ui.setButtonVisibility({ confirm: true, cancel: true, noCapture: false });
    } else if (options.combinations.length > 1) {
        // Multiple combinations - let player choose
        updateUI();
        ui.setButtonVisibility({ confirm: false, cancel: true, noCapture: false });
    } else {
        // No capture possible
        updateUI();
        ui.setButtonVisibility({ confirm: false, cancel: true, noCapture: true });
    }
}

/**
 * Handle player clicking a card on the table
 */
function handleTableCardClick(card) {
    const currentState = state.getState();

    // Ignore if no card selected or not player's turn
    if (!currentState.selectedCard || currentState.currentPlayer !== 'player' || currentState.isProcessing) {
        return;
    }

    // Toggle selection of this table card
    state.toggleTableCardSelection(card);
    const newState = state.getState();

    // Check if current selection is valid
    const isValid = capture.isValidCapture(
        currentState.selectedCard,
        newState.selectedTableCards,
        currentState.table
    );

    updateUI();
    ui.setButtonVisibility({
        confirm: isValid,
        cancel: true,
        noCapture: false
    });
}

/**
 * Confirm and execute a capture
 */
function confirmCapture() {
    const currentState = state.getState();

    if (!currentState.selectedCard || currentState.selectedTableCards.length === 0) {
        return;
    }

    // Validate capture one more time
    const isValid = capture.isValidCapture(
        currentState.selectedCard,
        currentState.selectedTableCards,
        currentState.table
    );

    if (!isValid) {
        // This shouldn't happen, but just in case
        cancelSelection();
        return;
    }

    // Execute the capture
    const result = state.executeCapture('player', currentState.selectedCard, currentState.selectedTableCards);

    if (result.isScopa) {
        ui.showScopaAnnouncement('player');
    } else if (result.capturedSettebello) {
        ui.showSettebelloAnnouncement('player');
    }

    endPlayerTurn();
}

/**
 * Cancel current selection
 */
function cancelSelection() {
    state.clearSelection();
    updateUI();
    ui.setButtonVisibility({ confirm: false, cancel: false, noCapture: false });
}

/**
 * Play selected card without capturing
 */
function playWithoutCapture() {
    const currentState = state.getState();

    if (!currentState.selectedCard) {
        return;
    }

    // Make sure player really can't capture
    const canMakeCapture = capture.canCapture(currentState.selectedCard, currentState.table);
    if (canMakeCapture) {
        // Player must capture if possible
        return;
    }

    // Play card to table
    state.playCardToTable('player', currentState.selectedCard);
    endPlayerTurn();
}

/**
 * End player's turn and proceed
 */
function endPlayerTurn() {
    ui.setButtonVisibility({ confirm: false, cancel: false, noCapture: false });
    state.nextTurn();
    updateUI();

    // Check if we need to deal more cards or end game
    if (state.handsEmpty()) {
        if (state.deckEmpty()) {
            endRound();
            return;
        } else {
            state.dealHands();
            updateUI();
        }
    }

    // AI's turn
    setTimeout(executeAITurn, AI_DELAY);
}

/**
 * Execute AI's turn
 */
function executeAITurn() {
    const currentState = state.getState();

    if (currentState.currentPlayer !== 'ai') {
        return;
    }

    state.setProcessing(true);

    const move = findBestMove(currentState.aiHand, currentState.table);

    if (move.capture) {
        const result = state.executeCapture('ai', move.card, move.capture);

        if (result.isScopa) {
            ui.showScopaAnnouncement('ai');
        } else if (result.capturedSettebello) {
            ui.showSettebelloAnnouncement('ai');
        }
    } else {
        state.playCardToTable('ai', move.card);
    }

    state.setProcessing(false);
    state.nextTurn();
    updateUI();

    // Check if we need to deal more cards or end game
    if (state.handsEmpty()) {
        if (state.deckEmpty()) {
            endRound();
            return;
        } else {
            state.dealHands();
            updateUI();
        }
    }
}

/**
 * End the round and check for match winner
 */
function endRound() {
    state.endRound();
    const finalState = state.getState();

    // Calculate round scores
    const scores = calculateScores(finalState);

    // Update match totals
    state.updateMatchScores(scores.player.total, scores.ai.total);

    // Check for match winner (11+ points with a lead)
    const matchWinner = state.checkMatchWinner();
    const matchState = state.getMatchState();

    if (matchWinner) {
        // Match is over
        state.endMatch();
        ui.showMatchOver(matchWinner, scores, matchState);
    } else {
        // Show round results with option to continue
        ui.showRoundOver(scores, matchState);
    }
}

// Initialize when DOM is ready
document.addEventListener('DOMContentLoaded', init);
