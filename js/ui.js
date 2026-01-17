// UI Module
// DOM manipulation and rendering

import { SPRITE_ROWS } from './deck.js';

// DOM Elements
const elements = {
    aiHand: document.getElementById('ai-hand'),
    playerHand: document.getElementById('player-hand'),
    tableCards: document.getElementById('table-cards'),
    deckCount: document.getElementById('deck-count'),
    playerCapturePile: document.getElementById('player-capture-pile'),
    aiCapturePile: document.getElementById('ai-capture-pile'),
    confirmBtn: document.getElementById('confirm-btn'),
    cancelBtn: document.getElementById('cancel-btn'),
    noCaptureBtn: document.getElementById('no-capture-btn'),
    scopaAnnouncement: document.getElementById('scopa-announcement'),
    roundOverOverlay: document.getElementById('round-over-overlay'),
    matchOverOverlay: document.getElementById('match-over-overlay'),
    startOverlay: document.getElementById('start-overlay'),
    roundScores: document.getElementById('round-scores'),
    matchScores: document.getElementById('match-scores'),
    matchWinnerText: document.getElementById('match-winner-text'),
    finalMatchScores: document.getElementById('final-match-scores'),
    newGameBtn: document.getElementById('new-game-btn'),
    newMatchBtn: document.getElementById('new-match-btn'),
    nextRoundBtn: document.getElementById('next-round-btn'),
    startGameBtn: document.getElementById('start-game-btn'),
    playerMatchScore: document.getElementById('player-match-score'),
    aiMatchScore: document.getElementById('ai-match-score')
};

/**
 * Create a card element
 * @param {Card} card - Card data
 * @param {boolean} faceDown - Whether card is face down
 * @returns {HTMLElement}
 */
function createCardElement(card, faceDown = false) {
    const cardEl = document.createElement('div');
    cardEl.className = 'card';
    cardEl.dataset.cardId = card.id;

    if (faceDown) {
        cardEl.classList.add('face-down');
    } else {
        // Set sprite position via CSS custom properties
        // Columns are 0-indexed (value 1 = column 0, value 10 = column 9)
        cardEl.style.setProperty('--sprite-col', card.value - 1);
        cardEl.style.setProperty('--sprite-row', SPRITE_ROWS[card.suit]);
    }

    return cardEl;
}

/**
 * Render the player's hand
 * @param {Card[]} hand - Player's cards
 * @param {Card|null} selectedCard - Currently selected card
 * @param {Function} onCardClick - Click handler
 */
export function renderPlayerHand(hand, selectedCard, onCardClick) {
    elements.playerHand.innerHTML = '';

    for (const card of hand) {
        const cardEl = createCardElement(card);
        if (selectedCard && selectedCard.id === card.id) {
            cardEl.classList.add('selected');
        }
        cardEl.addEventListener('click', () => onCardClick(card));
        elements.playerHand.appendChild(cardEl);
    }
}

/**
 * Render the AI's hand (face down)
 * @param {number} cardCount - Number of cards in AI's hand
 */
export function renderAIHand(cardCount) {
    elements.aiHand.innerHTML = '';

    for (let i = 0; i < cardCount; i++) {
        const cardEl = document.createElement('div');
        cardEl.className = 'card face-down';
        elements.aiHand.appendChild(cardEl);
    }
}

/**
 * Render the table cards
 * @param {Card[]} cards - Cards on the table
 * @param {Card[]} selectedCards - Currently selected table cards
 * @param {Function} onCardClick - Click handler
 */
export function renderTable(cards, selectedCards, onCardClick) {
    elements.tableCards.innerHTML = '';

    const selectedIds = new Set(selectedCards.map(c => c.id));

    for (const card of cards) {
        const cardEl = createCardElement(card);
        if (selectedIds.has(card.id)) {
            cardEl.classList.add('selected');
        }
        cardEl.addEventListener('click', () => onCardClick(card));
        elements.tableCards.appendChild(cardEl);
    }
}

/**
 * Update the deck count display
 * @param {number} count - Cards remaining in deck
 */
export function updateDeckCount(count) {
    elements.deckCount.textContent = `${count} cards in deck`;
}

/**
 * Create a mini card element for capture pile display
 * @param {Card|null} card - Card data (null for face-down)
 * @param {boolean} faceUp - Whether to show face up
 * @returns {HTMLElement}
 */
function createMiniCard(card, faceUp = false) {
    const miniCard = document.createElement('div');
    miniCard.className = 'mini-card';

    if (faceUp && card) {
        miniCard.style.setProperty('--sprite-col', card.value - 1);
        miniCard.style.setProperty('--sprite-row', SPRITE_ROWS[card.suit]);
    } else {
        miniCard.classList.add('face-down');
    }

    return miniCard;
}

