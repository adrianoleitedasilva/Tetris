// Lógica principal do jogo: loop de queda, entrada do teclado, pontuação e níveis.

const LINES_PER_LEVEL = 10;
const BASE_DROP_INTERVAL = 1000; // ms no nível 1
const SCORE_PER_LINES = { 1: 100, 2: 300, 3: 500, 4: 800 };
const SOFT_DROP_POINTS = 1;
const HARD_DROP_POINTS = 2;

class Game {
  constructor(boardCanvas, nextCanvas) {
    this.board = new Board();
    this.boardCtx = boardCanvas.getContext("2d");
    this.nextCtx = nextCanvas.getContext("2d");

    this.bag = [];
    this.current = null;
    this.next = null;

    this.score = 0;
    this.lines = 0;
    this.level = 1;

    this.dropCounter = 0;
    this.dropInterval = BASE_DROP_INTERVAL;
    this.lastTime = 0;
    this.elapsedSeconds = 0;

    this.running = false;
    this.paused = false;
    this.gameOver = false;

    this.onGameOver = null;

    this._bindKeys();
  }

  _nextFromBag() {
    if (this.bag.length === 0) this.bag = createBag();
    return this.bag.shift();
  }

  start() {
    this.board.reset();
    this.score = 0;
    this.lines = 0;
    this.level = 1;
    this.dropInterval = BASE_DROP_INTERVAL;
    this.dropCounter = 0;
    this.elapsedSeconds = 0;
    this.bag = [];
    this.gameOver = false;
    this.paused = false;
    this.running = true;

    this.next = createPiece(this._nextFromBag());
    this._spawnPiece();

    UI.updateStats(this);
    this.lastTime = performance.now();
    requestAnimationFrame((t) => this._loop(t));
  }

  togglePause() {
    if (!this.running || this.gameOver) return;
    this.paused = !this.paused;
    if (!this.paused) {
      this.lastTime = performance.now();
      requestAnimationFrame((t) => this._loop(t));
    }
    return this.paused;
  }

  _spawnPiece() {
    this.current = this.next;
    this.current.row = 0;
    this.current.col = Math.floor((COLS - this.current.matrix[0].length) / 2);
    this.next = createPiece(this._nextFromBag());

    if (this.board.collides(this.current)) {
      this._endGame();
    }
  }

  _endGame() {
    this.running = false;
    this.gameOver = true;
    if (this.onGameOver) {
      this.onGameOver({
        score: this.score,
        lines: this.lines,
        level: this.level,
        durationSeconds: Math.floor(this.elapsedSeconds),
      });
    }
  }

  _loop(time) {
    if (!this.running || this.paused) return;
    const delta = time - this.lastTime;
    this.lastTime = time;
    this.elapsedSeconds += delta / 1000;

    this.dropCounter += delta;
    if (this.dropCounter > this.dropInterval) {
      this._drop();
      this.dropCounter = 0;
    }

    this.render();
    requestAnimationFrame((t) => this._loop(t));
  }

  _drop() {
    if (!this.board.collides(this.current, 1, 0)) {
      this.current.row++;
    } else {
      this._lockPiece();
    }
  }

  _lockPiece() {
    this.board.merge(this.current);
    const cleared = this.board.clearLines();
    if (cleared > 0) {
      this.score += (SCORE_PER_LINES[cleared] || 0) * this.level;
      this.lines += cleared;
      const newLevel = Math.floor(this.lines / LINES_PER_LEVEL) + 1;
      if (newLevel !== this.level) {
        this.level = newLevel;
        this.dropInterval = Math.max(100, BASE_DROP_INTERVAL - (this.level - 1) * 75);
      }
      UI.updateStats(this);
    }
    this._spawnPiece();
  }

  _move(offsetCol) {
    if (!this.board.collides(this.current, 0, offsetCol)) {
      this.current.col += offsetCol;
      this.render();
    }
  }

  _softDrop() {
    if (!this.board.collides(this.current, 1, 0)) {
      this.current.row++;
      this.score++;
      UI.updateStats(this);
    } else {
      this._lockPiece();
    }
    this.dropCounter = 0;
    this.render();
  }

