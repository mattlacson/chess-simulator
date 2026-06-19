const boardElement = document.getElementById("board");
const turnDisplay = document.getElementById("turn-display");
const messageDisplay = document.getElementById("message");
const whiteCapturedDisplay = document.getElementById("white-captured");
const blackCapturedDisplay = document.getElementById("black-captured");
const restartButton = document.getElementById("restart-button");
const undoButton = document.getElementById("undo-button");
const moveHistoryDisplay = document.getElementById("move-history");

const themeSelect = document.getElementById("theme-select");
const lightColorPicker = document.getElementById("light-color");
const darkColorPicker = document.getElementById("dark-color");

const backgroundMusic = document.getElementById("background-music");
const musicButton = document.getElementById("music-button");

const soundButton = document.getElementById("sound-button");

const moveSound = document.getElementById("move-sound");
const captureSound = document.getElementById("capture-sound");
const checkSound = document.getElementById("check-sound");
const checkmateSound = document.getElementById("checkmate-sound");
const illegalSound = document.getElementById("illegal-sound");
const promoteSound = document.getElementById("promote-sound");

const volumeSlider = document.getElementById("volume-slider");
const volumeValue = document.getElementById("volume-value");


let selectedSquare = null;
let currentTurn = "white";
let message = "";
let legalMoveSquares = [];
let gameOver = false;
let draggedSquare = null;

let whiteCapturedPieces = [];
let blackCapturedPieces = [];

let moveHistory = [];
let moveNumber = 1;

let undoStack = [];

let soundEnabled = localStorage.getItem("chessSoundEnabled") !== "false";

let siteVolume = Number(localStorage.getItem("chessSiteVolume"));

if (Number.isNaN(siteVolume)) {
  siteVolume = 0.5;
}

const startingBoard = [
  ["♜", "♞", "♝", "♛", "♚", "♝", "♞", "♜"],
  ["♟", "♟", "♟", "♟", "♟", "♟", "♟", "♟"],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["", "", "", "", "", "", "", ""],
  ["♙", "♙", "♙", "♙", "♙", "♙", "♙", "♙"],
  ["♖", "♘", "♗", "♕", "♔", "♗", "♘", "♖"]
];

let board = copyBoard(startingBoard);

const whitePieces = ["♙", "♖", "♘", "♗", "♕", "♔"];
const blackPieces = ["♟", "♜", "♞", "♝", "♛", "♚"];

const pieceImages = {
  "♙": "pieces/white-pawn.png",
  "♖": "pieces/white-rook.png",
  "♘": "pieces/white-knight.png",
  "♗": "pieces/white-bishop.png",
  "♕": "pieces/white-queen.png",
  "♔": "pieces/white-king.png",

  "♟": "pieces/black-pawn.png",
  "♜": "pieces/black-rook.png",
  "♞": "pieces/black-knight.png",
  "♝": "pieces/black-bishop.png",
  "♛": "pieces/black-queen.png",
  "♚": "pieces/black-king.png"
};


function copyBoard(boardToCopy) {
  return boardToCopy.map(row => [...row]);
}

function restartGame() {
  board = copyBoard(startingBoard);

  selectedSquare = null;
  currentTurn = "white";
  message = "";
  legalMoveSquares = [];
  gameOver = false;

  whiteCapturedPieces = [];
  blackCapturedPieces = [];

  moveHistory = [];
  moveNumber = 1;

  undoStack = [];

  createBoard();
}

function squareToChessNotation(row, col) {
  const files = ["a", "b", "c", "d", "e", "f", "g", "h"];
  const rank = 8 - row;

  return files[col] + rank;
}