/**
 * Render a capture pile with visual cards
 * @param {HTMLElement} pileElement - The pile container element
 * @param {number} cardCount - Total captured cards
 * @param {Card[]} scopaCards - Cards that achieved Scopas (shown face-up)
 */
function renderCapturePile(pileElement, cardCount, scopaCards) {
    pileElement.innerHTML = '';

    if (cardCount === 0) {
        return;
    }

    // Number of face-down cards to show (excluding scopa cards)
    const faceDownCount = Math.min(cardCount - scopaCards.length, 5); // Cap visual cards at 5

    // Create face-down cards stack
    for (let i = 0; i < faceDownCount; i++) {
        const miniCard = createMiniCard(null, false);
        miniCard.style.setProperty('--stack-index', i);
        pileElement.appendChild(miniCard);
    }

    // Add face-up Scopa cards on top
    for (let i = 0; i < scopaCards.length; i++) {
        const miniCard = createMiniCard(scopaCards[i], true);
        miniCard.style.setProperty('--stack-index', faceDownCount + i);
        miniCard.classList.add('scopa-card');
        pileElement.appendChild(miniCard);
    }

    // Add count label
    const countLabel = document.createElement('span');
    countLabel.className = 'pile-count';
    countLabel.textContent = cardCount;
    pileElement.appendChild(countLabel);
}

/**
 * Update capture pile displays
 * @param {number} playerCount - Player's captured cards
 * @param {number} aiCount - AI's captured cards
 * @param {Card[]} playerScopaCards - Player's Scopa cards
 * @param {Card[]} aiScopaCards - AI's Scopa cards
 */
export function updateCapturePiles(playerCount, aiCount, playerScopaCards = [], aiScopaCards = []) {
    renderCapturePile(elements.playerCapturePile, playerCount, playerScopaCards);
    renderCapturePile(elements.aiCapturePile, aiCount, aiScopaCards);
}

/**
 * Show/hide action buttons
 * @param {Object} visibility - { confirm, cancel, noCapture }
 */
export function setButtonVisibility({ confirm = false, cancel = false, noCapture = false }) {
    elements.confirmBtn.classList.toggle('hidden', !confirm);
    elements.cancelBtn.classList.toggle('hidden', !cancel);
    elements.noCaptureBtn.classList.toggle('hidden', !noCapture);
}

/**
 * Set button click handlers
 */
export function setButtonHandlers({ onConfirm, onCancel, onNoCapture }) {
    elements.confirmBtn.onclick = onConfirm;
    elements.cancelBtn.onclick = onCancel;
    elements.noCaptureBtn.onclick = onNoCapture;
}

/**
 * Show Scopa announcement
 * @param {string} player - 'player' or 'ai'
 */
export function showScopaAnnouncement(player) {
    elements.scopaAnnouncement.textContent = player === 'player' ? 'SCOPA!' : 'AI SCOPA!';
    elements.scopaAnnouncement.classList.remove('hidden', 'settebello');
    elements.scopaAnnouncement.classList.add('animate');

    setTimeout(() => {
        elements.scopaAnnouncement.classList.add('hidden');
        elements.scopaAnnouncement.classList.remove('animate');
    }, 1500);
}

/**
 * Show Settebello capture announcement
 * @param {string} player - 'player' or 'ai'
 */
export function showSettebelloAnnouncement(player) {
    elements.scopaAnnouncement.textContent = player === 'player' ? 'SETTEBELLO!' : 'AI SETTEBELLO!';
    elements.scopaAnnouncement.classList.remove('hidden');
    elements.scopaAnnouncement.classList.add('animate', 'settebello');

    setTimeout(() => {
        elements.scopaAnnouncement.classList.add('hidden');
        elements.scopaAnnouncement.classList.remove('animate', 'settebello');
    }, 1500);
}

/**
 * Show the start overlay
 */
export function showStartOverlay() {
    elements.startOverlay.classList.remove('hidden');
}

/**
 * Hide the start overlay
 */
export function hideStartOverlay() {
    elements.startOverlay.classList.add('hidden');
}

/**
 * Generate score table HTML
 * @param {Object} scores - Round score breakdown
 * @returns {string} HTML string
 */
