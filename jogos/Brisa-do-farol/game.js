(() => {
  const canvas = document.querySelector("#ocean");
  const context = canvas.getContext("2d");
  const welcome = document.querySelector("#welcome");
  const finish = document.querySelector("#finish");
  const controls = document.querySelector("#controls");
  const progressBar = document.querySelector("#progress");
  const lightsLabel = document.querySelector("#lights");
  const message = document.querySelector("#message");
  const windButtons = [...document.querySelectorAll(".wind")];

  const rocks = [
    { progress: 0.2, x: 0.32, size: 25, hit: false },
    { progress: 0.4, x: 0.72, size: 29, hit: false },
    { progress: 0.6, x: 0.35, size: 24, hit: false },
    { progress: 0.79, x: 0.7, size: 31, hit: false },
  ];
  const lights = [
    { progress: 0.12, x: 0.7, found: false },
    { progress: 0.34, x: 0.28, found: false },
    { progress: 0.57, x: 0.68, found: false },
  ];
  const heldDirections = new Set();
  const stars = Array.from({ length: 42 }, (_, index) => ({
    x: ((index * 73 + 31) % 997) / 997,
    y: ((index * 137 + 17) % 557) / 557,
    size: 0.7 + ((index * 11) % 12) / 10,
  }));
  const state = { mode: "welcome", progress: 0, boatX: 0.5, lastTime: 0, note: "", noteUntil: 0 };

  let width = 0;
  let height = 0;
  let pixelRatio = 1;

  function resize() {
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.round(width * pixelRatio);
    canvas.height = Math.round(height * pixelRatio);
    context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  function showNote(text) {
    state.note = text;
    state.noteUntil = performance.now() + 1700;
    message.textContent = text;
  }

  function startGame() {
    state.mode = "running";
    state.progress = 0;
    state.boatX = 0.5;
    state.lastTime = performance.now();
    rocks.forEach((rock) => { rock.hit = false; });
    lights.forEach((light) => { light.found = false; });
    heldDirections.clear();
    updateHud();
    welcome.hidden = true;
    finish.hidden = true;
    controls.hidden = false;
    message.textContent = "";
  }

  function finishGame() {
    state.mode = "finish";
    heldDirections.clear();
    controls.hidden = true;
    const total = lights.filter((light) => light.found).length;
    document.querySelector("#ending-title").textContent = total === 3 ? "Você chegou ao farol!" : "O farol está aceso!";
    document.querySelector("#ending-copy").textContent = total === 3
      ? "Você encontrou as três luzes e fez a noite brilhar."
      : `Você chegou em segurança e encontrou ${total} de 3 luzes.`;
    finish.hidden = false;
  }

  function updateHud() {
    const total = lights.filter((light) => light.found).length;
    progressBar.value = state.progress;
    lightsLabel.textContent = `✦ ${total}/3`;
  }

  function drawBackground(time) {
    const sky = context.createLinearGradient(0, 0, 0, height);
    sky.addColorStop(0, state.progress > 0.7 ? "#31566a" : "#102f50");
    sky.addColorStop(0.48, "#17627a");
    sky.addColorStop(1, "#0b3e5b");
    context.fillStyle = sky;
    context.fillRect(0, 0, width, height);

    context.fillStyle = `rgba(255, 242, 207, ${0.72 * (1 - state.progress * 0.45)})`;
    stars.forEach((star) => {
      context.globalAlpha = 0.55 + Math.sin(time / 900 + star.x * 20) * 0.35;
      context.beginPath();
      context.arc(star.x * width, star.y * height * 0.57, star.size, 0, Math.PI * 2);
      context.fill();
    });
    context.globalAlpha = 1;

    context.fillStyle = "#f4dca3";
    context.globalAlpha = Math.max(0, state.progress - 0.45) * 0.72;
    context.beginPath();
    context.arc(width * 0.78, height * 0.22, Math.min(width, height) * 0.055, 0, Math.PI * 2);
    context.fill();
    context.globalAlpha = 1;

    const waveOffset = (time / 80) % 78;
    for (let row = 0; row < 7; row += 1) {
      context.beginPath();
      const y = height * (0.32 + row * 0.115);
      for (let x = -80; x <= width + 80; x += 8) {
        const waveY = y + Math.sin((x + waveOffset + row * 21) / 47) * 4;
        if (x === -80) context.moveTo(x, waveY);
        else context.lineTo(x, waveY);
      }
      context.strokeStyle = `rgba(179, 222, 220, ${0.12 + row * 0.012})`;
      context.lineWidth = 1.2;
      context.stroke();
    }
  }

  function objectY(objectProgress) {
    return height * 0.74 - (objectProgress - state.progress) * height * 1.65;
  }

  function drawRock(rock) {
    const y = objectY(rock.progress);
    if (y < -60 || y > height + 60) return;
    const x = rock.x * width;
    context.fillStyle = "#173b4d";
    context.beginPath();
    context.ellipse(x, y + 6, rock.size, rock.size * 0.63, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#597f84";
    context.beginPath();
    context.moveTo(x - rock.size, y + 3);
    context.quadraticCurveTo(x - rock.size * 0.72, y - rock.size, x - 5, y - rock.size * 0.75);
    context.quadraticCurveTo(x + rock.size * 0.88, y - rock.size * 0.94, x + rock.size, y + 1);
    context.quadraticCurveTo(x + 2, y + rock.size * 0.44, x - rock.size, y + 3);
    context.fill();
  }

  function drawLight(light, time) {
    if (light.found) return;
    const y = objectY(light.progress);
    if (y < -40 || y > height + 40) return;
    const x = light.x * width;
    const pulse = 0.8 + Math.sin(time / 180 + light.progress * 10) * 0.16;
    const glow = context.createRadialGradient(x, y, 2, x, y, 26 * pulse);
    glow.addColorStop(0, "#fff8d8");
    glow.addColorStop(1, "#f5d99200");
    context.fillStyle = glow;
    context.beginPath();
    context.arc(x, y, 26 * pulse, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#fff1bd";
    context.beginPath();
    context.arc(x, y, 5 * pulse, 0, Math.PI * 2);
    context.fill();
  }

  function drawLighthouse() {
    const y = objectY(1);
    if (y < -180 || y > height + 80) return;
    const x = width * 0.5;
    const base = y + 43;
    context.fillStyle = "#17394b";
    context.beginPath();
    context.ellipse(x, base + 9, 65, 12, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#f7e7c2";
    context.beginPath();
    context.moveTo(x - 19, base);
    context.lineTo(x - 13, y - 28);
    context.lineTo(x + 13, y - 28);
    context.lineTo(x + 20, base);
    context.closePath();
    context.fill();
    context.fillStyle = "#cc765e";
    context.fillRect(x - 17, y - 13, 34, 8);
    context.fillStyle = "#e9c879";
    context.fillRect(x - 17, y - 29, 34, 7);
    context.fillStyle = "#ffe6a4";
    context.fillRect(x - 8, y - 47, 16, 16);
    context.fillStyle = "#f6d995";
    context.globalAlpha = 0.15;
    context.beginPath();
    context.moveTo(x, y - 39);
    context.lineTo(x - width * 0.43, y - 82);
    context.lineTo(x + width * 0.43, y - 82);
    context.closePath();
    context.fill();
    context.globalAlpha = 1;
    context.fillStyle = "#fff1bd";
    context.beginPath();
    context.arc(x, y - 39, 4, 0, Math.PI * 2);
    context.fill();
  }

  function drawBoat(time) {
    const x = state.boatX * width;
    const y = height * 0.74 + Math.sin(time / 260) * 3;
    context.save();
    context.translate(x, y);
    context.fillStyle = "#062c43";
    context.beginPath();
    context.ellipse(0, 22, 38, 7, 0, 0, Math.PI * 2);
    context.fill();
    context.fillStyle = "#d88963";
    context.beginPath();
    context.moveTo(-29, 1);
    context.lineTo(29, 1);
    context.lineTo(19, 17);
    context.quadraticCurveTo(0, 26, -19, 17);
    context.closePath();
    context.fill();
    context.strokeStyle = "#ffe9ba";
    context.lineWidth = 3;
    context.beginPath();
    context.moveTo(0, -26);
    context.lineTo(0, 1);
    context.stroke();
    context.fillStyle = "#f4e3bc";
    context.beginPath();
    context.moveTo(-2, -24);
    context.lineTo(-2, -3);
    context.lineTo(-19, -3);
    context.closePath();
    context.fill();
    context.fillStyle = "#b8d5d4";
    context.beginPath();
    context.moveTo(3, -19);
    context.lineTo(3, -3);
    context.lineTo(17, -3);
    context.closePath();
    context.fill();
    context.restore();
  }

  function draw(time) {
    drawBackground(time);
    drawLighthouse();
    rocks.forEach(drawRock);
    lights.forEach((light) => drawLight(light, time));
    drawBoat(time);
  }

  function update(delta) {
    if (state.mode !== "running") return;
    const direction = Number(heldDirections.has(1)) - Number(heldDirections.has(-1));
    state.boatX = Math.max(0.12, Math.min(0.88, state.boatX + direction * delta * 0.00052));
    state.progress = Math.min(1, state.progress + delta / 38000);

    lights.forEach((light) => {
      if (!light.found && Math.abs(state.progress - light.progress) < 0.012
        && Math.abs(state.boatX - light.x) < 0.13) {
        light.found = true;
        showNote("Uma luz a mais na noite ✦");
      }
    });

    rocks.forEach((rock) => {
      if (!rock.hit && Math.abs(state.progress - rock.progress) < 0.009
        && Math.abs(state.boatX - rock.x) < rock.size / width + 0.075) {
        rock.hit = true;
        state.progress = Math.max(0, state.progress - 0.025);
        state.boatX = Math.max(0.12, Math.min(0.88, state.boatX + (state.boatX < rock.x ? -0.1 : 0.1)));
        showNote("Uma onda te desviou. Continue!");
      }
    });

    if (state.note && performance.now() > state.noteUntil) {
      state.note = "";
      message.textContent = "";
    }
    updateHud();
    if (state.progress >= 1) finishGame();
  }

  function frame(time) {
    const delta = state.lastTime ? Math.min(time - state.lastTime, 50) : 0;
    state.lastTime = time;
    update(delta);
    draw(time);
    requestAnimationFrame(frame);
  }

  windButtons.forEach((button) => {
    const direction = Number(button.dataset.direction);
    const release = () => {
      heldDirections.delete(direction);
      button.classList.remove("is-active");
    };
    button.addEventListener("pointerdown", (event) => {
      event.preventDefault();
      heldDirections.add(direction);
      button.classList.add("is-active");
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener("pointerup", release);
    button.addEventListener("pointercancel", release);
    button.addEventListener("lostpointercapture", release);
    button.addEventListener("contextmenu", (event) => event.preventDefault());
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    heldDirections.add(event.key === "ArrowLeft" ? -1 : 1);
  });
  document.addEventListener("keyup", (event) => {
    if (event.key === "ArrowLeft") heldDirections.delete(-1);
    if (event.key === "ArrowRight") heldDirections.delete(1);
  });
  window.addEventListener("blur", () => heldDirections.clear());
  document.querySelector("#start").addEventListener("click", startGame);
  document.querySelector("#restart").addEventListener("click", startGame);
  window.addEventListener("resize", resize);

  resize();
  requestAnimationFrame(frame);

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