function addMoveToHistory(piece, fromRow, fromCol, toRow, toCol, capturedPiece, pawnPromoted) {
  const fromSquare = squareToChessNotation(fromRow, fromCol);
  const toSquare = squareToChessNotation(toRow, toCol);

  let moveText = `${moveNumber}. ${capitalizeColor(currentTurn)} ${piece} ${fromSquare} → ${toSquare}`;

  if (capturedPiece !== "") {
    moveText += ` captures ${capturedPiece}`;
  }

  if (pawnPromoted) {
    moveText += " promotes to queen";
  }

  moveHistory.push(moveText);

  if (currentTurn === "black") {
    moveNumber++;
  }
}

function updateMoveHistoryDisplay() {
  moveHistoryDisplay.innerHTML = "";

  moveHistory.forEach(move => {
    const listItem = document.createElement("li");
    listItem.textContent = move;
    moveHistoryDisplay.appendChild(listItem);
  });
}


function saveGameState() {
  undoStack.push({
    board: copyBoard(board),
    selectedSquare: selectedSquare ? { ...selectedSquare } : null,
    currentTurn,
    message,
    legalMoveSquares: legalMoveSquares.map(move => ({ ...move })),
    gameOver,
    whiteCapturedPieces: [...whiteCapturedPieces],
    blackCapturedPieces: [...blackCapturedPieces],
    moveHistory: [...moveHistory],
    moveNumber
  });
}

function undoMove() {
  if (undoStack.length === 0) {
    message = "No moves to undo.";
    createBoard();
    return;
  }

  const previousState = undoStack.pop();

  board = copyBoard(previousState.board);
  selectedSquare = null;
  currentTurn = previousState.currentTurn;
  message = "Move undone.";
  legalMoveSquares = [];
  gameOver = previousState.gameOver;

  whiteCapturedPieces = [...previousState.whiteCapturedPieces];
  blackCapturedPieces = [...previousState.blackCapturedPieces];

  moveHistory = [...previousState.moveHistory];
  moveNumber = previousState.moveNumber;

  createBoard();
}


function highlightLegalMovesOnBoard() {
  const squares = document.querySelectorAll(".square");

  squares.forEach(square => {
    const row = Number(square.dataset.row);
    const col = Number(square.dataset.col);

    if (isHighlightedLegalMove(row, col)) {
      square.classList.add("legal-move");
    }
  });
}

const boardThemes = {
  classic: {
    light: "#f0d9b5",
    dark: "#b58863"
  },
  green: {
    light: "#eeeed2",
    dark: "#769656"
  },
  blue: {
    light: "#dee3e6",
    dark: "#8ca2ad"
  },
  purple: {
    light: "#e8d7ff",
    dark: "#7b61a8"
  },
  dark: {
    light: "#6f6f6f",
    dark: "#2f2f2f"
  }
};

function setBoardColors(lightColor, darkColor) {
  document.documentElement.style.setProperty("--light-square", lightColor);
  document.documentElement.style.setProperty("--dark-square", darkColor);

  lightColorPicker.value = lightColor;
  darkColorPicker.value = darkColor;
}

function applyTheme(themeName) {
  if (themeName === "custom") {
    const lightColor = lightColorPicker.value;
    const darkColor = darkColorPicker.value;

    setBoardColors(lightColor, darkColor);

    localStorage.setItem("chessTheme", "custom");
    localStorage.setItem("customLightColor", lightColor);
    localStorage.setItem("customDarkColor", darkColor);

    return;
  }

  const theme = boardThemes[themeName];

  if (!theme) {
    return;
  }

  setBoardColors(theme.light, theme.dark);

  localStorage.setItem("chessTheme", themeName);
  localStorage.setItem("customLightColor", theme.light);
  localStorage.setItem("customDarkColor", theme.dark);
}

function loadSavedTheme() {
  const savedTheme = localStorage.getItem("chessTheme") || "classic";
  const savedLightColor =
    localStorage.getItem("customLightColor") || boardThemes.classic.light;
  const savedDarkColor =
    localStorage.getItem("customDarkColor") || boardThemes.classic.dark;

  themeSelect.value = savedTheme;
  lightColorPicker.value = savedLightColor;
  darkColorPicker.value = savedDarkColor;

  if (savedTheme === "custom") {
    setBoardColors(savedLightColor, savedDarkColor);
  } else {
    applyTheme(savedTheme);
  }
}