  _hardDrop() {
    let cellsDropped = 0;
    while (!this.board.collides(this.current, 1, 0)) {
      this.current.row++;
      cellsDropped++;
    }
    this.score += cellsDropped * HARD_DROP_POINTS;
    UI.updateStats(this);
    this._lockPiece();
    this.dropCounter = 0;
    this.render();
  }

  _rotate() {
    const rotated = rotateMatrix(this.current.matrix);
    const original = this.current.matrix;
    this.current.matrix = rotated;

    // Wall kick simples: tenta empurrar a peça para os lados se a rotação colidir.
    const kicks = [0, -1, 1, -2, 2];
    let placed = false;
    for (const kick of kicks) {
      if (!this.board.collides(this.current, 0, kick)) {
        this.current.col += kick;
        placed = true;
        break;
      }
    }
    if (!placed) {
      this.current.matrix = original;
    } else {
      this.render();
    }
  }

  _bindKeys() {
    document.addEventListener("keydown", (e) => {
      if (e.code === "KeyP") {
        e.preventDefault();
        this._onPauseKey();
        return;
      }
      if (!this.running || this.paused || this.gameOver) return;

      switch (e.code) {
        case "ArrowLeft":
          e.preventDefault();
          this._move(-1);
          break;
        case "ArrowRight":
          e.preventDefault();
          this._move(1);
          break;
        case "ArrowDown":
          e.preventDefault();
          this._softDrop();
          break;
        case "ArrowUp":
          e.preventDefault();
          this._rotate();
          break;
        case "Space":
          e.preventDefault();
          this._hardDrop();
          break;
      }
    });
  }

  _onPauseKey() {
    if (!this.running || this.gameOver) return;
    const paused = this.togglePause();
    if (paused) {
      UI.showOverlay("Pausado", "Pressione P ou o botão para continuar", "Continuar");
    } else {
      UI.hideOverlay();
    }
  }

  render() {
    this._drawBoard();
    this._drawNext();
  }

  _drawBoard() {
    const ctx = this.boardCtx;
    ctx.clearRect(0, 0, COLS * CELL_SIZE, ROWS * CELL_SIZE);

    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        const color = this.board.grid[r][c];
        if (color) this._drawCell(ctx, r, c, color);
        else this._drawGridCell(ctx, r, c);
      }
    }

    if (this.current) {
      const { matrix, row, col, color } = this.current;
      for (let r = 0; r < matrix.length; r++) {
        for (let c = 0; c < matrix[r].length; c++) {
          if (matrix[r][c]) this._drawCell(ctx, row + r, col + c, color);
        }
      }
    }
  }

  _drawGridCell(ctx, row, col) {
    ctx.strokeStyle = "rgba(255,255,255,0.04)";
    ctx.strokeRect(col * CELL_SIZE, row * CELL_SIZE, CELL_SIZE, CELL_SIZE);
  }

  _drawCell(ctx, row, col, color) {
    const x = col * CELL_SIZE;
    const y = row * CELL_SIZE;
    ctx.fillStyle = color;
    ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, CELL_SIZE - 2);
    ctx.fillStyle = "rgba(255,255,255,0.25)";
    ctx.fillRect(x + 1, y + 1, CELL_SIZE - 2, 4);
  }

  _drawNext() {
    const ctx = this.nextCtx;
    const size = 30;
    ctx.clearRect(0, 0, 120, 120);
    if (!this.next) return;
    const { matrix, color } = this.next;
    const offsetX = (120 - matrix[0].length * size) / 2;
    const offsetY = (120 - matrix.length * size) / 2;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        const x = offsetX + c * size;
        const y = offsetY + r * size;
        ctx.fillStyle = color;
        ctx.fillRect(x + 1, y + 1, size - 2, size - 2);
        ctx.fillStyle = "rgba(255,255,255,0.25)";
        ctx.fillRect(x + 1, y + 1, size - 2, 4);
      }
    }
  }
}
