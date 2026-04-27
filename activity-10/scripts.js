
(function localStorageDemos() {
  console.group('%c Part A — localStorage Demonstrations', 'font-size:14px;font-weight:bold;color:#ffe600');

  // 1. setItem() — store a plain string
  localStorage.setItem('demo_string', 'Hello, localStorage!');
  console.log('setItem  ➜ stored "demo_string"');

  // 2. getItem() — retrieve a plain string
  const retrieved = localStorage.getItem('demo_string');
  console.log('getItem  ➜ demo_string =', retrieved);

  // 3. removeItem() — delete a key
  localStorage.removeItem('demo_string');
  console.log('removeItem ➜ "demo_string" removed, value now:', localStorage.getItem('demo_string'));

  // 4. Storing an object requires JSON serialization
  const playerData = { name: 'Alice', wins: 5, losses: 2, draws: 1 };
  localStorage.setItem('demo_object', JSON.stringify(playerData));
  console.log('JSON.stringify ➜ stored object:', localStorage.getItem('demo_object'));

  // 5. JSON.parse() to get the object back
  const parsedPlayer = JSON.parse(localStorage.getItem('demo_object'));
  console.log('JSON.parse    ➜ recovered object:', parsedPlayer);
  console.log('   Access a property: parsedPlayer.wins =', parsedPlayer.wins);

  // 6. Storing a number (stored as string, parsed back)
  localStorage.setItem('demo_number', 42);
  const rawNum = localStorage.getItem('demo_number');
  console.log('Stored number (raw) ➜', rawNum, '| type:', typeof rawNum);
  console.log('After Number()      ➜', Number(rawNum), '| type:', typeof Number(rawNum));

  // Clean up demos
  localStorage.removeItem('demo_object');
  localStorage.removeItem('demo_number');
  console.log('Demo keys cleaned up.');

  console.groupEnd();
})();

const STORAGE_KEY = 'ttt_gameState';

// All winning index combinations (rows, cols, diagonals)
const WIN_COMBOS = [
  [0, 1, 2], [3, 4, 5], [6, 7, 8], // rows
  [0, 3, 6], [1, 4, 7], [2, 5, 8], // columns
  [0, 4, 8], [2, 4, 6],             // diagonals
];

/**
 * Creates a fresh game state object.
 * @returns {Object} initial game state
 */
function createInitialState() {
  return {
    board:          Array(9).fill(null), // null | 'X' | 'O'
    currentPlayer:  'X',
    status:         'playing',           // 'playing' | 'won' | 'draw'
    winner:         null,
    winningCombo:   null,
  };
}

// Active state reference
let gameState = createInitialState();

/**
 * Resets gameState to a fresh game and persists it.
 */
function initNewGame() {
  gameState = createInitialState();
  saveGame();
  console.log('%c🆕 New game started', 'color:#00e5ff');
}

/**
 * Attempts to place the current player's mark at `index`.
 * @param {number} index  0–8
 */
function makeMove(index) {
  if (gameState.status !== 'playing') return;
  if (gameState.board[index] !== null) return;

  gameState.board[index] = gameState.currentPlayer;
  console.log(`Move: ${gameState.currentPlayer} → cell ${index}`);

  const winResult = checkWinner(gameState.board);
  if (winResult) {
    gameState.status       = 'won';
    gameState.winner       = gameState.currentPlayer;
    gameState.winningCombo = winResult;
    console.log(`%c🏆 Winner: ${gameState.winner}`, 'color:#ffe600');
  } else if (checkDraw(gameState.board)) {
    gameState.status = 'draw';
    console.log('%c🤝 Draw!', 'color:#5a5a7a');
  } else {
    switchPlayer();
  }

  saveGame();   // Part C — auto-save
  updateUI();   // Part D — refresh display
}

/**
 * Checks the board for a winning combination.
 * @param {Array} board
 * @returns {Array|null} winning index triple, or null
 */
function checkWinner(board) {
  for (const combo of WIN_COMBOS) {
    const [a, b, c] = combo;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return combo;
    }
  }
  return null;
}

/**
 * Returns true when every cell is filled and no winner exists.
 * @param {Array} board
 * @returns {boolean}
 */
function checkDraw(board) {
  return board.every(cell => cell !== null) && !checkWinner(board);
}

/**
 * Flips currentPlayer between X and O.
 */
function switchPlayer() {
  gameState.currentPlayer = gameState.currentPlayer === 'X' ? 'O' : 'X';
}

/**
 * Serialises gameState and writes it to localStorage.
 */
function saveGame() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
  console.log('%c💾 Game saved to localStorage', 'color:#5a5a7a;font-size:11px');
}

/**
 * Reads and deserialises gameState from localStorage.
 * Returns null if nothing is stored.
 * @returns {Object|null}
 */
function loadGame() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.warn('Could not parse saved game state:', e);
    return null;
  }
}

/**
 * Tries to restore a previous session; falls back to a new game.
 */
function restoreOrInit() {
  const saved = loadGame();
  if (saved) {
    gameState = saved;
    console.log('%c  Restored game from localStorage', 'color:#00e5ff');
    console.log('   Restored state:', gameState);
  } else {
    console.log('%c No saved game found — starting fresh', 'color:#5a5a7a');
    initNewGame();
  }
}

// Cache DOM references
const boardEl    = document.getElementById('board');
const statusEl   = document.getElementById('status');
const newGameBtn = document.getElementById('newGameBtn');

/**
 * Syncs the entire board DOM with gameState.board.
 */
function renderBoard() {
  const cells = boardEl.querySelectorAll('.cell');
  cells.forEach((cell, i) => {
    // Clear previous marks / winner classes
    cell.className = 'cell';

    const mark = gameState.board[i];
    if (mark) {
      cell.classList.add(mark.toLowerCase()); // 'x' or 'o'
    }

    // Highlight winning cells
    if (gameState.winningCombo && gameState.winningCombo.includes(i)) {
      cell.classList.add('winner');
    }
  });
}

/**
 * Updates the status bar text and colour class.
 */
function renderStatus() {
  statusEl.className = 'status'; // reset classes

  if (gameState.status === 'won') {
    statusEl.textContent = `Player ${gameState.winner} Wins! `;
    statusEl.classList.add('win');
  } else if (gameState.status === 'draw') {
    statusEl.textContent = "It's a Draw! ";
    statusEl.classList.add('draw');
  } else {
    statusEl.textContent = `Player ${gameState.currentPlayer}'s Turn`;
    statusEl.classList.add(gameState.currentPlayer === 'X' ? 'turn-x' : 'turn-o');
  }
}

/**
 * Full UI refresh — call after any state change.
 */
function updateUI() {
  renderBoard();
  renderStatus();
}

/**
 * Handles a click on any board cell.
 * @param {Event} e
 */
function handleCellClick(e) {
  const cell = e.target.closest('.cell');
  if (!cell) return;
  const index = parseInt(cell.dataset.index, 10);
  makeMove(index);
}

// Attach a single delegated listener on the board element
boardEl.addEventListener('click', handleCellClick);

// New Game button
newGameBtn.addEventListener('click', () => {
  initNewGame();
  updateUI();
  console.log('New Game button clicked — localStorage cleared for this game.');
});


// ============================================================
//  Initialise on Page Load
// ============================================================
(function init() {
  console.group('%c Tic-Tac-Toe Initialising', 'font-size:13px;font-weight:bold;color:#ff4d6d');
  restoreOrInit(); // Part C — load saved state or start fresh
  updateUI();      // Part D — draw the board
  console.groupEnd();
})();