function createPieceImage(piece, className = "piece-img") {
  if (!pieceImages[piece]) {
    return null;
  }

  const img = document.createElement("img");
  img.src = pieceImages[piece];
  img.alt = piece;
  img.classList.add(className);

  // Important: the square handles dragging, not the image itself.
  img.draggable = false;

  return img;
}

function renderCapturedPieces() {
  whiteCapturedDisplay.innerHTML = "";
  blackCapturedDisplay.innerHTML = "";

  whiteCapturedPieces.forEach(piece => {
    const pieceImage = createPieceImage(piece, "captured-piece-img");

    if (pieceImage) {
      whiteCapturedDisplay.appendChild(pieceImage);
    }
  });

  blackCapturedPieces.forEach(piece => {
    const pieceImage = createPieceImage(piece, "captured-piece-img");

    if (pieceImage) {
      blackCapturedDisplay.appendChild(pieceImage);
    }
  });
}


function createBoard() {
  boardElement.innerHTML = "";

  turnDisplay.textContent =
    currentTurn === "white" ? "White's turn" : "Black's turn";

  messageDisplay.textContent = message;

  renderCapturedPieces();
  updateMoveHistoryDisplay();

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const square = document.createElement("div");

      square.classList.add("square");
      square.classList.add((row + col) % 2 === 0 ? "light" : "dark");

      if (
        selectedSquare &&
        selectedSquare.row === row &&
        selectedSquare.col === col
      ) {
        square.classList.add("selected");
      }

      if (isHighlightedLegalMove(row, col)) {
        square.classList.add("legal-move");
      }

      square.dataset.row = row;
      square.dataset.col = col;

      const piece = board[row][col];
      const pieceImage = createPieceImage(piece);

      if (pieceImage) {
        square.appendChild(pieceImage);
      }

      if (piece !== "") {
        square.setAttribute("draggable", "true");
      } else {
        square.setAttribute("draggable", "false");
      }

      square.addEventListener("click", handleSquareClick);
      square.addEventListener("dragstart", handleDragStart);
      square.addEventListener("dragover", handleDragOver);
      square.addEventListener("drop", handleDrop);
      square.addEventListener("dragend", handleDragEnd);

      boardElement.appendChild(square);
    }
  }
}

function getPieceColor(piece) {
  if (whitePieces.includes(piece)) {
    return "white";
  }

  if (blackPieces.includes(piece)) {
    return "black";
  }

  return null;
}

function isLegalDestination(piece, toRow, toCol) {
  const movingPieceColor = getPieceColor(piece);
  const targetPiece = board[toRow][toCol];
  const targetPieceColor = getPieceColor(targetPiece);

  // Cannot move onto your own piece
  if (targetPiece !== "" && targetPieceColor === movingPieceColor) {
    return false;
  }

  // Cannot capture the king
  if (targetPiece === "♔" || targetPiece === "♚") {
    return false;
  }

  return true;
}

function getLegalMoves(fromRow, fromCol) {
  const piece = board[fromRow][fromCol];
  const legalMoves = [];

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (isFullyLegalMove(piece, fromRow, fromCol, row, col)) {
        legalMoves.push({ row, col });
      }
    }
  }

  return legalMoves;
}

function isHighlightedLegalMove(row, col) {
  return legalMoveSquares.some(
    move => move.row === row && move.col === col
  );
}


function isPawn(piece) {
  return piece === "♙" || piece === "♟";
}

function isRook(piece) {
  return piece === "♖" || piece === "♜";
}

function isBishop(piece) {
  return piece === "♗" || piece === "♝";
}

function isQueen(piece) {
  return piece === "♕" || piece === "♛";
}

