/* ============================================================
   NEON SURVIVOR — cartes : un décor différent à chaque niveau
   Chaque biome dessine son sol (motif répété) et ses objets (herbe,
   cailloux, coquillages, arbres, neige, lave...). Aucun asset externe.
   Expose window.NeonBiomes.
   ============================================================ */
(() => {
  "use strict";

  const TAU = Math.PI * 2;
  const CELL = 300;

  function hash2(x, y) {
    let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }

  // Aléa déterministe propre à un objet (cellule gx, gy, index n).
  function r(gx, gy, n) {
    return hash2(gx * 13 + 101, gy * 7 + 57 + n * 977);
  }

  // Grandes taches douces, répétées sur les bords pour rester sans raccord.
  function patches(g, S, list) {
    for (const [x, y, rad, color] of list) {
      for (let ox = -1; ox <= 1; ox++) {
        for (let oy = -1; oy <= 1; oy++) {
          const cx = x + ox * S, cy = y + oy * S;
          if (cx < -rad || cx > S + rad || cy < -rad || cy > S + rad) continue;
          const grad = g.createRadialGradient(cx, cy, 0, cx, cy, rad);
          grad.addColorStop(0, color);
          grad.addColorStop(1, "rgba(0,0,0,0)");
          g.fillStyle = grad;
          g.beginPath();
          g.arc(cx, cy, rad, 0, TAU);
          g.fill();
        }
      }
    }
  }

  // Parcourt les cellules visibles ; appelle fn pour chaque objet à dessiner.
  function scanDecor(left, top, right, bottom, seed, margin, fn) {
    const gx0 = Math.floor((left - margin) / CELL), gx1 = Math.floor((right + margin) / CELL);
    const gy0 = Math.floor((top - margin) / CELL), gy1 = Math.floor((bottom + margin) / CELL);
    for (let gx = gx0; gx <= gx1; gx++) {
      for (let gy = gy0; gy <= gy1; gy++) {
        const pick = hash2(gx * 5 + seed * 17, gy * 3 - seed * 29);
        if (pick < 0.22) continue;
        const cx = gx * CELL + (0.15 + 0.7 * hash2(gx * 3 + seed, gy + 7)) * CELL;
        const cy = gy * CELL + (0.15 + 0.7 * hash2(gx - 11 + seed, gy * 3 + 29)) * CELL;
        const h = (n) => r(gx + seed * 31, gy - seed * 17, n);
        const size = 0.85 + h(1) * 0.5;
        fn(pick, cx, cy, size, h);
      }
    }
  }

  // ============================================================
  //  OUTILS COMMUNS AUX OBJETS
  // ============================================================

  function drawPebbles(c, x, y, s, h, count, palette, spread) {
    c.save();
    c.translate(x, y);
    for (let i = 0; i < count; i++) {
      const px = (h(10 + i) - 0.5) * (spread || 34) * s;
      const py = (h(20 + i) - 0.5) * 16 * s;
      const rx = (5 + h(30 + i) * 6) * s;
      const ry = rx * (0.6 + h(40 + i) * 0.2);
      c.fillStyle = "rgba(0,0,0,0.18)";
      c.beginPath();
      c.ellipse(px + 1.5 * s, py + 2.5 * s, rx, ry, 0, 0, TAU);
      c.fill();
      c.fillStyle = palette[Math.floor(h(50 + i) * palette.length)];
      c.beginPath();
      c.ellipse(px, py, rx, ry, (h(60 + i) - 0.5) * 0.8, 0, TAU);
      c.fill();
      c.fillStyle = "rgba(255,255,255,0.28)";
      c.beginPath();
      c.ellipse(px - rx * 0.25, py - ry * 0.3, rx * 0.45, ry * 0.3, 0, 0, TAU);
      c.fill();
    }
    c.restore();
  }

  function drawFlowers(c, x, y, s, h) {
    const cols = ["#fff6c8", "#ffe27a", "#ffc2e2", "#ffffff", "#bfd8ff"];
    const n = 3 + Math.floor(h(2) * 3);
    for (let i = 0; i < n; i++) {
      const fx = (h(10 + i) - 0.5) * 34 * s;
      const fy = (h(20 + i) - 0.5) * 20 * s;
      c.strokeStyle = "#2f7a3a";
      c.lineWidth = 1.8 * s;
      c.beginPath();
      c.moveTo(fx, fy + 3 * s);
      c.lineTo(fx + (h(30 + i) - 0.5) * 4 * s, fy + 10 * s);
      c.stroke();
      const col = cols[Math.floor(h(40 + i) * cols.length)];
      const pr = 2.6 * s;
      c.fillStyle = col;
      for (let p = 0; p < 5; p++) {
        const a = (p / 5) * TAU + i;
        c.beginPath();
        c.arc(fx + Math.cos(a) * pr, fy + Math.sin(a) * pr, pr * 0.85, 0, TAU);
        c.fill();
      }
      c.fillStyle = "#ffb02e";
      c.beginPath();
      c.arc(fx, fy, pr * 0.72, 0, TAU);
      c.fill();
    }
  }

  // ============================================================
  //  1. PRAIRIE
  // ============================================================
  function buildPrairie(g, S) {
    // Prairie nocturne néon : sol bleu nuit, touches cyan, vert et violet lumineux.
    g.fillStyle = "#0b0a26";
    g.fillRect(0, 0, S, S);
    patches(g, S, [
      [90, 130, 150, "rgba(0,200,255,0.16)"],
      [390, 320, 170, "rgba(110,40,190,0.22)"],
      [300, 70, 130, "rgba(0,240,180,0.12)"],
      [120, 430, 140, "rgba(255,43,214,0.1)"],
      [470, 470, 120, "rgba(60,90,255,0.16)"],
    ]);
    // Grille néon discrète
    g.strokeStyle = "rgba(0,240,255,0.07)";
    g.lineWidth = 2;
    for (let i = 0; i <= S; i += 64) {
      g.beginPath(); g.moveTo(i, 0); g.lineTo(i, S); g.stroke();
      g.beginPath(); g.moveTo(0, i); g.lineTo(S, i); g.stroke();
    }
    // Brins d'herbe lumineux
    g.lineCap = "round";
    for (let i = 0; i < 700; i++) {
      const x = hash2(i, 11) * S, y = hash2(i, 12) * S;
      g.strokeStyle = i % 3 === 0 ? "rgba(57,255,150,0.42)" : "rgba(0,220,255,0.28)";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + (hash2(i, 13) - 0.5) * 5, y - 3 - hash2(i, 14) * 5);
      g.stroke();
    }
    // Petites lueurs fleuries
    const cols = ["#ff5ad0", "#7df9ff", "#ffe27a", "#b78bff"];
    for (let i = 0; i < 30; i++) {
      g.fillStyle = cols[i % cols.length];
      g.beginPath();
      g.arc(hash2(i, 21) * S, hash2(i, 22) * S, 1.4 + hash2(i, 23) * 1.2, 0, TAU);
      g.fill();
    }
  }

  function drawTuft(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.lineCap = "round";
    const n = 5 + Math.floor(h(2) * 4);
    for (let i = 0; i < n; i++) {
      const bx = (h(10 + i) - 0.5) * 18 * s;
      const tipX = bx + (h(20 + i) - 0.5) * 14 * s;
      const tipY = -(10 + h(30 + i) * 12) * s;
      c.strokeStyle = i % 2 ? "#1fd6a0" : "#7df9ff";
      c.shadowColor = i % 2 ? "#1fd6a0" : "#7df9ff";
      c.shadowBlur = 6;
      c.lineWidth = 2.4 * s;
      c.beginPath();
      c.moveTo(bx, 0);
      c.quadraticCurveTo(bx * 0.6, tipY * 0.6, tipX, tipY);
      c.stroke();
    }
    c.restore();
  }

  function drawBush(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(0,0,0,0.2)";
    c.beginPath();
    c.ellipse(3 * s, 15 * s, 30 * s, 10 * s, 0, 0, TAU);
    c.fill();
    const blobs = [[-16, 2, 17], [0, -6, 21], [17, 3, 16], [2, 7, 18]];
    for (const [bx, by, br] of blobs) {
      c.fillStyle = "#123a5c";
      c.beginPath();
      c.arc(bx * s, by * s, br * s, 0, TAU);
      c.fill();
    }
    for (const [bx, by, br] of blobs) {
      c.fillStyle = "#1c5a8a";
      c.beginPath();
      c.arc((bx - 2) * s, (by - 4) * s, br * 0.78 * s, 0, TAU);
      c.fill();
    }
    c.strokeStyle = "rgba(0,240,255,0.55)";
    c.lineWidth = 1.6 * s;
    c.shadowColor = "#00f0ff";
    c.shadowBlur = 8;
    for (const [bx, by, br] of blobs) {
      c.beginPath();
      c.arc(bx * s, by * s, br * s, Math.PI * 1.05, Math.PI * 1.75);
      c.stroke();
    }
    c.shadowBlur = 0;
    for (let i = 0; i < 4; i++) {
      c.fillStyle = i % 2 ? "#ff5ad0" : "#ffe27a";
      c.beginPath();
      c.arc((h(5 + i) - 0.5) * 36 * s, (h(9 + i) - 0.3) * 14 * s - 4 * s, 2 * s, 0, TAU);
      c.fill();
    }
    c.restore();
  }

  function drawMeadowRock(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.rotate((h(2) - 0.5) * 0.6);
    c.fillStyle = "rgba(0,0,0,0.2)";
    c.beginPath();
    c.ellipse(2 * s, 7 * s, 16 * s, 6 * s, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#1b2244";
    c.strokeStyle = "#5de8ff";
    c.shadowColor = "#00e5ff";
    c.shadowBlur = 8;
    c.lineWidth = 1.8 * s;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-13 * s, 4 * s);
    c.quadraticCurveTo(-14 * s, -6 * s, -4 * s, -9 * s);
    c.quadraticCurveTo(8 * s, -12 * s, 13 * s, -2 * s);
    c.quadraticCurveTo(15 * s, 6 * s, 5 * s, 7 * s);
    c.quadraticCurveTo(-6 * s, 9 * s, -13 * s, 4 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.shadowBlur = 0;
    c.fillStyle = "#8ff4ff";
    c.beginPath();
    c.ellipse(-3 * s, -5 * s, 6 * s, 2.6 * s, -0.3, 0, TAU);
    c.fill();
    c.restore();
  }

  function drawMeadowTree(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(0,0,0,0.22)";
    c.beginPath();
    c.ellipse(4 * s, 16 * s, 34 * s, 12 * s, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#2a2350";
    c.strokeStyle = "#7df9ff";
    c.shadowColor = "#00e5ff";
    c.shadowBlur = 8;
    c.lineWidth = 2 * s;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-6 * s, 16 * s);
    c.lineTo(-4 * s, -4 * s);
    c.lineTo(4 * s, -4 * s);
    c.lineTo(6 * s, 16 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.shadowBlur = 0;
    const blobs = [[-22, -22, 20], [22, -22, 20], [0, -34, 26], [0, -14, 22]];
    for (const [bx, by, br] of blobs) {
      c.fillStyle = "#1a1650";
      c.beginPath();
      c.arc(bx * s, by * s, br * s, 0, TAU);
      c.fill();
    }
    for (const [bx, by, br] of blobs) {
      c.fillStyle = "#2a2478";
      c.beginPath();
      c.arc((bx - 2) * s, (by - 4) * s, br * 0.86 * s, 0, TAU);
      c.fill();
    }
    c.fillStyle = "#7a4dff";
    c.shadowColor = "#b44dff";
    c.shadowBlur = 12;
    for (const [bx, by, br] of [[-24, -28, 10], [-2, -46, 13], [20, -30, 10], [-4, -22, 9]]) {
      c.beginPath();
      c.arc(bx * s, by * s, br * s, 0, TAU);
      c.fill();
    }
    c.shadowBlur = 0;
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? "#ff5ad0" : "#ffe27a";
      c.beginPath();
      c.arc((h(3 + i) - 0.5) * 52 * s, -12 * s - h(8 + i) * 30 * s, 2.4 * s, 0, TAU);
      c.fill();
    }
    c.restore();
  }

  // ============================================================
  //  2. PLAGE
  // ============================================================
  function buildBeach(g, S) {
    g.fillStyle = "#e3c07a";
    g.fillRect(0, 0, S, S);
    patches(g, S, [
      [90, 120, 150, "rgba(250,225,165,0.55)"],
      [380, 300, 170, "rgba(244,214,150,0.5)"],
      [300, 60, 120, "rgba(196,154,88,0.4)"],
      [140, 420, 150, "rgba(200,160,95,0.42)"],
      [470, 480, 110, "rgba(250,228,175,0.5)"],
    ]);
    // Ondulations du sable
    g.lineCap = "round";
    for (let i = 0; i < 70; i++) {
      const x = hash2(i, 3) * S, y = hash2(i, 4) * S, w = 18 + hash2(i, 5) * 36;
      g.strokeStyle = i % 2 ? "rgba(168,128,66,0.35)" : "rgba(255,240,200,0.45)";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + w / 2, y - 5, x + w, y);
      g.stroke();
    }
    // Grains de sable
    for (let i = 0; i < 700; i++) {
      g.fillStyle = i % 3 ? "rgba(120,86,40,0.22)" : "rgba(255,250,230,0.5)";
      const sz = 1 + hash2(i, 6) * 1.3;
      g.fillRect(hash2(i, 7) * S, hash2(i, 8) * S, sz, sz);
    }
  }

  function drawShell(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.rotate((h(2) - 0.5) * 0.9);
    c.fillStyle = "rgba(90,60,20,0.22)";
    c.beginPath();
    c.ellipse(2 * s, 6 * s, 14 * s, 5 * s, 0, 0, TAU);
    c.fill();
    const cols = ["#ffd9d2", "#ffe9d6", "#f7c1c9", "#fff3e0"];
    c.fillStyle = cols[Math.floor(h(3) * cols.length)];
    c.strokeStyle = "#9c5a4a";
    c.lineWidth = 1.6 * s;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(0, 8 * s);
    c.lineTo(-15 * s, -3 * s);
    c.quadraticCurveTo(-10 * s, -14 * s, 0, -15 * s);
    c.quadraticCurveTo(10 * s, -14 * s, 15 * s, -3 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = "rgba(156,90,74,0.55)";
    c.lineWidth = 1.2 * s;
    for (const dx of [-8, 0, 8]) {
      c.beginPath();
      c.moveTo(0, 8 * s);
      c.lineTo(dx * s, -12 * s);
      c.stroke();
    }
    c.restore();
  }

  function drawStarfish(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.rotate((h(2) - 0.5) * 1.4);
    c.fillStyle = "rgba(90,60,20,0.22)";
    c.beginPath();
    c.ellipse(2 * s, 4 * s, 15 * s, 10 * s, 0, 0, TAU);
    c.fill();
    c.fillStyle = h(3) < 0.5 ? "#ff8a5c" : "#ff6f91";
    c.strokeStyle = "#8c3a22";
    c.lineWidth = 1.8 * s;
    c.lineJoin = "round";
    c.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = -Math.PI / 2 + (i / 10) * TAU;
      const rad = (i % 2 === 0 ? 17 : 7) * s;
      const px = Math.cos(a) * rad, py = Math.sin(a) * rad;
      if (i === 0) c.moveTo(px, py);
      else c.lineTo(px, py);
    }
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "rgba(255,240,190,0.85)";
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI / 2 + (i / 5) * TAU;
      c.beginPath();
      c.arc(Math.cos(a) * 8 * s, Math.sin(a) * 8 * s, 1.6 * s, 0, TAU);
      c.fill();
    }
    c.restore();
  }

  function drawPalm(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(60,40,10,0.2)";
    c.beginPath();
    c.ellipse(8 * s, 22 * s, 40 * s, 12 * s, 0, 0, TAU);
    c.fill();
    // Tronc courbé
    c.lineCap = "round";
    c.strokeStyle = "#6d4423";
    c.lineWidth = 12 * s;
    c.beginPath();
    c.moveTo(0, 24 * s);
    c.quadraticCurveTo(-4 * s, -6 * s, 10 * s, -30 * s);
    c.stroke();
    c.strokeStyle = "#9a6a3a";
    c.lineWidth = 7 * s;
    c.beginPath();
    c.moveTo(0, 24 * s);
    c.quadraticCurveTo(-4 * s, -6 * s, 10 * s, -30 * s);
    c.stroke();
    c.strokeStyle = "rgba(70,40,18,0.55)";
    c.lineWidth = 1.6 * s;
    for (let i = 1; i <= 4; i++) {
      const t = i / 5;
      const px = -2 + 6 * t + 8 * t * t, py = 24 - 54 * t;
      c.beginPath();
      c.moveTo((px - 5) * s, py * s);
      c.lineTo((px + 5) * s, (py - 1.5) * s);
      c.stroke();
    }
    // Palmes
    const cx = 10 * s, cy = -30 * s;
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI * 0.92 + (i / 5) * Math.PI * 0.84 + (h(4) - 0.5) * 0.2;
      const len = (30 + h(10 + i) * 10) * s;
      c.save();
      c.translate(cx, cy);
      c.rotate(a + Math.PI / 2);
      c.fillStyle = i % 2 ? "#2e8b57" : "#3aa364";
      c.strokeStyle = "#1c5735";
      c.lineWidth = 1.8 * s;
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(11 * s, -len * 0.55, 0, -len);
      c.quadraticCurveTo(-11 * s, -len * 0.55, 0, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "rgba(20,60,35,0.6)";
      c.lineWidth = 1.2 * s;
      c.beginPath();
      c.moveTo(0, -2 * s);
      c.lineTo(0, -len * 0.9);
      c.stroke();
      c.restore();
    }
    // Noix de coco
    c.fillStyle = "#5a3418";
    c.strokeStyle = "#2e1a0c";
    c.lineWidth = 1.5 * s;
    for (const [dx, dy] of [[-6, 3], [4, 5]]) {
      c.beginPath();
      c.arc(cx + dx * s, cy + dy * s, 5.5 * s, 0, TAU);
      c.fill();
      c.stroke();
    }
    c.restore();
  }

  function drawParasol(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(60,40,10,0.22)";
    c.beginPath();
    c.ellipse(14 * s, 22 * s, 34 * s, 11 * s, 0, 0, TAU);
    c.fill();
    c.strokeStyle = "#8a5a2e";
    c.lineWidth = 4 * s;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(8 * s, 20 * s);
    c.lineTo(-2 * s, -22 * s);
    c.stroke();
    c.save();
    c.translate(-8 * s, -24 * s);
    c.rotate(-0.18);
    const R = 34 * s;
    const cols = h(3) < 0.5 ? ["#ff5a5f", "#fff6ea"] : ["#ffb02e", "#fff6ea"];
    for (let i = 0; i < 8; i++) {
      c.fillStyle = cols[i % 2];
      c.beginPath();
      c.moveTo(0, 0);
      c.arc(0, 0, R, (i / 8) * TAU, ((i + 1) / 8) * TAU);
      c.closePath();
      c.fill();
    }
    c.strokeStyle = "#7a3b1e";
    c.lineWidth = 2 * s;
    c.beginPath();
    c.arc(0, 0, R, 0, TAU);
    c.stroke();
    c.fillStyle = "#ffd166";
    c.beginPath();
    c.arc(0, 0, 4.5 * s, 0, TAU);
    c.fill();
    c.stroke();
    c.restore();
    c.restore();
  }

  // ============================================================
  //  3. CARRIÈRE (cailloux)
  // ============================================================
  function buildQuarry(g, S) {
    g.fillStyle = "#7d7f88";
    g.fillRect(0, 0, S, S);
    patches(g, S, [
      [100, 130, 150, "rgba(160,162,172,0.5)"],
      [400, 320, 170, "rgba(95,97,106,0.55)"],
      [300, 70, 130, "rgba(150,146,140,0.4)"],
      [120, 430, 140, "rgba(98,100,110,0.5)"],
      [470, 470, 120, "rgba(170,172,180,0.45)"],
    ]);
    const cols = ["#9b9da6", "#8a8c95", "#b0b2ba", "#6d6f78", "#a79c8f", "#c0c2c9"];
    for (let i = 0; i < 380; i++) {
      const x = hash2(i, 11) * S, y = hash2(i, 12) * S;
      const rx = 1.6 + hash2(i, 13) * 3.4, ry = rx * (0.6 + hash2(i, 14) * 0.3);
      g.fillStyle = "rgba(30,30,36,0.35)";
      g.beginPath();
      g.ellipse(x + 0.8, y + 1, rx, ry, 0, 0, TAU);
      g.fill();
      g.fillStyle = cols[i % cols.length];
      g.beginPath();
      g.ellipse(x, y, rx, ry, 0, 0, TAU);
      g.fill();
    }
    g.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      let x = hash2(i, 21) * S, y = hash2(i, 22) * S, a = hash2(i, 23) * TAU;
      g.strokeStyle = "rgba(40,40,48,0.35)";
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(x, y);
      for (let s = 0; s < 4; s++) {
        a += (hash2(i * 7 + s, 24) - 0.5) * 1.1;
        x += Math.cos(a) * (10 + hash2(i + s, 25) * 14);
        y += Math.sin(a) * (10 + hash2(i + s, 26) * 14);
        g.lineTo(x, y);
      }
      g.stroke();
    }
  }

  function drawBoulder(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.rotate((h(2) - 0.5) * 0.7);
    c.fillStyle = "rgba(0,0,0,0.24)";
    c.beginPath();
    c.ellipse(3 * s, 14 * s, 32 * s, 11 * s, 0, 0, TAU);
    c.fill();
    const pts = [[-28, 8], [-30, -6], [-16, -20], [4, -24], [22, -14], [30, 2], [22, 13], [2, 17]];
    c.fillStyle = "#8f929c";
    c.strokeStyle = "#4b4e59";
    c.lineWidth = 2.2 * s;
    c.lineJoin = "round";
    c.beginPath();
    pts.forEach(([px, py], i) => (i ? c.lineTo(px * s, py * s) : c.moveTo(px * s, py * s)));
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "rgba(210,214,224,0.55)";
    c.beginPath();
    c.moveTo(-24 * s, -6 * s);
    c.lineTo(-14 * s, -18 * s);
    c.lineTo(2 * s, -21 * s);
    c.lineTo(-8 * s, -8 * s);
    c.closePath();
    c.fill();
    c.fillStyle = "rgba(60,62,74,0.4)";
    c.beginPath();
    c.moveTo(22 * s, 1 * s);
    c.lineTo(28 * s, 3 * s);
    c.lineTo(20 * s, 12 * s);
    c.lineTo(4 * s, 15 * s);
    c.lineTo(12 * s, 3 * s);
    c.closePath();
    c.fill();
    c.strokeStyle = "rgba(60,62,74,0.5)";
    c.lineWidth = 1.4 * s;
    c.beginPath();
    c.moveTo(-8 * s, -8 * s);
    c.lineTo(2 * s, 2 * s);
    c.lineTo(12 * s, 3 * s);
    c.stroke();
    c.restore();
  }

  function drawSlab(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.rotate((h(2) - 0.5) * 1.2);
    c.fillStyle = "rgba(0,0,0,0.2)";
    c.beginPath();
    c.ellipse(2 * s, 6 * s, 24 * s, 14 * s, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#9fa2ac";
    c.strokeStyle = "#4b4e59";
    c.lineWidth = 2 * s;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-22 * s, -8 * s);
    c.lineTo(20 * s, -11 * s);
    c.lineTo(24 * s, 8 * s);
    c.lineTo(-18 * s, 11 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.strokeStyle = "rgba(70,72,84,0.55)";
    c.lineWidth = 1.4 * s;
    c.beginPath();
    c.moveTo(-10 * s, -9 * s);
    c.lineTo(-4 * s, 0);
    c.lineTo(-8 * s, 10 * s);
    c.stroke();
    c.fillStyle = "rgba(220,224,232,0.4)";
    c.beginPath();
    c.moveTo(-20 * s, -6 * s);
    c.lineTo(18 * s, -9 * s);
    c.lineTo(16 * s, -5 * s);
    c.lineTo(-18 * s, -2 * s);
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawDryTuft(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.lineCap = "round";
    const n = 5 + Math.floor(h(2) * 4);
    for (let i = 0; i < n; i++) {
      const bx = (h(10 + i) - 0.5) * 14 * s;
      c.strokeStyle = i % 2 ? "#9a8a4a" : "#c2b065";
      c.lineWidth = 2.2 * s;
      c.beginPath();
      c.moveTo(bx, 0);
      c.quadraticCurveTo(bx * 0.4, -8 * s, bx + (h(20 + i) - 0.5) * 16 * s, -(9 + h(30 + i) * 9) * s);
      c.stroke();
    }
    c.restore();
  }

  // ============================================================
  //  4. FORÊT
  // ============================================================
  function buildForest(g, S) {
    g.fillStyle = "#234a2d";
    g.fillRect(0, 0, S, S);
    patches(g, S, [
      [90, 120, 150, "rgba(50,98,62,0.7)"],
      [380, 300, 170, "rgba(22,52,32,0.7)"],
      [300, 70, 130, "rgba(42,88,56,0.6)"],
      [120, 430, 140, "rgba(20,50,32,0.65)"],
      [470, 470, 120, "rgba(56,104,64,0.55)"],
    ]);
    const cols = [
      "rgba(150,104,48,0.65)", "rgba(192,134,58,0.55)", "rgba(104,70,36,0.6)",
      "rgba(196,158,70,0.5)", "rgba(120,150,70,0.45)",
    ];
    for (let i = 0; i < 150; i++) {
      const x = hash2(i, 31) * S, y = hash2(i, 32) * S, a = hash2(i, 33) * TAU;
      const sz = 2 + hash2(i, 34) * 2.6;
      g.fillStyle = cols[i % cols.length];
      g.beginPath();
      g.ellipse(x, y, sz * 1.6, sz * 0.8, a, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 160; i++) {
      g.fillStyle = i % 2 ? "rgba(96,150,78,0.4)" : "rgba(16,40,26,0.45)";
      g.beginPath();
      g.arc(hash2(i, 41) * S, hash2(i, 42) * S, 1 + hash2(i, 43) * 1.6, 0, TAU);
      g.fill();
    }
  }

  function drawMushroom(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(0,0,0,0.25)";
    c.beginPath();
    c.ellipse(2 * s, 5 * s, 13 * s, 4.5 * s, 0, 0, TAU);
    c.fill();
    const cols = [["#e2453f", "#fff3e2"], ["#c96a2e", "#ffe2b8"], ["#8f5fd6", "#f1e4ff"]];
    const pick = cols[Math.floor(h(2) * cols.length)];
    // Petit cousin
    c.fillStyle = "#f2e3c4";
    c.strokeStyle = "#4a3320";
    c.lineWidth = 1.6 * s;
    c.lineJoin = "round";
    c.beginPath();
    c.rect(12 * s, -1 * s, 4.5 * s, 8 * s);
    c.fill();
    c.stroke();
    c.fillStyle = pick[0];
    c.beginPath();
    c.moveTo(8 * s, 0);
    c.quadraticCurveTo(9 * s, -9 * s, 14 * s, -9 * s);
    c.quadraticCurveTo(19 * s, -9 * s, 21 * s, 0);
    c.closePath();
    c.fill();
    c.stroke();
    // Grand champignon
    c.fillStyle = "#f2e3c4";
    c.beginPath();
    c.moveTo(-4 * s, 6 * s);
    c.quadraticCurveTo(-5 * s, -5 * s, -3 * s, -8 * s);
    c.lineTo(3 * s, -8 * s);
    c.quadraticCurveTo(5 * s, -5 * s, 4 * s, 6 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = pick[0];
    c.beginPath();
    c.moveTo(-15 * s, -7 * s);
    c.quadraticCurveTo(-13 * s, -23 * s, 0, -24 * s);
    c.quadraticCurveTo(13 * s, -23 * s, 15 * s, -7 * s);
    c.quadraticCurveTo(0, -11 * s, -15 * s, -7 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = pick[1];
    for (const [dx, dy, rad] of [[-7, -15, 2.6], [2, -19, 2.2], [8, -13, 2.4], [-1, -11, 1.8]]) {
      c.beginPath();
      c.arc(dx * s, dy * s, rad * s, 0, TAU);
      c.fill();
    }
    c.restore();
  }

  function drawFern(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.lineCap = "round";
    c.lineJoin = "round";
    for (let i = 0; i < 6; i++) {
      const a = -Math.PI / 2 + (i - 2.5) * 0.36 + (h(2) - 0.5) * 0.2;
      const len = (26 + h(10 + i) * 12) * s;
      const ex = Math.cos(a) * len, ey = Math.sin(a) * len;
      c.strokeStyle = "#1e5634";
      c.lineWidth = 5 * s;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(ex * 0.4, ey * 0.75, ex, ey);
      c.stroke();
      c.strokeStyle = i % 2 ? "#3f9150" : "#57ab5d";
      c.lineWidth = 2.6 * s;
      c.beginPath();
      c.moveTo(0, 0);
      c.quadraticCurveTo(ex * 0.4, ey * 0.75, ex, ey);
      c.stroke();
      c.fillStyle = i % 2 ? "#4a9d58" : "#63b567";
      for (let k = 1; k <= 4; k++) {
        const t = k / 5;
        const px = 2 * (1 - t) * t * (ex * 0.4) + t * t * ex;
        const py = 2 * (1 - t) * t * (ey * 0.75) + t * t * ey;
        c.beginPath();
        c.ellipse(px - 3 * s, py, 4.5 * s, 2 * s, a + 0.6, 0, TAU);
        c.fill();
        c.beginPath();
        c.ellipse(px + 3 * s, py, 4.5 * s, 2 * s, a - 0.6, 0, TAU);
        c.fill();
      }
    }
    c.restore();
  }

  function drawStump(c, x, y, s) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(0,0,0,0.25)";
    c.beginPath();
    c.ellipse(3 * s, 10 * s, 24 * s, 9 * s, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#5b3b21";
    c.strokeStyle = "#2c1a0b";
    c.lineWidth = 2 * s;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-18 * s, -4 * s);
    c.lineTo(-20 * s, 8 * s);
    c.quadraticCurveTo(0, 16 * s, 20 * s, 8 * s);
    c.lineTo(18 * s, -4 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#c69a5e";
    c.beginPath();
    c.ellipse(0, -4 * s, 18 * s, 8 * s, 0, 0, TAU);
    c.fill();
    c.stroke();
    c.strokeStyle = "#9a6e3c";
    c.lineWidth = 1.4 * s;
    for (const rad of [12, 7, 3]) {
      c.beginPath();
      c.ellipse(0, -4 * s, rad * s, rad * 0.44 * s, 0, 0, TAU);
      c.stroke();
    }
    c.restore();
  }

  function drawForestTree(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(0,0,0,0.28)";
    c.beginPath();
    c.ellipse(4 * s, 18 * s, 42 * s, 14 * s, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#55351d";
    c.strokeStyle = "#2a1709";
    c.lineWidth = 2.2 * s;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-9 * s, 18 * s);
    c.quadraticCurveTo(-6 * s, 0, -7 * s, -10 * s);
    c.lineTo(7 * s, -10 * s);
    c.quadraticCurveTo(6 * s, 0, 9 * s, 18 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(-9 * s, 16 * s);
    c.lineTo(-17 * s, 21 * s);
    c.lineTo(-6 * s, 21 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.beginPath();
    c.moveTo(9 * s, 16 * s);
    c.lineTo(17 * s, 21 * s);
    c.lineTo(6 * s, 21 * s);
    c.closePath();
    c.fill();
    c.stroke();
    const blobs = [[-26, -26, 24], [26, -26, 24], [0, -42, 30], [0, -18, 26], [-18, -40, 18], [20, -42, 18]];
    for (const [bx, by, br] of blobs) {
      c.fillStyle = "#163c26";
      c.beginPath();
      c.arc(bx * s, by * s, br * s, 0, TAU);
      c.fill();
    }
    for (const [bx, by, br] of blobs) {
      c.fillStyle = "#245c38";
      c.beginPath();
      c.arc((bx - 2) * s, (by - 4) * s, br * 0.84 * s, 0, TAU);
      c.fill();
    }
    c.fillStyle = "#3c7d4b";
    for (const [bx, by, br] of [[-26, -34, 11], [-2, -58, 14], [24, -38, 10], [-10, -26, 9]]) {
      c.beginPath();
      c.arc(bx * s, by * s, br * s, 0, TAU);
      c.fill();
    }
    // Petits champignons lumineux au pied de l'arbre
    c.fillStyle = "#7df9ff";
    for (const [dx, dy] of [[15, 12], [20, 15], [25, 11]]) {
      c.beginPath();
      c.arc(dx * s, dy * s, 1.8 * s, 0, TAU);
      c.fill();
    }
    c.restore();
  }

  // ============================================================
  //  5. NEIGE
  // ============================================================
  function buildSnow(g, S) {
    g.fillStyle = "#cfdfeb";
    g.fillRect(0, 0, S, S);
    patches(g, S, [
      [100, 130, 160, "rgba(244,251,255,0.8)"],
      [390, 320, 180, "rgba(176,204,224,0.6)"],
      [300, 70, 130, "rgba(240,249,255,0.65)"],
      [120, 430, 140, "rgba(168,196,218,0.55)"],
      [470, 470, 120, "rgba(248,253,255,0.7)"],
    ]);
    g.lineCap = "round";
    for (let i = 0; i < 46; i++) {
      const x = hash2(i, 51) * S, y = hash2(i, 52) * S, w = 26 + hash2(i, 53) * 46;
      g.strokeStyle = i % 2 ? "rgba(150,182,208,0.4)" : "rgba(255,255,255,0.75)";
      g.lineWidth = 2;
      g.beginPath();
      g.moveTo(x, y);
      g.quadraticCurveTo(x + w / 2, y - 7, x + w, y);
      g.stroke();
    }
    for (let i = 0; i < 120; i++) {
      g.fillStyle = i % 4 === 0 ? "rgba(255,255,255,0.95)" : "rgba(255,255,255,0.55)";
      const rad = 0.8 + hash2(i, 63) * 1.6;
      g.beginPath();
      g.arc(hash2(i, 61) * S, hash2(i, 62) * S, rad, 0, TAU);
      g.fill();
    }
  }

  function drawPine(c, x, y, s) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(40,70,100,0.24)";
    c.beginPath();
    c.ellipse(5 * s, 18 * s, 32 * s, 11 * s, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#6b4a2b";
    c.strokeStyle = "#3a2714";
    c.lineWidth = 2 * s;
    c.beginPath();
    c.rect(-4 * s, 8 * s, 8 * s, 11 * s);
    c.fill();
    c.stroke();
    const tiers = [[-44, 12], [-28, 20], [-10, 26]];
    for (let i = 0; i < 3; i++) {
      const [ty, hw] = tiers[i];
      const baseY = ty + 30;
      c.fillStyle = i === 0 ? "#2c6b70" : i === 1 ? "#2f7378" : "#337b80";
      c.strokeStyle = "#173f46";
      c.lineWidth = 2.2 * s;
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(0, ty * s);
      c.lineTo(hw * s, baseY * s);
      c.lineTo(-hw * s, baseY * s);
      c.closePath();
      c.fill();
      c.stroke();
      c.strokeStyle = "#f6fbff";
      c.lineWidth = 4.5 * s;
      c.lineCap = "round";
      c.beginPath();
      c.moveTo(0.5 * s, (ty + 4) * s);
      c.lineTo(hw * 0.62 * s, (baseY - 4) * s);
      c.stroke();
      c.beginPath();
      c.moveTo(0.5 * s, (ty + 4) * s);
      c.lineTo(-hw * 0.62 * s, (baseY - 4) * s);
      c.stroke();
      c.beginPath();
      c.moveTo(-hw * 0.8 * s, (baseY - 2) * s);
      c.quadraticCurveTo(0, (baseY + 3) * s, hw * 0.8 * s, (baseY - 2) * s);
      c.stroke();
    }
    c.restore();
  }

  function drawSnowman(c, x, y, s) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(40,70,100,0.24)";
    c.beginPath();
    c.ellipse(3 * s, 16 * s, 20 * s, 7 * s, 0, 0, TAU);
    c.fill();
    c.strokeStyle = "#5b7d99";
    c.lineWidth = 2 * s;
    c.fillStyle = "#f9fdff";
    c.beginPath();
    c.arc(0, 8 * s, 15 * s, 0, TAU);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(0, -10 * s, 11 * s, 0, TAU);
    c.fill();
    c.stroke();
    c.beginPath();
    c.arc(0, -25 * s, 8 * s, 0, TAU);
    c.fill();
    c.stroke();
    // Écharpe
    c.strokeStyle = "#e2453f";
    c.lineWidth = 5 * s;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(-10 * s, -17 * s);
    c.quadraticCurveTo(0, -13 * s, 10 * s, -17 * s);
    c.stroke();
    c.beginPath();
    c.moveTo(7 * s, -16 * s);
    c.lineTo(11 * s, -4 * s);
    c.stroke();
    // Yeux et boutons
    c.fillStyle = "#2a2f3a";
    c.beginPath();
    c.arc(-3 * s, -27 * s, 1.5 * s, 0, TAU);
    c.fill();
    c.beginPath();
    c.arc(3 * s, -27 * s, 1.5 * s, 0, TAU);
    c.fill();
    c.beginPath();
    c.arc(0, 4 * s, 1.8 * s, 0, TAU);
    c.fill();
    c.beginPath();
    c.arc(0, 11 * s, 1.8 * s, 0, TAU);
    c.fill();
    // Nez carotte
    c.fillStyle = "#ff8a2e";
    c.strokeStyle = "#8c4a10";
    c.lineWidth = 1.2 * s;
    c.beginPath();
    c.moveTo(0, -25 * s);
    c.lineTo(9 * s, -23 * s);
    c.lineTo(0, -21 * s);
    c.closePath();
    c.fill();
    c.stroke();
    // Bonnet
    c.fillStyle = "#2b6cb0";
    c.strokeStyle = "#173f66";
    c.lineWidth = 1.8 * s;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-8 * s, -31 * s);
    c.quadraticCurveTo(-6 * s, -42 * s, 1 * s, -43 * s);
    c.quadraticCurveTo(8 * s, -40 * s, 8 * s, -31 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#f9fdff";
    c.beginPath();
    c.arc(1 * s, -44 * s, 3 * s, 0, TAU);
    c.fill();
    c.stroke();
    c.restore();
  }

  function drawIce(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(40,70,100,0.2)";
    c.beginPath();
    c.ellipse(2 * s, 8 * s, 20 * s, 7 * s, 0, 0, TAU);
    c.fill();
    for (let i = 0; i < 4; i++) {
      const a = -Math.PI / 2 + (i - 1.5) * 0.42 + (h(2) - 0.5) * 0.2;
      const len = (14 + h(10 + i) * 16) * s;
      c.save();
      c.rotate(a + Math.PI / 2);
      c.fillStyle = i % 2 ? "#8fd8ff" : "#b9ecff";
      c.strokeStyle = "#3f86b8";
      c.lineWidth = 1.6 * s;
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(-5 * s, 0);
      c.lineTo(0, -len);
      c.lineTo(5 * s, 0);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "rgba(255,255,255,0.7)";
      c.beginPath();
      c.moveTo(-1.5 * s, -2 * s);
      c.lineTo(0, -len * 0.8);
      c.lineTo(1.5 * s, -2 * s);
      c.closePath();
      c.fill();
      c.restore();
    }
    c.restore();
  }

  function drawSnowRock(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.rotate((h(2) - 0.5) * 0.5);
    c.fillStyle = "rgba(40,70,100,0.22)";
    c.beginPath();
    c.ellipse(2 * s, 6 * s, 17 * s, 6 * s, 0, 0, TAU);
    c.fill();
    c.fillStyle = "#7f93a6";
    c.strokeStyle = "#48607a";
    c.lineWidth = 1.8 * s;
    c.lineJoin = "round";
    c.beginPath();
    c.moveTo(-15 * s, 5 * s);
    c.quadraticCurveTo(-16 * s, -6 * s, -4 * s, -9 * s);
    c.quadraticCurveTo(10 * s, -11 * s, 15 * s, -2 * s);
    c.quadraticCurveTo(16 * s, 6 * s, 4 * s, 7 * s);
    c.closePath();
    c.fill();
    c.stroke();
    c.fillStyle = "#f6fbff";
    c.beginPath();
    c.moveTo(-14 * s, 0);
    c.quadraticCurveTo(-11 * s, -9 * s, -2 * s, -10 * s);
    c.quadraticCurveTo(8 * s, -10 * s, 13 * s, -3 * s);
    c.quadraticCurveTo(2 * s, -5 * s, -6 * s, -2 * s);
    c.closePath();
    c.fill();
    c.restore();
  }

  // ============================================================
  //  6. VOLCAN
  // ============================================================
  function buildVolcano(g, S) {
    g.fillStyle = "#302127";
    g.fillRect(0, 0, S, S);
    patches(g, S, [
      [100, 130, 150, "rgba(64,42,50,0.7)"],
      [390, 320, 170, "rgba(24,14,20,0.6)"],
      [300, 70, 130, "rgba(84,46,40,0.45)"],
      [120, 430, 140, "rgba(22,13,18,0.6)"],
      [470, 470, 120, "rgba(72,44,48,0.6)"],
    ]);
    g.lineCap = "round";
    for (let i = 0; i < 18; i++) {
      let x = hash2(i, 71) * S, y = hash2(i, 72) * S, a = hash2(i, 73) * TAU;
      g.strokeStyle = "rgba(255,122,31,0.28)";
      g.lineWidth = 2.2;
      g.beginPath();
      g.moveTo(x, y);
      for (let s = 0; s < 3; s++) {
        a += (hash2(i * 5 + s, 74) - 0.5) * 1.2;
        x += Math.cos(a) * (8 + hash2(i + s, 75) * 12);
        y += Math.sin(a) * (8 + hash2(i + s, 76) * 12);
        g.lineTo(x, y);
      }
      g.stroke();
    }
    for (let i = 0; i < 90; i++) {
      g.fillStyle = i % 3 ? "rgba(255,140,50,0.5)" : "rgba(255,214,110,0.7)";
      const sz = 1 + hash2(i, 81) * 1.6;
      g.beginPath();
      g.arc(hash2(i, 82) * S, hash2(i, 83) * S, sz, 0, TAU);
      g.fill();
    }
    for (let i = 0; i < 260; i++) {
      g.fillStyle = i % 2 ? "rgba(16,10,14,0.5)" : "rgba(92,66,74,0.4)";
      const sz = 1.5 + hash2(i, 84) * 2.4;
      g.fillRect(hash2(i, 85) * S, hash2(i, 86) * S, sz, sz);
    }
  }

  function drawLavaCrack(c, x, y, s, h, time) {
    c.save();
    c.translate(x, y);
    const pulse = 0.65 + 0.35 * Math.sin(time * 2.4 + h(2) * TAU);
    const pts = [[0, 0]];
    let px = 0, py = 0, a = (h(3) - 0.5) * 1.2;
    for (let i = 1; i <= 4; i++) {
      a += (h(10 + i) - 0.5) * 1.3;
      px += Math.cos(a) * 15 * s;
      py += Math.sin(a) * 13 * s;
      pts.push([px, py]);
    }
    c.lineCap = "round";
    c.lineJoin = "round";
    c.shadowColor = "#ff7a1f";
    c.shadowBlur = 12 * pulse;
    c.strokeStyle = "rgba(255,122,31,0.85)";
    c.lineWidth = 7 * s;
    c.beginPath();
    pts.forEach(([qx, qy], i) => (i ? c.lineTo(qx, qy) : c.moveTo(qx, qy)));
    c.stroke();
    c.strokeStyle = `rgba(255,214,110,${0.75 + 0.25 * pulse})`;
    c.lineWidth = 2.6 * s;
    c.beginPath();
    pts.forEach(([qx, qy], i) => (i ? c.lineTo(qx, qy) : c.moveTo(qx, qy)));
    c.stroke();
    c.restore();
  }

  function drawLavaPool(c, x, y, s, h, time) {
    c.save();
    c.translate(x, y);
    const pulse = 0.5 + 0.5 * Math.sin(time * 2 + h(2) * TAU);
    c.fillStyle = "#1c1014";
    c.beginPath();
    c.ellipse(0, 0, 26 * s, 16 * s, 0, 0, TAU);
    c.fill();
    c.shadowColor = "#ff7a1f";
    c.shadowBlur = 10 + pulse * 8;
    const grad = c.createRadialGradient(0, 0, 1, 0, 0, 22 * s);
    grad.addColorStop(0, "#ffe27a");
    grad.addColorStop(0.5, "#ff9a24");
    grad.addColorStop(1, "#d43c12");
    c.fillStyle = grad;
    c.beginPath();
    c.ellipse(0, 0, 20 * s, 11.5 * s, 0, 0, TAU);
    c.fill();
    c.shadowBlur = 0;
    c.fillStyle = "rgba(255,236,170,0.85)";
    for (let i = 0; i < 3; i++) {
      const bx = (h(5 + i) - 0.5) * 26 * s, by = (h(9 + i) - 0.5) * 12 * s;
      const br = (1.4 + h(13 + i) * 1.8) * s * (0.8 + 0.2 * Math.sin(time * 3 + i));
      c.beginPath();
      c.arc(bx, by, br, 0, TAU);
      c.fill();
    }
    c.restore();
  }

  function drawObsidian(c, x, y, s, h) {
    c.save();
    c.translate(x, y);
    c.rotate((h(2) - 0.5) * 0.8);
    c.fillStyle = "rgba(0,0,0,0.3)";
    c.beginPath();
    c.ellipse(2 * s, 8 * s, 22 * s, 8 * s, 0, 0, TAU);
    c.fill();
    const shards = [[-14, 6, -20, -18, 0, 8], [2, 8, -4, -28, 14, 8], [12, 8, 20, -12, 24, 8]];
    for (const [x1, y1, tx, ty, x2, y2] of shards) {
      c.fillStyle = "#1d1822";
      c.strokeStyle = "#0c0a10";
      c.lineWidth = 1.8 * s;
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo(x1 * s, y1 * s);
      c.lineTo(tx * s, ty * s);
      c.lineTo(x2 * s, y2 * s);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "rgba(155,110,200,0.55)";
      c.beginPath();
      c.moveTo((x1 * 0.5 + tx * 0.5) * s, (y1 * 0.5 + ty * 0.5) * s);
      c.lineTo(tx * s, ty * s);
      c.lineTo(tx * 0.85 * s, ty * 0.2 * s);
      c.closePath();
      c.fill();
    }
    c.restore();
  }

  function drawBasalt(c, x, y, s) {
    c.save();
    c.translate(x, y);
    c.fillStyle = "rgba(0,0,0,0.28)";
    c.beginPath();
    c.ellipse(2 * s, 8 * s, 24 * s, 8 * s, 0, 0, TAU);
    c.fill();
    const cols = [[-15, 0, 7], [0, -2, 8], [15, 1, 7]];
    for (const [dx, dy, w] of cols) {
      c.fillStyle = "#3d2c33";
      c.strokeStyle = "#150d11";
      c.lineWidth = 1.8 * s;
      c.lineJoin = "round";
      c.beginPath();
      c.moveTo((dx - w) * s, (dy + 7) * s);
      c.lineTo((dx - w) * s, (dy - 4) * s);
      c.lineTo(dx * s, (dy - 11) * s);
      c.lineTo((dx + w) * s, (dy - 4) * s);
      c.lineTo((dx + w) * s, (dy + 7) * s);
      c.closePath();
      c.fill();
      c.stroke();
      c.fillStyle = "#5a4249";
      c.beginPath();
      c.moveTo((dx - w) * s, (dy - 4) * s);
      c.lineTo(dx * s, (dy - 11) * s);
      c.lineTo((dx + w) * s, (dy - 4) * s);
      c.lineTo(dx * s, (dy - 1) * s);
      c.closePath();
      c.fill();
      c.strokeStyle = "rgba(255,140,50,0.75)";
      c.lineWidth = 2 * s;
      c.beginPath();
      c.moveTo((dx + w) * s, (dy + 2) * s);
      c.lineTo((dx + w + 4) * s, (dy + 8) * s);
      c.stroke();
    }
    c.restore();
  }

  // ============================================================
  //  LISTE DES BIOMES
  // ============================================================
  const BIOMES = [
    {
      name: "PRAIRIE",
      buildPattern: buildPrairie,
      drawDecor(c, l, t, rgt, b) {
        scanDecor(l, t, rgt, b, 1, 100, (pick, x, y, s, h) => {
          if (pick < 0.44) drawTuft(c, x, y, s, h);
          else if (pick < 0.62) drawFlowers(c, x, y, s, h);
          else if (pick < 0.81) drawBush(c, x, y, s, h);
          else if (pick < 0.92) drawMeadowRock(c, x, y, s, h);
          else drawMeadowTree(c, x, y, s, h);
        });
      },
    },
    {
      name: "PLAGE",
      buildPattern: buildBeach,
      drawDecor(c, l, t, rgt, b) {
        scanDecor(l, t, rgt, b, 2, 110, (pick, x, y, s, h) => {
          if (pick < 0.44) drawShell(c, x, y, s, h);
          else if (pick < 0.58) drawStarfish(c, x, y, s, h);
          else if (pick < 0.73) drawPebbles(c, x, y, s, h, 3, ["#b8a48c", "#9c8c7a", "#d6c3a8", "#a89a8a"], 30);
          else if (pick < 0.92) drawPalm(c, x, y, s, h);
          else drawParasol(c, x, y, s, h);
        });
      },
    },
    {
      name: "CARRIÈRE",
      buildPattern: buildQuarry,
      drawDecor(c, l, t, rgt, b) {
        scanDecor(l, t, rgt, b, 3, 110, (pick, x, y, s, h) => {
          if (pick < 0.48) drawPebbles(c, x, y, s, h, 6, ["#9b9da6", "#8a8c95", "#b0b2ba", "#6d6f78", "#a79c8f", "#6a6c75"], 44);
          else if (pick < 0.64) drawDryTuft(c, x, y, s, h);
          else if (pick < 0.88) drawBoulder(c, x, y, s, h);
          else drawSlab(c, x, y, s, h);
        });
      },
    },
    {
      name: "FORÊT",
      buildPattern: buildForest,
      drawDecor(c, l, t, rgt, b) {
        scanDecor(l, t, rgt, b, 4, 120, (pick, x, y, s, h) => {
          if (pick < 0.44) drawMushroom(c, x, y, s, h);
          else if (pick < 0.64) drawFern(c, x, y, s, h);
          else if (pick < 0.76) drawStump(c, x, y, s);
          else if (pick < 0.9) drawFlowers(c, x, y, s, h);
          else drawForestTree(c, x, y, s, h);
        });
      },
    },
    {
      name: "NEIGE",
      buildPattern: buildSnow,
      drawDecor(c, l, t, rgt, b) {
        scanDecor(l, t, rgt, b, 5, 110, (pick, x, y, s, h) => {
          if (pick < 0.44) drawSnowRock(c, x, y, s, h);
          else if (pick < 0.6) drawIce(c, x, y, s, h);
          else if (pick < 0.72) drawPebbles(c, x, y, s, h, 3, ["#8fa7bd", "#a9bfd2", "#7b93aa"], 28);
          else if (pick < 0.86) drawSnowman(c, x, y, s);
          else drawPine(c, x, y, s);
        });
      },
    },
    {
      name: "VOLCAN",
      buildPattern: buildVolcano,
      drawDecor(c, l, t, rgt, b, time) {
        scanDecor(l, t, rgt, b, 6, 110, (pick, x, y, s, h) => {
          if (pick < 0.5) drawLavaCrack(c, x, y, s, h, time);
          else if (pick < 0.66) drawObsidian(c, x, y, s, h);
          else if (pick < 0.84) drawBasalt(c, x, y, s);
          else drawLavaPool(c, x, y, s, h, time);
        });
      },
    },
  ];

  window.NeonBiomes = {
    count: BIOMES.length,
    get(index) {
      const n = BIOMES.length;
      return BIOMES[((index % n) + n) % n];
    },
  };
})();
