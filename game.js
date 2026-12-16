/* ============================================================
   NEON SURVIVOR — jeu de survie 2D en JavaScript vanilla
   Logique et rendu. Les cartes, les skins et les sons sont dans
   biomes.js, skins.js et audio.js. Aucun asset externe.
   ============================================================ */
(() => {
  "use strict";

  // ---------- DOM ----------
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d", { alpha: false });
  const el = {
    hud: document.getElementById("hud"),
    hpFill: document.getElementById("hp-fill"),
    hpText: document.getElementById("hp-text"),
    xpFill: document.getElementById("xp-fill"),
    xpText: document.getElementById("xp-text"),
    time: document.getElementById("stat-time"),
    level: document.getElementById("stat-level"),
    kills: document.getElementById("stat-kills"),
    bossHud: document.getElementById("boss-hud"),
    bossFill: document.getElementById("boss-fill"),
    bossLabel: document.querySelector("#boss-hud .boss-label"),
    bossHpText: document.getElementById("boss-hp-text"),
    coinText: document.getElementById("coin-hud"),
    minimap: document.getElementById("minimap"),
    screenStart: document.getElementById("screen-start"),
    screenPause: document.getElementById("screen-pause"),
    screenSettings: document.getElementById("screen-settings"),
    screenShop: document.getElementById("screen-shop"),
    screenLevel: document.getElementById("screen-levelup"),
    screenVictory: document.getElementById("screen-victory"),
    screenOver: document.getElementById("screen-over"),
    upgrades: document.getElementById("upgrades"),
    levelupSub: document.getElementById("levelup-sub"),
    overTime: document.getElementById("over-time"),
    overLevel: document.getElementById("over-level"),
    overKills: document.getElementById("over-kills"),
    overCoins: document.getElementById("over-coins"),
    overBest: document.getElementById("over-best"),
    victorySub: document.getElementById("victory-sub"),
    victoryTime: document.getElementById("victory-time"),
    victoryLevel: document.getElementById("victory-level"),
    victoryKills: document.getElementById("victory-kills"),
    victoryCoins: document.getElementById("victory-coins"),
    victoryNext: document.getElementById("victory-next"),
    btnVictoryContinue: document.getElementById("btn-victory-continue"),
    btnVictoryQuit: document.getElementById("btn-victory-quit"),
    bestStart: document.getElementById("best-start"),
    walletStart: document.getElementById("wallet-start"),
    btnStart: document.getElementById("btn-start"),
    btnStartLabel: document.getElementById("btn-start-label"),
    playSub: document.getElementById("play-sub"),
    btnNewRun: document.getElementById("btn-new-run"),
    shopCoins: document.getElementById("shop-coins"),
    shopItems: document.getElementById("shop-items"),
    btnShop: document.getElementById("btn-shop"),
    btnShopOver: document.getElementById("btn-shop-over"),
    btnShopBack: document.getElementById("btn-shop-back"),
    screenBestia: document.getElementById("screen-bestia"),
    bestiaItems: document.getElementById("bestia-items"),
    btnBestia: document.getElementById("btn-bestia"),
    btnBestiaPause: document.getElementById("btn-bestia-pause"),
    btnBestiaBack: document.getElementById("btn-bestia-back"),
    bestiaSub: document.getElementById("bestia-sub"),
    menuRival: document.getElementById("menu-rival"),
    menuRivalName: document.getElementById("menu-rival-name"),
    menuRivalRole: document.getElementById("menu-rival-role"),
    menuRivalDesc: document.getElementById("menu-rival-desc"),
    menuRivalDots: document.getElementById("menu-rival-dots"),
    btnRivalPrev: document.getElementById("btn-rival-prev"),
    btnRivalNext: document.getElementById("btn-rival-next"),
    controls: document.getElementById("controls-list"),
    pauseHint: document.getElementById("pause-hint"),
    touchUI: document.getElementById("touch-ui"),
    btnPause: document.getElementById("btn-pause"),
    joyMove: document.getElementById("joy-move"),
    joyAim: document.getElementById("joy-aim"),
    banner: document.getElementById("banner"),
    btnSettings: document.getElementById("btn-settings"),
    btnSettingsPause: document.getElementById("btn-settings-pause"),
    btnSettingsBack: document.getElementById("btn-settings-back"),
    btnFsStart: document.getElementById("btn-fs-start"),
    btnFsPause: document.getElementById("btn-fs-pause"),
    btnFsGame: document.getElementById("btn-fs-game"),
    btnPauseHud: document.getElementById("btn-pause-hud"),
    btnPauseLevel: document.getElementById("btn-pause-level"),
    btnPauseVictory: document.getElementById("btn-pause-victory"),
    setMusic: document.getElementById("set-music"),
    setMusicVal: document.getElementById("set-music-val"),
    setSfx: document.getElementById("set-sfx"),
    setSfxVal: document.getElementById("set-sfx-val"),
    btnRotateGo: document.getElementById("btn-rotate-go"),
    btnRotateSkip: document.getElementById("btn-rotate-skip"),
  };

  const audio = window.NeonAudio;
  const Biomes = window.NeonBiomes;
  const Skins = window.NeonSkins;

  // ---------- Tactile (téléphones et tablettes) ----------
  // Uniquement sur un appareil sans souris : sur PC (même avec écran tactile),
  // on garde le clavier et la souris, sans joystick ni écran de rotation.
  const touchMode = window.matchMedia("(pointer: coarse)").matches &&
    window.matchMedia("(hover: none)").matches;

  if (touchMode) {
    document.body.classList.add("touch");
    el.controls.innerHTML =
      "<li><b>Joystick gauche</b> pour se déplacer</li>" +
      "<li><b>Joystick droit</b> pour viser</li>" +
      "<li>Vos armes tirent <b>automatiquement</b></li>" +
      "<li>À chaque niveau : choisissez <b>1 amélioration</b></li>";
    el.pauseHint.textContent = "Touchez REPRENDRE pour continuer · Quitter sauvegarde la partie.";
  }

  // ---------- Réglages ----------
  const BEST_KEY = "neonSurvivor.best";
  const RUN_KEY = "neonSurvivor.run";
  const DISCOVERED_KEY = "neonSurvivor.bestiary";
  const TAU = Math.PI * 2;
  const MAX_ENEMIES = 320;
  const MAX_SHOOTERS = 4; // limite les Cracheurs vivants en même temps
  const MAX_PARTICLES = 400;
  const LEVELS_PER_ZONE = 10; // un thème (une map) reste pendant 10 niveaux
  const MINI_BOSS_LEVEL = 5;  // mini-boss au niveau 5 de chaque map
  const BIG_BOSS_LEVEL = 10;  // gros boss au niveau 10 de chaque map
  const MAP_W = 2200; // carte finie, plus petite qu'avant
  const MAP_H = 2200;

  const COLORS = {
    enemy: "#ff3b7b",
    enemyFast: "#ffb02e",
    enemyTank: "#b44dff",
    enemyShooter: "#39ff88",
    enemySplitter: "#ffd23f",
    boss: "#ff2bd6",
    bossMini: "#8f6bff",
    bullet: "#7df9ff",
  };

  // Ennemis : les nouveaux mobs se débloquent en montant de niveau.
  // Les statistiques affichées sont les valeurs de base (elles montent avec la partie).
  const ENEMY_TYPES = {
    basic: {
      name: "RAMPEUR", role: "Corps à corps", unlock: 1,
      desc: "Le voyou de base en sweat magenta. Il fonce droit sur vous et frappe au contact.",
      r: 15, hp: 4, dmg: 6, speed: 64, xp: 2, color: COLORS.enemy,
    },
    fast: {
      name: "DARDEUR", role: "Rapide", unlock: 3,
      desc: "Sprinteur en survêtement orange. Très rapide, mais fragile.",
      r: 11, hp: 3, dmg: 5, speed: 122, xp: 2, color: COLORS.enemyFast,
    },
    tank: {
      name: "BRUTE", role: "Tank", unlock: 6,
      desc: "Colosse en armure violette. Lent, très résistant et douloureux.",
      r: 23, hp: 18, dmg: 10, speed: 46, xp: 5, color: COLORS.enemyTank,
    },
    shooter: {
      name: "CRACHEUR", role: "Distance", unlock: 8,
      desc: "Combinaison verte et masque à gaz. Il garde ses distances et crache des projectiles d'acide.",
      r: 16, hp: 7, dmg: 5, speed: 58, xp: 4, color: COLORS.enemyShooter,
    },
    splitter: {
      name: "DIVISEUR", role: "Diviseur", unlock: 12,
      desc: "Gelée verte visqueuse. En mourant, elle se sépare en deux petites gelées rapides.",
      r: 20, hp: 10, dmg: 7, speed: 55, xp: 3, color: COLORS.enemySplitter,
    },
  };

  // Mini-boss (niveau 5) et gros boss (niveau 10). Leur force monte avec la durée de la partie.
  const BOSS_INFO = {
    mini: {
      name: "MINI-BOSS", role: "Mini-boss", unlock: MINI_BOSS_LEVEL,
      desc: "Roi violet à la couronne cyan. Moins fort que le gros boss, mais déjà coriace.",
      hp: 95, dmg: 10, speed: 74, xp: 12, r: 32, color: COLORS.bossMini,
    },
    big: {
      name: "GROS BOSS", role: "Gros boss", unlock: BIG_BOSS_LEVEL,
      desc: "Le Roi pourpre et or. Sa défaite annonce la fin de la map : tuez le dernier ennemi pour changer de thème.",
      hp: 280, dmg: 16, speed: 54, xp: 28, r: 48, color: COLORS.boss,
    },
  };

  // ---------- Canvas et redimensionnement ----------
  let W = 0, H = 0, DPR = 1, viewScale = 1, vignette = null;
  const view = { w: 1280, h: 720 }; // taille logique de la zone visible

  function resize() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = canvas.clientWidth || window.innerWidth;
    H = canvas.clientHeight || window.innerHeight;
    canvas.width = Math.max(1, Math.round(W * DPR));
    canvas.height = Math.max(1, Math.round(H * DPR));

    if (!touchMode || W >= H) {
      // Paysage : sur téléphone, on zoome un peu pour que les personnages restent lisibles.
      // Sur PC, on reste toujours dans cette disposition horizontale, même en fenêtre haute.
      viewScale = Math.max(touchMode ? 0.8 : 0.5, Math.min(W / 1100, H / 720));
      view.w = W / viewScale;
      view.h = H / viewScale;
    } else {
      viewScale = Math.max(0.55, Math.min(W / 1100, H / 700));
      view.w = 780;
      view.h = H / viewScale;
    }
    vignette = makeVignette();
    resizeMinimap();
  }
  window.addEventListener("resize", () => {
    resize();
    checkRotate();
  });

  // ---------- Utilitaires ----------
  const rand = (a, b) => a + Math.random() * (b - a);
  const randInt = (a, b) => Math.floor(rand(a, b + 1));
  const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);
  const dist2 = (ax, ay, bx, by) => {
    const dx = ax - bx, dy = ay - by;
    return dx * dx + dy * dy;
  };

  // Carré de la distance entre un point (cx, cy) et un segment (a → b).
  // Sert aux collisions des projectiles : pas de tir qui traverse un ennemi
  // quand la cadence d'images baisse (téléphone lent).
  function segDist2(ax, ay, bx, by, cx, cy) {
    const abx = bx - ax, aby = by - ay;
    const l2 = abx * abx + aby * aby;
    let t = l2 > 0 ? ((cx - ax) * abx + (cy - ay) * aby) / l2 : 0;
    t = t < 0 ? 0 : t > 1 ? 1 : t;
    const px = ax + abx * t, py = ay + aby * t;
    return (cx - px) * (cx - px) + (cy - py) * (cy - py);
  }

  function shuffle(arr) {
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  // ---------- Sauvegarde du meilleur score ----------
  function loadBest() {
    try {
      const v = Number(localStorage.getItem(BEST_KEY));
      return Number.isFinite(v) && v > 0 ? v : 0;
    } catch (e) {
      return 0;
    }
  }

  function saveBest(sec) {
    try {
      localStorage.setItem(BEST_KEY, String(sec));
    } catch (e) {
      /* stockage indisponible : on ignore */
    }
  }

  let best = loadBest();
  el.bestStart.textContent = fmtTime(best);

  // ---------- Pièces, boutique de skins et progrès (sauvegardés) ----------
  const WALLET_KEY = "neonSurvivor.coins";
  const SKINS_KEY = "neonSurvivor.skins";
  const SKINS = [
    { id: "eclaireur", name: "ÉCLAIREUR", desc: "La tenue de base, blanche et cyan.", cost: 0 },
    { id: "monarque", name: "MONARQUE", desc: "Manteau pourpre et couronne dorée.", cost: 20 },
    { id: "cyber", name: "CYBER", desc: "Veste sombre et visière néon verte.", cost: 35 },
    { id: "flamme", name: "FLAMME", desc: "Veste de feu et bandeau doré.", cost: 50 },
  ];
  const ownedSkins = new Set(["eclaireur"]);
  let equippedSkin = "eclaireur";
  let wallet = 0;

  function loadProgress() {
    try {
      const w = Number(localStorage.getItem(WALLET_KEY));
      if (Number.isFinite(w) && w > 0) wallet = Math.floor(w);
      const raw = JSON.parse(localStorage.getItem(SKINS_KEY) || "{}");
      if (raw && typeof raw === "object") {
        if (Array.isArray(raw.owned)) {
          for (const s of SKINS) {
            if (s.cost === 0 || raw.owned.indexOf(s.id) !== -1) ownedSkins.add(s.id);
          }
        }
        if (typeof raw.equipped === "string" && ownedSkins.has(raw.equipped)) equippedSkin = raw.equipped;
      }
      // Ancienne boutique d'améliorations : on l'efface, ces bonus n'existent plus.
      localStorage.removeItem("neonSurvivor.shop");
    } catch (e) {
      /* stockage indisponible : on garde les valeurs par défaut */
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(WALLET_KEY, String(wallet));
      localStorage.setItem(SKINS_KEY, JSON.stringify({ owned: Array.from(ownedSkins), equipped: equippedSkin }));
    } catch (e) {
      /* stockage indisponible : on ignore */
    }
  }

  loadProgress();

  function updateCoinUi() {
    if (el.coinText) el.coinText.textContent = "◎ " + wallet;
    if (el.walletStart) el.walletStart.textContent = "◎ " + wallet;
    if (el.shopCoins) el.shopCoins.textContent = "◎ " + wallet;
  }

  function addCoins(n) {
    if (!n) return;
    wallet += n;
    game.coins += n;
    saveProgress();
    updateCoinUi();
  }

  // ---------- Entrées ----------
  const keys = new Set();
  const mouse = { x: 0, y: 0, active: false };

  const BLOCKED_KEYS = new Set([
    "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", "Escape",
    "KeyW", "KeyA", "KeyS", "KeyD", "KeyZ", "KeyQ",
  ]);

  window.addEventListener("keydown", (e) => {
    const ae = document.activeElement;
    const buttonFocused = !!ae && ae.tagName === "BUTTON";
    const menuState = state === "start" || state === "over" || state === "paused" || state === "levelup" || state === "victory" || state === "settings" || state === "shop" || state === "bestia";
    // Sur un menu, Entrée/Espace doivent pouvoir activer le bouton qui a le focus.
    if (BLOCKED_KEYS.has(e.code) && !(buttonFocused && menuState)) e.preventDefault();
    keys.add(e.code);

    if (e.code === "Escape") {
      if (state === "playing" || state === "levelup" || state === "victory") setPause(true);
      else if (state === "paused") setPause(false);
      else if (state === "settings") closeSettings();
      else if (state === "shop") closeShop();
      else if (state === "bestia") closeBestiary();
      return;
    }
    if (state === "levelup") {
      if (e.repeat) return;
      // e.code gère aussi les touches 1/2/3 des claviers AZERTY (où e.key vaut "&", "é", ...).
      let choice = -1;
      if (e.code === "Digit1" || e.code === "Numpad1") choice = 0;
      else if (e.code === "Digit2" || e.code === "Numpad2") choice = 1;
      else if (e.code === "Digit3" || e.code === "Numpad3") choice = 2;
      else {
        const n = Number(e.key);
        if (n >= 1 && n <= 3) choice = n - 1;
      }
      if (choice >= 0) chooseUpgrade(choice);
      return;
    }
    if ((state === "start" || state === "over") &&
        (e.code === "Enter" || e.code === "Space")) {
      if (e.repeat) return;
      // Si un bouton du menu a le focus (Tab), on le laisse réagir à Entrée/Espace.
      if (buttonFocused) return;
      e.preventDefault();
      startGame();
    }
  });

  window.addEventListener("keyup", (e) => keys.delete(e.code));
  window.addEventListener("blur", () => {
    keys.clear();
    resetJoysticks();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden) return;
    resetJoysticks();
    saveCurrentRun();
  });
  window.addEventListener("pagehide", saveCurrentRun);

  // Joysticks virtuels : gauche = déplacement, droit = visée.
  const joy = {
    move: { x: 0, y: 0, len: 0, reset: null },
    aim: { x: 0, y: 0, len: 0, reset: null },
  };

  function setupJoystick(j, base) {
    const knob = base.querySelector(".joy-knob");
    let pointerId = null;

    const update = (e) => {
      const r = base.getBoundingClientRect();
      const max = r.width * 0.28;
      let dx = e.clientX - (r.left + r.width / 2);
      let dy = e.clientY - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy);
      if (d > max) {
        dx = (dx / d) * max;
        dy = (dy / d) * max;
      }
      j.x = dx / max;
      j.y = dy / max;
      j.len = Math.min(1, d / max);
      knob.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
    };

    const end = () => {
      pointerId = null;
      j.x = 0; j.y = 0; j.len = 0;
      knob.style.transform = "";
      base.classList.remove("active");
    };
    j.reset = end;

    base.addEventListener("pointerdown", (e) => {
      if (pointerId !== null || state !== "playing") return;
      e.preventDefault();
      pointerId = e.pointerId;
      if (base.setPointerCapture) {
        try { base.setPointerCapture(pointerId); } catch (err) { /* pointeur simulé */ }
      }
      base.classList.add("active");
      update(e);
    });
    base.addEventListener("pointermove", (e) => {
      if (e.pointerId !== pointerId) return;
      e.preventDefault();
      update(e);
    });
    const release = (e) => {
      if (e.pointerId === pointerId) end();
    };
    base.addEventListener("pointerup", release);
    base.addEventListener("pointercancel", release);
    base.addEventListener("lostpointercapture", release);
  }

  function resetJoysticks() {
    if (joy.move.reset) joy.move.reset();
    if (joy.aim.reset) joy.aim.reset();
  }

  if (touchMode) {
    setupJoystick(joy.move, el.joyMove);
    setupJoystick(joy.aim, el.joyAim);
  }

  canvas.addEventListener("mousemove", (e) => {
    const r = canvas.getBoundingClientRect();
    mouse.x = (e.clientX - r.left) * (W / r.width);
    mouse.y = (e.clientY - r.top) * (H / r.height);
    mouse.active = true;
  });
  canvas.addEventListener("mouseleave", () => {
    mouse.active = false;
  });

  // ---------- Boutons et écrans ----------
  el.btnStart.addEventListener("click", startGame);
  document.getElementById("btn-restart").addEventListener("click", startNewGame);
  el.btnNewRun.addEventListener("click", newRunFromMenu);
  document.getElementById("btn-resume").addEventListener("click", () => setPause(false));
  document.getElementById("btn-quit").addEventListener("click", quitRunToMenu);
  document.getElementById("btn-menu").addEventListener("click", goToStart);
  el.btnVictoryContinue.addEventListener("click", continueFromVictory);
  el.btnVictoryQuit.addEventListener("click", quitVictoryToMenu);
  el.btnPause.addEventListener("click", () => setPause(true));
  el.btnPauseHud.addEventListener("click", () => setPause(true));
  el.btnPauseLevel.addEventListener("click", () => setPause(true));
  el.btnPauseVictory.addEventListener("click", () => setPause(true));
  el.btnSettings.addEventListener("click", () => openSettings("start"));
  el.btnSettingsPause.addEventListener("click", () => openSettings("pause"));
  el.btnSettingsBack.addEventListener("click", closeSettings);
  el.btnShop.addEventListener("click", () => openShop("start"));
  el.btnShopOver.addEventListener("click", () => openShop("over"));
  el.btnShopBack.addEventListener("click", closeShop);
  el.btnBestia.addEventListener("click", () => openBestiary("start"));
  el.btnBestiaPause.addEventListener("click", () => openBestiary("pause"));
  el.btnBestiaBack.addEventListener("click", closeBestiary);
  el.btnRivalPrev.addEventListener("click", () => shiftRival(-1));
  el.btnRivalNext.addEventListener("click", () => shiftRival(1));
  el.btnRotateSkip.addEventListener("click", () => {
    document.body.classList.add("allow-portrait");
    audio.sfx("click");
  });
  el.btnRotateGo.addEventListener("click", () => enterFullscreenLandscape());
  [el.btnFsStart, el.btnFsPause, el.btnFsGame].forEach((b) => {
    b.addEventListener("click", () => toggleFullscreen());
  });
  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest && e.target.closest(".btn, .link-btn, .cr-play, .cr-side, .cr-rival-head, .cr-arrow")) audio.sfx("click");
  });

  // ---------- Plein écran ----------
  const fsEl = document.documentElement;
  const fsSupported = !!(fsEl.requestFullscreen || fsEl.webkitRequestFullscreen);

  function isFullscreen() {
    return !!(document.fullscreenElement || document.webkitFullscreenElement);
  }

  function lockLandscape() {
    // Sur téléphone, le plein écran permet de verrouiller le mode horizontal.
    if (!touchMode || !screen.orientation || !screen.orientation.lock) return;
    try { screen.orientation.lock("landscape").catch(() => {}); } catch (err) { /* refusé */ }
  }

  function requestFullscreen() {
    try {
      const req = fsEl.requestFullscreen || fsEl.webkitRequestFullscreen;
      if (!req) return;
      const res = req.call(fsEl);
      if (res && res.then) res.then(lockLandscape).catch(() => {});
      else lockLandscape();
    } catch (err) {
      /* plein écran refusé par le navigateur */
    }
  }

  function exitFullscreen() {
    try {
      const exit = document.exitFullscreen || document.webkitExitFullscreen;
      if (exit) {
        const res = exit.call(document);
        if (res && res.catch) res.catch(() => {});
      }
    } catch (err) {
      /* sortie refusée par le navigateur */
    }
    if (touchMode && screen.orientation && screen.orientation.unlock) {
      try { screen.orientation.unlock(); } catch (err) { /* rien */ }
    }
  }

  // Le bouton « PASSER EN HORIZONTAL » entre en plein écran, mais n'en sort jamais.
  function enterFullscreenLandscape() {
    if (isFullscreen()) lockLandscape();
    else requestFullscreen();
  }

  function toggleFullscreen() {
    if (isFullscreen()) exitFullscreen();
    else requestFullscreen();
  }

  function updateFsUi() {
    const on = isFullscreen();
    document.querySelectorAll(".fs-btn").forEach((b) => {
      b.textContent = on ? "QUITTER PLEIN ÉCRAN" : "PLEIN ÉCRAN";
    });
    el.btnFsGame.classList.toggle("active", on);
    el.btnFsGame.setAttribute("aria-label", on ? "Quitter le plein écran" : "Plein écran");
    el.btnFsGame.title = on ? "Quitter le plein écran" : "Plein écran";
  }
  document.addEventListener("fullscreenchange", updateFsUi);
  document.addEventListener("webkitfullscreenchange", updateFsUi);

  // ---------- Mode horizontal (téléphone en portrait) ----------
  function rotateBlocked() {
    if (!touchMode) return false;
    return window.matchMedia("(orientation: portrait)").matches &&
      !document.body.classList.contains("allow-portrait");
  }

  function checkRotate() {
    if (state === "playing" && rotateBlocked()) setPause(true);
  }

  // ---------- Paramètres (sons) ----------
  function syncSettingsUI() {
    const s = audio.getSettings();
    el.setMusic.value = String(s.music);
    el.setSfx.value = String(s.sfx);
    el.setMusicVal.textContent = s.music + " %";
    el.setSfxVal.textContent = s.sfx + " %";
  }

  el.setMusic.addEventListener("input", () => {
    audio.setVolume("music", el.setMusic.value);
    el.setMusicVal.textContent = audio.getSettings().music + " %";
  });
  el.setSfx.addEventListener("input", () => {
    audio.setVolume("sfx", el.setSfx.value);
    el.setSfxVal.textContent = audio.getSettings().sfx + " %";
  });
  el.setSfx.addEventListener("change", () => audio.sfx("kill"));

  // ---------- Bannière ----------
  let bannerTimer = 0;
  function showBanner(text, kind) {
    if (!el.banner) return;
    el.banner.textContent = text || "";
    el.banner.className = "banner show" + (kind ? " " + kind : "");
    clearTimeout(bannerTimer);
    bannerTimer = setTimeout(() => {
      el.banner.classList.remove("show");
    }, 2200);
  }

  // ---------- État du jeu ----------
  let state = "start"; // start | playing | paused | levelup | victory | settings | shop | bestia | over
  let settingsFrom = "start";
  let hudTimer = 0;
  let pauseFrom = "playing"; // écran d'où vient la pause : playing | levelup | victory
  let victoryInfo = null;    // statistiques de la carte terminée
  let savedRun = null;       // partie sauvegardée (reprise depuis le menu)
  let autoSaveTimer = 0;
  const game = makeGame();

  function makeGame() {
    return {
      time: 0,
      lastTime: 0,
      kills: 0,
      level: 1,
      xp: 0,
      xpNext: 18,
      pendingLevels: 0,
      spawnTimer: 1.1,
      nextBossLevel: MINI_BOSS_LEVEL,
      nextBossKind: "mini",
      pendingBosses: [],
      bossNotice: "",
      zone: 0,
      zoneClear: false, // gros boss vaincu : on attend la mort de tous les ennemis
      clearTimer: 0,
      bossCount: 0,
      coins: 0,
      shake: 0,
      flash: 0,
      player: null,
      enemies: [],
      bullets: [],
      ebullets: [],
      floaters: [],
      particles: [],
      rings: [],
      blasts: [], // explosions en chaîne de la « BOMBE DE MORT »
      pickups: [],
      offers: [],
    };
  }

  // Améliorations : les premières sont simples, puis viennent les pouvoirs « cheat ».
  const UPGRADES = [
    {
      id: "speed", name: "VITESSE", icon: "»", max: 6,
      desc: "+10% de vitesse de déplacement",
      apply: (p) => { p.speed *= 1.1; },
    },
    {
      id: "damage", name: "DÉGÂTS", icon: "✶", max: 10,
      desc: "+1 dégât par projectile",
      apply: (p) => { p.damage += 1; },
    },
    {
      id: "cadence", name: "CADENCE", icon: "≫", max: 6,
      desc: "-12% de temps entre deux tirs",
      apply: (p) => { p.fireInterval = Math.max(0.08, p.fireInterval * 0.88); },
    },
    {
      id: "hp", name: "VIE MAX", icon: "♥", max: 6,
      desc: "+20 vie maximale, et soins immédiats",
      apply: (p) => { p.maxHp += 20; p.hp = Math.min(p.maxHp, p.hp + 20); },
    },
    {
      id: "shots", name: "TIR MULTIPLE", icon: "※", max: 4,
      desc: "+1 projectile par tir",
      apply: (p) => { p.shots += 1; },
    },
    {
      id: "cannon", name: "CANON EN PLUS", icon: "◎", max: 4,
      desc: "Un canon orbite autour de vous et tire tout seul",
      apply: (p) => { p.cannons += 1; },
    },
    {
      id: "aoe", name: "DÉGÂTS DE ZONE", icon: "✸", max: 4,
      desc: "Vos projectiles explosent et blessent autour de l'impact",
      apply: (p) => { p.aoe += 1; },
    },
    {
      id: "leech", name: "VOL DE VIE", icon: "✚", max: 3,
      desc: "+1 vie rendue pour chaque ennemi éliminé",
      apply: (p) => { p.lifesteal += 1; },
    },
    {
      id: "regen", name: "RÉGÉNÉRATION", icon: "♻", max: 3,
      desc: "+0,6 vie par seconde",
      apply: (p) => { p.regen += 0.6; },
    },
    {
      id: "thorns", name: "ÉPINES", icon: "✹", max: 3,
      desc: "Renvoie 5 dégâts à l'ennemi qui vous touche",
      apply: (p) => { p.thorns += 5; },
    },
    {
      id: "bomb", name: "BOMBE DE MORT", icon: "✺", max: 3,
      desc: "Les ennemis explosent en mourant et blessent leurs voisins",
      apply: (p) => { p.bomb += 1; },
    },
  ];

  function makePlayer() {
    return {
      x: MAP_W / 2, y: MAP_H / 2,
      r: 15,
      skin: equippedSkin,
      speed: 230,
      hp: 100,
      maxHp: 100,
      damage: 3,
      fireInterval: 0.4,
      fireTimer: 0,
      shots: 1,
      range: 470,
      bulletSpeed: 650,
      invuln: 0,
      aim: 0,
      bob: 0,
      cannons: 0,
      cannonAngle: 0,
      cannonsReady: [],
      cannonAim: [],
      aoe: 0,
      lifesteal: 0,
      regen: 0,
      thorns: 0,
      bomb: 0,
      muzzle: 0,
      up: { speed: 0, damage: 0, cadence: 0, hp: 0, shots: 0, cannon: 0, aoe: 0, leech: 0, regen: 0, thorns: 0, bomb: 0 },
    };
  }

  // Le thème reste le même pendant 10 niveaux : il ne change qu'après le gros boss
  // et la mort de tous les ennemis de la map.
  function biomeFor() {
    return Biomes.get(game.zone);
  }

  // ---------- Cycle de vie ----------
  function showScreen(name) {
    el.screenStart.classList.toggle("hidden", name !== "start");
    el.screenPause.classList.toggle("hidden", name !== "pause");
    el.screenSettings.classList.toggle("hidden", name !== "settings");
    el.screenShop.classList.toggle("hidden", name !== "shop");
    el.screenBestia.classList.toggle("hidden", name !== "bestia");
    el.screenLevel.classList.toggle("hidden", name !== "levelup");
    el.screenVictory.classList.toggle("hidden", name !== "victory");
    el.screenOver.classList.toggle("hidden", name !== "over");
    el.hud.classList.toggle("hidden", name === "start" || name === "settings" || name === "shop" || name === "bestia");
    if (typeof resizeMinimap === "function") resizeMinimap();
    if (name === "start") {
      rivalAt = 0;
      updateRivalUi();
    }
    if (touchMode) {
      el.touchUI.classList.toggle("hidden", name !== null);
      if (name !== null) resetJoysticks();
    }
  }

  function resetGame() {
    Object.assign(game, makeGame());
    game.player = makePlayer();
    game.lastTime = performance.now();
  }

  // ---------- Reprise de partie : la partie en cours est sauvegardée ----------
  function num(v, def) {
    const n = Number(v);
    return Number.isFinite(n) ? n : def;
  }

  function readSavedRun() {
    try {
      const raw = JSON.parse(localStorage.getItem(RUN_KEY) || "null");
      if (!raw || raw.v !== 1 || !raw.game || !raw.game.player) return null;
      if (!Number.isFinite(Number(raw.game.time)) || raw.game.time < 0) return null;
      return raw;
    } catch (e) {
      return null;
    }
  }

  function pickEnemy(e) {
    return {
      type: e.type, boss: !!e.boss, bossKind: e.bossKind, num: e.num, small: !!e.small,
      x: e.x, y: e.y, r: e.r, hp: e.hp, maxHp: e.maxHp, dmg: e.dmg, speed: e.speed, xp: e.xp,
      color: e.color, shootTimer: e.shootTimer || 0, flash: 0, wob: e.wob || 0, kbX: 0, kbY: 0,
    };
  }

  function snapshotGame() {
    const g = game;
    return {
      time: g.time, kills: g.kills, level: g.level, xp: g.xp, xpNext: g.xpNext,
      pendingLevels: g.pendingLevels, spawnTimer: g.spawnTimer,
      nextBossLevel: g.nextBossLevel, nextBossKind: g.nextBossKind,
      pendingBosses: g.pendingBosses.slice(), bossNotice: g.bossNotice,
      zone: g.zone, zoneClear: g.zoneClear, clearTimer: g.clearTimer, bossCount: g.bossCount, coins: g.coins,
      player: g.player,
      enemies: g.enemies.filter((e) => !e.dead).map(pickEnemy),
      pickups: g.pickups.map((c) => ({ x: c.x, y: c.y, vx: c.vx, vy: c.vy, age: c.age, spin: c.spin, value: c.value })),
    };
  }

  function saveRun(screen, extra) {
    if (!game.player) return;
    const scr = screen || "playing";
    const data = { v: 1, savedAt: Date.now(), screen: scr, game: snapshotGame() };
    if (scr === "levelup") {
      const ex = extra || {};
      const offers = ex.offers || game.offers;
      data.offers = offers.map((u) => (typeof u === "string" ? u : u.id));
      data.levelupSub = ex.sub || el.levelupSub.textContent;
    } else if (scr === "victory") {
      data.victory = extra || victoryInfo || victoryFromGame();
    }
    savedRun = data;
    try {
      localStorage.setItem(RUN_KEY, JSON.stringify(data));
    } catch (e) {
      /* stockage indisponible : la reprise reste possible dans cet onglet */
    }
    updatePlayButton();
  }

  function clearRun() {
    savedRun = null;
    try { localStorage.removeItem(RUN_KEY); } catch (e) { /* rien */ }
    updatePlayButton();
  }

  function levelupExtra() {
    return { offers: game.offers, sub: el.levelupSub.textContent };
  }

  function saveCurrentRun() {
    if (state === "playing") saveRun("playing");
    else if (state === "levelup") saveRun("levelup", levelupExtra());
    else if (state === "victory") saveRun("victory", victoryInfo || victoryFromGame());
  }

  function restoreGame(d) {
    if (!d || typeof d !== "object" || !d.player) return false;
    const fresh = makeGame();
    fresh.time = Math.max(0, num(d.time, 0));
    fresh.kills = Math.max(0, Math.floor(num(d.kills, 0)));
    fresh.level = Math.max(1, Math.floor(num(d.level, 1)));
    fresh.xp = Math.max(0, num(d.xp, 0));
    fresh.xpNext = Math.max(1, num(d.xpNext, 18));
    fresh.pendingLevels = Math.max(0, Math.floor(num(d.pendingLevels, 0)));
    fresh.spawnTimer = Math.max(0, num(d.spawnTimer, 1));
    fresh.nextBossLevel = Math.max(1, Math.floor(num(d.nextBossLevel, MINI_BOSS_LEVEL)));
    fresh.nextBossKind = d.nextBossKind === "big" ? "big" : "mini";
    fresh.pendingBosses = Array.isArray(d.pendingBosses) ? d.pendingBosses.filter((k) => k === "mini" || k === "big") : [];
    fresh.bossNotice = d.bossNotice === "mini" || d.bossNotice === "big" ? d.bossNotice : "";
    fresh.zone = Math.max(0, Math.floor(num(d.zone, 0)));
    fresh.zoneClear = !!d.zoneClear;
    fresh.clearTimer = Math.max(0, num(d.clearTimer, 0));
    fresh.bossCount = Math.max(0, Math.floor(num(d.bossCount, 0)));
    fresh.coins = Math.max(0, Math.floor(num(d.coins, 0)));

    const mp = makePlayer();
    const sp = d.player;
    const p = Object.assign(mp, sp);
    p.up = Object.assign(makePlayer().up, sp.up && typeof sp.up === "object" ? sp.up : {});
    p.x = clamp(num(sp.x, MAP_W / 2), 30, MAP_W - 30);
    p.y = clamp(num(sp.y, MAP_H / 2), 30, MAP_H - 30);
    p.r = 15;
    p.maxHp = Math.max(1, num(sp.maxHp, 100));
    p.hp = Math.max(1, Math.min(num(sp.hp, p.maxHp), p.maxHp));
    p.speed = Math.max(50, num(sp.speed, 230));
    p.damage = Math.max(1, num(sp.damage, 3));
    p.fireInterval = Math.max(0.05, num(sp.fireInterval, 0.4));
    p.shots = Math.max(1, Math.floor(num(sp.shots, 1)));
    p.cannons = Math.max(0, Math.floor(num(sp.cannons, 0)));
    p.aoe = Math.max(0, Math.floor(num(sp.aoe, 0)));
    p.lifesteal = Math.max(0, Math.floor(num(sp.lifesteal, 0)));
    p.regen = Math.max(0, num(sp.regen, 0));
    p.thorns = Math.max(0, num(sp.thorns, 0));
    p.bomb = Math.max(0, Math.floor(num(sp.bomb, 0)));
    p.invuln = Math.max(num(sp.invuln, 0), 0.9);
    p.aim = num(sp.aim, 0);
    p.bob = num(sp.bob, 0);
    p.muzzle = 0;
    p.fireTimer = 0.15;
    p.cannonsReady = [];
    p.cannonAim = [];
    p.skin = equippedSkin;
    fresh.player = p;

    fresh.enemies = Array.isArray(d.enemies) ? d.enemies.filter((e) =>
      e && Number.isFinite(Number(e.x)) && Number.isFinite(Number(e.y)) && Number.isFinite(Number(e.hp)) && Number(e.hp) > 0
    ).map((e) => {
      const isBoss = !!e.boss;
      const bk = e.bossKind === "big" ? "big" : "mini";
      const type = !isBoss && ENEMY_TYPES[e.type] ? e.type : (isBoss ? "boss" : "basic");
      const info = isBoss ? BOSS_INFO[bk] : ENEMY_TYPES[type];
      return {
        type, boss: isBoss, bossKind: isBoss ? bk : undefined,
        num: isBoss ? Math.max(1, Math.floor(num(e.num, 1))) : undefined,
        small: !!e.small,
        x: clamp(num(e.x, MAP_W / 2), 10, MAP_W - 10),
        y: clamp(num(e.y, MAP_H / 2), 10, MAP_H - 10),
        r: Math.max(6, num(e.r, info.r)),
        hp: Math.max(1, num(e.hp, 1)),
        maxHp: Math.max(1, num(e.maxHp, num(e.hp, 1))),
        dmg: Math.max(1, num(e.dmg, info.dmg)),
        speed: Math.max(10, num(e.speed, info.speed)),
        xp: Math.max(1, num(e.xp, info.xp)),
        color: typeof e.color === "string" ? e.color : info.color,
        shootTimer: Math.max(0, num(e.shootTimer, 0)),
        flash: 0, wob: num(e.wob, 0), kbX: 0, kbY: 0,
      };
    }) : [];
    fresh.pickups = Array.isArray(d.pickups) ? d.pickups.filter((c) => c && Number.isFinite(Number(c.x))).map((c) => ({
      x: num(c.x, MAP_W / 2), y: num(c.y, MAP_H / 2), vx: num(c.vx, 0), vy: num(c.vy, 0),
      age: Math.max(0, num(c.age, 1)), spin: num(c.spin, 0), value: Math.max(1, Math.floor(num(c.value, 1))),
    })) : [];
    Object.assign(game, fresh);
    return true;
  }

  function updatePlayButton() {
    if (!el.btnStartLabel) return;
    const has = !!savedRun;
    el.btnStart.classList.toggle("resume", has);
    el.btnStartLabel.textContent = has ? "REPRENDRE" : "COMBAT";
    el.btnStart.setAttribute("aria-label", has ? "Reprendre la partie en cours" : "Commencer un combat");
    if (el.playSub) {
      if (!has) {
        el.playSub.textContent = "Mini-boss niv. 5 · Gros boss niv. 10";
      } else {
        const g = savedRun.game;
        const theme = Biomes.get(Math.max(0, Math.floor(num(g.zone, 0))) % Biomes.count).name;
        if (savedRun.screen === "victory") el.playSub.textContent = "Victoire · " + theme + " — à continuer";
        else if (savedRun.screen === "levelup") el.playSub.textContent = "Niv. " + g.level + " · Choix d'amélioration";
        else el.playSub.textContent = "Niv. " + g.level + " · " + theme + " · " + fmtTime(num(g.time, 0));
      }
    }
    if (el.btnNewRun) el.btnNewRun.classList.toggle("hidden", !has);
  }

  function startNewGame() {
    clearRun();
    resetGame();
    keys.clear();
    resetJoysticks();
    hudTimer = 0;
    autoSaveTimer = 0;
    victoryInfo = null;
    pauseFrom = "playing";
    state = "playing";
    showScreen(null);
    updateHud();
    updateCoinUi();
    audio.unlock();
    showBanner("NIVEAU 1 · " + biomeFor().name);
    saveRun("playing");
    checkRotate();
  }

  function newRunFromMenu() {
    if (state !== "start") return;
    if (savedRun && !window.confirm("Effacer la partie en cours et commencer une nouvelle partie ?")) return;
    startNewGame();
  }

  function startGame() {
    if (savedRun) resumeRun();
    else startNewGame();
  }

  function resumeRun() {
    const data = savedRun || readSavedRun();
    if (!data || !restoreGame(data.game)) {
      clearRun();
      startNewGame();
      return;
    }
    savedRun = data;
    keys.clear();
    resetJoysticks();
    pauseFrom = "playing";
    autoSaveTimer = 0;
    victoryInfo = null;
    audio.unlock();
    game.lastTime = performance.now();
    el.bossHud.classList.add("hidden");
    clearTimeout(bannerTimer);
    el.banner.classList.remove("show");
    updateCoinUi();
    if (data.screen === "levelup") {
      const defs = (Array.isArray(data.offers) ? data.offers : []).map((id) => UPGRADES.find((u) => u.id === id)).filter(Boolean);
      if (game.pendingLevels <= 0) game.pendingLevels = 1;
      if (defs.length) {
        renderLevelUp(defs, data.levelupSub || ("Niveau " + game.level + " · " + biomeFor().name + " — choisissez une amélioration"));
      } else {
        openLevelUp();
      }
      checkRotate();
      return;
    }
    if (data.screen === "victory") {
      openVictory(data.victory || victoryFromGame(), true);
      checkRotate();
      return;
    }
    state = "playing";
    showScreen(null);
    updateHud();
    showBanner("PARTIE REPRISE · NIVEAU " + game.level + " · " + biomeFor().name);
    checkRotate();
  }

  function returnToMenu() {
    keys.clear();
    resetJoysticks();
    state = "start";
    pauseFrom = "playing";
    el.bestStart.textContent = fmtTime(best);
    updateCoinUi();
    updatePlayButton();
    el.bossHud.classList.add("hidden");
    clearTimeout(bannerTimer);
    el.banner.classList.remove("show");
    showScreen("start");
  }

  // Quitter depuis la pause : la partie est sauvegardée et reprend depuis le menu.
  function quitRunToMenu() {
    if (state !== "paused") return;
    if (pauseFrom === "levelup") saveRun("levelup", levelupExtra());
    else if (pauseFrom === "victory") saveRun("victory", victoryInfo || victoryFromGame());
    else saveRun("playing");
    returnToMenu();
  }

  function quitVictoryToMenu() {
    if (state !== "victory") return;
    saveRun("victory", victoryInfo || victoryFromGame());
    returnToMenu();
  }

  // Menu après une mort : il n'y a plus de partie à reprendre.
  function goToStart() {
    clearRun();
    resetGame();
    returnToMenu();
  }

  function setPause(paused) {
    if (paused) {
      if (state !== "playing" && state !== "levelup" && state !== "victory") return;
      pauseFrom = state;
      saveCurrentRun();
      state = "paused";
      keys.clear();
      resetJoysticks();
      showScreen("pause");
    } else if (!paused && state === "paused") {
      keys.clear();
      game.lastTime = performance.now();
      if (pauseFrom === "levelup") {
        state = "levelup";
        showScreen("levelup");
      } else if (pauseFrom === "victory") {
        state = "victory";
        showScreen("victory");
      } else {
        pauseFrom = "playing";
        state = "playing";
        autoSaveTimer = 0;
        if (game.player) game.player.invuln = Math.max(game.player.invuln, 0.8);
        showScreen(null);
        updateHud();
        checkRotate();
      }
    }
  }

  // ---------- Boutique ----------
  let shopFrom = "start";

  function openShop(from) {
    if (state !== "start" && state !== "over") return;
    shopFrom = from;
    state = "shop";
    keys.clear();
    resetJoysticks();
    renderShop();
    showScreen("shop");
  }

  function closeShop() {
    if (state !== "shop") return;
    state = shopFrom;
    updateCoinUi();
    showScreen(shopFrom);
  }

  function renderShop() {
    updateCoinUi();
    el.shopItems.innerHTML = "";
    for (const item of SKINS) {
      const owned = ownedSkins.has(item.id);
      const equipped = equippedSkin === item.id;
      const canBuy = !owned && wallet >= item.cost;
      const card = document.createElement("div");
      card.className = "shop-item" + (owned ? " owned" : "") + (equipped ? " equipped" : "");
      card.innerHTML =
        `<canvas class="skin-preview" aria-hidden="true"></canvas>` +
        `<span class="upgrade-name">${item.name}</span>` +
        `<span class="upgrade-desc">${item.desc}</span>` +
        `<span class="shop-level">${owned ? (equipped ? "ÉQUIPÉ" : "POSSÉDÉ") : "◎ " + item.cost}</span>` +
        `<button class="shop-buy btn small" type="button"${equipped || (!owned && !canBuy) ? " disabled" : ""}>` +
        (equipped ? "ÉQUIPÉ" : owned ? "ÉQUIPER" : "ACHETER · ◎ " + item.cost) + `</button>`;
      Skins.drawPreview(card.querySelector(".skin-preview"), item.id);
      card.querySelector(".shop-buy").addEventListener("click", () => pickSkin(item));
      el.shopItems.appendChild(card);
    }
  }

  function pickSkin(item) {
    if (state !== "shop") return;
    if (ownedSkins.has(item.id)) {
      if (equippedSkin === item.id) return;
      equippedSkin = item.id;
      saveProgress();
      audio.sfx("upgrade");
      renderShop();
      return;
    }
    if (wallet < item.cost) return;
    wallet -= item.cost;
    ownedSkins.add(item.id);
    equippedSkin = item.id;
    saveProgress();
    audio.sfx("upgrade");
    renderShop();
  }

  // ---------- Bestiaire et carte « adversaire » du menu ----------
  const BESTIARY = (() => {
    const order = ["basic", "fast", "tank", "shooter", "splitter"];
    const list = order.map((id) => Object.assign({ id }, ENEMY_TYPES[id]));
    for (const kind of ["mini", "big"]) {
      const b = BOSS_INFO[kind];
      list.push({
        id: "boss-" + kind, boss: kind, name: b.name, role: b.role, hp: b.hp, dmg: b.dmg,
        speed: b.speed, xp: b.xp, unlock: b.unlock, desc: b.desc,
      });
    }
    return list;
  })();
  const bestiaryById = {};
  for (const info of BESTIARY) bestiaryById[info.id] = info;

  // Adversaires déjà rencontrés : les autres restent grisés et masqués.
  const discovered = new Set(["basic"]);

  function loadDiscovered() {
    try {
      const arr = JSON.parse(localStorage.getItem(DISCOVERED_KEY) || "[]");
      if (Array.isArray(arr)) {
        for (const id of arr) if (bestiaryById[id]) discovered.add(id);
      }
    } catch (e) { /* stockage indisponible */ }
  }

  function saveDiscovered() {
    try { localStorage.setItem(DISCOVERED_KEY, JSON.stringify(Array.from(discovered))); } catch (e) { /* rien */ }
  }

  function isKnown(id) {
    return discovered.has(id);
  }

  function discover(id) {
    if (!bestiaryById[id] || discovered.has(id)) return false;
    discovered.add(id);
    saveDiscovered();
    return true;
  }

  loadDiscovered();

  const rivalOrder = ["basic", "fast", "tank", "shooter", "splitter", "boss-mini", "boss-big"];
  let rivalIndex = 0;
  let rivalAt = 0;
  let bestiaFrom = "start";

  function newEnemiesAtLevel(level) {
    const out = [];
    for (const id in ENEMY_TYPES) {
      const t = ENEMY_TYPES[id];
      if (t.unlock > 1 && t.unlock === level) out.push(t);
    }
    return out;
  }

  function updateRivalUi() {
    const info = bestiaryById[rivalOrder[rivalIndex]];
    if (!info || !el.menuRivalName) return;
    const known = isKnown(info.id);
    if (known) {
      el.menuRivalName.textContent = info.name;
      el.menuRivalRole.textContent = info.role + " · niveau " + info.unlock;
      el.menuRivalDesc.textContent = info.desc;
    } else {
      el.menuRivalName.textContent = "???";
      el.menuRivalRole.textContent = "Inconnu · niveau " + info.unlock;
      el.menuRivalDesc.textContent = "Cet adversaire n'a pas encore été rencontré. Continuez à jouer pour le découvrir.";
    }
    if (el.menuRivalDots) {
      el.menuRivalDots.innerHTML = rivalOrder.map((_, i) => `<span class="dot${i === rivalIndex ? " on" : ""}"></span>`).join("");
    }
    const card = el.menuRival.closest(".cr-rival");
    if (card) {
      card.classList.toggle("boss", !!info.boss && known);
      card.classList.toggle("locked", !known);
    }
  }

  function shiftRival(dir) {
    rivalIndex = (rivalIndex + dir + rivalOrder.length) % rivalOrder.length;
    rivalAt = performance.now();
    updateRivalUi();
  }

  function drawUnknownRival(now) {
    const cv = el.menuRival;
    const g = cv.getContext("2d");
    const w = cv.width, h = cv.height;
    g.clearRect(0, 0, w, h);
    g.save();
    const pulse = 1 + 0.04 * Math.sin(now / 420);
    g.translate(w / 2, h / 2);
    g.scale(pulse, pulse);
    g.fillStyle = "rgba(120, 140, 170, 0.22)";
    g.beginPath();
    g.arc(0, 0, w * 0.3, 0, TAU);
    g.fill();
    g.strokeStyle = "rgba(170, 190, 215, 0.6)";
    g.lineWidth = 3;
    g.setLineDash([7, 6]);
    g.beginPath();
    g.arc(0, 0, w * 0.3, 0, TAU);
    g.stroke();
    g.setLineDash([]);
    g.fillStyle = "#b7c7da";
    g.font = "900 " + Math.round(w * 0.42) + "px 'Trebuchet MS', 'Segoe UI', sans-serif";
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("?", 0, 2);
    g.restore();
  }

  function drawRival(now) {
    if (state !== "start" || !el.menuRival) return;
    if (!rivalAt) rivalAt = now;
    if (now - rivalAt > 5200) {
      rivalIndex = (rivalIndex + 1) % rivalOrder.length;
      rivalAt = now;
      updateRivalUi();
    }
    const id = rivalOrder[rivalIndex];
    if (isKnown(id)) Skins.drawEnemyPreview(el.menuRival, id, now / 1000);
    else drawUnknownRival(now);
  }

  function openBestiary(from) {
    if (from === "pause") {
      if (state !== "paused") return;
    } else if (state !== "start") return;
    bestiaFrom = from;
    state = "bestia";
    keys.clear();
    resetJoysticks();
    renderBestiary();
    showScreen("bestia");
  }

  function closeBestiary() {
    if (state !== "bestia") return;
    if (bestiaFrom === "pause") {
      state = "paused";
      showScreen("pause");
    } else {
      state = "start";
      el.bestStart.textContent = fmtTime(best);
      updateCoinUi();
      showScreen("start");
    }
  }

  function renderBestiary() {
    el.bestiaItems.innerHTML = "";
    let knownCount = 0;
    for (const info of BESTIARY) {
      const known = isKnown(info.id);
      if (known) knownCount++;
      const card = document.createElement("div");
      card.className = "bestia-card" + (known && info.boss ? " boss " + info.boss : "") + (known ? "" : " locked");
      if (known) {
        card.innerHTML =
          `<canvas class="bestia-skin" aria-hidden="true"></canvas>` +
          `<div class="bestia-name">${info.name}</div>` +
          `<div class="bestia-meta"><span class="badge role">${info.role}</span><span class="badge">Dès niv. ${info.unlock}</span></div>` +
          `<div class="bestia-desc">${info.desc}</div>` +
          `<div class="bestia-stats">` +
          `<div class="bestia-stat"><span>PV</span><b>${info.hp}</b></div>` +
          `<div class="bestia-stat"><span>DÉGÂTS</span><b>${info.dmg}</b></div>` +
          `<div class="bestia-stat"><span>VITESSE</span><b>${info.speed}</b></div>` +
          `<div class="bestia-stat"><span>XP</span><b>${info.xp}</b></div>` +
          `</div>`;
        Skins.drawEnemyPreview(card.querySelector(".bestia-skin"), info.id, 0);
      } else {
        card.innerHTML =
          `<div class="bestia-skin-locked" aria-hidden="true">?</div>` +
          `<div class="bestia-name">???</div>` +
          `<div class="bestia-meta"><span class="badge role">Inconnu</span><span class="badge">Dès niv. ${info.unlock}</span></div>` +
          `<div class="bestia-desc">Rencontrez cet adversaire en jeu pour révéler sa fiche.</div>` +
          `<div class="bestia-locked-stats">PV, dégâts et vitesse cachés</div>`;
      }
      el.bestiaItems.appendChild(card);
    }
    if (el.bestiaSub) {
      el.bestiaSub.textContent = "Adversaires découverts : " + knownCount + " / " + BESTIARY.length + ". Les fiches grises se révèlent en jeu.";
    }
  }

  function openSettings(from) {
    if (state !== "start" && state !== "paused") return;
    settingsFrom = from;
    state = "settings";
    keys.clear();
    resetJoysticks();
    syncSettingsUI();
    showScreen("settings");