function isKnight(piece) {
  return piece === "♘" || piece === "♞";
}

function isKing(piece) {
  return piece === "♔" || piece === "♚";
}

function isLegalKingMove(fromRow, fromCol, toRow, toCol) {
  const rowDifference = Math.abs(toRow - fromRow);
  const colDifference = Math.abs(toCol - fromCol);

  const movesOneSquare =
    rowDifference <= 1 &&
    colDifference <= 1 &&
    !(rowDifference === 0 && colDifference === 0);

  return movesOneSquare;
}

function getOpponentColor(color) {
  return color === "white" ? "black" : "white";
}

function capitalizeColor(color) {
  return color.charAt(0).toUpperCase() + color.slice(1);
}

function findKing(color) {
  const king = color === "white" ? "♔" : "♚";

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      if (board[row][col] === king) {
        return { row, col };
      }
    }
  }

  return null;
}

function isPawnAttacking(piece, fromRow, fromCol, targetRow, targetCol) {
  const direction = piece === "♙" ? -1 : 1;

  const rowDifference = targetRow - fromRow;
  const colDifference = Math.abs(targetCol - fromCol);

  return rowDifference === direction && colDifference === 1;
}

function canPieceAttackSquare(piece, fromRow, fromCol, targetRow, targetCol) {
  if (isPawn(piece)) {
    return isPawnAttacking(piece, fromRow, fromCol, targetRow, targetCol);
  }

  if (isRook(piece)) {
    return isLegalRookMove(fromRow, fromCol, targetRow, targetCol);
  }

  if (isBishop(piece)) {
    return isLegalBishopMove(fromRow, fromCol, targetRow, targetCol);
  }

  if (isQueen(piece)) {
    return isLegalQueenMove(fromRow, fromCol, targetRow, targetCol);
  }

  if (isKnight(piece)) {
    return isLegalKnightMove(fromRow, fromCol, targetRow, targetCol);
  }

  if (isKing(piece)) {
    return isLegalKingMove(fromRow, fromCol, targetRow, targetCol);
  }

  return false;
}

function isKingInCheck(color) {
  const kingPosition = findKing(color);

  if (kingPosition === null) {
    return false;
  }


  const opponentColor = getOpponentColor(color);

  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];

      if (piece !== "" && getPieceColor(piece) === opponentColor) {
        if (
          canPieceAttackSquare(
            piece,
            row,
            col,
            kingPosition.row,
            kingPosition.col
          )
        ) {
          return true;
        }
      }
    }
  }

  return false;
}

function wouldMoveLeaveKingInCheck(piece, fromRow, fromCol, toRow, toCol) {
  const movingPieceColor = getPieceColor(piece);
  const targetPiece = board[toRow][toCol];

  // Temporarily make the move
  board[toRow][toCol] = piece;
  board[fromRow][fromCol] = "";

  const kingStillInCheck = isKingInCheck(movingPieceColor);

  // Undo the move
  board[fromRow][fromCol] = piece;
  board[toRow][toCol] = targetPiece;

  return kingStillInCheck;
}

function isFullyLegalMove(piece, fromRow, fromCol, toRow, toCol) {
  if (!isLegalDestination(piece, toRow, toCol)) {
    return false;
  }

  if (!isLegalMove(piece, fromRow, fromCol, toRow, toCol)) {
    return false;
  }

  if (wouldMoveLeaveKingInCheck(piece, fromRow, fromCol, toRow, toCol)) {
    return false;
  }

  return true;
}

function hasAnyLegalMoves(color) {
  for (let row = 0; row < 8; row++) {
    for (let col = 0; col < 8; col++) {
      const piece = board[row][col];

      if (piece !== "" && getPieceColor(piece) === color) {
        const legalMoves = getLegalMoves(row, col);

        if (legalMoves.length > 0) {
          return true;
        }
      }
    }
  }

  return false;
}

