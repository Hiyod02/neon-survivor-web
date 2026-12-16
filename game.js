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
    if (game.pendingLevels > 0 && state === "playing") openLevelUp();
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
    const sub = notice + newNotice + "Niveau " + game.level + " · " + biomeFor().name + " — choisissez une amélioration";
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

  function spawnEnemy(type) {
    if (game.enemies.length >= MAX_ENEMIES) return;
    // Trop de Cracheurs vivants : on envoie un Rampeur à la place.
    if (type === "shooter" && aliveShooters() >= MAX_SHOOTERS) type = "basic";
    discover(type);
    const t = ENEMY_TYPES[type];
    const p = spawnPoint();
    const time = game.time, lvl = game.level;
    // Les ennemis deviennent plus costauds avec le temps ET avec la puissance du joueur.
    const hpMul = (1 + Math.max(0, lvl - 2) * 0.07) * (1 + time / 200);
    const spMul = Math.min(1.38, 0.9 + time / 650 + Math.max(0, lvl - 1) * 0.006);
    const hp = t.hp * hpMul;
    game.enemies.push({
      type, x: p.x, y: p.y, r: t.r,
      hp, maxHp: hp,
      dmg: t.dmg + Math.min(3, Math.floor(time / 120)),
      speed: t.speed * spMul, xp: t.xp,
      color: t.color, boss: false,
      shootTimer: type === "shooter" ? rand(1.0, 2.0) : 0,
      flash: 0, wob: rand(0, TAU),
      kbX: 0, kbY: 0,
    });
  }

  function spawnBoss(kind) {
    // Le boss apparaît toujours, même si la limite d'ennemis est atteinte.
    // Sa force augmente avec la durée de la partie et le numéro de la map.
    game.bossCount++;
    const info = BOSS_INFO[kind] || BOSS_INFO.big;
    const isBig = kind === "big";
    discover("boss-" + (isBig ? "big" : "mini"));
    const p = spawnPoint();
    const time = game.time;
    const z = game.zone;
    const hp = info.hp * (1 + 0.22 * z) * (1 + time / 200);
    game.enemies.push({
      type: "boss", bossKind: isBig ? "big" : "mini", num: game.bossCount, x: p.x, y: p.y, r: info.r,
      hp, maxHp: hp,
      dmg: info.dmg + z * 2 + Math.min(8, Math.floor(time / 120)),
      speed: info.speed + Math.min(18, z * 2) + Math.min(8, Math.floor(time / 240)),
      xp: info.xp + (isBig ? 8 : 4) * z, color: info.color, boss: true,
      flash: 0, wob: 0, kbX: 0, kbY: 0,
    });
    game.flash = isBig ? 0.8 : 0.5;
    game.shake = isBig ? 14 : 8;
    audio.sfx("boss");
    showBanner(isBig ? "GROS BOSS !" : "MINI-BOSS !", "boss");
  }

  function spawnRate() {
    const t = game.time, lvl = game.level;
    let rate = 0.6 + t * 0.013 + Math.max(0, lvl - 1) * 0.07;
    // Vagues douces : le rythme respire.
    rate *= 0.85 + 0.3 * (0.5 + 0.5 * Math.sin(t * 0.33 + 1));
    // Pendant un combat de boss, moins de vagues pour laisser de la place au duel.
    for (const e of game.enemies) {
      if (e.boss && !e.dead) { rate *= 0.4; break; }
    }
    return Math.min(7.5, rate);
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
    const t = game.time, lvl = game.level;
    game.spawnTimer -= dt;
    let guard = 0;
    while (game.spawnTimer <= 0 && guard++ < 4) {
      game.spawnTimer += 1 / spawnRate();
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
    p.x += dx * p.speed * dt;
    p.y += dy * p.speed * dt;
    // La carte est finie : le joueur reste dans ses limites.
    p.x = clamp(p.x, p.r + 6, MAP_W - p.r - 6);
    p.y = clamp(p.y, p.r + 6, MAP_H - p.r - 6);
    p.bob += dt * (mag > 0.05 ? 10 : 4);
    if (p.invuln > 0) p.invuln -= dt;
    if (p.regen > 0 && p.hp > 0) p.hp = Math.min(p.maxHp, p.hp + p.regen * dt);
    if (p.muzzle > 0) p.muzzle = Math.max(0, p.muzzle - dt);

    // Visée : joystick droit sur téléphone, souris sur ordinateur.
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
    e.hp -= amount;
    e.flash = 0.1;
    const d = Math.hypot(e.x - fromX, e.y - fromY) || 1;
    const kb = e.boss ? 6 : 26;
    e.kbX += ((e.x - fromX) / d) * kb;
    e.kbY += ((e.y - fromY) / d) * kb;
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
    // Vol de vie : chaque élimination rend un peu de vie.
    if (owner.lifesteal > 0) owner.hp = Math.min(owner.maxHp, owner.hp + owner.lifesteal);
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
    }
    // L'expérience va directement dans la barre, sans bille au sol.
    // Un petit texte flottant garde un retour visuel à l'endroit du kill.
    if (game.floaters.length < 24) {
      game.floaters.push({
        x: e.x + rand(-22, 22), y: e.y - e.r - 8 - rand(0, 14),
        text: "+" + e.xp + " XP", life: 0.75, max: 0.75,
      });
    }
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
