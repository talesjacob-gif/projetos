const WIN_SCORE = 15;
const START_TIME = 40;
const START_LIVES = 3;

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const startScreen = document.getElementById("start-screen");
const endScreen = document.getElementById("end-screen");
const endTitle = document.getElementById("end-title");
const endMessage = document.getElementById("end-message");
const startBtn = document.getElementById("start-btn");
const restartBtn = document.getElementById("restart-btn");

const scoreEl = document.getElementById("score");
const livesEl = document.getElementById("lives");
const timeEl = document.getElementById("time");

let state = "start";
let lastFrame = 0;
let pointerActive = false;
let pointerX = 0;
let pointerY = 0;

let score = 0;
let lives = START_LIVES;
let timeLeft = START_TIME;
let timerAccumulator = 0;

const kite = {
  x: 180,
  y: 430,
  baseY: 430,
  sway: 0,
  size: 28
};

const breezes = [];
const storms = [];

let breezeSpawn = 0;
let stormSpawn = 0;

function resizeCanvas() {
  const dpr = Math.max(1, Math.min(2, window.devicePixelRatio || 1));
  const width = window.innerWidth;
  const height = window.innerHeight;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  canvas.style.width = `${width}px`;
  canvas.style.height = `${height}px`;
  ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  kite.baseY = Math.max(220, height - 220);
  kite.y = kite.baseY;
}

function resetGame() {
  score = 0;
  lives = START_LIVES;
  timeLeft = START_TIME;
  timerAccumulator = 0;
  breezeSpawn = 0;
  stormSpawn = 0;
  breezes.length = 0;
  storms.length = 0;
  kite.x = window.innerWidth * 0.5;
  kite.sway = 0;
  updateHud();
}

function updateHud() {
  scoreEl.textContent = String(score);
  livesEl.textContent = String(lives);
  timeEl.textContent = String(timeLeft);
}

function startGame() {
  resetGame();
  state = "playing";
  startScreen.classList.remove("visible");
  endScreen.classList.remove("visible");
}

function endGame(victory) {
  state = "ended";
  endTitle.textContent = victory ? "Voce venceu" : "A pipa caiu";
  endMessage.textContent = victory
    ? `Voce guiou a pipa e coletou ${score} brisas a tempo.`
    : `Voce coletou ${score} brisas. Tente novamente e busque ${WIN_SCORE}.`;
  endScreen.classList.add("visible");
}

function randomBetween(min, max) {
  return min + Math.random() * (max - min);
}

function spawnBreeze() {
  breezes.push({
    x: randomBetween(28, window.innerWidth - 28),
    y: -30,
    speed: randomBetween(80, 145),
    drift: randomBetween(-22, 22),
    r: randomBetween(12, 16)
  });
}

function spawnStorm() {
  storms.push({
    x: randomBetween(34, window.innerWidth - 34),
    y: -50,
    speed: randomBetween(95, 160),
    drift: randomBetween(-26, 26),
    r: randomBetween(18, 24),
    hit: false
  });
}

function distance(aX, aY, bX, bY) {
  const dx = aX - bX;
  const dy = aY - bY;
  return Math.sqrt(dx * dx + dy * dy);
}

function updatePlaying(dt) {
  timerAccumulator += dt;
  if (timerAccumulator >= 1) {
    const elapsed = Math.floor(timerAccumulator);
    timerAccumulator -= elapsed;
    timeLeft = Math.max(0, timeLeft - elapsed);
    updateHud();
    if (timeLeft <= 0) {
      endGame(score >= WIN_SCORE);
      return;
    }
  }

  if (pointerActive) {
    const followX = pointerX - kite.x;
    kite.x += followX * Math.min(1, dt * 10);
    const followY = pointerY - kite.y;
    kite.y += followY * Math.min(1, dt * 6);
  } else {
    kite.y += (kite.baseY - kite.y) * Math.min(1, dt * 4);
  }

  kite.x = Math.max(26, Math.min(window.innerWidth - 26, kite.x));
  kite.y = Math.max(130, Math.min(window.innerHeight - 80, kite.y));
  kite.sway += dt * 5;

  breezeSpawn -= dt;
  stormSpawn -= dt;

  if (breezeSpawn <= 0) {
    spawnBreeze();
    breezeSpawn = randomBetween(0.45, 0.9);
  }

  if (stormSpawn <= 0) {
    spawnStorm();
    stormSpawn = randomBetween(0.85, 1.35);
  }

  for (let i = breezes.length - 1; i >= 0; i--) {
    const b = breezes[i];
    b.y += b.speed * dt;
    b.x += Math.sin((b.y + i * 31) * 0.02) * b.drift * dt;
    if (distance(kite.x, kite.y, b.x, b.y) <= b.r + kite.size * 0.4) {
      score += 1;
      breezes.splice(i, 1);
      updateHud();
      if (score >= WIN_SCORE) {
        endGame(true);
        return;
      }
      continue;
    }
    if (b.y > window.innerHeight + 40) breezes.splice(i, 1);
  }

  for (let i = storms.length - 1; i >= 0; i--) {
    const s = storms[i];
    s.y += s.speed * dt;
    s.x += Math.sin((s.y + i * 19) * 0.018) * s.drift * dt;
    if (!s.hit && distance(kite.x, kite.y, s.x, s.y) <= s.r + kite.size * 0.55) {
      s.hit = true;
      lives -= 1;
      updateHud();
      storms.splice(i, 1);
      if (lives <= 0) {
        endGame(false);
        return;
      }
      continue;
    }
    if (s.y > window.innerHeight + 50) storms.splice(i, 1);
  }
}

