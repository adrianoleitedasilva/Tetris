<h1 align="left">Tetris</h1>

<p align="left">
  <img src="https://img.shields.io/badge/html5-%23E34F26.svg?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5">
  <img src="https://img.shields.io/badge/css3-%231572B6.svg?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3">
  <img src="https://img.shields.io/badge/javascript-%23323330.svg?style=for-the-badge&logo=javascript&logoColor=%23F7DF1E" alt="JavaScript">
</p>

<p align="left">
  Um clone do clássico Tetris feito em HTML, CSS e JavaScript puro (sem frameworks ou build tools),
  com histórico de partidas e recordes salvos localmente no navegador.
</p>

## Funcionalidades

- Tabuleiro 10x20 renderizado em `<canvas>`, com as 7 peças clássicas (I, J, L, O, S, T, Z)
- Sistema de "bag" de peças (embaralha as 7 peças a cada rodada, evitando repetições longas)
- Rotação com _wall kick_ simples (empurra a peça lateralmente quando a rotação colide)
- Pontuação, níveis progressivos (a velocidade aumenta a cada 10 linhas) e queda rápida (hard drop)
- Painel com a próxima peça, estatísticas da partida atual, recordes (top 10) e histórico (últimas 50 partidas)
- Histórico e recordes persistidos em `localStorage`, sem necessidade de servidor ou banco de dados

## Como jogar

Basta abrir o arquivo `index.html` em um navegador moderno (Chrome, Edge, Firefox). Não é necessário
instalar nada nem rodar um servidor.

### Controles

| Tecla    | Ação                                                                     |
| -------- | ------------------------------------------------------------------------ |
| `←` `→`  | Mover a peça                                                             |
| `↑`      | Girar a peça                                                             |
| `↓`      | Descer mais rápido                                                       |
| `Espaço` | Queda instantânea (hard drop)                                            |
| `P`      | Pausar / continuar                                                       |
| `Enter`  | Iniciar/reiniciar quando a tela de início ou fim de jogo estiver visível |

## Estrutura do projeto

```
Tetris/
├── index.html          # Estrutura da página
├── css/
│   └── style.css       # Estilos visuais
├── js/
│   ├── pieces.js        # Formatos, cores e rotação das peças (tetraminós)
│   ├── board.js         # Tabuleiro: colisões, fixação de peças, limpeza de linhas
│   ├── storage.js        # Persistência de histórico e recordes no localStorage
│   ├── ui.js             # Renderização dos painéis de estatísticas/histórico/recordes
│   ├── game.js           # Loop do jogo, controles de teclado, pontuação e níveis
│   └── main.js           # Ponto de entrada, conecta o jogo à página
└── images/
    └── tetris.png        # Logo/ícone do projeto (usado como favicon)
```

## Armazenamento de dados

O jogo usa o `localStorage` do navegador (por origem/domínio) para guardar:

- **Recordes** (`tetris.highscores`): as 10 melhores pontuações registradas
- **Histórico** (`tetris.history`): as últimas 50 partidas jogadas, com data, pontuação, linhas,
  nível e duração

Os dados ficam salvos apenas no navegador utilizado — não há backend nem sincronização entre
dispositivos. É possível limpar o histórico pelo botão "Limpar" no painel correspondente.

## Pontuação

| Linhas simultâneas | Pontos base (multiplicados pelo nível) |
| ------------------ | -------------------------------------- |
| 1                  | 100                                    |
| 2                  | 300                                    |
| 3                  | 500                                    |
| 4 (Tetris)         | 800                                    |

Descer manualmente (`↓`) e a queda instantânea (`Espaço`) também concedem pontos extras.
