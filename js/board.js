// Representa o tabuleiro de jogo: grade fixa, colisões e limpeza de linhas.

class Board {
  constructor(cols = COLS, rows = ROWS) {
    this.cols = cols;
    this.rows = rows;
    this.grid = this.createEmptyGrid();
  }

  createEmptyGrid() {
    return Array.from({ length: this.rows }, () => new Array(this.cols).fill(null));
  }

  reset() {
    this.grid = this.createEmptyGrid();
  }

  isInside(row, col) {
    return row >= 0 && row < this.rows && col >= 0 && col < this.cols;
  }

  isCellFree(row, col) {
    if (col < 0 || col >= this.cols || row >= this.rows) return false;
    if (row < 0) return true;
    return this.grid[row][col] === null;
  }

  collides(piece, offsetRow = 0, offsetCol = 0) {
    const { matrix } = piece;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        const row = piece.row + r + offsetRow;
        const col = piece.col + c + offsetCol;
        if (!this.isCellFree(row, col)) return true;
      }
    }
    return false;
  }

  merge(piece) {
    const { matrix } = piece;
    for (let r = 0; r < matrix.length; r++) {
      for (let c = 0; c < matrix[r].length; c++) {
        if (!matrix[r][c]) continue;
        const row = piece.row + r;
        const col = piece.col + c;
        if (this.isInside(row, col)) {
          this.grid[row][col] = piece.color;
        }
      }
    }
  }

  clearLines() {
    let cleared = 0;
    for (let r = this.rows - 1; r >= 0; r--) {
      if (this.grid[r].every((cell) => cell !== null)) {
        this.grid.splice(r, 1);
        this.grid.unshift(new Array(this.cols).fill(null));
        cleared++;
        r++; // reavalia a mesma posição pois as linhas desceram
      }
    }
    return cleared;
  }
}