function drawSky() {
  const w = window.innerWidth;
  const h = window.innerHeight;
  const gradient = ctx.createLinearGradient(0, 0, 0, h);
  gradient.addColorStop(0, "#9ae0ff");
  gradient.addColorStop(0.6, "#61bdfc");
  gradient.addColorStop(1, "#327fc8");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);

  ctx.fillStyle = "rgba(255,255,255,0.6)";
  for (let i = 0; i < 6; i++) {
    const cx = ((i * 170 + (Date.now() * 0.012) % 220) % (w + 240)) - 120;
    const cy = 90 + i * 85;
    ctx.beginPath();
    ctx.ellipse(cx, cy, 60, 24, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawBreeze(item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(0, 0, item.r, 0.2, Math.PI * 1.85);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(-item.r * 0.25, 2, item.r * 0.58, 0.25, Math.PI * 1.9);
  ctx.stroke();
  ctx.restore();
}

function drawStorm(item) {
  ctx.save();
  ctx.translate(item.x, item.y);
  ctx.fillStyle = "#40556e";
  ctx.beginPath();
  ctx.arc(-9, 2, item.r * 0.56, 0, Math.PI * 2);
  ctx.arc(7, 0, item.r * 0.64, 0, Math.PI * 2);
  ctx.arc(0, -6, item.r * 0.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#ffc234";
  ctx.beginPath();
  ctx.moveTo(-2, item.r * 0.1);
  ctx.lineTo(9, item.r * 0.1);
  ctx.lineTo(2, item.r * 0.95);
  ctx.lineTo(12, item.r * 0.95);
  ctx.lineTo(-2, item.r * 2.1);
  ctx.lineTo(2, item.r * 1.1);
  ctx.lineTo(-7, item.r * 1.1);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

function drawKite() {
  const bob = Math.sin(kite.sway) * 5;
  ctx.save();
  ctx.translate(kite.x, kite.y + bob);
  ctx.strokeStyle = "rgba(29, 34, 41, 0.75)";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, kite.size * 0.55);
  ctx.lineTo(Math.sin(kite.sway * 0.8) * 26, 84);
  ctx.stroke();

  ctx.fillStyle = "#ff5a3f";
  ctx.beginPath();
  ctx.moveTo(0, -kite.size);
  ctx.lineTo(kite.size * 0.8, 0);
  ctx.lineTo(0, kite.size);
  ctx.lineTo(-kite.size * 0.8, 0);
  ctx.closePath();
  ctx.fill();

  ctx.strokeStyle = "rgba(255, 255, 255, 0.8)";
  ctx.beginPath();
  ctx.moveTo(-kite.size * 0.65, 0);
  ctx.lineTo(kite.size * 0.65, 0);
  ctx.moveTo(0, -kite.size * 0.75);
  ctx.lineTo(0, kite.size * 0.75);
  ctx.stroke();
  ctx.restore();
}

function drawGame() {
  drawSky();
  for (const b of breezes) drawBreeze(b);
  for (const s of storms) drawStorm(s);
  drawKite();
}

function tick(timestamp) {
  if (!lastFrame) lastFrame = timestamp;
  const dt = Math.min(0.05, (timestamp - lastFrame) / 1000);
  lastFrame = timestamp;

  if (state === "playing") {
    updatePlaying(dt);
  }

  drawGame();
  requestAnimationFrame(tick);
}

function setPointer(clientX, clientY) {
  pointerX = clientX;
  pointerY = clientY;
}

canvas.addEventListener("pointerdown", (event) => {
  pointerActive = true;
  setPointer(event.clientX, event.clientY);
});

canvas.addEventListener("pointermove", (event) => {
  if (!pointerActive) return;
  setPointer(event.clientX, event.clientY);
});

const stopPointer = () => {
  pointerActive = false;
};

canvas.addEventListener("pointerup", stopPointer);
canvas.addEventListener("pointercancel", stopPointer);
canvas.addEventListener("pointerleave", stopPointer);

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", startGame);

window.addEventListener("resize", resizeCanvas);
window.addEventListener("orientationchange", resizeCanvas);

if ("serviceWorker" in navigator) {
  window.addEventListener("load", () => {
    navigator.serviceWorker.register("sw.js").catch(() => {
      return undefined;
    });
  });
}

resizeCanvas();
updateHud();
requestAnimationFrame(tick);
