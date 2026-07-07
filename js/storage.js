// Persistência local de recordes e histórico de partidas usando localStorage.

const STORAGE_KEYS = {
  HISTORY: "tetris.history",
  HIGHSCORES: "tetris.highscores",
};

const MAX_HISTORY_ENTRIES = 50;
const MAX_HIGHSCORE_ENTRIES = 10;

const Storage = {
  getHistory() {
    return this._read(STORAGE_KEYS.HISTORY, []);
  },

  getHighScores() {
    return this._read(STORAGE_KEYS.HIGHSCORES, []);
  },

  // Salva o resultado de uma partida encerrada: adiciona ao histórico e,
  // se for um bom resultado, atualiza a lista de recordes.
  saveMatchResult({ score, lines, level, durationSeconds }) {
    const entry = {
      date: new Date().toISOString(),
      score,
      lines,
      level,
      durationSeconds,
    };

    const history = this.getHistory();
    history.unshift(entry);
    if (history.length > MAX_HISTORY_ENTRIES) history.length = MAX_HISTORY_ENTRIES;
    this._write(STORAGE_KEYS.HISTORY, history);

    const highScores = this.getHighScores();
    highScores.push(entry);
    highScores.sort((a, b) => b.score - a.score);
    if (highScores.length > MAX_HIGHSCORE_ENTRIES) highScores.length = MAX_HIGHSCORE_ENTRIES;
    this._write(STORAGE_KEYS.HIGHSCORES, highScores);

    const rank = highScores.findIndex((e) => e === entry);
    return { entry, isHighScore: rank !== -1 };
  },

  clearHistory() {
    this._write(STORAGE_KEYS.HISTORY, []);
  },

  clearHighScores() {
    this._write(STORAGE_KEYS.HIGHSCORES, []);
  },

  _read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      console.error("Falha ao ler do localStorage:", key, err);
      return fallback;
    }
  },

  _write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (err) {
      console.error("Falha ao escrever no localStorage:", key, err);
    }
  },
};