function updateGameStatus() {
  const currentPlayerInCheck = isKingInCheck(currentTurn);
  const currentPlayerHasMoves = hasAnyLegalMoves(currentTurn);

  if (currentPlayerInCheck && !currentPlayerHasMoves) {
    const winner = getOpponentColor(currentTurn);

    message = `Checkmate! ${capitalizeColor(winner)} wins.`;
    gameOver = true;
    return;
  }

  if (!currentPlayerInCheck && !currentPlayerHasMoves) {
    message = "Stalemate! The game is a draw.";
    gameOver = true;
    return;
  }

  if (currentPlayerInCheck) {
    message = `${capitalizeColor(currentTurn)} is in check.`;
    return;
  }

  message = "";
}

function isLegalKnightMove(fromRow, fromCol, toRow, toCol) {
  const rowDifference = Math.abs(toRow - fromRow);
  const colDifference = Math.abs(toCol - fromCol);

  const movesTwoRowsOneCol = rowDifference === 2 && colDifference === 1;
  const movesOneRowTwoCols = rowDifference === 1 && colDifference === 2;

  return movesTwoRowsOneCol || movesOneRowTwoCols;
}

function isLegalMove(piece, fromRow, fromCol, toRow, toCol) {
  if (isPawn(piece)) {
    return isLegalPawnMove(piece, fromRow, fromCol, toRow, toCol);
  }

  if (isRook(piece)) {
    return isLegalRookMove(fromRow, fromCol, toRow, toCol);
  }

  if (isBishop(piece)) {
    return isLegalBishopMove(fromRow, fromCol, toRow, toCol);
  }

  if (isQueen(piece)) {
    return isLegalQueenMove(fromRow, fromCol, toRow, toCol);
  }

  if (isKnight(piece)) {
    return isLegalKnightMove(fromRow, fromCol, toRow, toCol);
  }

  if (isKing(piece)) {
    return isLegalKingMove(fromRow, fromCol, toRow, toCol);
  }

  return false;
}

function promotePawnIfNeeded(row, col) {
  const piece = board[row][col];

  if (piece === "♙" && row === 0) {
    board[row][col] = "♕";
    return true;
  }

  if (piece === "♟" && row === 7) {
    board[row][col] = "♛";
    return true;
  }

  return false;
}


function isLegalQueenMove(fromRow, fromCol, toRow, toCol) {
  const movesLikeRook = isLegalRookMove(fromRow, fromCol, toRow, toCol);
  const movesLikeBishop = isLegalBishopMove(fromRow, fromCol, toRow, toCol);

  return movesLikeRook || movesLikeBishop;
}

function isLegalBishopMove(fromRow, fromCol, toRow, toCol) {
  const rowDifference = Math.abs(toRow - fromRow);
  const colDifference = Math.abs(toCol - fromCol);

  const isDiagonal = rowDifference === colDifference;

  if (!isDiagonal) {
    return false;
  }

  return isPathClear(fromRow, fromCol, toRow, toCol);
}

function isPathClear(fromRow, fromCol, toRow, toCol) {
  const rowStep = Math.sign(toRow - fromRow);
  const colStep = Math.sign(toCol - fromCol);

  let currentRow = fromRow + rowStep;
  let currentCol = fromCol + colStep;

  while (currentRow !== toRow || currentCol !== toCol) {
    if (board[currentRow][currentCol] !== "") {
      return false;
    }

    currentRow += rowStep;
    currentCol += colStep;
  }

  return true;
}

function isLegalRookMove(fromRow, fromCol, toRow, toCol) {
  const sameRow = fromRow === toRow;
  const sameCol = fromCol === toCol;

  if (!sameRow && !sameCol) {
    return false;
  }

  return isPathClear(fromRow, fromCol, toRow, toCol);
}

