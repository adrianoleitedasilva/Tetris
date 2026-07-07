// Funções de apoio para renderizar histórico, recordes e HUD na página.

const UI = {
  formatDate(isoString) {
    const d = new Date(isoString);
    return d.toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit" }) +
      " " +
      d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
  },

  formatDuration(seconds) {
    const m = Math.floor(seconds / 60);
    const s = Math.floor(seconds % 60);
    return `${m}:${String(s).padStart(2, "0")}`;
  },

  renderHighScores(highScores) {
    const list = document.getElementById("highscore-list");
    list.innerHTML = "";
    if (highScores.length === 0) {
      list.innerHTML = '<li class="empty-msg">Nenhum recorde ainda</li>';
      return;
    }
    for (const entry of highScores) {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${entry.score}</strong> pts · nível ${entry.level} · ${this.formatDate(entry.date)}`;
      list.appendChild(li);
    }
  },

  renderHistory(history) {
    const list = document.getElementById("history-list");
    list.innerHTML = "";
    if (history.length === 0) {
      list.innerHTML = '<li class="empty-msg">Nenhuma partida ainda</li>';
      return;
    }
    for (const entry of history) {
      const li = document.createElement("li");
      li.innerHTML = `<strong>${entry.score}</strong> pts · ${entry.lines} linhas · ${this.formatDuration(entry.durationSeconds)} · ${this.formatDate(entry.date)}`;
      list.appendChild(li);
    }
  },

  updateStats({ score, lines, level }) {
    document.getElementById("score").textContent = score;
    document.getElementById("lines").textContent = lines;
    document.getElementById("level").textContent = level;
  },

  refreshPanels() {
    this.renderHighScores(Storage.getHighScores());
    this.renderHistory(Storage.getHistory());
  },

  showOverlay(title, message, buttonLabel) {
    document.getElementById("overlay-title").textContent = title;
    document.getElementById("overlay-message").textContent = message;
    document.getElementById("overlay-btn").textContent = buttonLabel;
    document.getElementById("overlay").classList.remove("hidden");
  },

  hideOverlay() {
    document.getElementById("overlay").classList.add("hidden");
  },
};
