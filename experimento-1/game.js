const ui = {
  score: document.getElementById("score"),
  time: document.getElementById("time"),
  heat: document.getElementById("heat"),
  arena: document.getElementById("arena"),
  spark: document.getElementById("spark"),
  overlay: document.getElementById("overlay"),
  title: document.getElementById("title"),
  message: document.getElementById("message"),
  action: document.getElementById("action")
};

const GAME_TIME = 30;
const MIN_SAFE_HEAT = 15;
const MAX_SAFE_HEAT = 90;

const state = {
  running: false,
  heat: 50,
  score: 0,
  timeLeft: GAME_TIME,
  timer: null,
  driftTimer: null
};

function clamp(value, min, max) {
  return Math.max(min, Math.min(max, value));
}

function randomBetween(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function updateHud() {
  ui.score.textContent = String(state.score);
  ui.time.textContent = String(state.timeLeft);
  ui.heat.textContent = String(state.heat);
}

function moveSpark() {
  const arenaRect = ui.arena.getBoundingClientRect();
  const sparkSize = ui.spark.getBoundingClientRect();
  const maxX = Math.max(0, arenaRect.width - sparkSize.width - 6);
  const maxY = Math.max(0, arenaRect.height - sparkSize.height - 44);
  ui.spark.style.left = `${randomBetween(6, Math.floor(maxX))}px`;
  ui.spark.style.top = `${randomBetween(6, Math.floor(maxY))}px`;
}

function stopLoops() {
  if (state.timer) {
    clearInterval(state.timer);
    state.timer = null;
  }
  if (state.driftTimer) {
    clearInterval(state.driftTimer);
    state.driftTimer = null;
  }
}

function endGame(win, reason) {
  state.running = false;
  stopLoops();
  ui.overlay.classList.remove("hidden");
  ui.arena.classList.remove("flash-win", "flash-lose");
  ui.arena.classList.add(win ? "flash-win" : "flash-lose");
  ui.title.textContent = win ? "Brasa Mantida" : "Fagulha Apagou";
  ui.message.textContent = `${reason} Pontuação final: ${state.score}.`;
  ui.action.textContent = "Jogar de novo";
}

function checkState() {
  if (state.heat < MIN_SAFE_HEAT) {
    endGame(false, "A brasa esfriou demais.");
    return;
  }
  if (state.heat > MAX_SAFE_HEAT) {
    endGame(false, "A brasa queimou fora de controle.");
    return;
  }
  if (state.timeLeft <= 0) {
    endGame(true, "Você segurou o fogo até o fim.");
  }
}

function startGame() {
  stopLoops();
  state.running = true;
  state.heat = 50;
  state.score = 0;
  state.timeLeft = GAME_TIME;
  updateHud();
  ui.overlay.classList.add("hidden");
  ui.arena.classList.remove("flash-win", "flash-lose");
  moveSpark();

  state.timer = setInterval(() => {
    if (!state.running) {
      return;
    }
    state.timeLeft -= 1;
    state.score += 1;
    updateHud();
    checkState();
  }, 1000);

  state.driftTimer = setInterval(() => {
    if (!state.running) {
      return;
    }
    state.heat = clamp(state.heat - randomBetween(4, 8), 0, 110);
    updateHud();
    checkState();
  }, 900);
}

ui.spark.addEventListener("pointerdown", () => {
  if (!state.running) {
    return;
  }
  state.heat = clamp(state.heat + randomBetween(8, 15), 0, 110);
  state.score += 2;
  moveSpark();
  updateHud();
  checkState();
});

ui.action.addEventListener("click", startGame);
window.addEventListener("resize", () => {
  if (state.running) {
    moveSpark();
  }
});

updateHud();
