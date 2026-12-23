(() => {
  const canvas = document.getElementById("stage");
  const ctx = canvas.getContext("2d");

  const phaseEl = document.getElementById("phase");
  const lightNameEl = document.getElementById("light-name");
  const progressEl = document.getElementById("progress");

  const overlay = document.getElementById("overlay");
  const overlayTitle = document.getElementById("overlay-title");
  const overlayText = document.getElementById("overlay-text");
  const startBtn = document.getElementById("start-btn");

  const pauseBtn = document.getElementById("pause-btn");
  const restartBtn = document.getElementById("restart-btn");
  const resetSaveBtn = document.getElementById("reset-save-btn");

  const STORAGE_KEY = "pontes-de-sombra-save-v1";
  const BRIDGE_Y = 860;
  const GAP_START = 170;
  const GAP_END = 555;
  const PLAYER_SPEED = 4.2;

  const phases = [
    {
      name: "Primeira ponte",
      intro: "Fase 1: Arraste no disco de luz para girar. Toque no caminho conectado para atravessar.",
      ending: "A primeira ponte acorda sob seus passos.",
      hazard: false,
      switchableLight: false,
      objects: [
        { x: 340, y: 430, w: 68, h: 230, kind: "solid" }
      ],
      lightSources: [{ id: "lanterna", label: "Lanterna", pivotOffset: { x: 0, y: -70 }, orbit: 190 }],
      startX: 90,
      goalX: 640,
      requiredAngle: 0.58
    },
    {
      name: "Combinacao",
      intro: "Fase 2: Um bloco nao basta. Conecte as duas sombras para completar a ponte.",
      ending: "Voce aprende a costurar sombras no vazio.",
      hazard: false,
      switchableLight: false,
      objects: [
        { x: 280, y: 470, w: 64, h: 205, kind: "solid" },
        { x: 430, y: 390, w: 74, h: 260, kind: "solid" }
      ],
      lightSources: [{ id: "lanterna", label: "Lanterna", pivotOffset: { x: 0, y: -70 }, orbit: 200 }],
      startX: 90,
      goalX: 640,
      requiredAngle: 0.42
    },
    {
      name: "Sombra hostil",
      intro: "Fase 3: A sombra carmesim quebra sua travessia. Evite-a ou reinicie rapido.",
      ending: "A sombra hostil fica para tras, engolida pela nevoa.",
      hazard: true,
      switchableLight: false,
      objects: [
        { x: 255, y: 450, w: 66, h: 235, kind: "solid" },
        { x: 404, y: 415, w: 62, h: 215, kind: "solid" },
        { x: 336, y: 360, w: 58, h: 250, kind: "hazard" }
      ],
      lightSources: [{ id: "lanterna", label: "Lanterna", pivotOffset: { x: 0, y: -70 }, orbit: 210 }],
      startX: 90,
      goalX: 640,
      requiredAngle: 0.78
    },
    {
      name: "Farol alternado",
      intro: "Fase 4: Toque no disco de luz para alternar entre a lanterna e o farol lateral.",
      ending: "As torres respondem ao seu comando de luz.",
      hazard: false,
      switchableLight: true,
      objects: [
        { x: 292, y: 425, w: 66, h: 235, kind: "solid" },
        { x: 426, y: 470, w: 64, h: 208, kind: "solid" }
      ],
      lightSources: [
        { id: "lanterna", label: "Lanterna", pivotOffset: { x: 0, y: -70 }, orbit: 190 },
        { id: "farol", label: "Farol Torre", fixed: { x: 650, y: 280 }, orbit: 0 }
      ],
      startX: 90,
      goalX: 640,
      requiredAngle: 0.34
    },
    {
      name: "Sem estrelas",
      intro: "Fase 5: Use tudo que aprendeu. Alterne fontes e ajuste o angulo certo para vencer.",
      ending: "No topo da ponte final, a cidade revela seu segredo.",
      hazard: true,
      switchableLight: true,
      objects: [
        { x: 238, y: 485, w: 60, h: 200, kind: "solid" },
        { x: 327, y: 380, w: 66, h: 265, kind: "hazard" },
        { x: 430, y: 420, w: 64, h: 230, kind: "solid" }
      ],
      lightSources: [
        { id: "lanterna", label: "Lanterna", pivotOffset: { x: 0, y: -70 }, orbit: 205 },
        { id: "farol", label: "Farol Torre", fixed: { x: 640, y: 260 }, orbit: 0 }
      ],
      startX: 90,
      goalX: 640,
      requiredAngle: 0.69
    }
  ];

  const state = {
    running: false,
    paused: false,
    won: false,
    phaseIndex: 0,
    unlocked: 0,
    playerX: 90,
    playerTargetX: 90,
    angle: 0.55,
    activeLight: 0,
    dragging: false,
    dragId: null,
    message: "",
    messageUntil: 0,
    segments: [],
    hazardSegments: [],
    stars: Array.from({ length: 68 }, () => ({
      x: Math.random() * canvas.width,
      y: Math.random() * canvas.height,
      r: Math.random() * 1.7 + 0.4,
      drift: Math.random() * 0.45 + 0.08
    }))
  };

  let lastTime = 0;
  let audioCtx = null;
  let ambientGain = null;

  function loadSave() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw);
      if (typeof parsed.unlocked === "number") {
        state.unlocked = Math.max(0, Math.min(phases.length - 1, parsed.unlocked));
      }
      if (typeof parsed.phaseIndex === "number") {
        state.phaseIndex = Math.max(0, Math.min(state.unlocked, parsed.phaseIndex));
      }
    } catch (error) {
      state.unlocked = 0;
      state.phaseIndex = 0;
    }
  }

  function saveState() {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({
        unlocked: state.unlocked,
        phaseIndex: state.phaseIndex
      })
    );
  }

  function getPhase() {
    return phases[state.phaseIndex];
  }

  function getLightPivot(source) {
    const phase = getPhase();
    if (source.fixed) {
      return { x: source.fixed.x, y: source.fixed.y };
    }
    return {
      x: state.playerX + source.pivotOffset.x,
      y: BRIDGE_Y + source.pivotOffset.y
    };
  }

  function getActiveLightPoint() {
    const phase = getPhase();
    const source = phase.lightSources[state.activeLight];
    const pivot = getLightPivot(source);
    if (source.fixed) {
      return pivot;
    }
    return {
      x: pivot.x + Math.cos(state.angle) * source.orbit,
      y: pivot.y + Math.sin(state.angle) * source.orbit
    };
  }

  function clampBridgeX(value) {
    return Math.max(18, Math.min(canvas.width - 18, value));
  }

  function projectObjectShadow(light, object) {
    const topLeft = { x: object.x, y: object.y };
    const topRight = { x: object.x + object.w, y: object.y };
    const dLeft = BRIDGE_Y - topLeft.y;
    const dRight = BRIDGE_Y - topRight.y;
    const kLeft = dLeft / Math.max(12, BRIDGE_Y - light.y);
    const kRight = dRight / Math.max(12, BRIDGE_Y - light.y);
    const bridgeLeft = clampBridgeX(light.x + (topLeft.x - light.x) * kLeft);
    const bridgeRight = clampBridgeX(light.x + (topRight.x - light.x) * kRight);
    const minX = Math.min(bridgeLeft, bridgeRight);
    const maxX = Math.max(bridgeLeft, bridgeRight);
    return {
      polygon: [topLeft, topRight, { x: bridgeRight, y: BRIDGE_Y }, { x: bridgeLeft, y: BRIDGE_Y }],
      segment: [minX, maxX],
      kind: object.kind
    };
  }

  function mergeSegments(input) {
    if (input.length === 0) return [];
    const sorted = input
      .map((item) => [Math.max(0, item[0]), Math.min(canvas.width, item[1])])
      .filter((item) => item[1] > item[0])
      .sort((a, b) => a[0] - b[0]);
    if (sorted.length === 0) return [];

    const result = [sorted[0].slice()];
    for (let i = 1; i < sorted.length; i += 1) {
      const current = sorted[i];
      const tail = result[result.length - 1];
      if (current[0] <= tail[1] + 8) {
        tail[1] = Math.max(tail[1], current[1]);
      } else {
        result.push(current.slice());
      }
    }
    return result;
  }

  function subtractHazards(baseSegments, hazards) {
    if (hazards.length === 0) return baseSegments.map((item) => item.slice());
    const output = [];
    for (const [s, e] of baseSegments) {
      let fragments = [[s, e]];
      for (const [hs, he] of hazards) {
        const next = [];
        for (const [fs, fe] of fragments) {
          if (he <= fs || hs >= fe) {
            next.push([fs, fe]);
            continue;
          }
          if (hs > fs) next.push([fs, hs]);
          if (he < fe) next.push([he, fe]);
        }
        fragments = next;
      }
      for (const frag of fragments) {
        if (frag[1] - frag[0] > 4) {
          output.push(frag);
        }
      }
    }
    return output;
  }

  function segmentContains(segments, x) {
    for (const [s, e] of segments) {
      if (x >= s - 0.1 && x <= e + 0.1) {
        return true;
      }
    }
    return false;
  }

  function hasGapBetween(segments, fromX, toX) {
    const min = Math.min(fromX, toX);
    const max = Math.max(fromX, toX);
    let cursor = min;
    const overlapping = segments
      .filter(([s, e]) => e >= min && s <= max)
      .sort((a, b) => a[0] - b[0]);
    for (const [s, e] of overlapping) {
      if (s > cursor + 2.5) {
        return true;
      }
      cursor = Math.max(cursor, e);
      if (cursor >= max - 0.5) {
        return false;
      }
    }
    return cursor < max - 0.5;
  }

  function isHazardOnPath(hazards, fromX, toX) {
    const min = Math.min(fromX, toX);
    const max = Math.max(fromX, toX);
    for (const [hs, he] of hazards) {
      if (he > min + 1 && hs < max - 1) {
        return true;
      }
    }
    return false;
  }

  function updateBridgeGeometry() {
    const phase = getPhase();
    const light = getActiveLightPoint();
    const projected = phase.objects.map((object) => projectObjectShadow(light, object));
    const solids = projected.filter((item) => item.kind === "solid").map((item) => item.segment);
    const hazards = projected.filter((item) => item.kind === "hazard").map((item) => item.segment);

    const platformSegments = [
      [0, GAP_START],
      [GAP_END, canvas.width]
    ];
    const solidMerged = mergeSegments(platformSegments.concat(solids));
    const hazardMerged = mergeSegments(hazards);
    state.hazardSegments = hazardMerged;
    state.segments = subtractHazards(solidMerged, hazardMerged);
    return projected;
  }

  function applyMessage(text, lifeMs = 1200) {
    state.message = text;
    state.messageUntil = performance.now() + lifeMs;
  }

  function ensureAudio() {
    if (audioCtx) return;
    const Ctor = window.AudioContext || window.webkitAudioContext;
    if (!Ctor) return;
    audioCtx = new Ctor();
    ambientGain = audioCtx.createGain();
    ambientGain.gain.value = 0.02;
    ambientGain.connect(audioCtx.destination);

    const drone = audioCtx.createOscillator();
    drone.type = "triangle";
    drone.frequency.value = 95;
    drone.connect(ambientGain);
    drone.start();

    const drone2 = audioCtx.createOscillator();
    drone2.type = "sine";
    drone2.frequency.value = 142;
    const gain2 = audioCtx.createGain();
    gain2.gain.value = 0.012;
    drone2.connect(gain2);
    gain2.connect(audioCtx.destination);
    drone2.start();
  }

  function playSfx(kind) {
    if (!audioCtx) return;
    const now = audioCtx.currentTime;
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.connect(gain);
    gain.connect(audioCtx.destination);

    if (kind === "bridge") {
      osc.type = "triangle";
      osc.frequency.setValueAtTime(190, now);
      osc.frequency.exponentialRampToValueAtTime(380, now + 0.08);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.08, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.18);
    } else if (kind === "error") {
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.11);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.06, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.14);
    } else if (kind === "win") {
      osc.type = "sine";
      osc.frequency.setValueAtTime(330, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.2);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.1, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.34);
    } else {
      osc.type = "square";
      osc.frequency.setValueAtTime(240, now);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.05, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.09);
    }

    osc.start(now);
    osc.stop(now + 0.4);
  }

  function updateHUD() {
    phaseEl.textContent = String(state.phaseIndex + 1);
    const phase = getPhase();
    lightNameEl.textContent = phase.lightSources[state.activeLight].label;
    const percent = Math.floor((state.unlocked / (phases.length - 1)) * 100);
    progressEl.textContent = `${percent}%`;
  }

  function resetPhase(showIntro = false) {
    const phase = getPhase();
    state.playerX = phase.startX;
    state.playerTargetX = phase.startX;
    state.angle = phase.requiredAngle;
    state.activeLight = 0;
    state.won = false;
    state.paused = false;
    state.message = "";
    updateHUD();

    if (showIntro) {
      overlay.classList.remove("hidden");
      overlayTitle.textContent = phase.name;
      overlayText.textContent = phase.intro;
      startBtn.textContent = "Jogar";
      state.running = false;
    }
  }

  function openOverlay(title, text, button) {
    overlay.classList.remove("hidden");
    overlayTitle.textContent = title;
    overlayText.textContent = text;
    startBtn.textContent = button;
    state.running = false;
    state.paused = false;
  }

  function nextPhaseOrEnd() {
    if (state.phaseIndex < phases.length - 1) {
      state.phaseIndex += 1;
      state.unlocked = Math.max(state.unlocked, state.phaseIndex);
      saveState();
      resetPhase(true);
      return;
    }

    state.unlocked = phases.length - 1;
    saveState();
    state.phaseIndex = 0;
    resetPhase(false);
    openOverlay(
      "As estrelas nao sumiram",
      "A viajante acende o antigo espelho celeste. As estrelas estavam presas sob nevoa de fuligem, e voltam ao ceu em fileiras douradas.",
      "Jogar novamente"
    );
  }

  function completePhase() {
    if (state.won) return;
    state.won = true;
    playSfx("win");
    const phase = getPhase();
    openOverlay(`Fase concluida: ${phase.name}`, `${phase.ending} Toque para seguir.`, "Proxima fase");
  }

  function canWalkTo(targetX) {
    if (!segmentContains(state.segments, state.playerX)) {
      return false;
    }
    if (!segmentContains(state.segments, targetX)) {
      return false;
    }
    if (hasGapBetween(state.segments, state.playerX, targetX)) {
      return false;
    }
    if (isHazardOnPath(state.hazardSegments, state.playerX, targetX)) {
      return false;
    }
    return true;
  }

  function toggleLightSourceIfAllowed() {
    const phase = getPhase();
    if (!phase.switchableLight || phase.lightSources.length < 2) return false;
    state.activeLight = (state.activeLight + 1) % phase.lightSources.length;
    updateHUD();
    applyMessage(`Fonte: ${phase.lightSources[state.activeLight].label}`);
    playSfx("step");
    return true;
  }

  function canvasToGame(clientX, clientY) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (clientX - rect.left) * (canvas.width / rect.width),
      y: (clientY - rect.top) * (canvas.height / rect.height)
    };
  }

  function handleTap(x, y) {
    const light = getActiveLightPoint();
    if (Math.hypot(x - light.x, y - light.y) < 70) {
      if (toggleLightSourceIfAllowed()) {
        return;
      }
      applyMessage("Arraste para girar a luz");
      return;
    }

    if (Math.abs(y - BRIDGE_Y) > 95) {
      applyMessage("Toque no caminho de sombra");
      playSfx("error");
      return;
    }

    if (!canWalkTo(x)) {
      applyMessage("Ponte invalida");
      playSfx("error");
      return;
    }

    state.playerTargetX = x;
    playSfx("bridge");
  }

  function handlePointerDown(event) {
    if (!state.running || state.paused) return;
    const pos = canvasToGame(event.clientX, event.clientY);
    const light = getActiveLightPoint();
    ensureAudio();

    if (Math.hypot(pos.x - light.x, pos.y - light.y) < 110) {
      state.dragging = true;
      state.dragId = event.pointerId;
      canvas.setPointerCapture(event.pointerId);
      handlePointerMove(event);
      return;
    }

    handleTap(pos.x, pos.y);
  }

  function handlePointerMove(event) {
    if (!state.dragging || event.pointerId !== state.dragId) return;
    const pos = canvasToGame(event.clientX, event.clientY);
    const phase = getPhase();
    const source = phase.lightSources[state.activeLight];
    if (source.fixed) {
      const pivot = getLightPivot(source);
      state.angle = Math.atan2(pos.y - pivot.y, pos.x - pivot.x);
      return;
    }
    const pivot = getLightPivot(source);
    state.angle = Math.atan2(pos.y - pivot.y, pos.x - pivot.x);
  }

  function handlePointerUp(event) {
    if (event.pointerId !== state.dragId) return;
    state.dragging = false;
    state.dragId = null;
  }

  function update(dt) {
    const phase = getPhase();
    const projected = updateBridgeGeometry();
    state.projected = projected;

    const delta = state.playerTargetX - state.playerX;
    if (Math.abs(delta) > 0.6) {
      const step = Math.sign(delta) * PLAYER_SPEED * dt;
      if (Math.abs(step) > Math.abs(delta)) {
        state.playerX = state.playerTargetX;
      } else {
        state.playerX += step;
      }
    }

    if (!state.won && Math.abs(state.playerX - phase.goalX) < 11 && Math.abs(state.playerTargetX - phase.goalX) < 14) {
      completePhase();
    }
  }

  function drawBackground() {
    const g = ctx.createLinearGradient(0, 0, 0, canvas.height);
    g.addColorStop(0, "#040914");
    g.addColorStop(0.58, "#0a1a42");
    g.addColorStop(1, "#16255a");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    for (const star of state.stars) {
      star.y += star.drift;
      if (star.y > canvas.height + 4) {
        star.y = -4;
        star.x = Math.random() * canvas.width;
      }
      ctx.fillStyle = "rgba(157, 181, 255, 0.22)";
      ctx.beginPath();
      ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
      ctx.fill();
    }

    ctx.fillStyle = "rgba(19, 26, 52, 0.85)";
    ctx.fillRect(0, BRIDGE_Y + 18, canvas.width, canvas.height - BRIDGE_Y);

    ctx.fillStyle = "rgba(122, 161, 255, 0.2)";
    ctx.fillRect(0, BRIDGE_Y - 10, GAP_START, 34);
    ctx.fillRect(GAP_END, BRIDGE_Y - 10, canvas.width - GAP_END, 34);

    ctx.fillStyle = "rgba(180, 214, 255, 0.08)";
    for (let i = 0; i < 7; i += 1) {
      const x = 25 + i * 95;
      ctx.fillRect(x, BRIDGE_Y + 24, 42, 140);
    }
  }

  function drawObjects() {
    const phase = getPhase();
    for (const object of phase.objects) {
      const isHazard = object.kind === "hazard";
      const grad = ctx.createLinearGradient(object.x, object.y, object.x, object.y + object.h);
      if (isHazard) {
        grad.addColorStop(0, "#5d2739");
        grad.addColorStop(1, "#2e1120");
      } else {
        grad.addColorStop(0, "#334a7f");
        grad.addColorStop(1, "#182746");
      }
      ctx.fillStyle = grad;
      ctx.fillRect(object.x, object.y, object.w, object.h);

      ctx.fillStyle = "rgba(240, 248, 255, 0.2)";
      ctx.fillRect(object.x + 6, object.y + 8, Math.max(6, object.w * 0.15), object.h - 18);
    }
  }

  function drawProjectedShadows() {
    if (!state.projected) return;
    for (const item of state.projected) {
      ctx.beginPath();
      ctx.moveTo(item.polygon[0].x, item.polygon[0].y);
      for (let i = 1; i < item.polygon.length; i += 1) {
        ctx.lineTo(item.polygon[i].x, item.polygon[i].y);
      }
      ctx.closePath();
      if (item.kind === "hazard") {
        ctx.fillStyle = "rgba(255, 79, 116, 0.26)";
      } else {
        ctx.fillStyle = "rgba(143, 206, 255, 0.23)";
      }
      ctx.fill();
    }

    ctx.lineWidth = 9;
    ctx.lineCap = "round";

    for (const [s, e] of state.segments) {
      ctx.strokeStyle = "rgba(117, 210, 255, 0.92)";
      ctx.shadowColor = "rgba(139, 227, 255, 0.52)";
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.moveTo(s, BRIDGE_Y + 2);
      ctx.lineTo(e, BRIDGE_Y + 2);
      ctx.stroke();
    }

    for (const [s, e] of state.hazardSegments) {
      ctx.strokeStyle = "rgba(255, 89, 128, 0.95)";
      ctx.shadowColor = "rgba(255, 92, 130, 0.4)";
      ctx.shadowBlur = 8;
      ctx.beginPath();
      ctx.moveTo(s, BRIDGE_Y + 2);
      ctx.lineTo(e, BRIDGE_Y + 2);
      ctx.stroke();
    }

    ctx.shadowBlur = 0;
  }

  function drawGoal() {
    const phase = getPhase();
    ctx.fillStyle = "rgba(255, 214, 117, 0.16)";
    ctx.beginPath();
    ctx.arc(phase.goalX, BRIDGE_Y - 26, 24, 0, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 224, 153, 0.72)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(phase.goalX, BRIDGE_Y - 52);
    ctx.lineTo(phase.goalX, BRIDGE_Y - 12);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(phase.goalX, BRIDGE_Y - 57, 8, 0, Math.PI * 2);
    ctx.fillStyle = "#ffe2a8";
    ctx.fill();
  }

  function drawPlayer() {
    const walk = Math.sin(performance.now() * 0.012) * 2.2;
    ctx.fillStyle = "#f6d5aa";
    ctx.beginPath();
    ctx.arc(state.playerX, BRIDGE_Y - 34 + walk * 0.2, 13, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#1c2a52";
    ctx.fillRect(state.playerX - 10, BRIDGE_Y - 24, 20, 26);
    ctx.fillStyle = "#142041";
    ctx.fillRect(state.playerX - 8, BRIDGE_Y + 2, 6, 14);
    ctx.fillRect(state.playerX + 2, BRIDGE_Y + 2, 6, 14);
  }

  function drawLantern() {
    const phase = getPhase();
    const source = phase.lightSources[state.activeLight];
    const pivot = getLightPivot(source);
    const light = getActiveLightPoint();

    ctx.strokeStyle = "rgba(255, 186, 98, 0.55)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(pivot.x, pivot.y);
    ctx.lineTo(light.x, light.y);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(light.x, light.y, 26, 0, Math.PI * 2);
    const grad = ctx.createRadialGradient(light.x, light.y, 2, light.x, light.y, 30);
    grad.addColorStop(0, "rgba(255, 234, 180, 0.95)");
    grad.addColorStop(1, "rgba(255, 170, 72, 0.24)");
    ctx.fillStyle = grad;
    ctx.fill();

    ctx.strokeStyle = "rgba(255, 226, 179, 0.65)";
    ctx.lineWidth = 2;
    ctx.stroke();

    if (phase.switchableLight) {
      ctx.font = "22px Trebuchet MS";
      ctx.fillStyle = "rgba(240, 245, 255, 0.88)";
      ctx.textAlign = "center";
      ctx.fillText("toque na luz para alternar fonte", canvas.width / 2, 118);
    }
  }

  function drawFog() {
    const t = performance.now() * 0.0002;
    for (let i = 0; i < 4; i += 1) {
      const y = 250 + i * 170 + Math.sin(t * (i + 1) * 9.5) * 11;
      const grad = ctx.createLinearGradient(0, y, canvas.width, y + 34);
      grad.addColorStop(0, "rgba(170, 198, 255, 0)");
      grad.addColorStop(0.5, "rgba(170, 198, 255, 0.08)");
      grad.addColorStop(1, "rgba(170, 198, 255, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, y, canvas.width, 36);
    }
  }

  function drawHint() {
    if (!state.message || performance.now() > state.messageUntil) return;
    const w = 390;
    const h = 52;
    const x = (canvas.width - w) / 2;
    const y = canvas.height - 155;
    ctx.fillStyle = "rgba(6, 11, 25, 0.8)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = "rgba(168, 193, 252, 0.44)";
    ctx.strokeRect(x, y, w, h);
    ctx.fillStyle = "#ecf2ff";
    ctx.font = "24px Trebuchet MS";
    ctx.textAlign = "center";
    ctx.fillText(state.message, canvas.width / 2, y + 34);
  }

  function render() {
    drawBackground();
    drawFog();
    drawProjectedShadows();
    drawObjects();
    drawGoal();
    drawPlayer();
    drawLantern();
    drawHint();
  }

  function loop(now) {
    if (!state.running || state.paused) return;
    const dt = Math.min(1.6, (now - lastTime) / 16.6667);
    lastTime = now;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  function startOrAdvance() {
    ensureAudio();
    if (state.won) {
      state.won = false;
      nextPhaseOrEnd();
      return;
    }
    overlay.classList.add("hidden");
    state.running = true;
    state.paused = false;
    lastTime = performance.now();
    requestAnimationFrame(loop);
  }

  function pauseOrResume() {
    if (!state.running && overlay.classList.contains("hidden")) {
      state.running = true;
      state.paused = false;
      pauseBtn.textContent = "Pausar";
      lastTime = performance.now();
      requestAnimationFrame(loop);
      return;
    }

    if (state.paused) {
      state.paused = false;
      pauseBtn.textContent = "Pausar";
      lastTime = performance.now();
      requestAnimationFrame(loop);
      return;
    }

    if (!overlay.classList.contains("hidden")) return;
    state.paused = true;
    pauseBtn.textContent = "Retomar";
  }

  function restartPhase() {
    resetPhase(false);
    overlay.classList.add("hidden");
    state.running = true;
    lastTime = performance.now();
    playSfx("error");
    requestAnimationFrame(loop);
  }

  function resetSave() {
    localStorage.removeItem(STORAGE_KEY);
    state.unlocked = 0;
    state.phaseIndex = 0;
    resetPhase(true);
  }

  startBtn.addEventListener("click", startOrAdvance);
  pauseBtn.addEventListener("click", pauseOrResume);
  restartBtn.addEventListener("click", restartPhase);
  resetSaveBtn.addEventListener("click", resetSave);

  canvas.addEventListener("pointerdown", handlePointerDown);
  canvas.addEventListener("pointermove", handlePointerMove);
  canvas.addEventListener("pointerup", handlePointerUp);
  canvas.addEventListener("pointercancel", handlePointerUp);

  loadSave();
  resetPhase(true);
  updateBridgeGeometry();
  render();

  if ("serviceWorker" in navigator) {
    navigator.serviceWorker.register("./sw.js").catch(() => {
      // noop
    });
  }
})();
