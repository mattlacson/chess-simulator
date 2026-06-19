# Chess Simulator

A browser-based chess simulator built with HTML, CSS, and JavaScript. This project was created to practice front-end development, DOM manipulation, game logic, and interactive UI design.

The simulator supports basic chess gameplay, including legal piece movement, turn-based play, move history, undo functionality, board themes, sound effects, and custom chess piece images.

## Features

- Interactive 8x8 chess board
- Click-to-move and drag-and-drop piece movement
- Legal movement rules for all standard chess pieces
- Turn-based gameplay for White and Black
- Highlighted legal moves
- Captured pieces display
- Move history log
- Undo move functionality
- Restart game button
- Pawn promotion to queen
- Check, checkmate, and stalemate detection
- Custom board themes and color picker
- Sound effects for moves, captures, checks, illegal moves, and promotions
- Background music option
- Master volume slider
- Custom chess piece images

## Technologies Used

- HTML
- CSS
- JavaScript
- Local Storage

## Project Structure

```text
chess-simulator/
├── index.html
├── style.css
├── script.js
├── pieces/
│   ├── white-pawn.png
│   ├── white-rook.png
│   ├── white-knight.png
│   ├── white-bishop.png
│   ├── white-queen.png
│   ├── white-king.png
│   ├── black-pawn.png
│   ├── black-rook.png
│   ├── black-knight.png
│   ├── black-bishop.png
│   ├── black-queen.png
│   └── black-king.png
├── sounds/
│   ├── move.mp3
│   ├── capture.mp3
│   ├── check.mp3
│   ├── checkmate.mp3
│   ├── illegal.mp3
│   └── promote.mp3
└── music/
    └── background-music.mp3
