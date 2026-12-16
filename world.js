/* ============================================================
   NEON SURVIVOR — V2.3 : biomes (règles, obstacles, ambiance) et événements.
   Données et dessins procéduraux. La logique de jeu reste dans game.js.
   Expose window.NeonWorld.
   ============================================================ */
(function () {
  "use strict";

  const TAU = Math.PI * 2;

  // ============================================================
  //  RÈGLES DES BIOMES (même ordre que biomes.js : Prairie, Plage, Carrière, Forêt, Neige, Volcan)
  // ============================================================
  const BIOME_RULES = [
    {
      id: "prairie", mechanic: "FLEURS DE VIE",
      hint: "Des fleurs de vie apparaissent autour de vous et rendent des PV.",
      obstacle: "bush",
      events: { encircle: 1.15, charge: 1.0, meteors: 0.8, radioactive: 0.7, storm: 0.8, miniboss: 0.9, bonus: 1.5 },
    },
    {
      id: "plage", mechanic: "SABLES MOUVANTS",
      hint: "Des sables mouvants ralentissent vos déplacements.",
      obstacle: "chest",
      events: { encircle: 1.0, charge: 0.9, meteors: 0.8, radioactive: 0.7, storm: 1.4, miniboss: 0.9, bonus: 1.2 },
    },
    {
      id: "carriere", mechanic: "ÉBOULEMENT",
      hint: "Des chutes de pierres sont annoncées au sol avant l'impact.",
      obstacle: "block",
      events: { encircle: 1.1, charge: 1.1, meteors: 1.5, radioactive: 0.9, storm: 0.8, miniboss: 1.0, bonus: 0.9 },
    },
    {
      id: "foret", mechanic: "SPORES TOXIQUES",
      hint: "Des nuages de spores blessent tous ceux qui les traversent.",
      obstacle: "stump",
      events: { encircle: 1.2, charge: 1.0, meteors: 0.8, radioactive: 1.6, storm: 0.8, miniboss: 1.0, bonus: 1.2 },
    },
    {
      id: "neige", mechanic: "RAFALE DE NEIGE",
      hint: "Des rafales ralentissent le joueur quelques secondes.",
      obstacle: "ice",
      events: { encircle: 1.0, charge: 1.0, meteors: 0.8, radioactive: 0.8, storm: 1.7, miniboss: 1.0, bonus: 1.1 },
    },
    {
      id: "volcan", mechanic: "GEYSERS DE LAVE",
      hint: "Des geysers annoncés au sol explosent puis laissent une flaque de lave.",
      obstacle: "obsidian",
      events: { encircle: 1.1, charge: 1.0, meteors: 1.6, radioactive: 0.8, storm: 0.8, miniboss: 1.0, bonus: 0.9 },
    },
  ];

  function biomeRules(zone) {
    const n = BIOME_RULES.length;
    return BIOME_RULES[((zone % n) + n) % n];
  }

  // ============================================================
  //  OBSTACLES DESTRUCTIBLES
  // ============================================================
  const OBSTACLES = {
    bush: { id: "bush", name: "BUISSON ÉPINEUX", hp: 26, r: 21, coins: [1, 2], color: "#39ff88" },
    chest: { id: "chest", name: "COFFRE ÉCHOUÉ", hp: 38, r: 20, coins: [3, 5], color: "#ffd24a" },
    block: { id: "block", name: "BLOC DE PIERRE", hp: 46, r: 23, coins: [1, 3], color: "#b0b2ba" },
    stump: { id: "stump", name: "SOUCHE", hp: 32, r: 21, coins: [1, 2], heal: 10, color: "#c98a4a" },
    ice: { id: "ice", name: "BLOC DE GLACE", hp: 42, r: 22, coins: [1, 2], color: "#8fe6ff" },
    obsidian: { id: "obsidian", name: "ROCHE D'OBSIDIENNE", hp: 52, r: 22, coins: [2, 3], explode: 88, color: "#b44dff" },
  };

  function obstacleFor(zone) {
    return OBSTACLES[biomeRules(zone).obstacle] || OBSTACLES.bush;
  }

  // ============================================================
  //  ÉVÉNEMENTS : titres par biome
  // ============================================================
  const EVENT_TITLES = {
    encircle: "ENCERCLEMENT !",
    charge: "CHARGE !",
    meteors: "PLUIE DE MÉTÉORES !",
    radioactive: "ZONE RADIOACTIVE !",
    storm: "TEMPÊTE ÉLECTRIQUE !",
    miniboss: "MINI-BOSS ERRANT !",
    bonus: "BONUS TEMPORAIRE !",
  };

  function eventTitle(kind, zone) {
    const z = ((zone % 6) + 6) % 6;
    if (kind === "meteors" && z === 5) return "PLUIE DE BRAISES !";
    if (kind === "meteors" && z === 2) return "PLUIE DE ROCHERS !";
    if (kind === "storm" && z === 4) return "TEMPÊTE DE GIVRE !";
    if (kind === "storm" && z === 1) return "ORAGE SUR LA PLAGE !";
    if (kind === "radioactive" && z === 3) return "NUAGE TOXIQUE !";
    if (kind === "radioactive" && z === 5) return "COULÉE RADIOACTIVE !";
    return EVENT_TITLES[kind] || "";
  }

  // ============================================================
  //  DESSIN DES OBSTACLES (coordonnées monde, centré sur o.x / o.y)
  // ============================================================
  function drawObstacle(c, o, time) {
    const r = o.r;
    const v = o.v || 0;
    c.save();
    c.translate(o.x, o.y);
    // Ombre commune au sol.
    c.fillStyle = "rgba(0, 0, 0, 0.28)";
    c.beginPath();
    c.ellipse(3, r * 0.62, r * 0.98, r * 0.42, 0, 0, TAU);
    c.fill();

    if (o.type === "bush") {
      // Buisson épineux : trois masses vertes et quelques épines roses.
      c.fillStyle = "#145c37";
      c.beginPath(); c.arc(-r * 0.42, -r * 0.1, r * 0.62, 0, TAU); c.fill();
      c.beginPath(); c.arc(r * 0.42, -r * 0.05, r * 0.6, 0, TAU); c.fill();
      c.beginPath(); c.arc(0, -r * 0.42, r * 0.64, 0, TAU); c.fill();
      c.fillStyle = "#2fd46f";
      c.beginPath(); c.arc(-r * 0.3, -r * 0.34, r * 0.4, 0, TAU); c.fill();
      c.beginPath(); c.arc(r * 0.26, -r * 0.3, r * 0.4, 0, TAU); c.fill();
      c.fillStyle = "#8dffc0";
      c.beginPath(); c.arc(-r * 0.38, -r * 0.5, r * 0.16, 0, TAU); c.fill();
      c.strokeStyle = "#ff4d9d";
      c.lineWidth = 2;
      for (let i = 0; i < 4; i++) {
        const a = v + i * 1.57;
        c.beginPath();
        c.moveTo(Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5 - 2);
        c.lineTo(Math.cos(a) * r * 0.86, Math.sin(a) * r * 0.86 - 2);
        c.stroke();
      }
    } else if (o.type === "chest") {
      // Coffre échoué : caisse en bois, bandes dorées, serrure.
      c.fillStyle = "#6b3f22";
      c.strokeStyle = "#3a2110";
      c.lineWidth = 2.5;
      c.beginPath(); c.rect(-r * 0.86, -r * 0.42, r * 1.72, r * 1.08); c.fill(); c.stroke();
      c.fillStyle = "#8a5530";
      c.beginPath(); c.arc(0, -r * 0.42, r * 0.86, Math.PI, 0); c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#ffd24a";
      c.fillRect(-r * 0.62, -r * 0.42, r * 0.2, r * 1.08);
      c.fillRect(r * 0.42, -r * 0.42, r * 0.2, r * 1.08);
      c.fillRect(-r * 0.86, -r * 0.2, r * 1.72, r * 0.16);
      c.fillStyle = "#ffe9a0";
      c.fillRect(-r * 0.14, -r * 0.06, r * 0.28, r * 0.34);
      c.fillStyle = "#3a2110";
      c.fillRect(-r * 0.05, r * 0.06, r * 0.1, r * 0.14);
    } else if (o.type === "block") {
      // Bloc de pierre taillé.
      c.fillStyle = "#8d909b";
      c.strokeStyle = "#4c4f59";
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-r * 0.9, r * 0.5); c.lineTo(-r * 0.78, -r * 0.42); c.lineTo(-r * 0.2, -r * 0.86);
      c.lineTo(r * 0.62, -r * 0.66); c.lineTo(r * 0.9, r * 0.12); c.lineTo(r * 0.62, r * 0.62);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "#c3c6cf";
      c.beginPath();
      c.moveTo(-r * 0.78, -r * 0.42); c.lineTo(-r * 0.2, -r * 0.86); c.lineTo(r * 0.62, -r * 0.66);
      c.lineTo(r * 0.3, -r * 0.3); c.lineTo(-r * 0.4, -r * 0.16);
      c.closePath(); c.fill();
      c.strokeStyle = "#6a6d78";
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(-r * 0.1, -r * 0.3); c.lineTo(r * 0.1, r * 0.05); c.lineTo(-r * 0.12, r * 0.36); c.stroke();
    } else if (o.type === "stump") {
      // Souche : tronc coupé, cernes et mousse.
      c.fillStyle = "#7a4a26";
      c.strokeStyle = "#3f2411";
      c.lineWidth = 2.5;
      c.beginPath(); c.rect(-r * 0.6, -r * 0.28, r * 1.2, r * 0.9); c.fill(); c.stroke();
      c.fillStyle = "#c98a4a";
      c.beginPath(); c.ellipse(0, -r * 0.28, r * 0.68, r * 0.36, 0, 0, TAU); c.fill(); c.stroke();
      c.strokeStyle = "#8a5a2c";
      c.lineWidth = 1.6;
      c.beginPath(); c.ellipse(0, -r * 0.28, r * 0.4, r * 0.2, 0, 0, TAU); c.stroke();
      c.beginPath(); c.ellipse(0, -r * 0.28, r * 0.16, r * 0.08, 0, 0, TAU); c.stroke();
      c.fillStyle = "#4dff8f";
      c.beginPath(); c.arc(r * 0.42, -r * 0.06, r * 0.24, 0, TAU); c.fill();
      c.beginPath(); c.arc(-r * 0.36, r * 0.44, r * 0.18, 0, TAU); c.fill();
    } else if (o.type === "ice") {
      // Bloc de glace : cristal cyan translucide.
      c.globalAlpha = 0.85;
      c.fillStyle = "#63c9ec";
      c.strokeStyle = "#d7f7ff";
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(0, -r * 1.02); c.lineTo(r * 0.82, -r * 0.28); c.lineTo(r * 0.56, r * 0.56);
      c.lineTo(-r * 0.56, r * 0.56); c.lineTo(-r * 0.82, -r * 0.28);
      c.closePath(); c.fill(); c.stroke();
      c.fillStyle = "rgba(230, 252, 255, 0.6)";
      c.beginPath(); c.moveTo(-r * 0.2, -r * 0.82); c.lineTo(r * 0.3, -r * 0.34); c.lineTo(-r * 0.1, r * 0.1); c.lineTo(-r * 0.34, -r * 0.3); c.closePath(); c.fill();
      c.strokeStyle = "rgba(255, 255, 255, 0.75)";
      c.lineWidth = 2;
      c.beginPath(); c.moveTo(r * 0.36, -r * 0.14); c.lineTo(r * 0.2, r * 0.3); c.stroke();
      c.globalAlpha = 1;
    } else {
      // Obsidienne : roche sombre, veines incandescentes.
      const glowA = 0.55 + 0.35 * Math.sin(time * 4 + v);
      c.fillStyle = "#1d1230";
      c.strokeStyle = "#6a3bd6";
      c.lineWidth = 2.5;
      c.beginPath();
      c.moveTo(-r * 0.86, r * 0.46); c.lineTo(-r * 0.7, -r * 0.4); c.lineTo(-r * 0.08, -r * 0.92);
      c.lineTo(r * 0.72, -r * 0.5); c.lineTo(r * 0.88, r * 0.34); c.lineTo(r * 0.34, r * 0.68);
      c.lineTo(-r * 0.42, r * 0.66);
      c.closePath(); c.fill(); c.stroke();
      c.strokeStyle = "rgba(255, 122, 42, " + glowA.toFixed(3) + ")";
      c.lineWidth = 2.3;
      c.beginPath(); c.moveTo(-r * 0.42, -r * 0.1); c.lineTo(-r * 0.06, r * 0.1); c.lineTo(r * 0.12, -r * 0.22); c.lineTo(r * 0.46, r * 0.06); c.stroke();
      c.beginPath(); c.moveTo(-r * 0.06, r * 0.1); c.lineTo(-r * 0.16, r * 0.46); c.stroke();
    }

    // Éclat blanc quand l'obstacle est touché.
    if (o.flash > 0) {
      c.globalAlpha = Math.min(0.7, o.flash * 5);
      c.fillStyle = "#ffffff";
      c.beginPath();
      c.arc(0, 0, r * 0.95, 0, TAU);
      c.fill();
      c.globalAlpha = 1;
    }
    c.restore();

    // Petite barre de vie au-dessus dès que l'obstacle est abîmé.
    if (o.hp < o.maxHp) {
      const w = r * 1.7;
      const pct = Math.max(0, o.hp / o.maxHp);
      c.save();
      c.fillStyle = "rgba(0, 0, 0, 0.55)";
      c.fillRect(o.x - w / 2, o.y - r - 12, w, 5);
      c.fillStyle = pct > 0.5 ? "#8dffc0" : "#ffd24a";
      c.fillRect(o.x - w / 2, o.y - r - 12, w * pct, 5);
      c.restore();
    }
  }

  // ============================================================
  //  AMBIANCE : particules décoratives propres à chaque biome
  //  (fonction pure du temps : aucun état, coût très faible)
  // ============================================================
  function h(i, n) {
    const v = Math.sin(i * 127.1 + n * 311.7) * 43758.5453;
    return v - Math.floor(v);
  }
  function mod(a, n) { return ((a % n) + n) % n; }

  function drawAmbient(c, left, top, right, bottom, zone, time) {
    const z = ((zone % 6) + 6) % 6;
    const w = right - left, hh = bottom - top;
    if (w <= 0 || hh <= 0) return;
    c.save();
    if (z === 4) {
      // NEIGE : flocons qui tombent en dérivant.
      c.fillStyle = "#eaf7ff";
      for (let i = 0; i < 30; i++) {
        const px = left + mod(h(i, 1) * w + time * (16 + h(i, 2) * 22), w);
        const py = top + mod(h(i, 3) * hh + time * (26 + h(i, 4) * 34), hh);
        c.globalAlpha = 0.3 + 0.4 * h(i, 5);
        c.beginPath();
        c.arc(px + Math.sin(time * 1.2 + i) * 9, py, 1.4 + h(i, 6) * 1.9, 0, TAU);
        c.fill();
      }
    } else if (z === 5) {
      // VOLCAN : braises qui montent.
      for (let i = 0; i < 28; i++) {
        const px = left + mod(h(i, 1) * w + Math.sin(time * 0.8 + i) * 14, w);
        const py = top + mod(h(i, 3) * hh - time * (34 + h(i, 4) * 42), hh);
        c.globalAlpha = (0.35 + 0.45 * h(i, 5)) * (0.6 + 0.4 * Math.sin(time * 5 + i * 2));
        c.fillStyle = i % 3 === 0 ? "#ffd24a" : "#ff7a2a";
        c.beginPath();
        c.arc(px, py, 1.3 + h(i, 6) * 1.7, 0, TAU);
        c.fill();
      }
    } else if (z === 0) {
      // PRAIRIE : lucioles cyan et vertes.
      for (let i = 0; i < 24; i++) {
        const px = left + mod(h(i, 1) * w + Math.sin(time * 0.5 + i * 1.7) * 26, w);
        const py = top + mod(h(i, 3) * hh + Math.cos(time * 0.4 + i * 1.3) * 22, hh);
        c.globalAlpha = (0.25 + 0.5 * h(i, 5)) * (0.5 + 0.5 * Math.sin(time * 2.2 + i * 1.9));
        c.fillStyle = i % 2 ? "#7df9ff" : "#8dffc0";
        c.beginPath();
        c.arc(px, py, 1.6 + h(i, 6) * 1.4, 0, TAU);
        c.fill();
      }
    } else if (z === 3) {
      // FORÊT : feuilles qui tombent en tournant.
      for (let i = 0; i < 22; i++) {
        const px = left + mod(h(i, 1) * w - time * (18 + h(i, 2) * 20), w);
        const py = top + mod(h(i, 3) * hh + time * (20 + h(i, 4) * 24), hh);
        c.globalAlpha = 0.3 + 0.3 * h(i, 5);
        c.fillStyle = i % 3 === 0 ? "#ffd76a" : "#5dff8a";
        c.save();
        c.translate(px + Math.sin(time * 1.4 + i) * 12, py);
        c.rotate(time * (0.8 + h(i, 6)) + i);
        c.beginPath();
        c.ellipse(0, 0, 4.2, 1.9, 0, 0, TAU);
        c.fill();
        c.restore();
      }
    } else if (z === 2) {
      // CARRIÈRE : poussière qui file.
      c.fillStyle = "#d8cfc0";
      for (let i = 0; i < 26; i++) {
        const px = left + mod(h(i, 1) * w + time * (40 + h(i, 2) * 50), w);
        const py = top + mod(h(i, 3) * hh + Math.sin(time + i) * 8, hh);
        c.globalAlpha = 0.14 + 0.2 * h(i, 5);
        c.beginPath();
        c.arc(px, py, 1.2 + h(i, 6) * 1.4, 0, TAU);
        c.fill();
      }
    } else {
      // PLAGE : embruns et éclats lumineux.
      for (let i = 0; i < 24; i++) {
        const px = left + mod(h(i, 1) * w + time * (22 + h(i, 2) * 26), w);
        const py = top + mod(h(i, 3) * hh + Math.sin(time * 0.9 + i * 1.4) * 16, hh);
        c.globalAlpha = (0.2 + 0.35 * h(i, 5)) * (0.6 + 0.4 * Math.sin(time * 2 + i));
        c.fillStyle = i % 2 ? "#bff6ff" : "#fff3c4";
        c.beginPath();
        c.arc(px, py, 1.3 + h(i, 6) * 1.3, 0, TAU);
        c.fill();
      }
    }
    c.restore();
  }

  window.NeonWorld = {
    BIOME_RULES, OBSTACLES, EVENT_TITLES,
    biomeRules, obstacleFor, eventTitle, drawObstacle, drawAmbient,
  };
})();
