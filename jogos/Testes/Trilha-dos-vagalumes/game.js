(() => {
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");
  const scoreEl = document.getElementById("score");
  const hpEl = document.getElementById("hp");
  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const startBtn = document.getElementById("start-btn");
  const leftBtn = document.getElementById("left-btn");
  const rightBtn = document.getElementById("right-btn");

  const lanes = [90, 180, 270];
  const targetScore = 12;
  let laneIndex = 1;
  let score = 0;
  let hp = 3;
  let running = false;
  let frame = 0;
  const entities = [];
  const stars = Array.from({ length: 60 }, () => ({
    x: Math.random() * canvas.width,
    y: Math.random() * canvas.height,
    size: Math.random() * 2 + 0.4,
    speed: Math.random() * 0.7 + 0.2
  }));

  function reset() {
    laneIndex = 1;
    score = 0;
    hp = 3;
    frame = 0;
    entities.length = 0;
    scoreEl.textContent = String(score);
    hpEl.textContent = String(hp);
  }

  function moveLeft() {
    if (!running) return;
    laneIndex = Math.max(0, laneIndex - 1);
  }

  function moveRight() {
    if (!running) return;
    laneIndex = Math.min(lanes.length - 1, laneIndex + 1);
  }

  function spawnEntity() {
    const kind = Math.random() < 0.68 ? "light" : "shadow";
    entities.push({
      kind,
      lane: Math.floor(Math.random() * lanes.length),
      y: -20,
      speed: kind === "light" ? 3.6 : 4.7,
      radius: kind === "light" ? 11 : 14
    });
  }

  function update() {
    frame += 1;
    if (frame % 24 === 0) {
      spawnEntity();
    }

    for (let i = entities.length - 1; i >= 0; i -= 1) {
      const e = entities[i];
      e.y += e.speed;

      const playerY = canvas.height - 70;
      if (Math.abs(e.y - playerY) < 22 && e.lane === laneIndex) {
        entities.splice(i, 1);
        if (e.kind === "light") {
          score += 1;
          scoreEl.textContent = String(score);
          if (score >= targetScore) {
            endGame(true);
            return;
          }
        } else {
          hp -= 1;
          hpEl.textContent = String(hp);
          if (hp <= 0) {
            endGame(false);
            return;
          }
        }
        continue;
      }

      if (e.y > canvas.height + 24) {
        entities.splice(i, 1);
      }
    }
  }

  function drawBackground() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#050b18";
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const s of stars) {
      s.y += s.speed;
      if (s.y > canvas.height) {
        s.y = -4;
        s.x = Math.random() * canvas.width;
      }
      ctx.fillStyle = "rgba(255,245,188,0.9)";
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.size, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.strokeStyle = "rgba(126,248,197,0.25)";
    ctx.lineWidth = 2;
    for (const laneX of lanes) {
      ctx.beginPath();
      ctx.moveTo(laneX, 0);
      ctx.lineTo(laneX, canvas.height);
      ctx.stroke();
    }
  }

  function drawEntities() {
    for (const e of entities) {
      ctx.beginPath();
      ctx.arc(lanes[e.lane], e.y, e.radius, 0, Math.PI * 2);
      if (e.kind === "light") {
        ctx.fillStyle = "#ffe66d";
        ctx.shadowBlur = 18;
        ctx.shadowColor = "rgba(255,230,109,0.85)";
      } else {
        ctx.fillStyle = "#23365d";
        ctx.shadowBlur = 0;
      }
      ctx.fill();
    }
    ctx.shadowBlur = 0;
  }

  function drawPlayer() {
    const x = lanes[laneIndex];
    const y = canvas.height - 70;
    ctx.beginPath();
    ctx.arc(x, y, 14, 0, Math.PI * 2);
    ctx.fillStyle = "#fff8a8";
    ctx.shadowBlur = 24;
    ctx.shadowColor = "rgba(255,241,140,0.95)";
    ctx.fill();

    ctx.beginPath();
    ctx.arc(x, y, 7, 0, Math.PI * 2);
    ctx.fillStyle = "#fffef2";
    ctx.fill();
    ctx.shadowBlur = 0;
  }

  function render() {
    drawBackground();
    drawEntities();
    drawPlayer();
  }

  function loop() {
    if (!running) return;
    update();
    render();
    requestAnimationFrame(loop);
  }

  function startGame() {
    reset();
    overlay.classList.add("hidden");
    running = true;
    loop();
  }

  function endGame(won) {
    running = false;
    overlay.classList.remove("hidden");
    overlayTitle.textContent = won ? "Trilha concluida" : "As sombras venceram";
    overlayText.textContent = won
      ? "Voce guiou os vagalumes com sucesso. Toque para jogar de novo."
      : "Voce perdeu toda a energia. Toque para tentar novamente.";
    startBtn.textContent = won ? "Jogar de novo" : "Tentar de novo";
  }

  startBtn.addEventListener("click", startGame);
  leftBtn.addEventListener("click", moveLeft);
  rightBtn.addEventListener("click", moveRight);
  window.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft") moveLeft();
    if (ev.key === "ArrowRight") moveRight();
  });

  render();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./service-worker.js").catch(() => {
      // noop
    });
  }
})();
