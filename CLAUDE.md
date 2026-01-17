# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Development Commands

```bash
# Serve locally (use any static file server)
python3 -m http.server 8000
# or
npx serve .
```

Open `http://localhost:8000` in a browser to play.

---

# Project Instructions: Scopa (Italian Card Game)

## Project Overview
A client-side only, responsive web-based implementation of the traditional Italian card game **Scopa**. The game is played between a Human Player and an AI Opponent.

## Tech Stack
- **Language:** HTML5, CSS3, Modern JavaScript (ES6+)
- **Architecture:** Component-based Vanilla JS (or Vite for bundling)
- **State Management:** Simple State Object/Pattern
- **Assets:** SVG-based Italian playing cards (Denari, Coppe, Spade, Bastoni)

## Game Rules (Scopa)
### 1. The Deck
- 40 cards total. 4 suits: **Denari** (Coins), **Coppe** (Cups), **Spade** (Swords), **Bastoni** (Clubs).
- Values per suit: 1 (Asso), 2, 3, 4, 5, 6, 7, 8, 9 (Cavallo), 10 (Re).

### 2. Gameplay Loop
- Deal 3 cards to each player; 4 cards face up on the table.
- Players play one card per turn.
- If the played card matches the value of a card on the table, the player captures both.
- If the played card matches the **sum** of multiple cards on the table, the player captures all involved cards.
- **Mandatory Capture Rule:** If a player can capture a single card that matches their played card's value, they *must* take that single card rather than a combination of cards that sum to the value.
- If no capture is possible, the played card remains on the table.
- A **Scopa** occurs when a player captures all remaining cards on the table (indicated by turning one captured card face up in the win pile). *Note: No Scopa can be scored on the final turn of the final hand.*

### 3. Scoring (End of Round)
- **Scopa:** 1 point for each Scopa.
- **Settanta (Primiera):** 1 point for the best "Primiera" (see below).
- **Settebello:** 1 point for the 7 of Denari (Coins).
- **Denari:** 1 point for capturing 6 or more cards of the Denari suit.
- **Carte:** 1 point for capturing 21 or more cards in total.
- **Game Win:** Usually played to 11 or 16 points.

#### Primiera Value Table:
To calculate Primiera, the highest-value card in each suit is summed:
- 7: 21 points
- 6: 18 points
- Ace: 16 points
- 5: 15 points
- 4: 14 points
- 3: 13 points
- 2: 12 points
- Face cards (8, 9, 10): 10 points

## Technical Requirements
### Data Structures
- `Card`: `{ suit: string, value: number, primieraValue: number, image: string }`
- `GameState`: `{ playerHand: Card[], cpuHand: Card[], table: Card[], playerCapturePile: Card[], cpuCapturePile: Card[], currentPlayer: string }`

### Core Logic Modules
- `deck.js`: Shuffling and dealing logic.
- `captureLogic.js`: Validating moves, checking for mandatory single-card captures, and calculating possible sum combinations.
- `scoring.js`: Post-round point calculation including Primiera logic.
- `ai.js`: A simple heuristic-based AI (Prioritize capturing 7 of Denari, then Denari suit, then highest Primiera values).

### UI/UX Requirements
- Drag-and-drop or Click-to-play interface.
- Clear visual indicators for "Scopa!"
- Scoreboard showing current points and cards captured.
- Responsive design for mobile/desktop.

## Development Priorities
1. Implement the Deck and Deal logic.
2. Implement Capture Logic (The most complex part: sum-matching).
3. Build the Basic UI (Table, Hands, Piles).
4. Implement the scoring engine.
5. Create the AI opponent.

## Architecture

```
Scopa1/
├── index.html          # Single HTML entry point
├── css/styles.css      # Mobile-first responsive styles
└── js/
    ├── main.js         # Game loop, initialization, event coordination
    ├── deck.js         # Card creation, shuffle (Fisher-Yates), dealing
    ├── gameState.js    # Centralized state management (single source of truth)
    ├── captureLogic.js # Capture validation, subset-sum combinations, mandatory capture rule
    ├── scoring.js      # End-of-round scoring including Primiera calculation
    ├── ai.js           # Heuristic AI (prioritizes Settebello, Denari, Primiera values)
    └── ui.js           # DOM rendering, card elements, overlays, animations
```

**Data flow:** `main.js` coordinates between modules. User interactions trigger state changes via `gameState.js`, which `ui.js` renders. `captureLogic.js` validates moves. AI decisions come from `ai.js`.