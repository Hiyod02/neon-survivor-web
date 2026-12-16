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
    updateSpawning(dt);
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
    const idx = game.zone % Biomes.count;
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
      glow("#9bff3a", 16);
      ctx.fillStyle = "#c8ff4a";
      ctx.beginPath();
      ctx.arc(b.x, b.y, b.r * pulse, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#3d9a12";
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
    ctx.font = "800 20px 'Trebuchet MS', 'Segoe UI', sans-serif";
    ctx.lineJoin = "round";
    ctx.lineWidth = 5;
    ctx.strokeStyle = "rgba(5, 3, 15, 0.9)";
    for (const f of game.floaters) {
      const a = clamp(f.life / f.max, 0, 1);
      ctx.globalAlpha = Math.min(1, a * 1.8);
      ctx.shadowColor = "#00e5ff";
      ctx.shadowBlur = 10;
      ctx.fillStyle = "#c8fdff";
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

    const cam = game.player;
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
      dt = Math.min(dt, 0.05); // évite les grands sauts après un blocage d'onglet
      update(dt);

      hudTimer -= dt;
      if (hudTimer <= 0) {
        hudTimer = 0.08;
        updateHud();
      }
      // Sauvegarde automatique toutes les 5 secondes : un rechargement de page
      // ou un onglet fermé par erreur ne fait pas perdre la partie.
      if (state === "playing") {
        autoSaveTimer -= dt;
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
    [el.btnFsStart, el.btnFsPause, el.btnFsGame, el.btnRotateGo].forEach((b) => b.classList.add("hidden"));
  }
  showScreen("start");
  requestAnimationFrame((t) => {
    game.lastTime = t;
    frame(t);
  });
})();
