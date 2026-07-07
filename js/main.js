// Ponto de entrada: conecta o jogo à página (overlay, botões, painéis).

document.addEventListener("DOMContentLoaded", () => {
  const boardCanvas = document.getElementById("board-canvas");
  const nextCanvas = document.getElementById("next-canvas");
  const overlayBtn = document.getElementById("overlay-btn");
  const clearHistoryBtn = document.getElementById("clear-history-btn");

  const game = new Game(boardCanvas, nextCanvas);

  UI.refreshPanels();
  UI.showOverlay("Tetris", "Pressione o botão ou Enter para começar", "Iniciar");

  game.onGameOver = (result) => {
    Storage.saveMatchResult(result);
    UI.refreshPanels();
    UI.showOverlay(
      "Fim de jogo",
      `Pontuação: ${result.score}\nLinhas: ${result.lines}  ·  Nível: ${result.level}`,
      "Jogar novamente"
    );
  };

  function startGame() {
    UI.hideOverlay();
    game.start();
  }

  overlayBtn.addEventListener("click", () => {
    if (game.paused) {
      game._onPauseKey();
    } else {
      startGame();
    }
  });

  document.addEventListener("keydown", (e) => {
    if (e.code === "Enter" && !game.running) {
      startGame();
    }
  });

  clearHistoryBtn.addEventListener("click", () => {
    if (confirm("Limpar todo o histórico de partidas?")) {
      Storage.clearHistory();
      UI.refreshPanels();
    }
  });
});
