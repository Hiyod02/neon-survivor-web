/* ============================================================
   NEON SURVIVOR — skins « humains » ronds, dessinés en canvas
   Personnages de face, corps rond, bras ronds, tenues différentes.
   Expose window.NeonSkins.
   ============================================================ */
(() => {
  "use strict";

  const TAU = Math.PI * 2;
  let ctx = null;
  let hitFlash = false;

  function glow(color, blur) {
    ctx.shadowColor = color;
    ctx.shadowBlur = blur;
  }

  function noGlow() {
    ctx.shadowBlur = 0;
    ctx.shadowColor = "transparent";
  }

  // Flash blanc quand un ennemi est touché.
  const skin = (c) => (hitFlash ? "#ffffff" : c);

  function drawShadow(r) {
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(0, r * 0.95, r * 0.88, r * 0.28, 0, 0, TAU);
    ctx.fill();
  }

  // Capsule ronde (contour + remplissage), en unités du rayon du corps.
  function drawCapsule(x1, y1, x2, y2, w, fill, stroke, lw) {
    ctx.lineCap = "round";
    if (lw > 0) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = w + lw * 2;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();
    }
    ctx.strokeStyle = fill;
    ctx.lineWidth = w;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
  }

  // Bras rond terminé par une main ronde.
  function drawRoundArm(sx, sy, hx, hy, w, handR, fill, handFill, stroke, lw) {
    drawCapsule(sx, sy, hx, hy, w, fill, stroke, lw);
    ctx.fillStyle = handFill;
    ctx.beginPath();
    ctx.arc(hx, hy, handR, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(hx, hy, handR, 0, TAU);
    ctx.stroke();
  }

  // Corps rond de rayon 1 : dégradé simple, reflet et contour.
  function roundBody(fill, shade, stroke, lw) {
    ctx.fillStyle = skin(shade);
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.fill();
    noGlow();
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.clip();
    ctx.fillStyle = skin(fill);
    ctx.beginPath();
    ctx.arc(0, -0.14, 0.96, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.2)";
    ctx.beginPath();
    ctx.ellipse(-0.4, -0.56, 0.24, 0.11, -0.55, 0, TAU);
    ctx.fill();
    ctx.restore();
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 0, 1 - lw / 2, 0, TAU);
    ctx.stroke();
  }

  function bodyStroke(stroke, lw) {
    ctx.strokeStyle = stroke;
    ctx.lineWidth = lw;
    ctx.beginPath();
    ctx.arc(0, 0, 1 - lw / 2, 0, TAU);
    ctx.stroke();
  }

  // ---------- Joueur : skins achetables dans la boutique ----------
  // Chaque skin garde le même personnage rond, avec sa palette et son accessoire.
  const PLAYER_LOOKS = {
    eclaireur: {
      glow: "#00d5f0", out: "#0c3b5e",
      skinC: "#ffd2ab", skinSh: "#e2a172",
      jacket: "#f0fdff", jacketSh: "#a9def2", trim: "#17c6e8", collar: "#ffffff",
      hair: "#5f381c", hairHi: "#95602f", eye: "#25a7d6",
      gun: "#1c5a85", gunGlow: "#7df9ff", gunTip: "#e8feff",
    },
    monarque: {
      glow: "#ff3bd4", out: "#2a0420",
      skinC: "#efbc93", skinSh: "#cf9469",
      jacket: "#d23ba6", jacketSh: "#7e0f60", trim: "#ffd24a", collar: "#fff8f0",
      hair: "#f3efe6", hairHi: "#ffffff", eye: "#ffcf4a",
      crown: "#ffd24a", moustache: true,
      gun: "#5a1146", gunGlow: "#ffd24a", gunTip: "#fff3c4",
    },
    cyber: {
      glow: "#39ff88", out: "#070b1e",
      skinC: "#ffd2ab", skinSh: "#e2a172",
      jacket: "#2a2350", jacketSh: "#151030", trim: "#39ff88", collar: "#d7e8ff",
      hair: "#8fa8c8", hairHi: "#d7e8ff", eye: "#39ff88",
      visor: "#0b1a2a", visorGlow: "#39ff88",
      gun: "#123a2a", gunGlow: "#39ff88", gunTip: "#eafff2",
    },
    flamme: {
      glow: "#ff7a2a", out: "#3b0d04",
      skinC: "#f2b587", skinSh: "#c9875c",
      jacket: "#ff5a2a", jacketSh: "#b4230e", trim: "#ffd24a", collar: "#fff1d2",
      hair: "#2a1710", hairHi: "#6b3a1e", eye: "#ffb02e",
      band: "#ffe27a",
      gun: "#5a1c0a", gunGlow: "#ffd24a", gunTip: "#fff3c4",
    },
    // V2.5 : cinq nouveaux skins de la boutique.
    ombre: {
      glow: "#a45dff", out: "#0a0618",
      skinC: "#f0c9a6", skinSh: "#c99a76",
      jacket: "#2a2548", jacketSh: "#14102a", trim: "#a45dff", collar: "#3c3566",
      hair: "#171326", hairHi: "#4a3f7a", eye: "#c86bff", hood: "#3a2f6b",
      gun: "#1d1638", gunGlow: "#c86bff", gunTip: "#f3e8ff",
    },
    givre: {
      glow: "#7fe9ff", out: "#0a2f4a",
      skinC: "#ffe0c4", skinSh: "#e8b391",
      jacket: "#e8f8ff", jacketSh: "#8fc7e6", trim: "#4ad7ff", collar: "#ffffff",
      hair: "#dff2ff", hairHi: "#ffffff", eye: "#4ad7ff",
      scarf: "#4ad7ff", scarfSh: "#1f8fd0",
      gun: "#1c5a85", gunGlow: "#7df9ff", gunTip: "#e8feff",
    },
    samourai: {
      glow: "#ff4d4d", out: "#3a0606",
      skinC: "#f2c29b", skinSh: "#c98e63",
      jacket: "#c8202f", jacketSh: "#7a0d18", trim: "#ffd24a", collar: "#ffe9c4",
      hair: "#1a1010", hairHi: "#4a2c22", eye: "#ffd24a",
      band: "#ff3b3b", topknot: true,
      gun: "#4a0d14", gunGlow: "#ffd24a", gunTip: "#fff3c4",
    },
    mecha: {
      glow: "#ff4d9d", out: "#12161f",
      skinC: "#cfd8e6", skinSh: "#8b98ad",
      jacket: "#5a6b8c", jacketSh: "#2f3a52", trim: "#ff4d9d", collar: "#aebbd0",
      hair: "#6f7d96", hairHi: "#e6eefc", eye: "#ff4d9d",
      visor: "#101622", visorGlow: "#ff4d9d", noHair: true, antenna: true,
      gun: "#232b3b", gunGlow: "#ff4d9d", gunTip: "#ffe3f1",
    },
    phenix: {
      glow: "#ff9a3a", out: "#3a1004",
      skinC: "#ffd9b8", skinSh: "#dba27c",
      jacket: "#ff8a1f", jacketSh: "#b83a0a", trim: "#ffe27a", collar: "#fff3d6",
      hair: "#ffcf4a", hairHi: "#fff3b0", eye: "#ff5a2a",
      halo: "#ffe27a", wings: true,
      gun: "#5a1c0a", gunGlow: "#ffd24a", gunTip: "#fff3c4",
    },
  };

  function drawPlayer(c, p) {
    ctx = c;
    hitFlash = false;
    const look = PLAYER_LOOKS[p.skin] || PLAYER_LOOKS.eclaireur;
    const bob = Math.sin(p.bob) * 1.4;
    const blink = p.invuln > 0 && Math.floor(p.invuln * 18) % 2 === 0;

    ctx.save();
    ctx.translate(p.x, p.y + bob);
    ctx.globalAlpha = blink ? 0.28 : 1;
    ctx.scale(p.r, p.r);

    // Ombre
    ctx.fillStyle = "rgba(0,0,0,0.38)";
    ctx.beginPath();
    ctx.ellipse(0, 1.22, 0.88, 0.27, 0, 0, TAU);
    ctx.fill();

    glow(look.glow, 16);
    const out = look.out;
    const skinC = look.skinC, skinSh = look.skinSh;
    const jacket = look.jacket, jacketSh = look.jacketSh, trim = look.trim;
    const hair = look.hair, hairHi = look.hairHi;

    // V2.5 : ailes de feu (skin PHÉNIX), dessinées derrière le corps et les bras.
    if (look.wings) {
      const flap = Math.sin((p.bob || 0) * 1.3) * 0.07;
      const wingCols = ["#ff6a1f", "#ffb02e", "#ffe27a"];
      const wingLen = [1.12, 0.86, 0.58];
      for (const s of [-1, 1]) {
        ctx.save();
        ctx.scale(s, 1);
        for (let i = 0; i < 3; i++) {
          const wl = wingLen[i];
          const ty = -0.95 + flap * (1 + i * 0.4) + i * 0.2;
          ctx.fillStyle = skin(wingCols[i]);
          ctx.beginPath();
          ctx.moveTo(0.42, 0.34);
          ctx.quadraticCurveTo(0.9, -0.12 - i * 0.05, wl + 0.35, ty);
          ctx.quadraticCurveTo(0.82 + i * 0.05, ty + 0.38 + i * 0.06, 0.42, 0.06 - i * 0.08);
          ctx.closePath();
          ctx.fill();
          ctx.strokeStyle = out;
          ctx.lineWidth = 0.085;
          ctx.lineJoin = "round";
          ctx.stroke();
        }
        ctx.restore();
      }
    }

    // Deux bras-tireurs : un blaster dans chaque main, tous les deux orientés vers la cible.
    // Plus de bras inutile : les deux armes servent et reculent ensemble au tir.
    const mz = p.muzzle > 0 ? Math.min(1, p.muzzle / 0.07) : 0;
    const recoil = mz * 0.1;
    ctx.save();
    ctx.rotate(p.aim);
    for (const s of [-1, 1]) {
      const gy = s * 0.3;
      // Manche, poignet et blaster
      drawCapsule(0.34, s * 0.48, 1.0 - recoil, gy, 0.26, skin(jacket), out, 0.1);
      drawCapsule(0.82 - recoil, gy, 1.0 - recoil, gy, 0.28, skin(trim), out, 0.06);
      drawCapsule(0.96 - recoil, gy, 1.88 - recoil, gy, 0.34, look.gun, out, 0.1);
      drawCapsule(1.14 - recoil, gy, 1.76 - recoil, gy, 0.09, look.gunGlow, look.gunGlow, 0);
      ctx.fillStyle = look.gunTip;
      ctx.beginPath();
      ctx.arc(1.9 - recoil, gy, 0.12, 0, TAU);
      ctx.fill();
      // Main ronde qui tient l'arme
      ctx.fillStyle = skin(skinC);
      ctx.beginPath();
      ctx.arc(1.02 - recoil, gy, 0.25, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.1;
      ctx.beginPath();
      ctx.arc(1.02 - recoil, gy, 0.25, 0, TAU);
      ctx.stroke();
      // Éclair de bouche au moment du tir
      if (mz > 0) {
        ctx.save();
        ctx.globalAlpha *= mz;
        ctx.fillStyle = look.gunTip;
        glow(look.gunGlow, 8);
        ctx.beginPath();
        const fx = 2.04 - recoil;
        ctx.moveTo(fx, gy - 0.16);
        ctx.lineTo(fx + 0.3, gy);
        ctx.lineTo(fx, gy + 0.16);
        ctx.lineTo(fx + 0.12, gy);
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      }
    }
    ctx.restore();

    // Corps rond (peau), puis veste découpée dans le cercle.
    roundBody(skinC, skinSh, out, 0.13);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.clip();

    // Veste blanche (partie basse)
    ctx.fillStyle = skin(jacket);
    ctx.beginPath();
    ctx.moveTo(-1.05, 0.44);
    ctx.quadraticCurveTo(-0.5, 0.26, 0, 0.5);
    ctx.quadraticCurveTo(0.5, 0.26, 1.05, 0.44);
    ctx.lineTo(1.05, 1.12);
    ctx.lineTo(-1.05, 1.12);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = skin(jacketSh);
    ctx.beginPath();
    ctx.moveTo(-1.05, 0.98);
    ctx.quadraticCurveTo(0, 0.82, 1.05, 0.98);
    ctx.lineTo(1.05, 1.12);
    ctx.lineTo(-1.05, 1.12);
    ctx.closePath();
    ctx.fill();
    // Bandes cyan sur les épaules
    ctx.strokeStyle = skin(trim);
    ctx.lineWidth = 0.1;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.78, 0.5);
    ctx.lineTo(-0.9, 0.9);
    ctx.moveTo(0.78, 0.5);
    ctx.lineTo(0.9, 0.9);
    ctx.stroke();
    // Col en V et fermeture éclair
    ctx.fillStyle = look.collar;
    ctx.beginPath();
    ctx.moveTo(-0.34, 0.38);
    ctx.lineTo(0, 0.74);
    ctx.lineTo(0.34, 0.38);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.085;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-0.34, 0.38);
    ctx.lineTo(0, 0.74);
    ctx.lineTo(0.34, 0.38);
    ctx.stroke();
    ctx.strokeStyle = skin(trim);
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    ctx.moveTo(0, 0.74);
    ctx.lineTo(0, 1.08);
    ctx.stroke();
    // V2.5 : écharpe (skin GIVRE) — bande autour du cou et pan qui pend.
    if (look.scarf) {
      drawCapsule(-0.72, 0.56, 0.72, 0.56, 0.3, skin(look.scarf), out, 0.085);
      ctx.fillStyle = skin(look.scarfSh || look.scarf);
      ctx.fillRect(-0.72, 0.49, 1.44, 0.07);
      drawCapsule(0.46, 0.64, 0.62, 1.06, 0.24, skin(look.scarf), out, 0.085);
    }

    ctx.lineJoin = "round";
    if (look.noHair) {
      // V2.5 : MÉCHA — plaque métallique à la place des cheveux.
      ctx.fillStyle = skin(jacketSh);
      ctx.fillRect(-1.05, -1.05, 2.1, 0.64);
      ctx.fillStyle = skin(trim);
      ctx.fillRect(-1.05, -0.48, 2.1, 0.07);
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.ellipse(-0.42, -0.76, 0.26, 0.09, -0.3, 0, TAU);
      ctx.fill();
    } else if (look.hood) {
      // V2.5 : OMBRE — capuche qui encadre le visage.
      ctx.fillStyle = skin(look.hood);
      ctx.beginPath();
      ctx.moveTo(-1.06, 0.42);
      ctx.quadraticCurveTo(-1.16, -1.04, 0, -1.08);
      ctx.quadraticCurveTo(1.16, -1.04, 1.06, 0.42);
      ctx.quadraticCurveTo(0.86, -0.1, 0.68, -0.44);
      ctx.quadraticCurveTo(0.3, -0.8, 0, -0.8);
      ctx.quadraticCurveTo(-0.3, -0.8, -0.68, -0.44);
      ctx.quadraticCurveTo(-0.86, -0.1, -1.06, 0.42);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.085;
      ctx.stroke();
      ctx.strokeStyle = skin(trim);
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.moveTo(-0.92, 0.24);
      ctx.quadraticCurveTo(0, -0.92, 0.92, 0.24);
      ctx.stroke();
    } else {
      // Cheveux : calotte et mèche sur le front
      ctx.fillStyle = skin(hair);
      ctx.beginPath();
      ctx.moveTo(-1.02, -0.24);
      ctx.quadraticCurveTo(-1.06, -0.94, 0, -1.04);
      ctx.quadraticCurveTo(1.06, -0.94, 1.02, -0.26);
      ctx.quadraticCurveTo(0.74, -0.46, 0.36, -0.4);
      ctx.quadraticCurveTo(0.04, -0.3, -0.24, -0.46);
      ctx.quadraticCurveTo(-0.6, -0.36, -1.02, -0.24);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.085;
      ctx.stroke();
      // Mèche rebelle au-dessus du front
      ctx.fillStyle = skin(hair);
      ctx.beginPath();
      ctx.moveTo(-0.08, -0.92);
      ctx.quadraticCurveTo(0.16, -1.34, 0.44, -1.22);
      ctx.quadraticCurveTo(0.26, -1.08, 0.3, -0.84);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      if (!hitFlash) {
        ctx.strokeStyle = hairHi;
        ctx.lineWidth = 0.09;
        ctx.lineCap = "round";
        ctx.beginPath();
        ctx.moveTo(-0.52, -0.72);
        ctx.quadraticCurveTo(-0.12, -0.9, 0.3, -0.78);
        ctx.stroke();
      }
    }
    ctx.restore();

    // Contour du corps
    bodyStroke(out, 0.13);

    // Visage
    const eyeY = -0.06;
    if (!hitFlash) noGlow();
    for (const s of [-1, 1]) {
      ctx.fillStyle = out;
      ctx.beginPath();
      ctx.ellipse(s * 0.34, eyeY, 0.125, 0.18, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = look.eye;
      ctx.beginPath();
      ctx.ellipse(s * 0.34 + 0.02, eyeY + 0.03, 0.06, 0.085, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(s * 0.34 - 0.045, eyeY - 0.07, 0.055, 0, TAU);
      ctx.fill();
    }
    // Sourcils détendus
    ctx.strokeStyle = skin(hair);
    ctx.lineWidth = 0.09;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.5, -0.3);
    ctx.quadraticCurveTo(-0.33, -0.4, -0.17, -0.32);
    ctx.moveTo(0.5, -0.3);
    ctx.quadraticCurveTo(0.33, -0.4, 0.17, -0.32);
    ctx.stroke();
    // Joues
    ctx.fillStyle = "rgba(255,120,120,0.3)";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 0.62, 0.13, 0.11, 0.07, 0, 0, TAU);
      ctx.fill();
    }
    // Nez
    ctx.strokeStyle = "#c9875c";
    ctx.lineWidth = 0.075;
    ctx.beginPath();
    ctx.moveTo(-0.02, 0.1);
    ctx.quadraticCurveTo(0.07, 0.19, -0.04, 0.22);
    ctx.stroke();
    // Sourire
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.075;
    ctx.beginPath();
    ctx.moveTo(-0.2, 0.29);
    ctx.quadraticCurveTo(0, 0.45, 0.2, 0.29);
    ctx.stroke();

    // Accessoires propres au skin.
    if (look.moustache) {
      ctx.fillStyle = hair;
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.06;
      ctx.lineJoin = "round";
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.moveTo(0, 0.23);
        ctx.quadraticCurveTo(s * 0.24, 0.16, s * 0.5, 0.24);
        ctx.quadraticCurveTo(s * 0.6, 0.31, s * 0.54, 0.4);
        ctx.quadraticCurveTo(s * 0.36, 0.31, s * 0.16, 0.34);
        ctx.quadraticCurveTo(s * 0.05, 0.36, 0, 0.32);
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      }
    }
    if (look.band) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(0, 0, 0.99, 0, TAU);
      ctx.clip();
      ctx.fillStyle = skin(look.band);
      ctx.fillRect(-1.05, -0.56, 2.1, 0.23);
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.moveTo(-1.05, -0.56);
      ctx.lineTo(1.05, -0.56);
      ctx.moveTo(-1.05, -0.33);
      ctx.lineTo(1.05, -0.33);
      ctx.stroke();
      ctx.restore();
      // Nouets du bandeau sur le côté gauche.
      drawCapsule(-0.9, -0.44, -1.18, -0.3, 0.15, skin(look.band), out, 0.06);
      drawCapsule(-0.9, -0.44, -1.2, -0.58, 0.15, skin(look.band), out, 0.06);
    }
    if (look.visor) {
      drawCapsule(-0.68, -0.08, 0.68, -0.08, 0.34, look.visor, out, 0.085);
      drawCapsule(-0.44, -0.16, 0.1, -0.16, 0.085, look.visorGlow, look.visorGlow, 0);
      ctx.fillStyle = look.visorGlow;
      ctx.beginPath();
      ctx.arc(0.5, -0.08, 0.055, 0, TAU);
      ctx.fill();
    }
    if (look.crown) {
      ctx.fillStyle = skin(look.crown);
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.085;
      ctx.lineJoin = "round";
      ctx.beginPath();
      ctx.moveTo(-0.42, -0.76);
      ctx.lineTo(-0.56, -1.26);
      ctx.lineTo(-0.26, -1.02);
      ctx.lineTo(0, -1.4);
      ctx.lineTo(0.26, -1.02);
      ctx.lineTo(0.56, -1.26);
      ctx.lineTo(0.42, -0.76);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = skin(trim);
      for (const gx of [-0.22, 0, 0.22]) {
        ctx.beginPath();
        ctx.arc(gx, -0.88, 0.055, 0, TAU);
        ctx.fill();
      }
    }
    // V2.5 : accessoires des nouveaux skins.
    if (look.topknot) {
      ctx.fillStyle = skin(hair);
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.085;
      ctx.beginPath();
      ctx.ellipse(0, -1.2, 0.27, 0.22, 0, 0, TAU);
      ctx.fill();
      ctx.stroke();
      ctx.strokeStyle = skin(trim);
      ctx.lineWidth = 0.1;
      ctx.beginPath();
      ctx.moveTo(-0.2, -1.03);
      ctx.lineTo(0.2, -1.03);
      ctx.stroke();
    }
    if (look.antenna) {
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.1;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(0.34, -0.88);
      ctx.lineTo(0.5, -1.34);
      ctx.stroke();
      ctx.fillStyle = skin(look.trim);
      ctx.beginPath();
      ctx.arc(0.5, -1.4, 0.14, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.06;
      ctx.stroke();
    }
    if (look.halo) {
      ctx.save();
      glow(look.halo, 8);
      ctx.strokeStyle = skin(look.halo);
      ctx.lineWidth = 0.1;
      ctx.beginPath();
      ctx.ellipse(0, -1.2, 0.4, 0.12, 0, 0, TAU);
      ctx.stroke();
      ctx.restore();
    }

    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // Aperçu d'un skin pour la boutique.
  function drawPreview(cv, skinId, px) {
    if (!cv) return;
    const g = cv.getContext("2d");
    // Taille interne réglable pour rester net sur un grand aperçu (menu principal).
    const size = Math.max(64, Math.min(280, Math.round(px || 64)));
    const k = size / 64;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    cv.width = cv.height = Math.round(size * dpr);
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);
    drawPlayer(g, { x: size / 2 - 5 * k, y: size / 2 + 3 * k, r: 13 * k, aim: 0, bob: 0, invuln: 0, muzzle: 0, skin: skinId });
  }

  // ---------- Rampeur : « le voyou » en sweat à capuche magenta ----------
  function drawGrunt(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    noGlow();
    const out = "#310623";
    const swing = Math.sin(e.wob * 2.2) * 0.14;
    ctx.translate(0, -Math.abs(Math.sin(e.wob * 1.4)) * 0.05);
    ctx.rotate(Math.sin(e.wob * 1.1) * 0.05);

    const hoodie = "#df3a86", hoodieSh = "#8f1860", trim = "#ff9bd0";
    const skinC = "#f2b587";
    const hair = "#2a1a15";

    // Bras ronds : manches du sweat, poings nus.
    for (const s of [-1, 1]) {
      drawRoundArm(s * 0.66, 0.24, s * 1.32, 0.36 + s * swing, 0.28, 0.28,
        skin(hoodie), skin(skinC), out, 0.12);
    }

    // Corps rond = sweat à capuche magenta.
    roundBody(hoodie, hoodieSh, out, 0.13);

    // Capuche : bord sombre autour du visage
    ctx.fillStyle = skin(hoodieSh);
    ctx.beginPath();
    ctx.arc(0, 0.02, 0.8, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.1;
    ctx.stroke();
    // Visage dans la capuche
    ctx.fillStyle = skin(skinC);
    ctx.beginPath();
    ctx.arc(0, 0.03, 0.66, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.1;
    ctx.stroke();
    // Frange brune, découpée dans le visage
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0.03, 0.66, 0, TAU);
    ctx.clip();
    ctx.fillStyle = skin(hair);
    ctx.beginPath();
    ctx.moveTo(-0.72, -0.2);
    ctx.quadraticCurveTo(-0.6, -0.64, 0, -0.68);
    ctx.quadraticCurveTo(0.6, -0.64, 0.72, -0.2);
    ctx.lineTo(0.44, -0.3);
    ctx.quadraticCurveTo(0.26, -0.1, 0.08, -0.32);
    ctx.quadraticCurveTo(-0.12, -0.06, -0.3, -0.32);
    ctx.quadraticCurveTo(-0.5, -0.18, -0.72, -0.2);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.07;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
    // Recontour du visage pour un trait net
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.1;
    ctx.beginPath();
    ctx.arc(0, 0.03, 0.66, 0, TAU);
    ctx.stroke();

    // Visage : sourcils fâchés, yeux, sourire en coin
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.1;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.42, -0.16);
    ctx.lineTo(-0.16, -0.05);
    ctx.moveTo(0.42, -0.16);
    ctx.lineTo(0.16, -0.05);
    ctx.stroke();
    for (const s of [-1, 1]) {
      ctx.fillStyle = out;
      ctx.beginPath();
      ctx.ellipse(s * 0.25, 0.04, 0.085, 0.12, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(s * 0.25 - 0.03, 0.0, 0.035, 0, TAU);
      ctx.fill();
    }
    // Sourire en coin avec une dent
    ctx.fillStyle = "#4a0c2c";
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.085;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-0.2, 0.3);
    ctx.quadraticCurveTo(0.08, 0.52, 0.3, 0.28);
    ctx.quadraticCurveTo(0.06, 0.38, -0.2, 0.3);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#fff6ea";
    ctx.beginPath();
    ctx.moveTo(0.02, 0.365);
    ctx.lineTo(0.16, 0.345);
    ctx.lineTo(0.1, 0.45);
    ctx.closePath();
    ctx.fill();

    // Cordons de la capuche
    if (!hitFlash) noGlow();
    ctx.strokeStyle = skin(trim);
    ctx.lineWidth = 0.075;
    ctx.beginPath();
    ctx.moveTo(-0.16, 0.7);
    ctx.lineTo(-0.2, 0.94);
    ctx.moveTo(0.16, 0.7);
    ctx.lineTo(0.2, 0.94);
    ctx.stroke();
    ctx.fillStyle = skin(trim);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.arc(s * 0.2, 0.97, 0.055, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- Dardeur : « le sprinteur » en survêtement orange ----------
  function drawFast(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    noGlow();
    const out = "#5a2204";
    const swing = Math.sin(e.wob * 3.2) * 0.16;
    ctx.translate(0, -Math.abs(Math.sin(e.wob * 2.6)) * 0.09);

    const skinC = "#c98a5c", skinSh = "#a36a42";
    const top = "#ff9a24", topSh = "#d25c0c", stripe = "#fff1d2";
    const hair = "#2f1a0e", hairHi = "#5a3418";
    const band = "#ff5a1f";

    // Bras : manches orange, mains rondes.
    for (const s of [-1, 1]) {
      drawRoundArm(s * 0.64, 0.24, s * 1.3, 0.32 + s * swing, 0.25, 0.25,
        skin(top), skin(skinC), out, 0.13);
    }

    // Corps rond : peau puis haut de sport orange.
    roundBody(skinC, skinSh, out, 0.14);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.clip();
    // Haut de sport (partie basse)
    ctx.fillStyle = skin(top);
    ctx.beginPath();
    ctx.moveTo(-1.05, 0.42);
    ctx.quadraticCurveTo(-0.48, 0.28, 0, 0.52);
    ctx.quadraticCurveTo(0.48, 0.28, 1.05, 0.42);
    ctx.lineTo(1.05, 1.12);
    ctx.lineTo(-1.05, 1.12);
    ctx.closePath();
    ctx.fill();
    // Col en V et bandes blanches
    ctx.fillStyle = skin(stripe);
    ctx.beginPath();
    ctx.moveTo(-0.3, 0.4);
    ctx.lineTo(0, 0.66);
    ctx.lineTo(0.3, 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.08;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-0.3, 0.4);
    ctx.lineTo(0, 0.66);
    ctx.lineTo(0.3, 0.4);
    ctx.stroke();
    ctx.strokeStyle = skin(stripe);
    ctx.lineWidth = 0.1;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.72, 0.56);
    ctx.lineTo(-0.88, 0.98);
    ctx.moveTo(0.72, 0.56);
    ctx.lineTo(0.88, 0.98);
    ctx.moveTo(0, 0.66);
    ctx.lineTo(0, 1.05);
    ctx.stroke();

    // Cheveux en pointes
    ctx.fillStyle = skin(hair);
    ctx.beginPath();
    ctx.moveTo(-0.9, -0.3);
    ctx.quadraticCurveTo(-1.0, -0.98, -0.2, -1.04);
    ctx.lineTo(-0.34, -1.3);
    ctx.lineTo(0.02, -1.06);
    ctx.lineTo(0.22, -1.32);
    ctx.lineTo(0.36, -1.02);
    ctx.quadraticCurveTo(1.0, -0.9, 0.92, -0.3);
    ctx.quadraticCurveTo(0.58, -0.5, 0.22, -0.42);
    ctx.lineTo(0.1, -0.22);
    ctx.lineTo(-0.08, -0.44);
    ctx.quadraticCurveTo(-0.5, -0.4, -0.9, -0.3);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.1;
    ctx.lineJoin = "round";
    ctx.stroke();
    if (!hitFlash) {
      ctx.strokeStyle = hairHi;
      ctx.lineWidth = 0.08;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-0.46, -0.76);
      ctx.quadraticCurveTo(-0.1, -0.92, 0.25, -0.8);
      ctx.stroke();
    }

    // Bandeau orange sur le front
    ctx.fillStyle = skin(band);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    ctx.moveTo(-1.0, -0.34);
    ctx.quadraticCurveTo(0, -0.62, 1.0, -0.34);
    ctx.lineTo(1.0, -0.1);
    ctx.quadraticCurveTo(0, -0.38, -1.0, -0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.strokeStyle = "#ffe27a";
      ctx.lineWidth = 0.05;
      ctx.beginPath();
      ctx.moveTo(-0.42, -0.34);
      ctx.quadraticCurveTo(-0.2, -0.41, 0.02, -0.39);
      ctx.stroke();
    }
    ctx.restore();
    bodyStroke(out, 0.14);

    // Visage : grands yeux, sourcils déterminés, bouche ouverte (il court !)
    if (!hitFlash) noGlow();
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#fffdf4";
      ctx.beginPath();
      ctx.ellipse(s * 0.33, 0.03, 0.2, 0.24, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.08;
      ctx.stroke();
      ctx.fillStyle = out;
      ctx.beginPath();
      ctx.arc(s * 0.3, 0.06, 0.095, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(s * 0.27, 0.01, 0.035, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = skin(hair);
    ctx.lineWidth = 0.085;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.52, -0.2);
    ctx.lineTo(-0.18, -0.12);
    ctx.moveTo(0.52, -0.2);
    ctx.lineTo(0.18, -0.12);
    ctx.stroke();
    // Bouche ronde ouverte
    ctx.fillStyle = "#4a1a06";
    ctx.beginPath();
    ctx.ellipse(0.02, 0.43, 0.13, 0.15, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.07;
    ctx.stroke();
    ctx.fillStyle = "#ff8a8a";
    ctx.beginPath();
    ctx.ellipse(0.02, 0.49, 0.075, 0.06, 0, 0, TAU);
    ctx.fill();
    // Goutte de sueur
    ctx.fillStyle = "#bfefff";
    ctx.beginPath();
    ctx.moveTo(0.72, -0.12);
    ctx.quadraticCurveTo(0.86, 0.08, 0.72, 0.14);
    ctx.quadraticCurveTo(0.58, 0.08, 0.72, -0.12);
    ctx.closePath();
    ctx.fill();

    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- Brute : « le colosse » en armure violette ----------
  function drawTank(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    noGlow();
    const out = "#200b3d";
    const swing = Math.sin(e.wob * 1.8) * 0.1;
    ctx.rotate(Math.sin(e.wob) * 0.04);

    const armor = "#8f5fe0", armorSh = "#4f2d8e", armorHi = "#d4b0ff", gold = "#ffd24a";
    const skinC = "#c79674", skinSh = "#a27355";
    const hair = "#2a1630";

    // Crête du casque
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-0.3, -0.86);
    ctx.quadraticCurveTo(-0.36, -1.36, 0.06, -1.46);
    ctx.quadraticCurveTo(0.5, -1.36, 0.34, -0.84);
    ctx.closePath();
    ctx.fillStyle = skin("#b884ff");
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.12;
    ctx.stroke();
    if (!hitFlash) {
      ctx.strokeStyle = armorHi;
      ctx.lineWidth = 0.07;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-0.1, -1.02);
      ctx.quadraticCurveTo(-0.1, -1.24, 0.08, -1.3);
      ctx.stroke();
    }

    // Bras : manches d'armure et gros poings ronds (gantelets)
    for (const s of [-1, 1]) {
      drawRoundArm(s * 0.66, 0.2, s * 1.16, 0.5 + s * swing, 0.36, 0.44,
        skin(armor), skin(armorHi), out, 0.12);
    }

    // Corps rond : armure violette
    roundBody(armor, armorSh, out, 0.12);

    // Rivets dorés sur le pourtour de l'armure
    for (const [rx, ry] of [[-0.8, 0.08], [0.8, 0.08], [-0.62, 0.5], [0.62, 0.5], [-0.26, 0.76], [0.26, 0.76]]) {
      ctx.fillStyle = skin(gold);
      ctx.beginPath();
      ctx.arc(rx, ry, 0.075, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.045;
      ctx.stroke();
    }

    // Ouverture du casque et visage
    ctx.fillStyle = skin("#2c124f");
    ctx.beginPath();
    ctx.arc(0, -0.02, 0.68, 0, TAU);
    ctx.fill();
    ctx.fillStyle = skin(skinC);
    ctx.beginPath();
    ctx.arc(0, -0.02, 0.59, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.09;
    ctx.stroke();

    // Barbe brune (découpée dans le visage)
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, -0.02, 0.59, 0, TAU);
    ctx.clip();
    ctx.fillStyle = skin(hair);
    ctx.beginPath();
    ctx.moveTo(-0.66, 0.14);
    ctx.quadraticCurveTo(-0.58, 0.68, 0, 0.72);
    ctx.quadraticCurveTo(0.58, 0.68, 0.66, 0.14);
    ctx.quadraticCurveTo(0.36, 0.32, 0.16, 0.2);
    ctx.quadraticCurveTo(0, 0.34, -0.16, 0.2);
    ctx.quadraticCurveTo(-0.36, 0.32, -0.66, 0.14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    // Sourcils épais et fâchés
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.44, -0.3);
    ctx.lineTo(-0.12, -0.19);
    ctx.moveTo(0.44, -0.3);
    ctx.lineTo(0.12, -0.19);
    ctx.stroke();

    // Yeux dorés
    if (!hitFlash) {
      glow(gold, 6);
      ctx.fillStyle = gold;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.ellipse(s * 0.24, -0.13, 0.085, 0.105, 0, 0, TAU);
        ctx.fill();
      }
      noGlow();
      ctx.fillStyle = out;
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(s * 0.22, -0.12, 0.045, 0, TAU);
        ctx.fill();
      }
    }

    // Nez
    ctx.strokeStyle = skinSh;
    ctx.lineWidth = 0.08;
    ctx.beginPath();
    ctx.moveTo(-0.03, 0.04);
    ctx.quadraticCurveTo(0.08, 0.16, -0.04, 0.19);
    ctx.stroke();

    // Dents serrées
    drawCapsule(-0.19, 0.31, 0.19, 0.31, 0.12, "#fff6ea", out, 0.055);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.04;
    ctx.beginPath();
    ctx.moveTo(0, 0.26);
    ctx.lineTo(0, 0.36);
    ctx.stroke();

    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- Boss : « le Roi », manteau royal et couronne dorée ----------
  function drawBoss(e, time) {
    ctx.save();
    hitFlash = e.flash > 0;
    glow(e.color, 24);
    const out = "#2a0420";
    const t = time || 0;
    const pulse = 1 + Math.sin(t * 4) * 0.04;
    ctx.rotate(Math.sin(t * 1.4) * 0.05);
    ctx.scale(pulse, pulse);

    // Un manteau et une couronne par biome (mini-boss = version claire, gros boss = version sombre).
    const mini = e.bossKind === "mini";
    const zb = ((e.bossZone || 0) % 6 + 6) % 6;
    const BOSS_PAL = [
      ["#6f55e8", "#33218c", "#9df7ff", "#d22a9e", "#7e0f60", "#ffcf4a"],
      ["#ff9a5a", "#8a3a12", "#ffe9c2", "#ffbe3b", "#8a4a08", "#fff0c8"],
      ["#9aa7c7", "#3c4660", "#e6efff", "#c7d2ea", "#4a5678", "#ffd24a"],
      ["#58c96a", "#1f5a2e", "#d2ffb0", "#39ff88", "#0f5a3a", "#ffe27a"],
      ["#7fd4f5", "#1f5a8a", "#e8fbff", "#bdefff", "#3a6a9a", "#ffffff"],
      ["#ff8a3a", "#7a2a08", "#ffe27a", "#ff4d2a", "#6a1408", "#ffcf4a"],
    ];
    const bpal = BOSS_PAL[zb];
    const coat = mini ? bpal[0] : bpal[3], coatSh = mini ? bpal[1] : bpal[4], gold = mini ? bpal[2] : bpal[5];
    const orbCol = gold;
    const ballCol = mini ? bpal[2] : "#ffe27a";
    const skinC = "#efbc93", skinSh = "#cf9469";
    const white = "#f8f5f0";

    // Cape derrière le corps
    ctx.lineJoin = "round";
    ctx.fillStyle = skin(coatSh);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.085;
    ctx.beginPath();
    ctx.moveTo(-0.82, 0.1);
    ctx.quadraticCurveTo(-1.3, 0.4, -1.18, 1.02);
    ctx.quadraticCurveTo(-0.86, 0.86, -0.6, 1.08);
    ctx.quadraticCurveTo(-0.3, 0.9, 0, 1.1);
    ctx.quadraticCurveTo(0.3, 0.9, 0.6, 1.08);
    ctx.quadraticCurveTo(0.86, 0.86, 1.18, 1.02);
    ctx.quadraticCurveTo(1.3, 0.4, 0.82, 0.1);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.strokeStyle = skin(gold);
    ctx.lineWidth = 0.065;
    ctx.beginPath();
    ctx.moveTo(-1.06, 0.86);
    ctx.quadraticCurveTo(-0.86, 0.74, -0.6, 0.94);
    ctx.quadraticCurveTo(-0.3, 0.78, 0, 0.96);
    ctx.quadraticCurveTo(0.3, 0.78, 0.6, 0.94);
    ctx.quadraticCurveTo(0.86, 0.74, 1.06, 0.86);
    ctx.stroke();

    // Bras : manches du manteau, poignets dorés, mains rondes.
    for (const s of [-1, 1]) {
      const swing = Math.sin(t * 4 + (s > 0 ? 0 : Math.PI)) * 0.1;
      drawRoundArm(s * 0.7, 0.24, s * 1.28, 0.5 + swing, 0.32, 0.3,
        skin(coat), skin(skinC), out, 0.09);
      drawCapsule(s * 1.02, 0.42 + swing * 0.6, s * 1.12, 0.46 + swing * 0.85, 0.34, skin(gold), out, 0.06);
    }

    // Corps rond : peau, puis manteau royal.
    roundBody(skinC, skinSh, out, 0.085);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.clip();

    // Manteau magenta (partie basse)
    ctx.fillStyle = skin(coat);
    ctx.beginPath();
    ctx.moveTo(-1.05, 0.52);
    ctx.quadraticCurveTo(-0.5, 0.38, 0, 0.6);
    ctx.quadraticCurveTo(0.5, 0.38, 1.05, 0.52);
    ctx.lineTo(1.05, 1.12);
    ctx.lineTo(-1.05, 1.12);
    ctx.closePath();
    ctx.fill();
    // Bordure dorée de l'ouverture
    ctx.strokeStyle = skin(gold);
    ctx.lineWidth = 0.1;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-1.05, 0.52);
    ctx.quadraticCurveTo(-0.5, 0.38, 0, 0.6);
    ctx.quadraticCurveTo(0.5, 0.38, 1.05, 0.52);
    ctx.stroke();
    // Col de fourrure blanche
    ctx.fillStyle = skin(white);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.065;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 0.62, 0.54, 0.25, 0.14, s * 0.35, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    // Boutons dorés
    ctx.fillStyle = skin(gold);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.045;
    for (const y of [0.78, 0.96]) {
      for (const s of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(s * 0.2, y, 0.065, 0, TAU);
        ctx.fill();
        ctx.stroke();
      }
    }
    // Favoris blancs sur les côtés
    ctx.fillStyle = skin(white);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.06;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 0.86, -0.06, 0.16, 0.27, s * 0.25, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }
    ctx.restore();

    // Contour du corps
    bodyStroke(out, 0.085);

    // Visage
    if (!hitFlash) noGlow();
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#fffdf8";
      ctx.beginPath();
      ctx.ellipse(s * 0.32, -0.1, 0.17, 0.21, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.075;
      ctx.stroke();
      ctx.fillStyle = "#a3661a";
      ctx.beginPath();
      ctx.arc(s * 0.3, -0.07, 0.095, 0, TAU);
      ctx.fill();
      ctx.fillStyle = out;
      ctx.beginPath();
      ctx.arc(s * 0.3, -0.07, 0.05, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(s * 0.3 - 0.04, -0.12, 0.035, 0, TAU);
      ctx.fill();
    }
    // Énormes sourcils blancs
    for (const s of [-1, 1]) {
      drawCapsule(s * 0.54, -0.35, s * 0.16, -0.32, 0.13, skin(white), out, 0.055);
    }
    // Joues roses
    ctx.fillStyle = "rgba(255,120,120,0.32)";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 0.66, 0.1, 0.12, 0.075, 0, 0, TAU);
      ctx.fill();
    }
    // Nez rond
    ctx.fillStyle = skinSh;
    ctx.beginPath();
    ctx.ellipse(0, 0.08, 0.13, 0.11, 0, 0, TAU);
    ctx.fill();
    // Grande moustache blanche
    ctx.fillStyle = skin(white);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.06;
    ctx.lineJoin = "round";
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(0, 0.22);
      ctx.quadraticCurveTo(s * 0.24, 0.14, s * 0.5, 0.22);
      ctx.quadraticCurveTo(s * 0.64, 0.28, s * 0.58, 0.38);
      ctx.quadraticCurveTo(s * 0.42, 0.3, s * 0.22, 0.33);
      ctx.quadraticCurveTo(s * 0.08, 0.35, 0, 0.32);
      ctx.closePath();
      ctx.fill();
      ctx.stroke();
    }
    // Grand sourire avec dents
    ctx.fillStyle = "#3a0628";
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.055;
    ctx.beginPath();
    ctx.moveTo(-0.24, 0.4);
    ctx.quadraticCurveTo(0, 0.64, 0.24, 0.4);
    ctx.quadraticCurveTo(0, 0.48, -0.24, 0.4);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = "#fff6ea";
      for (let i = 0; i < 3; i++) {
        const x = -0.14 + i * 0.14;
        ctx.beginPath();
        ctx.moveTo(x - 0.06, 0.445 + Math.abs(x) * 0.1);
        ctx.lineTo(x + 0.06, 0.445 + Math.abs(x) * 0.1);
        ctx.lineTo(x, 0.52 - Math.abs(x) * 0.25);
        ctx.closePath();
        ctx.fill();
      }
    }

    // Couronne dorée
    ctx.fillStyle = skin(gold);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.08;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-0.42, -0.72);
    ctx.lineTo(-0.56, -1.22);
    ctx.lineTo(-0.26, -0.98);
    ctx.lineTo(0, -1.34);
    ctx.lineTo(0.26, -0.98);
    ctx.lineTo(0.56, -1.22);
    ctx.lineTo(0.42, -0.72);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    if (!hitFlash) {
      ctx.strokeStyle = "#c77a16";
      ctx.lineWidth = 0.055;
      ctx.beginPath();
      ctx.moveTo(-0.36, -0.8);
      ctx.lineTo(0.36, -0.8);
      ctx.stroke();
      ctx.fillStyle = "#ff2bd6";
      ctx.beginPath();
      ctx.arc(0, -0.87, 0.06, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#3fe6ff";
      ctx.beginPath();
      ctx.arc(-0.22, -0.87, 0.045, 0, TAU);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(0.22, -0.87, 0.045, 0, TAU);
      ctx.fill();
    }
    // Boules aux pointes de la couronne
    ctx.fillStyle = skin(ballCol);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.05;
    for (const [bx, by] of [[-0.56, -1.24], [0, -1.36], [0.56, -1.24]]) {
      ctx.beginPath();
      ctx.arc(bx, by, 0.075, 0, TAU);
      ctx.fill();
      ctx.stroke();
    }

    // Trois orbes royaux en orbite
    glow(gold, 14);
    for (let i = 0; i < 3; i++) {
      const a = t * 1.6 + (i / 3) * TAU;
      const sx = Math.cos(a) * 1.34, sy = Math.sin(a) * 1.34;
      ctx.fillStyle = orbCol;
      ctx.beginPath();
      ctx.arc(sx, sy, 0.12, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.05;
      ctx.stroke();
      ctx.fillStyle = "#fff3c4";
      ctx.beginPath();
      ctx.arc(sx - 0.035, sy - 0.04, 0.045, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- Cracheur : « le lanceur » en combinaison verte ----------
  function drawShooter(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    noGlow();
    const out = "#082a1c";
    const swing = Math.sin(e.wob * 1.9) * 0.12;

    const suit = "#2fd47a", suitSh = "#148a4c", trim = "#d8ff5a";
    const mask = "#163a3d", maskSh = "#0c2226";
    const lens = "#c8ff4a";

    // Réservoir d'acide dans le dos
    ctx.fillStyle = skin("#0f5a3a");
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.11;
    ctx.beginPath();
    ctx.ellipse(-0.92, 0.1, 0.34, 0.62, -0.18, 0, TAU);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = skin("#8dff3a");
    ctx.beginPath();
    ctx.ellipse(-0.96, 0.22, 0.2, 0.34, -0.18, 0, TAU);
    ctx.fill();

    // Bras : manches vertes, gants sombres.
    drawRoundArm(-0.62, 0.28, -1.24, 0.5 + swing, 0.28, 0.25, skin(suit), skin(mask), out, 0.11);
    drawRoundArm(0.62, 0.26, 1.18, 0.14 - swing, 0.28, 0.25, skin(suit), skin(mask), out, 0.11);
    // Lance-acide pointé vers l'avant
    drawCapsule(1.0, 0.05, 1.58, -0.12, 0.28, mask, out, 0.09);
    ctx.fillStyle = skin(lens);
    ctx.beginPath();
    ctx.arc(1.62, -0.14, 0.15, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.07;
    ctx.stroke();

    // Corps rond : combinaison verte.
    roundBody(suit, suitSh, out, 0.13);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, TAU);
    ctx.clip();
    // Bandes réfléchissantes
    ctx.fillStyle = skin(trim);
    ctx.fillRect(-1.05, 0.36, 2.1, 0.12);
    ctx.fillRect(-1.05, 0.62, 2.1, 0.12);
    // Fermeture et poche avec fiole
    ctx.strokeStyle = skin(suitSh);
    ctx.lineWidth = 0.09;
    ctx.beginPath();
    ctx.moveTo(0, 0.3);
    ctx.lineTo(0, 1.05);
    ctx.stroke();
    ctx.fillStyle = skin(maskSh);
    ctx.beginPath();
    ctx.ellipse(0.5, 0.54, 0.17, 0.2, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = skin(lens);
    ctx.beginPath();
    ctx.ellipse(0.5, 0.54, 0.075, 0.11, 0, 0, TAU);
    ctx.fill();
    ctx.restore();
    bodyStroke(out, 0.13);

    // Capuche autour du masque à gaz
    ctx.fillStyle = skin(suitSh);
    ctx.beginPath();
    ctx.arc(0, -0.12, 0.74, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.1;
    ctx.stroke();
    ctx.fillStyle = skin(mask);
    ctx.beginPath();
    ctx.arc(0, -0.08, 0.56, 0, TAU);
    ctx.fill();
    ctx.stroke();
    // Lunettes rondes lumineuses
    for (const s of [-1, 1]) {
      ctx.fillStyle = skin(lens);
      ctx.beginPath();
      ctx.arc(s * 0.24, -0.14, 0.16, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.075;
      ctx.stroke();
      if (!hitFlash) {
        ctx.fillStyle = "rgba(255,255,255,0.75)";
        ctx.beginPath();
        ctx.arc(s * 0.24 - 0.05, -0.2, 0.05, 0, TAU);
        ctx.fill();
      }
    }
    // Filtres respiratoires
    for (const s of [-1, 1]) {
      ctx.fillStyle = skin(maskSh);
      ctx.beginPath();
      ctx.arc(s * 0.3, 0.2, 0.15, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.07;
      ctx.stroke();
    }
    // Grille centrale du masque
    ctx.strokeStyle = skin(suitSh);
    ctx.lineWidth = 0.06;
    for (let i = -1; i <= 1; i++) {
      ctx.beginPath();
      ctx.moveTo(-0.12, 0.2 + i * 0.07);
      ctx.lineTo(0.12, 0.2 + i * 0.07);
      ctx.stroke();
    }
    // Tuyau vers le réservoir
    ctx.strokeStyle = skin(out);
    ctx.lineWidth = 0.14;
    ctx.beginPath();
    ctx.moveTo(-0.34, 0.3);
    ctx.quadraticCurveTo(-0.72, 0.56, -0.86, 0.2);
    ctx.stroke();
    ctx.strokeStyle = skin(suitSh);
    ctx.lineWidth = 0.075;
    ctx.stroke();

    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- Diviseur : « la gelée » verte qui se coupe en deux ----------
  function drawSplitter(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    glow("#9bff3a", 16);
    const out = "#1c3a05";
    const body = "#8ef03a", shade = "#49a816", core = "#d6ff5a";

    const blobPath = () => {
      ctx.beginPath();
      ctx.moveTo(-0.98, 0.34);
      ctx.bezierCurveTo(-1.06, -0.4, -0.58, -0.94, 0, -0.88);
      ctx.bezierCurveTo(0.58, -0.98, 1.04, -0.5, 0.96, 0.06);
      ctx.bezierCurveTo(1.12, 0.56, 0.7, 0.98, 0.16, 0.92);
      ctx.bezierCurveTo(-0.3, 1.08, -0.9, 0.92, -0.98, 0.34);
      ctx.closePath();
    };

    blobPath();
    ctx.fillStyle = skin(body);
    ctx.fill();
    noGlow();
    ctx.save();
    blobPath();
    ctx.clip();
    // Bas plus sombre et reflet
    ctx.fillStyle = skin(shade);
    ctx.beginPath();
    ctx.ellipse(0, 0.86, 1.0, 0.44, 0, 0, TAU);
    ctx.fill();
    if (!hitFlash) {
      ctx.fillStyle = "rgba(255,255,255,0.32)";
      ctx.beginPath();
      ctx.ellipse(-0.36, -0.48, 0.3, 0.16, -0.5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    blobPath();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.13;
    ctx.lineJoin = "round";
    ctx.stroke();

    // Yeux ronds
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#fffef2";
      ctx.beginPath();
      ctx.ellipse(s * 0.3, -0.02, 0.2, 0.24, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.08;
      ctx.stroke();
      ctx.fillStyle = out;
      ctx.beginPath();
      ctx.arc(s * 0.27, 0.02, 0.1, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(s * 0.3 - 0.04, -0.04, 0.035, 0, TAU);
      ctx.fill();
    }
    // Sourcils fâchés
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.09;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.48, -0.32);
    ctx.lineTo(-0.16, -0.22);
    ctx.moveTo(0.48, -0.32);
    ctx.lineTo(0.16, -0.22);
    ctx.stroke();
    // Bouche et bulles
    ctx.fillStyle = "#2a4d08";
    ctx.beginPath();
    ctx.ellipse(0, 0.44, 0.24, 0.17, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.08;
    ctx.stroke();
    ctx.fillStyle = skin(core);
    for (const [bx, by, br] of [[-0.62, 0.36, 0.09], [0.66, 0.22, 0.07], [0.42, 0.68, 0.06], [-0.36, 0.72, 0.05]]) {
      ctx.beginPath();
      ctx.arc(bx, by, br, 0, TAU);
      ctx.fill();
    }

    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- Détonateur : bombe vivante orange, mèche allumée ----------
  function drawExplosive(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    glow("#ff5a3a", 18);
    const out = "#3a0d05";
    const body = "#ff6a3a", shade = "#b32d10", trim = "#ffd24a";
    const fuseWig = Math.sin(e.wob * 3) * 0.12;
    // Mèche
    ctx.strokeStyle = skin(trim);
    ctx.lineWidth = 0.14;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, -0.9);
    ctx.quadraticCurveTo(0.22, -1.28, 0.06 + fuseWig, -1.55);
    ctx.stroke();
    if (!hitFlash) {
      ctx.fillStyle = "#fff3a8";
      ctx.beginPath();
      ctx.arc(0.06 + fuseWig, -1.62, 0.17, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#ffb02e";
      ctx.beginPath();
      ctx.arc(0.06 + fuseWig, -1.62, 0.09, 0, TAU);
      ctx.fill();
    }
    roundBody(body, shade, out, 0.14);
    if (!hitFlash) {
      ctx.fillStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.ellipse(-0.36, -0.5, 0.22, 0.11, -0.5, 0, TAU);
      ctx.fill();
    }
    // Bandeau central
    ctx.fillStyle = skin("#2a0a06");
    ctx.fillRect(-0.96, 0.16, 1.92, 0.16);
    ctx.fillStyle = skin(trim);
    ctx.fillRect(-0.96, 0.21, 1.92, 0.06);
    // Yeux fâchés
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#fff6ea";
      ctx.beginPath();
      ctx.ellipse(s * 0.34, -0.2, 0.22, 0.2, s * -0.25, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.07;
      ctx.stroke();
      ctx.fillStyle = out;
      ctx.beginPath();
      ctx.arc(s * 0.3, -0.17, 0.1, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.56, -0.46); ctx.lineTo(-0.14, -0.32);
    ctx.moveTo(0.56, -0.46); ctx.lineTo(0.14, -0.32);
    ctx.stroke();
    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- Parasite : tique violette qui sape le joueur ----------
  function drawParasite(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    glow("#c86bff", 16);
    const out = "#24063f";
    const body = "#a94dff", shade = "#5c1fa8", trim = "#f0c8ff";
    // Pattes
    ctx.strokeStyle = skin(shade);
    ctx.lineCap = "round";
    ctx.lineWidth = 0.16;
    const wig = Math.sin(e.wob * 4) * 0.12;
    for (const s of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const y = -0.28 + i * 0.34;
        ctx.beginPath();
        ctx.moveTo(s * 0.62, y);
        ctx.quadraticCurveTo(s * 1.15, y + 0.1 + wig * s, s * 1.42, y + 0.34 - i * 0.16 + wig * s);
        ctx.stroke();
      }
    }
    // Crochets avant
    ctx.strokeStyle = skin(trim);
    ctx.lineWidth = 0.1;
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.moveTo(s * 0.3, -0.72);
      ctx.quadraticCurveTo(s * 0.5, -1.1, s * 0.16, -1.32);
      ctx.stroke();
    }
    roundBody(body, shade, out, 0.14);
    // Œil unique
    ctx.fillStyle = "#fff6ea";
    ctx.beginPath();
    ctx.ellipse(0, -0.08, 0.42, 0.46, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.09;
    ctx.stroke();
    ctx.fillStyle = "#ff3b7b";
    ctx.beginPath();
    ctx.arc(0.06, -0.04, 0.2, 0, TAU);
    ctx.fill();
    ctx.fillStyle = out;
    ctx.beginPath();
    ctx.arc(0.09, -0.03, 0.1, 0, TAU);
    ctx.fill();
    if (!hitFlash) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(0.03, -0.1, 0.045, 0, TAU);
      ctx.fill();
    }
    // Mandibules
    ctx.fillStyle = skin(trim);
    ctx.beginPath();
    ctx.moveTo(-0.26, 0.52); ctx.lineTo(-0.06, 0.44); ctx.lineTo(-0.14, 0.74);
    ctx.closePath();
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(0.26, 0.52); ctx.lineTo(0.06, 0.44); ctx.lineTo(0.14, 0.74);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- Invocateur : mage encapuchonné cyan et orbe flottant ----------
  function drawSummoner(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    glow("#4ad7ff", 18);
    const out = "#041a2e";
    const robe = "#2f8fd6", robeSh = "#124a80", trim = "#7df9ff", glowC = "#d8fbff";
    const bobY = Math.sin(e.wob * 1.8) * 0.06;
    // Orbe flottant
    if (!hitFlash) {
      ctx.fillStyle = "rgba(125, 249, 255, 0.35)";
      ctx.beginPath();
      ctx.arc(0, -1.18 + bobY, 0.3, 0, TAU);
      ctx.fill();
    }
    ctx.fillStyle = skin(glowC);
    ctx.beginPath();
    ctx.arc(0, -1.18 + bobY, 0.2, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.08;
    ctx.stroke();
    // Capuche et robe
    ctx.fillStyle = skin(robeSh);
    ctx.beginPath();
    ctx.moveTo(-0.86, 0.9);
    ctx.quadraticCurveTo(-0.92, -0.4, 0, -0.98);
    ctx.quadraticCurveTo(0.92, -0.4, 0.86, 0.9);
    ctx.quadraticCurveTo(0, 1.12, -0.86, 0.9);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.12;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.fillStyle = skin(robe);
    ctx.beginPath();
    ctx.moveTo(-0.7, 0.84);
    ctx.quadraticCurveTo(-0.74, -0.22, 0, -0.66);
    ctx.quadraticCurveTo(0.74, -0.22, 0.7, 0.84);
    ctx.quadraticCurveTo(0, 1.0, -0.7, 0.84);
    ctx.closePath();
    ctx.fill();
    // Visage sombre et yeux luisants
    ctx.fillStyle = "#081420";
    ctx.beginPath();
    ctx.ellipse(0, -0.12, 0.44, 0.5, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.07;
    ctx.stroke();
    ctx.fillStyle = skin(trim);
    for (const s of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(s * 0.18, -0.14, 0.1, 0.06, s * 0.25, 0, TAU);
      ctx.fill();
    }
    if (!hitFlash) {
      ctx.strokeStyle = trim;
      ctx.lineWidth = 0.07;
      ctx.beginPath();
      ctx.moveTo(-0.5, 0.8);
      ctx.quadraticCurveTo(0, 0.94, 0.5, 0.8);
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(-0.26, 0.36); ctx.lineTo(0, 0.52); ctx.lineTo(0.26, 0.36);
      ctx.stroke();
    }
    // Mains tendues
    for (const s of [-1, 1]) {
      ctx.fillStyle = skin(trim);
      ctx.beginPath();
      ctx.arc(s * 0.62, -0.42 + bobY, 0.15, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.07;
      ctx.stroke();
    }
    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // Les ennemis ordinaires sont pré-dessinés une fois (halo + ombre + personnage,
  // en version normale et flash blanc) : un seul drawImage par ennemi à chaque image.
  const SPRITE_SIZE = 128;
  const SPRITE_UNIT = 36;
  const SPRITE_FULL = SPRITE_SIZE / SPRITE_UNIT;
  const SPRITE_COLOR = {
    grunt: "#ff3b7b", fast: "#ffb02e", tank: "#b44dff",
    shooter: "#39ff88", splitter: "#ffd23f",
    explosive: "#ff5a3a", parasite: "#c86bff", summoner: "#4ad7ff",
    sniper: "#bfe3ff", warden: "#59f0c8", charger: "#ff2e3e", burst: "#ff5fd2",
  };
  const enemySprites = Object.create(null);

  function buildEnemySprite(type, flash) {
    const c = document.createElement("canvas");
    c.width = c.height = SPRITE_SIZE;
    const g = c.getContext("2d");
    const prev = ctx;
    ctx = g;
    g.translate(SPRITE_SIZE / 2, SPRITE_SIZE / 2);
    g.scale(SPRITE_UNIT, SPRITE_UNIT);
    const color = SPRITE_COLOR[type];
    // Halo néon en dégradé radial : même rendu qu'un flou, sans le coût du flou.
    const halo = g.createRadialGradient(0, 0, 0.12, 0, 0, 1.7);
    halo.addColorStop(0, color);
    halo.addColorStop(0.45, color + "cc");
    halo.addColorStop(1, color + "00");
    g.save();
    g.globalAlpha = 0.5;
    g.fillStyle = halo;
    g.beginPath();
    g.arc(0, 0, 1.7, 0, TAU);
    g.fill();
    g.restore();
    // Ombre au sol
    g.fillStyle = "rgba(0,0,0,0.38)";
    g.beginPath();
    g.ellipse(0, 0.95, 0.88, 0.28, 0, 0, TAU);
    g.fill();
    const fake = { type, wob: 0, flash: flash ? 1 : 0, color };
    if (type === "fast") drawFast(fake);
    else if (type === "tank") drawTank(fake);
    else if (type === "shooter") drawShooter(fake);
    else if (type === "splitter") drawSplitter(fake);
    else if (type === "explosive") drawExplosive(fake);
    else if (type === "parasite") drawParasite(fake);
    else if (type === "summoner") drawSummoner(fake);
    else if (type === "sniper") drawSniper(fake);
    else if (type === "warden") drawWarden(fake);
    else if (type === "charger") drawCharger(fake);
    else if (type === "burst") drawBurst(fake);
    else drawGrunt(fake);
    ctx = prev;
    hitFlash = false;
    return c;
  }

  function getEnemySprites(type) {
    let s = enemySprites[type];
    if (!s) {
      s = enemySprites[type] = {
        normal: buildEnemySprite(type, false),
        hit: buildEnemySprite(type, true),
      };
    }
    return s;
  }

  // ---------- V2.5 : Œil — tireur d'élite à l'œil unique ----------
  function drawSniper(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    glow("#bfe3ff", 16);
    const out = "#0a1e36";
    const coat = "#9fc4e8", coatSh = "#4f77a6", trim = "#ff5470", lens = "#ff5470";
    const sway = Math.sin(e.wob * 1.5) * 0.05;
    // Long fusil pointé vers l'avant
    drawCapsule(0.36, 0.24, 1.46, 0.1 + sway * 0.4, 0.2, "#243a55", out, 0.09);
    drawCapsule(1.26, 0.12 + sway * 0.3, 1.6, 0.1 + sway * 0.3, 0.26, "#16283e", out, 0.09);
    ctx.fillStyle = skin(lens);
    ctx.beginPath();
    ctx.arc(1.62, 0.1 + sway * 0.3, 0.075, 0, TAU);
    ctx.fill();
    // Lunette de visée
    drawCapsule(0.6, -0.1, 0.94, -0.12, 0.15, "#16283e", out, 0.07);
    // Capuche et manteau
    ctx.fillStyle = skin(coatSh);
    ctx.beginPath();
    ctx.moveTo(-0.92, 0.78);
    ctx.quadraticCurveTo(-1.04, -0.3, 0, -1.02);
    ctx.quadraticCurveTo(1.04, -0.3, 0.92, 0.78);
    ctx.quadraticCurveTo(0, 1.06, -0.92, 0.78);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.12;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.fillStyle = skin(coat);
    ctx.beginPath();
    ctx.moveTo(-0.74, 0.74);
    ctx.quadraticCurveTo(-0.82, -0.2, 0, -0.66);
    ctx.quadraticCurveTo(0.82, -0.2, 0.74, 0.74);
    ctx.quadraticCurveTo(0, 0.98, -0.74, 0.74);
    ctx.closePath();
    ctx.fill();
    // Visage dans l'ombre de la capuche
    ctx.fillStyle = "#0d1b2c";
    ctx.beginPath();
    ctx.ellipse(0, -0.14, 0.5, 0.46, 0, 0, TAU);
    ctx.fill();
    // Œil unique : gros objectif rouge
    ctx.fillStyle = "#1a0a10";
    ctx.beginPath();
    ctx.arc(0.02, -0.14, 0.3, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = skin(trim);
    ctx.lineWidth = 0.1;
    ctx.stroke();
    ctx.fillStyle = skin(lens);
    ctx.beginPath();
    ctx.arc(0.02, -0.14, 0.16, 0, TAU);
    ctx.fill();
    if (!hitFlash) {
      ctx.fillStyle = "#ffffff";
      ctx.beginPath();
      ctx.arc(-0.04, -0.2, 0.055, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(255, 84, 112, 0.55)";
      ctx.lineWidth = 0.045;
      ctx.setLineDash([0.08, 0.12]);
      ctx.beginPath();
      ctx.moveTo(0.34, -0.14);
      ctx.lineTo(0.72, -0.14);
      ctx.stroke();
      ctx.setLineDash([]);
    }
    // Col et bandoulière
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.07;
    ctx.beginPath();
    ctx.moveTo(-0.5, 0.52);
    ctx.lineTo(0, 0.78);
    ctx.lineTo(0.5, 0.52);
    ctx.stroke();
    ctx.strokeStyle = skin(trim);
    ctx.lineWidth = 0.08;
    ctx.beginPath();
    ctx.moveTo(-0.56, 0.34);
    ctx.lineTo(0.3, 0.88);
    ctx.stroke();
    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- V2.5 : Porteur — totem turquoise qui protège les autres ----------
  function drawWarden(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    glow("#59f0c8", 18);
    const out = "#052a24";
    const stone = "#3fd9b4", stoneSh = "#157a68", trim = "#b8fff0", dark = "#0b3b34";
    const bob = Math.sin(e.wob * 1.6) * 0.05;
    // Deux anneaux d'énergie autour du totem
    if (!hitFlash) {
      ctx.strokeStyle = "rgba(89, 240, 200, 0.75)";
      ctx.lineWidth = 0.11;
      ctx.beginPath();
      ctx.ellipse(0, 0.1 + bob, 1.18, 0.42, 0.3 + Math.sin(e.wob) * 0.2, 0, TAU);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 0.1 - bob, 1.18, 0.42, -0.3 + Math.sin(e.wob) * 0.2, 0, TAU);
      ctx.stroke();
    }
    // Socle
    ctx.fillStyle = skin(stoneSh);
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.11;
    ctx.lineJoin = "round";
    ctx.beginPath();
    ctx.moveTo(-0.6, 0.94);
    ctx.lineTo(0.6, 0.94);
    ctx.lineTo(0.46, 0.62);
    ctx.lineTo(-0.46, 0.62);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Corps : pierre arrondie en forme de bouclier
    ctx.fillStyle = skin(stone);
    ctx.beginPath();
    ctx.moveTo(0, -0.94 + bob);
    ctx.quadraticCurveTo(0.86, -0.72 + bob, 0.8, 0.06);
    ctx.quadraticCurveTo(0.76, 0.66, 0, 0.74);
    ctx.quadraticCurveTo(-0.76, 0.66, -0.8, 0.06);
    ctx.quadraticCurveTo(-0.86, -0.72 + bob, 0, -0.94 + bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    // Facette plus claire
    if (!hitFlash) {
      ctx.fillStyle = "rgba(255,255,255,0.26)";
      ctx.beginPath();
      ctx.moveTo(-0.52, -0.42 + bob);
      ctx.lineTo(-0.1, -0.72 + bob);
      ctx.lineTo(-0.18, -0.2 + bob);
      ctx.closePath();
      ctx.fill();
    }
    // Cœur lumineux (losange)
    const pulse = 1 + 0.12 * Math.sin(e.wob * 3);
    ctx.fillStyle = skin(trim);
    ctx.save();
    ctx.translate(0, -0.04);
    ctx.scale(pulse, pulse);
    ctx.beginPath();
    ctx.moveTo(0, -0.3);
    ctx.lineTo(0.24, 0);
    ctx.lineTo(0, 0.3);
    ctx.lineTo(-0.24, 0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.07;
    ctx.stroke();
    ctx.restore();
    // Deux yeux-miroirs de chaque côté
    for (const s of [-1, 1]) {
      ctx.fillStyle = dark;
      ctx.beginPath();
      ctx.ellipse(s * 0.44, -0.34 + bob, 0.14, 0.09, s * 0.3, 0, TAU);
      ctx.fill();
      ctx.fillStyle = skin(trim);
      ctx.beginPath();
      ctx.arc(s * 0.44 - 0.03, -0.37 + bob, 0.045, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- V2.5 : Bélier — bête rouge cornue qui charge ----------
  function drawCharger(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    glow("#ff2e3e", 18);
    const out = "#3a0508";
    const hide = "#ff3b45", hideSh = "#a8121e", horn = "#ffe9c4", trim = "#ffd24a";
    // Cornes recourbées
    for (const s of [-1, 1]) {
      drawCapsule(s * 0.5, -0.66, s * 1.0, -1.1, 0.24, skin(horn), out, 0.09);
      drawCapsule(s * 0.98, -1.08, s * 0.96, -1.4, 0.16, skin(horn), out, 0.085);
    }
    // Sabots
    for (const s of [-1, 1]) {
      ctx.fillStyle = skin("#3a0a0c");
      ctx.beginPath();
      ctx.ellipse(s * 0.42, 0.98, 0.26, 0.14, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.08;
      ctx.stroke();
    }
    roundBody(hide, hideSh, out, 0.14);
    if (!hitFlash) {
      ctx.fillStyle = "rgba(255,255,255,0.22)";
      ctx.beginPath();
      ctx.ellipse(-0.4, -0.52, 0.24, 0.1, -0.5, 0, TAU);
      ctx.fill();
    }
    // Touffe de crin sur le front
    ctx.fillStyle = skin("#7a0a12");
    ctx.beginPath();
    ctx.moveTo(-0.2, -0.86);
    ctx.quadraticCurveTo(0.04, -1.3, 0.3, -1.06);
    ctx.quadraticCurveTo(0.24, -0.84, 0.12, -0.72);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.08;
    ctx.stroke();
    // Museau plus clair et narines
    ctx.fillStyle = skin("#ff8a8f");
    ctx.beginPath();
    ctx.ellipse(0, 0.42, 0.46, 0.34, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.085;
    ctx.stroke();
    ctx.fillStyle = skin(out);
    ctx.beginPath();
    ctx.arc(-0.15, 0.38, 0.06, 0, TAU);
    ctx.arc(0.15, 0.38, 0.06, 0, TAU);
    ctx.fill();
    // Anneau doré dans le nez
    ctx.strokeStyle = skin(trim);
    ctx.lineWidth = 0.11;
    ctx.beginPath();
    ctx.arc(0, 0.54, 0.2, 0, TAU);
    ctx.stroke();
    // Yeux fâchés jaunes
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#fff3c4";
      ctx.beginPath();
      ctx.ellipse(s * 0.36, -0.2, 0.19, 0.15, s * -0.35, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.07;
      ctx.stroke();
      ctx.fillStyle = out;
      ctx.beginPath();
      ctx.arc(s * 0.32, -0.18, 0.075, 0, TAU);
      ctx.fill();
    }
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.11;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.56, -0.44);
    ctx.lineTo(-0.14, -0.32);
    ctx.moveTo(0.56, -0.44);
    ctx.lineTo(0.14, -0.32);
    ctx.stroke();
    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  // ---------- V2.5 : Éclateur — bulbe rose instable qui éclate en mourant ----------
  function drawBurst(e) {
    ctx.save();
    hitFlash = e.flash > 0;
    glow("#ff5fd2", 18);
    const out = "#3a0630";
    const body = "#ff5fd2", shade = "#a81b86", trim = "#ffd0f2";
    // Pointes rayonnantes
    const spikes = 10;
    const pulse = 0.08 * Math.sin(e.wob * 2.2);
    for (let i = 0; i < spikes; i++) {
      const a = (i / spikes) * TAU + e.wob * 0.2;
      const r0 = 0.82, r1 = 1.24 + (i % 2 ? 0.12 : 0) + pulse;
      ctx.fillStyle = skin(i % 2 ? trim : "#ff8fe0");
      ctx.beginPath();
      ctx.moveTo(Math.cos(a - 0.2) * r0, Math.sin(a - 0.2) * r0);
      ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
      ctx.lineTo(Math.cos(a + 0.2) * r0, Math.sin(a + 0.2) * r0);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.075;
      ctx.lineJoin = "round";
      ctx.stroke();
    }
    roundBody(body, shade, out, 0.14);
    ctx.save();
    ctx.beginPath();
    ctx.arc(0, 0, 0.98, 0, TAU);
    ctx.clip();
    // Fissures lumineuses
    if (!hitFlash) {
      ctx.strokeStyle = "#fff0a8";
      ctx.lineWidth = 0.085;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(-0.7, -0.3); ctx.lineTo(-0.34, -0.08); ctx.lineTo(-0.46, 0.26); ctx.lineTo(-0.1, 0.5);
      ctx.moveTo(0.34, -0.74); ctx.lineTo(0.5, -0.36); ctx.lineTo(0.84, -0.16);
      ctx.moveTo(0.56, 0.32); ctx.lineTo(0.26, 0.56);
      ctx.stroke();
      // Reflet
      ctx.fillStyle = "rgba(255,255,255,0.3)";
      ctx.beginPath();
      ctx.ellipse(-0.56, -0.56, 0.2, 0.1, -0.5, 0, TAU);
      ctx.fill();
    }
    ctx.restore();
    // Yeux inquiets
    for (const s of [-1, 1]) {
      ctx.fillStyle = "#fff6fb";
      ctx.beginPath();
      ctx.ellipse(s * 0.28, -0.1, 0.17, 0.2, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = out;
      ctx.lineWidth = 0.075;
      ctx.stroke();
      ctx.fillStyle = out;
      ctx.beginPath();
      ctx.arc(s * 0.26, -0.08, 0.08, 0, TAU);
      ctx.fill();
    }
    // Bouche grimaçante
    ctx.strokeStyle = out;
    ctx.lineWidth = 0.09;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-0.24, 0.34);
    ctx.quadraticCurveTo(-0.08, 0.24, 0, 0.34);
    ctx.quadraticCurveTo(0.08, 0.44, 0.24, 0.34);
    ctx.stroke();
    ctx.restore();
    hitFlash = false;
    noGlow();
  }

  function drawEnemy(c, e, time) {
    ctx = c;
    hitFlash = false;
    ctx.save();
    ctx.translate(e.x, e.y);
    ctx.scale(e.r, e.r);
    if (e.boss) {
      drawShadow(1);
      drawBoss(e, time || 0);
    } else {
      // Même petit balancement extérieur qu'avant ; les détails viennent du sprite.
      if (e.type === "fast") {
        ctx.translate(0, -Math.abs(Math.sin(e.wob * 2.6)) * 0.09);
      } else if (e.type === "tank") {
        ctx.rotate(Math.sin(e.wob) * 0.04);
      } else if (e.type === "shooter") {
        ctx.translate(0, -Math.abs(Math.sin(e.wob * 1.6)) * 0.07);
      } else if (e.type === "splitter") {
        const squish = 1 + Math.sin(e.wob * 2.4) * 0.07;
        ctx.scale(1 / squish, squish);
      } else if (e.type === "charger") {
        // V2.5 : tremble pendant la visée, s'étire pendant la ruée.
        if (e.windup > 0) ctx.translate(Math.sin(e.wob * 34) * 0.06, 0);
        else if (e.dashTime > 0) ctx.scale(1.14, 0.9);
      } else if (e.type === "burst") {
        const beat = 1 + Math.sin(e.wob * 4.2) * 0.06;
        ctx.scale(beat, 1 / beat);
      } else if (e.type === "warden" || e.type === "sniper") {
        ctx.translate(0, -Math.abs(Math.sin(e.wob * 1.3)) * 0.05);
      } else {
        ctx.translate(0, -Math.abs(Math.sin(e.wob * 1.4)) * 0.05);
        ctx.rotate(Math.sin(e.wob * 1.1) * 0.05);
      }
      const type = e.type === "fast" || e.type === "tank" || e.type === "shooter" || e.type === "splitter" || e.type === "explosive" || e.type === "parasite" || e.type === "summoner" || e.type === "sniper" || e.type === "warden" || e.type === "charger" || e.type === "burst" ? e.type : "grunt";
      const spr = getEnemySprites(type);
      ctx.drawImage(e.flash > 0 ? spr.hit : spr.normal, -SPRITE_FULL / 2, -SPRITE_FULL / 2, SPRITE_FULL, SPRITE_FULL);
      // V2.5 : bulle de protection (Porteur) et anneau d'aura.
      if (e.warded) {
        ctx.save();
        ctx.globalAlpha = 0.5 + 0.18 * Math.sin((time || 0) * 6 + (e.wob || 0));
        ctx.fillStyle = "rgba(89, 240, 200, 0.12)";
        ctx.strokeStyle = "#59f0c8";
        ctx.lineWidth = 0.16;
        ctx.beginPath();
        ctx.arc(0, 0, 1.34, 0, TAU);
        ctx.fill();
        ctx.stroke();
        ctx.restore();
      }
      if (e.type === "warden" && e.auraShow) {
        ctx.save();
        ctx.globalAlpha = 0.15 + 0.07 * Math.sin((time || 0) * 3.4 + (e.wob || 0));
        ctx.strokeStyle = "#59f0c8";
        ctx.lineWidth = 0.12;
        ctx.setLineDash([0.5, 0.45]);
        ctx.beginPath();
        ctx.arc(0, 0, 170 / (e.r || 19), 0, TAU);
        ctx.stroke();
        ctx.restore();
      }
    }
    ctx.restore();
    hitFlash = false;
    noGlow();
    // V2.5 : rayon de visée de l'Œil (ligne rouge qui se précise avant le tir).
    if (e.type === "sniper" && e.aimTime > 0) {
      const k = Math.max(0, Math.min(1, 1 - e.aimTime / 0.95));
      const tm = time || 0;
      ctx.save();
      ctx.translate(e.x, e.y);
      ctx.rotate(e.aimAng || 0);
      ctx.globalAlpha = 0.25 + 0.55 * k;
      ctx.strokeStyle = "#ff5470";
      ctx.lineWidth = 1.2 + k * 1.4;
      ctx.setLineDash([10, 7]);
      ctx.lineDashOffset = -tm * 60;
      ctx.beginPath();
      ctx.moveTo(e.r + 4, 0);
      ctx.lineTo(e.r + 4 + 560, 0);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.fillStyle = "#ff5470";
      ctx.beginPath();
      ctx.arc(e.r + 4 + 560, 0, 3 + k * 2, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }

  // Aperçu animé d'un ennemi (menu, bestiaire). id = type ou "boss-mini" / "boss-big".
  const ENEMY_PREVIEW = {
    basic: { type: "basic", r: 17, color: "#ff3b7b" },
    fast: { type: "fast", r: 14, color: "#ffb02e" },
    tank: { type: "tank", r: 22, color: "#b44dff" },
    shooter: { type: "shooter", r: 16, color: "#39ff88" },
    splitter: { type: "splitter", r: 19, color: "#ffd23f" },
    explosive: { type: "explosive", r: 17, color: "#ff5a3a" },
    parasite: { type: "parasite", r: 14, color: "#c86bff" },
    summoner: { type: "summoner", r: 18, color: "#4ad7ff" },
    sniper: { type: "sniper", r: 16, color: "#bfe3ff" },
    warden: { type: "warden", r: 19, color: "#59f0c8" },
    charger: { type: "charger", r: 19, color: "#ff2e3e" },
    burst: { type: "burst", r: 16, color: "#ff5fd2" },
    "boss-mini": { boss: true, bossKind: "mini", r: 24, color: "#8f6bff" },
    "boss-big": { boss: true, bossKind: "big", r: 28, color: "#ff2bd6" },
  };

  function drawEnemyPreview(cv, id, t) {
    if (!cv) return;
    const g = cv.getContext("2d");
    if (!g) return;
    const size = 84;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const px = Math.round(size * dpr);
    if (cv.width !== px || cv.height !== px) {
      cv.width = px;
      cv.height = px;
    }
    g.setTransform(dpr, 0, 0, dpr, 0, 0);
    g.clearRect(0, 0, size, size);
    const info = ENEMY_PREVIEW[id] || ENEMY_PREVIEW.basic;
    const time = t || 0;
    const fake = {
      type: info.type || "grunt",
      boss: !!info.boss,
      bossKind: info.bossKind || "",
      x: size / 2,
      y: size / 2 + (info.boss ? 4 : 2),
      r: info.r,
      color: info.color,
      flash: 0,
      wob: time * 3.4,
      num: 1,
    };
    drawEnemy(g, fake, time);
  }

  window.NeonSkins = { drawPlayer, drawPreview, drawEnemy, drawEnemyPreview };
})();
