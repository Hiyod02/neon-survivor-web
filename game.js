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
    screenHowto: document.getElementById("screen-howto"),
    howtoList: document.getElementById("howto-list"),
    btnHowto: document.getElementById("btn-howto"),
    btnHowtoSettings: document.getElementById("btn-howto-settings"),
    btnHowtoClose: document.getElementById("btn-howto-close"),
    btnHowtoTutorial: document.getElementById("btn-howto-tutorial"),
    btnTutorial: document.getElementById("btn-tutorial"),
    btnTutorialSettings: document.getElementById("btn-tutorial-settings"),
    btnNavBestia: document.getElementById("btn-nav-bestia"),
    btnNavSkins: document.getElementById("btn-nav-skins"),
    btnNavCombat: document.getElementById("btn-nav-combat"),
    btnNavSettings: document.getElementById("btn-nav-settings"),
    menuBestLevel: document.getElementById("menu-best-level"),
    menuPlayer: document.getElementById("menu-player"),
    menuDeck: document.getElementById("menu-deck"),
    hint: document.getElementById("hint"),
    tutBox: document.getElementById("tut-box"),
    tutVisual: document.getElementById("tut-visual"),
    tutText: document.getElementById("tut-text"),
    tutSkip: document.getElementById("tut-skip"),
  };

  const audio = window.NeonAudio;
  const Biomes = window.NeonBiomes;
  const Skins = window.NeonSkins;

  // ---------- Contrôles hybrides : dernier périphérique utilisé ----------
  // Souris ou clavier → visée souris et joysticks masqués.
  // Tactile → double joystick. Le changement est immédiat, sans recharger.
  let touchMode = window.matchMedia("(pointer: coarse)").matches &&
    window.matchMedia("(hover: none)").matches;

  function controlsHtml(touch) {
    if (touch) {
      return "<li><b>Joystick gauche</b> pour se déplacer</li>" +
        "<li><b>Joystick droit</b> pour viser</li>" +
        "<li>Vos armes tirent <b>automatiquement</b></li>" +
        "<li><b>II</b> met le jeu en pause</li>";
    }
    return "<li><b>Z Q S D</b> ou <b>flèches</b> pour se déplacer</li>" +
      "<li>Vos armes tirent <b>automatiquement</b> vers la souris</li>" +
      "<li><b>Échap</b> met le jeu en pause</li>" +
      "<li>À chaque niveau : choisissez <b>1 amélioration</b></li>";
  }

  function applyInputModeUi() {
    document.body.classList.toggle("touch", touchMode);
    if (el.controls) el.controls.innerHTML = controlsHtml(touchMode);
    if (el.howtoList) el.howtoList.innerHTML = controlsHtml(touchMode);
    if (el.hint) {
      el.hint.innerHTML = touchMode
        ? "JOYSTICK GAUCHE : déplacer &nbsp;·&nbsp; JOYSTICK DROIT : viser &nbsp;·&nbsp; II : pause"
        : "ZQSD / FLÈCHES : déplacer &nbsp;·&nbsp; SOURIS : viser &nbsp;·&nbsp; ÉCHAP : pause";
    }
    if (el.pauseHint) {
      el.pauseHint.textContent = touchMode
        ? "Touchez REPRENDRE pour continuer · Quitter sauvegarde la partie."
        : "Échap pour reprendre · La partie est sauvegardée si vous quittez.";
    }
  }

  function setTouchMode(v) {
    if (touchMode === v) return;
    touchMode = v;
    if (!touchMode) resetJoysticks();
    applyInputModeUi();
    resize();
    updateTouchUi();
    updateTutorialUi();
  }

  window.addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch") setTouchMode(true);
    else if (e.pointerType === "mouse" || e.pointerType === "pen") setTouchMode(false);
  }, true);
  window.addEventListener("pointermove", (e) => {
    if (e.pointerType === "mouse") setTouchMode(false);
  }, { capture: true, passive: true });

  applyInputModeUi();

  // ---------- Réglages ----------
  const BEST_KEY = "neonSurvivor.best";
  const RUN_KEY = "neonSurvivor.run";
  const DISCOVERED_KEY = "neonSurvivor.bestiary";
  const TUTORIAL_KEY = "neonSurvivor.tutorialDone";
  const CONTROLS_KEY = "neonSurvivor.controlsSeen";
  const BEST_LEVEL_KEY = "neonSurvivor.bestLevel";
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
  window.addEventListener("resize", () => resize());
  window.addEventListener("orientationchange", () => setTimeout(resize, 120));
  if (window.visualViewport) window.visualViewport.addEventListener("resize", () => resize());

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

  function loadBestLevel() {
    try {
      const v = Math.floor(Number(localStorage.getItem(BEST_LEVEL_KEY)));
      return v >= 1 ? v : 1;
    } catch (e) {
      return 1;
    }
  }

  let bestLevel = loadBestLevel();

  function noteBestLevel(lvl) {
    if (lvl <= bestLevel) return;
    bestLevel = lvl;
    try { localStorage.setItem(BEST_LEVEL_KEY, String(bestLevel)); } catch (e) { /* rien */ }
    if (el.menuBestLevel) el.menuBestLevel.textContent = String(bestLevel);
  }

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
    if (!e.ctrlKey && !e.metaKey && !e.altKey) setTouchMode(false);
    const ae = document.activeElement;
    const buttonFocused = !!ae && ae.tagName === "BUTTON";
    const menuState = state === "start" || state === "over" || state === "paused" || state === "levelup" || state === "victory" || state === "settings" || state === "shop" || state === "bestia" || state === "howto";
    // Sur un menu, Entrée/Espace doivent pouvoir activer le bouton qui a le focus.
    if (BLOCKED_KEYS.has(e.code) && !(buttonFocused && menuState)) e.preventDefault();
    keys.add(e.code);

    if (e.code === "Escape") {
      if (state === "playing" || state === "levelup" || state === "victory") setPause(true);
      else if (state === "paused") setPause(false);
      else if (state === "settings") closeSettings();
      else if (state === "shop") closeShop();
      else if (state === "bestia") closeBestiary();
      else if (state === "howto") closeHowto();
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

  setupJoystick(joy.move, el.joyMove);
  setupJoystick(joy.aim, el.joyAim);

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
  if (el.btnHowto) el.btnHowto.addEventListener("click", () => openHowto(false));
  if (el.btnHowtoSettings) el.btnHowtoSettings.addEventListener("click", () => openHowto(true));
  if (el.btnHowtoClose) el.btnHowtoClose.addEventListener("click", closeHowto);
  if (el.btnHowtoTutorial) el.btnHowtoTutorial.addEventListener("click", () => { closeHowto(); startTutorialFromMenu(); });
  if (el.btnTutorial) el.btnTutorial.addEventListener("click", startTutorialFromMenu);
  if (el.btnTutorialSettings) el.btnTutorialSettings.addEventListener("click", startTutorialFromSettings);
  if (el.btnNavBestia) el.btnNavBestia.addEventListener("click", () => openBestiary("start"));
  if (el.btnNavSkins) el.btnNavSkins.addEventListener("click", () => openShop("start"));
  if (el.btnNavCombat) el.btnNavCombat.addEventListener("click", startGame);
  if (el.btnNavSettings) el.btnNavSettings.addEventListener("click", () => openSettings("start"));
  if (el.tutSkip) el.tutSkip.addEventListener("click", () => { finishTutorial(true); });
  [el.btnFsStart, el.btnFsPause, el.btnFsGame].forEach((b) => {
    if (b) b.addEventListener("click", () => toggleFullscreen());
  });
  document.addEventListener("click", (e) => {
    if (e.target && e.target.closest && e.target.closest(".btn, .link-btn, .cr-play, .cr-side, .cr-rival-head, .cr-arrow, .nav-tab, .menu-icon-btn, .tut-skip")) audio.sfx("click");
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
    // Les boutons-texte changent de libellé ; l'icône du menu garde son symbole.
    document.querySelectorAll(".fs-btn:not(.menu-icon-btn)").forEach((b) => {
      b.textContent = on ? "QUITTER PLEIN ÉCRAN" : "PLEIN ÉCRAN";
    });
    if (el.btnFsStart) {
      el.btnFsStart.title = on ? "Quitter le plein écran" : "Plein écran";
      el.btnFsStart.setAttribute("aria-label", on ? "Quitter le plein écran" : "Plein écran");
    }
    el.btnFsGame.classList.toggle("active", on);
    el.btnFsGame.setAttribute("aria-label", on ? "Quitter le plein écran" : "Plein écran");
    el.btnFsGame.title = on ? "Quitter le plein écran" : "Plein écran";
  }
  document.addEventListener("fullscreenchange", updateFsUi);
  document.addEventListener("webkitfullscreenchange", updateFsUi);

  // ---------- Portrait : le jeu est jouable dans les deux sens ----------
  // Plus aucun écran bloquant de rotation (corrige l'intégration itch.io en portrait).
  function checkRotate() {}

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
      coinPity: 0,
      eventTimer: 34,
      eventKind: "encircle",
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
      moving: false,
      leechPool: 0,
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
    if (el.screenHowto) el.screenHowto.classList.toggle("hidden", name !== "howto");
    el.hud.classList.toggle("hidden", name === "start" || name === "settings" || name === "shop" || name === "bestia" || name === "howto");
    if (typeof resizeMinimap === "function") resizeMinimap();
    if (name === "start") {
      rivalAt = 0;
      updateRivalUi();
      updateMenuUi();
    }
    updateTouchUi(name === null);
  }

  // Joysticks visibles seulement en tactile, et seulement pendant le jeu.
  function updateTouchUi(playing) {
    const show = playing === undefined ? state === "playing" : !!playing;
    el.touchUI.classList.toggle("hidden", !(touchMode && show));
    if (!touchMode || !show) resetJoysticks();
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
      elite: !!e.elite, tutorial: !!e.tutorial,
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
      eventTimer: g.eventTimer, eventKind: g.eventKind,
      tutorial: tutorial && tutorial.active ? { step: tutorial.step, timer: tutorial.timer, coinPicked: !!tutorial.coinPicked } : null,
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
    fresh.eventTimer = Math.max(5, num(d.eventTimer, 34));
    fresh.eventKind = d.eventKind === "charge" ? "charge" : "encircle";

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
    p.leechPool = Math.max(0, Math.min(8, num(sp.leechPool, 2)));
    p.moving = false;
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
        elite: !!e.elite, tutorial: !!e.tutorial,
        specialTimer: Math.max(1, num(e.specialTimer, 3.2)), specialWindup: 0,
        specialKind: Math.max(0, Math.floor(num(e.specialKind, 0))),
        dashTime: 0, dashVX: 0, dashVY: 0,
      };
    }) : [];
    fresh.pickups = Array.isArray(d.pickups) ? d.pickups.filter((c) => c && Number.isFinite(Number(c.x))).map((c) => ({
      x: num(c.x, MAP_W / 2), y: num(c.y, MAP_H / 2), vx: num(c.vx, 0), vy: num(c.vy, 0),
      age: Math.max(0, num(c.age, 1)), spin: num(c.spin, 0), value: Math.max(1, Math.floor(num(c.value, 1))),
    })) : [];
    if (d.tutorial && d.tutorial.step) {
      tutorial = {
        active: true, step: clamp(Math.floor(num(d.tutorial.step, 1)), 1, 7), moveTime: 0,
        timer: Math.max(0, num(d.tutorial.timer, 0)), coinPicked: !!d.tutorial.coinPicked,
        xpDelay: Math.floor(num(d.tutorial.step, 1)) === 3 ? 0.5 : 0,
      };
    } else {
      tutorial = null;
    }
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

  function startNewGame(opts) {
    clearRun();
    resetGame();
    keys.clear();
    resetJoysticks();
    hudTimer = 0;
    autoSaveTimer = 0;
    victoryInfo = null;
    pauseFrom = "playing";
    state = "playing";
    game.player.invuln = 2.2; // invincibilité de départ, visible par clignotement
    tutorial = (opts && opts.tutorial) || !tutorialDone() ? makeTutorial() : null;
    tutFallbackTip = false;
    showScreen(null);
    updateHud();
    updateCoinUi();
    audio.unlock();
    updateTutorialUi();
    showBanner(tutorial ? "DIDACTICIEL" : "NIVEAU 1 · " + biomeFor().name);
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
    updateTutorialUi();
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
    // Fond du menu stable : on revient toujours sur le thème de la première carte.
    game.zone = 0;
    tutorial = null;
    updateTutorialUi();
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

  // ---------- Aide, didacticiel interactif et menu ----------
  const RARITY = { speed: "common", damage: "common", hp: "common", cadence: "rare", shots: "rare", cannon: "rare", aoe: "epic", thorns: "epic", bomb: "epic", leech: "legend", regen: "legend" };
  const TUT_STEPS = [1, 2, 4, 6, 7]; // 3 = écran de niveau, 5 = attente d'une pièce
  let howtoFrom = "start";
  let tutorial = null;
  let tutFallbackTip = false;

  function controlsSeen() {
    try { return localStorage.getItem(CONTROLS_KEY) === "1"; } catch (e) { return false; }
  }

  function tutorialDone() {
    try { return localStorage.getItem(TUTORIAL_KEY) === "1"; } catch (e) { return false; }
  }

  function markTutorialDone() {
    try { localStorage.setItem(TUTORIAL_KEY, "1"); } catch (e) { /* rien */ }
  }

  function openHowto(fromSettings) {
    if (fromSettings) {
      if (state !== "settings" && state !== "start") return;
      howtoFrom = state === "settings" ? "settings" : "start";
    } else {
      if (state !== "start") return;
      howtoFrom = "start";
    }
    state = "howto";
    keys.clear();
    resetJoysticks();
    if (el.howtoList) el.howtoList.innerHTML = controlsHtml(touchMode);
    showScreen("howto");
  }

  function closeHowto() {
    if (state !== "howto") return;
    try { localStorage.setItem(CONTROLS_KEY, "1"); } catch (e) { /* rien */ }
    if (howtoFrom === "settings") {
      state = "settings";
      showScreen("settings");
    } else {
      state = "start";
      showScreen("start");
    }
  }

  function makeTutorial() {
    return { active: true, step: 1, moveTime: 0, timer: 0, coinPicked: false, xpDelay: 0 };
  }

  function tutVisualHtml(step) {
    if (step === 1) {
      if (touchMode) return "";
      return '<span class="key">Z</span><span class="key">Q</span><span class="key">S</span><span class="key">D</span>' +
        '<span class="tut-or">ou</span><span class="key">↑</span><span class="key">←</span><span class="key">↓</span><span class="key">→</span>';
    }
    if (step === 2) return touchMode ? "" : '<span class="key wide">SOURIS</span>';
    if (step === 6) return '<span class="tut-coin">◎</span>';
    if (step === 7) return touchMode ? '<span class="key wide">II</span>' : '<span class="key wide">ÉCHAP</span>';
    return "";
  }

  function tutTextFor(step) {
    if (step === 1) return touchMode ? "Déplace-toi avec le joystick gauche !" : "Déplace-toi ! Z Q S D ou les flèches";
    if (step === 2) return touchMode ? "Vise avec le joystick droit, tu tires tout seul !" : "Vise les ennemis à la souris, tu tires tout seul !";
    if (step === 3) return "Ramasse l'XP pour monter de niveau !";
    if (step === 4) return "Ne te laisse pas encercler ! Mini-boss au niveau 5, gros boss au niveau 10.";
    if (step === 6) return "Les pièces servent à acheter des skins dans la boutique !";
    if (step === 7) return touchMode ? "Le bouton II met le jeu en pause." : "Échap = pause";
    return "";
  }

  function updateTutorialUi() {
    if (!el.tutBox) return;
    document.body.classList.remove("tut-joy-move", "tut-joy-aim", "tut-xp", "tut-minimap", "tut-pause", "tut-coin");
    const active = !!(tutorial && tutorial.active);
    const step = active ? tutorial.step : 0;
    const showBox = active && (TUT_STEPS.indexOf(step) !== -1 || (step === 3 && tutorial.xpDelay > 0));
    el.tutBox.classList.toggle("hidden", !showBox);
    if (showBox) {
      if (el.tutText) el.tutText.textContent = tutTextFor(step);
      if (el.tutVisual) el.tutVisual.innerHTML = tutVisualHtml(step);
    }
    if (!active) return;
    if (step === 1 && touchMode) document.body.classList.add("tut-joy-move");
    if (step === 2 && touchMode) document.body.classList.add("tut-joy-aim");
    if (step === 3) document.body.classList.add("tut-xp");
    if (step === 4) document.body.classList.add("tut-minimap");
    if (step === 6) document.body.classList.add("tut-coin");
    if (step === 7) document.body.classList.add("tut-pause");
  }

  function tutSetStep(step) {
    if (!tutorial) return;
    tutorial.step = step;
    tutorial.timer = step === 4 ? 3 : step === 6 ? 2.8 : step === 7 ? 3 : 0;
    updateTutorialUi();
  }

  function spawnTutorialEnemy() {
    const p = game.player;
    let x = clamp(p.x + 250, 40, MAP_W - 40);
    let y = clamp(p.y + rand(-80, 80), 40, MAP_H - 40);
    if (dist2(x, y, p.x, p.y) < 160 * 160) x = clamp(p.x - 250, 40, MAP_W - 40);
    const hp = 3;
    game.enemies.push({
      type: "basic", x, y, r: 16, hp, maxHp: hp, dmg: 3, speed: 26,
      xp: Math.max(2, game.xpNext - game.xp), color: "#ff3b7b", boss: false,
      shootTimer: 0, flash: 0, wob: rand(0, TAU), kbX: 0, kbY: 0, tutorial: true,
    });
  }

  function updateTutorial(dt) {
    if (!tutorial || !tutorial.active) return;
    const p = game.player;
    const step = tutorial.step;
    if (step === 1) {
      if (p.moving) tutorial.moveTime += dt;
      if (tutorial.moveTime >= 1.0) {
        tutSetStep(2);
        spawnTutorialEnemy();
        audio.sfx("click");
      }
    } else if (step === 3) {
      if (tutorial.xpDelay > 0) {
        tutorial.xpDelay -= dt;
        if (tutorial.xpDelay <= 0) {
          tutorial.xpDelay = 0;
          updateTutorialUi();
          if (state === "playing" && game.pendingLevels > 0) openLevelUp();
        }
      }
    } else if (step === 4) {
      tutorial.timer -= dt;
      if (tutorial.timer <= 0) tutSetStep(tutorial.coinPicked ? 6 : 5);
    } else if (step === 5) {
      tutorial.timer += dt;
      if (tutorial.timer >= 12) tutSetStep(7);
    } else if (step === 6) {
      tutorial.timer -= dt;
      if (tutorial.timer <= 0) tutSetStep(7);
    } else if (step === 7) {
      tutorial.timer -= dt;
      if (tutorial.timer <= 0) finishTutorial(false);
    }
  }

  function finishTutorial(skipped) {
    if (!tutorial || !tutorial.active) {
      if (el.tutBox) el.tutBox.classList.add("hidden");
      return;
    }
    if (!skipped && !tutorial.coinPicked) tutFallbackTip = true;
    if (skipped) tutFallbackTip = false;
    tutorial.active = false;
    tutorial = null;
    markTutorialDone();
    updateTutorialUi();
    if (game.player) game.spawnTimer = Math.min(game.spawnTimer || 0.4, 0.6);
  }

  // À la première pièce ramassée : conseil du didacticiel ou bannière unique.
  function onCoinPickup() {
    if (tutorial && tutorial.active) {
      tutorial.coinPicked = true;
      if (tutorial.step === 5) tutSetStep(6);
    } else if (tutFallbackTip) {
      tutFallbackTip = false;
      showBanner("LES PIÈCES SERVENT À ACHETER DES SKINS !", "good");
    }
  }

  function startTutorialFromMenu() {
    if (state !== "start") return;
    if (savedRun && !window.confirm("Le didacticiel démarre une nouvelle partie. Effacer la partie en cours ?")) return;
    startNewGame({ tutorial: true });
  }

  function startTutorialFromSettings() {
    if (state !== "settings" || settingsFrom === "pause") return;
    if (savedRun && !window.confirm("Le didacticiel démarre une nouvelle partie. Effacer la partie en cours ?")) return;
    state = "start";
    startNewGame({ tutorial: true });
  }

  function renderMenuDeck() {
    if (!el.menuDeck) return;
    const ups = (savedRun && savedRun.game && savedRun.game.player && savedRun.game.player.up) || {};
    const list = UPGRADES.slice().sort((a, b) => (ups[b.id] || 0) - (ups[a.id] || 0)).slice(0, 4);
    el.menuDeck.innerHTML = "";
    for (const u of list) {
      const lvl = ups[u.id] || 0;
      const card = document.createElement("div");
      card.className = "deck-card rarity-" + (RARITY[u.id] || "common") + (lvl > 0 ? "" : " empty");
      card.innerHTML = `<span class="deck-ico">${u.icon}</span><span class="deck-name">${u.name}</span><span class="deck-lvl">Niv. ${lvl}</span>`;
      el.menuDeck.appendChild(card);
    }
  }

  function updateMenuUi() {
    if (el.menuBestLevel) el.menuBestLevel.textContent = String(bestLevel);
    renderMenuDeck();
    if (el.menuPlayer) Skins.drawPreview(el.menuPlayer, equippedSkin, 240);
  }

  function openSettings(from) {
    if (state !== "start" && state !== "paused") return;
    settingsFrom = from;
    state = "settings";
    keys.clear();
    resetJoysticks();
    syncSettingsUI();
    // Le didacticiel se relance depuis le menu (pas depuis la pause, pour ne pas perdre la partie).
    if (el.btnTutorialSettings) el.btnTutorialSettings.classList.toggle("hidden", from === "pause");
    showScreen("settings");
  }

  function closeSettings() {
    if (state !== "settings") return;
    if (settingsFrom === "pause") {
      state = "paused";
      showScreen("pause");
    } else {
      state = "start";
      showScreen("start");
    }
  }

  function gameOver() {
    state = "over";
    clearRun();
    victoryInfo = null;
    pauseFrom = "playing";
    keys.clear();
    game.pickups.length = 0;
    const t = game.time;
    const isBest = t > best;
    if (isBest) {
      best = t;
      saveBest(Math.floor(t * 10) / 10);
    }
    el.overTime.textContent = fmtTime(t);
    el.overLevel.textContent = String(game.level);
    el.overKills.textContent = String(game.kills);
    el.overCoins.textContent = "Pièces gagnées : ◎ " + game.coins;
    el.overBest.textContent = "Meilleur temps : " + fmtTime(best) + (isBest ? "  ★ NOUVEAU RECORD" : "");
    el.bestStart.textContent = fmtTime(best);
    updateCoinUi();
    el.bossHud.classList.add("hidden");
    clearTimeout(bannerTimer);
    el.banner.classList.remove("show");
    audio.sfx("gameover");
    showScreen("over");
  }

  // ---------- Niveau et améliorations ----------
  let levelupAt = 0;

  function addXp(value) {
    game.xp += value;
    while (game.xp >= game.xpNext) {
      game.xp -= game.xpNext;
            game.level++;
      game.pendingLevels++;
      noteBestLevel(game.level);
      // Courbe d'XP nettement plus lente : moins d'écrans de niveau à la suite.

      game.xpNext = Math.round(18 + game.level * 5 + game.level * game.level * 0.35);
      // Petit soin à chaque niveau pour garder les débuts de partie simples.
      game.player.hp = Math.min(game.player.maxHp, game.player.hp + 8);
      // Mini-boss au niveau 5, gros boss au niveau 10 : il apparaît après le choix d'amélioration.
      // Pendant la fin de map (zoneClear), les paliers suivants sont rattrapés à la nouvelle map.
      if (!game.zoneClear && game.level >= game.nextBossLevel) {
        game.pendingBosses.push(game.nextBossKind);
        game.bossNotice = game.nextBossKind;
        game.nextBossLevel += LEVELS_PER_ZONE / 2;
        game.nextBossKind = game.nextBossKind === "mini" ? "big" : "mini";
      }
    }
    if (game.pendingLevels > 0 && state === "playing") {
      if (tutorial && tutorial.active && tutorial.step === 3) {
        // Didacticiel : la barre XP clignote un court instant avant l'écran de choix.
        if (!tutorial.xpDelay || tutorial.xpDelay <= 0) {
          tutorial.xpDelay = 0.75;
          updateTutorialUi();
        }
      } else {
        openLevelUp();
      }
    }
  }

  function openLevelUp() {
    const p = game.player;
    let pool = UPGRADES.filter((u) => p.up[u.id] < u.max);
    if (!pool.length) pool = UPGRADES.slice();
    const offers = shuffle(pool).slice(0, 3);
    const notice = game.bossNotice === "big" ? "UN GROS BOSS ARRIVE ! — " :
      game.bossNotice === "mini" ? "UN MINI-BOSS ARRIVE ! — " : "";
    game.bossNotice = "";
    const newMobs = newEnemiesAtLevel(game.level);
    const newNotice = newMobs.length ? "NOUVEL ENNEMI : " + newMobs.map((t) => t.name).join(", ") + " — " : "";
    let sub = notice + newNotice + "Niveau " + game.level + " · " + biomeFor().name + " — choisissez une amélioration";
    if (tutorial && tutorial.active && tutorial.step === 3) {
      sub = touchMode ? "Choisis 1 amélioration (touche une carte)" : "Choisis 1 amélioration (touche 1, 2 ou 3, ou clique)";
    }
    renderLevelUp(offers, sub);
  }

  // Affiche l'écran de choix (offres neuves ou offres sauvegardées avant une pause).
  function renderLevelUp(offers, sub) {
    state = "levelup";
    levelupAt = performance.now();
    // Évite qu'un bouton resté focalisé soit activé par Entrée/Espace.
    if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    audio.sfx("levelup");
    const p = game.player;
    game.offers = offers;
    el.upgrades.innerHTML = "";
    el.levelupSub.textContent = sub;
    game.offers.forEach((u, i) => {
      const lvl = p.up[u.id] || 0;
      const card = document.createElement("button");
      card.type = "button";
      card.className = "upgrade-card";
      card.innerHTML =
        `<span class="upgrade-icon">${u.icon}</span>` +
        `<span class="upgrade-name">${u.name}</span>` +
        `<span class="upgrade-desc">${u.desc}</span>` +
        `<span class="upgrade-key">${i + 1} · Niv. ${Math.min(lvl + 1, u.max)}/${u.max}</span>`;
      card.addEventListener("click", () => chooseUpgrade(i));
      el.upgrades.appendChild(card);
    });
    showScreen("levelup");
    saveRun("levelup", { offers: offers, sub: sub });
  }

  function chooseUpgrade(index) {
    if (state !== "levelup") return;
    // Ignore les clics/touches trop rapides juste après l'ouverture (double-clic involontaire).
    if (performance.now() - levelupAt < 250) return;
    const u = game.offers[index];
    if (!u) return;
    u.apply(game.player);
    game.player.up[u.id] = (game.player.up[u.id] || 0) + 1;
    audio.sfx("upgrade");
    game.pendingLevels--;
    if (game.pendingLevels > 0) {
      openLevelUp();
      return;
    }
    state = "playing";
    game.lastTime = performance.now();
    keys.clear();
    showScreen(null);
    updateHud();
    showBanner("NIVEAU " + game.level + " · " + biomeFor().name);
    if (tutorial && tutorial.active && tutorial.step === 3) tutSetStep(4);
    // Les boss prévus (mini-boss au niveau 5, gros boss au niveau 10) arrivent après le choix.
    // Pendant la fin de map, ils attendent la nouvelle carte (sinon ils bloqueraient le changement).
    if (!game.zoneClear) {
      while (game.pendingBosses.length) spawnBoss(game.pendingBosses.shift());
    }
    saveRun("playing");
    checkRotate();
  }

  // ---------- Apparition des ennemis ----------
  function spawnPoint() {
    const p = game.player;
    const margin = 70;
    const halfW = Math.min(view.w / 2 + margin, MAP_W / 2 - 24);
    const halfH = Math.min(view.h / 2 + margin, MAP_H / 2 - 24);
    let bestX = p.x, bestY = p.y, bestD = -1;
    // Plusieurs essais : on garde le point le plus éloigné du joueur,
    // en restant à l'intérieur de la carte.
    for (let tries = 0; tries < 8; tries++) {
      const side = randInt(0, 3);
      let x, y;
      if (side === 0) { x = p.x + rand(-halfW, halfW); y = p.y - halfH; }
      else if (side === 1) { x = p.x + halfW; y = p.y + rand(-halfH, halfH); }
      else if (side === 2) { x = p.x + rand(-halfW, halfW); y = p.y + halfH; }
      else { x = p.x - halfW; y = p.y + rand(-halfH, halfH); }
      x = clamp(x, 30, MAP_W - 30);
      y = clamp(y, 30, MAP_H - 30);
      const d2p = dist2(x, y, p.x, p.y);
      if (d2p > bestD) { bestD = d2p; bestX = x; bestY = y; }
      if (d2p >= 360 * 360) break;
    }
    return { x: bestX, y: bestY };
  }

  function aliveShooters() {
    let n = 0;
    for (const e of game.enemies) {
      if (!e.dead && e.type === "shooter") n++;
    }
    return n;
  }

  // Échelle de difficulté : plusieurs facteurs pour une vraie fin de partie.
  // - début doux : moins de dégâts pendant les 60 premières secondes ;
  // - après le niveau 10 et à chaque zone : PV, dégâts et vitesse accélèrent ;
  // - les élites et les événements (encerclement, charge) mettent la pression.
  function enemyScale() {
    const t = game.time, lvl = game.level, z = game.zone;
    const late = Math.max(0, lvl - 10) + z * 10;
    const hp = (1 + Math.max(0, lvl - 2) * 0.07) *
      (1 + t / 170) *
      (1 + z * 0.35) *
      (1 + late * 0.08 + late * late * 0.0025);
    const dmgMul = 1 + z * 0.3 + Math.max(0, lvl - 10) * 0.055;
    const dmgAdd = Math.min(14, Math.floor(t / 70));
    const sp = Math.min(1.85, 0.9 + t / 700 + Math.max(0, lvl - 1) * 0.006 + z * 0.07 + Math.max(0, lvl - 10) * 0.012);
    const early = t < 60 ? 0.55 + 0.45 * (t / 60) : 1;
    return { hp, dmgMul, dmgAdd, sp, early };
  }

  function rollElite() {
    if (game.level < 10 || game.zoneClear) return false;
    const ch = Math.min(0.2, 0.03 + Math.max(0, game.level - 10) * 0.012 + game.zone * 0.025);
    return Math.random() < ch;
  }

  function spawnEnemyAt(type, x, y, opts) {
    if (game.enemies.length >= MAX_ENEMIES) return null;
    // Trop de Cracheurs vivants : on envoie un Rampeur à la place.
    if (type === "shooter" && aliveShooters() >= MAX_SHOOTERS) type = "basic";
    discover(type);
    const t = ENEMY_TYPES[type];
    const sc = enemyScale();
    const elite = !(opts && opts.noElite) && rollElite();
    const hp = t.hp * sc.hp * (elite ? 2.8 : 1);
    const dmg = (t.dmg * sc.dmgMul + sc.dmgAdd) * sc.early * (elite ? 1.25 : 1);
    const e = {
      type, x, y, r: t.r * (elite ? 1.22 : 1),
      hp, maxHp: hp,
      dmg: Math.max(1, Math.round(dmg)),
      speed: t.speed * sc.sp * (elite ? 1.12 : 1),
      xp: t.xp * (elite ? 2 : 1),
      color: elite ? "#ffd24a" : t.color, boss: false, elite,
      shootTimer: type === "shooter" ? rand(1.0, 2.0) : 0,
      flash: 0, wob: rand(0, TAU), kbX: 0, kbY: 0,
      chargeTime: opts && opts.charge ? 1.9 : 0,
    };
    game.enemies.push(e);
    return e;
  }

  function spawnEnemy(type) {
    const p = spawnPoint();
    spawnEnemyAt(type, p.x, p.y);
  }

  function spawnBoss(kind) {
    // Le boss apparaît toujours, même si la limite d'ennemis est atteinte.
    // Sa force suit la même échelle que les ennemis (zones, niveau, durée).
    game.bossCount++;
    const info = BOSS_INFO[kind] || BOSS_INFO.big;
    const isBig = kind === "big";
    discover("boss-" + (isBig ? "big" : "mini"));
    const p = spawnPoint();
    const sc = enemyScale();
    const hp = info.hp * sc.hp * 0.9;
    game.enemies.push({
      type: "boss", bossKind: isBig ? "big" : "mini", num: game.bossCount, x: p.x, y: p.y, r: info.r,
      hp, maxHp: hp,
      dmg: Math.max(2, Math.round(info.dmg * sc.dmgMul + sc.dmgAdd)),
      speed: info.speed * Math.min(1.5, sc.sp),
      xp: info.xp + (isBig ? 8 : 4) * game.zone, color: info.color, boss: true,
      flash: 0, wob: 0, kbX: 0, kbY: 0,
      specialTimer: 3.2, specialWindup: 0, specialKind: 0, dashTime: 0, dashVX: 0, dashVY: 0,
    });
    game.flash = isBig ? 0.8 : 0.5;
    game.shake = isBig ? 14 : 8;
    audio.sfx("boss");
    showBanner(isBig ? "GROS BOSS !" : "MINI-BOSS !", "boss");
  }

  // Attaques spéciales des boss : nova d'acide, ruée, renforts (gros boss).
  function bossCastSpecial(e, p) {
    const big = e.bossKind === "big";
    e.specialKind = (e.specialKind || 0) + 1;
    const k = e.specialKind % (big ? 3 : 2);
    const ang0 = Math.atan2(p.y - e.y, p.x - e.x);
    if (k === 1) {
      const n = big ? 14 : 8;
      for (let i = 0; i < n; i++) {
        const a = ang0 + (i / n) * TAU;
        game.ebullets.push({
          x: e.x + Math.cos(a) * (e.r + 6), y: e.y + Math.sin(a) * (e.r + 6),
          vx: Math.cos(a) * 200, vy: Math.sin(a) * 200,
          r: 6.5, dmg: Math.max(4, Math.round(e.dmg * 0.55)), life: 4.2, wob: rand(0, TAU), boss: true,
        });
      }
      game.rings.push({ x: e.x, y: e.y, maxR: e.r * 3, life: 0.35, max: 0.35 });
      audio.sfx("explode");
    } else if (k === 2) {
      const d = Math.hypot(p.x - e.x, p.y - e.y) || 1;
      e.dashVX = (p.x - e.x) / d;
      e.dashVY = (p.y - e.y) / d;
      e.dashTime = 0.9;
      e.flash = 0.2;
      audio.sfx("boss");
    } else {
      const n = 4 + Math.min(4, game.zone * 2);
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand(-0.3, 0.3);
        const x = clamp(e.x + Math.cos(a) * (e.r + 40), 30, MAP_W - 30);
        const y = clamp(e.y + Math.sin(a) * (e.r + 40), 30, MAP_H - 30);
        spawnEnemyAt(Math.random() < 0.5 ? "fast" : "basic", x, y, { noElite: true });
      }
      showBanner("RENFORTS !", "boss");
      audio.sfx("boss");
    }
  }

  function hasLiveBoss() {
    for (const e of game.enemies) {
      if (e.boss && !e.dead) return true;
    }
    return false;
  }

  // Événements de fin de partie : encerclement ou charge.
  function triggerEvent(kind) {
    const p = game.player;
    const lvl = game.level, z = game.zone;
    if (kind === "encircle") {
      const n = Math.min(30, 12 + z * 3 + Math.floor(Math.max(0, lvl - 10) / 3));
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand(-0.08, 0.08);
        const rad = 380 + rand(-25, 35);
        const x = clamp(p.x + Math.cos(a) * rad, 30, MAP_W - 30);
        const y = clamp(p.y + Math.sin(a) * rad, 30, MAP_H - 30);
        spawnEnemyAt(Math.random() < 0.25 ? "fast" : "basic", x, y, { noElite: true });
      }
      game.rings.push({ x: p.x, y: p.y, maxR: 430, life: 0.6, max: 0.6 });
      showBanner("ENCERCLEMENT !", "boss");
      audio.sfx("boss");
    } else {
      const n = Math.min(18, 8 + z * 2 + Math.floor(Math.max(0, lvl - 10) / 4));
      const a = rand(0, TAU);
      const dirx = Math.cos(a), diry = Math.sin(a);
      const px = -diry, py = dirx;
      const rad = 520;
      for (let i = 0; i < n; i++) {
        const off = (i - (n - 1) / 2) * 34;
        const x = clamp(p.x + dirx * rad + px * off + rand(-15, 15), 30, MAP_W - 30);
        const y = clamp(p.y + diry * rad + py * off + rand(-15, 15), 30, MAP_H - 30);
        spawnEnemyAt("fast", x, y, { charge: true, noElite: true });
      }
      showBanner("CHARGE !", "boss");
      audio.sfx("boss");
    }
  }

  function spawnRate() {
    const t = game.time, lvl = game.level;
    let rate = 0.6 + t * 0.013 + Math.max(0, lvl - 1) * 0.07;
    // Début de partie plus doux : la pression monte progressivement sur 60 secondes.
    if (t < 60) rate *= 0.45 + 0.55 * (t / 60);
    // Vagues douces : le rythme respire.
    rate *= 0.85 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.33 + 1));
    // Pendant un combat de boss, moins de vagues pour laisser de la place au duel.
    for (const e of game.enemies) {
      if (e.boss && !e.dead) { rate *= 0.4; break; }
    }
    // Après le niveau 10 et dans les zones suivantes, le flot augmente.
    const cap = Math.min(18, 7.5 + Math.max(0, lvl - 10) * 0.35 + game.zone * 1.5);
    return Math.min(cap, rate);
  }

  // Chances d'apparition des mobs selon le niveau (les nouveaux mobs arrivent à 3, 6, 8 puis 12).
  function spawnChances(lvl, t) {
    return {
      fast: lvl >= ENEMY_TYPES.fast.unlock
        ? Math.min(0.32, 0.12 + (lvl - ENEMY_TYPES.fast.unlock) * 0.018 + Math.max(0, t - 30) * 0.0007) : 0,
      tank: lvl >= ENEMY_TYPES.tank.unlock
        ? Math.min(0.15, 0.06 + (lvl - ENEMY_TYPES.tank.unlock) * 0.012) : 0,
      shooter: lvl >= ENEMY_TYPES.shooter.unlock
        ? Math.min(0.12, 0.05 + (lvl - ENEMY_TYPES.shooter.unlock) * 0.01) : 0,
      splitter: lvl >= ENEMY_TYPES.splitter.unlock
        ? Math.min(0.13, 0.06 + (lvl - ENEMY_TYPES.splitter.unlock) * 0.01) : 0,
    };
  }

  function pickSpawnType(roll, lvl, t) {
    const c = spawnChances(lvl, t);
    if (roll < c.fast) return "fast";
    if (roll < c.fast + c.tank) return "tank";
    if (roll < c.fast + c.tank + c.shooter) return "shooter";
    if (roll < c.fast + c.tank + c.shooter + c.splitter) return "splitter";
    return "basic";
  }

  function updateSpawning(dt) {
    if (game.zoneClear) return; // fin de map : plus de nouvelles apparitions
    // Didacticiel : aucun ennemi pendant l'étape « déplace-toi », un seul Rampeur lent ensuite.
    if (tutorial && tutorial.active && tutorial.step <= 2) return;
    const t = game.time, lvl = game.level;
    game.spawnTimer -= dt;
    let guard = 0;
    const rate = spawnRate() * (tutorial && tutorial.active ? 0.75 : 1);
    while (game.spawnTimer <= 0 && guard++ < 4) {
      game.spawnTimer += 1 / Math.max(0.2, rate);
      spawnEnemy(pickSpawnType(Math.random(), lvl, t));
    }
    if (game.spawnTimer < 0) game.spawnTimer = 0;
  }

  // Fin de la map : après le gros boss, on attend que tous les ennemis soient morts.
  function finishZone() {
    const p = game.player;
    // Les pièces restées au sol sont encaissées avant le rechargement.
    for (const c of game.pickups) addCoins(c.value);
    game.pickups.length = 0;
    game.bullets.length = 0;
    game.ebullets.length = 0;
    game.rings.length = 0;
    game.blasts.length = 0;
    game.floaters.length = 0;
    // Nouvelle carte : nouveau thème, joueur replacé au centre, court répit.
    game.zone++;
    game.zoneClear = false;
    game.clearTimer = 0;
    p.x = MAP_W / 2;
    p.y = MAP_H / 2;
    p.invuln = Math.max(p.invuln, 1.2);
    game.spawnTimer = 1.6;
    game.shake = 8;
    // Boss en attente (niveau atteint pendant la fin de map) et paliers rattrapés.
    const nextBosses = game.pendingBosses.splice(0);
    while (game.level >= game.nextBossLevel) {
      nextBosses.push(game.nextBossKind);
      game.nextBossLevel += LEVELS_PER_ZONE / 2;
      game.nextBossKind = game.nextBossKind === "mini" ? "big" : "mini";
    }
    game.bossNotice = "";
    showBanner("NOUVELLE MAP · " + biomeFor().name, "good");
    for (const kind of nextBosses) spawnBoss(kind);
  }

  // Écran de victoire : la carte suivante n'est chargée qu'après « Continuer ».
  function victoryFromGame() {
    return {
      zone: game.zone,
      theme: biomeFor().name,
      nextTheme: Biomes.get((game.zone + 1) % Biomes.count).name,
      time: game.time, level: game.level, kills: game.kills, coins: game.coins,
    };
  }

  function openVictory(info, fromResume) {
    const vi = info || victoryFromGame();
    victoryInfo = vi;
    state = "victory";
    keys.clear();
    resetJoysticks();
    el.victorySub.textContent = vi.theme + " — carte " + (vi.zone + 1) + " terminée, tous les ennemis sont éliminés";
    el.victoryTime.textContent = fmtTime(vi.time);
    el.victoryLevel.textContent = String(vi.level);
    el.victoryKills.textContent = String(vi.kills);
    el.victoryCoins.textContent = "◎ " + vi.coins;
    el.victoryNext.textContent = "Prochaine carte : " + vi.nextTheme;
    el.btnVictoryContinue.textContent = "CONTINUER · " + vi.nextTheme;
    clearTimeout(bannerTimer);
    el.banner.classList.remove("show");
    el.bossHud.classList.add("hidden");
    showScreen("victory");
    if (!fromResume) audio.sfx("victory");
    saveRun("victory", vi);
  }

  function continueFromVictory() {
    if (state !== "victory") return;
    victoryInfo = null;
    pauseFrom = "playing";
    finishZone();
    state = "playing";
    keys.clear();
    autoSaveTimer = 0;
    game.lastTime = performance.now();
    showScreen(null);
    updateHud();
    saveRun("playing");
    checkRotate();
  }

  // Le Diviseur éclate en deux petites gelées rapides.
  function spawnSplitter(parent) {
    if (game.enemies.length + 2 > MAX_ENEMIES) return;
    for (let i = 0; i < 2; i++) {
      const a = rand(0, TAU);
      const hp = Math.max(2, parent.maxHp * 0.28);
      game.enemies.push({
        type: "splitter", small: true, x: parent.x + Math.cos(a) * 12, y: parent.y + Math.sin(a) * 12, r: 11,
        hp, maxHp: hp, dmg: Math.max(3, Math.round(parent.dmg * 0.5)), speed: parent.speed * 1.3, xp: 1,
        color: ENEMY_TYPES.splitter.color, boss: false, shootTimer: 0,
        flash: 0, wob: rand(0, TAU), kbX: 0, kbY: 0,
      });
    }
  }

  // ---------- Particules et effets ----------
  function burst(x, y, color, count, speed) {
    for (let i = 0; i < count; i++) {
      if (game.particles.length >= MAX_PARTICLES) break;
      const a = rand(0, TAU);
      const s = rand(speed * 0.3, speed);
      game.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: rand(0.25, 0.6), max: 0.6, color, size: rand(1.5, 3.5),
      });
    }
  }

  // Dégâts de zone : le projectile explose et blesse tous les ennemis proches.
  function explode(x, y, p, skip) {
    if (p.aoe <= 0) return;
    const radius = 52 + (p.aoe - 1) * 16;
    const dmg = Math.max(1, p.damage * (0.45 + 0.15 * (p.aoe - 1)));
    const enemies = game.enemies;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead || (skip && skip.indexOf(e) !== -1)) continue;
      const rr = radius + e.r;
      if (dist2(x, y, e.x, e.y) < rr * rr) damageEnemy(e, dmg, x, y);
    }
    game.rings.push({ x, y, maxR: radius, life: 0.28, max: 0.28 });
    burst(x, y, "#ffb02e", 10, 230);
    burst(x, y, COLORS.bullet, 5, 150);
    if (game.shake < 3) game.shake = 3;
    audio.sfx("explode");
  }

  function updateRings(dt) {
    const rs = game.rings;
    for (let i = rs.length - 1; i >= 0; i--) {
      rs[i].life -= dt;
      if (rs[i].life <= 0) {
        rs[i] = rs[rs.length - 1];
        rs.pop();
      }
    }
  }

  // Bombes de mort : les explosions s'enchaînent sans récursion.
  function updateBlasts() {
    let guard = 0;
    while (game.blasts.length && guard++ < 800) {
      const b = game.blasts.shift();
      game.rings.push({ x: b.x, y: b.y, maxR: b.r, life: 0.24, max: 0.24 });
      burst(b.x, b.y, "#ffb02e", 6, 170);
      const list = game.enemies;
      for (let i = 0; i < list.length; i++) {
        const e = list[i];
        if (e.dead) continue;
        const rr = b.r + e.r;
        if (dist2(b.x, b.y, e.x, e.y) < rr * rr) damageEnemy(e, b.dmg, b.x, b.y);
      }
    }
  }

  // ---------- Mise à jour ----------
  function updatePlayer(dt) {
    const p = game.player;
    let dx = 0, dy = 0;
    // Z = haut (AZERTY), W = haut (QWERTY) ; Q = gauche (AZERTY), A = gauche
    if (keys.has("KeyZ") || keys.has("KeyW") || keys.has("ArrowUp")) dy -= 1;
    if (keys.has("KeyS") || keys.has("ArrowDown")) dy += 1;
    if (keys.has("KeyQ") || keys.has("KeyA") || keys.has("ArrowLeft")) dx -= 1;
    if (keys.has("KeyD") || keys.has("ArrowRight")) dx += 1;

    // Joystick gauche (tactile) : la vitesse suit l'inclinaison du doigt.
    if (touchMode) {
      dx += joy.move.x;
      dy += joy.move.y;
    }
    const mag = Math.hypot(dx, dy);
    if (mag > 1) {
      dx /= mag;
      dy /= mag;
    }
    p.moving = mag > 0.15;
    p.x += dx * p.speed * dt;
    p.y += dy * p.speed * dt;
    // La carte est finie : le joueur reste dans ses limites.
    p.x = clamp(p.x, p.r + 6, MAP_W - p.r - 6);
    p.y = clamp(p.y, p.r + 6, MAP_H - p.r - 6);
    p.bob += dt * (p.moving ? 10 : 4);
    if (p.invuln > 0) p.invuln -= dt;
    // Régénération : rendement décroissant avec le niveau et les zones.
    if (p.regen > 0 && p.hp > 0) {
      const eff = p.regen / (1 + Math.max(0, game.level - 1) * 0.09 + game.zone * 0.35);
      p.hp = Math.min(p.maxHp, p.hp + eff * dt);
    }
    // Vol de vie : réserve limitée qui se recharge lentement (pas de soin infini).
    const leechCap = 1.5 + p.lifesteal * 0.8;
    p.leechPool = Math.min(leechCap, (p.leechPool || 0) + (1.2 + p.lifesteal * 0.35) * dt);
    if (p.muzzle > 0) p.muzzle = Math.max(0, p.muzzle - dt);

    // Visée : joystick droit en tactile, souris avec clavier/souris.
    if (touchMode) {
      if (joy.aim.len > 0.25) p.aim = Math.atan2(joy.aim.y, joy.aim.x);
    } else {
      let tx, ty;
      if (mouse.active) {
        tx = p.x + (mouse.x - W / 2) / viewScale;
        ty = p.y + (mouse.y - H / 2) / viewScale;
      } else {
        tx = p.x + 100;
        ty = p.y;
      }
      p.aim = Math.atan2(ty - p.y, tx - p.x);
    }

    // Tir automatique
    p.fireTimer -= dt;
    if (p.fireTimer <= 0) {
      p.fireTimer = p.fireInterval;
      fire(p);
    }
  }

  function fire(p) {
    audio.sfx("shoot");
    p.muzzle = 0.07;
    const n = p.shots;
    const spread = n > 1 ? Math.min(0.85, 0.13 * (n - 1)) : 0;
    for (let i = 0; i < n; i++) {
      const off = n === 1 ? 0 : -spread / 2 + (spread * i) / (n - 1);
      const a = p.aim + off;
      game.bullets.push({
        x: p.x + Math.cos(a) * (p.r + 6),
        y: p.y + Math.sin(a) * (p.r + 6),
        vx: Math.cos(a) * p.bulletSpeed,
        vy: Math.sin(a) * p.bulletSpeed,
        r: 4.5, dmg: p.damage, life: p.range / p.bulletSpeed,
      });
    }
  }

  // Canons orbitaux : ils visent seuls l'ennemi le plus proche.
  function updateCannons(dt) {
    const p = game.player;
    if (p.cannons <= 0) return;
    const orbit = p.r + 22;
    p.cannonAngle += dt * 1.6;
    while (p.cannonsReady.length < p.cannons) p.cannonsReady.push(0.25 + p.cannonsReady.length * 0.15);
    while (p.cannonAim.length < p.cannons) p.cannonAim.push(0);
    const enemies = game.enemies;
    for (let i = 0; i < p.cannons; i++) {
      p.cannonsReady[i] -= dt;
      const a = p.cannonAngle + (i / p.cannons) * TAU;
      const cx = p.x + Math.cos(a) * orbit;
      const cy = p.y + Math.sin(a) * orbit;
      let target = null, bestD = 350 * 350;
      for (let j = 0; j < enemies.length; j++) {
        const e = enemies[j];
        if (e.dead) continue;
        const d2 = dist2(cx, cy, e.x, e.y);
        if (d2 < bestD) { bestD = d2; target = e; }
      }
      if (target) p.cannonAim[i] = Math.atan2(target.y - cy, target.x - cx);
      if (target && p.cannonsReady[i] <= 0) {
        p.cannonsReady[i] = 0.55;
        const ang = p.cannonAim[i];
        game.bullets.push({
          x: cx + Math.cos(ang) * 10,
          y: cy + Math.sin(ang) * 10,
          vx: Math.cos(ang) * 580,
          vy: Math.sin(ang) * 580,
          r: 3.6, dmg: Math.max(1, p.damage * 0.65), life: 0.62, cannon: true,
        });
        audio.sfx("cannon");
        burst(cx + Math.cos(ang) * 11, cy + Math.sin(ang) * 11, "#bfefff", 2, 60);
      }
    }
  }

  function damageEnemy(e, amount, fromX, fromY) {
    const alreadyFlash = e.flash > 0;
    e.hp -= amount;
    e.flash = 0.12;
    const d = Math.hypot(e.x - fromX, e.y - fromY) || 1;
    const kb = e.boss ? 6 : 26;
    e.kbX += ((e.x - fromX) / d) * kb;
    e.kbY += ((e.y - fromY) / d) * kb;
    // Chiffres de dégâts : un seul par ennemi toutes les ~0,12 s pour rester lisible.
    if (!alreadyFlash && game.floaters.length < 46) {
      game.floaters.push({
        x: e.x + rand(-10, 10), y: e.y - e.r - 4,
        text: String(Math.max(1, Math.round(amount))), life: 0.5, max: 0.5, kind: "dmg",
      });
    }
    if (e.hp <= 0) killEnemy(e);
  }

  function killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    game.kills++;
    const owner = game.player;
    // Bombe de mort : l'ennemi explose et blesse ses voisins (chaîne gérée dans updateBlasts).
    if (owner.bomb > 0) {
      game.blasts.push({ x: e.x, y: e.y, r: 54 + owner.bomb * 10, dmg: 2 + owner.bomb * 2 });
    }
    // Vol de vie : chaque élimination rend un peu de vie, dans la limite de la réserve.
    if (owner.lifesteal > 0) {
      const heal = Math.min(owner.lifesteal, owner.leechPool || 0);
      if (heal > 0) {
        owner.hp = Math.min(owner.maxHp, owner.hp + heal);
        owner.leechPool -= heal;
      }
    }
    let bossCoins = 0;
    let bossHeal = 0;
    if (e.boss) {
      const big = e.bossKind === "big";
      bossHeal = big ? 25 : 12;
      bossCoins = big ? 12 + Math.min(10, game.zone * 2) : 5 + Math.min(6, game.zone);
      spawnCoins(e.x, e.y, bossCoins);
      game.shake = big ? 18 : 10;
      game.flash = big ? 0.5 : 0.3;
      burst(e.x, e.y, e.color, big ? 50 : 28, big ? 420 : 300);
      audio.sfx("bossdown");
      // Récompense : le boss rend de la vie et des pièces.
      owner.hp = Math.min(owner.maxHp, owner.hp + bossHeal);
      if (big) {
        // On garde le thème : la map suivante attend que tous les ennemis soient morts.
        game.zoneClear = true;
        game.clearTimer = 0.9;
        // Onde de choc : les ennemis restants sont affaiblis (mais toujours vivants)
        // pour que le nettoyage avant la nouvelle map soit rapide et lisible.
        for (const other of game.enemies) {
          if (other === e || other.dead || other.boss) continue;
          other.hp = Math.min(other.hp, Math.max(1, other.maxHp * 0.25));
          other.flash = 0.15;
        }
        game.rings.push({ x: e.x, y: e.y, maxR: 520, life: 0.5, max: 0.5 });
        showBanner("GROS BOSS VAINCU ! TERMINEZ LES ENNEMIS", "good");
      } else {
        showBanner("MINI-BOSS VAINCU ! +" + bossHeal + " VIE · +" + bossCoins + " ◎", "good");
      }
    } else {
      if (e.type === "splitter" && !e.small && !game.zoneClear) spawnSplitter(e);
      burst(e.x, e.y, e.color, 7, 180);
      audio.sfx("kill");
      // Pièces : les ennemis ordinaires en laissent tomber de temps en temps.
      if (e.tutorial) {
        spawnCoins(e.x, e.y, 2);
      } else {
        const chance = e.elite ? 1 : ({ basic: 0.12, fast: 0.1, tank: 0.3, shooter: 0.25, splitter: 0.2 }[e.type] || 0.1);
        game.coinPity = (game.coinPity || 0) + 1;
        if (Math.random() < chance || game.coinPity >= 8) {
          game.coinPity = 0;
          spawnCoins(e.x, e.y, e.elite ? 2 : 1);
        }
      }
    }
    // L'expérience va directement dans la barre, sans bille au sol.
    // Un petit texte flottant garde un retour visuel à l'endroit du kill.
    if (game.floaters.length < 46) {
      game.floaters.push({
        x: e.x + rand(-22, 22), y: e.y - e.r - 8 - rand(0, 14),
        text: "+" + e.xp + " XP", life: 0.75, max: 0.75, kind: "xp",
      });
    }
    if (e.tutorial && tutorial && tutorial.active && tutorial.step === 2) tutSetStep(3);
    addXp(e.xp);
    // Si le boss fait passer de niveau, l'écran de choix remplace la bannière :
    // on rappelle la victoire dans le sous-titre pour ne pas la perdre.
    if (e.boss && state === "levelup") {
      el.levelupSub.textContent =
        "BOSS VAINCU ! +" + bossHeal + " VIE · +" + bossCoins + " ◎ — " + el.levelupSub.textContent;
    }
  }

  function updateBullets(dt) {
    const bullets = game.bullets;
    const enemies = game.enemies;
    const p = game.player;
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      const bx0 = b.x, by0 = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0) {
        bullets[i] = bullets[bullets.length - 1];
        bullets.pop();
        continue;
      }

      // Les projectiles traversent tous les ennemis qu'ils touchent.
      let direct = null;
      for (let j = 0; j < enemies.length; j++) {
        const e = enemies[j];
        if (e.dead) continue;
        const rr = e.r + b.r;
        if (segDist2(bx0, by0, b.x, b.y, e.x, e.y) < rr * rr) {
          damageEnemy(e, b.dmg, b.x, b.y);
          audio.sfx("hit");
          if (!direct) direct = [];
          direct.push(e);
        }
      }
      if (direct) {
        if (p.aoe > 0) explode(b.x, b.y, p, direct);
        burst(b.x, b.y, b.cannon ? "#ffd166" : COLORS.bullet, 3, 120);
        bullets[i] = bullets[bullets.length - 1];
        bullets.pop();
      }
    }
  }

  function hurtPlayer(dmg) {
    const p = game.player;
    if (p.invuln > 0) return false;
    p.hp -= dmg;
    p.invuln = 0.75;
    game.shake = Math.min(16, 6 + dmg * 0.3);
    game.flash = Math.max(game.flash, 0.25);
    burst(p.x, p.y, "#ff2e5b", 10, 200);
    audio.sfx("hurt");
    if (p.hp <= 0) {
      p.hp = 0;
      updateHud();
      gameOver();
      return true;
    }
    return false;
  }

  // Projectiles d'acide des Cracheurs.
  function updateEnemyBullets(dt) {
    const p = game.player;
    const list = game.ebullets;
    for (let i = list.length - 1; i >= 0; i--) {
      const b = list[i];
      const bx0 = b.x, by0 = b.y;
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      if (b.life <= 0 || b.x < 0 || b.y < 0 || b.x > MAP_W || b.y > MAP_H) {
        list[i] = list[list.length - 1];
        list.pop();
        continue;
      }
      const rr = b.r + p.r;
      if (p.invuln <= 0 && segDist2(bx0, by0, b.x, b.y, p.x, p.y) < rr * rr) {
        burst(b.x, b.y, "#c8ff4a", 6, 140);
        if (hurtPlayer(b.dmg)) return;
        list[i] = list[list.length - 1];
        list.pop();
      }
    }
  }

  function updateEnemies(dt) {
    const p = game.player;
    const enemies = game.enemies;
    const sepRadius = 34;
    const sep2 = sepRadius * sepRadius;

    // Grille spatiale : la séparation ne compare qu'aux voisins proches.
    const cell = sepRadius;
    const grid = new Map();
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead) continue;
      const key = ((Math.floor(e.x / cell) + 32768) << 16) | (Math.floor(e.y / cell) + 32768);
      let bucket = grid.get(key);
      if (!bucket) { bucket = []; grid.set(key, bucket); }
      bucket.push(i);
    }

    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead) continue;
      const dx = p.x - e.x, dy = p.y - e.y;
      const d = Math.hypot(dx, dy) || 1;

      // Poursuite
      let vx = (dx / d) * e.speed;
      let vy = (dy / d) * e.speed;

      // Événement « CHARGE » : les Dardeurs foncent plus vite pendant quelques secondes.
      if (e.chargeTime > 0) {
        e.chargeTime -= dt;
        vx *= 1.85;
        vy *= 1.85;
      }

      // Attaques spéciales des boss : nova d'acide, ruée, renforts.
      if (e.boss && !game.zoneClear) {
        if (e.specialWindup > 0) {
          e.specialWindup -= dt;
          if (e.specialWindup <= 0) bossCastSpecial(e, p);
        } else {
          e.specialTimer = (e.specialTimer === undefined ? 4 : e.specialTimer) - dt;
          if (e.specialTimer <= 0) {
            e.specialTimer = e.bossKind === "big" ? 4.4 : 5.4;
            e.specialWindup = 0.6;
            e.flash = 0.2;
          }
        }
        if (e.dashTime > 0) {
          e.dashTime -= dt;
          const dk = e.bossKind === "big" ? 3.8 : 3.1;
          vx = e.dashVX * e.speed * dk;
          vy = e.dashVY * e.speed * dk;
        } else if (e.specialWindup > 0) {
          vx *= 0.15;
          vy *= 0.15;
        }
      }

      // Le Cracheur garde ses distances et tire des projectiles d'acide.
      // Pendant la fin de map (zoneClear), il arrête de fuir : le nettoyage est rapide.
      if (e.type === "shooter" && !game.zoneClear) {
        if (d < 210) {
          vx = -vx;
          vy = -vy;
        } else if (d <= 320) {
          const dir = Math.sin(e.wob * 0.5) >= 0 ? 1 : -1;
          vx = (-dy / d) * e.speed * 0.55 * dir;
          vy = (dx / d) * e.speed * 0.55 * dir;
        }
        e.shootTimer -= dt;
        if (e.shootTimer <= 0) {
          e.shootTimer = rand(2.0, 2.9);
          if (d < 560) {
            const ang = Math.atan2(p.y - e.y, p.x - e.x);
            const sp = 215;
            game.ebullets.push({
              x: e.x + Math.cos(ang) * (e.r + 4), y: e.y + Math.sin(ang) * (e.r + 4),
              vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp,
              r: 5.5, dmg: Math.max(3, Math.round(e.dmg * 0.75)), life: 3.4, wob: rand(0, TAU),
            });
          }
        }
      }

      // Légère ondulation pour un mouvement organique
      e.wob += dt * 3;
      const wob = Math.sin(e.wob) * 0.28;
      const nx = -dy / d, ny = dx / d;
      vx += nx * e.speed * wob;
      vy += ny * e.speed * wob;

      // Refoulement (séparation) avec les voisins de la grille
      let pushX = 0, pushY = 0;
      const cx = Math.floor(e.x / cell), cy = Math.floor(e.y / cell);
      for (let gx = cx - 1; gx <= cx + 1; gx++) {
        for (let gy = cy - 1; gy <= cy + 1; gy++) {
          const bucket = grid.get(((gx + 32768) << 16) | (gy + 32768));
          if (!bucket) continue;
          for (let b = 0; b < bucket.length; b++) {
            const j = bucket[b];
            if (j === i) continue;
            const o = enemies[j];
            const ox = e.x - o.x, oy = e.y - o.y;
            const d2 = ox * ox + oy * oy;
            if (d2 > 0 && d2 < sep2) {
              const dd = Math.sqrt(d2);
              const f = (sepRadius - dd) / sepRadius;
              const ux = ox / dd, uy = oy / dd;
              pushX += ux * f; pushY += uy * f;
              o.x -= ux * f * 0.3; o.y -= uy * f * 0.3;
            }
          }
        }
      }

      e.x += (vx + pushX * 120) * dt + e.kbX * dt;
      e.y += (vy + pushY * 120) * dt + e.kbY * dt;
      e.kbX *= 0.86;
      e.kbY *= 0.86;
      if (e.flash > 0) e.flash -= dt;
      // Les ennemis restent aussi dans la carte.
      e.x = clamp(e.x, e.r + 4, MAP_W - e.r - 4);
      e.y = clamp(e.y, e.r + 4, MAP_H - e.r - 4);

      // Contact avec le joueur
      const rr = e.r + p.r;
      if (d < rr) {
        const wasInvuln = p.invuln > 0;
        if (hurtPlayer(e.dmg)) return;
        // Épines : l'ennemi qui touche le joueur reçoit des dégâts en retour.
        if (!wasInvuln && p.thorns > 0 && !e.dead) damageEnemy(e, p.thorns, p.x, p.y);
        // Repousse l'ennemi pour éviter qu'il reste collé
        const ux = (e.x - p.x) / (d || 1), uy = (e.y - p.y) / (d || 1);
        const overlap = rr - d;
        e.x += ux * overlap;
        e.y += uy * overlap;
        // Recul marqué au moment de l'impact (plus fort sur les petits ennemis).
        if (!wasInvuln) {
          const kick = e.boss ? 110 : e.elite ? 300 : 430;
          e.kbX = ux * kick;
          e.kbY = uy * kick;
        }
      }
    }

    // Nettoyage des ennemis morts
    for (let i = enemies.length - 1; i >= 0; i--) {
      if (enemies[i].dead) {
        enemies[i] = enemies[enemies.length - 1];
        enemies.pop();
      }
    }
  }

  function updateParticles(dt) {
    const ps = game.particles;
    for (let i = ps.length - 1; i >= 0; i--) {
      const q = ps[i];
      q.x += q.vx * dt;
      q.y += q.vy * dt;
      q.vx *= 0.94;
      q.vy *= 0.94;
      q.life -= dt;
      if (q.life <= 0) {
        ps[i] = ps[ps.length - 1];
        ps.pop();
      }
    }
  }

  function updateFloaters(dt) {
    const fs = game.floaters;
    for (let i = fs.length - 1; i >= 0; i--) {
      fs[i].life -= dt;
      fs[i].y -= 38 * dt;
      if (fs[i].life <= 0) {
        fs[i] = fs[fs.length - 1];
        fs.pop();
      }
    }
  }

  // ---------- Pièces lâchées par les boss ----------
  function spawnCoins(x, y, count) {
    for (let i = 0; i < count; i++) {
      const a = (i / count) * TAU + rand(-0.3, 0.3);
      const s = rand(80, 210);
      game.pickups.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        age: 0, spin: rand(0, TAU), value: 1,
      });
    }
  }

  function updatePickups(dt) {
    const p = game.player;
    const list = game.pickups;
    for (let i = list.length - 1; i >= 0; i--) {
      const c = list[i];
      c.age += dt;
      c.spin += dt * 6;
      if (c.age < 0.45) {
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vx *= 0.9;
        c.vy *= 0.9;
      } else {
        // Les pièces reviennent automatiquement vers le joueur.
        const dx = p.x - c.x, dy = p.y - c.y;
        const d = Math.hypot(dx, dy) || 1;
        if (d < p.r + 12) {
          addCoins(c.value);
          onCoinPickup();
          audio.sfx("coin");
          burst(c.x, c.y, "#ffd76a", 4, 110);
          list[i] = list[list.length - 1];
          list.pop();
          continue;
        }
        const speed = Math.min(900, 160 + (c.age - 0.45) * 1200);
        c.x += (dx / d) * speed * dt;
        c.y += (dy / d) * speed * dt;
      }
      c.x = clamp(c.x, 6, MAP_W - 6);
      c.y = clamp(c.y, 6, MAP_H - 6);
    }
  }

  function update(dt) {
    game.time += dt;
    if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 40);
    if (game.flash > 0) game.flash = Math.max(0, game.flash - dt * 2.2);

    updatePlayer(dt);
    updateTutorial(dt);
    updateSpawning(dt);
    // Événements de fin de partie : encerclement et charge (après le niveau 10).
    if (!game.zoneClear && game.level > 10 && !(tutorial && tutorial.active) && !hasLiveBoss()) {
      game.eventTimer -= dt;
      if (game.eventTimer <= 0) {
        game.eventTimer = Math.max(18, 34 - game.zone * 2 + rand(-3, 5));
        triggerEvent(game.eventKind);
        game.eventKind = game.eventKind === "encircle" ? "charge" : "encircle";
      }
    }
    updateEnemies(dt);
    if (state !== "playing") return; // game over pendant la mise à jour
    updateBullets(dt);
    updateEnemyBullets(dt);
    if (state !== "playing") return; // game over, choix de niveau ou fin de carte
    updateBlasts();
    updateCannons(dt);
    updateRings(dt);
    updateParticles(dt);
    updateFloaters(dt);
    updatePickups(dt);

    // Fin de carte : on attend que le dernier ennemi soit mort, puis on
    // affiche l'écran de victoire (la carte suivante attend « Continuer »).
    if (state === "playing" && game.zoneClear) {
      let alive = false;
      for (const e of game.enemies) {
        if (!e.dead) { alive = true; break; }
      }
      if (!alive) {
        game.enemies.length = 0;
        game.clearTimer -= dt;
        if (game.clearTimer <= 0) openVictory();
      }
    }
  }

  // ---------- HUD ----------
  function updateHud() {
    const p = game.player;
    if (!p) return;
    el.hpFill.style.width = clamp((p.hp / p.maxHp) * 100, 0, 100) + "%";
    el.hpText.textContent = Math.ceil(p.hp) + " / " + Math.round(p.maxHp);
    el.xpFill.style.width = clamp((game.xp / game.xpNext) * 100, 0, 100) + "%";
    el.xpText.textContent = Math.floor(game.xp) + " / " + game.xpNext;
    el.time.textContent = fmtTime(game.time);
    el.level.textContent = String(game.level);
    el.kills.textContent = String(game.kills);
    el.coinText.textContent = "◎ " + wallet;

    // Plusieurs boss peuvent être présents : la barre suit le plus proche
    // et le libellé indique combien il en reste.
    let boss = null, bossDist = Infinity, bossTotal = 0, anyBig = false;
    for (const e of game.enemies) {
      if (!e.boss || e.dead) continue;
      bossTotal++;
      if (e.bossKind === "big") anyBig = true;
      const d = dist2(e.x, e.y, p.x, p.y);
      if (d < bossDist) { bossDist = d; boss = e; }
    }
    el.bossHud.classList.toggle("hidden", !boss);
    el.bossHud.classList.toggle("mini", !!boss && !anyBig);
    if (boss) {
      el.bossFill.style.width = clamp((boss.hp / boss.maxHp) * 100, 0, 100) + "%";
      const kindLabel = anyBig ? "GROS BOSS" : "MINI-BOSS";
      el.bossLabel.textContent = bossTotal > 1 ? kindLabel + " ×" + bossTotal : kindLabel;
      if (el.bossHpText) el.bossHpText.textContent = Math.max(0, Math.ceil(boss.hp)) + " / " + Math.ceil(boss.maxHp);
    }
  }

  // ---------- Sol : un thème par map (change après le gros boss et le dernier ennemi) ----------
  const biomePatterns = [];

  function drawGround(cam) {
    // Hors partie (menu, boutique, bestiaire...), le fond reste toujours celui de la première carte.
    const inRun = state === "playing" || state === "paused" || state === "levelup" || state === "victory";
    const idx = inRun ? game.zone % Biomes.count : 0;
    const biome = Biomes.get(idx);
    let pattern = biomePatterns[idx];
    if (!pattern) {
      const c = document.createElement("canvas");
      c.width = c.height = 512;
      biome.buildPattern(c.getContext("2d"), 512);
      pattern = biomePatterns[idx] = ctx.createPattern(c, "repeat");
    }
    const left = Math.max(0, cam.x - view.w / 2 - 40);
    const top = Math.max(0, cam.y - view.h / 2 - 40);
    const right = Math.min(MAP_W, cam.x + view.w / 2 + 40);
    const bottom = Math.min(MAP_H, cam.y + view.h / 2 + 40);
    if (right <= left || bottom <= top) return;
    ctx.save();
    ctx.beginPath();
    ctx.rect(0, 0, MAP_W, MAP_H);
    ctx.clip();
    ctx.fillStyle = pattern;
    ctx.fillRect(left, top, right - left, bottom - top);
    biome.drawDecor(ctx, left, top, right, bottom, game.time);
    ctx.restore();
    // Bordure néon de la carte.
    ctx.save();
    ctx.strokeStyle = "rgba(0, 240, 255, 0.9)";
    ctx.lineWidth = 4 / viewScale;
    ctx.shadowColor = "#00f0ff";
    ctx.shadowBlur = 16;
    ctx.strokeRect(0, 0, MAP_W, MAP_H);
    ctx.restore();
  }

  // ---------- Dessins ----------
  function glow(color, blur) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
  }

  function noGlow() {
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
  }

  function drawEnemy(e) {
    // Élite : anneau doré pulsant. Boss qui prépare une attaque : anneau d'alerte.
    if (e.elite) {
      const pulse = 0.5 + 0.5 * Math.sin(game.time * 6 + e.wob);
      ctx.save();
      ctx.strokeStyle = "rgba(255, 210, 74, " + (0.55 + 0.35 * pulse).toFixed(3) + ")";
      ctx.lineWidth = 2.6;
      ctx.shadowColor = "#ffd24a";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 5 + pulse * 2, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    if (e.boss && e.specialWindup > 0) {
      const k = 1 - clamp(e.specialWindup / 0.6, 0, 1);
      ctx.save();
      ctx.strokeStyle = "rgba(255, 60, 120, " + (0.5 + 0.5 * k).toFixed(3) + ")";
      ctx.lineWidth = 3;
      ctx.shadowColor = "#ff2e5b";
      ctx.shadowBlur = 14;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 18 - k * 12, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    Skins.drawEnemy(ctx, e, game.time);

    // Barre de vie des ennemis résistants
    if (!e.boss && e.maxHp > 8) {
      const w = e.r * 2, pct = clamp(e.hp / e.maxHp, 0, 1);
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(e.x - w / 2, e.y - e.r - 12, w, 4);
      ctx.fillStyle = e.color;
      ctx.fillRect(e.x - w / 2, e.y - e.r - 12, w * pct, 4);
    }
  }

  function drawPickups() {
    if (!game.pickups.length) return;
    for (const c of game.pickups) {
      const pulse = 1 + 0.12 * Math.sin(c.spin);
      ctx.save();
      ctx.translate(c.x, c.y);
      ctx.scale(pulse, 1);
      ctx.fillStyle = "rgba(255, 210, 74, 0.24)";
      ctx.beginPath();
      ctx.arc(0, 0, 15, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffd24a";
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#fff3c4";
      ctx.beginPath();
      ctx.arc(-2.5, -2.6, 2.6, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#a86a00";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(0, 0, 8, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
  }

  // Repère visuel du joueur : un anneau cyan qui pulse, dessiné par-dessus
  // la foule pour retrouver son personnage même au milieu des ennemis.
  function drawPlayerMarker(p) {
    const pulse = 0.5 + 0.5 * Math.sin(game.time * 4.2);
    const r = p.r * (2 + pulse * 0.12);
    ctx.save();
    ctx.strokeStyle = "rgba(125, 249, 255, " + (0.55 + pulse * 0.3).toFixed(3) + ")";
    ctx.lineWidth = 2.2 / viewScale;
    ctx.shadowColor = "#00e5ff";
    ctx.shadowBlur = 9;
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, TAU);
    ctx.stroke();
    // Bouclier visible pendant l'invincibilité temporaire.
    if (p.invuln > 0) {
      ctx.strokeStyle = "rgba(255, 255, 255, " + (0.55 + 0.35 * pulse).toFixed(3) + ")";
      ctx.lineWidth = 3 / viewScale;
      ctx.setLineDash([7, 6]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 2.5, game.time * 3, game.time * 3 + TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    ctx.restore();
  }

  function drawCannons() {
    const p = game.player;
    if (!p || p.cannons <= 0) return;
    const orbit = p.r + 22;
    for (let i = 0; i < p.cannons; i++) {
      const a = p.cannonAngle + (i / p.cannons) * TAU;
      const cx = p.x + Math.cos(a) * orbit;
      const cy = p.y + Math.sin(a) * orbit;
      ctx.save();
      ctx.translate(cx, cy);
      ctx.fillStyle = "rgba(0,0,0,0.3)";
      ctx.beginPath();
      ctx.ellipse(0, 9, 8, 3, 0, 0, TAU);
      ctx.fill();
      glow("#00d5f0", 10);
      ctx.rotate(p.cannonAim[i] || 0);
      ctx.lineCap = "round";
      ctx.strokeStyle = "#0c3b5e";
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.strokeStyle = "#bfefff";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.lineTo(10, 0);
      ctx.stroke();
      ctx.fillStyle = "#1c5a85";
      ctx.beginPath();
      ctx.arc(0, 0, 7.5, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#0c3b5e";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "#7df9ff";
      ctx.beginPath();
      ctx.arc(0, 0, 3.4, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#e8feff";
      ctx.beginPath();
      ctx.arc(-1.5, -1.8, 1.4, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
    noGlow();
  }

  function drawBullet(b) {
    glow(b.cannon ? "#ffd166" : COLORS.bullet, 14);
    ctx.strokeStyle = b.cannon ? "#ffd166" : COLORS.bullet;
    ctx.lineWidth = b.cannon ? 3 : 3.5;
    ctx.lineCap = "round";
    const k = 0.045;
    ctx.beginPath();
    ctx.moveTo(b.x, b.y);
    ctx.lineTo(b.x - b.vx * k, b.y - b.vy * k);
    ctx.stroke();
    ctx.fillStyle = "#ffffff";
    ctx.beginPath();
    ctx.arc(b.x, b.y, b.r * 0.7, 0, TAU);
    ctx.fill();
    noGlow();
  }

  function drawEnemyBullets() {
    if (!game.ebullets.length) return;
    for (const b of game.ebullets) {
      const pulse = 1 + 0.15 * Math.sin(b.wob + game.time * 10);
      glow(b.boss ? "#ff2bd6" : "#9bff3a", 16);
      ctx.fillStyle = b.boss ? "#ff5ad0" : "#c8ff4a";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * pulse, 0, TAU);
      ctx.fill();
      ctx.fillStyle = b.boss ? "#7a0b63" : "#3d9a12";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.45, 0, TAU);
      ctx.fill();
    }
    noGlow();
  }

  function drawRings() {
    for (const r of game.rings) {
      const q = clamp(1 - r.life / r.max, 0, 1);
      const rad = 10 + (r.maxR - 10) * (1 - Math.pow(1 - q, 2));
      ctx.globalAlpha = clamp(r.life / r.max, 0, 1);
      glow("#ffb02e", 14);
      ctx.strokeStyle = "#ffd166";
      ctx.lineWidth = 4;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, TAU);
      ctx.stroke();
      ctx.strokeStyle = "#ff7a1f";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad * 0.72, 0, TAU);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;
    noGlow();
  }

  function drawParticles() {
    for (const q of game.particles) {
      ctx.globalAlpha = clamp(q.life / q.max, 0, 1);
      ctx.fillStyle = q.color;
      ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
    }
    ctx.globalAlpha = 1;
  }

  function drawFloaters() {
    if (!game.floaters.length) return;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.lineJoin = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(5, 3, 15, 0.9)";
    for (const f of game.floaters) {
      const a = clamp(f.life / f.max, 0, 1);
      ctx.globalAlpha = Math.min(1, a * 1.8);
      if (f.kind === "dmg") {
        ctx.font = "900 19px 'Trebuchet MS', 'Segoe UI', sans-serif";
        ctx.shadowColor = "#ff7a1f";
        ctx.shadowBlur = 8;
        ctx.fillStyle = "#ffe066";
      } else {
        ctx.font = "800 20px 'Trebuchet MS', 'Segoe UI', sans-serif";
        ctx.shadowColor = "#00e5ff";
        ctx.shadowBlur = 10;
        ctx.fillStyle = "#c8fdff";
      }
      ctx.strokeText(f.text, f.x, f.y);
      ctx.fillText(f.text, f.x, f.y);
    }
    ctx.restore();
  }

  function makeVignette() {
    const g = ctx.createRadialGradient(
      W / 2, H / 2, Math.min(W, H) * 0.35,
      W / 2, H / 2, Math.max(W, H) * 0.78
    );
    g.addColorStop(0, "rgba(0,0,0,0)");
    g.addColorStop(1, "rgba(0,0,0,0.5)");
    return g;
  }

  function render() {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.fillStyle = "#05030f";
    ctx.fillRect(0, 0, W, H);

    if (!game.player) return;

    // Caméra clampée aux bords de l'arène : plus de grand vide noir au bord de la carte.
    const minCamX = Math.min(view.w / 2, MAP_W / 2);
    const maxCamX = Math.max(MAP_W - view.w / 2, MAP_W / 2);
    const minCamY = Math.min(view.h / 2, MAP_H / 2);
    const maxCamY = Math.max(MAP_H - view.h / 2, MAP_H / 2);
    const cam = {
      x: clamp(game.player.x, minCamX, maxCamX),
      y: clamp(game.player.y, minCamY, maxCamY),
    };
    const sx = game.shake > 0 ? rand(-game.shake, game.shake) * 0.4 : 0;
    const sy = game.shake > 0 ? rand(-game.shake, game.shake) * 0.4 : 0;

    ctx.save();
    ctx.translate(W / 2 + sx, H / 2 + sy);
    ctx.scale(viewScale, viewScale);
    ctx.translate(-cam.x, -cam.y);

    drawGround(cam);
    for (const e of game.enemies) drawEnemy(e);
    drawRings();
    drawPickups();
    for (const b of game.bullets) drawBullet(b);
    drawEnemyBullets();
    drawCannons();
    drawPlayerMarker(game.player);
    Skins.drawPlayer(ctx, game.player);
    drawParticles();
    drawFloaters();

    ctx.restore();

    if (game.flash > 0) {
      ctx.fillStyle = `rgba(255, 60, 140, ${Math.min(0.35, game.flash * 0.35)})`;
      ctx.fillRect(0, 0, W, H);
    }
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, W, H);
    drawMinimap();
  }

  // ---------- Mini-carte ----------
  const mmCtx = el.minimap ? el.minimap.getContext("2d") : null;
  let mmCss = 0;
  let mmDpr = 1;

  function resizeMinimap() {
    if (!el.minimap) return;
    const css = Math.max(60, Math.round(el.minimap.clientWidth || 100));
    const dpr = DPR || 1;
    const size = Math.round(css * dpr);
    if (el.minimap.width !== size || el.minimap.height !== size) {
      el.minimap.width = size;
      el.minimap.height = size;
    }
    mmCss = css;
    mmDpr = dpr;
  }

  function drawMinimap() {
    if (!mmCtx || !game.player) return;
    if (!mmCss) resizeMinimap();
    const c = mmCss, dpr = mmDpr;
    const sx = c / MAP_W, sy = c / MAP_H;
    mmCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    mmCtx.clearRect(0, 0, c, c);
    mmCtx.fillStyle = "rgba(5, 3, 15, 0.72)";
    mmCtx.fillRect(0, 0, c, c);
    // Ennemis en rouge.
    mmCtx.fillStyle = "#ff3048";
    for (const e of game.enemies) {
      if (e.dead) continue;
      const r = e.boss ? 5.2 : e.r > 18 ? 2.9 : 2.3;
      mmCtx.beginPath();
      mmCtx.arc(e.x * sx, e.y * sy, r, 0, TAU);
      mmCtx.fill();
    }
    // Pièces en jaune.
    mmCtx.fillStyle = "#ffd24a";
    for (const p of game.pickups) {
      mmCtx.beginPath();
      mmCtx.arc(p.x * sx, p.y * sy, 2, 0, TAU);
      mmCtx.fill();
    }
    // Joueur en bleu.
    const px = game.player.x * sx, py = game.player.y * sy;
    mmCtx.beginPath();
    mmCtx.arc(px, py, 4.2, 0, TAU);
    mmCtx.fillStyle = "#3aa0ff";
    mmCtx.fill();
    mmCtx.strokeStyle = "#eaffff";
    mmCtx.lineWidth = 1.5;
    mmCtx.stroke();
  }

  // ---------- Boucle principale ----------
  function frame(now) {
    requestAnimationFrame(frame);

    if (state === "playing") {
      let dt = (now - game.lastTime) / 1000;
      game.lastTime = now;
      if (!Number.isFinite(dt) || dt < 0) dt = 0;
      const realDt = Math.min(dt, 0.25);
      // Sous-pas de 50 ms maximum : le chrono suit le temps réel même si les FPS baissent.
      let left = realDt;
      let steps = 0;
      while (left > 0 && state === "playing" && steps++ < 6) {
        const step = Math.min(left, 0.05);
        update(step);
        left -= step;
      }

      hudTimer -= realDt;
      if (hudTimer <= 0) {
        hudTimer = 0.08;
        updateHud();
      }
      // Sauvegarde automatique toutes les 5 secondes : un rechargement de page
      // ou un onglet fermé par erreur ne fait pas perdre la partie.
      if (state === "playing") {
        autoSaveTimer -= realDt;
        if (autoSaveTimer <= 0) {
          autoSaveTimer = 5;
          saveRun("playing");
        }
      }
    } else {
      game.lastTime = now;
      if (state === "start" || state === "over") {
        // Animation légère des particules derrière les menus
        updateParticles(1 / 60);
        updateFloaters(1 / 60);
      }
      if (state === "start") drawRival(now);
    }

    render();
  }

  // ---------- Démarrage ----------
  resize();
  resetGame();
  savedRun = readSavedRun();
  syncSettingsUI();
  updateCoinUi();
  updatePlayButton();
  updateFsUi();
  if (!fsSupported) {
    [el.btnFsStart, el.btnFsPause, el.btnFsGame].forEach((b) => { if (b) b.classList.add("hidden"); });
  }
  // Premier lancement : encadré explicatif des contrôles. Le didacticiel démarre à la première partie.
  if (!controlsSeen()) openHowto(false);
  else showScreen("start");
  requestAnimationFrame((t) => {
    game.lastTime = t;
    frame(t);
  });
})();