function isLegalPawnMove(piece, fromRow, fromCol, toRow, toCol) {
  const direction = piece === "♙" ? -1 : 1;
  const startingRow = piece === "♙" ? 6 : 1;

  const rowDifference = toRow - fromRow;
  const colDifference = toCol - fromCol;

  const targetPiece = board[toRow][toCol];
  const targetPieceColor = getPieceColor(targetPiece);
  const movingPieceColor = getPieceColor(piece);

  // Move forward 1 square
  if (
    colDifference === 0 &&
    rowDifference === direction &&
    targetPiece === ""
  ) {
    return true;
  }

  // Move forward 2 squares from starting row
  if (
    fromRow === startingRow &&
    colDifference === 0 &&
    rowDifference === direction * 2 &&
    targetPiece === "" &&
    board[fromRow + direction][fromCol] === ""
  ) {
    return true;
  }

  // Capture diagonally
  if (
    Math.abs(colDifference) === 1 &&
    rowDifference === direction &&
    targetPiece !== "" &&
    targetPieceColor !== movingPieceColor
  ) {
    return true;
  }

  return false;
}

function updateSoundButton() {
  soundButton.textContent = soundEnabled ? "Sound Effects: On" : "Sound Effects: Off";
}


function updateVolumeDisplay() {
  const volumePercent = Math.round(siteVolume * 100);

  volumeSlider.value = volumePercent;
  volumeValue.textContent = `${volumePercent}%`;
}

function applySiteVolume() {
  backgroundMusic.volume = siteVolume;

  moveSound.volume = siteVolume;
  captureSound.volume = siteVolume;
  checkSound.volume = siteVolume;
  checkmateSound.volume = siteVolume;
  illegalSound.volume = siteVolume;
  promoteSound.volume = siteVolume;

  updateVolumeDisplay();
}

function handleVolumeChange() {
  siteVolume = Number(volumeSlider.value) / 100;

  localStorage.setItem("chessSiteVolume", siteVolume);
  applySiteVolume();
}



function playSound(sound) {
  if (!soundEnabled || !sound) {
    return;
  }

  sound.currentTime = 0;
  sound.volume = siteVolume;

  sound.play().catch(error => {
    console.error("Sound failed to play:", error);
  });
}

function toggleSound() {
  soundEnabled = !soundEnabled;
  localStorage.setItem("chessSoundEnabled", soundEnabled);
  updateSoundButton();
}


function attemptMove(fromRow, fromCol, toRow, toCol) {
  const selectedPiece = board[fromRow][fromCol];

  if (selectedPiece === "") {
    return false;
  }

  if (
    !isLegalDestination(selectedPiece, toRow, toCol) ||
    !isLegalMove(selectedPiece, fromRow, fromCol, toRow, toCol)
  ) {
    message = "Illegal move.";
    playSound(illegalSound);
    createBoard();
    return false;
  }

  if (wouldMoveLeaveKingInCheck(selectedPiece, fromRow, fromCol, toRow, toCol)) {
    message = "Illegal move: your king would be in check.";
    playSound(illegalSound);
    createBoard();
    return false;
  }

  saveGameState();

  const targetPiece = board[toRow][toCol];
  const targetPieceColor = getPieceColor(targetPiece);

  if (targetPiece !== "") {
    if (targetPieceColor === "black") {
      whiteCapturedPieces.push(targetPiece);
    } else if (targetPieceColor === "white") {
      blackCapturedPieces.push(targetPiece);
    }
  }

  board[toRow][toCol] = selectedPiece;
  board[fromRow][fromCol] = "";

  const pawnPromoted = promotePawnIfNeeded(toRow, toCol);

  addMoveToHistory(
    selectedPiece,
    fromRow,
    fromCol,
    toRow,
    toCol,
    targetPiece,
    pawnPromoted
  );

  selectedSquare = null;
  legalMoveSquares = [];

  currentTurn = currentTurn === "white" ? "black" : "white";

 updateGameStatus();

if (message.startsWith("Checkmate")) {
  playSound(checkmateSound);
} else if (message.includes("is in check")) {
  playSound(checkSound);
} else if (pawnPromoted) {
  playSound(promoteSound);
} else if (targetPiece !== "") {
  playSound(captureSound);
} else {
  playSound(moveSound);
}

if (pawnPromoted && !gameOver) {
  if (message !== "") {
    message = `Pawn promoted to queen. ${message}`;
  } else {
    message = "Pawn promoted to queen.";
  }
}

createBoard();
return true;
}



