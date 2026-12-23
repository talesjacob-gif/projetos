const BOARD_SIZE = 8;
const DRAW_TURN_LIMIT = 40;

const boardEl = document.getElementById("board");
const statusEl = document.getElementById("status");
const startScreen = document.getElementById("start-screen");
const endScreen = document.getElementById("end-screen");
const endTitleEl = document.getElementById("end-title");
const endMessageEl = document.getElementById("end-message");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");

const turnoEl = document.getElementById("turno");
const pecasVermelhasEl = document.getElementById("pecas-vermelhas");
const pecasPretasEl = document.getElementById("pecas-pretas");
const contadorEmpateEl = document.getElementById("contador-empate");

let board = createInitialBoard();
let turn = "red";
let selected = null;
let selectedMoves = [];
let availableMovesMap = new Map();
let forcedPiece = null;
let turnsWithoutProgress = 0;
let state = "start";

function createInitialBoard() {
  const grid = [];
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    const line = [];
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      let piece = null;
      if ((row + col) % 2 === 1 && row <= 2) {
        piece = { color: "black", king: false };
      }
      if ((row + col) % 2 === 1 && row >= 5) {
        piece = { color: "red", king: false };
      }
      line.push(piece);
    }
    grid.push(line);
  }
  return grid;
}

function keyFor(row, col) {
  return `${row},${col}`;
}

function inBounds(row, col) {
  return row >= 0 && row < BOARD_SIZE && col >= 0 && col < BOARD_SIZE;
}

function getDirections(piece) {
  if (piece.king) {
    return [
      [-1, -1],
      [-1, 1],
      [1, -1],
      [1, 1]
    ];
  }
  return piece.color === "red"
    ? [
        [-1, -1],
        [-1, 1]
      ]
    : [
        [1, -1],
        [1, 1]
      ];
}

function getSimpleMoves(row, col, piece) {
  const moves = [];
  const directions = getDirections(piece);
  for (const [dRow, dCol] of directions) {
    const nextRow = row + dRow;
    const nextCol = col + dCol;
    if (!inBounds(nextRow, nextCol)) continue;
    if (board[nextRow][nextCol] !== null) continue;
    moves.push({ toRow: nextRow, toCol: nextCol, capture: null });
  }
  return moves;
}

function getCaptureMoves(row, col, piece) {
  const captures = [];
  const directions = getDirections(piece);
  for (const [dRow, dCol] of directions) {
    const middleRow = row + dRow;
    const middleCol = col + dCol;
    const landingRow = row + dRow * 2;
    const landingCol = col + dCol * 2;

    if (!inBounds(middleRow, middleCol) || !inBounds(landingRow, landingCol)) continue;

    const middlePiece = board[middleRow][middleCol];
    if (!middlePiece || middlePiece.color === piece.color) continue;
    if (board[landingRow][landingCol] !== null) continue;

    captures.push({
      toRow: landingRow,
      toCol: landingCol,
      capture: { row: middleRow, col: middleCol }
    });
  }
  return captures;
}

function getAllMovesForColor(color, origin) {
  const map = new Map();
  let hasCapture = false;

  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const piece = board[row][col];
      if (!piece || piece.color !== color) continue;
      if (origin && (origin.row !== row || origin.col !== col)) continue;

      const captures = getCaptureMoves(row, col, piece);
      if (captures.length > 0) {
        hasCapture = true;
        map.set(keyFor(row, col), captures);
      } else {
        const simpleMoves = getSimpleMoves(row, col, piece);
        if (simpleMoves.length > 0) {
          map.set(keyFor(row, col), simpleMoves);
        }
      }
    }
  }

  if (!hasCapture) {
    return { map, mustCapture: false };
  }

  const captureOnly = new Map();
  for (const [key, moves] of map.entries()) {
    const onlyCaptures = moves.filter((move) => move.capture !== null);
    if (onlyCaptures.length > 0) {
      captureOnly.set(key, onlyCaptures);
    }
  }

  return { map: captureOnly, mustCapture: true };
}

function pieceCounts() {
  let red = 0;
  let black = 0;
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const piece = board[row][col];
      if (!piece) continue;
      if (piece.color === "red") red += 1;
      if (piece.color === "black") black += 1;
    }
  }
  return { red, black };
}

function labelForColor(color) {
  return color === "red" ? "Vermelhas" : "Pretas";
}

function setStatus(message) {
  statusEl.textContent = message;
}

function clearSelection() {
  selected = null;
  selectedMoves = [];
}

function updateHud() {
  const counts = pieceCounts();
  turnoEl.textContent = labelForColor(turn);
  pecasVermelhasEl.textContent = String(counts.red);
  pecasPretasEl.textContent = String(counts.black);
  contadorEmpateEl.textContent = String(turnsWithoutProgress);
}

