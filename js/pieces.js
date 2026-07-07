// Definições das 7 peças clássicas do Tetris (tetraminós) com suas cores e formatos.
// Cada peça é representada por uma matriz 4x4 de 0s e 1s para simplificar a rotação.

const COLS = 10;
const ROWS = 20;
const CELL_SIZE = 30;

const SHAPES = {
  I: {
    color: "#2dd4d4",
    matrix: [
      [0, 0, 0, 0],
      [1, 1, 1, 1],
      [0, 0, 0, 0],
      [0, 0, 0, 0],
    ],
  },
  J: {
    color: "#3b82f6",
    matrix: [
      [1, 0, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  L: {
    color: "#f97316",
    matrix: [
      [0, 0, 1],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  O: {
    color: "#facc15",
    matrix: [
      [1, 1],
      [1, 1],
    ],
  },
  S: {
    color: "#4ade80",
    matrix: [
      [0, 1, 1],
      [1, 1, 0],
      [0, 0, 0],
    ],
  },
  T: {
    color: "#a855f7",
    matrix: [
      [0, 1, 0],
      [1, 1, 1],
      [0, 0, 0],
    ],
  },
  Z: {
    color: "#f43f5e",
    matrix: [
      [1, 1, 0],
      [0, 1, 1],
      [0, 0, 0],
    ],
  },
};

const PIECE_TYPES = Object.keys(SHAPES);

function createPiece(type) {
  const shape = SHAPES[type];
  const matrix = shape.matrix.map((row) => row.slice());
  return {
    type,
    color: shape.color,
    matrix,
    row: 0,
    col: Math.floor((COLS - matrix[0].length) / 2),
  };
}

function randomPieceType() {
  return PIECE_TYPES[Math.floor(Math.random() * PIECE_TYPES.length)];
}

// Gera uma "sacola" (bag) com os 7 tipos embaralhados, técnica padrão do Tetris
// que garante que nenhuma peça demore demais para reaparecer.
function createBag() {
  const bag = [...PIECE_TYPES];
  for (let i = bag.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [bag[i], bag[j]] = [bag[j], bag[i]];
  }
  return bag;
}

function rotateMatrix(matrix) {
  const size = matrix.length;
  const result = Array.from({ length: size }, () => new Array(size).fill(0));
  for (let r = 0; r < size; r++) {
    for (let c = 0; c < size; c++) {
      result[c][size - 1 - r] = matrix[r][c];
    }
  }
  return result;
}