function handleSquareClick(event) {
  if (gameOver) {
    return;
  }

  const square = event.currentTarget;
  const row = Number(square.dataset.row);
  const col = Number(square.dataset.col);
  const clickedPiece = board[row][col];
  const clickedPieceColor = getPieceColor(clickedPiece);

  message = "";

  // First click: select a piece
  if (selectedSquare === null) {
    if (clickedPiece !== "" && clickedPieceColor === currentTurn) {
      selectedSquare = { row, col };
      legalMoveSquares = getLegalMoves(row, col);
      createBoard();
    }

    return;
  }

  const fromRow = selectedSquare.row;
  const fromCol = selectedSquare.col;

  // If player clicks another one of their own pieces, switch selection
  if (clickedPiece !== "" && clickedPieceColor === currentTurn) {
    selectedSquare = { row, col };
    legalMoveSquares = getLegalMoves(row, col);
    createBoard();
    return;
  }

  // Try to move selected piece to clicked square
  attemptMove(fromRow, fromCol, row, col);
}

function handleDragStart(event) {
  if (gameOver) {
    event.preventDefault();
    return;
  }

  const square = event.currentTarget;
  const row = Number(square.dataset.row);
  const col = Number(square.dataset.col);
  const piece = board[row][col];
  const pieceColor = getPieceColor(piece);

  message = "";

  if (piece === "" || pieceColor !== currentTurn) {
    event.preventDefault();
    return;
  }

  draggedSquare = { row, col };
  selectedSquare = { row, col };
  legalMoveSquares = getLegalMoves(row, col);

  event.dataTransfer.setData("text/plain", `${row},${col}`);
  event.dataTransfer.effectAllowed = "move";

  square.classList.add("dragging");
  highlightLegalMovesOnBoard();
}

function handleDragOver(event) {
  event.preventDefault();
}

function handleDrop(event) {
  event.preventDefault();

  if (gameOver || draggedSquare === null) {
    return;
  }

  const square = event.currentTarget;
  const toRow = Number(square.dataset.row);
  const toCol = Number(square.dataset.col);

  const fromRow = draggedSquare.row;
  const fromCol = draggedSquare.col;

  attemptMove(fromRow, fromCol, toRow, toCol);

  draggedSquare = null;
}

function handleDragEnd() {
  draggedSquare = null;
}

restartButton.addEventListener("click", restartGame);
undoButton.addEventListener("click", undoMove);
soundButton.addEventListener("click", toggleSound);
volumeSlider.addEventListener("input", handleVolumeChange);


themeSelect.addEventListener("change", function () {
  applyTheme(themeSelect.value);
});

lightColorPicker.addEventListener("input", function () {
  themeSelect.value = "custom";
  applyTheme("custom");
});

darkColorPicker.addEventListener("input", function () {
  themeSelect.value = "custom";
  applyTheme("custom");
});

let isMusicPlaying = false;

musicButton.addEventListener("click", function () {
  if (isMusicPlaying) {
    backgroundMusic.pause();
    musicButton.textContent = "Play Music";
    isMusicPlaying = false;
  } else {
    backgroundMusic.volume = siteVolume;
    backgroundMusic.play();
    musicButton.textContent = "Pause Music";
    isMusicPlaying = true;
  }
});

loadSavedTheme();
updateSoundButton();
applySiteVolume();
createBoard();