function renderBoard() {
  const selectedKey = selected ? keyFor(selected.row, selected.col) : "";
  const targetKeys = new Set(selectedMoves.map((move) => keyFor(move.toRow, move.toCol)));

  let html = "";
  for (let row = 0; row < BOARD_SIZE; row += 1) {
    for (let col = 0; col < BOARD_SIZE; col += 1) {
      const dark = (row + col) % 2 === 1;
      const cellClasses = ["cell", dark ? "dark" : "light"];
      const key = keyFor(row, col);
      if (key === selectedKey) cellClasses.push("selected");
      if (targetKeys.has(key)) cellClasses.push("target");

      const piece = board[row][col];
      let pieceMarkup = "";
      if (piece) {
        const pieceClasses = ["piece", piece.color];
        if (piece.king) pieceClasses.push("king");
        pieceMarkup = `<div class="${pieceClasses.join(" ")}" aria-hidden="true"></div>`;
      }

      html += `<button class="${cellClasses.join(" ")}" data-row="${row}" data-col="${col}" aria-label="Casa ${row + 1}-${col + 1}">${pieceMarkup}</button>`;
    }
  }

  boardEl.innerHTML = html;
}

function syncTurnMoves() {
  const moveData = getAllMovesForColor(turn, forcedPiece);
  availableMovesMap = moveData.map;

  if (availableMovesMap.size === 0) {
    const winner = turn === "red" ? "black" : "red";
    endGame(
      `${labelForColor(winner)} venceram`,
      `${labelForColor(turn)} ficaram sem movimentos validos.`
    );
    return;
  }

  if (forcedPiece) {
    setStatus("Capture novamente com a mesma peca.");
  } else if (moveData.mustCapture) {
    setStatus(`Captura obrigatoria para ${labelForColor(turn).toLowerCase()}.`);
  } else {
    setStatus(`Escolha uma peca das ${labelForColor(turn).toLowerCase()}.`);
  }
}

function startGame() {
  board = createInitialBoard();
  turn = "red";
  clearSelection();
  forcedPiece = null;
  turnsWithoutProgress = 0;
  state = "playing";
  endScreen.classList.remove("visible");
  startScreen.classList.remove("visible");

  updateHud();
  renderBoard();
  syncTurnMoves();
}

function endGame(title, message) {
  state = "ended";
  endTitleEl.textContent = title;
  endMessageEl.textContent = message;
  endScreen.classList.add("visible");
}

function trySelectPiece(row, col) {
  const piece = board[row][col];
  if (!piece || piece.color !== turn) return false;

  const key = keyFor(row, col);
  const moves = availableMovesMap.get(key);
  if (!moves || moves.length === 0) return false;

  selected = { row, col };
  selectedMoves = moves;
  renderBoard();
  return true;
}

function checkWinByPieces() {
  const counts = pieceCounts();
  if (counts.red === 0) {
    endGame("Pretas venceram", "As vermelhas ficaram sem pecas.");
    return true;
  }
  if (counts.black === 0) {
    endGame("Vermelhas venceram", "As pretas ficaram sem pecas.");
    return true;
  }
  return false;
}

function applyMove(move) {
  const piece = board[selected.row][selected.col];
  board[selected.row][selected.col] = null;
  board[move.toRow][move.toCol] = piece;

  let progressMove = false;

  if (move.capture) {
    board[move.capture.row][move.capture.col] = null;
    progressMove = true;
  }

  let promoted = false;
  if (!piece.king) {
    if (piece.color === "red" && move.toRow === 0) {
      piece.king = true;
      promoted = true;
      progressMove = true;
    }
    if (piece.color === "black" && move.toRow === BOARD_SIZE - 1) {
      piece.king = true;
      promoted = true;
      progressMove = true;
    }
  }

  updateHud();

  if (checkWinByPieces()) {
    renderBoard();
    return;
  }

  if (move.capture && !promoted) {
    const chainPiece = board[move.toRow][move.toCol];
    const chainMoves = getCaptureMoves(move.toRow, move.toCol, chainPiece);
    if (chainMoves.length > 0) {
      forcedPiece = { row: move.toRow, col: move.toCol };
      selected = { row: move.toRow, col: move.toCol };
      selectedMoves = chainMoves;
      renderBoard();
      setStatus("Capture novamente com a mesma peca.");
      return;
    }
  }

  turnsWithoutProgress = progressMove ? 0 : turnsWithoutProgress + 1;
  if (turnsWithoutProgress >= DRAW_TURN_LIMIT) {
    renderBoard();
    endGame("Empate", `Foram ${DRAW_TURN_LIMIT} turnos seguidos sem captura nem promocao.`);
    return;
  }

  turn = turn === "red" ? "black" : "red";
  forcedPiece = null;
  clearSelection();
  updateHud();
  renderBoard();
  syncTurnMoves();
}

function onBoardPress(event) {
  if (state !== "playing") return;

  const cell = event.target.closest(".cell");
  if (!cell) return;

  const row = Number(cell.dataset.row);
  const col = Number(cell.dataset.col);

  if (selected) {
    const move = selectedMoves.find((item) => item.toRow === row && item.toCol === col);
    if (move) {
      applyMove(move);
      return;
    }

    if (!forcedPiece && selected.row === row && selected.col === col) {
      clearSelection();
      renderBoard();
      syncTurnMoves();
      return;
    }
  }

  const selectedNow = trySelectPiece(row, col);
  if (!selectedNow) {
    if (forcedPiece) {
      setStatus("Essa captura deve continuar com a mesma peca.");
    } else {
      setStatus("Selecione uma peca valida para este turno.");
    }
  }
}

boardEl.addEventListener("pointerdown", onBoardPress);
startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => undefined);
  });
}

renderBoard();
setStatus("Toque em Comecar para iniciar a partida.");