function generateScoreTableHTML(scores) {
    return `
        <div class="score-table">
            <div class="score-header">
                <span></span>
                <span>You</span>
                <span>Computer</span>
            </div>
            <div class="score-row">
                <span>Scope</span>
                <span>${scores.player.scope}</span>
                <span>${scores.ai.scope}</span>
            </div>
            <div class="score-row">
                <span>Carte (${scores.player.details.cardsCount} vs ${scores.ai.details.cardsCount})</span>
                <span>${scores.player.carte}</span>
                <span>${scores.ai.carte}</span>
            </div>
            <div class="score-row">
                <span>Denari (${scores.player.details.denariCount} vs ${scores.ai.details.denariCount})</span>
                <span>${scores.player.denari}</span>
                <span>${scores.ai.denari}</span>
            </div>
            <div class="score-row">
                <span>Settebello</span>
                <span>${scores.player.settebello}</span>
                <span>${scores.ai.settebello}</span>
            </div>
            <div class="score-row">
                <span>Primiera</span>
                <span>${scores.player.primiera}</span>
                <span>${scores.ai.primiera}</span>
            </div>
            <div class="score-row total">
                <span>Round Total</span>
                <span>${scores.player.total}</span>
                <span>${scores.ai.total}</span>
            </div>
        </div>
    `;
}

/**
 * Show the round over overlay with scores and match totals
 * @param {Object} scores - Round score breakdown
 * @param {Object} matchState - Current match state
 */
export function showRoundOver(scores, matchState) {
    elements.roundScores.innerHTML = generateScoreTableHTML(scores);

    elements.matchScores.innerHTML = `
        <div class="match-totals">
            <h3>Match Score (First to 11)</h3>
            <div class="match-score-display">
                <span class="match-score-label">You: <strong>${matchState.playerMatchScore}</strong></span>
                <span class="match-score-label">Computer: <strong>${matchState.aiMatchScore}</strong></span>
            </div>
        </div>
    `;

    elements.roundOverOverlay.classList.remove('hidden');
}

/**
 * Hide the round over overlay
 */
export function hideRoundOver() {
    elements.roundOverOverlay.classList.add('hidden');
}

/**
 * Show the match over overlay with final winner
 * @param {string} winner - 'player' or 'ai'
 * @param {Object} scores - Final round score breakdown
 * @param {Object} matchState - Final match state
 */
export function showMatchOver(winner, scores, matchState) {
    const winnerMessage = winner === 'player' ? 'You Win the Match!' : 'Computer Wins the Match!';
    elements.matchWinnerText.textContent = winnerMessage;

    elements.finalMatchScores.innerHTML = `
        ${generateScoreTableHTML(scores)}
        <div class="match-totals final">
            <h3>Final Match Score</h3>
            <div class="match-score-display">
                <span class="match-score-label ${winner === 'player' ? 'winner' : ''}">You: <strong>${matchState.playerMatchScore}</strong></span>
                <span class="match-score-label ${winner === 'ai' ? 'winner' : ''}">Computer: <strong>${matchState.aiMatchScore}</strong></span>
            </div>
            <p class="rounds-played">Rounds played: ${matchState.roundNumber}</p>
        </div>
    `;

    elements.matchOverOverlay.classList.remove('hidden');
}

/**
 * Hide the match over overlay
 */
export function hideMatchOver() {
    elements.matchOverOverlay.classList.add('hidden');
}

/**
 * Update the match score display in the game area
 * @param {number} playerScore - Player's match score
 * @param {number} aiScore - AI's match score
 */
export function updateMatchScoreDisplay(playerScore, aiScore) {
    if (elements.playerMatchScore) {
        elements.playerMatchScore.textContent = playerScore;
    }
    if (elements.aiMatchScore) {
        elements.aiMatchScore.textContent = aiScore;
    }
}

/**
 * Set game button handlers
 */
export function setGameButtonHandlers({ onNewGame, onStartGame, onNextRound }) {
    if (elements.newGameBtn) elements.newGameBtn.onclick = onNewGame;
    if (elements.newMatchBtn) elements.newMatchBtn.onclick = onNewGame;
    if (elements.startGameBtn) elements.startGameBtn.onclick = onStartGame;
    if (elements.nextRoundBtn) elements.nextRoundBtn.onclick = onNextRound;
}

/**
 * Highlight AI's played card briefly
 * @param {Card} card - Card that was played
 */
export function showAIMove(card) {
    // Create a temporary card element to show what AI played
    const cardEl = createCardElement(card);
    cardEl.classList.add('ai-played');
    elements.tableCards.appendChild(cardEl);

    // Animate it
    setTimeout(() => {
        cardEl.classList.add('animate-in');
    }, 50);
}

/**
 * Full UI update based on game state
 * @param {Object} state - Game state (includes match state)
 * @param {Object} handlers - Event handlers
 */
export function render(state, handlers) {
    renderPlayerHand(state.playerHand, state.selectedCard, handlers.onPlayerCardClick);
    renderAIHand(state.aiHand.length);
    renderTable(state.table, state.selectedTableCards, handlers.onTableCardClick);
    updateDeckCount(state.deck.length);
    updateCapturePiles(
        state.playerCaptures.length,
        state.aiCaptures.length,
        state.playerScopaCards,
        state.aiScopaCards
    );
    updateMatchScoreDisplay(state.playerMatchScore, state.aiMatchScore);
}
