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
    bonusTag: document.getElementById("bonus-tag"),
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
    shopTip: document.getElementById("shop-tip"),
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
    overDetail: document.getElementById("over-detail"),
    overTip: document.getElementById("over-tip"),
    btnHowtoPause: document.getElementById("btn-howto-pause"),
    screenHowto: document.getElementById("screen-howto"),
    howtoList: document.getElementById("howto-list"),
    btnHowto: document.getElementById("btn-howto"),
    btnHowtoSettings: document.getElementById("btn-howto-settings"),
    btnHowtoClose: document.getElementById("btn-howto-close"),
    btnHowtoTutorial: document.getElementById("btn-howto-tutorial"),
    btnTutorial: document.getElementById("btn-tutorial"),
    btnTutorialSettings: document.getElementById("btn-tutorial-settings"),
    btnNavBestia: document.getElementById("btn-nav-bestia"),
    btnNavProg: document.getElementById("btn-nav-prog"),
    btnNavCombat: document.getElementById("btn-nav-combat"),
    screenMeta: document.getElementById("screen-meta"),
    metaCoins: document.getElementById("meta-coins"),
    metaTabSkills: document.getElementById("meta-tab-skills"),
    metaTabMissions: document.getElementById("meta-tab-missions"),
    metaTabStats: document.getElementById("meta-tab-stats"),
    metaSkills: document.getElementById("meta-skills"),
    metaMissions: document.getElementById("meta-missions"),
    metaStats: document.getElementById("meta-stats"),
    btnMetaBack: document.getElementById("btn-meta-back"),
    btnMetaOver: document.getElementById("btn-meta-over"),
    missionToast: document.getElementById("mission-toast"),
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
  const World = window.NeonWorld;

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
    enemyExplosive: "#ff5a3a",
    enemyParasite: "#c86bff",
    enemySummoner: "#4ad7ff",
    boss: "#ff2bd6",
    bossMini: "#8f6bff",
    bullet: "#7df9ff",
  };

  // ---------- V3.0 : stockage sûr (sauvegardes corrompues, copie de secours) ----------
  // Chaque sauvegarde importante est écrite en double : la clé principale et une copie
  // « .bak ». Si la principale est illisible (JSON abîmé), on restaure la copie sans
  // jamais effacer la donnée : le contenu corrompu est archivé dans « .corrupt ».
  const STORE_LABELS = {
    "neonSurvivor.run": "partie en cours",
    "neonSurvivor.best": "record de temps",
    "neonSurvivor.bestLevel": "record de niveau",
    "neonSurvivor.coins": "pièces",
    "neonSurvivor.skins": "skins",
    "neonSurvivor.bestiary": "bestiaire",
    "neonSurvivor.tutorialDone": "didacticiel",
    "neonSurvivor.controlsSeen": "aide",
    "neonSurvivor.meta": "progression",
    "neonSurvivor.comfort": "confort",
    "neonSurvivor.quality": "qualité graphique",
  };
  const STORE_BAD = {};
  const storeRecoveredLabels = [];
  const storeLostLabels = [];

  function parseStore(raw, validate) {
    let parsed;
    try { parsed = JSON.parse(raw); } catch (e) { return STORE_BAD; }
    try {
      const out = validate(parsed);
      return out === null || out === undefined ? STORE_BAD : out;
    } catch (e) {
      return STORE_BAD;
    }
  }

  // Lit une clé avec repli sécurisé. Renvoie null si la clé est absente ou irrécupérable.
  function readStore(key, validate) {
    let raw;
    try { raw = localStorage.getItem(key); } catch (e) { return null; }
    if (raw === null) return null;
    const main = parseStore(raw, validate);
    if (main !== STORE_BAD) return main;
    // Donnée principale corrompue : on tente la copie de secours.
    let bak = null;
    try { bak = localStorage.getItem(key + ".bak"); } catch (e) { bak = null; }
    const fromBak = bak !== null ? parseStore(bak, validate) : STORE_BAD;
    try { localStorage.setItem(key + ".corrupt", raw); } catch (e) { /* stockage plein */ }
    const label = STORE_LABELS[key] || key;
    if (fromBak !== STORE_BAD) {
      try { localStorage.setItem(key, bak); } catch (e) { /* la copie reste en secours */ }
      storeRecoveredLabels.push(label);
      console.warn("[NeonSurvivor] Sauvegarde récupérée depuis la copie de secours : " + key);
      return fromBak;
    }
    storeLostLabels.push(label);
    console.warn("[NeonSurvivor] Sauvegarde illisible archivée dans " + key + ".corrupt : " + key);
    return null;
  }

  function writeStore(key, str) {
    try {
      localStorage.setItem(key, str);
      try { localStorage.setItem(key + ".bak", str); } catch (e) { /* la copie est un bonus */ }
      return true;
    } catch (e) {
      return false;
    }
  }

  function dropStore(key) {
    try {
      localStorage.removeItem(key);
      localStorage.removeItem(key + ".bak");
    } catch (e) { /* rien */ }
  }

  function flushStoreNotices() {
    if (!storeRecoveredLabels.length && !storeLostLabels.length) return;
    let text;
    if (storeRecoveredLabels.length) text = "SAUVEGARDE RÉCUPÉRÉE · " + storeRecoveredLabels.join(", ");
    else text = "SAUVEGARDE ILLISIBLE ARCHIVÉE · " + storeLostLabels.join(", ");
    showBanner(text, storeRecoveredLabels.length ? "good" : "boss");
    storeRecoveredLabels.length = 0;
    storeLostLabels.length = 0;
  }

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
    explosive: {
      name: "DÉTONATEUR", role: "Explosif", unlock: 5,
      desc: "Bombe orange à mèche. Il s'arrête près de vous, clignote, puis explose. Fuyez le cercle rouge !",
      r: 17, hp: 6, dmg: 12, speed: 72, xp: 4, color: COLORS.enemyExplosive,
    },
    parasite: {
      name: "PARASITE", role: "Poursuivant", unlock: 9,
      desc: "Tique violette qui bondit par moments. Sa morsure affaiblit vos dégâts et votre vitesse pendant 4 s.",
      r: 13, hp: 8, dmg: 5, speed: 86, xp: 3, color: COLORS.enemyParasite,
    },
    summoner: {
      name: "INVOCATEUR", role: "Invocateur", unlock: 14,
      desc: "Mage cyan qui garde ses distances et invoque des sbires. Éliminez-le en priorité !",
      r: 18, hp: 16, dmg: 6, speed: 46, xp: 7, color: COLORS.enemySummoner,
    },
    // V2.5 : quatre nouveaux adversaires.
    sniper: {
      name: "ŒIL", role: "Tireur d'élite", unlock: 7,
      desc: "Sniper à longue vue. Il garde ses distances, verrouille sa cible avec un rayon rouge, puis tire un projectile très rapide. Esquivez après le verrouillage !",
      r: 15, hp: 8, dmg: 8, speed: 52, xp: 5, color: "#bfe3ff",
    },
    warden: {
      name: "PORTEUR", role: "Protecteur", unlock: 10,
      desc: "Totem turquoise. Son aura protège les ennemis proches : ils subissent 40 % de dégâts en moins. Éliminez-le en premier !",
      r: 19, hp: 16, dmg: 6, speed: 44, xp: 6, color: "#59f0c8",
    },
    charger: {
      name: "BÉLIER", role: "Chargeur", unlock: 13,
      desc: "Bête rouge qui s'immobilise, vise, puis fonce droit devant elle à toute vitesse. Changez de côté pour éviter sa ruée.",
      r: 20, hp: 14, dmg: 11, speed: 56, xp: 6, color: "#ff2e3e",
    },
    burst: {
      name: "ÉCLATEUR", role: "Éclateur", unlock: 15,
      desc: "Bulbe rose instable. En mourant, il projette des éclats dans toutes les directions. Restez à distance pour l'éliminer.",
      r: 16, hp: 12, dmg: 7, speed: 66, xp: 5, color: "#ff5fd2",
    },
  };

  // Mini-boss (niveau 5) et gros boss (niveau 10). Leur force monte avec la durée de la partie.
  const BOSS_INFO = {
    mini: {
      name: "MINI-BOSS", role: "Mini-boss", unlock: MINI_BOSS_LEVEL,
      desc: "Boss de milieu de carte (niveau 5). Deux phases et des attaques propres à chaque biome.",
      hp: 95, dmg: 10, speed: 74, xp: 12, r: 32, color: COLORS.bossMini,
    },
    big: {
      name: "GROS BOSS", role: "Gros boss", unlock: BIG_BOSS_LEVEL,
      desc: "Boss de fin de carte (niveau 10). Trois phases, zones dangereuses et récompense de surcharge.",
      hp: 280, dmg: 16, speed: 54, xp: 28, r: 48, color: COLORS.boss,
    },
  };

  // V2.1 : un boss nommé par biome, avec ses attaques. Chaque phase en débloque une de plus.
  const BOSS_PROFILES = [
    { mini: "RONCEUR", big: "ROI POURPRE", cMini: "#8f6bff", cBig: "#ff2bd6", hazard: "#b44dff", attacks: ["nova", "dash", "zones", "spiral"] },
    { mini: "PINCEROI", big: "KRAKEN DES SABLES", cMini: "#ff9a5a", cBig: "#ffbe3b", hazard: "#ff9a5a", attacks: ["nova", "rain", "dash", "zones"] },
    { mini: "BROYEUR", big: "TITAN DE PIERRE", cMini: "#9aa7c7", cBig: "#c7d2ea", hazard: "#9aa7c7", attacks: ["dash", "zones", "nova", "rain"] },
    { mini: "LUREUR", big: "REINE DES EPINES", cMini: "#8dff6a", cBig: "#39ff88", hazard: "#5dff8a", attacks: ["summons", "nova", "zones", "spiral"] },
    { mini: "GIVRELON", big: "COLOSSE DE GLACE", cMini: "#8fe6ff", cBig: "#bdefff", hazard: "#8fe6ff", attacks: ["nova", "rain", "dash", "spiral"] },
    { mini: "MAGMOR", big: "SEIGNEUR DES CENDRES", cMini: "#ff7a2a", cBig: "#ff4d2a", hazard: "#ff5a1f", attacks: ["zones", "rain", "dash", "summons"] },
  ];

  function bossProfile(zone) {
    const n = BOSS_PROFILES.length;
    return BOSS_PROFILES[((zone % n) + n) % n];
  }

  // ---------- Canvas et redimensionnement ----------
  let W = 0, H = 0, DPR = 1, viewScale = 1, vignette = null;
  let dprMul = 1; // qualité dynamique : 1 = pleine résolution, puis réduit si le jeu ralentit
  const view = { w: 1280, h: 720 }; // taille logique de la zone visible

  function resize() {
    // V3.0 : la qualité choisie (Faible / Moyen / Élevé) module la résolution de rendu.
    const qBase = (GFX[gfxQuality] || GFX.high).base;
    DPR = Math.max(0.5, Math.min(window.devicePixelRatio || 1, 2) * dprMul * qBase);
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

  function fmtTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    return String(Math.floor(s / 60)).padStart(2, "0") + ":" + String(s % 60).padStart(2, "0");
  }

  // ---------- Sauvegarde du meilleur score ----------
  function loadBest() {
    const v = readStore(BEST_KEY, (x) => {
      const n = Number(x);
      return Number.isFinite(n) && n >= 0 ? n : null;
    });
    return v !== null && v > 0 ? v : 0;
  }

  function saveBest(sec) {
    writeStore(BEST_KEY, String(sec));
  }

  let best = loadBest();
  el.bestStart.textContent = fmtTime(best);

  function loadBestLevel() {
    const v = readStore(BEST_LEVEL_KEY, (x) => {
      const n = Math.floor(Number(x));
      return Number.isFinite(n) && n >= 1 ? n : null;
    });
    return v !== null ? v : 1;
  }

  let bestLevel = loadBestLevel();

  function noteBestLevel(lvl) {
    if (lvl <= bestLevel) return;
    bestLevel = lvl;
    writeStore(BEST_LEVEL_KEY, String(bestLevel));
    if (el.menuBestLevel) el.menuBestLevel.textContent = String(bestLevel);
    // V2.2 : record de niveau suivi par les missions.
    if (meta && meta.life) {
      if (lvl > meta.life.bestLevel) meta.life.bestLevel = lvl;
      metaDirty = true;
      checkMissions();
    }
  }

  // ---------- Pièces, boutique de skins et progrès (sauvegardés) ----------
  const WALLET_KEY = "neonSurvivor.coins";
  const SKINS_KEY = "neonSurvivor.skins";
  const SKINS = [
    { id: "eclaireur", name: "ÉCLAIREUR", desc: "La tenue de base, blanche et cyan.", cost: 0 },
    { id: "monarque", name: "MONARQUE", desc: "Manteau pourpre et couronne dorée.", cost: 20 },
    { id: "cyber", name: "CYBER", desc: "Veste sombre et visière néon verte.", cost: 35 },
    { id: "flamme", name: "FLAMME", desc: "Veste de feu et bandeau doré.", cost: 50 },
    // V2.5 : cinq nouveaux skins.
    { id: "ombre", name: "OMBRE", desc: "Capuche nocturne et regard violet.", cost: 45 },
    { id: "givre", name: "GIVRE", desc: "Combinaison des neiges et écharpe cyan.", cost: 60 },
    { id: "samourai", name: "SAMOURAÏ", desc: "Armure rouge, bandeau et chignon doré.", cost: 85 },
    { id: "mecha", name: "MÉCHA", desc: "Châssis d'acier, visière et antenne lumineuse.", cost: 110 },
    { id: "phenix", name: "PHÉNIX", desc: "Ailes de feu et halo doré.", cost: 150 },
  ];
  const ownedSkins = new Set(["eclaireur"]);
  let equippedSkin = "eclaireur";
  let wallet = 0;

  function loadProgress() {
    const w = readStore(WALLET_KEY, (x) => {
      const n = Number(x);
      return Number.isFinite(n) && n >= 0 ? Math.floor(n) : null;
    });
    if (w !== null) wallet = w;
    const raw = readStore(SKINS_KEY, (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null));
    if (raw) {
      if (Array.isArray(raw.owned)) {
        for (const s of SKINS) {
          if (s.cost === 0 || raw.owned.indexOf(s.id) !== -1) ownedSkins.add(s.id);
        }
      }
      if (typeof raw.equipped === "string" && ownedSkins.has(raw.equipped)) equippedSkin = raw.equipped;
    }
    // Ancienne boutique d'améliorations : on l'efface, ces bonus n'existent plus.
    try { localStorage.removeItem("neonSurvivor.shop"); } catch (e) { /* rien */ }
  }

  function saveProgress() {
    writeStore(WALLET_KEY, String(wallet));
    writeStore(SKINS_KEY, JSON.stringify({ owned: Array.from(ownedSkins), equipped: equippedSkin }));
  }

  loadProgress();

  // ---------- V2.2 : progression permanente (compétences, missions, économie) ----------
  const META_KEY = "neonSurvivor.meta";
  const NM = window.NeonMeta;
  let meta = null;
  let fx = NM.effects({});
  let metaDirty = false;
  let metaSaveTimer = 0;
  let coinPool = 0;
  let metaFrom = "start";
  let metaTab = "skills";
  let toastTimer = 0;

  function emptyByType() {
    const o = {};
    for (const k in ENEMY_TYPES) o[k] = 0;
    return o;
  }

  function defaultDaily(date) {
    return {
      date: date, ids: NM.dailyIdsFor(date),
      prog: { kills: 0, byType: emptyByType(), miniBoss: 0, bigBoss: 0, coins: 0, zones: 0, evos: 0, bestTime: 0, bestLevel: 1 },
      claimed: {},
    };
  }

  function defaultMeta() {
    return {
      v: 1,
      skills: {},
      life: {
        kills: 0, elites: 0, miniBoss: 0, bigBoss: 0, boss: 0, coins: 0, zones: 0, evos: 0,
        // V2.4 : statistiques de carriere (parties terminees, degats cumules).
        runs: 0, dmgDealt: 0, dmgTaken: 0,
        bestTime: 0, bestLevel: 1, byType: emptyByType(),
        weaponDmg: { plasma: 0, flamer: 0, laser: 0, missiles: 0, chain: 0 },
        maxBossRun: 0, maxBigRun: 0, cleanZones: 0, fastZones: 0,
      },
      claimed: {},
      daily: defaultDaily(NM.dateKey()),
    };
  }

  function cleanCount(obj, keys) {
    const out = {};
    for (const k of keys) {
      const v = obj && typeof obj === "object" ? Math.floor(Number(obj[k])) : 0;
      out[k] = Number.isFinite(v) && v > 0 ? v : 0;
    }
    return out;
  }

  function loadMeta() {
    const m = defaultMeta();
    const raw = readStore(META_KEY, (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null));
    try {
      if (raw) {
        if (raw.skills && typeof raw.skills === "object") {
          for (const s of NM.SKILLS) {
            const r = Math.floor(Number(raw.skills[s.id]));
            if (Number.isFinite(r) && r > 0) m.skills[s.id] = Math.min(s.max, r);
          }
        }
        const l = raw.life && typeof raw.life === "object" ? raw.life : {};
        const li = m.life;
        for (const k of ["kills", "elites", "miniBoss", "bigBoss", "boss", "coins", "zones", "evos", "maxBossRun", "maxBigRun", "cleanZones", "fastZones", "runs", "dmgDealt", "dmgTaken"]) {
          const v = Math.floor(Number(l[k]));
          if (Number.isFinite(v) && v > 0) li[k] = v;
        }
        li.bestTime = Math.max(0, Number(l.bestTime) || 0);
        li.bestLevel = Math.max(1, Math.floor(Number(l.bestLevel) || 1));
        li.byType = cleanCount(l.byType, Object.keys(ENEMY_TYPES));
        li.weaponDmg = cleanCount(l.weaponDmg, ["plasma", "flamer", "laser", "missiles", "chain"]);
        if (raw.claimed && typeof raw.claimed === "object") {
          for (const k in raw.claimed) if (raw.claimed[k]) m.claimed[k] = true;
        }
        if (raw.daily && typeof raw.daily === "object" && raw.daily.date === NM.dateKey()) {
          const d = raw.daily;
          const prog = d.prog && typeof d.prog === "object" ? d.prog : {};
          const dp = m.daily.prog;
          for (const k of ["kills", "miniBoss", "bigBoss", "coins", "zones", "evos"]) {
            const v = Math.floor(Number(prog[k]));
            if (Number.isFinite(v) && v > 0) dp[k] = v;
          }
          dp.byType = cleanCount(prog.byType, Object.keys(ENEMY_TYPES));
          dp.bestTime = Math.max(0, Number(prog.bestTime) || 0);
          dp.bestLevel = Math.max(1, Math.floor(Number(prog.bestLevel) || 1));
          if (Array.isArray(d.ids) && d.ids.length === 3 && d.ids.every((id) => NM.isDaily(id))) m.daily.ids = d.ids.slice();
          if (d.claimed && typeof d.claimed === "object") for (const k in d.claimed) if (d.claimed[k]) m.daily.claimed[k] = true;
        }
      }
    } catch (e) {
      /* stockage indisponible ou données abîmées : on repart sur des valeurs saines */
    }
    // Reprise des anciens records (V2.0 et avant) : rien n'est perdu.
    m.life.bestTime = Math.max(m.life.bestTime, loadBest());
    m.life.bestLevel = Math.max(m.life.bestLevel, loadBestLevel());
    return m;
  }

  function saveMeta() {
    metaDirty = false;
    writeStore(META_KEY, JSON.stringify(meta));
  }

  function ensureDaily() {
    const today = NM.dateKey();
    if (!meta.daily || meta.daily.date !== today) {
      meta.daily = defaultDaily(today);
      metaDirty = true;
    }
  }

  meta = loadMeta();
  fx = NM.effects(meta.skills);
  // Le record de niveau affiché suit aussi la progression permanente (reprise après migration).
  if (meta.life.bestLevel > bestLevel) bestLevel = meta.life.bestLevel;

  function runActive() {
    return (state === "playing" || state === "paused" || state === "levelup" || state === "victory") && !!game.player;
  }

  function updateCoinUi() {
    if (el.coinText) el.coinText.textContent = "◎ " + wallet;
    if (el.walletStart) el.walletStart.textContent = "◎ " + wallet;
    if (el.shopCoins) el.shopCoins.textContent = "◎ " + wallet;
    if (el.metaCoins) el.metaCoins.textContent = "◎ " + wallet;
  }

  // Récompense hors partie (mission, record, découverte) : ne compte pas comme pièce ramassée.
  function grantWallet(n) {
    const v = Math.floor(n);
    if (v <= 0) return;
    wallet += v;
    saveProgress();
    updateCoinUi();
  }

  // Pièces ramassées en jeu : bonus de Cupidité, suivi des missions.
  function addCoins(n) {
    if (!n) return;
    const base = Math.max(0, Math.round(n));
    if (base <= 0) return;
    coinPool += base * fx.coins;
    const extra = Math.floor(coinPool);
    coinPool -= extra;
    // V2.3 : bonus « RUÉE D'OR » -> les pièces comptent double pendant 12 s.
    const gold = bonusActive("gold") ? base : 0;
    const total = base + extra + gold;
    wallet += total;
    if (game) game.coins += total;
    meta.life.coins += base;
    ensureDaily();
    meta.daily.prog.coins += base;
    metaDirty = true;
    saveProgress();
    updateCoinUi();
    checkMissions();
  }

  function weaponDamageTotal() {
    const w = meta.life.weaponDmg;
    return (w.plasma || 0) + (w.flamer || 0) + (w.laser || 0) + (w.missiles || 0) + (w.chain || 0);
  }

  // Valeur d'un compteur de mission. scope "daily" lit les compteurs du jour, sinon ceux de toujours.
  function metricFor(metric, scope) {
    const life = meta.life;
    const dp = meta.daily.prog;
    const dailyScope = scope === "daily";
    const run = runActive();
    if (metric === "kills") return dailyScope ? dp.kills : life.kills;
    if (metric.indexOf("kills:") === 0) {
      const k = metric.slice(6);
      return dailyScope ? (dp.byType[k] || 0) : (life.byType[k] || 0);
    }
    switch (metric) {
      case "elites": return life.elites;
      case "miniBoss": return dailyScope ? dp.miniBoss : life.miniBoss;
      case "bigBoss": return dailyScope ? dp.bigBoss : life.bigBoss;
      case "boss": return dailyScope ? dp.miniBoss + dp.bigBoss : life.miniBoss + life.bigBoss;
      case "coins": return dailyScope ? dp.coins : life.coins;
      case "zones": return dailyScope ? dp.zones : life.zones;
      case "evos": return dailyScope ? dp.evos : life.evos;
      case "discovered": return discovered.size;
      case "bestTime": return Math.max(dailyScope ? dp.bestTime : life.bestTime, run ? game.time : 0);
      case "bestLevel": return Math.max(dailyScope ? dp.bestLevel : life.bestLevel, run ? game.level : 0);
      case "runBosses": return Math.max(life.maxBossRun, run && game.stats ? game.stats.bossKills : 0);
      case "runBig": return Math.max(life.maxBigRun, run && game.stats ? game.stats.bigBossKills : 0);
      case "cleanZones": return life.cleanZones;
      case "fastZones": return life.fastZones;
      case "weapon:any": return weaponDamageTotal();
    }
    if (metric.indexOf("weapon:") === 0) return life.weaponDmg[metric.slice(7)] || 0;
    return 0;
  }

  // Vérifie toutes les missions et accorde les récompenses dès qu'elles sont terminées.
  function checkMissions() {
    ensureDaily();
    const done = [];
    let reward = 0;
    for (const m of NM.MISSIONS) {
      if (meta.claimed[m.id]) continue;
      if (metricFor(m.metric, "life") >= m.target) {
        meta.claimed[m.id] = true;
        reward += m.reward;
        done.push(m.name);
      }
    }
    for (const id of meta.daily.ids) {
      if (meta.daily.claimed[id]) continue;
      const m = NM.missionById(id);
      if (!m) continue;
      if (metricFor(m.metric, "daily") >= m.target) {
        meta.daily.claimed[id] = true;
        reward += m.reward;
        done.push(m.name);
      }
    }
    if (!done.length) return;
    metaDirty = true;
    grantWallet(reward);
    saveMeta();
    if (done.length === 1) showToast("MISSION · " + done[0] + " · +" + reward + " ◎");
    else showToast(done.length + " MISSIONS TERMINÉES · +" + reward + " ◎");
    audio.sfx("upgrade");
  }

  // Applique les bonus « au début de la partie » (PV, bouclier, tourelles, projectiles).
  // Les écarts sont calculés pour ne jamais cumuler deux fois, même après une reprise de sauvegarde.
  function applyMetaSync(p) {
    if (!p) return;
    const want = { hp: Math.round(fx.maxHp), shield: Math.round(fx.shield), cannons: fx.cannons, proj: fx.proj };
    const have = p.metaBonus && typeof p.metaBonus === "object" ? p.metaBonus : { hp: 0, shield: 0, cannons: 0, proj: 0 };
    const prev = {
      hp: Math.max(0, Math.floor(num(have.hp, 0))), shield: Math.max(0, Math.floor(num(have.shield, 0))),
      cannons: Math.max(0, Math.floor(num(have.cannons, 0))), proj: Math.max(0, Math.floor(num(have.proj, 0))),
    };
    const dHp = want.hp - prev.hp;
    if (dHp !== 0) {
      p.maxHp = Math.max(1, p.maxHp + dHp);
      if (dHp > 0) p.hp = Math.min(p.maxHp, p.hp + dHp);
      p.hp = clamp(p.hp, 1, p.maxHp);
    }
    const dSh = want.shield - prev.shield;
    if (dSh !== 0) {
      p.shieldMax = Math.max(0, (p.shieldMax || 0) + dSh);
      if (dSh > 0) p.shield = Math.min(p.shieldMax, (p.shield || 0) + dSh);
      p.shield = clamp(p.shield || 0, 0, p.shieldMax);
    }
    const dCan = want.cannons - prev.cannons;
    if (dCan !== 0) p.cannons = Math.max(0, (p.cannons || 0) + dCan);
    const dProj = want.proj - prev.proj;
    if (dProj !== 0) p.projAdd = Math.max(0, (p.projAdd || 0) + dProj);
    p.metaBonus = want;
  }

  // Compteurs de mission mis à jour à chaque élimination.
  function noteRunKill(e) {
    if (!e) return;
    ensureDaily();
    const life = meta.life;
    const dp = meta.daily.prog;
    life.kills++;
    dp.kills++;
    if (e.boss) {
      const big = e.bossKind === "big";
      life.boss++;
      if (big) { life.bigBoss++; dp.bigBoss++; } else { life.miniBoss++; dp.miniBoss++; }
      if (game.stats) {
        game.stats.bossKills++;
        if (big) game.stats.bigBossKills++;
        if (game.stats.bossKills > life.maxBossRun) life.maxBossRun = game.stats.bossKills;
        if (game.stats.bigBossKills > life.maxBigRun) life.maxBigRun = game.stats.bigBossKills;
      }
    } else {
      if (e.type) {
        life.byType[e.type] = (life.byType[e.type] || 0) + 1;
        dp.byType[e.type] = (dp.byType[e.type] || 0) + 1;
      }
      if (e.elite) life.elites++;
    }
    metaDirty = true;
  }

  function showToast(text) {
    if (!el.missionToast) return;
    if (!(state === "playing" || state === "paused" || state === "levelup" || state === "victory")) return;
    el.missionToast.textContent = text;
    el.missionToast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.missionToast.classList.remove("show"), 3200);
  }

  // ---------- V2.2 : écran Progression (compétences et missions) ----------
  function openMeta(from) {
    if (state !== "start" && state !== "over") return;
    metaFrom = from;
    state = "meta";
    keys.clear();
    resetJoysticks();
    ensureDaily();
    renderMeta();
    showScreen("meta");
  }

  function closeMeta() {
    if (state !== "meta") return;
    saveMeta();
    state = metaFrom;
    updateCoinUi();
    showScreen(metaFrom);
  }

  function setMetaTab(tab) {
    if (state !== "meta") return;
    metaTab = tab === "missions" ? "missions" : tab === "stats" ? "stats" : "skills";
    renderMeta();
    audio.sfx("coin");
  }

  function fmtMissionValue(m, v) {
    if (m.time) return fmtTime(Math.min(v, m.target)) + " / " + fmtTime(m.target);
    return Math.min(Math.floor(v), m.target) + " / " + m.target;
  }

  function renderMeta() {
    updateCoinUi();
    if (!el.metaTabSkills) return;
    el.metaTabSkills.classList.toggle("on", metaTab === "skills");
    el.metaTabMissions.classList.toggle("on", metaTab === "missions");
    if (el.metaTabStats) el.metaTabStats.classList.toggle("on", metaTab === "stats");
    el.metaSkills.classList.toggle("hidden", metaTab !== "skills");
    el.metaMissions.classList.toggle("hidden", metaTab !== "missions");
    if (el.metaStats) el.metaStats.classList.toggle("hidden", metaTab !== "stats");
    if (metaTab === "skills") renderSkillTree();
    else if (metaTab === "stats") renderStats();
    else renderMissions();
  }

  function renderSkillTree() {
    if (!el.metaSkills) return;
    let html = "";
    for (const b of NM.BRANCHES) {
      let bought = 0, total = 0;
      let rows = "";
      for (const s of NM.SKILLS) {
        if (s.branch !== b.id) continue;
        total += s.max;
        const rank = Math.min(s.max, meta.skills[s.id] || 0);
        bought += rank;
        const cost = NM.nextCost(s, rank);
        let pips = "";
        for (let i = 0; i < s.max; i++) pips += `<span class="pip${i < rank ? " on" : ""}"></span>`;
        const maxed = cost == null;
        const can = !maxed && wallet >= cost;
        rows += `<div class="meta-skill${maxed ? " maxed" : ""}">` +
          `<div class="meta-skill-info"><span class="meta-skill-name">${s.name}</span><span class="meta-skill-desc">${s.desc}</span></div>` +
          `<div class="meta-skill-side"><span class="meta-pips${maxed ? " full" : ""}">${pips}</span>` +
          `<button class="meta-buy btn small" type="button" data-skill="${s.id}"${can ? "" : " disabled"}>` +
          (maxed ? "MAX" : "◎ " + cost) + `</button></div></div>`;
      }
      html += `<section class="meta-branch branch-${b.id}">` +
        `<header class="meta-branch-head"><span class="meta-branch-ico" style="color:${b.color}">${b.icon}</span>` +
        `<div class="meta-branch-txt"><span class="meta-branch-name" style="color:${b.color}">${b.name}</span><span class="meta-branch-desc">${b.desc}</span></div>` +
        `<span class="meta-branch-rank">${bought} / ${total}</span></header>` +
        `<div class="meta-branch-list">${rows}</div></section>`;
    }
    el.metaSkills.innerHTML = html;
    el.metaSkills.querySelectorAll(".meta-buy").forEach((btn) => {
      btn.addEventListener("click", () => buySkill(btn.getAttribute("data-skill")));
    });
  }

  function buySkill(id) {
    if (state !== "meta") return;
    const s = NM.skillById(id);
    if (!s) return;
    const rank = Math.min(s.max, meta.skills[id] || 0);
    const cost = NM.nextCost(s, rank);
    if (cost == null || wallet < cost) return;
    wallet -= cost;
    meta.skills[id] = rank + 1;
    fx = NM.effects(meta.skills);
    metaDirty = true;
    saveProgress();
    saveMeta();
    audio.sfx("upgrade");
    renderMeta();
  }

  function missionCard(m, value, done) {
    const pct = clamp((value / m.target) * 100, 0, 100);
    return `<div class="meta-mission${done ? " done" : ""}">` +
      `<div class="mm-head"><span class="mm-name">${m.name}</span><span class="mm-reward">${done ? "TERMINÉE · +" + m.reward + " ◎" : "◎ " + m.reward}</span></div>` +
      `<div class="mm-desc">${m.desc}</div>` +
      `<div class="mm-bar"><div class="mm-fill" style="width:${pct.toFixed(0)}%"></div></div>` +
      `<div class="mm-prog">${done ? "Reçu" : fmtMissionValue(m, value)}</div></div>`;
  }

  function renderMissions() {
    if (!el.metaMissions) return;
    ensureDaily();
    let html = `<div class="mm-sec">QUOTIDIENNES · renouvelées chaque jour</div><div class="mm-grid">`;
    for (const id of meta.daily.ids) {
      const m = NM.missionById(id);
      if (!m) continue;
      html += missionCard(m, metricFor(m.metric, "daily"), !!meta.daily.claimed[id]);
    }
    html += `</div>`;
    const groups = [
      ["objectif", "OBJECTIFS PERMANENTS"],
      ["boss", "OBJECTIFS DE BOSS"],
      ["arme", "MISSIONS D'ARMES"],
      ["defi", "DÉFIS DE SURVIE"],
    ];
    for (const group of groups) {
      html += `<div class="mm-sec">${group[1]}</div><div class="mm-grid">`;
      for (const m of NM.MISSIONS) {
        if (m.kind !== group[0]) continue;
        html += missionCard(m, metricFor(m.metric, "life"), !!meta.claimed[m.id]);
      }
      html += `</div>`;
    }
    el.metaMissions.innerHTML = html;
  }

  // V2.4 : troisième onglet de la Progression — statistiques de carrière.
  // Lit uniquement meta.life (complété par loadMeta pour les anciennes sauvegardes).
  function renderStats() {
    if (!el.metaStats) return;
    const L = meta.life;
    const owned = NM.SKILLS.reduce((n, s) => n + Math.min(s.max, meta.skills[s.id] || 0), 0);
    const maxRanks = NM.SKILLS.reduce((n, s) => n + s.max, 0);
    const missionsDone = NM.MISSIONS.filter((m) => meta.claimed[m.id]).length;
    const card = (title, rows) => `<section class="stats-card"><header class="stats-head">${title}</header>` +
      rows.map((r) => `<div class="stats-row"><span class="stats-label">${r[0]}</span><span class="stats-val">${r[1]}</span></div>`).join("") + `</section>`;
    let html = `<div class="stats-grid">`;
    html += card("CARRIÈRE", [
      ["Parties terminées", fmtNum(L.runs)],
      ["Temps record", fmtTime(L.bestTime)],
      ["Meilleur niveau", fmtNum(L.bestLevel)],
      ["Cartes terminées", fmtNum(L.zones)],
    ]);
    html += card("COMBAT", [
      ["Éliminations", fmtNum(L.kills)],
      ["Élites", fmtNum(L.elites)],
      ["Mini-boss vaincus", fmtNum(L.miniBoss)],
      ["Gros boss vaincus", fmtNum(L.bigBoss)],
      ["Dégâts infligés", fmtNum(L.dmgDealt)],
      ["Dégâts subis", fmtNum(L.dmgTaken)],
    ]);
    html += card("PROGRESSION", [
      ["Pièces ramassées", "◎ " + fmtNum(L.coins)],
      ["Compétences", owned + " / " + maxRanks],
      ["Missions accomplies", missionsDone + " / " + NM.MISSIONS.length],
      ["Évolutions d'arme", fmtNum(L.evos)],
      ["Cartes sans dégâts", fmtNum(L.cleanZones)],
      ["Cartes en moins de 5 min", fmtNum(L.fastZones)],
      ["Bestiaire", discovered.size + " / " + BESTIARY.length],
    ]);
    html += `</div>`;
    let total = 0;
    for (const k in L.weaponDmg) total += Math.max(0, L.weaponDmg[k] || 0);
    html += `<div class="mm-sec">DÉGÂTS PAR ARME · CARRIÈRE</div><div class="stats-weapons">`;
    for (const k in L.weaponDmg) {
      const d = Math.max(0, L.weaponDmg[k] || 0);
      const pct = total > 0 ? (d / total) * 100 : 0;
      const nm = WEAPONS[k] ? WEAPONS[k].short : k.toUpperCase();
      html += `<div class="ov-weapon-row"><span class="ov-wname">${nm}</span><span class="ov-bar"><span class="ov-fill" style="width:${pct.toFixed(1)}%"></span></span><span class="ov-wval">${fmtNum(d)}</span></div>`;
    }
    html += `</div><p class="stats-note">Les statistiques de carrière sont enregistrées à la fin de chaque partie et conservées d'une version à l'autre.</p>`;
    el.metaStats.innerHTML = html;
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
    const menuState = state === "start" || state === "over" || state === "paused" || state === "levelup" || state === "victory" || state === "settings" || state === "shop" || state === "bestia" || state === "howto" || state === "meta";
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
      else if (state === "meta") closeMeta();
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
    // V3.0 : l'onglet caché met la partie en pause (et la sauvegarde) pour ne pas être
    // frappé sans voir l'écran ; les autres écrans se contentent de sauvegarder.
    if (state === "playing") setPause(true);
    else {
      saveCurrentRun();
      if (metaDirty) saveMeta();
    }
  });
  window.addEventListener("pagehide", () => {
    saveCurrentRun();
    if (metaDirty) saveMeta();
  });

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
    if (el.btnHowtoPause) el.btnHowtoPause.addEventListener("click", () => openHowto("pause"));
    if (el.btnHowtoSettings) el.btnHowtoSettings.addEventListener("click", () => openHowto(true));
  if (el.btnHowtoClose) el.btnHowtoClose.addEventListener("click", closeHowto);
  if (el.btnHowtoTutorial) el.btnHowtoTutorial.addEventListener("click", () => { closeHowto(); startTutorialFromMenu(); });
  if (el.btnTutorial) el.btnTutorial.addEventListener("click", startTutorialFromMenu);
  if (el.btnTutorialSettings) el.btnTutorialSettings.addEventListener("click", startTutorialFromSettings);
  if (el.btnNavBestia) el.btnNavBestia.addEventListener("click", () => openBestiary("start"));
  if (el.btnNavProg) el.btnNavProg.addEventListener("click", () => openMeta("start"));
  if (el.btnMetaOver) el.btnMetaOver.addEventListener("click", () => openMeta("over"));
  if (el.btnMetaBack) el.btnMetaBack.addEventListener("click", closeMeta);
  if (el.metaTabSkills) el.metaTabSkills.addEventListener("click", () => setMetaTab("skills"));
  if (el.metaTabMissions) el.metaTabMissions.addEventListener("click", () => setMetaTab("missions"));
  if (el.metaTabStats) el.metaTabStats.addEventListener("click", () => setMetaTab("stats"));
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

  // ---------- Paramètres (sons + confort V2.4) ----------
  // Options de confort : secousse d'écran (1 / 0,4 / 0), flashs (1 / 0,3), interface (1 / 1,2).
  // Stockées à part : les sauvegardes existantes ne sont pas touchées.
  const COMFORT_KEY = "neonSurvivor.comfort";
  const QUALITY_KEY = "neonSurvivor.quality";
  const QUALITY_LEVELS = ["low", "mid", "high"];
  let comfort = loadComfort();
  let gfxQuality = loadQuality();

  function loadComfort() {
    const c = { shake: 1, flash: 1, ui: 1 };
    const raw = readStore(COMFORT_KEY, (x) => (x && typeof x === "object" && !Array.isArray(x) ? x : null));
    if (raw) {
      if (raw.shake === 0.4 || raw.shake === 0) c.shake = raw.shake;
      if (raw.flash === 0.3) c.flash = raw.flash;
      if (raw.ui === 1.2) c.ui = raw.ui;
    }
    return c;
  }

  function saveComfort() {
    writeStore(COMFORT_KEY, JSON.stringify(comfort));
  }

  // V3.0 : qualité graphique (Faible / Moyen / Élevé), stockée à part des sauvegardes.
  function loadQuality() {
    const q = readStore(QUALITY_KEY, (x) => (QUALITY_LEVELS.indexOf(x) !== -1 ? x : null));
    return q || "high";
  }

  function saveQuality() {
    writeStore(QUALITY_KEY, JSON.stringify(gfxQuality));
  }

  function applyComfort() {
    document.body.classList.toggle("ui-large", comfort.ui > 1);
  }

  function syncComfortUI() {
    const mark = (id, val) => {
      const box = document.getElementById(id);
      if (!box) return;
      box.querySelectorAll(".seg-btn").forEach((b) => {
        const on = String(b.getAttribute("data-val")) === String(val);
        b.classList.toggle("on", on);
        b.setAttribute("aria-pressed", on ? "true" : "false");
      });
    };
    mark("set-shake", comfort.shake);
    mark("set-flash", comfort.flash);
    mark("set-ui", comfort.ui);
    mark("set-quality", gfxQuality);
  }

  function bindComfortGroup(id, key) {
    const box = document.getElementById(id);
    if (!box) return;
    box.addEventListener("click", (e) => {
      const b = e.target && e.target.closest ? e.target.closest(".seg-btn") : null;
      if (!b) return;
      comfort[key] = Number(b.getAttribute("data-val"));
      saveComfort();
      applyComfort();
      syncComfortUI();
      audio.sfx("click");
      if (typeof forceRender !== "undefined") forceRender = true;
    });
  }

  bindComfortGroup("set-shake", "shake");
  bindComfortGroup("set-flash", "flash");
  bindComfortGroup("set-ui", "ui");

  // V3.0 : choix de la qualité graphique (Faible / Moyen / Élevé).
  function bindQualityGroup() {
    const box = document.getElementById("set-quality");
    if (!box) return;
    box.addEventListener("click", (e) => {
      const b = e.target && e.target.closest ? e.target.closest(".seg-btn") : null;
      if (!b) return;
      const val = b.getAttribute("data-val");
      if (QUALITY_LEVELS.indexOf(val) === -1 || val === gfxQuality) return;
      gfxQuality = val;
      saveQuality();
      qualityIdx = 0;
      perfGood = 0;
      perfTime = 0;
      perfFrames = 0;
      applyQuality();
      syncComfortUI();
      audio.sfx("click");
    });
  }
  bindQualityGroup();

  function syncSettingsUI() {
    const s = audio.getSettings();
    el.setMusic.value = String(s.music);
    el.setSfx.value = String(s.sfx);
    el.setMusicVal.textContent = s.music + " %";
    el.setSfxVal.textContent = s.sfx + " %";
    applyComfort();
    syncComfortUI();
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

  // V2.2 : compteurs de la partie en cours (missions, défis).
  function makeStats() {
    return {
      weaponDmg: { plasma: 0, flamer: 0, laser: 0, missiles: 0, chain: 0 },
      bossKills: 0, bigBossKills: 0, zoneDmg: 0, zoneStartTime: 0, cleanFlag: 0, fastFlag: 0,
      // V2.4 : statistiques detaillees de la partie (ecran game over).
      dmgDealt: 0, dmgTaken: 0, dodges: 0, eventsSeen: 0, biomeUses: 0, bonusTaken: 0, obstaclesBroken: 0,
    };
  }

  function normalizeStats(s) {
    const st = makeStats();
    if (s && typeof s === "object") {
      st.bossKills = Math.max(0, Math.floor(num(s.bossKills, 0)));
      st.bigBossKills = Math.max(0, Math.floor(num(s.bigBossKills, 0)));
      st.zoneDmg = Math.max(0, num(s.zoneDmg, 0));
      st.zoneStartTime = Math.max(0, num(s.zoneStartTime, 0));
      st.cleanFlag = s.cleanFlag ? 1 : 0;
      st.fastFlag = s.fastFlag ? 1 : 0;
      // V2.4 : une ancienne sauvegarde sans ces compteurs part de zero.
      for (const k of ["dmgDealt", "dmgTaken", "dodges", "eventsSeen", "biomeUses", "bonusTaken", "obstaclesBroken"]) st[k] = Math.max(0, num(s[k], 0));
      if (s.weaponDmg && typeof s.weaponDmg === "object") {
        for (const k in st.weaponDmg) st.weaponDmg[k] = Math.max(0, num(s.weaponDmg[k], 0));
      }
    }
    return st;
  }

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
      // V2.3 : événements aléatoires, mécaniques de biome, obstacles et bonus.
      lastEvent: "",
      biomeTimer: 14,
      obstacles: [],
      bonusKind: "",
      bonusTime: 0,
      gale: 0,
      stormTime: 0,
      stormTick: 0,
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
      beams: [],  // rayons laser et éclairs (V2.0)
      hazards: [], // zones dangereuses des boss (V2.1)
      pickups: [],
      offers: [],
      stats: makeStats(), // V2.2 : compteurs de missions
    };
  }

  // ---------- V2.0 : améliorations à rareté, armes et évolutions ----------
  // Communes : statistiques de base. Rares : effet de jeu. Épiques : pouvoirs.
  // Légendaires : bonus puissants et rares. Chaque carte annonce sa rareté.
  const MAX_WEAPONS = 3;
  const RARITY_LABEL = { common: "COMMUNE", rare: "RARE", epic: "ÉPIQUE", legend: "LÉGENDAIRE" };
  const RARITY_WEIGHT = { common: 100, rare: 46, epic: 22, legend: 8 };

  const UPGRADES = [
    {
      id: "speed", name: "VITESSE", icon: "»", max: 5, rarity: "common",
      desc: "+8% de vitesse de déplacement",
      apply: (p) => { p.speed *= 1.08; },
    },
    {
      id: "damage", name: "DÉGÂTS", icon: "✶", max: 6, rarity: "common",
      desc: "+12% de dégâts pour toutes les armes",
      apply: (p) => { p.dmgMul *= 1.12; },
    },
    {
      id: "cadence", name: "CADENCE", icon: "≫", max: 5, rarity: "common",
      desc: "+10% de cadence pour toutes les armes",
      apply: (p) => { p.rateMul *= 1.1; },
    },
    {
      id: "hp", name: "VIE MAX", icon: "♥", max: 5, rarity: "common",
      desc: "+20 vie maximale, et soins immédiats",
      apply: (p) => { p.maxHp += 20; p.hp = Math.min(p.maxHp, p.hp + 20); },
    },
    {
      id: "range", name: "PORTÉE", icon: "⌖", max: 4, rarity: "common",
      desc: "+12% de portée (et cône du lance-flammes)",
      apply: (p) => { p.rangeMul *= 1.12; },
    },
    {
      id: "shots", name: "TIR MULTIPLE", icon: "※", max: 3, rarity: "rare",
      desc: "+1 projectile au fusil à plasma et au lance-missiles",
      apply: (p) => { p.projAdd += 1; },
    },
    {
      id: "crit", name: "TIR CRITIQUE", icon: "✷", max: 4, rarity: "rare",
      desc: "+8% de chances de coup critique (dégâts ×2)",
      apply: (p) => { p.crit = Math.min(0.5, p.crit + 0.08); },
    },
    {
      id: "regen", name: "RÉGÉNÉRATION", icon: "♻", max: 3, rarity: "rare",
      desc: "+0,5 vie par seconde",
      apply: (p) => { p.regen += 0.5; },
    },
    {
      id: "cannon", name: "CANON ORBITAL", icon: "◎", max: 4, rarity: "epic",
      desc: "Un canon orbite autour de vous et tire tout seul",
      apply: (p) => { p.cannons += 1; },
    },
    {
      id: "aoe", name: "DÉGÂTS DE ZONE", icon: "✸", max: 3, rarity: "epic",
      desc: "+20% de rayon d'explosion et éclats de zone",
      apply: (p) => { p.aoe += 1; },
    },
    {
      id: "thorns", name: "ÉPINES", icon: "✹", max: 3, rarity: "epic",
      desc: "Renvoie 6 dégâts (+8 % par niveau) à l'ennemi qui vous touche",
      apply: (p) => { p.thorns += 6; },
    },
    {
      id: "bomb", name: "BOMBE DE MORT", icon: "✺", max: 3, rarity: "epic",
      desc: "Les ennemis explosent en mourant et blessent leurs voisins",
      apply: (p) => { p.bomb += 1; },
    },
    {
      id: "shield", name: "BOUCLIER", icon: "⬡", max: 3, rarity: "epic",
      desc: "+25 bouclier, rechargé après 5 s sans être touché",
      apply: (p) => { p.shieldMax += 25; p.shield = p.shieldMax; },
    },
    {
      id: "leech", name: "VOL DE VIE", icon: "✚", max: 3, rarity: "legend",
      desc: "+1 vie rendue pour chaque ennemi éliminé",
      apply: (p) => { p.lifesteal += 1; },
    },
    {
      id: "rage", name: "FRÉNÉSIE", icon: "♨", max: 1, rarity: "legend",
      desc: "Sous 40% de vie : +30% de dégâts et de cadence",
      apply: (p) => { p.rage = 1; },
    },
    {
      id: "aegis", name: "ÉGIDE", icon: "❖", max: 1, rarity: "legend",
      desc: "+50 bouclier, recharge deux fois plus vite",
      apply: (p) => { p.aegis = 1; p.shieldMax += 50; p.shield = p.shieldMax; },
    },
  ];

  // Chaque arme a ses dégâts, sa cadence, sa portée, ses améliorations et son évolution.
  const WEAPONS = {
    plasma: {
      name: "FUSIL À PLASMA", short: "PLASMA", icon: "✦", color: "#7df9ff",
      desc: "Tirs rapides et puissants. L'arme de base, fiable à toutes les distances.",
      dmg: (l) => 3.2 + 1.2 * (l - 1),
      interval: (l) => 0.36 * Math.pow(0.93, l - 1),
      count: (l) => 1 + Math.floor((l - 1) / 3),
      range: (l) => 560,
      upDesc: ["+1,2 dégât, cadence +7%", "+1,2 dégât, cadence +7%", "+1 projectile, +1,2 dégât", "+1,2 dégât, cadence +7%"],
      evo: { id: "nova", name: "PLASMA NOVA", reqId: "aoe", req: 2, desc: "Les tirs traversent 3 ennemis et explosent à chaque impact." },
    },
    flamer: {
      name: "LANCE-FLAMMES", short: "FLAMME", icon: "♨", color: "#ff8a2a",
      desc: "Dégâts continus dans un cône devant vous. Idéal contre les groupes.",
      dmg: (l) => 1.22 + 0.34 * (l - 1),
      interval: () => 0.1,
      range: (l) => 190 + 20 * l,
      cone: (l) => 0.48 + 0.025 * l,
      upDesc: ["+0,34 dégât par tic, portée +20", "+0,34 dégât par tic, cône élargi", "+0,34 dégât par tic, portée +20", "+0,34 dégât par tic, cône élargi"],
      evo: { id: "inferno", name: "INFERNO", reqId: "range", req: 2, desc: "Cône élargi et les ennemis brûlent après le passage des flammes." },
    },
    laser: {
      name: "LASER", short: "LASER", icon: "▬", color: "#ff4de1",
      desc: "Un rayon instantané qui traverse tous les ennemis alignés.",
      dmg: (l) => 12 + 4.2 * (l - 1),
      interval: (l) => 1.2 * Math.pow(0.94, l - 1),
      range: (l) => 620 + 40 * l,
      upDesc: ["+4,2 dégâts, cadence +6%", "+4,2 dégâts, portée +40", "+4,2 dégâts, cadence +6%", "+4,2 dégâts, portée +40"],
      evo: { id: "prisme", name: "PRISME", reqId: "crit", req: 2, desc: "Trois rayons en éventail et dégâts accrus." },
    },
    missiles: {
      name: "LANCE-MISSILES", short: "MISSILES", icon: "➤", color: "#ffc24a",
      desc: "Projectiles guidés qui explosent à l'impact. Parfait à moyenne portée.",
      dmg: (l) => 7.6 + 1.9 * (l - 1),
      interval: (l) => 1.38 * Math.pow(0.95, l - 1),
      range: () => 760,
      splash: 66,
      upDesc: ["+1,9 dégât, cadence +5%", "+1 missile par salve", "+1,9 dégât, cadence +5%", "+1 missile par salve"],
      evo: { id: "swarm", name: "ESSAIM", reqId: "shots", req: 2, desc: "Deux missiles supplémentaires et explosions élargies." },
    },
    chain: {
      name: "CHAÎNE ÉLECTRIQUE", short: "CHAÎNE", icon: "ϟ", color: "#8ff3ff",
      desc: "Un éclair qui rebondit entre les ennemis proches.",
      dmg: (l) => 6.8 + 2.2 * (l - 1),
      interval: (l) => 1.05 * Math.pow(0.93, l - 1),
      range: (l) => 400 + 15 * l,
      jumps: (l) => 2 + l,
      upDesc: ["+2,2 dégâts, +1 rebond", "+2,2 dégâts, +1 rebond", "+2,2 dégâts, +1 rebond", "+2,2 dégâts, +1 rebond"],
      evo: { id: "orage", name: "ORAGE", reqId: "cadence", req: 2, desc: "Deux fois plus de rebonds et les ennemis touchés sont étourdis." },
    },
  };

  function weaponCount(w, p) {
    const def = WEAPONS[w.id];
    if (!def) return 1;
    if (w.id === "plasma") return def.count(w.level) + p.projAdd;
    if (w.id === "missiles") return 1 + Math.floor((w.level - 1) / 2) + p.projAdd + (w.evo ? 2 : 0);
    return 1;
  }

  // Toutes les cartes possibles au niveau supérieur, avec un identifiant stable
  // (les offres sauvegardées restent lisibles après reprise).
  function buildOffers(p) {
    const out = [];
    for (const u of UPGRADES) {
      if ((p.up[u.id] || 0) < u.max) out.push(u);
    }
    for (const w of p.weapons) {
      const def = WEAPONS[w.id];
      if (!def || w.evo) continue;
      if (w.level < 5) {
        out.push({
          id: "wup:" + w.id, name: def.short + " NIV. " + (w.level + 1), icon: def.icon,
          rarity: w.level >= 4 ? "epic" : "rare", weight: w.level >= 4 ? 34 : 58,
          desc: def.upDesc[Math.min(w.level - 1, def.upDesc.length - 1)], weaponUp: w.id, tag: "ARME",
        });
      } else if (def.evo && (p.up[def.evo.reqId] || 0) >= def.evo.req) {
        out.push({
          id: "evo:" + w.id, name: def.evo.name, icon: "★", rarity: "legend", weight: 95,
          desc: def.name + " : " + def.evo.desc, evo: w.id, tag: "ÉVOLUTION",
        });
      }
    }
    if (p.weapons.length < MAX_WEAPONS) {
      for (const id in WEAPONS) {
        if (p.weapons.some((w) => w.id === id)) continue;
        const def = WEAPONS[id];
        out.push({
          id: "wnew:" + id, name: def.name, icon: def.icon,
          rarity: "rare", weight: 52, desc: def.desc, weaponNew: id, tag: "NOUVELLE ARME",
        });
      }
    }
    if (!out.length) {
      out.push({
        id: "heal", name: "SOIN D'URGENCE", icon: "♥", rarity: "common", weight: 100,
        desc: "Rend 40 points de vie", apply: (pl) => { pl.hp = Math.min(pl.maxHp, pl.hp + 40); },
      });
    }
    return out;
  }

  function resolveOffer(id) {
    if (!game.player) return null;
    return buildOffers(game.player).find((o) => o.id === id) || null;
  }

  function offerWeight(o) {
    const r = o.rarity || "common";
    let w = (o.weight || RARITY_WEIGHT[r] || 100);
    if (r === "legend") w *= 1 + Math.min(1.2, game.level * 0.02);
    else if (r === "epic") w *= 1 + Math.min(0.5, game.level * 0.01);
    else if (r === "common") w *= Math.max(0.6, 1 - game.level * 0.012);
    return w;
  }

  function pickOffers(p, n) {
    const pool = buildOffers(p);
    const out = [];
    while (out.length < n && pool.length) {
      let total = 0;
      for (const o of pool) total += offerWeight(o);
      let r = Math.random() * total;
      let idx = 0;
      for (; idx < pool.length - 1; idx++) {
        r -= offerWeight(pool[idx]);
        if (r <= 0) break;
      }
      out.push(pool.splice(idx, 1)[0]);
    }
    return out;
  }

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
      // V2.0 : multiplicateurs globaux, armes et bonus à effet de jeu.
      dmgMul: 1, rateMul: 1, rangeMul: 1, projAdd: 0, crit: 0,
      shield: 0, shieldMax: 0, shieldTimer: 0, rage: 0, aegis: 0,
      sap: 0, surge: 0, slow: 0,
      metaBonus: { hp: 0, shield: 0, cannons: 0, proj: 0 }, // V2.2 : bonus permanents déjà appliqués
      weapons: [{ id: "plasma", level: 1, evo: false, timer: 0.2, tick: 0, visual: 0 }],
      up: { speed: 0, damage: 0, cadence: 0, hp: 0, range: 0, shots: 0, crit: 0, cannon: 0, aoe: 0, leech: 0, regen: 0, thorns: 0, bomb: 0, shield: 0, rage: 0, aegis: 0 },
    };
  }

  // Le thème reste le même pendant 10 niveaux : il ne change qu'après le gros boss
  // et la mort de tous les ennemis de la map.
  function biomeFor() {
    return Biomes.get(game.zone);
  }

  // ---------- Cycle de vie ----------
  function showScreen(name) {
    forceRender = true;
    el.screenStart.classList.toggle("hidden", name !== "start");
    el.screenPause.classList.toggle("hidden", name !== "pause");
    el.screenSettings.classList.toggle("hidden", name !== "settings");
    el.screenShop.classList.toggle("hidden", name !== "shop");
    el.screenBestia.classList.toggle("hidden", name !== "bestia");
    if (el.screenMeta) el.screenMeta.classList.toggle("hidden", name !== "meta");
    el.screenLevel.classList.toggle("hidden", name !== "levelup");
    el.screenVictory.classList.toggle("hidden", name !== "victory");
    el.screenOver.classList.toggle("hidden", name !== "over");
    if (el.screenHowto) el.screenHowto.classList.toggle("hidden", name !== "howto");
    el.hud.classList.toggle("hidden", name === "start" || name === "settings" || name === "shop" || name === "bestia" || name === "howto" || name === "meta");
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
    return readStore(RUN_KEY, (raw) => {
      if (!raw || typeof raw !== "object" || Array.isArray(raw)) return null;
      // v1 est le format de toutes les versions publiées ; un champ v absent vient d'une très ancienne sauvegarde.
      if (raw.v !== 1 && raw.v !== undefined) return null;
      if (!raw.game || typeof raw.game !== "object" || !raw.game.player || typeof raw.game.player !== "object") return null;
      if (!Number.isFinite(Number(raw.game.time)) || Number(raw.game.time) < 0) return null;
      return raw;
    });
  }

  function pickEnemy(e) {
    return {
      type: e.type, boss: !!e.boss, bossKind: e.bossKind, num: e.num, small: !!e.small,
      x: e.x, y: e.y, r: e.r, hp: e.hp, maxHp: e.maxHp, dmg: e.dmg, speed: e.speed, xp: e.xp,
      color: e.color, shootTimer: e.shootTimer || 0, flash: 0, wob: e.wob || 0, kbX: 0, kbY: 0,
      elite: !!e.elite, tutorial: !!e.tutorial,
      chargeCd: e.chargeCd || 0, auraShow: !!e.auraShow,
      bossZone: e.bossZone || 0, bossPhase: e.bossPhase || 0, attackIdx: e.attackIdx || 0,
      specialTimer: e.specialTimer || 0,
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
      lastEvent: g.lastEvent, biomeTimer: g.biomeTimer,
      bonusKind: g.bonusKind, bonusTime: g.bonusTime, gale: g.gale,
      obstacles: g.obstacles.map((o) => ({ type: o.type, x: o.x, y: o.y, r: o.r, hp: o.hp, maxHp: o.maxHp, v: o.v || 0 })),
      tutorial: tutorial && tutorial.active ? { step: tutorial.step, timer: tutorial.timer, coinPicked: !!tutorial.coinPicked } : null,
      player: g.player,
      enemies: g.enemies.filter((e) => !e.dead).map(pickEnemy),
      pickups: g.pickups.map((c) => ({ kind: c.kind || "coin", x: c.x, y: c.y, vx: c.vx, vy: c.vy, age: c.age, spin: c.spin, value: c.value, ttl: c.ttl || 0 })),
      stats: g.stats,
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
    // Stockage indisponible : la reprise reste possible dans cet onglet.
    writeStore(RUN_KEY, JSON.stringify(data));
    updatePlayButton();
  }

  function clearRun() {
    savedRun = null;
    // La copie de secours est effacée aussi : une partie terminée ne doit jamais revenir.
    dropStore(RUN_KEY);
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
    // V2.3 : accepte tous les événements ; une ancienne sauvegarde reste sur encerclement/charge.
    fresh.eventKind = typeof d.eventKind === "string" && EVENT_BASE[d.eventKind] ? d.eventKind : "encircle";
    fresh.lastEvent = typeof d.lastEvent === "string" && EVENT_BASE[d.lastEvent] ? d.lastEvent : "";
    fresh.biomeTimer = clamp(num(d.biomeTimer, 12), 3, 60);
    fresh.bonusKind = typeof d.bonusKind === "string" && BONUS_TITLES[d.bonusKind] ? d.bonusKind : "";
    fresh.bonusTime = clamp(num(d.bonusTime, 0), 0, 20);
    fresh.gale = clamp(num(d.gale, 0), 0, 10);

    const mp = makePlayer();
    const sp = d.player;
    const p = Object.assign(mp, sp);
    // Compteurs d'améliorations : on ne garde que des entiers plausibles.
    const upSrc = sp.up && typeof sp.up === "object" ? sp.up : {};
    const upBase = makePlayer().up;
    for (const k in upBase) upBase[k] = clamp(Math.floor(num(upSrc[k], 0)), 0, 99);
    p.up = upBase;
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
    // Migration V2.0 : une ancienne sauvegarde (sans armes) reçoit le fusil à plasma,
    // et ses anciens bonus (dégâts, cadence, projectiles) sont convertis en multiplicateurs.
    p.dmgMul = Math.max(0.5, num(sp.dmgMul, clamp(p.damage / 3, 1, 6)));
    p.rateMul = Math.max(0.5, num(sp.rateMul, clamp(0.4 / p.fireInterval, 1, 3.5)));
    p.rangeMul = Math.max(0.5, num(sp.rangeMul, 1));
    p.projAdd = Math.max(0, Math.floor(num(sp.projAdd, clamp(p.shots - 1, 0, 4))));
    p.crit = clamp(num(sp.crit, 0), 0, 0.6);
    p.shieldMax = Math.max(0, num(sp.shieldMax, 0));
    p.shield = clamp(num(sp.shield, p.shieldMax), 0, p.shieldMax);
    p.shieldTimer = Math.max(0, num(sp.shieldTimer, 0));
    p.rage = Math.max(0, Math.floor(num(sp.rage, 0)));
    p.aegis = Math.max(0, Math.floor(num(sp.aegis, 0)));
    p.sap = Math.max(0, num(sp.sap, 0));
    p.surge = Math.max(0, num(sp.surge, 0));
    p.slow = Math.max(0, num(sp.slow, 0));
    p.weapons = [];
    if (Array.isArray(sp.weapons)) {
      for (const w of sp.weapons) {
        if (!w || !WEAPONS[w.id] || p.weapons.length >= MAX_WEAPONS) continue;
        if (p.weapons.some((x) => x.id === w.id)) continue;
        p.weapons.push({
          id: w.id, level: clamp(Math.floor(num(w.level, 1)), 1, 5), evo: !!w.evo,
          timer: Math.max(0, num(w.timer, 0.15)), tick: 0, visual: 0,
        });
      }
    }
    // Ancienne sauvegarde sans arme (ou liste illisible) : le fusil à plasma est offert.
    if (!p.weapons.length) p.weapons = [{ id: "plasma", level: 1, evo: false, timer: 0.2, tick: 0, visual: 0 }];
    p.invuln = Math.max(num(sp.invuln, 0), 0.9);
    p.aim = num(sp.aim, 0);
    p.bob = num(sp.bob, 0);
    p.muzzle = 0;
    p.fireTimer = 0.15;
    p.cannonsReady = [];
    p.cannonAim = [];
    p.skin = equippedSkin;
    applyMetaSync(p);
    fresh.player = p;

    fresh.enemies = Array.isArray(d.enemies) ? d.enemies.filter((e) =>
      e && Number.isFinite(Number(e.x)) && Number.isFinite(Number(e.y)) && Number.isFinite(Number(e.hp)) && Number(e.hp) > 0
    ).map((e) => {
      const isBoss = !!e.boss;
      const bk = e.bossKind === "big" ? "big" : "mini";
      const type = !isBoss && ENEMY_TYPES[e.type] ? e.type : (isBoss ? "boss" : "basic");
      const info = isBoss ? BOSS_INFO[bk] : ENEMY_TYPES[type];
      const bz = isBoss ? Math.max(0, Math.floor(num(e.bossZone, Math.max(0, Math.floor(num(d.zone, 0)))))) : 0;
      const prof = isBoss ? bossProfile(bz) : null;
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
        // V2.5 : champs des nouveaux ennemis (réinitialisés proprement à la reprise).
        aimTime: 0, aimAng: 0, windup: 0, lockDX: 0, lockDY: 0,
        chargeCd: Math.max(0.4, num(e.chargeCd, rand(1.8, 3.0))),
        auraShow: type === "warden", warded: false,
        flash: 0, wob: num(e.wob, 0), kbX: 0, kbY: 0,
        elite: !!e.elite, tutorial: !!e.tutorial,
        specialTimer: Math.max(0.6, num(e.specialTimer, 3.2)), specialWindup: 0,
        specialKind: Math.max(0, Math.floor(num(e.specialKind, 0))),
        specialAttack: "", spiralTime: 0, spiralAngle: 0, spiralTick: 0,
        castTimer: 2.6, casting: 0, fuse: 0, lunge: 0, lungeTimer: 2.4, exploded: false,
        bossZone: bz,
        bossPhase: isBoss ? clamp(Math.floor(num(e.bossPhase, 1)), 1, bk === "big" ? 3 : 2) : 0,
        bossPhases: isBoss ? (bk === "big" ? 3 : 2) : 0,
        bossName: isBoss ? prof[bk] : "",
        hazardColor: isBoss ? prof.hazard : "",
        attackIdx: Math.max(0, Math.floor(num(e.attackIdx, 0))),
        dashTime: 0, dashVX: 0, dashVY: 0,
      };
    }) : [];
    fresh.pickups = Array.isArray(d.pickups) ? d.pickups.filter((c) => c && Number.isFinite(Number(c.x))).map((c) => ({
      kind: c.kind === "heal" ? "heal" : "coin",
      x: num(c.x, MAP_W / 2), y: num(c.y, MAP_H / 2), vx: num(c.vx, 0), vy: num(c.vy, 0),
      age: Math.max(0, num(c.age, 1)), spin: num(c.spin, 0), value: Math.max(1, Math.floor(num(c.value, 1))),
      ttl: Math.max(0, num(c.ttl, 0)),
    })) : [];
    // V2.3 : obstacles de la carte. Une ancienne sauvegarde sans obstacles les régénère à l'identique du biome.
    fresh.obstacles = Array.isArray(d.obstacles) ? d.obstacles.filter((o) =>
      o && World.OBSTACLES[o.type] && Number.isFinite(Number(o.x)) && Number.isFinite(Number(o.y)) && Number(o.hp) > 0
    ).map((o) => {
      const def = World.OBSTACLES[o.type];
      return {
        type: def.id, x: clamp(num(o.x, MAP_W / 2), 30, MAP_W - 30), y: clamp(num(o.y, MAP_H / 2), 30, MAP_H - 30),
        r: def.r, hp: Math.max(1, num(o.hp, def.hp)), maxHp: Math.max(1, num(o.maxHp, num(o.hp, def.hp))),
        v: num(o.v, 0), flash: 0,
      };
    }) : [];
    if (!fresh.obstacles.length && !fresh.zoneClear) fresh.obstacles = generateObstacles(fresh.zone, p.x, p.y);
    fresh.stats = normalizeStats(d.stats);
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
    applyMetaSync(game.player);
    ensureDaily();
    // V2.3 : première carte (Prairie) avec ses obstacles.
    game.obstacles = generateObstacles(0, MAP_W / 2, MAP_H / 2);
    coinPool = 0;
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
      const defs = (Array.isArray(data.offers) ? data.offers : []).map((id) => {
        const key = typeof id === "string" ? id : id && id.id;
        return resolveOffer(key);
      }).filter(Boolean);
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
    if (metaDirty) saveMeta();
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
      if (metaDirty) saveMeta();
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
    // V2.5 : compteur de collection dans la boutique.
    if (el.shopTip) el.shopTip.textContent = "Skins possédés : " + ownedSkins.size + " / " + SKINS.length + " · Les ennemis laissent tomber des pièces ◎ (davantage sur les élites et les boss).";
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
    const order = ["basic", "fast", "explosive", "tank", "sniper", "shooter", "parasite", "warden", "splitter", "charger", "summoner", "burst"];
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
    const arr = readStore(DISCOVERED_KEY, (x) => (Array.isArray(x) ? x : null));
    if (arr) {
      for (const id of arr) if (bestiaryById[id]) discovered.add(id);
    }
  }

  function saveDiscovered() {
    writeStore(DISCOVERED_KEY, JSON.stringify(Array.from(discovered)));
  }

  function isKnown(id) {
    return discovered.has(id);
  }

  function discover(id) {
    if (!bestiaryById[id] || discovered.has(id)) return false;
    discovered.add(id);
    saveDiscovered();
    // V2.2 : récompense de découverte (une seule fois par adversaire).
    grantWallet(5);
    showToast("NOUVEAU RIVAL · " + bestiaryById[id].name + " · +5 ◎");
    checkMissions();
    return true;
  }

  loadDiscovered();

  const rivalOrder = ["basic", "fast", "explosive", "tank", "sniper", "shooter", "parasite", "warden", "splitter", "charger", "summoner", "burst", "boss-mini", "boss-big"];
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
    // Aperçu dessiné à la demande (plus de redessin inutile à chaque image).
    if (state === "start") drawRival(performance.now());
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
  const RARITY = { speed: "common", damage: "common", hp: "common", cadence: "common", range: "common", shots: "rare", crit: "rare", regen: "rare", cannon: "epic", aoe: "epic", thorns: "epic", bomb: "epic", shield: "epic", leech: "legend", rage: "legend", aegis: "legend" };
  const TUT_STEPS = [1, 2, 4, 6, 7]; // 3 = écran de niveau, 5 = attente d'une pièce
  let howtoFrom = "start";
  let tutorial = null;
  let tutFallbackTip = false;

  function flagStore(key) {
    return readStore(key, (x) => (x === 1 || x === "1" ? "1" : null)) === "1";
  }

  function controlsSeen() {
    return flagStore(CONTROLS_KEY);
  }

  function tutorialDone() {
    return flagStore(TUTORIAL_KEY);
  }

  function markTutorialDone() {
    writeStore(TUTORIAL_KEY, "1");
  }

  // V2.4 : l'aide s'ouvre aussi depuis la pause (bouton AIDE) et se referme sur l'écran d'origine.
  // from : false / "start" (menu), true / "settings" (réglages), "pause" (partie en pause).
  function openHowto(from) {
    if (from === true || from === "settings") {
      if (state !== "settings" && state !== "start") return;
      howtoFrom = state === "settings" ? "settings" : "start";
    } else if (from === "pause") {
      if (state !== "paused") return;
      howtoFrom = "pause";
    } else {
      if (state !== "start") return;
      howtoFrom = "start";
    }
    state = "howto";
    keys.clear();
    resetJoysticks();
    if (el.howtoList) el.howtoList.innerHTML = controlsHtml(touchMode);
    // Le didacticiel ne se lance que depuis le menu (pas depuis la pause : la partie serait perdue).
    const hideTut = howtoFrom === "pause" || (howtoFrom === "settings" && settingsFrom === "pause");
    if (el.btnHowtoTutorial) el.btnHowtoTutorial.classList.toggle("hidden", hideTut);
    showScreen("howto");
  }

  function closeHowto() {
    if (state !== "howto") return;
    // Seul le guide ouvert depuis le menu vaut « contrôles vus » au premier lancement.
    if (howtoFrom === "start") {
      writeStore(CONTROLS_KEY, "1");
    }
    if (howtoFrom === "settings") {
      state = "settings";
      showScreen("settings");
    } else if (howtoFrom === "pause") {
      state = "paused";
      showScreen("pause");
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
      card.className = "deck-card rarity-" + (u.rarity || RARITY[u.id] || "common") + (lvl > 0 ? "" : " empty");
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

  // ---------- V2.4 : statistiques détaillées de fin de partie et conseils ----------
  function fmtNum(n) {
    n = Math.max(0, Math.round(Number(n) || 0));
    return String(n).replace(/\B(?=(\d{3})+(?!\d))/g, " ");
  }

  const RUN_TIPS = [
    "Bougez sans arrêt : les ennemis visent votre position, pas votre trajectoire.",
    "Brisez les obstacles : ils lâchent des pièces, parfois un soin ou une explosion.",
    "Les fleurs de vie de la Prairie rendent des PV : marchez dessus.",
    "Les zones annoncées au sol (météores, éclairs, geysers) s'activent après un court délai : quittez-les.",
    "Vaincre un boss donne une SURCHARGE (+25 % dégâts et cadence) : gardez une arme prête.",
    "Les pièces ◎ se dépensent dans Boutique (skins) et Progression (compétences permanentes).",
    "Une arme de plus vaut souvent mieux qu'un petit bonus : visez deux ou trois armes.",
    "Les élites et les boss donnent plus de pièces : ne les fuyez pas.",
  ];

  // Conseil contextuel : les deux premières règles parlent de la partie qui vient de finir.
  function pickRunTip(st) {
    if (game.time < 45) return "Survivre 45 secondes débloque plus de marge : restez en mouvement et ramassez l'XP au sol.";
    if (st && st.obstaclesBroken === 0 && game.time > 90) return RUN_TIPS[1];
    if (game.zone === 0 && game.level < 6) return "Dès le niveau 6, des événements aléatoires (météores, tempêtes, bonus) s'ajoutent aux vagues.";
    const idx = (Math.floor(game.kills + game.time) + (meta.life.runs || 0)) % RUN_TIPS.length;
    return RUN_TIPS[idx];
  }

  function weaponBarsHtml(weaponDmg) {
    let total = 0;
    for (const k in weaponDmg) total += Math.max(0, weaponDmg[k] || 0);
    if (total <= 0) return "";
    let html = '<div class="ov-weapons">';
    for (const k in weaponDmg) {
      const d = Math.max(0, weaponDmg[k] || 0);
      const pct = (d / total) * 100;
      const nm = WEAPONS[k] ? WEAPONS[k].short : k.toUpperCase();
      html += `<div class="ov-weapon-row"><span class="ov-wname">${nm}</span><span class="ov-bar"><span class="ov-fill" style="width:${pct.toFixed(1)}%"></span></span><span class="ov-wval">${fmtNum(d)}</span></div>`;
    }
    return html + "</div>";
  }

  function renderOverDetail(st) {
    if (!el.overDetail) return;
    const items = [
      ["DÉGÂTS INFLIGÉS", fmtNum(st.dmgDealt)],
      ["DÉGÂTS SUBIS", fmtNum(st.dmgTaken)],
      ["ESQUIVES", fmtNum(st.dodges)],
      ["OBSTACLES BRISÉS", fmtNum(st.obstaclesBroken)],
      ["ÉVÉNEMENTS", fmtNum(st.eventsSeen)],
      ["BONUS RAMASSÉS", fmtNum(st.bonusTaken)],
    ];
    let html = '<div class="ov-grid">' + items.map((it) => `<div class="ov-item"><span class="ov-label">${it[0]}</span><span class="ov-val">${it[1]}</span></div>`).join("") + "</div>";
    html += weaponBarsHtml(st.weaponDmg);
    el.overDetail.innerHTML = html;
    if (el.overTip) el.overTip.textContent = "ASTUCE · " + pickRunTip(st);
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
    let recordBonus = 0;
    if (isBest) {
      best = t;
      saveBest(Math.floor(t * 10) / 10);
      recordBonus = 15;
    }
    // V2.2 : compteurs de toujours et du jour, puis récompense de record.
    ensureDaily();
    // V2.4 : statistiques de carrière (parties terminées, dégâts cumulés).
    const st = game.stats || makeStats();
    meta.life.runs = (meta.life.runs || 0) + 1;
    meta.life.dmgDealt = (meta.life.dmgDealt || 0) + Math.max(0, st.dmgDealt || 0);
    meta.life.dmgTaken = (meta.life.dmgTaken || 0) + Math.max(0, st.dmgTaken || 0);
    if (t > meta.life.bestTime) meta.life.bestTime = t;
    if (t > meta.daily.prog.bestTime) meta.daily.prog.bestTime = t;
    if (game.level > meta.daily.prog.bestLevel) meta.daily.prog.bestLevel = game.level;
    if (recordBonus) grantWallet(recordBonus);
    metaDirty = true;
    checkMissions();
    saveMeta();
    el.overTime.textContent = fmtTime(t);
    el.overLevel.textContent = String(game.level);
    el.overKills.textContent = String(game.kills);
    el.overCoins.textContent = "Pièces gagnées : ◎ " + game.coins;
    el.overBest.textContent = "Meilleur temps : " + fmtTime(best) + (isBest ? "  ★ NOUVEAU RECORD · +" + recordBonus + " ◎" : "");
    renderOverDetail(st);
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
    game.xp += value * (1 + fx.xp);
    while (game.xp >= game.xpNext) {
      game.xp -= game.xpNext;
      game.level++;
      game.pendingLevels++;
      noteBestLevel(game.level);
      ensureDaily();
      if (game.level > meta.daily.prog.bestLevel) meta.daily.prog.bestLevel = game.level;
      metaDirty = true;
      // Courbe d'XP nettement plus lente : moins d'écrans de niveau à la suite.
      game.xpNext = Math.round(18 + game.level * 5 + game.level * game.level * 0.35);
      // Petit soin à chaque niveau (+ bonus de la compétence Soin de niveau).
      game.player.hp = Math.min(game.player.maxHp, game.player.hp + 8 + fx.levelHeal);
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
    checkMissions();
  }

  function openLevelUp() {
    const p = game.player;
    const offers = pickOffers(p, 3);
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
      const rarity = u.rarity || RARITY[u.id] || "common";
      const card = document.createElement("button");
      card.type = "button";
      card.className = "upgrade-card rarity-" + rarity;
      const foot = u.weaponNew ? `${i + 1} · ${u.tag}`
        : u.weaponUp ? `${i + 1} · ${u.tag} · Niv. ${Math.min(lvl + 1, 5)}/5`
        : u.evo ? `${i + 1} · ${u.tag}`
        : u.id === "heal" ? `${i + 1}`
        : `${i + 1} · Niv. ${Math.min(lvl + 1, u.max)}/${u.max}`;
      card.innerHTML =
        `<span class="upgrade-rarity">${RARITY_LABEL[rarity] || "COMMUNE"}${u.tag && u.tag !== "ARME" ? " · " + u.tag : ""}</span>` +
        `<span class="upgrade-icon">${u.icon}</span>` +
        `<span class="upgrade-name">${u.name}</span>` +
        `<span class="upgrade-desc">${u.desc}</span>` +
        `<span class="upgrade-key">${foot}</span>`;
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
    const pl = game.player;
    if (u.weaponNew) {
      pl.weapons.push({ id: u.weaponNew, level: 1, evo: false, timer: 0.25, tick: 0, visual: 0 });
    } else if (u.weaponUp) {
      const w = pl.weapons.find((x) => x.id === u.weaponUp);
      if (w) w.level = Math.min(5, w.level + 1);
    } else if (u.evo) {
      const w = pl.weapons.find((x) => x.id === u.evo);
      if (w) { w.evo = true; w.level = 5; }
      game.flash = Math.max(game.flash, 0.35);
      game.rings.push({ x: pl.x, y: pl.y, maxR: 190, life: 0.5, max: 0.5, color: "#ffd24a" });
      audio.sfx("evolve");
      ensureDaily();
      meta.life.evos++;
      meta.daily.prog.evos++;
      metaDirty = true;
      checkMissions();
    } else if (u.apply) {
      u.apply(pl);
    }
    if (u.id !== "heal") pl.up[u.id] = (pl.up[u.id] || 0) + 1;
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
    let lvlMsg = "NIVEAU " + game.level + " · " + biomeFor().name;
    if (u.weaponNew) lvlMsg = "NOUVELLE ARME · " + WEAPONS[u.weaponNew].name + " — " + lvlMsg;
    else if (u.weaponUp) {
      const wu = pl.weapons.find((x) => x.id === u.weaponUp);
      lvlMsg = WEAPONS[u.weaponUp].short + " NIV. " + (wu ? wu.level : 1) + " — " + lvlMsg;
    } else if (u.evo) lvlMsg = "ÉVOLUTION · " + WEAPONS[u.evo].evo.name + " ! — " + lvlMsg;
    showBanner(lvlMsg, (u.weaponNew || u.evo) ? "good" : undefined);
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

  function aliveCount(type) {
    let n = 0;
    for (const e of game.enemies) {
      if (!e.dead && e.type === type) n++;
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
    // Limites par type : on remplace par un ennemi de base quand le quota est atteint.
    if (type === "shooter" && aliveCount("shooter") >= MAX_SHOOTERS) type = "basic";
    if (type === "summoner" && aliveCount("summoner") >= 2) type = "basic";
    if (type === "explosive" && aliveCount("explosive") >= 14) type = "tank";
    // V2.5 : limites des nouveaux ennemis vivants en même temps.
    if (type === "sniper" && aliveCount("sniper") >= 3) type = "basic";
    if (type === "warden" && aliveCount("warden") >= 2) type = "basic";
    if (type === "charger" && aliveCount("charger") >= 3) type = "basic";
    if (type === "burst" && aliveCount("burst") >= 4) type = "basic";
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
      shootTimer: type === "shooter" ? rand(1.0, 2.0) : type === "sniper" ? rand(1.8, 3.0) : 0,
      // V2.5 : état des nouveaux ennemis (Œil, Porteur, Bélier).
      aimTime: 0, aimAng: 0, auraShow: type === "warden", warded: false,
      chargeCd: type === "charger" ? rand(1.8, 3.0) : 0, windup: 0, lockDX: 0, lockDY: 0, dashTime: 0, dashVX: 0, dashVY: 0,
      flash: 0, wob: rand(0, TAU), kbX: 0, kbY: 0,
      chargeTime: opts && opts.charge ? 1.9 : 0,
      fuse: 0, exploded: false,
      castTimer: type === "summoner" ? rand(2.4, 3.4) : 0, casting: 0,
      lunge: 0, lungeTimer: type === "parasite" ? rand(1.8, 3.2) : 0,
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
    const bk = isBig ? "big" : "mini";
    const zone = ((game.zone % Biomes.count) + Biomes.count) % Biomes.count;
    const prof = bossProfile(zone);
    discover("boss-" + bk);
    const p = spawnPoint();
    const sc = enemyScale();
    const hp = info.hp * sc.hp * (isBig ? 1 : 0.9);
    const name = prof[bk];
    game.enemies.push({
      type: "boss", bossKind: bk, bossZone: zone, bossName: name, hazardColor: prof.hazard,
      bossPhase: 1, bossPhases: isBig ? 3 : 2, attackIdx: 0,
      num: game.bossCount, x: p.x, y: p.y, r: info.r * (isBig ? 1 : 0.92),
      hp, maxHp: hp,
      dmg: Math.max(2, Math.round(info.dmg * sc.dmgMul + sc.dmgAdd)),
      speed: info.speed * Math.min(1.5, sc.sp),
      xp: info.xp + (isBig ? 8 : 4) * game.zone, color: isBig ? prof.cBig : prof.cMini, boss: true,
      flash: 0, wob: 0, kbX: 0, kbY: 0,
      specialTimer: 2.6, specialWindup: 0, specialKind: 0, specialAttack: "",
      spiralTime: 0, spiralAngle: 0, spiralTick: 0, dashTime: 0, dashVX: 0, dashVY: 0,
    });
    game.flash = isBig ? 0.8 : 0.5;
    game.shake = isBig ? 14 : 8;
    audio.sfx("boss");
    showBanner((isBig ? "GROS BOSS" : "MINI-BOSS") + " · " + name + " !", "boss");
  }

  // ---------- V2.1 : attaques des boss à phases et zones dangereuses ----------
  function bossAttackPool(e) {
    const prof = bossProfile(e.bossZone || 0);
    const unlocked = Math.min(prof.attacks.length, 1 + (e.bossPhase || 1));
    return prof.attacks.slice(0, unlocked);
  }

  function bossPickAttack(e) {
    const pool = bossAttackPool(e);
    const pick = pool[(e.attackIdx || 0) % pool.length];
    e.attackIdx = (e.attackIdx || 0) + 1;
    return pick;
  }

  // Zone dangereuse : explosion annoncée (burst) ou flaque qui dure (field).
  function spawnHazard(x, y, r, delay, kind, dmg, color, life, lava) {
    if (game.hazards.length > 26) return;
    game.hazards.push({
      x: clamp(x, 20, MAP_W - 20), y: clamp(y, 20, MAP_H - 20), r, delay, maxDelay: delay,
      kind, dmg, color: color || "#ff5a1f", life: life || 0, maxLife: life || 0, tick: 0, lava: !!lava,
    });
  }

  function bossCastSpecial(e, p) {
    const atk = e.specialAttack || "nova";
    const big = e.bossKind === "big";
    const prof = bossProfile(e.bossZone || 0);
    const phase = e.bossPhase || 1;
    if (atk === "nova") {
      const n = (big ? 12 : 8) + phase * 2;
      const off = rand(0, TAU);
      for (let i = 0; i < n; i++) {
        const a = off + (i / n) * TAU;
        game.ebullets.push({
          x: e.x + Math.cos(a) * (e.r + 6), y: e.y + Math.sin(a) * (e.r + 6),
          vx: Math.cos(a) * 205, vy: Math.sin(a) * 205,
          r: 6.5, dmg: Math.max(4, Math.round(e.dmg * 0.5)), life: 4.2, wob: rand(0, TAU), boss: true,
        });
      }
      game.rings.push({ x: e.x, y: e.y, maxR: e.r * 3, life: 0.35, max: 0.35, color: e.color });
      audio.sfx("explode");
    } else if (atk === "dash") {
      const d = Math.hypot(p.x - e.x, p.y - e.y) || 1;
      e.dashVX = (p.x - e.x) / d;
      e.dashVY = (p.y - e.y) / d;
      e.dashTime = 0.9 + phase * 0.08;
      e.flash = 0.2;
      audio.sfx("boss");
    } else if (atk === "summons") {
      const n = 3 + Math.min(3, phase + Math.floor(game.zone / 2));
      const z = e.bossZone || 0;
      for (let i = 0; i < n; i++) {
        const a = (i / n) * TAU + rand(-0.3, 0.3);
        const x = clamp(e.x + Math.cos(a) * (e.r + 44), 30, MAP_W - 30);
        const y = clamp(e.y + Math.sin(a) * (e.r + 44), 30, MAP_H - 30);
        const mob = z === 3 ? (Math.random() < 0.5 ? "parasite" : "fast")
          : z === 5 ? (Math.random() < 0.4 ? "explosive" : "fast")
          : (Math.random() < 0.5 ? "fast" : "basic");
        spawnEnemyAt(mob, x, y, { noElite: true });
      }
      showBanner("RENFORTS !", "boss");
      audio.sfx("summon");
    } else if (atk === "zones") {
      // Explosions annoncées autour du joueur + flaques persistantes du biome.
      const count = 2 + phase + (big ? 1 : 0);
      for (let i = 0; i < count; i++) {
        const a = rand(0, TAU), rad = i === 0 ? 0 : rand(60, 190);
        spawnHazard(p.x + Math.cos(a) * rad, p.y + Math.sin(a) * rad, big ? 74 : 62, 0.95, "burst", Math.max(5, Math.round(e.dmg * 0.95)), prof.hazard);
      }
      for (let i = 0; i < (big ? 2 : 1); i++) {
        const t = 0.35 + i * 0.3;
        spawnHazard(e.x + (p.x - e.x) * t + rand(-40, 40), e.y + (p.y - e.y) * t + rand(-40, 40), 62, 0.5, "field", Math.max(3, Math.round(e.dmg * 0.35)), prof.hazard, 3.6);
      }
      game.rings.push({ x: e.x, y: e.y, maxR: e.r * 2.6, life: 0.4, max: 0.4, color: prof.hazard });
      audio.sfx("hazard");
    } else if (atk === "rain") {
      // Pluie de météorites : plusieurs cercles d'alerte autour du joueur.
      const count = 4 + phase + (big ? 2 : 0);
      for (let i = 0; i < count; i++) {
        const a = rand(0, TAU), rad = i === 0 ? 30 : rand(40, 230);
        spawnHazard(p.x + Math.cos(a) * rad, p.y + Math.sin(a) * rad, big ? 56 : 48, 0.9 + i * 0.12, "burst", Math.max(5, Math.round(e.dmg * 0.85)), prof.hazard);
      }
      audio.sfx("hazard");
    } else if (atk === "spiral") {
      // Barrage en spirale pendant 1,8 s.
      e.spiralTime = 1.8;
      e.spiralAngle = rand(0, TAU);
      e.spiralTick = 0;
      e.flash = 0.2;
      audio.sfx("boss");
    }
  }

  // V2.3 : zones dangereuses de plusieurs types.
  //  burst = explosion annoncée puis immédiate (blesse joueur et ennemis, hors boss)
  //  bolt  = éclair annoncé puis immédiat ; field = flaque persistante ; rad = zone radioactive
  //  (blesse joueur ET ennemis toutes les 0,5 s) ; slow = sables mouvants (ralentit le joueur).
  function updateHazards(dt) {
    const list = game.hazards;
    if (!list.length) return;
    const p = game.player;
    for (let i = list.length - 1; i >= 0; i--) {
      const h = list[i];
      // ---- Phase d'annonce (délai avant déclenchement) ----
      if (h.delay > 0) {
        h.delay -= dt;
        if (h.delay > 0) continue;
        if (h.kind === "burst" || h.kind === "bolt") {
          if (h.kind === "bolt") {
            const rr = h.r + p.r * 0.2;
            if (dist2(p.x, p.y, h.x, h.y) < rr * rr) {
              if (hurtPlayer(h.dmg)) return;
            }
            // Éclair visuel : trait venu du ciel + onde au sol.
            game.beams.push({ pts: arcPoints(h.x + rand(-24, 24), h.y - 230, h.x, h.y), life: 0.2, max: 0.2, color: h.color, width: 3.5 });
            game.rings.push({ x: h.x, y: h.y, maxR: h.r, life: 0.22, max: 0.22, color: h.color });
            burst(h.x, h.y, "#f2ffff", 5, 190);
            if (Math.random() < 0.5) audio.sfx("thunder");
            if (game.shake < 3) game.shake = 3;
          } else {
            const rr = h.r + p.r * 0.4;
            if (dist2(p.x, p.y, h.x, h.y) < rr * rr) {
              if (hurtPlayer(h.dmg)) return;
            }
            const enemies = game.enemies;
            for (let j = 0; j < enemies.length; j++) {
              const e = enemies[j];
              if (e.dead || e.boss) continue;
              const er = h.r + e.r * 0.5;
              if (dist2(h.x, h.y, e.x, e.y) < er * er) damageEnemy(e, h.dmg * 0.75, h.x, h.y, false, "hazard");
            }
            burst(h.x, h.y, h.color, 12, 250);
            game.rings.push({ x: h.x, y: h.y, maxR: h.r, life: 0.3, max: 0.3, color: h.color });
            if (game.shake < 4) game.shake = 4;
            audio.sfx("explode");
          }
          // Geyser de lave : laisse une flaque persistante après l'explosion.
          if (h.kind === "burst" && h.lava) {
            list[i] = {
              x: h.x, y: h.y, r: h.r * 0.8, delay: 0, maxDelay: 0, kind: "field",
              dmg: h.dmg * 0.45, color: "#ff7a2a", life: 3.2, maxLife: 3.2, tick: 0, lava: false,
            };
            continue;
          }
          list[i] = list[list.length - 1];
          list.pop();
          continue;
        }
        if (h.kind === "field" || h.kind === "rad" || h.kind === "slow") {
          h.tick = 0;
          audio.sfx(h.kind === "slow" ? "sap" : "hazard");
          continue;
        }
        list[i] = list[list.length - 1];
        list.pop();
        continue;
      }

      // ---- Phase active ----
      if (h.kind === "field") {
        h.life -= dt;
        h.tick -= dt;
        const rr = h.r + p.r * 0.3;
        if (h.tick <= 0 && dist2(p.x, p.y, h.x, h.y) < rr * rr) {
          h.tick = 0.45;
          if (hurtPlayer(h.dmg)) return;
        }
        if (h.life <= 0) {
          list[i] = list[list.length - 1];
          list.pop();
        }
      } else if (h.kind === "rad") {
        h.life -= dt;
        h.tick -= dt;
        if (h.tick <= 0) {
          h.tick = 0.5;
          const rr = h.r + p.r * 0.2;
          const hitPlayer = dist2(p.x, p.y, h.x, h.y) < rr * rr;
          const enemies = game.enemies;
          for (let j = 0; j < enemies.length; j++) {
            const e = enemies[j];
            if (e.dead || e.boss) continue;
            const er = h.r + e.r * 0.4;
            if (dist2(h.x, h.y, e.x, e.y) < er * er) damageEnemy(e, h.dmg, h.x, h.y, false, "hazard");
          }
          if (hitPlayer) {
            if (hurtPlayer(h.dmg)) return;
          }
        }
        if (h.life <= 0) {
          list[i] = list[list.length - 1];
          list.pop();
        }
      } else if (h.kind === "slow") {
        // Sables mouvants : le joueur est ralenti tant qu'il reste dans la zone.
        h.life -= dt;
        const rr = h.r + p.r * 0.2;
        if (dist2(p.x, p.y, h.x, h.y) < rr * rr) p.slow = Math.max(p.slow || 0, 0.3);
        if (h.life <= 0) {
          list[i] = list[list.length - 1];
          list.pop();
        }
      } else {
        list[i] = list[list.length - 1];
        list.pop();
      }
    }
  }

  function hasLiveBoss() {
    for (const e of game.enemies) {
      if (e.boss && !e.dead) return true;
    }
    return false;
  }

  // ---------- V2.3 : événements aléatoires et mécaniques de biome ----------
  const EVENT_BASE = { encircle: 16, charge: 10, meteors: 15, radioactive: 11, storm: 13, miniboss: 9, bonus: 13 };
  const BONUS_TITLES = { fury: "FUREUR", speed: "VITESSE", gold: "RUÉE D'OR", shield: "BOUCLIER" };

  function bonusActive(kind) {
    return game.bonusTime > 0 && game.bonusKind === kind;
  }

  // Tire un événement au sort : pondéré par les affinités du biome, sans répéter
  // deux fois de suite un même événement marquant.
  function pickEvent(zone) {
    const rules = World.biomeRules(zone);
    const weights = {};
    let total = 0;
    for (const k in EVENT_BASE) {
      if (k === game.lastEvent && k !== "encircle" && k !== "charge") continue;
      let w = EVENT_BASE[k] * ((rules.events && rules.events[k]) || 1);
      if (k === "miniboss" && game.level < 8) w = 0;
      if (w > 0) { weights[k] = w; total += w; }
    }
    let roll = Math.random() * total;
    for (const k in weights) {
      roll -= weights[k];
      if (roll <= 0) { game.lastEvent = k; return k; }
    }
    game.lastEvent = "encircle";
    return "encircle";
  }

  // Mécanique propre au biome : prairie = fleurs de vie, plage = sables mouvants,
  // carrière = éboulement, forêt = spores toxiques, neige = rafale, volcan = geysers de lave.
  function triggerBiomeMechanic(zone, p) {
    const z = ((zone % Biomes.count) + Biomes.count) % Biomes.count;
    const rules = World.biomeRules(z);
    const lvl = game.level;
    if (game.stats) game.stats.biomeUses++;
    // Point d'apparition autour du joueur, ni collé à lui ni dans un obstacle.
    const pick = () => {
      let best = null;
      for (let tries = 0; tries < 10; tries++) {
        const a = rand(0, TAU), rad = rand(90, 300);
        const x = clamp(p.x + Math.cos(a) * rad, 60, MAP_W - 60);
        const y = clamp(p.y + Math.sin(a) * rad, 60, MAP_H - 60);
        best = { x, y };
        if (dist2(x, y, p.x, p.y) <= 70 * 70) continue;
        let blocked = false;
        for (let i = 0; i < game.obstacles.length; i++) {
          const o = game.obstacles[i];
          if (o.hp > 0 && dist2(x, y, o.x, o.y) < (o.r + 30) * (o.r + 30)) { blocked = true; break; }
        }
        if (!blocked) break;
      }
      return best;
    };
    if (z === 0) {
      // PRAIRIE : deux fleurs de vie (soin en marchant dessus).
      for (let i = 0; i < 2; i++) {
        const a = rand(0, TAU), rad = rand(60, 170);
        spawnHeal(p.x + Math.cos(a) * rad, p.y + Math.sin(a) * rad, 14);
      }
      showToast(rules.mechanic + " · +14 PV par fleur");
    } else if (z === 1) {
      // PLAGE : sables mouvants qui ralentissent.
      for (let i = 0; i < 2; i++) {
        const pos = pick();
        spawnHazard(pos.x, pos.y, 64, 0.7, "slow", 0, "#e0b25a", 5.5);
      }
      showToast(rules.mechanic + " · ralentissement");
      audio.sfx("sap");
    } else if (z === 2) {
      // CARRIÈRE : éboulement (chutes de pierres annoncées).
      const n = 3 + Math.min(3, Math.floor(z / 3));
      const dmg = Math.max(6, Math.round(9 + z * 1.3 + lvl * 0.25));
      for (let i = 0; i < n; i++) {
        const pos = pick();
        spawnHazard(pos.x, pos.y, 58, 0.95 + i * 0.15, "burst", dmg, "#d8c9a8");
      }
      showToast(rules.mechanic + " · chutes de pierres");
      audio.sfx("hazard");
    } else if (z === 3) {
      // FORÊT : spores toxiques (nuage persistant qui blesse joueur et ennemis).
      const dmg = Math.max(2, Math.round(3 + zone * 0.35 + lvl * 0.08));
      for (let i = 0; i < 2; i++) {
        const pos = pick();
        spawnHazard(pos.x, pos.y, 74, 0.8, "rad", dmg, "#9dff3a", 5.5);
      }
      showToast(rules.mechanic + " · nuages toxiques");
      audio.sfx("hazard");
    } else if (z === 4) {
      // NEIGE : rafale de neige, le joueur est ralenti quelques secondes.
      game.gale = 4.5;
      for (let i = 0; i < 18; i++) {
        if (game.particles.length >= particleCap) break;
        const a = rand(0, TAU), rr = rand(40, 260);
        game.particles.push({
          x: p.x + Math.cos(a) * rr, y: p.y + Math.sin(a) * rr,
          vx: -120 + rand(-40, 40), vy: rand(60, 130),
          life: rand(0.5, 0.9), max: 0.9, color: "#eaf7ff", size: rand(1.6, 3),
        });
      }
      showToast(rules.mechanic + " · vitesse -22 % pendant 4 s");
      audio.sfx("sap");
    } else {
      // VOLCAN : geysers de lave (explosion puis flaque persistante).
      const n = 3 + Math.min(3, Math.floor(z / 4));
      const dmg = Math.max(7, Math.round(11 + z * 1.4 + lvl * 0.3));
      for (let i = 0; i < n; i++) {
        const pos = pick();
        spawnHazard(pos.x, pos.y, 56, 1.0 + i * 0.16, "burst", dmg, "#ff7a2a", 0, true);
      }
      showToast(rules.mechanic + " · geysers et flaques");
      audio.sfx("hazard");
    }
  }

  // Tempête électrique : série d'éclairs annoncés autour du joueur pendant 4,2 s.
  function updateStorm(dt) {
    game.stormTime -= dt;
    game.stormTick -= dt;
    const p = game.player;
    if (game.stormTick <= 0) {
      game.stormTick = 0.34;
      const dmg = Math.max(6, Math.round(8 + game.zone * 1.2 + game.level * 0.25));
      const a = rand(0, TAU), rad = rand(50, 180);
      spawnHazard(p.x + Math.cos(a) * rad, p.y + Math.sin(a) * rad, 52, 0.55, "bolt", dmg, "#9df3ff");
      for (let k = 0; k < 2; k++) {
        const a2 = rand(0, TAU), r2 = rand(130, 330);
        spawnHazard(p.x + Math.cos(a2) * r2, p.y + Math.sin(a2) * r2, 48, 0.62 + k * 0.12, "bolt", dmg, "#9df3ff");
      }
      if (game.shake < 3) game.shake = 3;
    }
    if (game.stormTime <= 0) { game.stormTime = 0; game.stormTick = 0; }
  }

  // Événements aléatoires : encerclement, charge, pluie de météores, zone radioactive,
  // tempête électrique, mini-boss errant et bonus temporaire.
  function triggerEvent(kind) {
    const p = game.player;
    const lvl = game.level, z = game.zone;
    if (game.stats) game.stats.eventsSeen++;
    const zoneIdx = ((z % Biomes.count) + Biomes.count) % Biomes.count;
    const title = World.eventTitle(kind, zoneIdx);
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
      showBanner(title, "boss");
      audio.sfx("boss");
    } else if (kind === "charge") {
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
      showBanner(title, "boss");
      audio.sfx("boss");
    } else if (kind === "meteors") {
      // Pluie de météores : explosions annoncées autour du joueur.
      const n = 10 + Math.min(8, Math.floor(Math.max(0, lvl - 6) / 5) + Math.floor(z / 2));
      const dmg = Math.max(6, Math.round(9 + z * 1.4 + lvl * 0.3));
      const col = zoneIdx === 5 ? "#ff5a1f" : zoneIdx === 2 ? "#d8c9a8" : "#ff9a3a";
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU);
        const rad = i === 0 ? 0 : (i < 5 ? rand(45, 135) : rand(135, 330));
        spawnHazard(p.x + Math.cos(a) * rad, p.y + Math.sin(a) * rad, rand(46, 60), 0.95 + i * 0.12, "burst", dmg, col);
      }
      showBanner(title, "boss");
      audio.sfx("hazard");
    } else if (kind === "radioactive") {
      // Zone radioactive : grandes flaques qui blessent le joueur et les ennemis.
      const n = 2 + (z >= 1 ? 1 : 0);
      const dmg = Math.max(3, Math.round(4 + z * 0.7 + lvl * 0.12));
      const col = zoneIdx === 3 ? "#9dff3a" : zoneIdx === 5 ? "#ffb02e" : "#b6ff3a";
      for (let i = 0; i < n; i++) {
        const a = rand(0, TAU), rad = i === 0 ? rand(0, 60) : rand(120, 240);
        spawnHazard(p.x + Math.cos(a) * rad, p.y + Math.sin(a) * rad, rand(88, 108), 0.9, "rad", dmg, col, 9);
      }
      showBanner(title, "boss");
      audio.sfx("hazard");
    } else if (kind === "storm") {
      // Tempête électrique : éclairs en série.
      game.stormTime = 4.2;
      game.stormTick = 0;
      showBanner(title, "boss");
      audio.sfx("thunder");
      game.flash = Math.max(game.flash, 0.15);
    } else if (kind === "miniboss") {
      // Mini-boss errant : il apparaît sur le bord de la carte.
      spawnBoss("mini");
      game.rings.push({ x: p.x, y: p.y, maxR: 260, life: 0.5, max: 0.5, color: "#b44dff" });
      audio.sfx("boss");
    } else if (kind === "bonus") {
      // Bonus temporaire (12 s) ou bouclier immédiat.
      if (game.stats) game.stats.bonusTaken++;
      const kinds = ["fury", "speed", "gold", "shield"];
      const pick = kinds[Math.floor(Math.random() * kinds.length)];
      if (pick === "shield") {
        p.shield = (p.shield || 0) + 50;
        showBanner("BONUS · BOUCLIER +50 !", "good");
        showToast("BONUS · BOUCLIER +50");
        if (game.floaters.length < 40) game.floaters.push({ x: p.x, y: p.y - p.r - 16, text: "+50 BOUCLIER", life: 1, max: 1, kind: "dodge" });
      } else {
        game.bonusKind = pick;
        game.bonusTime = 12;
        showBanner("BONUS · " + BONUS_TITLES[pick] + " · 12 s !", "good");
        showToast(pick === "fury" ? "BONUS · +40 % CADENCE" : pick === "speed" ? "BONUS · +25 % VITESSE" : "BONUS · PIÈCES ×2");
      }
      game.rings.push({ x: p.x, y: p.y, maxR: 160, life: 0.45, max: 0.45, color: "#ffd24a" });
      audio.sfx("upgrade");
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

  // Poids d'apparition : montée progressive avec le niveau et le temps,
  // multipliée par l'affinité du biome en cours (V2.1).
  const BIOME_AFFINITY = [
    { basic: 1.1, fast: 1.1, tank: 0.8, shooter: 0.8, splitter: 1.0, explosive: 0.9, parasite: 0.6, summoner: 0.6, sniper: 0.8, warden: 1.2, charger: 1.2, burst: 0.8 }, // Prairie
    { basic: 1.0, fast: 1.3, tank: 0.7, shooter: 1.3, splitter: 0.8, explosive: 0.7, parasite: 0.7, summoner: 0.7, sniper: 1.2, warden: 0.8, charger: 1.0, burst: 1.1 }, // Plage
    { basic: 0.9, fast: 0.8, tank: 1.4, shooter: 0.8, splitter: 0.9, explosive: 1.4, parasite: 0.7, summoner: 0.8, sniper: 1.3, warden: 0.8, charger: 1.2, burst: 0.9 }, // Carrière
    { basic: 1.0, fast: 1.0, tank: 0.8, shooter: 0.8, splitter: 1.2, explosive: 0.8, parasite: 1.4, summoner: 1.2, sniper: 1.0, warden: 1.4, charger: 0.9, burst: 1.3 }, // Forêt
    { basic: 1.0, fast: 1.0, tank: 1.2, shooter: 1.2, splitter: 1.0, explosive: 0.9, parasite: 0.7, summoner: 0.8, sniper: 0.8, warden: 1.0, charger: 1.0, burst: 1.1 }, // Neige
    { basic: 0.9, fast: 0.9, tank: 1.1, shooter: 0.8, splitter: 0.9, explosive: 1.4, parasite: 0.8, summoner: 1.3, sniper: 1.0, warden: 1.1, charger: 1.3, burst: 1.1 }, // Volcan
  ];

  function enemyBaseWeight(type, lvl, t) {
    const def = ENEMY_TYPES[type];
    if (!def || lvl < def.unlock) return 0;
    const since = lvl - def.unlock;
    switch (type) {
      case "basic": return 1.0;
      case "fast": return Math.min(0.95, 0.45 + since * 0.05 + Math.max(0, t - 30) * 0.0006);
      case "tank": return Math.min(0.55, 0.24 + since * 0.04);
      case "shooter": return Math.min(0.42, 0.2 + since * 0.03);
      case "explosive": return Math.min(0.4, 0.22 + since * 0.03);
      case "parasite": return Math.min(0.4, 0.22 + since * 0.03);
      case "splitter": return Math.min(0.42, 0.2 + since * 0.03);
      case "summoner": return Math.min(0.16, 0.08 + since * 0.012);
      // V2.5 : poids des nouveaux adversaires.
      case "sniper": return Math.min(0.26, 0.12 + since * 0.02);
      case "warden": return Math.min(0.14, 0.07 + since * 0.01);
      case "charger": return Math.min(0.34, 0.16 + since * 0.025);
      case "burst": return Math.min(0.32, 0.15 + since * 0.022);
      default: return 0.1;
    }
  }

  function pickSpawnType() {
    const lvl = game.level, t = game.time;
    const zone = ((game.zone % Biomes.count) + Biomes.count) % Biomes.count;
    const aff = BIOME_AFFINITY[zone];
    let total = 0;
    const weights = [];
    for (const type in ENEMY_TYPES) {
      let w = enemyBaseWeight(type, lvl, t) * (aff[type] || 1);
      // Début de partie : les explosifs, parasites et invocateurs restent rares.
      if (t < 60 && (type === "explosive" || type === "summoner" || type === "parasite" || type === "sniper" || type === "warden" || type === "charger" || type === "burst")) w *= 0.35;
      if (type === "explosive" && aliveCount("explosive") >= 12) w = 0;
      if (type === "summoner" && aliveCount("summoner") >= 2) w = 0;
      if (type === "shooter" && aliveCount("shooter") >= MAX_SHOOTERS) w = 0;
      if (type === "sniper" && aliveCount("sniper") >= 3) w = 0;
      if (type === "warden" && aliveCount("warden") >= 2) w = 0;
      if (type === "charger" && aliveCount("charger") >= 3) w = 0;
      if (type === "burst" && aliveCount("burst") >= 4) w = 0;
      weights.push([type, w]);
      total += w;
    }
    let r = Math.random() * total;
    for (let i = 0; i < weights.length; i++) {
      r -= weights[i][1];
      if (r <= 0) return weights[i][0];
    }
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
      spawnEnemy(pickSpawnType());
    }
    if (game.spawnTimer < 0) game.spawnTimer = 0;
  }

  // Fin de la map : après le gros boss, on attend que tous les ennemis soient morts.
  function finishZone() {
    const p = game.player;
    // Les pièces restées au sol sont encaissées avant le rechargement (pas les fleurs de vie).
    for (const c of game.pickups) if ((c.kind || "coin") === "coin") addCoins(c.value);
    game.pickups.length = 0;
    // V2.2 : carte terminée -> compteurs, prime de carte, nouveau chrono de carte.
    ensureDaily();
    meta.life.zones++;
    meta.daily.prog.zones++;
    metaDirty = true;
    const prime = 8 + game.zone * 4;
    if (game.stats) { game.stats.zoneDmg = 0; game.stats.zoneStartTime = game.time; game.stats.cleanFlag = 0; game.stats.fastFlag = 0; }
    addCoins(prime);
    showToast("CARTE TERMINÉE · PRIME +" + prime + " ◎");
    game.bullets.length = 0;
    game.ebullets.length = 0;
    game.rings.length = 0;
    game.blasts.length = 0;
    game.beams.length = 0;
    game.hazards.length = 0;
    game.floaters.length = 0;
    // Nouvelle carte : nouveau thème, joueur replacé au centre, court répit.
    game.zone++;
    game.zoneClear = false;
    game.clearTimer = 0;
    p.x = MAP_W / 2;
    p.y = MAP_H / 2;
    p.invuln = Math.max(p.invuln, 1.2);
    // V2.3 : nouveaux obstacles, nouvelle mécanique de biome, bonus et rafales remis à zéro.
    game.obstacles = generateObstacles(game.zone, p.x, p.y);
    game.biomeTimer = 12;
    game.eventTimer = Math.max(14, 28 - game.zone);
    game.lastEvent = "";
    p.slow = 0;
    game.gale = 0;
    game.stormTime = 0;
    game.bonusKind = "";
    game.bonusTime = 0;
    showToast(World.biomeRules(game.zone).hint);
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
    if (!fromResume) {
      // V2.2 : défis de carte (sans dégâts, moins de 5 min).
      const st = game.stats;
      if (st) {
        if (st.zoneDmg <= 0) { st.cleanFlag = 1; meta.life.cleanZones++; }
        if (game.time - st.zoneStartTime <= 300) { st.fastFlag = 1; meta.life.fastZones++; }
        metaDirty = true;
      }
      checkMissions();
      saveMeta();
    }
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
      if (game.particles.length >= particleCap) break;
      const a = rand(0, TAU);
      const s = rand(speed * 0.3, speed);
      game.particles.push({
        x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s,
        life: rand(0.25, 0.6), max: 0.6, color, size: rand(1.5, 3.5),
      });
    }
  }

  // Dégâts de zone : explosion qui blesse tous les ennemis proches.
  function aoeExplode(x, y, radius, dmg, color, skip, silent, src) {
    const enemies = game.enemies;
    let touched = 0;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead || (skip && skip.indexOf(e) !== -1)) continue;
      const rr = radius + e.r;
      if (dist2(x, y, e.x, e.y) < rr * rr) { damageEnemy(e, dmg, x, y, false, src); touched++; }
    }
    // V2.3 : les explosions de zone abîment aussi les obstacles proches.
    const obs = game.obstacles;
    for (let i = 0; i < obs.length; i++) {
      const o = obs[i];
      if (o.hp <= 0) continue;
      const rr = radius + o.r * 0.7;
      if (dist2(x, y, o.x, o.y) < rr * rr) damageObstacle(o, dmg * 0.8, x, y, src);
    }
    game.rings.push({ x, y, maxR: radius, life: 0.26, max: 0.26, color: color || "#ffb02e" });
    burst(x, y, color || "#ffb02e", touched ? 8 : 4, 210);
    if (game.shake < 3) game.shake = 3;
    if (!silent) audio.sfx("explode");
    return touched;
  }

  function updateBeams(dt) {
    const bs = game.beams;
    if (!bs || !bs.length) return;
    for (let i = bs.length - 1; i >= 0; i--) {
      bs[i].life -= dt;
      if (bs[i].life <= 0) {
        bs[i] = bs[bs.length - 1];
        bs.pop();
      }
    }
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
      // V2.3 : les explosions en chaîne abîment aussi les obstacles.
      const obs = game.obstacles;
      for (let i = 0; i < obs.length; i++) {
        const o = obs[i];
        if (o.hp <= 0) continue;
        const rr = b.r + o.r * 0.7;
        if (dist2(b.x, b.y, o.x, o.y) < rr * rr) damageObstacle(o, b.dmg, b.x, b.y);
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
    // V2.3 : ralentissements du biome (sables mouvants, rafale de neige) et bonus de vitesse.
    const biomeSlow = (p.slow > 0 ? 0.65 : 1) * (game.gale > 0 ? 0.78 : 1) * (bonusActive("speed") ? 1.25 : 1);
    const spd = p.speed * (p.sap > 0 ? Math.min(1, 0.8 + 0.05 * fx.antidote) : 1) * (1 + fx.speed) * biomeSlow;
    p.x += dx * spd * dt;
    p.y += dy * spd * dt;
    // V2.3 : les obstacles bloquent le joueur (il glisse sur leur bord).
    if (game.obstacles.length) pushOutOfObstacles(p);
    // La carte est finie : le joueur reste dans ses limites.
    p.x = clamp(p.x, p.r + 6, MAP_W - p.r - 6);
    p.y = clamp(p.y, p.r + 6, MAP_H - p.r - 6);
    p.bob += dt * (p.moving ? 10 : 4);
    if (p.invuln > 0) p.invuln -= dt;
    if (p.slow > 0) p.slow = Math.max(0, p.slow - dt);
    if (p.sap > 0) p.sap = Math.max(0, p.sap - dt);
    if (p.surge > 0) p.surge = Math.max(0, p.surge - dt);
    // Régénération : rendement décroissant avec le niveau et les zones.
    if (p.regen > 0 && p.hp > 0) {
      const eff = p.regen / (1 + Math.max(0, game.level - 1) * 0.09 + game.zone * 0.35);
      p.hp = Math.min(p.maxHp, p.hp + eff * dt);
    }
    // V2.2 : Régénération permanente (compétence), sans rendement décroissant.
    if (fx.regen > 0 && p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + fx.regen * dt);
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

    // Recharge du bouclier après quelques secondes sans dégât.
    if (p.shieldMax > 0) {
      p.shieldTimer = (p.shieldTimer || 0) + dt;
      const delay = p.aegis ? 2.6 : 5;
      if (p.shield < p.shieldMax && p.shieldTimer >= delay) {
        p.shield = Math.min(p.shieldMax, p.shield + p.shieldMax * 0.4 * dt * (p.aegis ? 1.6 : 1));
      }
    }
    // Les armes tirent toutes seules.
    updateWeapons(dt);
  }

  // ---------- V2.0 : armes et évolutions ----------
  // V2.2 : les compétences permanentes s'ajoutent aux multiplicateurs de la partie.
  function sapFactor(p) {
    return p.sap > 0 ? Math.min(1, 0.8 + 0.05 * fx.antidote) : 1;
  }

  function dmgMulNow(p) {
    return (p.dmgMul || 1) * (p.rage && p.hp / p.maxHp < 0.4 ? 1.3 : 1) * (p.surge > 0 ? 1.25 : 1) * sapFactor(p) * (1 + fx.dmg);
  }

  function rateMulNow(p) {
    return (p.rateMul || 1) * (p.rage && p.hp / p.maxHp < 0.4 ? 1.3 : 1) * (p.surge > 0 ? 1.25 : 1) * (bonusActive("fury") ? 1.4 : 1) * sapFactor(p) * (1 + fx.rate);
  }

  function rollDamage(p, base) {
    const critChance = (p.crit || 0) + fx.crit;
    const crit = critChance > 0 && Math.random() < critChance;
    return { dmg: base * dmgMulNow(p) * (crit ? 2 : 1), crit };
  }

  function rangeMulNow(p) {
    return (p.rangeMul || 1) * (1 + fx.range);
  }

  function nearestEnemy(x, y, maxDist, skipList, from) {
    const enemies = game.enemies;
    let best = null, bd = maxDist * maxDist;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead || e === from) continue;
      if (skipList && skipList.indexOf(e) !== -1) continue;
      const d2 = dist2(x, y, e.x, e.y);
      if (d2 < bd) { bd = d2; best = e; }
    }
    return best;
  }

  function updateWeapons(dt) {
    const p = game.player;
    if (!p.weapons || !p.weapons.length) return;
    const rm = rateMulNow(p);
    for (let i = 0; i < p.weapons.length; i++) {
      const w = p.weapons[i];
      const def = WEAPONS[w.id];
      if (!def) continue;
      if (w.id === "flamer") { updateFlamer(p, w, def, dt, rm); continue; }
      w.timer -= dt * rm;
      // V3.0 : tolerance de virgule flottante (sinon un intervalle de 0,1 s pile
      // attendait une image de plus a 60 i/s : 0,1167 s au lieu de 0,100 s).
      if (w.timer > 1e-6) continue;
      if (w.timer < -0.3) w.timer = 0;
      w.timer += def.interval(w.level, p);
      fireWeapon(p, w, def);
    }
  }

  function fireWeapon(p, w, def) {
    if (w.id === "plasma") {
      p.muzzle = 0.07;
      audio.sfx(w.evo ? "laser" : "shoot");
      const n = weaponCount(w, p);
      const spread = n > 1 ? Math.min(0.9, 0.12 * (n - 1)) : 0;
      for (let i = 0; i < n; i++) {
        const off = n === 1 ? 0 : -spread / 2 + (spread * i) / (n - 1);
        const a = p.aim + off;
        game.bullets.push({
          kind: w.evo ? "nova" : "plasma",
          x: p.x + Math.cos(a) * (p.r + 6), y: p.y + Math.sin(a) * (p.r + 6),
          vx: Math.cos(a) * 740, vy: Math.sin(a) * 740,
          r: w.evo ? 6.5 : 4.5, dmg: def.dmg(w.level) * (w.evo ? 1.35 : 1),
          life: def.range(w.level) * rangeMulNow(p) / 740,
          pierce: w.evo ? 3 : 0, hits: w.evo ? [] : null,
          src: "plasma",
          color: w.evo ? "#ffb5ff" : "#7df9ff",
        });
      }
    } else if (w.id === "laser") {
      p.muzzle = 0.08;
      audio.sfx("laser");
      const range = def.range(w.level) * rangeMulNow(p);
      const width = w.evo ? 8 : 5.5;
      const angles = w.evo ? [p.aim - 0.24, p.aim, p.aim + 0.24] : [p.aim];
      for (let i = 0; i < angles.length; i++) {
        const a = angles[i];
        const x2 = p.x + Math.cos(a) * range, y2 = p.y + Math.sin(a) * range;
        game.beams.push({ x1: p.x, y1: p.y, x2, y2, life: 0.18, max: 0.18, color: "#ff4de1", width: width });
        lineHit(p, def.dmg(w.level) * (w.evo ? 1.15 : 1), p.x, p.y, x2, y2, width);
      }
      if (game.shake < 2.5) game.shake = 2.5;
    } else if (w.id === "missiles") {
      p.muzzle = 0.07;
      audio.sfx("missile");
      const n = weaponCount(w, p);
      for (let i = 0; i < n; i++) {
        const off = n === 1 ? 0 : (i - (n - 1) / 2) * 0.36;
        const a = p.aim + off;
        game.bullets.push({
          kind: "missile",
          x: p.x + Math.cos(a) * (p.r + 4), y: p.y + Math.sin(a) * (p.r + 4),
          vx: Math.cos(a) * 230, vy: Math.sin(a) * 230,
          r: 5, dmg: def.dmg(w.level) * (w.evo ? 1.2 : 1), life: 3.0 * rangeMulNow(p),
          splash: def.splash * (1 + 0.15 * p.aoe) * (w.evo ? 1.35 : 1),
          target: null, retarget: 0, trail: 0, src: "missiles", color: "#ffc24a",
        });
      }
    } else if (w.id === "chain") {
      p.muzzle = 0.06;
      audio.sfx("chain");
      const range = def.range(w.level) * rangeMulNow(p);
      let jumps = w.evo ? 6 + w.level : def.jumps(w.level);
      const hit = [];
      let sx = p.x, sy = p.y;
      let cur = nearestEnemy(sx, sy, range, hit, null);
      const baseDmg = def.dmg(w.level) * (w.evo ? 1.3 : 1);
      while (cur && jumps-- > 0) {
        hit.push(cur);
        game.beams.push({ pts: arcPoints(sx, sy, cur.x, cur.y), life: 0.16, max: 0.16, color: "#8ff3ff", width: w.evo ? 4 : 3 });
        const roll = rollDamage(p, baseDmg);
        damageEnemy(cur, roll.dmg, sx, sy, roll.crit, "chain");
        if (w.evo && !cur.dead) cur.stun = Math.max(cur.stun || 0, 0.25);
        sx = cur.x; sy = cur.y;
        cur = nearestEnemy(sx, sy, 190 + w.level * 12, hit, cur);
      }
    }
  }

  // Rayon laser : blesse tous les ennemis alignés sur le segment.
  function lineHit(p, baseDmg, x1, y1, x2, y2, width) {
    const enemies = game.enemies;
    const dx = x2 - x1, dy = y2 - y1;
    const len2 = dx * dx + dy * dy || 1;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead) continue;
      const t = clamp(((e.x - x1) * dx + (e.y - y1) * dy) / len2, 0, 1);
      const px = x1 + dx * t, py = y1 + dy * t;
      const rr = e.r + width;
      const ex = e.x - px, ey = e.y - py;
      if (ex * ex + ey * ey <= rr * rr) {
        const roll = rollDamage(p, baseDmg);
        damageEnemy(e, roll.dmg, px, py, roll.crit, "laser");
      }
    }
    // V2.3 : le laser brise aussi les obstacles qu'il traverse.
    const obs = game.obstacles;
    for (let i = 0; i < obs.length; i++) {
      const o = obs[i];
      if (o.hp <= 0) continue;
      const t = clamp(((o.x - x1) * dx + (o.y - y1) * dy) / len2, 0, 1);
      const ox = x1 + dx * t - o.x, oy = y1 + dy * t - o.y;
      const rr = o.r * 0.85 + width;
      if (ox * ox + oy * oy <= rr * rr) damageObstacle(o, baseDmg * 0.6 * dmgMulNow(p), o.x, o.y, "laser");
    }
  }

  function arcPoints(x1, y1, x2, y2) {
    const pts = [{ x: x1, y: y1 }];
    const dx = x2 - x1, dy = y2 - y1;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len, ny = dx / len;
    for (let i = 1; i < 5; i++) {
      const t = i / 5;
      const off = rand(-1, 1) * Math.min(26, len * 0.14);
      pts.push({ x: x1 + dx * t + nx * off, y: y1 + dy * t + ny * off });
    }
    pts.push({ x: x2, y: y2 });
    return pts;
  }

  // Lance-flammes : cône continu, brûlure avec l'évolution Inferno.
  function updateFlamer(p, w, def, dt, rm) {
    const cone = def.cone(w.level) * (w.evo ? 1.28 : 1);
    const range = def.range(w.level) * rangeMulNow(p) * (w.evo ? 1.2 : 1);
    w.visual = (w.visual || 0) - dt;
    if (w.visual <= 0) {
      w.visual = 0.03;
      p.muzzle = 0.06;
      for (let i = 0; i < 2; i++) {
        if (game.particles.length >= particleCap) break;
        const a = p.aim + rand(-cone, cone);
        const reach = rand(range * 0.45, range);
        const life = rand(0.2, 0.38);
        game.particles.push({
          x: p.x + Math.cos(a) * (p.r + 4), y: p.y + Math.sin(a) * (p.r + 4),
          vx: Math.cos(a) * reach / life, vy: Math.sin(a) * reach / life,
          life, max: life, color: i === 0 ? "#ff8a2a" : "#ffd24a", size: rand(4, 7.5), hot: 1,
        });
      }
      audio.sfx("flame");
    }
    w.tick = (w.tick || 0) - dt * rm;
    // V3.0 : meme tolerance que les autres armes (0,1 s = 6 images a 60 i/s, pas 7).
    if (w.tick > 1e-6) return;
    w.tick = def.interval(w.level, p);
    const enemies = game.enemies;
    const cosCone = Math.cos(cone);
    const aimX = Math.cos(p.aim), aimY = Math.sin(p.aim);
    const baseDmg = def.dmg(w.level) * (w.evo ? 1.25 : 1);
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead) continue;
      const dx = e.x - p.x, dy = e.y - p.y;
      const rr = range + e.r;
      const d2 = dx * dx + dy * dy;
      if (d2 > rr * rr) continue;
      const d = Math.sqrt(d2) || 1;
      const dot = (dx / d) * aimX + (dy / d) * aimY;
      if (dot < cosCone && d > e.r + p.r + 6) continue;
      const roll = rollDamage(p, baseDmg);
      damageEnemy(e, roll.dmg, p.x, p.y, roll.crit, "flamer");
      if (w.evo && !e.dead) {
        e.burn = Math.max(e.burn || 0, 1.2);
        e.burnDps = Math.max(e.burnDps || 0, baseDmg * 0.55 * dmgMulNow(p));
        e.burnSrc = "flamer";
      }
    }
    // V2.3 : le lance-flammes brûle aussi les obstacles dans son cône.
    const obs2 = game.obstacles;
    for (let i = 0; i < obs2.length; i++) {
      const o = obs2[i];
      if (o.hp <= 0) continue;
      const dx = o.x - p.x, dy = o.y - p.y;
      const rr = range + o.r;
      const d2 = dx * dx + dy * dy;
      if (d2 > rr * rr) continue;
      const d = Math.sqrt(d2) || 1;
      if ((dx / d) * aimX + (dy / d) * aimY < cosCone && d > o.r + p.r + 6) continue;
      damageObstacle(o, baseDmg * 0.5 * dmgMulNow(p), o.x, o.y, "flamer");
    }
  }

  function updateMissile(b, dt, enemies) {
    b.retarget = (b.retarget || 0) - dt;
    if (b.retarget <= 0 || !b.target || b.target.dead) {
      b.retarget = 0.12;
      let best = null, bd = 540 * 540;
      for (let i = 0; i < enemies.length; i++) {
        const e = enemies[i];
        if (e.dead) continue;
        const d2 = dist2(b.x, b.y, e.x, e.y);
        if (d2 < bd) { bd = d2; best = e; }
      }
      b.target = best;
    }
    let speed = Math.hypot(b.vx, b.vy);
    speed = Math.min(560, speed + 560 * dt);
    let ang = Math.atan2(b.vy, b.vx);
    if (b.target) {
      const want = Math.atan2(b.target.y - b.y, b.target.x - b.x);
      let diff = want - ang;
      while (diff > Math.PI) diff -= TAU;
      while (diff < -Math.PI) diff += TAU;
      const turn = 5.4 * dt;
      ang += clamp(diff, -turn, turn);
    }
    b.vx = Math.cos(ang) * speed;
    b.vy = Math.sin(ang) * speed;
    b.trail = (b.trail || 0) - dt;
    if (b.trail <= 0 && game.particles.length < particleCap - 4) {
      b.trail = 0.035;
      game.particles.push({ x: b.x, y: b.y, vx: rand(-18, 18), vy: rand(-18, 18), life: 0.2, max: 0.2, color: "#ff9a3a", size: 3.2, hot: 1 });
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
          kind: "cannon",
          x: cx + Math.cos(ang) * 10,
          y: cy + Math.sin(ang) * 10,
          vx: Math.cos(ang) * 580,
          vy: Math.sin(ang) * 580,
          // V3.0 : dégâts de base seulement ; rollDamage applique les multiplicateurs une seule fois.
          r: 3.6, dmg: Math.max(1, 2.2 + 0.3 * game.level), life: 0.62, cannon: true, src: "cannon",
          color: "#ffd166",
        });
        audio.sfx("cannon");
        burst(cx + Math.cos(ang) * 11, cy + Math.sin(ang) * 11, "#bfefff", 2, 60);
      }
    }
  }

  function damageEnemy(e, amount, fromX, fromY, crit, src) {
    const alreadyFlash = e.flash > 0;
    // V2.2 : Brise-boss (+6 % par rang contre élites et boss) et suivi des dégâts d'arme.
    if (fx.bossDmg > 0 && (e.boss || e.elite)) amount *= 1 + fx.bossDmg;
    // V2.5 : protégé par un Porteur proche, l'ennemi subit 40 % de dégâts en moins.
    if (e.warded) amount *= 0.6;
    // V2.4 : dégâts réellement infligés (hors surplus qui dépasse les PV de la cible),
    // et répartition par arme pour l'écran de fin de partie.
    if (game.stats) {
      const eff = Math.max(0, Math.min(amount, Math.max(0, e.hp)));
      game.stats.dmgDealt += eff;
      if (src && game.stats.weaponDmg[src] !== undefined) game.stats.weaponDmg[src] += eff;
    }
    if (src && meta.life.weaponDmg[src] !== undefined) {
      meta.life.weaponDmg[src] += amount;
      metaDirty = true;
    }
    e.hp -= amount;
    e.flash = 0.12;
    const kb = e.boss ? 5 : crit ? 34 : 24;
    const dx = e.x - fromX, dy = e.y - fromY;
    if (dx || dy) {
      const d = Math.hypot(dx, dy) || 1;
      e.kbX += (dx / d) * kb;
      e.kbY += (dy / d) * kb;
    }
    // Chiffres de dégâts : un seul par ennemi toutes les ~0,12 s pour rester lisible.
    if ((!alreadyFlash || crit) && game.floaters.length < 40) {
      game.floaters.push({
        x: e.x + rand(-10, 10), y: e.y - e.r - 4,
        text: String(Math.max(1, Math.round(amount))) + (crit ? "!" : ""),
        life: crit ? 0.65 : 0.5, max: crit ? 0.65 : 0.5, kind: crit ? "crit" : "dmg",
      });
    }
    if (e.hp <= 0) killEnemy(e);
  }

  function killEnemy(e) {
    if (e.dead) return;
    e.dead = true;
    game.kills++;
    noteRunKill(e);
    const owner = game.player;
    // Détonateur : explose en mourant (ou à la fin de sa mèche) et blesse autour de lui.
    if (e.type === "explosive" && !e.exploded) {
      e.exploded = true;
      const radius = 84 + (e.elite ? 16 : 0);
      burst(e.x, e.y, "#ff8a3a", 18, 280);
      burst(e.x, e.y, "#ffe27a", 8, 190);
      game.rings.push({ x: e.x, y: e.y, maxR: radius, life: 0.32, max: 0.32, color: "#ff7a2a" });
      if (game.shake < 6) game.shake = 6;
      audio.sfx("explode");
      const list = game.enemies;
      const blastDmg = Math.max(4, e.dmg * 1.2);
      for (let j = 0; j < list.length; j++) {
        const o = list[j];
        if (o === e || o.dead) continue;
        const rr = radius + o.r;
        if (dist2(e.x, e.y, o.x, o.y) < rr * rr) damageEnemy(o, o.boss ? 0 : Math.max(4, o.maxHp * 0.15), e.x, e.y);
      }
      const pl = game.player;
      if (pl && pl.hp > 0 && dist2(e.x, e.y, pl.x, pl.y) < (radius + pl.r * 0.4) * (radius + pl.r * 0.4)) {
        if (hurtPlayer(blastDmg)) return;
      }
    }
    // Bombe de mort : l'ennemi explose et blesse ses voisins (chaîne gérée dans updateBlasts).
    if (owner.bomb > 0) {
      game.blasts.push({ x: e.x, y: e.y, r: (54 + owner.bomb * 10) * (1 + 0.1 * owner.aoe), dmg: (5 + owner.bomb * 5) * dmgMulNow(owner) });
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
      const bname = e.bossName || (big ? "GROS BOSS" : "MINI-BOSS");
      bossHeal = Math.round((big ? 28 : 14) * (1 + fx.bossHeal));
      bossCoins = big ? 14 + Math.min(10, game.zone * 2) : 6 + Math.min(6, game.zone);
      owner.surge = Math.max(owner.surge || 0, (big ? 20 : 10) * (1 + fx.surge));
      spawnCoins(e.x, e.y, bossCoins);
      game.shake = big ? 18 : 10;
      game.flash = big ? 0.5 : 0.3;
      burst(e.x, e.y, e.color, big ? 50 : 28, big ? 420 : 300);
      audio.sfx("bossdown");
      // Récompense : le boss rend de la vie, des pièces et la surcharge (+25% dégâts et cadence).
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
        showBanner(bname + " VAINCU ! SURCHARGE +25% · TERMINEZ LES ENNEMIS", "good");
      } else {
        showBanner(bname + " VAINCU ! +" + bossHeal + " VIE · +" + bossCoins + " ◎ · SURCHARGE", "good");
      }
    } else {
      if (e.type === "splitter" && !e.small && !game.zoneClear) spawnSplitter(e);
      // V2.5 : l'Éclateur projette des éclats dans toutes les directions en mourant.
      if (e.type === "burst" && !game.zoneClear) {
        const n = e.elite ? 10 : 7;
        const sp = 165;
        const off = rand(0, TAU);
        for (let k = 0; k < n; k++) {
          const a = off + (k / n) * TAU;
          game.ebullets.push({
            x: e.x + Math.cos(a) * (e.r + 2), y: e.y + Math.sin(a) * (e.r + 2),
            vx: Math.cos(a) * sp, vy: Math.sin(a) * sp,
            r: 5, dmg: Math.max(2, Math.round(e.dmg * 0.5)), life: 2.0, wob: rand(0, TAU), kind: "burst",
          });
        }
        game.rings.push({ x: e.x, y: e.y, maxR: 70, life: 0.28, max: 0.28, color: "#ff5fd2" });
        audio.sfx("fuse");
      }
      burst(e.x, e.y, e.color, 7, 180);
      audio.sfx("kill");
      // Pièces : les ennemis ordinaires en laissent tomber de temps en temps.
      if (e.tutorial) {
        spawnCoins(e.x, e.y, 2);
      } else {
        const chance = e.elite ? 1 : ({ basic: 0.12, fast: 0.1, tank: 0.3, shooter: 0.25, splitter: 0.2, explosive: 0.22, parasite: 0.2, summoner: 0.5, sniper: 0.35, warden: 0.45, charger: 0.3, burst: 0.28 }[e.type] || 0.1);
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
        (e.bossName || "BOSS") + " VAINCU ! +" + bossHeal + " VIE · +" + bossCoins + " ◎ · SURCHARGE — " + el.levelupSub.textContent;
      // La sauvegarde de l'écran de niveau garde aussi ce sous-titre (sinon il serait perdu à la reprise).
      saveRun("levelup", levelupExtra());
    }
    checkMissions();
  }

  function updateBullets(dt) {
    const bullets = game.bullets;
    const enemies = game.enemies;
    const p = game.player;
    for (let i = bullets.length - 1; i >= 0; i--) {
      const b = bullets[i];
      const bx0 = b.x, by0 = b.y;
      if (b.kind === "missile") updateMissile(b, dt, enemies);
      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.life -= dt;
      let remove = b.life <= 0;
      // V2.3 : les projectiles du joueur brisent les obstacles de la carte.
      if (!remove && game.obstacles.length) {
        const o = bulletObstacle(b, bx0, by0);
        if (o) {
          const roll = rollDamage(p, b.dmg);
          if (b.kind === "missile") {
            aoeExplode(b.x, b.y, b.splash || 60, roll.dmg, "#ffc24a", [], false, b.src);
          } else {
            damageObstacle(o, roll.dmg, b.x, b.y, b.src);
            if (b.kind === "plasma" || b.kind === "cannon") {
              if (b.kind === "plasma" && p.aoe > 0) aoeExplode(b.x, b.y, 50 * (1 + 0.16 * p.aoe), b.dmg * (0.4 + 0.1 * p.aoe) * dmgMulNow(p), "#ffb02e", [], true, b.src);
              burst(b.x, b.y, b.color || COLORS.bullet, 3, 130);
            }
          }
          remove = true;
        }
      }
      if (!remove) {
        if (b.kind === "plasma" || b.kind === "cannon") {
          // Ces projectiles blessent tous les ennemis traversés dans l'image, puis disparaissent.
          let direct = null;
          for (let j = 0; j < enemies.length; j++) {
            const e = enemies[j];
            if (e.dead) continue;
            const rr = e.r + b.r;
            if (segDist2(bx0, by0, b.x, b.y, e.x, e.y) < rr * rr) {
              const roll = rollDamage(p, b.dmg);
              damageEnemy(e, roll.dmg, b.x, b.y, roll.crit, b.src);
              audio.sfx("hit");
              if (!direct) direct = [];
              direct.push(e);
            }
          }
          if (direct) {
            if (b.kind === "plasma" && p.aoe > 0) {
              aoeExplode(b.x, b.y, 50 * (1 + 0.16 * p.aoe), b.dmg * (0.4 + 0.1 * p.aoe) * dmgMulNow(p), "#ffb02e", direct, true, b.src);
            }
            burst(b.x, b.y, b.color || COLORS.bullet, 3, 130);
            remove = true;
          }
        } else if (b.kind === "nova") {
          // Plasma Nova : traverse plusieurs ennemis et explose à chaque impact.
          for (let j = 0; j < enemies.length; j++) {
            const e = enemies[j];
            if (e.dead || (b.hits && b.hits.indexOf(e) !== -1)) continue;
            const rr = e.r + b.r;
            if (segDist2(bx0, by0, b.x, b.y, e.x, e.y) < rr * rr) {
              const roll = rollDamage(p, b.dmg);
              damageEnemy(e, roll.dmg, b.x, b.y, roll.crit, b.src);
              audio.sfx("hit");
              if (b.hits) b.hits.push(e);
              aoeExplode(b.x, b.y, 54 * (1 + 0.16 * p.aoe), roll.dmg * 0.5, "#ffb5ff", [e], true, b.src);
              if (b.pierce-- <= 0) { remove = true; break; }
            }
          }
        } else if (b.kind === "missile") {
          for (let j = 0; j < enemies.length; j++) {
            const e = enemies[j];
            if (e.dead) continue;
            const rr = e.r + b.r + 2;
            if (dist2(b.x, b.y, e.x, e.y) < rr * rr) {
              const roll = rollDamage(p, b.dmg);
              aoeExplode(b.x, b.y, b.splash || 60, roll.dmg, "#ffc24a", [], false, b.src);
              remove = true;
              break;
            }
          }
        }
      }
      if (remove) {
        bullets[i] = bullets[bullets.length - 1];
        bullets.pop();
      }
    }
  }

  function applySap(p) {
    p.sap = Math.max(p.sap || 0, 4);
    if (game.floaters.length < 40) {
      game.floaters.push({ x: p.x + rand(-10, 10), y: p.y - p.r - 14, text: "AFFAIBLI !", life: 0.9, max: 0.9, kind: "debuff" });
    }
    audio.sfx("sap");
  }

  // V3.0 : la mèche arrivée à zéro passe par killEnemy, qui déclenche VRAIMENT l'explosion
  // (dégâts de zone, cercle, secousse). Avant, « exploded » était posé trop tôt et la
  // détonation à la fin de la mèche ne blessait personne.
  function explodeEnemy(e, p) {
    if (e.dead || e.exploded) return;
    e.fuse = 0;
    e.hp = 0;
    killEnemy(e);
  }

  function hurtPlayer(dmg) {
    const p = game.player;
    if (p.invuln > 0) return false;
    // V2.2 : Esquive (chance d'ignorer complètement un coup).
    if (fx.dodge > 0 && Math.random() < fx.dodge) {
      p.invuln = 0.3;
      if (game.stats) game.stats.dodges++;
      if (game.floaters.length < 40) {
        game.floaters.push({ x: p.x + rand(-8, 8), y: p.y - p.r - 14, text: "ESQUIVE", life: 0.7, max: 0.7, kind: "dodge" });
      }
      return false;
    }
    // V2.2 : Blindage (-3 % de dégâts subis par rang depuis la V2.4).
    if (fx.armor > 0) dmg *= 1 - fx.armor;
    p.shieldTimer = 0;
    // Le bouclier absorbe les dégâts avant la vie.
    if (p.shield > 0) {
      const absorbed = Math.min(p.shield, dmg);
      p.shield -= absorbed;
      dmg -= absorbed;
      burst(p.x, p.y, "#7df9ff", 8, 180);
      if (dmg <= 0) {
        p.invuln = 0.35;
        game.shake = Math.max(game.shake, 4);
        game.flash = Math.max(game.flash, 0.15);
        audio.sfx("shield");
        return false;
      }
    }
    p.hp -= dmg;
    if (game.stats) { game.stats.zoneDmg += dmg; game.stats.dmgTaken += dmg; }
    p.invuln = 0.75 + fx.invuln;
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
        burst(b.x, b.y, b.kind === "sniper" ? "#ff7d92" : b.kind === "burst" ? "#ff8fe0" : "#c8ff4a", 6, 140);
        if (hurtPlayer(b.dmg)) return;
        list[i] = list[list.length - 1];
        list.pop();
      }
    }
  }

  const sepGrid = new Map(); // V3.0 : grille de séparation réutilisée à chaque image

  function updateEnemies(dt) {
    const p = game.player;
    const enemies = game.enemies;
    const sepRadius = 34;
    const sep2 = sepRadius * sepRadius;

    // V2.5 : aura des Porteurs — les ennemis proches (hors boss) subissent 40 % de dégâts en moins.
    const wardAura = [];
    let hasWarden = false;
    for (let i = 0; i < enemies.length; i++) {
      const w = enemies[i];
      if (!w.dead && w.type === "warden") { wardAura.push(w); hasWarden = true; }
    }
    for (let i = 0; i < enemies.length; i++) {
      const o = enemies[i];
      if (!o.dead) o.warded = false;
    }
    if (hasWarden) {
      for (let i = 0; i < enemies.length; i++) {
        const o = enemies[i];
        if (o.dead || o.boss || o.type === "warden") continue;
        for (let j = 0; j < wardAura.length; j++) {
          const w = wardAura[j];
          const ddx = o.x - w.x, ddy = o.y - w.y;
          const wr = 170 + o.r;
          if (ddx * ddx + ddy * ddy < wr * wr) { o.warded = true; break; }
        }
      }
    }

    // Grille spatiale : la séparation ne compare qu'aux voisins proches.
    // V3.0 : grille et seaux réutilisés d'une image à l'autre (moins d'allocations, moins de GC).
    const cell = sepRadius;
    for (const bucket of sepGrid.values()) bucket.length = 0;
    const grid = sepGrid;
    for (let i = 0; i < enemies.length; i++) {
      const e = enemies[i];
      if (e.dead) continue;
      const key = ((Math.floor(e.x / cell) + 32768) << 16) | (Math.floor(e.y / cell) + 32768);
      let bucket = grid.get(key);
      if (!bucket) { bucket = []; grid.set(key, bucket); }
      bucket.push(i);
    }

    for (let i = 0; i < enemies.length; i++) {
      // V3.0 : si un niveau vient d'être gagné (ou le joueur vaincu) pendant la boucle,
      // les ennemis restants ne doivent pas continuer à frapper derrière l'écran de choix.
      if (state !== "playing") break;
      const e = enemies[i];
      if (e.dead) continue;
      // Brûlure (évolution Inferno) : dégâts réguliers sans recul.
      if (e.burn > 0) {
        e.burn -= dt;
        if (e.burnDps > 0) damageEnemy(e, e.burnDps * dt, e.x, e.y, false, e.burnSrc);
        if (e.dead) {
          if (state !== "playing") break;
          continue;
        }
        if (e.burn <= 0) { e.burn = 0; e.burnDps = 0; }
      }
      const dx = p.x - e.x, dy = p.y - e.y;
      const d = Math.hypot(dx, dy) || 1;

      // Poursuite
      let vx = (dx / d) * e.speed;
      let vy = (dy / d) * e.speed;
      if (e.stun > 0) {
        e.stun -= dt;
        if (e.boss) e.stun = 0;
        else { vx *= 0.05; vy *= 0.05; }
      }

      // Événement « CHARGE » : les Dardeurs foncent plus vite pendant quelques secondes.
      if (e.chargeTime > 0) {
        e.chargeTime -= dt;
        vx *= 1.85;
        vy *= 1.85;
      }

      // Boss à phases (V2.1) : nouvelles attaques, zones dangereuses, vitesse accrue.
      if (e.boss && !game.zoneClear) {
        const ratio = e.hp / e.maxHp;
        const wantPhase = e.bossPhases === 3 ? (ratio > 0.65 ? 1 : ratio > 0.3 ? 2 : 3) : (ratio > 0.5 ? 1 : 2);
        if (wantPhase > (e.bossPhase || 1)) {
          e.bossPhase = wantPhase;
          e.specialTimer = Math.min(e.specialTimer || 2, 1.2);
          e.specialWindup = 0;
          e.dashTime = 0;
          e.spiralTime = 0;
          e.flash = 0.3;
          game.rings.push({ x: e.x, y: e.y, maxR: e.r * 4.2, life: 0.5, max: 0.5, color: e.color });
          burst(e.x, e.y, e.color, 18, 260);
          audio.sfx("phase");
          showBanner((e.bossName || "BOSS") + " · PHASE " + e.bossPhase + " !", "boss");
        }
        const phase = e.bossPhase || 1;
        if (e.specialWindup > 0) {
          e.specialWindup -= dt;
          if (e.specialWindup <= 0) bossCastSpecial(e, p);
        } else {
          e.specialTimer = (e.specialTimer === undefined ? 3.4 : e.specialTimer) - dt;
          if (e.specialTimer <= 0) {
            const base = e.bossKind === "big" ? 3.6 : 4.4;
            e.specialTimer = Math.max(1.5, base - 0.45 * phase);
            e.specialAttack = bossPickAttack(e);
            e.specialWindup = e.specialAttack === "dash" ? 0.75 : 0.6;
            e.flash = 0.2;
          }
        }
        if (e.spiralTime > 0) {
          e.spiralTime -= dt;
          vx *= 0.25;
          vy *= 0.25;
          e.spiralTick -= dt;
          if (e.spiralTick <= 0) {
            e.spiralTick = 0.085;
            e.spiralAngle += 0.42;
            for (let k = 0; k < 2; k++) {
              const a = e.spiralAngle + k * Math.PI;
              game.ebullets.push({
                x: e.x + Math.cos(a) * (e.r + 4), y: e.y + Math.sin(a) * (e.r + 4),
                vx: Math.cos(a) * 175, vy: Math.sin(a) * 175,
                r: 5.5, dmg: Math.max(3, Math.round(e.dmg * 0.4)), life: 4.0, wob: rand(0, TAU), boss: true,
              });
            }
          }
        } else if (e.dashTime > 0) {
          e.dashTime -= dt;
          const dk = (e.bossKind === "big" ? 3.4 : 2.9) + 0.25 * phase;
          vx = e.dashVX * e.speed * dk;
          vy = e.dashVY * e.speed * dk;
        } else if (e.specialWindup > 0) {
          vx *= e.specialAttack === "dash" ? 0.08 : 0.15;
          vy *= e.specialAttack === "dash" ? 0.08 : 0.15;
        }
        // Dernière phase : le boss s'enrage et se déplace un peu plus vite.
        if (phase >= (e.bossPhases || 2)) { vx *= 1.18; vy *= 1.18; }
      }

      // Détonateur : s'approche, s'arrête, clignote puis explose (cercle rouge au sol).
      if (e.type === "explosive") {
        if (e.fuse > 0) {
          e.fuse -= dt;
          if (e.fuse <= 0) { explodeEnemy(e, p); continue; }
          vx *= 0.15; vy *= 0.15;
        } else if (d < e.r + p.r + 56) {
          e.fuse = 0.6;
          audio.sfx("fuse");
        }
      }

      // Parasite : bonds périodiques vers le joueur.
      if (e.type === "parasite") {
        e.lungeTimer = (e.lungeTimer === undefined ? 2.4 : e.lungeTimer) - dt;
        if (e.lungeTimer <= 0) {
          e.lungeTimer = rand(2.6, 3.8);
          e.lunge = 0.45;
          e.flash = 0.15;
        }
        if (e.lunge > 0) {
          e.lunge -= dt;
          vx *= 1.9;
          vy *= 1.9;
        }
      }

      // Invocateur : reste à distance, prépare son sort puis appelle des sbires.
      if (e.type === "summoner" && !game.zoneClear) {
        if (d < 240) { vx = -vx; vy = -vy; }
        else if (d < 360) {
          const sdir = Math.sin(e.wob * 0.4) >= 0 ? 1 : -1;
          vx = (-dy / d) * e.speed * 0.6 * sdir;
          vy = (dx / d) * e.speed * 0.6 * sdir;
        }
        if (e.casting > 0) {
          e.casting -= dt;
          vx *= 0.1; vy *= 0.1;
          if (e.casting <= 0) {
            e.castTimer = rand(4.6, 6.0);
            const cnt = 2 + (game.level >= 20 ? 1 : 0);
            for (let k = 0; k < cnt; k++) {
              if (game.enemies.length >= MAX_ENEMIES - 2) break;
              const a = (k / cnt) * TAU + rand(-0.5, 0.5);
              const mx = clamp(e.x + Math.cos(a) * (e.r + 26), 30, MAP_W - 30);
              const my = clamp(e.y + Math.sin(a) * (e.r + 26), 30, MAP_H - 30);
              const mob = spawnEnemyAt(Math.random() < 0.5 ? "fast" : "basic", mx, my, { noElite: true });
              if (mob) mob.xp = 1;
            }
            game.rings.push({ x: e.x, y: e.y, maxR: e.r * 2.6, life: 0.3, max: 0.3, color: "#4ad7ff" });
            audio.sfx("summon");
          }
        } else {
          e.castTimer = (e.castTimer === undefined ? 2.6 : e.castTimer) - dt;
          if (e.castTimer <= 0) {
            e.casting = 0.75;
            e.flash = 0.2;
          }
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

      // V2.5 : ŒIL — garde ses distances, verrouille sa cible puis tire un projectile rapide.
      if (e.type === "sniper" && !game.zoneClear) {
        if (d < 290) { vx = -vx; vy = -vy; }
        else if (d <= 560) { vx *= 0.35; vy *= 0.35; }
        if (e.aimTime > 0) {
          e.aimTime -= dt;
          vx *= 0.1; vy *= 0.1;
          if (e.aimTime <= 0) {
            e.aimTime = 0;
            const a = e.aimAng;
            game.ebullets.push({
              x: e.x + Math.cos(a) * (e.r + 6), y: e.y + Math.sin(a) * (e.r + 6),
              vx: Math.cos(a) * 470, vy: Math.sin(a) * 470,
              r: 4.5, dmg: Math.max(3, Math.round(e.dmg * 0.9)), life: 2.4, wob: rand(0, TAU), kind: "sniper",
            });
            audio.sfx("shoot");
          }
        } else {
          e.shootTimer -= dt;
          if (e.shootTimer <= 0) {
            e.shootTimer = rand(2.9, 3.9);
            if (d < 640) {
              e.aimAng = Math.atan2(dy, dx);
              e.aimTime = 0.95;
              e.flash = 0.15;
              audio.sfx("click");
            }
          }
        }
      }

      // V2.5 : BÉLIER — s'immobilise, vise, puis charge en ligne droite.
      if (e.type === "charger" && !game.zoneClear) {
        if (e.windup > 0) {
          e.windup -= dt;
          vx *= 0.06; vy *= 0.06;
          if (e.windup <= 0) {
            e.dashTime = 0.55;
            e.dashVX = e.lockDX; e.dashVY = e.lockDY;
            e.flash = 0.2;
            audio.sfx("fuse");
          }
        } else if (e.dashTime > 0) {
          e.dashTime -= dt;
          const dk = 3.2;
          vx = e.dashVX * e.speed * dk;
          vy = e.dashVY * e.speed * dk;
        } else {
          e.chargeCd = (e.chargeCd === undefined ? rand(1.8, 3.0) : e.chargeCd) - dt;
          if (e.chargeCd <= 0 && d < 480) {
            e.chargeCd = rand(3.0, 4.0);
            e.lockDX = dx / d; e.lockDY = dy / d;
            e.windup = 0.72;
            e.flash = 0.2;
            audio.sfx("click");
          }
        }
      }

      // V2.5 : PORTEUR — reste un peu en retrait pour couvrir les autres ennemis.
      if (e.type === "warden" && !game.zoneClear) {
        if (d < 150) { vx *= -0.5; vy *= -0.5; }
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
            if (o.dead) continue;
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
      // V2.3 : les obstacles bloquent aussi les ennemis (sauf un boss en pleine ruée).
      if (game.obstacles.length && !(e.boss && e.dashTime > 0)) {
        pushOutOfObstacles(e);
        e.x = clamp(e.x, e.r + 4, MAP_W - e.r - 4);
        e.y = clamp(e.y, e.r + 4, MAP_H - e.r - 4);
      }

      // Contact avec le joueur
      const rr = e.r + p.r;
      if (d < rr) {
        const wasInvuln = p.invuln > 0;
        if (hurtPlayer(e.dmg)) return;
        if (!wasInvuln && e.type === "parasite") applySap(p);
        // Épines : l'ennemi qui touche le joueur reçoit des dégâts en retour.
        // V2.4 : les épines montent avec le niveau (6 dégâts par rang, +8 % par niveau).
        if (!wasInvuln && p.thorns > 0 && !e.dead) damageEnemy(e, p.thorns * (1 + 0.08 * (game.level - 1)), p.x, p.y);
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

  // ---------- V2.3 : obstacles destructibles de la carte ----------
  // Génère les obstacles d'une carte : jamais près du joueur ni collés entre eux.
  function generateObstacles(zone, px, py) {
    const z = ((zone % Biomes.count) + Biomes.count) % Biomes.count;
    const def = World.obstacleFor(z);
    const list = [];
    const count = 15;
    const hpBase = Math.round(def.hp * (1 + z * 0.28));
    let guard = 0;
    while (list.length < count && guard++ < 500) {
      const x = rand(70, MAP_W - 70), y = rand(70, MAP_H - 70);
      if ((x - px) * (x - px) + (y - py) * (y - py) < 210 * 210) continue;
      let ok = true;
      for (let i = 0; i < list.length; i++) {
        const dx = x - list[i].x, dy = y - list[i].y;
        if (dx * dx + dy * dy < 150 * 150) { ok = false; break; }
      }
      if (!ok) continue;
      list.push({ type: def.id, x, y, r: def.r, hp: hpBase, maxHp: hpBase, v: rand(0, TAU), flash: 0 });
    }
    return list;
  }

  // Repousse une entité (joueur ou ennemi) hors des obstacles, en glissant sur leur bord.
  function pushOutOfObstacles(ent) {
    const list = game.obstacles;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      if (o.hp <= 0) continue;
      const rr = o.r + ent.r * 0.86;
      const dx = ent.x - o.x, dy = ent.y - o.y;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr) continue;
      const d = Math.sqrt(d2);
      const push = rr - d;
      // Entité exactement au centre (apparition) : direction de repli arbitraire mais stable.
      if (d < 0.01) { ent.x += push; continue; }
      ent.x += (dx / d) * push;
      ent.y += (dy / d) * push;
    }
  }

  // Premier obstacle touché par un projectile pendant son déplacement (bx0,by0) -> (b.x,b.y).
  function bulletObstacle(b, bx0, by0) {
    const list = game.obstacles;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      if (o.hp <= 0) continue;
      const rr = o.r * 0.9 + b.r;
      if (segDist2(bx0, by0, b.x, b.y, o.x, o.y) < rr * rr) return o;
    }
    return null;
  }

  function damageObstacle(o, amount, fromX, fromY, src) {
    if (!o || o.hp <= 0 || amount <= 0) return;
    o.hp -= amount;
    o.flash = 0.12;
    if (o.hp <= 0) {
      o.hp = 0;
      destroyObstacle(o);
    }
  }

  // Obstacle détruit : éclats, pièces, soin éventuel et explosion pour l'obsidienne.
  function destroyObstacle(o) {
    const def = World.OBSTACLES[o.type] || World.OBSTACLES.bush;
    if (game.stats) game.stats.obstaclesBroken++;
    burst(o.x, o.y, def.color, 14, 240);
    game.rings.push({ x: o.x, y: o.y, maxR: o.r * 2.2, life: 0.3, max: 0.3, color: def.color });
    if (game.shake < 4) game.shake = 4;
    audio.sfx(def.explode ? "explode" : "kill");
    const drop = def.coins ? Math.floor(rand(def.coins[0], def.coins[1] + 0.999)) : 0;
    if (drop > 0) spawnCoins(o.x, o.y, drop);
    if (def.heal) spawnHeal(o.x + 14, o.y + 10, def.heal);
    if (def.explode) {
      // La roche d'obsidienne libère une onde de choc qui blesse les ennemis proches.
      aoeExplode(o.x, o.y, def.explode, Math.max(8, Math.round(14 + game.zone * 4)), "#ff8a3a", [], true);
    }
  }

  function drawObstacles(cam) {
    const list = game.obstacles;
    if (!list || !list.length) return;
    const pad = 70;
    const minX = cam.x - view.w / 2 - pad, maxX = cam.x + view.w / 2 + pad;
    const minY = cam.y - view.h / 2 - pad, maxY = cam.y + view.h / 2 + pad;
    for (let i = 0; i < list.length; i++) {
      const o = list[i];
      if (o.hp <= 0 || o.x < minX || o.x > maxX || o.y < minY || o.y > maxY) continue;
      World.drawObstacle(ctx, o, game.time);
    }
  }

  // Fleur de vie : soin ramassé en marchant dessus (expire après 12 s).
  function spawnHeal(x, y, value) {
    game.pickups.push({
      kind: "heal", x: clamp(x, 30, MAP_W - 30), y: clamp(y, 30, MAP_H - 40),
      vx: 0, vy: 0, age: 1, spin: rand(0, TAU), value: Math.max(1, Math.round(value)), ttl: 12,
    });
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
      // V2.3 : fleurs de vie (soin) : se ramassent en marchant dessus, expirent après 12 s.
      if (c.kind === "heal") {
        c.spin += dt * 3;
        c.ttl = (c.ttl || 0) - dt;
        const hr = p.r + 18;
        if (p.hp > 0 && p.hp < p.maxHp && dist2(c.x, c.y, p.x, p.y) < hr * hr) {
          p.hp = Math.min(p.maxHp, p.hp + c.value);
          if (game.floaters.length < 40) game.floaters.push({ x: c.x, y: c.y - 16, text: "+" + c.value + " PV", life: 0.85, max: 0.85, kind: "dodge" });
          audio.sfx("heal");
          burst(c.x, c.y, "#8dffc0", 7, 130);
          list[i] = list[list.length - 1];
          list.pop();
          continue;
        }
        if (c.ttl <= 0) { list[i] = list[list.length - 1]; list.pop(); }
        continue;
      }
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
    if (metaDirty) {
      metaSaveTimer -= dt;
      if (metaSaveTimer <= 0) { metaSaveTimer = 2; saveMeta(); }
    }
    if (game.shake > 0) game.shake = Math.max(0, game.shake - dt * 40);
    if (game.flash > 0) game.flash = Math.max(0, game.flash - dt * 2.2);
    // V2.3 : durée des bonus temporaires, rafale de neige et éclat des obstacles.
    if (game.bonusTime > 0) {
      game.bonusTime -= dt;
      if (game.bonusTime <= 0) {
        const was = game.bonusKind;
        game.bonusTime = 0;
        game.bonusKind = "";
        if (was) showToast("FIN DU BONUS · " + (BONUS_TITLES[was] || ""));
      }
    }
    if (game.gale > 0) game.gale = Math.max(0, game.gale - dt);
    for (let i = 0; i < game.obstacles.length; i++) {
      if (game.obstacles[i].flash > 0) game.obstacles[i].flash = Math.max(0, game.obstacles[i].flash - dt);
    }

    updatePlayer(dt);
    // V3.0 : un niveau gagné (ou la fin de la partie) pendant updatePlayer arrête la mise à jour ici.
    if (state !== "playing") return;
    updateTutorial(dt);
    updateSpawning(dt);
    // V2.3 : événements aléatoires (dès le niveau 6) et mécanique propre au biome.
    if (!game.zoneClear && !(tutorial && tutorial.active) && !hasLiveBoss()) {
      if (game.level >= 6) {
        game.eventTimer -= dt;
        if (game.eventTimer <= 0) {
          const kind = pickEvent(game.zone);
          triggerEvent(kind);
          game.eventTimer = Math.max(15, 30 - game.zone * 1.5 + rand(-4, 5)) + (kind === "miniboss" ? 10 : 0);
        }
      }
      game.biomeTimer -= dt;
      if (game.biomeTimer <= 0) {
        triggerBiomeMechanic(game.zone, game.player);
        game.biomeTimer = Math.max(11, 20 - game.zone * 0.5 + rand(-2, 3));
      }
      if (game.stormTime > 0) updateStorm(dt);
    }
    updateEnemies(dt);
    if (state !== "playing") return; // game over pendant la mise à jour
    updateHazards(dt);
    if (state !== "playing") return;
    updateBullets(dt);
    updateEnemyBullets(dt);
    if (state !== "playing") return; // game over, choix de niveau ou fin de carte
    updateBlasts();
    updateCannons(dt);
    updateRings(dt);
    updateBeams(dt);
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
      const kindLabel = boss.bossName || (anyBig ? "GROS BOSS" : "MINI-BOSS");
      const phaseTxt = boss.bossPhases > 1 ? " · P" + (boss.bossPhase || 1) + "/" + boss.bossPhases : "";
      el.bossLabel.textContent = kindLabel + phaseTxt + (bossTotal > 1 ? " ×" + bossTotal : "");
      if (el.bossHpText) el.bossHpText.textContent = Math.max(0, Math.ceil(boss.hp)) + " / " + Math.ceil(boss.maxHp);
    }
    // V2.3 : étiquette du bonus temporaire en cours, sinon de la rafale de neige.
    if (el.bonusTag) {
      const showBonus = game.bonusTime > 0 && !!BONUS_TITLES[game.bonusKind];
      const showGale = !showBonus && game.gale > 0;
      el.bonusTag.classList.toggle("hidden", !showBonus && !showGale);
      el.bonusTag.classList.toggle("gale", showGale);
      if (showBonus) el.bonusTag.textContent = "BONUS · " + BONUS_TITLES[game.bonusKind] + " · " + Math.ceil(game.bonusTime) + " s";
      else if (showGale) el.bonusTag.textContent = "RAFALE DE NEIGE · " + Math.ceil(game.gale) + " s";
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
    // V2.3 : ambiance animée propre au biome (lucioles, flocons, braises...).
    if (World && ambientOn) World.drawAmbient(ctx, left, top, right, bottom, idx, game.time);
    ctx.restore();
    // Bordure néon de la carte (sans flou : plus léger à dessiner).
    ctx.save();
    ctx.strokeStyle = "rgba(0, 240, 255, 0.28)";
    ctx.lineWidth = 12 / viewScale;
    ctx.strokeRect(0, 0, MAP_W, MAP_H);
    ctx.strokeStyle = "rgba(120, 250, 255, 0.95)";
    ctx.lineWidth = 4 / viewScale;
    ctx.strokeRect(0, 0, MAP_W, MAP_H);
    ctx.restore();
  }

  // ---------- Dessins ----------

  // Zones dangereuses (V2.3) : cercle d'alerte qui se remplit puis, selon le type :
  // flaque persistante, zone radioactive, sables mouvants, éclair de visée.
  function drawHazards() {
    const list = game.hazards;
    if (!list || !list.length) return;
    const t = game.time;
    ctx.save();
    for (const h of list) {
      if (h.delay > 0) {
        const k = 1 - clamp(h.delay / h.maxDelay, 0, 1);
        const pulse = 0.5 + 0.5 * Math.sin(t * 16 + h.x * 0.05);
        ctx.globalAlpha = 0.16 + 0.12 * k;
        ctx.fillStyle = h.color;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.55 + 0.35 * pulse;
        ctx.strokeStyle = h.color;
        ctx.lineWidth = h.kind === "bolt" ? 2.5 : 3;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, TAU);
        ctx.stroke();
        ctx.globalAlpha = 0.7;
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r * clamp(k, 0.06, 1), 0, TAU);
        ctx.stroke();
        if (h.kind === "bolt") {
          // Croix lumineuse au centre : l'éclair va tomber ici.
          ctx.globalAlpha = 0.5 + 0.4 * k;
          ctx.strokeStyle = "#f2ffff";
          ctx.lineWidth = 2;
          ctx.beginPath();
          ctx.moveTo(h.x - 8, h.y - 8); ctx.lineTo(h.x + 8, h.y + 8);
          ctx.moveTo(h.x + 8, h.y - 8); ctx.lineTo(h.x - 8, h.y + 8);
          ctx.stroke();
        }
      } else if (h.kind === "rad") {
        // Zone radioactive : flaque, anneau pointillé tournant, bulles.
        const a = Math.min(1, clamp(h.life / (h.maxLife || 1), 0, 1) * 3);
        ctx.globalAlpha = 0.22 + 0.07 * Math.sin(t * 5 + h.x * 0.03);
        ctx.fillStyle = h.color;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.7 * a;
        ctx.strokeStyle = h.color;
        ctx.lineWidth = 3;
        ctx.setLineDash([10, 8]);
        ctx.lineDashOffset = -t * 26;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r - 3, 0, TAU); ctx.stroke();
        ctx.setLineDash([]);
        ctx.lineWidth = 2;
        ctx.globalAlpha = 0.32 * a;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r * 0.55, 0, TAU); ctx.stroke();
        for (let i = 0; i < 4; i++) {
          const ang = i * 1.57 + h.x;
          const rr = h.r * 0.45 * (0.5 + 0.5 * Math.sin(t * 2.2 + i * 1.7));
          ctx.globalAlpha = 0.4 * a;
          ctx.beginPath(); ctx.arc(h.x + Math.cos(ang) * rr, h.y + Math.sin(ang) * rr, 4 + (i % 2) * 2, 0, TAU); ctx.stroke();
        }
      } else if (h.kind === "slow") {
        // Sables mouvants : disque ocre et spirale tournante.
        const a = Math.min(1, clamp(h.life / (h.maxLife || 1), 0, 1) * 3);
        ctx.globalAlpha = 0.3 + 0.06 * Math.sin(t * 4 + h.x);
        ctx.fillStyle = h.color;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.fill();
        ctx.globalAlpha = 0.75 * a;
        ctx.strokeStyle = "#8a5a1c";
        ctx.lineWidth = 3;
        for (let i = 0; i < 3; i++) {
          const r0 = h.r * (0.25 + i * 0.26);
          const st = t * (1.2 - i * 0.25) + i * 2.1;
          ctx.beginPath(); ctx.arc(h.x, h.y, r0, st, st + 1.9); ctx.stroke();
        }
        ctx.globalAlpha = 0.5 * a;
        ctx.strokeStyle = h.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath(); ctx.arc(h.x, h.y, h.r, 0, TAU); ctx.stroke();
      } else {
        // Flaque persistante (champ de boss, lave).
        const a = clamp(h.life / (h.maxLife || 1), 0, 1);
        ctx.globalAlpha = 0.26 + 0.08 * Math.sin(t * 6 + h.x * 0.03);
        ctx.fillStyle = h.color;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 0.65 * a;
        ctx.strokeStyle = h.color;
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.r * (0.5 + 0.46 * a), 0, TAU);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawEnemy(e) {
    // Élite : anneau doré pulsant. Boss qui prépare une attaque : anneau d'alerte.
    if (e.elite) {
      const pulse = 0.5 + 0.5 * Math.sin(game.time * 6 + e.wob);
      ctx.save();
      ctx.strokeStyle = "rgba(255, 210, 74, " + (0.55 + 0.35 * pulse).toFixed(3) + ")";
      ctx.lineWidth = 2.6;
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
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 18 - k * 12, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    // Détonateur : cercle rouge clignotant pendant la mèche (zone de l'explosion).
    if (e.fuse > 0) {
      const fl = 0.5 + 0.5 * Math.sin(game.time * 30);
      ctx.save();
      ctx.globalAlpha = 0.2 + 0.25 * fl;
      ctx.fillStyle = "#ff5a3a";
      ctx.beginPath();
      ctx.arc(e.x, e.y, 86, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 0.85;
      ctx.strokeStyle = "#ff8a3a";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(e.x, e.y, 86, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }
    // Boss : télégraphe de la ruée et aura des phases 2+.
    if (e.boss) {
      if (e.specialWindup > 0 && e.specialAttack === "dash") {
        const dx = e.dashVX || 0, dy = e.dashVY || 0;
        ctx.save();
        ctx.globalAlpha = 0.2 + 0.16 * (0.5 + 0.5 * Math.sin(game.time * 24));
        ctx.strokeStyle = e.color || "#ff2e5b";
        ctx.lineWidth = 26;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + dx * 430, e.y + dy * 430);
        ctx.stroke();
        ctx.globalAlpha = 0.75;
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(e.x, e.y);
        ctx.lineTo(e.x + dx * 430, e.y + dy * 430);
        ctx.stroke();
        ctx.restore();
      }
      if ((e.bossPhase || 1) >= 2) {
        const pulse = 0.5 + 0.5 * Math.sin(game.time * 7 + e.wob);
        ctx.save();
        ctx.globalAlpha = 0.35 + 0.3 * pulse;
        ctx.strokeStyle = "#ffef8a";
        ctx.lineWidth = 2.5;
        ctx.setLineDash([10, 8]);
        ctx.beginPath();
        ctx.arc(e.x, e.y, e.r + 12 + pulse * 4, game.time * 1.5, game.time * 1.5 + TAU);
        ctx.stroke();
        ctx.restore();
      }
    }
    // Invocateur : cercle de sort pendant l'invocation.
    if (e.type === "summoner" && e.casting > 0) {
      ctx.save();
      ctx.globalAlpha = 0.7;
      ctx.strokeStyle = "#4ad7ff";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(e.x, e.y, e.r + 12 + (0.75 - e.casting) * 22, 0, TAU);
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
      // V2.3 : fleur de vie (croix verte pulsante, clignote quand elle va expirer).
      if (c.kind === "heal") {
        const blink = c.ttl < 3 && Math.floor(c.ttl * 8) % 2 === 0;
        ctx.save();
        ctx.translate(c.x, c.y);
        const hp = 1 + 0.1 * Math.sin(c.spin * 2);
        ctx.scale(hp, hp);
        ctx.globalAlpha = blink ? 0.4 : 1;
        ctx.fillStyle = "rgba(57, 255, 136, 0.22)";
        ctx.beginPath(); ctx.arc(0, 0, 19, 0, TAU); ctx.fill();
        ctx.fillStyle = "#8dffc0";
        ctx.fillRect(-4, -11, 8, 22);
        ctx.fillRect(-11, -4, 22, 8);
        ctx.strokeStyle = "#1f9a5a";
        ctx.lineWidth = 2;
        ctx.strokeRect(-4, -11, 8, 22);
        ctx.strokeRect(-11, -4, 22, 8);
        ctx.restore();
        continue;
      }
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
    ctx.beginPath();
    ctx.arc(p.x, p.y, r, 0, TAU);
    ctx.stroke();
    // Bouclier (amélioration) : arc cyan proportionnel à la réserve restante.
    if (p.shield > 0 && p.shieldMax > 0) {
      const k = clamp(p.shield / p.shieldMax, 0, 1);
      ctx.strokeStyle = "rgba(125, 249, 255, " + (0.45 + 0.35 * k).toFixed(3) + ")";
      ctx.lineWidth = 4.5 / viewScale;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 2.05, -Math.PI / 2, -Math.PI / 2 + TAU * k);
      ctx.stroke();
    }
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
    // Affaibli par un parasite : anneau violet en pointillés.
    if (p.sap > 0) {
      ctx.strokeStyle = "rgba(200, 107, 255, 0.9)";
      ctx.lineWidth = 3 / viewScale;
      ctx.setLineDash([4, 5]);
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 1.75, -game.time * 2, -game.time * 2 + TAU);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Surcharge (récompense de boss) : anneau doré.
    if (p.surge > 0) {
      ctx.strokeStyle = "rgba(255, 210, 74, " + (0.5 + 0.3 * pulse).toFixed(3) + ")";
      ctx.lineWidth = 3 / viewScale;
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 2.3, 0, TAU);
      ctx.stroke();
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
  }

  // Halos pré-dessinés : même rendu néon qu'un flou, sans le coût du shadowBlur.
  const glowCache = new Map();
  function glowSprite(color, radius) {
    const key = color + "|" + radius;
    let s = glowCache.get(key);
    if (!s) {
      const size = Math.max(12, Math.ceil(radius * 2));
      const c = document.createElement("canvas");
      c.width = c.height = size;
      const g = c.getContext("2d");
      const gr = g.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
      gr.addColorStop(0, color);
      gr.addColorStop(0.35, color + "99");
      gr.addColorStop(1, color + "00");
      g.fillStyle = gr;
      g.fillRect(0, 0, size, size);
      s = c;
      glowCache.set(key, s);
    }
    return s;
  }

  function drawBullets() {
    const list = game.bullets;
    if (!list.length) return;
    ctx.save();
    ctx.lineCap = "round";
    for (const b of list) {
      const col = b.color || (b.kind === "cannon" ? "#ffd166" : COLORS.bullet);
      const gs = 17;
      if (bulletGlowOn) {
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(glowSprite(col, 16), b.x - gs, b.y - gs, gs * 2, gs * 2);
        ctx.globalCompositeOperation = "source-over";
      }
      const k = b.kind === "missile" ? 0.04 : 0.045;
      ctx.strokeStyle = col;
      ctx.lineWidth = b.kind === "missile" ? 4 : 3.2;
      ctx.beginPath();
      ctx.moveTo(b.x, b.y);
      ctx.lineTo(b.x - b.vx * k, b.y - b.vy * k);
      ctx.stroke();
      if (b.kind === "missile") {
        const sp = 600;
        ctx.fillStyle = "#ffe9b0";
        ctx.beginPath();
        ctx.moveTo(b.x + (b.vx / sp) * 9, b.y + (b.vy / sp) * 9);
        ctx.lineTo(b.x - (b.vy / sp) * 7, b.y + (b.vx / sp) * 7);
        ctx.lineTo(b.x + (b.vy / sp) * 7, b.y - (b.vx / sp) * 7);
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.fillStyle = "#ffffff";
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r * 0.7, 0, TAU);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function strokePolyline(pts) {
    ctx.beginPath();
    ctx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
  }

  function drawBeams() {
    const list = game.beams;
    if (!list || !list.length) return;
    ctx.save();
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.globalCompositeOperation = "lighter";
    for (const b of list) {
      const a = clamp(b.life / b.max, 0, 1);
      if (b.pts) {
        // Éclair : trait large translucide puis cœur blanc.
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = a * 0.4;
        ctx.lineWidth = b.width * 3;
        strokePolyline(b.pts);
        ctx.globalAlpha = a;
        ctx.strokeStyle = "#f2ffff";
        ctx.lineWidth = b.width;
        strokePolyline(b.pts);
      } else {
        // Laser : rayon droit.
        ctx.strokeStyle = b.color;
        ctx.globalAlpha = a * 0.35;
        ctx.lineWidth = b.width * 3.4;
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
        ctx.globalAlpha = a;
        ctx.strokeStyle = "#fff0ff";
        ctx.lineWidth = b.width;
        ctx.beginPath(); ctx.moveTo(b.x1, b.y1); ctx.lineTo(b.x2, b.y2); ctx.stroke();
      }
    }
    ctx.restore();
  }

  function drawEnemyBullets() {
    const list = game.ebullets;
    if (!list.length) return;
    ctx.save();
    for (const b of list) {
      const pulse = 1 + 0.15 * Math.sin(b.wob + game.time * 10);
      // V2.5 : couleurs propres aux tirs de l'Œil et aux éclats de l'Éclateur.
      const kind = b.kind || "";
      const col = kind === "sniper" ? "#ff5470" : kind === "burst" ? "#ff5fd2" : b.boss ? "#ff2bd6" : "#9bff3a";
      const gs = b.r * 3.2 * pulse;
      if (bulletGlowOn) {
        ctx.globalCompositeOperation = "lighter";
        ctx.drawImage(glowSprite(col, 16), b.x - gs, b.y - gs, gs * 2, gs * 2);
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.fillStyle = kind === "sniper" ? "#ff9aab" : kind === "burst" ? "#ffa8e8" : b.boss ? "#ff5ad0" : "#c8ff4a";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * pulse, 0, TAU);
      ctx.fill();
      ctx.fillStyle = kind === "sniper" ? "#7a0b1e" : kind === "burst" ? "#7a0b5c" : b.boss ? "#7a0b63" : "#3d9a12";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * 0.45, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
  }

  function drawRings() {
    if (!game.rings.length) return;
    ctx.save();
    for (const r of game.rings) {
      const q = clamp(1 - r.life / r.max, 0, 1);
      const rad = 10 + (r.maxR - 10) * (1 - Math.pow(1 - q, 2));
      const a = clamp(r.life / r.max, 0, 1);
      const col = r.color || "#ffd166";
      ctx.strokeStyle = col;
      ctx.globalAlpha = a * 0.3;
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = a;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad, 0, TAU);
      ctx.stroke();
      ctx.globalAlpha = a * 0.6;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(r.x, r.y, rad * 0.72, 0, TAU);
      ctx.stroke();
    }
    ctx.restore();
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
    ctx.lineWidth = 4;
    ctx.strokeStyle = "rgba(5, 3, 15, 0.9)";
    for (const f of game.floaters) {
      const a = clamp(f.life / f.max, 0, 1);
      ctx.globalAlpha = Math.min(1, a * 1.8);
      if (f.kind === "crit") {
        ctx.font = "900 25px 'Trebuchet MS', 'Segoe UI', sans-serif";
        ctx.fillStyle = "#ffef8a";
      } else if (f.kind === "debuff") {
        ctx.font = "900 17px 'Trebuchet MS', 'Segoe UI', sans-serif";
        ctx.fillStyle = "#e0a8ff";
      } else if (f.kind === "dodge") {
        ctx.font = "900 17px 'Trebuchet MS', 'Segoe UI', sans-serif";
        ctx.fillStyle = "#7df9ff";
      } else if (f.kind === "dmg") {
        ctx.font = "900 18px 'Trebuchet MS', 'Segoe UI', sans-serif";
        ctx.fillStyle = "#ffe066";
      } else {
        ctx.font = "800 19px 'Trebuchet MS', 'Segoe UI', sans-serif";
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
    // V2.4 : intensité de la secousse réglable (Paramètres > Confort).
    const sx = game.shake > 0 && comfort.shake > 0 ? rand(-game.shake, game.shake) * 0.4 * comfort.shake : 0;
    const sy = game.shake > 0 && comfort.shake > 0 ? rand(-game.shake, game.shake) * 0.4 * comfort.shake : 0;

    ctx.save();
    ctx.translate(W / 2 + sx, H / 2 + sy);
    ctx.scale(viewScale, viewScale);
    ctx.translate(-cam.x, -cam.y);

    drawGround(cam);
    drawObstacles(cam);
    drawHazards();
    for (const e of game.enemies) drawEnemy(e);
    drawBeams();
    drawRings();
    drawPickups();
    drawBullets();
    drawEnemyBullets();
    drawCannons();
    drawPlayerMarker(game.player);
    Skins.drawPlayer(ctx, game.player);
    drawParticles();
    drawFloaters();

    ctx.restore();

    if (game.flash > 0 && comfort.flash > 0) {
      // V2.4 : flashs atténuables (Paramètres > Confort).
      ctx.fillStyle = `rgba(255, 60, 140, ${Math.min(0.35, game.flash * 0.35) * comfort.flash})`;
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
  let mmTick = 0;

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
    mmTick = 0;
  }

  function drawMinimap() {
    if (!mmCtx || !game.player) return;
    if (!mmCss) resizeMinimap();
    // V3.0 : en qualité Faible/Moyenne, la mini-carte est redessinée moins souvent.
    if (mmEvery > 1 && (mmTick++ % mmEvery) !== 0) return;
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
    // Pièces en jaune, fleurs de vie en vert (V2.3).
    for (const p of game.pickups) {
      mmCtx.fillStyle = p.kind === "heal" ? "#39ff88" : "#ffd24a";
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
  // V3.0 : qualité graphique choisie (Faible / Moyen / Élevé) + qualité adaptative.
  // La résolution, le nombre de particules, l'ambiance animée, les halos des projectiles
  // et la fréquence de la mini-carte suivent le réglage ; la qualité adaptative continue
  // de baisser la résolution si une image prend trop de temps, puis remonte si c'est fluide.
  const GFX = {
    low:  { base: 0.62, particles: 140, ambient: false, bulletGlow: false, mmEvery: 3 },
    mid:  { base: 0.85, particles: 250, ambient: true,  bulletGlow: true,  mmEvery: 2 },
    high: { base: 1,    particles: 400, ambient: true,  bulletGlow: true,  mmEvery: 1 },
  };
  const DPR_STEPS = [1, 0.82, 0.68, 0.56];
  let qualityIdx = 0;
  let perfTime = 0, perfFrames = 0, perfGood = 0;
  let forceRender = true;
  let menuFrame = 0;
  let particleCap = MAX_PARTICLES;
  let ambientOn = true;
  let bulletGlowOn = true;
  let mmEvery = 1;

  function applyQuality() {
    dprMul = DPR_STEPS[qualityIdx] || 1;
    const q = GFX[gfxQuality] || GFX.high;
    particleCap = q.particles;
    ambientOn = q.ambient;
    bulletGlowOn = q.bulletGlow;
    mmEvery = q.mmEvery;
    // Filet de sécurité : les particules déjà présentes au-delà du nouveau plafond sont retirées.
    if (game.particles && game.particles.length > particleCap) game.particles.length = particleCap;
    resize();
    forceRender = true;
  }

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
      if (state === "playing" && realDt > 0) {
        perfTime += realDt;
        perfFrames++;
        if (perfTime >= 1.4) {
          const avg = perfTime / perfFrames;
          perfTime = 0;
          perfFrames = 0;
          if (avg > 0.024 && qualityIdx < DPR_STEPS.length - 1) {
            qualityIdx++;
            perfGood = 0;
            applyQuality();
          } else if (avg < 0.0178 && qualityIdx > 0) {
            if (++perfGood >= 3) { qualityIdx--; perfGood = 0; applyQuality(); }
          } else {
            perfGood = 0;
          }
        }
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
          if (metaDirty) saveMeta();
        }
      }
    } else {
      game.lastTime = now;
      if (state === "start" || state === "over") {
        // Animation légère des particules derrière les menus
        updateParticles(1 / 60);
        updateFloaters(1 / 60);
      }
      // Hors jeu, le décor est fixe : on ne le redessine qu'au ralenti (10 images/s).
      menuFrame = (menuFrame + 1) % 6;
      if (menuFrame !== 0 && !forceRender) return;
    }

    forceRender = false;
    render();
  }

  // ---------- Démarrage ----------
  applyQuality();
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
  // V3.0 : signale une sauvegarde récupérée ou archivée (sans jamais bloquer le jeu).
  flushStoreNotices();
  requestAnimationFrame((t) => {
    game.lastTime = t;
    frame(t);
  });
})();
