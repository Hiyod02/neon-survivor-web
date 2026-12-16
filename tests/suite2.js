/* Neon Survivor V3.0 — suite de tests navigateur, partie 2 :
   boss, progression permanente, sauvegardes/migrations, biomes/evenements, qualite et interface.
   Resultat : window.__suiteResult2 = { passed, failed, total, log }. */
(async () => {
  const N = window.__neon;
  if (!N) { window.__suiteResult2 = { passed: 0, failed: 1, total: 1, log: ["FAIL crochet __neon absent"] }; return; }
  const NM = window.NeonMeta, World = window.NeonWorld, Biomes = window.NeonBiomes;
  const DT = 1 / 60;
  const R = [];
  let passed = 0, failed = 0;
  function ok(cond, msg) { if (cond) { passed++; R.push("PASS " + msg); } else { failed++; R.push("FAIL " + msg); } }
  function near(a, b, tol, msg) { ok(Number.isFinite(a) && Math.abs(a - b) <= tol, msg + " [attendu " + b + " +-" + tol + ", obtenu " + (Number.isFinite(a) ? Number(a).toFixed(3) : a) + "]"); }
  function between(a, lo, hi, msg) { ok(Number.isFinite(a) && a >= lo && a <= hi, msg + " [attendu " + lo + ".." + hi + ", obtenu " + (Number.isFinite(a) ? Number(a).toFixed(3) : a) + "]"); }
  function section(t) { R.push("## " + t); }
  function T(name, fn) { try { fn(); } catch (e) { failed++; R.push("FAIL " + name + " EXCEPTION " + (e && e.message ? e.message : e)); } }
  const K = (name) => "neonSurvivor." + name;

  function resetMeta() {
    const byType = {}; for (const k in N.ENEMY_TYPES) byType[k] = 0;
    const today = NM.dateKey();
    N.meta = {
      v: 1, skills: {},
      life: {
        kills: 0, elites: 0, miniBoss: 0, bigBoss: 0, boss: 0, coins: 0, zones: 0, evos: 0,
        runs: 0, dmgDealt: 0, dmgTaken: 0, bestTime: 0, bestLevel: 1, byType,
        weaponDmg: { plasma: 0, flamer: 0, laser: 0, missiles: 0, chain: 0 },
        maxBossRun: 0, maxBigRun: 0, cleanZones: 0, fastZones: 0,
      },
      claimed: {},
      daily: { date: today, ids: NM.dailyIdsFor(today), prog: { kills: 0, byType: Object.assign({}, byType), miniBoss: 0, bigBoss: 0, coins: 0, zones: 0, evos: 0, bestTime: 0, bestLevel: 1 }, claimed: {} },
    };
    N.fx = NM.effects({});
  }
  function preclaimDiscover() {
    for (const b of N.BESTIARY) N.discovered.add(b.id);
    N.meta.claimed.o_discover_10 = true;
    N.meta.claimed.o_discover_14 = true;
  }
  function lockMissions() {
    for (const m of NM.MISSIONS) N.meta.claimed[m.id] = true;
    for (const id of N.meta.daily.ids) N.meta.daily.claimed[id] = true;
  }

  function freshRun() {
    N.startNewGame({ tutorial: true });
    N.tutorial = null;
    N.state = "paused";
    const g = N.game;
    const p = g.player;
    g.enemies.length = 0; g.bullets.length = 0; g.ebullets.length = 0; g.hazards.length = 0;
    g.obstacles.length = 0; g.pickups.length = 0; g.particles.length = 0; g.rings.length = 0;
    g.beams.length = 0; g.blasts.length = 0; g.floaters.length = 0;
    g.zone = 0; g.zoneClear = false; g.clearTimer = 0; g.time = 0; g.kills = 0; g.level = 1; g.xp = 0; g.xpNext = 18;
    g.pendingLevels = 0; g.pendingBosses.length = 0; g.bossNotice = ""; g.nextBossLevel = 5; g.nextBossKind = "mini";
    g.bossCount = 0; g.coins = 0; g.coinPity = 0;
    g.eventTimer = 9999; g.biomeTimer = 9999; g.spawnTimer = 9999; g.bonusTime = 0; g.bonusKind = "";
    g.gale = 0; g.stormTime = 0; g.stormTick = 0; g.flash = 0; g.shake = 0;
    g.offers = [];
    p.x = 1100; p.y = 1100; p.invuln = 0; p.aim = 0; p.hp = p.maxHp;
    p.weapons = [{ id: "plasma", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    return g;
  }

  function dummy(g, over) {
    const e = Object.assign({
      type: "basic", x: 1300, y: 1100, r: 15, hp: 1e9, maxHp: 1e9, dmg: 5, speed: 0, xp: 0,
      color: "#ff3b7b", boss: false, elite: false, shootTimer: 0, flash: 0, wob: 0, kbX: 0, kbY: 0,
      dead: false, burn: 0, burnDps: 0, stun: 0, aimTime: 0, aimAng: 0, windup: 0, lockDX: 0, lockDY: 0,
      dashTime: 0, dashVX: 0, dashVY: 0, chargeCd: 0, chargeTime: 0, auraShow: false, warded: false,
      castTimer: 0, casting: 0, lunge: 0, lungeTimer: 99, fuse: 0, exploded: false,
    }, over || {});
    g.enemies.push(e);
    return e;
  }

  function spawn(g, type, dx, dy, over) {
    const p = g.player;
    const e = N.spawnEnemyAt(type, p.x + dx, p.y + dy, Object.assign({ noElite: true }, over || {}));
    if (e) e.shootTimer = 0;
    return e;
  }

  function mkBoss(kind, zone) {
    const g = freshRun();
    g.zone = zone || 0;
    const p = g.player; p.x = 1100; p.y = 1100;
    N.spawnBoss(kind);
    const b = g.enemies.find((e) => e.boss);
    N.state = "playing";
    return { g, p, b };
  }

  // ============================================================
  section("3. BOSS : apparition, phases, attaques, zones, mort");
  resetMeta();
  T("apparition des boss (profils de biome, PV, bestiaire)", () => {
    for (const kind of ["mini", "big"]) {
      const { g, p, b } = mkBoss(kind, 0);
      const info = N.BOSS_INFO[kind], prof = N.BOSS_PROFILES[0];
      ok(!!b && b.boss === true && b.bossKind === kind && b.bossPhases === (kind === "big" ? 3 : 2), kind + " : cree avec " + (kind === "big" ? 3 : 2) + " phases");
      ok(b.bossZone === 0 && b.bossName === prof[kind] && b.hazardColor === prof.hazard, kind + " biome 0 : nom " + prof[kind] + " et couleur de zone");
      near(b.maxHp, info.hp * (kind === "big" ? 1 : 0.9), 0.01, kind + " : PV de base " + Math.round(info.hp * (kind === "big" ? 1 : 0.9)));
      near(b.speed, info.speed * 0.9, 0.01, kind + " : vitesse de base");
      ok(b.bossPhase === 1 && b.attackIdx === 0 && b.specialTimer > 0 && b.specialWindup === 0, kind + " : etat initial propre");
      ok(g.bossCount === 1 && N.hasLiveBoss() === true, kind + " : compteur et detection du boss vivant");
      ok(b.x >= 30 && b.x <= N.consts.MAP_W - 30 && b.y >= 30 && b.y <= N.consts.MAP_H - 30, kind + " : apparait dans la carte");
      ok(N.discovered.has("boss-" + kind), kind + " : ajoute au bestiaire");
      ok(Number.isFinite(b.dmg) && b.dmg >= 2, kind + " : degats " + b.dmg);
      g.enemies.length = 0;
    }
    { const r = mkBoss("big", 3), prof = N.BOSS_PROFILES[3];
      ok(r.b.bossZone === 3 && r.b.bossName === prof.big && r.b.hazardColor === prof.hazard, "biome 3 : le gros boss prend le profil " + prof.big);
      ok(r.b.maxHp > N.BOSS_INFO.big.hp * 1.5, "zone 3 : les PV du boss suivent l'echelle de difficulte");
      r.g.enemies.length = 0; }
    // Chaque biome a bien son profil complet.
    ok(N.BOSS_PROFILES.length === 6 && N.BOSS_PROFILES.every((pr) => pr.mini && pr.big && pr.hazard && pr.attacks.length === 4), "6 profils de boss complets (mini, big, couleur, 4 attaques)");
    // Les attaques suivent l'ordre du profil.
    const { g, p, b } = mkBoss("big", 2);
    b.specialTimer = 999;
    const pool1 = N.bossAttackPool(b).map((x) => x);
    b.attackIdx = 0;
    const pick1 = N.bossPickAttack(b), pick2 = N.bossPickAttack(b), pick3 = N.bossPickAttack(b);
    ok(pick1 === pool1[0] && pick2 === pool1[1] && pick3 === pool1[0], "les attaques alterent dans l'ordre du pool de la phase (2 attaques en phase 1)");
    ok(b.attackIdx === 3, "attackIdx avance a chaque choix");
  });

  T("phases, transitions et vulnerabilite", () => {
    let { g, p, b } = mkBoss("big", 0);
    b.x = p.x + 300; b.y = p.y; b.specialTimer = 999;
    ok(N.bossAttackPool(b).length === 2, "gros boss phase 1 : 2 attaques debloquees");
    b.hp = b.maxHp * 0.66; N.updateEnemies(DT);
    ok(b.bossPhase === 1, "a 66 % de PV : encore en phase 1");
    b.hp = b.maxHp * 0.65; N.updateEnemies(DT);
    ok(b.bossPhase === 2, "a 65 % de PV : passage en phase 2");
    ok(N.bossAttackPool(b).length === 3, "phase 2 : 3 attaques debloquees");
    ok(b.specialTimer <= 1.2 && b.specialWindup === 0 && b.dashTime === 0 && b.spiralTime === 0, "transition : attaque en cours annulee, minuteur raccourci");
    b.hp = b.maxHp * 0.29; N.updateEnemies(DT);
    ok(b.bossPhase === 3, "sous 30 % de PV : passage en phase 3");
    ok(N.bossAttackPool(b).length === 4, "phase 3 : 4 attaques debloquees");
    b.hp = b.maxHp; N.updateEnemies(DT);
    ok(b.bossPhase === 3, "la phase ne regresse pas si les PV remontent");
    const hp0 = b.hp;
    N.damageEnemy(b, 10, p.x, p.y);
    near(hp0 - b.hp, 10, 0.001, "le boss subit bien les degats (jamais invincible)");
    // Le boss ne peut pas declencher l'ecran de niveau depuis updateEnemies sans etre arrete.
    ({ g, p, b } = mkBoss("mini", 1));
    b.x = p.x + 300; b.y = p.y; b.specialTimer = 999;
    ok(N.bossAttackPool(b).length === 2, "mini-boss phase 1 : 2 attaques");
    b.hp = b.maxHp * 0.51; N.updateEnemies(DT);
    ok(b.bossPhase === 1, "mini-boss : encore en phase 1 a 51 % de PV");
    b.hp = b.maxHp * 0.5; N.updateEnemies(DT);
    ok(b.bossPhase === 2, "mini-boss : phase 2 a 50 % de PV");
    b.hp = b.maxHp * 0.05; N.updateEnemies(DT);
    ok(b.bossPhase === 2 && b.bossPhases === 2, "mini-boss : reste en phase 2 (pas de phase 3)");
  });

  T("attaques speciales des boss", () => {
    // Nova
    let { g, p, b } = mkBoss("big", 0);
    p.x = 1100; p.y = 1100; b.x = p.x + 200; b.y = p.y;
    b.specialAttack = "nova"; N.bossCastSpecial(b, p);
    ok(g.ebullets.length === 12 + 2 * 1 && g.ebullets.every((x) => x.boss), "Nova : 14 projectiles en cercle (gros boss phase 1)");
    ok(g.ebullets.every((x) => Math.abs(Math.hypot(x.vx, x.vy) - 205) < 0.5), "Nova : projectiles a 205 px/s");
    ok(g.ebullets.every((x) => x.dmg >= 4), "Nova : degats positifs");
    // Ruee
    ({ g, p, b } = mkBoss("big", 5));
    b.x = p.x + 260; b.y = p.y; b.specialTimer = 999;
    b.specialAttack = "dash"; N.bossCastSpecial(b, p);
    ok(b.dashTime > 0.9 && b.dashVX < -0.99 && Math.abs(b.dashVY) < 0.01, "Ruee : direction verrouillee vers le joueur");
    const dx0 = b.x;
    for (let i = 0; i < 30; i++) N.updateEnemies(DT);
    ok(dx0 - b.x > 50, "Ruee : " + Math.round(dx0 - b.x) + " px parcourus en 0,5 s (vitesse normale ~24 px)");
    ok(b.dashTime > 0 && b.dashTime < 0.5, "Ruee : dure environ 1 s");
    // Renforts
    ({ g, p, b } = mkBoss("big", 3)); b.bossPhase = 2; b.x = p.x + 250; b.y = p.y;
    const before = g.enemies.length;
    b.specialAttack = "summons"; N.bossCastSpecial(b, p);
    const added = g.enemies.slice(before);
    const expN = 3 + Math.min(3, 2 + Math.floor(3 / 2));
    ok(added.length === expN, "Renforts : " + expN + " sbires invoques (obtenu " + added.length + ")");
    ok(added.every((e) => e && !e.boss && e.elite === false), "Renforts : sbires ordinaires sans elite");
    ok(added.every((e) => e.type === "parasite" || e.type === "fast"), "Renforts foret : parasites et dardeurs");
    // Zones
    ({ g, p, b } = mkBoss("big", 2)); b.specialAttack = "zones"; b.x = p.x + 200; b.y = p.y; N.bossCastSpecial(b, p);
    const bursts = g.hazards.filter((h) => h.kind === "burst"), fields = g.hazards.filter((h) => h.kind === "field");
    ok(bursts.length === 4 && bursts.every((h) => h.delay > 0.9 && h.r === 74 && h.dmg >= 5), "Zones : 4 explosions annoncees (rayon 74)");
    ok(fields.length === 2 && fields.every((h) => h.delay > 0.4 && h.life === 3.6), "Zones : 2 flaques persistantes (3,6 s)");
    // Pluie
    ({ g, p, b } = mkBoss("big", 1)); b.specialAttack = "rain"; b.x = p.x + 200; b.y = p.y; N.bossCastSpecial(b, p);
    ok(g.hazards.length === 7 && g.hazards.every((h) => h.kind === "burst" && h.delay >= 0.89 && h.r === 56), "Pluie : 7 meteores annonces (gros boss phase 1)");
    // Spirale
    ({ g, p, b } = mkBoss("big", 0)); b.x = p.x + 300; b.y = p.y; b.specialTimer = 999; b.specialAttack = "spiral"; N.bossCastSpecial(b, p);
    ok(b.spiralTime > 1.7 && b.spiralTime <= 1.8, "Spirale : barrage programme 1,8 s");
    for (let i = 0; i < 40; i++) N.updateEnemies(DT);
    ok(g.ebullets.length >= 8 && g.ebullets.every((x) => x.boss), "Spirale : " + g.ebullets.length + " projectiles en 0,67 s");
    // Toutes les attaques des profils existent.
    const allAtk = new Set();
    for (const pr of N.BOSS_PROFILES) for (const a of pr.attacks) allAtk.add(a);
    ok(["nova", "dash", "summons", "zones", "rain", "spiral"].every((a) => allAtk.has(a)), "les 6 attaques speciales sont utilisees par les profils de biome");
  });

  T("boss : aucune phase bloquee, aucune invincibilite (simulation 8 s par cas)", () => {
    const cases = [["big", 0], ["big", 1], ["big", 2], ["big", 3], ["big", 4], ["big", 5], ["mini", 0], ["mini", 3]];
    for (const [kind, zone] of cases) {
      const { g, p, b } = mkBoss(kind, zone);
      b.bossPhase = kind === "big" ? 3 : 2;
      b.hp = b.maxHp * (kind === "big" ? 0.2 : 0.4);
      p.maxHp = 1e9; p.hp = 1e9;
      b.x = p.x + 260; b.y = p.y;
      let maxWindup = 0, windupRun = 0, finite = true, maxBullets = 0, maxHaz = 0;
      const steps = Math.round(8 / DT);
      for (let i = 0; i < steps; i++) {
        N.updateEnemies(DT);
        N.updateHazards(DT);
        N.updateEnemyBullets(DT);
        N.updateRings(DT); N.updateBeams(DT); N.updateParticles(DT);
        if (b.specialWindup > 0) { windupRun += DT; if (windupRun > maxWindup) maxWindup = windupRun; } else windupRun = 0;
        if (!Number.isFinite(b.x) || !Number.isFinite(b.y) || !Number.isFinite(b.hp) || !Number.isFinite(p.hp)) { finite = false; break; }
        maxBullets = Math.max(maxBullets, g.ebullets.length);
        maxHaz = Math.max(maxHaz, g.hazards.length);
      }
      ok(finite && b.x >= 0 && b.x <= N.consts.MAP_W && b.y >= 0 && b.y <= N.consts.MAP_H, kind + " biome " + zone + " : positions finies, dans la carte");
      ok(maxWindup < 1.2, kind + " biome " + zone + " : preparation d'attaque jamais bloquee (max " + maxWindup.toFixed(2) + " s)");
      ok(b.attackIdx >= 2, kind + " biome " + zone + " : attaques speciales enchaineres (attackIdx " + b.attackIdx + ")");
      ok(b.bossPhase === (kind === "big" ? 3 : 2) && b.hp > 0 && !b.dead, kind + " biome " + zone + " : phase stable, boss vivant");
      const hpBefore = b.hp;
      N.damageEnemy(b, 1, p.x, p.y);
      ok(b.hp < hpBefore, kind + " biome " + zone + " : reste vulnerable aux degats");
      R.push("   sim " + kind + " biome " + zone + " : attackIdx=" + b.attackIdx + ", projectiles max=" + maxBullets + ", zones max=" + maxHaz);
    }
    N.state = "paused";
  });

  T("zones dangereuses (hazards)", () => {
    let g = freshRun(), p = g.player; p.x = 1100; p.y = 1100; p.invuln = 0;
    N.spawnHazard(p.x + 20, p.y, 60, 0.3, "burst", 10, "#ff5a1f");
    for (let i = 0; i < 10; i++) N.updateHazards(DT);
    ok(p.hp === p.maxHp && g.hazards.length === 1, "burst : aucun degat pendant l'annonce (0,3 s)");
    for (let i = 0; i < 12; i++) N.updateHazards(DT);
    near(p.maxHp - p.hp, 10, 0.001, "burst : 10 degats au joueur dans le cercle");
    ok(g.hazards.length === 0, "burst : la zone disparait apres explosion");
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; p.invuln = 0;
    N.spawnHazard(p.x + 200, p.y, 60, 0.1, "burst", 10, "#ff5a1f");
    for (let i = 0; i < 12; i++) N.updateHazards(DT);
    ok(p.hp === p.maxHp, "burst : le joueur hors du cercle n'est pas blesse");
    // Flaque persistante
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; p.invuln = 0;
    N.spawnHazard(p.x, p.y, 60, 0.05, "field", 5, "#ff5a1f", 2.0);
    for (let i = 0; i < 6; i++) N.updateHazards(DT);
    near(p.maxHp - p.hp, 5, 0.001, "flaque : 5 degats au premier contact");
    p.invuln = 0; p.x = 1700; // hors de la flaque : on verifie l'expiration
    for (let i = 0; i < 130; i++) N.updateHazards(DT);
    ok(g.hazards.length === 0 && p.hp === p.maxHp - 5, "flaque : expire apres sa duree de vie (2 s)");
    // Zone radioactive
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; p.invuln = 0;
    N.spawnHazard(1100, 1100, 80, 0.05, "rad", 4, "#9dff3a", 2);
    const basic = dummy(g, { x: 1130, y: 1100, r: 15, hp: 100, maxHp: 100, speed: 0 });
    const bossD = dummy(g, { x: 1080, y: 1100, r: 40, hp: 500, maxHp: 500, speed: 0, boss: true });
    for (let i = 0; i < 10; i++) N.updateHazards(DT);
    ok(basic.hp < 100 && bossD.hp === 500, "zone radioactive : blesse les ennemis ordinaires mais pas les boss");
    near(p.maxHp - p.hp, 4, 0.001, "zone radioactive : blesse aussi le joueur");
    // Sables mouvants
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; p.invuln = 0;
    N.spawnHazard(1100, 1100, 64, 0.05, "slow", 0, "#e0b25a", 1);
    for (let i = 0; i < 10; i++) N.updateHazards(DT);
    ok(p.slow >= 0.29, "sables mouvants : ralentissement applique");
    ok(p.hp === p.maxHp, "sables mouvants : aucun degat direct");
    for (let i = 0; i < 80; i++) N.updateHazards(DT);
    ok(g.hazards.length === 0, "sables mouvants : la zone expire");
    // Eclair
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; p.invuln = 0;
    N.spawnHazard(1100, 1100, 50, 0.05, "bolt", 7, "#9df3ff");
    for (let i = 0; i < 5; i++) N.updateHazards(DT);
    near(p.maxHp - p.hp, 7, 0.001, "eclair : 7 degats au joueur dans le cercle");
    ok(g.beams.length === 1 && g.rings.length === 1, "eclair : trait visuel et onde au sol");
    // Geyser de lave -> flaque
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; p.invuln = 0;
    N.spawnHazard(1500, 1200, 56, 0.05, "burst", 10, "#ff7a2a", 0, true);
    for (let i = 0; i < 6; i++) N.updateHazards(DT);
    ok(g.hazards.length === 1 && g.hazards[0].kind === "field" && g.hazards[0].lava === false && g.hazards[0].life > 3.1 && g.hazards[0].life <= 3.2, "geyser de lave : l'explosion laisse une flaque (3,2 s)");
    // Plafond
    g = freshRun();
    for (let i = 0; i < 40; i++) N.spawnHazard(300 + i * 20, 300, 40, 1, "burst", 5);
    ok(g.hazards.length <= 27, "plafond de zones dangereuses respecte (" + g.hazards.length + ")");
  });

  T("mort du boss : recompenses et fin de carte", () => {
    resetMeta();
    let { g, p, b } = mkBoss("big", 0);
    g.xpNext = 1e9; p.maxHp = 200; p.hp = 100; p.surge = 0;
    const other = dummy(g, { type: "tank", x: 1400, y: 1100, r: 23, hp: 100, maxHp: 100, dmg: 10, speed: 0 });
    b.x = 1300; b.y = 1100;
    N.damageEnemy(b, b.maxHp * 2, p.x, p.y);
    ok(b.dead === true, "gros boss tue par les degats");
    ok(g.zoneClear === true && g.clearTimer > 0.8, "gros boss : fin de carte declenchee (zoneClear)");
    ok(other.hp === 25 && other.flash > 0, "onde de choc : les ennemis restants tombent a 25 % de leurs PV");
    ok(other.dead === false, "les ennemis restants ne sont pas tues par l'onde de choc");
    near(p.hp, 128, 0.001, "recompense : +28 PV au joueur (100 -> 128)");
    ok(p.surge >= 20, "recompense : SURCHARGE accordee (" + p.surge.toFixed(1) + " s)");
    ok(g.pickups.filter((c) => (c.kind || "coin") === "coin").length === 14, "recompense : 14 pieces lachees (obtenu " + g.pickups.length + ")");
    ok(N.meta.life.bigBoss === 1 && g.kills === 1 && N.meta.life.kills === 1, "compteurs : gros boss et elimination credites");
    ({ g, p, b } = mkBoss("mini", 0));
    g.xpNext = 1e9; p.maxHp = 100; p.hp = 50; p.surge = 0;
    N.damageEnemy(b, b.maxHp * 2, p.x, p.y);
    ok(b.dead === true && g.zoneClear === false, "mini-boss : meurt sans declencher la fin de carte");
    near(p.hp, 64, 0.001, "mini-boss : +14 PV");
    ok(g.pickups.length === 6, "mini-boss : 6 pieces lachees (obtenu " + g.pickups.length + ")");
    ok(p.surge >= 10 && p.surge < 20, "mini-boss : surcharge de 10 s");
    ok(N.meta.life.miniBoss === 1, "compteur mini-boss credite");
  });

  T("combat de boss complet -> victoire -> reprise -> carte suivante", () => {
    resetMeta();
    const g = freshRun();
    const p = g.player;
    N.touchMode = true; // visee pilotee par le test
    N.state = "playing";
    p.maxHp = 1e9; p.hp = 1e9; p.dmgMul = 2; g.xpNext = 1e9;
    p.x = 1100; p.y = 1100;
    p.weapons = [{ id: "plasma", level: 5, evo: true, timer: 0, tick: 0, visual: 0 }];
    g.zone = 0;
    N.spawnBoss("big");
    spawn(g, "basic", 300, 40); spawn(g, "fast", -280, 30); spawn(g, "tank", 0, 320);
    let steps = 0, sawPhase2 = false, sawPhase3 = false, sawClear = false;
    const bossRef = g.enemies.find((e) => e.boss);
    const maxSteps = Math.round(45 / DT);
    while (steps++ < maxSteps && N.state === "playing") {
      let best = null, bd = 1e18;
      for (const e of g.enemies) {
        if (e.dead) continue;
        const dx = e.x - p.x, dy = e.y - p.y;
        const d = dx * dx + dy * dy;
        if (d < bd) { bd = d; best = e; }
      }
      if (best) p.aim = Math.atan2(best.y - p.y, best.x - p.x);
      N.update(DT);
      if (bossRef.bossPhase >= 2) sawPhase2 = true;
      if (bossRef.bossPhase >= 3) sawPhase3 = true;
      if (g.zoneClear) sawClear = true;
    }
    R.push("   combat simule : " + (steps * DT).toFixed(1) + " s, etat final " + N.state);
    ok(sawPhase2 && sawPhase3, "le gros boss traverse ses phases 1 -> 2 -> 3 pendant le combat");
    ok(sawClear, "zoneClear declenche a la mort du gros boss");
    ok(N.state === "victory", "nettoyage des derniers ennemis -> ecran de victoire");
    ok(g.zone === 0 && g.zoneClear === true, "la carte suivante attend le bouton CONTINUER");
    const saved = N.readSavedRun();
    ok(!!saved && saved.screen === "victory" && saved.victory && saved.victory.zone === 0, "victoire sauvegardee (ecran victory)");
    ok(localStorage.getItem(K("run.bak")) !== null, "sauvegarde de victoire doublee (.bak)");
    ok(document.getElementById("victory-sub").textContent.indexOf("carte 1") !== -1, "sous-titre de victoire renseigne");
    const fastBefore = N.meta.life.fastZones;
    N.savedRun = null; N.state = "start";
    N.resumeRun();
    ok(N.state === "victory", "reprise sur l'ecran de victoire apres rechargement");
    ok(N.meta.life.fastZones === fastBefore, "la reprise ne recompte pas les defis de carte");
    N.continueFromVictory();
    ok(N.state === "playing" && g.zone === 1 && g.zoneClear === false, "CONTINUER charge la carte suivante (zone 1)");
    ok(N.meta.life.zones === 1, "compteur de cartes terminees +1");
    ok(g.obstacles.length === 15 && g.obstacles.every((o) => o.type === World.obstacleFor(1).id), "nouveaux obstacles du biome 1");
    const np = g.player;
    ok(np.x === N.consts.MAP_W / 2 && np.y === N.consts.MAP_H / 2 && np.invuln >= 1.2, "joueur replace au centre avec un repit");
    ok(np.maxHp === 1e9 && np.hp <= np.maxHp && np.hp > 1000 && N.meta.life.zones === 1, "PV conserves apres le changement de carte");
    ok(N.readSavedRun().screen === "playing" && N.readSavedRun().game.zone === 1, "partie sauvegardee sur la nouvelle carte");
    N.state = "paused"; N.touchMode = false;
  });

  // ============================================================
  section("4. PROGRESSION PERMANENTE : competences, missions, stats");
  T("meta.js : structure des donnees", () => {
    ok(NM.SKILLS.length === 20, "20 competences");
    ok(NM.SKILLS.every((s) => s.costs.length === s.max && s.costs.every((c, i) => c > 0 && (i === 0 || c > s.costs[i - 1]))), "couts croissants et complets pour chaque competence");
    ok(NM.MISSIONS.every((m) => m.reward > 0 && m.target > 0 && m.id && m.name && m.desc), "missions permanentes bien formees (" + NM.MISSIONS.length + ")");
    ok(NM.DAILY_POOL.length === 17 && NM.DAILY_POOL.every((m) => m.reward > 0 && m.target > 0), "17 missions quotidiennes");
    const ids = NM.dailyIdsFor("2026-12-16");
    ok(ids.length === 3 && new Set(ids).size === 3 && ids.every((id) => NM.isDaily(id)), "3 quotidiennes distinctes par date");
    ok(NM.dailyIdsFor("2026-12-16").join() === ids.join(), "quotidiennes stables pour une meme date");
    ok(NM.dailyIdsFor("2026-12-17").join() !== ids.join(), "quotidiennes renouvelees le lendemain");
    ok(NM.missionById("o_discover_14").target === 14 && N.BESTIARY.length === 14, "mission GRAND BESTIAIRE alignee sur les 14 adversaires");
    const allMetrics = NM.MISSIONS.concat(NM.DAILY_POOL).map((m) => m.metric);
    const re = /^(kills|kills:[a-z]+|elites|miniBoss|bigBoss|boss|coins|zones|evos|discovered|bestTime|bestLevel|runBosses|runBig|cleanZones|fastZones|weapon:any|weapon:(plasma|flamer|laser|missiles|chain))$/;
    const unknown = allMetrics.filter((mt) => !re.test(mt));
    ok(unknown.length === 0, "toutes les metriques de mission sont reconnues (" + unknown.join(",") + ")");
    const badTypes = allMetrics.filter((mt) => mt.indexOf("kills:") === 0 && !N.ENEMY_TYPES[mt.slice(6)]);
    ok(badTypes.length === 0, "les metriques kills:<type> visent des ennemis existants");
    const idsSet = new Set();
    ok(NM.MISSIONS.concat(NM.DAILY_POOL).every((m) => { if (idsSet.has(m.id)) return false; idsSet.add(m.id); return true; }), "identifiants de missions uniques");
    ok(NM.MISSIONS.every((m) => ["objectif", "boss", "arme", "defi"].indexOf(m.kind) !== -1), "chaque mission permanente a une categorie valide");
  });

  T("arbre de competences : couts, rangs, effets, sauvegarde", () => {
    resetMeta(); N.wallet = 5000; N.state = "start";
    N.openMeta("start");
    ok(N.state === "meta", "openMeta ouvre la Progression");
    const w0 = N.wallet;
    N.buySkill("atk_dmg");
    ok(N.meta.skills.atk_dmg === 1 && N.wallet === w0 - 20, "PUISSANCE DE FEU rang 1 : cout 20");
    near(N.fx.dmg, 0.04, 1e-9, "effet applique : +4 % degats");
    for (let i = 0; i < 4; i++) N.buySkill("atk_dmg");
    ok(N.meta.skills.atk_dmg === 5 && N.wallet === w0 - 320, "5 rangs : 320 pieces (20+35+55+85+125)");
    const wSat = N.wallet; N.buySkill("atk_dmg");
    ok(N.meta.skills.atk_dmg === 5 && N.wallet === wSat, "rang max : achat refuse sans debit");
    ok(NM.nextCost(NM.skillById("atk_dmg"), 5) === null, "nextCost null au rang maximum");
    N.wallet = 10; N.buySkill("tec_cannon");
    ok(!N.meta.skills.tec_cannon && N.wallet === 10, "fonds insuffisants : achat refuse");
    N.buySkill("inconnue");
    ok(Object.keys(N.meta.skills).length === 1, "identifiant inconnu ignore");
    N.wallet = 5000;
    for (const [id, times] of [["def_hp", 5], ["def_shield", 3], ["tec_cannon", 2], ["tec_proj", 1], ["atk_boss", 4], ["mob_antidote", 3], ["sur_boss", 2], ["sur_heal", 3]]) {
      for (let i = 0; i < times; i++) N.buySkill(id);
    }
    near(N.fx.maxHp, 50, 1e-9, "VITALITE x5 : +50 PV max");
    near(N.fx.shield, 60, 1e-9, "BOUCLIER x3 : +60 bouclier");
    ok(N.fx.cannons === 2 && N.fx.proj === 1, "TOURELLE x2 (+2) et PROJECTILE x1 (+1)");
    near(N.fx.bossDmg, 0.24, 1e-9, "BRISE-BOSS x4 : +24 % contre elites et boss");
    ok(N.fx.antidote === 3, "ANTIDOTE x3");
    near(N.fx.bossHeal, 0.4, 1e-9, "HERBORISTE x2 : +40 % de soin des boss");
    near(N.fx.levelHeal, 12, 1e-9, "SOIN DE NIVEAU x3 : +12 PV par niveau");
    ok(N.meta.skills.def_hp <= 5 && N.meta.skills.tec_cannon === 2, "rangs bornes au maximum de chaque competence");
    ok(N.wallet === 5000 - (320 + 195 + 270 + 120 + 255 + 125 + 95 + 195), "total debite exact : 1575 depenses dans ce lot (" + N.wallet + " restants)");
    const stored = JSON.parse(localStorage.getItem(K("meta")));
    ok(stored && stored.skills.atk_dmg === 5 && stored.skills.def_hp === 5, "achat sauvegarde dans neonSurvivor.meta");
    ok(localStorage.getItem(K("coins")) === String(N.wallet) && localStorage.getItem(K("coins.bak")) === String(N.wallet), "portefeuille sauvegarde (et copie .bak)");
    N.renderMeta();
    const maxBtn = document.querySelector('#meta-skills .meta-buy[data-skill="atk_dmg"]');
    ok(maxBtn && maxBtn.disabled && maxBtn.textContent === "MAX", "UI : competence max affiche MAX et bouton desactive");
    const btns = document.querySelectorAll("#meta-skills .meta-buy");
    ok(btns.length === NM.SKILLS.length, "UI : un bouton d'achat par competence (" + btns.length + ")");
    N.closeMeta();
    ok(N.state === "start", "closeMeta revient au menu");
  });

  T("bonus permanents appliques une seule fois (debut, reprise, migration)", () => {
    resetMeta();
    N.meta.skills = { def_hp: 2, def_shield: 1, tec_cannon: 1, tec_proj: 1 };
    N.fx = NM.effects(N.meta.skills);
    let g = freshRun();
    let p = g.player;
    ok(p.maxHp === 120 && p.hp === 120, "debut de partie : +20 PV max appliques et soignes (120)");
    ok(p.shieldMax === 20 && p.shield === 20, "bouclier permanent : 20/20");
    ok(p.cannons === 1 && p.projAdd === 1, "tourelle +1 et projectile +1");
    ok(p.metaBonus.hp === 20 && p.metaBonus.shield === 20 && p.metaBonus.cannons === 1 && p.metaBonus.proj === 1, "bonus permanents memorises dans metaBonus");
    N.applyMetaSync(p);
    ok(p.maxHp === 120 && p.shieldMax === 20 && p.cannons === 1 && p.projAdd === 1, "re-appliquer applyMetaSync ne double rien");
    const snap = JSON.parse(JSON.stringify(N.snapshotGame()));
    N.resetGame();
    ok(N.restoreGame(snap), "restauration de la partie");
    p = N.game.player;
    ok(p.maxHp === 120 && p.shieldMax === 20 && p.cannons === 1 && p.projAdd === 1, "reprise : bonus appliques une seule fois (pas 140 PV)");
    N.resetGame(); N.restoreGame(snap); p = N.game.player;
    ok(p.maxHp === 120 && p.shieldMax === 20 && p.cannons === 1 && p.projAdd === 1, "reprise repetee : toujours 120 PV, 1 tourelle");
    const old = JSON.parse(JSON.stringify(snap));
    delete old.player.metaBonus;
    old.player.maxHp = 100; old.player.hp = 90; old.player.shieldMax = 0; old.player.shield = 0; old.player.cannons = 0; old.player.projAdd = 0;
    N.resetGame();
    ok(N.restoreGame(old), "ancienne sauvegarde (sans metaBonus) restauree");
    p = N.game.player;
    ok(p.maxHp === 120 && p.hp === 110 && p.shieldMax === 20 && p.cannons === 1 && p.projAdd === 1, "migration : bonus ajoutes une seule fois (PV 90 -> 110)");
    N.meta.skills.def_hp = 3; N.fx = NM.effects(N.meta.skills);
    N.resetGame(); N.restoreGame(snap); p = N.game.player;
    ok(p.maxHp === 130 && p.shieldMax === 20 && p.cannons === 1 && p.projAdd === 1, "competence amelioree depuis la sauvegarde : seul l'ecart +10 PV est ajoute (130)");
    N.resetGame(); N.restoreGame(snap); p = N.game.player;
    ok(p.maxHp === 130, "meme sauvegarde restauree deux fois : toujours 130 PV");
    // Effets en jeu des competences (degats, armure, esquive, soin de niveau, surcharge).
    resetMeta();
    N.meta.skills = { atk_dmg: 5, atk_crit: 4, atk_surge: 3, def_armor: 4, mob_dodge: 0, mob_speed: 5, mob_invuln: 3, tec_rate: 5, tec_range: 4, sur_coins: 4, sur_xp: 4, sur_heal: 3, sur_boss: 3 };
    N.fx = NM.effects(N.meta.skills);
    g = freshRun(); p = g.player;
    near(N.dmgMulNow(p), 1.2, 1e-9, "PUISSANCE DE FEU x5 : degats x1.20");
    near(N.rateMulNow(p), 1.2, 1e-9, "CADENCE x5 : cadence x1.20");
    near(N.rangeMulNow(p), 1.16, 1e-9, "PORTEE x4 : portee x1.16");
    ok(Math.abs(N.rollDamage(p, 100).dmg) > 100, "degats de base multiplies");
    p.crit = 0;
    let crits = 0;
    for (let i = 0; i < 4000; i++) if (N.rollDamage(p, 10).crit) crits++;
    between(crits / 4000, 0.12, 0.20, "PRECISION x4 : environ 16 % de critiques (" + (crits / 40).toFixed(1) + " %)");
    p.invuln = 0; p.shield = 0; p.shieldMax = 0;
    const hpA = p.hp; N.hurtPlayer(100);
    near(hpA - p.hp, 88, 0.01, "BLINDAGE x4 : -12 % de degats subis (100 -> 88)");
    ok(Math.abs(p.invuln - (0.75 + 0.45)) < 1e-9, "REFLEXES x3 : invulnerabilite +0,45 s");
    // Soin de niveau : +8 + 12 PV.
    p.hp = 50; g.xp = g.xpNext - 1; g.level = 1; g.pendingLevels = 0;
    N.addXp(2);
    ok(g.level === 2 && p.hp === 70, "SOIN DE NIVEAU x3 : +20 PV au passage de niveau (8 + 12)");
    g.pendingLevels = 0; N.state = "paused";
    // Surcharge de boss prolongee (+25 % par rang) et soin des boss (+20 % par rang).
    near(N.fx.surge, 0.75, 1e-9, "SURCHARGE x3 : +75 % de duree de surcharge");
    near(N.fx.bossHeal, 0.6, 1e-9, "HERBORISTE x3 : +60 % de soin des boss");
  });

  T("missions : recompenses uniques, persistance, quotidiennes", () => {
    resetMeta(); preclaimDiscover(); N.state = "start"; N.wallet = 0;
    N.meta.life.kills = 100;
    N.checkMissions();
    ok(N.meta.claimed.o_kills_100 === true && N.wallet === 30, "PREMIER SANG (100 eliminations) : +30 pieces");
    N.checkMissions();
    ok(N.wallet === 30, "aucune double recompense");
    N.meta.life.kills = 5000; N.meta.life.coins = 1000; N.meta.life.bestTime = 600; N.meta.life.bestLevel = 30; N.meta.life.elites = 25;
    const w = N.wallet;
    N.checkMissions();
    const exp = 70 + 160 + 35 + 70 + 120 + 45 + 90 + 100 + 50 + 150 + 60;
    ok(N.wallet === w + exp, "11 missions terminees d'un coup (dont SANS FIN) : +" + exp + " pieces (obtenu " + (N.wallet - w) + ")");
    ok(["o_kills_1000", "o_kills_5000", "o_level_10", "o_level_20", "o_level_30", "o_time_300", "o_time_600", "d_marathon", "o_coins_200", "o_coins_1000", "o_elites_25"].every((id) => N.meta.claimed[id] === true), "toutes les missions remplies sont marquees");
    N.checkMissions();
    ok(N.wallet === w + exp, "controle repete : aucun doublon");
    N.saveMeta();
    N.meta = N.loadMeta(); N.fx = NM.effects(N.meta.skills);
    N.checkMissions();
    ok(N.wallet === w + exp && N.meta.claimed.o_kills_5000 === true && N.meta.life.kills === 5000, "sauvegarde/relecture : progression et recompenses conservees, rien de re-verse");
    // Quotidiennes
    resetMeta(); preclaimDiscover(); N.wallet = 0;
    N.meta.daily.ids = ["dk_kills", "dk_fast", "dk_tank"];
    N.meta.daily.prog.kills = 120;
    N.checkMissions();
    ok(N.wallet === 25 && N.meta.daily.claimed.dk_kills === true, "quotidienne CHASSE DU JOUR : +25 pieces une fois");
    N.checkMissions();
    ok(N.wallet === 25, "quotidienne non doublee");
    N.meta.daily.date = "2000-01-01"; N.meta.daily.prog.kills = 999; N.meta.daily.claimed.dk_kills = true; N.metaDirty = false;
    N.meta.life.kills = 77;
    N.ensureDaily();
    ok(N.meta.daily.date === NM.dateKey() && N.meta.daily.ids.length === 3, "nouveau jour : quotidiennes renouvelees");
    ok(N.meta.daily.prog.kills === 0 && !N.meta.daily.claimed.dk_kills && N.metaDirty === true, "progression quotidienne remise a zero");
    ok(N.meta.life.kills === 77 && Object.keys(N.meta.claimed).length === 2, "compteurs de toujours et missions permanentes intacts");
    // Metriques par type
    resetMeta(); preclaimDiscover(); N.wallet = 0;
    N.meta.daily.ids = ["dk_sniper", "dk_warden", "dk_burst"];
    N.meta.daily.prog.byType.sniper = 8; N.meta.daily.prog.byType.burst = 7;
    N.checkMissions();
    ok(N.meta.daily.claimed.dk_sniper === true && N.meta.daily.claimed.dk_burst !== true && N.wallet === 25, "metrique kills:sniper validee (8/8), kills:burst non validee (7/8)");
    ok(N.meta.daily.prog.byType.warden === 0, "compteurs par type independants");
    // Defis : boss dans la meme partie, cartes propres/rapides, evolutions, armes.
    resetMeta(); preclaimDiscover(); N.wallet = 0; N.state = "start";
    N.meta.life.maxBossRun = 4; N.meta.life.maxBigRun = 2; N.meta.life.cleanZones = 1; N.meta.life.fastZones = 1; N.meta.life.evos = 5;
    N.meta.life.weaponDmg.plasma = 5000; N.meta.life.weaponDmg.chain = 4999;
    N.meta.life.miniBoss = 5; N.meta.life.bigBoss = 3; N.meta.life.zones = 3;
    N.checkMissions();
    ok(["d_bossrun", "d_bigrun", "d_clean", "d_fast", "o_evo_1", "o_evo_5", "w_plasma", "b_mini_5", "b_big_3", "o_zones_3"].every((id) => N.meta.claimed[id] === true), "defis, armes, boss et cartes valides quand les seuils sont atteints");
    ok(N.meta.claimed.w_chain !== true && N.meta.claimed.w_all !== true && N.meta.claimed.b_big_10 !== true && N.meta.claimed.o_zones_10 !== true, "missions non terminees : non reclamees");
    ok(N.wallet === 910, "total des recompenses de ce lot exact : 910 (obtenu " + N.wallet + ")");
    // Decouverte : 14/14
    resetMeta(); N.state = "start";
    const wDisc = N.wallet;
    for (const b of N.BESTIARY) N.discovered.add(b.id);
    N.checkMissions();
    ok(N.meta.claimed.o_discover_10 === true && N.meta.claimed.o_discover_14 === true && N.wallet === wDisc + 240, "GRAND BESTIAIRE (14/14) : +60 et +180 pieces");
    N.checkMissions();
    ok(N.wallet === wDisc + 240, "recompenses de decouverte non repetees");
  });

  T("decouvertes et statistiques de carriere", () => {
    resetMeta(); N.wallet = 0; N.state = "start";
    N.discovered.clear(); N.discovered.add("basic");
    ok(N.discover("fast") === true && N.wallet === 5 && N.discovered.has("fast"), "decouverte : +5 pieces une seule fois");
    ok(N.discover("fast") === false && N.wallet === 5, "meme adversaire re-decouvert : rien");
    ok(N.discover("inexistant") === false && N.wallet === 5, "identifiant inconnu : rien");
    // Carriere
    resetMeta(); preclaimDiscover(); N.state = "start"; N.best = 0; N.bestLevel = 1; N.wallet = 100;
    let g = freshRun(); let p = g.player; N.state = "playing";
    g.time = 123.4; g.kills = 7; g.level = 4; g.xpNext = 1e9;
    g.stats.dmgDealt = 555; g.stats.dmgTaken = 33; g.stats.dodges = 3; g.stats.obstaclesBroken = 2; g.stats.weaponDmg.plasma = 400; g.coins = 5;
    N.gameOver();
    ok(N.state === "over", "gameOver affiche l'ecran de fin");
    ok(N.meta.life.runs === 1 && N.meta.life.dmgDealt === 555 && N.meta.life.dmgTaken === 33, "statistiques de carriere : parties, degats infliges et subis");
    near(N.meta.life.bestTime, 123.4, 0.001, "temps record de carriere mis a jour");
    ok(N.best === 123.4 && N.wallet === 115, "nouveau record : +15 pieces");
    ok(localStorage.getItem(K("run")) === null && localStorage.getItem(K("run.bak")) === null, "partie terminee : sauvegarde et copie effacees");
    ok(document.getElementById("over-time").textContent === "02:03", "temps affiche 02:03");
    ok(document.getElementById("over-detail").innerHTML.indexOf("555") !== -1, "detail de fin : degats infliges affiches");
    const st = JSON.parse(localStorage.getItem(K("meta")));
    ok(st.life.runs === 1 && st.life.dmgDealt === 555, "carriere sauvegardee dans localStorage");
    // Deuxieme partie sans record.
    g = freshRun(); N.state = "playing"; g.time = 50; g.xpNext = 1e9;
    const wBefore = N.wallet, runsBefore = N.meta.life.runs;
    N.gameOver();
    ok(N.wallet === wBefore && N.meta.life.runs === runsBefore + 1 && N.best === 123.4, "sans record : aucune prime, compteurs mis a jour");
    // Statistiques par arme et degats reels.
    resetMeta(); N.state = "playing";
    g = freshRun(); p = g.player; g.xpNext = 1e9; N.state = "playing";
    const t1 = dummy(g, { x: p.x + 300, y: p.y, r: 20, hp: 10, maxHp: 10 });
    N.damageEnemy(t1, 25, p.x, p.y, false, "plasma");
    near(g.stats.dmgDealt, 10, 0.001, "degats infliges comptes sans le surplus (25 sur 10 PV -> 10)");
    near(g.stats.weaponDmg.plasma, 10, 0.001, "degats d'arme comptes sans le surplus");
    near(N.meta.life.weaponDmg.plasma, 25, 0.001, "degats carriere par arme accumules");
    const t2 = dummy(g, { x: p.x + 300, y: p.y, r: 20, hp: 50, maxHp: 50 });
    N.damageEnemy(t2, 5, p.x, p.y, false, "cannon");
    ok(!N.meta.life.weaponDmg.cannon && g.stats.dmgDealt === 15 && g.stats.weaponDmg.plasma === 10, "tourelle : compte dans les degats de la partie, pas dans une arme suivie");
    N.state = "start";
  });

  // ============================================================
  section("5. SAUVEGARDES : reprise, migration, corruption");
  T("sauvegarde et restauration completes d'une partie", () => {
    resetMeta(); N.state = "paused";
    let g = freshRun(); let p = g.player;
    g.time = 123.4; g.kills = 17; g.level = 6; g.xp = 4; g.xpNext = 70; g.zone = 2; g.coins = 9; g.bossCount = 2;
    g.nextBossLevel = 10; g.nextBossKind = "big"; g.pendingBosses = ["big"]; g.bossNotice = ""; g.zoneClear = false;
    g.eventTimer = 21; g.biomeTimer = 13; g.bonusKind = "gold"; g.bonusTime = 5; g.gale = 2;
    p.hp = 63; p.maxHp = 140; p.shieldMax = 25; p.shield = 10; p.surge = 3; p.crit = 0.16; p.dmgMul = 1.24; p.rateMul = 1.1; p.rangeMul = 1.12;
    p.projAdd = 1; p.aoe = 1; p.lifesteal = 1; p.regen = 0.5; p.thorns = 6; p.bomb = 1; p.cannons = 2; p.aegis = 1;
    p.weapons = [{ id: "plasma", level: 3, evo: false, timer: 0.1, tick: 0, visual: 0 }, { id: "laser", level: 5, evo: true, timer: 0.2, tick: 0, visual: 0 }];
    p.up.damage = 2; p.up.crit = 3; p.up.aoe = 1; p.up.cannon = 2; p.aim = 1.2;
    g.obstacles.push({ type: World.obstacleFor(2).id, x: 1600, y: 1500, r: 28, hp: 30, maxHp: 40, v: 1, flash: 0 });
    g.pickups.push({ x: 1200, y: 1200, vx: 10, vy: -5, age: 1, spin: 0, value: 3 });
    g.pickups.push({ kind: "heal", x: 1250, y: 1210, vx: 0, vy: 0, age: 1, spin: 0, value: 14, ttl: 7 });
    dummy(g, { type: "basic", x: 1300, y: 1100, r: 15, hp: 12, maxHp: 20, dmg: 8, speed: 60, xp: 2 });
    g.enemies.push({ type: "splitter", small: true, x: 1400, y: 1150, r: 11, hp: 5, maxHp: 6, dmg: 4, speed: 80, xp: 1, color: "#ffd23f", boss: false, shootTimer: 0, flash: 0, wob: 1, kbX: 0, kbY: 0 });
    g.stats.weaponDmg.plasma = 400; g.stats.weaponDmg.laser = 150; g.stats.bossKills = 2; g.stats.bigBossKills = 1;
    g.stats.dmgDealt = 555; g.stats.dmgTaken = 12; g.stats.dodges = 3; g.stats.eventsSeen = 4; g.stats.biomeUses = 5; g.stats.bonusTaken = 2; g.stats.obstaclesBroken = 4;
    const snapStr = JSON.stringify(N.snapshotGame());
    const snap = JSON.parse(snapStr);
    N.resetGame();
    ok(N.restoreGame(snap), "restoreGame accepte la sauvegarde");
    g = N.game; p = g.player;
    ok(g.time === 123.4 && g.kills === 17 && g.level === 6 && g.xp === 4 && g.xpNext === 70 && g.zone === 2 && g.coins === 9, "progression : temps, eliminations, niveau, XP, carte, pieces");
    ok(g.bossCount === 2 && g.nextBossLevel === 10 && g.nextBossKind === "big" && g.pendingBosses.join() === "big" && g.bossNotice === "", "boss : paliers, boss en attente et annonce");
    ok(g.eventTimer === 21 && g.biomeTimer === 13 && g.bonusKind === "gold" && g.bonusTime === 5 && g.gale === 2, "evenements : minuteurs, bonus et rafale");
    ok(p.hp === 63 && p.maxHp === 140 && p.shield === 10 && p.shieldMax === 25 && p.surge === 3, "joueur : PV, bouclier, surcharge");
    ok(p.crit === 0.16 && p.dmgMul === 1.24 && p.rateMul === 1.1 && p.rangeMul === 1.12 && p.projAdd === 1 && p.aoe === 1, "joueur : multiplicateurs et ameliorations");
    ok(p.lifesteal === 1 && p.regen === 0.5 && p.thorns === 6 && p.bomb === 1 && p.cannons === 2 && p.aegis === 1, "joueur : vol de vie, regeneration, epines, bombe, tourelles, egide");
    ok(p.weapons.length === 2 && p.weapons[0].id === "plasma" && p.weapons[0].level === 3 && p.weapons[0].evo === false && p.weapons[1].id === "laser" && p.weapons[1].level === 5 && p.weapons[1].evo === true, "armes : types, niveaux et evolution conserves");
    ok(p.up.damage === 2 && p.up.crit === 3 && p.up.aoe === 1 && p.up.cannon === 2 && p.up.speed === 0, "compteurs d'ameliorations conserves");
    ok(p.invuln >= 0.9 && p.moving === false && p.cannonsReady.length === 0, "etats transitoires reinitialises (invulnerabilite de reprise)");
    ok(g.obstacles.length === 1 && g.obstacles[0].hp === 30 && g.obstacles[0].type === World.obstacleFor(2).id, "obstacles conserves");
    ok(g.pickups.length === 2 && g.pickups[0].value === 3 && g.pickups[1].kind === "heal" && g.pickups[1].ttl === 7 && g.pickups[1].value === 14, "pieces et fleurs de vie au sol conservees");
    ok(g.enemies.length === 2 && g.enemies[0].hp === 12 && g.enemies[0].speed === 60 && g.enemies[1].small === true && g.enemies[1].type === "splitter", "ennemis conserves (dont petite gelee)");
    ok(g.stats.weaponDmg.plasma === 400 && g.stats.weaponDmg.laser === 150 && g.stats.bossKills === 2 && g.stats.bigBossKills === 1 && g.stats.dmgDealt === 555 && g.stats.dmgTaken === 12 && g.stats.dodges === 3 && g.stats.eventsSeen === 4 && g.stats.biomeUses === 5 && g.stats.bonusTaken === 2 && g.stats.obstaclesBroken === 4, "statistiques de la partie conservees");
    // Robustesse : valeurs aberrantes bornees.
    const bad = JSON.parse(snapStr + "");
    bad.player.hp = -50; bad.player.maxHp = "abc"; bad.player.weapons = [{ id: "plasma", level: 99 }, { id: "plasma", level: 2 }, { id: "laser", level: -3 }, { id: "chain", level: 2 }, { id: "missiles", level: 2 }, null];
    bad.player.up = { damage: "x", crit: -5, aoe: 999 };
    bad.time = -10; bad.level = 0; bad.zone = -4; bad.enemies = [{ type: "inconnu", x: "zz", y: 100, hp: 5 }, { x: "a", y: 0, hp: 5 }, { boss: true, x: 300, y: 300, hp: 50, bossPhase: 99, r: -5 }];
    N.resetGame();
    ok(N.restoreGame(bad), "sauvegarde aberrante : restauration sans erreur");
    g = N.game; p = g.player;
    ok(p.hp >= 1 && p.maxHp >= 1 && p.hp <= p.maxHp && Number.isFinite(p.hp), "PV aberrants bornes");
    ok(p.weapons.length === 3 && p.weapons[0].id === "plasma" && p.weapons[0].level === 5 && p.weapons[1].id === "laser" && p.weapons[1].level === 1, "armes : doublons retires, niveaux bornes 1..5, 3 armes max");
    ok(p.up.damage === 0 && p.up.crit === 0 && p.up.aoe === 99, "compteurs d'ameliorations nettoyes");
    ok(g.time === 0 && g.level === 1 && g.zone === 0, "temps, niveau et carte bornes");
    ok(g.enemies.length === 1 && g.enemies[0].type === "boss" && g.enemies[0].bossKind === "mini" && g.enemies[0].bossPhase === 2 && g.enemies[0].r >= 6, "ennemis invalides retires, boss mini borne (phase 2, rayon 6)");
  });

  T("sauvegarde d'un ecran de niveau et reprise des offres", () => {
    resetMeta();
    let g = freshRun(); let p = g.player;
    p.weapons = [{ id: "laser", level: 2, evo: false, timer: 0.1, tick: 0, visual: 0 }];
    g.level = 7; g.pendingLevels = 2;
    const offs = [N.resolveOffer("wup:laser"), N.resolveOffer("speed")];
    ok(offs.every(Boolean), "offres resolues");
    N.state = "levelup";
    N.saveRun("levelup", { offers: offs, sub: "SUB TEST" });
    const s = N.readSavedRun();
    ok(s && s.screen === "levelup" && s.offers.length === 2 && s.offers[0] === "wup:laser" && s.levelupSub === "SUB TEST", "sauvegarde de niveau : identifiants d'offres et sous-titre");
    N.state = "start"; N.savedRun = null;
    N.resumeRun();
    g = N.game; p = g.player;
    ok(N.state === "levelup" && g.pendingLevels === 2 && g.offers.length === 2 && g.offers[0].id === "wup:laser", "reprise : offres restaurees et ecran de niveau rouvert");
    ok(document.getElementById("levelup-sub").textContent === "SUB TEST", "reprise : sous-titre conserve");
    ok(document.querySelectorAll("#upgrades .upgrade-card").length === 2, "reprise : cartes d'amelioration affichees");
    N.levelupAt = performance.now() - 5000;
    N.chooseUpgrade(0);
    ok(p.weapons[0].level === 3 && N.state === "levelup" && g.pendingLevels === 1, "choix applique, deuxieme montee de niveau enchainer");
    N.levelupAt = performance.now() - 5000;
    N.chooseUpgrade(0);
    ok(N.state === "playing" && g.pendingLevels === 0, "deuxieme choix : retour en jeu");
    N.state = "paused";
  });

  T("migration des anciennes sauvegardes de partie", () => {
    resetMeta(); N.state = "start";
    const legacy = { v: 1, savedAt: Date.now(), screen: "playing", game: {
      time: 42.5, kills: 5, level: 3, xp: 1, zone: 0,
      player: { x: 1100, y: 1100, speed: 230, hp: 80, maxHp: 100, damage: 5, fireInterval: 0.3, shots: 2, crit: 0.1, shield: 0, shieldMax: 0, cannonAngle: 0, cannonsReady: [], cannonAim: [], aoe: 0, lifesteal: 0, regen: 0, thorns: 0, bomb: 0 },
    } };
    N.writeStore(K("run"), JSON.stringify(legacy));
    const raw = N.readSavedRun();
    ok(!!raw, "ancienne sauvegarde (sans armes) relue");
    ok(N.restoreGame(raw.game), "ancienne sauvegarde restauree");
    let g = N.game, p = g.player;
    ok(g.time === 42.5 && g.kills === 5 && g.level === 3 && g.xpNext === 18, "progression de l'ancienne partie conservee, xpNext complete");
    ok(p.weapons.length === 1 && p.weapons[0].id === "plasma" && p.weapons[0].level === 1, "fusil a plasma offert aux anciennes sauvegardes");
    near(p.dmgMul, 5 / 3, 0.001, "ancien bonus de degats converti en multiplicateur (x1,67)");
    near(p.rateMul, 0.4 / 0.3, 0.001, "ancien bonus de cadence converti en multiplicateur (x1,33)");
    ok(p.projAdd === 1, "ancien tir multiple converti (+1 projectile)");
    ok(p.maxHp === 100 && p.hp === 80 && p.crit === 0.1, "PV et critique conserves");
    ok(g.obstacles.length === 15 && g.pickups.length === 0 && g.enemies.length === 0, "obstacles regeneres, listes absentes initialisees");
    ok(g.stats && g.stats.dmgDealt === 0 && g.stats.weaponDmg.plasma === 0, "statistiques V2.4 absentes : compteurs a zero");
    const noV = JSON.parse(JSON.stringify(legacy)); delete noV.v;
    N.writeStore(K("run"), JSON.stringify(noV));
    ok(!!N.readSavedRun(), "sauvegarde sans champ v acceptee");
    const badW = JSON.parse(JSON.stringify(legacy)); badW.game.player.weapons = [null, { id: "inconnue", level: 3 }];
    N.restoreGame(badW.game);
    ok(N.game.player.weapons.length === 1 && N.game.player.weapons[0].id === "plasma", "liste d'armes illisible : repli sur le plasma");
    const fut = JSON.parse(JSON.stringify(legacy)); fut.v = 99;
    localStorage.setItem(K("run"), JSON.stringify(fut));
    localStorage.removeItem(K("run.bak"));
    ok(N.readSavedRun() === null, "sauvegarde d'une version inconnue refusee (pas de corruption)");
    ok(localStorage.getItem(K("run.corrupt")) === JSON.stringify(fut), "sauvegarde d'une version inconnue archivee intacte");
    N.dropStore(K("run")); N.state = "start";
  });

  T("migration des anciennes progressions permanentes", () => {
    resetMeta(); N.state = "start";
    localStorage.removeItem(K("meta.bak")); localStorage.removeItem(K("meta.corrupt"));
    localStorage.removeItem(K("best")); localStorage.removeItem(K("best.bak")); localStorage.removeItem(K("best.corrupt"));
    localStorage.removeItem(K("bestLevel")); localStorage.removeItem(K("bestLevel.bak")); localStorage.removeItem(K("bestLevel.corrupt"));
    const today = NM.dateKey();
    const raw = {
      v: 1, skills: { atk_dmg: 2, inconnue: 4, tec_rate: 99 },
      life: { kills: 321, bestTime: 100, bestLevel: 7, byType: { basic: 100, fast: 50, sniper: 3 } },
      claimed: { o_kills_100: true },
      daily: { date: today, ids: NM.dailyIdsFor(today), prog: { kills: 50, byType: { basic: 30, warden: 2 } }, claimed: {} },
    };
    localStorage.setItem(K("meta"), JSON.stringify(raw));
    N.meta = N.loadMeta(); N.fx = NM.effects(N.meta.skills);
    const m = N.meta;
    ok(m.skills.atk_dmg === 2 && m.skills.tec_rate === 5 && !("inconnue" in m.skills), "competences migrees, inconnues ignorees, rangs bornes au max");
    ok(m.life.kills === 321 && m.life.byType.basic === 100 && m.life.byType.fast === 50 && m.life.byType.sniper === 3, "compteurs conserves");
    ok(m.life.byType.warden === 0 && m.life.byType.burst === 0 && Object.keys(m.life.byType).length === 12, "nouveaux types d'ennemis initialises a zero");
    ok(m.life.runs === 0 && m.life.dmgDealt === 0 && m.life.dmgTaken === 0 && m.life.weaponDmg.plasma === 0 && m.life.maxBossRun === 0, "champs V2.4/V2.5 absents : valeurs par defaut sures");
    ok(m.life.bestTime === 100 && m.life.bestLevel === 7, "records conserves");
    ok(m.claimed.o_kills_100 === true && m.claimed.o_discover_14 !== true, "missions deja reclamees conservees");
    ok(m.daily.date === today && m.daily.prog.kills === 50 && m.daily.prog.byType.warden === 2 && m.daily.prog.byType.burst === 0, "quotidiennes du jour conservees");
    near(N.fx.dmg, 0.08, 1e-9, "effets recalcules apres migration");
    ok(N.fx.rate === 0.2, "cadence x5 retrouvee");
    // Aller-retour complet d'une progression V3.
    resetMeta();
    N.meta.life.kills = 999; N.meta.life.byType.sniper = 12; N.meta.life.weaponDmg.chain = 4321; N.meta.daily.prog.byType.burst = 6;
    N.meta.skills = { def_hp: 3, tec_proj: 2 }; N.meta.claimed = { o_evo_1: true };
    N.saveMeta();
    const back = N.loadMeta();
    ok(back.life.kills === 999 && back.life.byType.sniper === 12 && back.life.weaponDmg.chain === 4321 && back.daily.prog.byType.burst === 6 && back.skills.def_hp === 3 && back.skills.tec_proj === 2 && back.claimed.o_evo_1 === true, "aller-retour sauvegarde/lecture complet sans perte");
    N.fx = NM.effects(back.skills);
  });

  T("sauvegardes corrompues : recuperation securisee, jamais de reinitialisation silencieuse", () => {
    resetMeta(); N.state = "start";
    // 1) Pieces
    N.writeStore(K("coins"), "777");
    localStorage.setItem(K("coins"), "{oops");
    N.wallet = 0; N.loadProgress();
    ok(N.wallet === 777, "pieces : copie de secours restauree (777)");
    ok(localStorage.getItem(K("coins")) === "777" && localStorage.getItem(K("coins.bak")) === "777", "pieces : cle principale reparee depuis .bak");
    ok(localStorage.getItem(K("coins.corrupt")) === "{oops", "pieces : donnee illisible archivee dans .corrupt");
    // 2) Progression : principal corrompu, .bak valide
    resetMeta(); N.meta.life.kills = 432; N.meta.skills.atk_dmg = 3; N.saveMeta();
    localStorage.setItem(K("meta"), "{\"v\":1,\"skills\":{\"atk_dmg\":");
    N.meta = N.loadMeta(); N.fx = NM.effects(N.meta.skills);
    ok(N.meta.life.kills === 432 && N.meta.skills.atk_dmg === 3, "progression : recuperee depuis la copie .bak");
    ok(JSON.parse(localStorage.getItem(K("meta"))).life.kills === 432, "progression : cle principale reparee");
    ok(localStorage.getItem(K("meta.corrupt")).indexOf("atk_dmg") !== -1, "progression : donnee corrompue archivee");
    // 3) Progression : principal et copie corrompus
    localStorage.setItem(K("meta"), "###corrompu###"); localStorage.removeItem(K("meta.bak"));
    N.meta = N.loadMeta();
    ok(N.meta.life.kills === 0 && Object.keys(N.meta.skills).length === 0 && N.meta.daily.ids.length === 3, "progression irrecuperable : valeurs saines en memoire, quotidiennes generees");
    ok(localStorage.getItem(K("meta")) === "###corrompu###", "progression irrecuperable : la cle principale n'est PAS ecrasee a la lecture");
    ok(localStorage.getItem(K("meta.corrupt")) === "###corrompu###", "progression irrecuperable : contenu archive dans .corrupt");
    N.saveMeta();
    ok(localStorage.getItem(K("meta.corrupt")) === "###corrompu###", "l'archive .corrupt survit aux sauvegardes suivantes");
    // 4) Partie en cours
    let g = freshRun(); g.time = 88; g.kills = 9; N.saveRun("playing");
    localStorage.setItem(K("run"), "{\"v\":1,\"game\":");
    const saved = N.readSavedRun();
    ok(!!saved && saved.game.time === 88 && saved.game.kills === 9, "partie : recuperee depuis .bak apres corruption");
    ok(localStorage.getItem(K("run.corrupt")) !== null, "partie : donnee corrompue archivee");
    // 5) Partie corrompue sans copie
    localStorage.setItem(K("run"), "pas du json"); localStorage.removeItem(K("run.bak"));
    ok(N.readSavedRun() === null, "partie irrecuperable : ignoree (pas de reprise fantome)");
    ok(localStorage.getItem(K("run")) === "pas du json" && localStorage.getItem(K("run.corrupt")) === "pas du json", "partie irrecuperable : originale conservee et archivee");
    // 6) clearRun efface la copie
    g = freshRun(); N.saveRun("playing");
    ok(localStorage.getItem(K("run.bak")) !== null, "sauvegarde de partie : copie .bak creee");
    N.clearRun();
    ok(localStorage.getItem(K("run")) === null && localStorage.getItem(K("run.bak")) === null && N.readSavedRun() === null, "clearRun efface principal et copie (aucune partie zombie)");
    // 7) Skins, bestiaire, confort, qualite, records, didacticiel
    N.writeStore(K("skins"), JSON.stringify({ owned: ["eclaireur", "phenix"], equipped: "phenix" }));
    localStorage.setItem(K("skins"), "{bad");
    N.loadProgress();
    ok(N.ownedSkins.has("phenix") && N.equippedSkin === "phenix", "skins : recuperation depuis .bak");
    N.writeStore(K("bestiary"), JSON.stringify(["basic", "warden", "inconnu"]));
    localStorage.setItem(K("bestiary"), "[bad");
    N.discovered.delete("warden"); N.loadDiscovered();
    ok(N.discovered.has("warden") && !N.discovered.has("inconnu"), "bestiaire : recuperation, identifiants inconnus ignores");
    N.writeStore(K("comfort"), JSON.stringify({ shake: 0.4, flash: 0.3, ui: 1.2 }));
    localStorage.setItem(K("comfort"), "{bad");
    const cf = N.loadComfort();
    ok(cf.shake === 0.4 && cf.flash === 0.3 && cf.ui === 1.2, "confort : recuperation depuis .bak");
    localStorage.setItem(K("comfort"), "{bad"); localStorage.removeItem(K("comfort.bak"));
    const cf2 = N.loadComfort();
    ok(cf2.shake === 1 && cf2.flash === 1 && cf2.ui === 1 && localStorage.getItem(K("comfort.corrupt")) === "{bad", "confort irrecuperable : valeurs par defaut + archive");
    N.writeStore(K("comfort"), JSON.stringify({ shake: 1, flash: 1, ui: 1 }));
    N.writeStore(K("quality"), JSON.stringify("mid"));
    localStorage.setItem(K("quality"), "bad");
    ok(N.loadQuality() === "mid", "qualite graphique : recuperation depuis .bak");
    N.writeStore(K("quality"), JSON.stringify("high"));
    N.writeStore(K("best"), "321.5"); localStorage.setItem(K("best"), "abc");
    ok(N.loadBest() === 321.5, "record de temps : recuperation depuis .bak");
    N.writeStore(K("best"), "0");
    N.writeStore(K("bestLevel"), "12"); localStorage.setItem(K("bestLevel"), "abc");
    ok(N.loadBestLevel() === 12, "record de niveau : recuperation depuis .bak");
    N.writeStore(K("bestLevel"), "1");
    N.writeStore(K("tutorialDone"), "1"); localStorage.setItem(K("tutorialDone"), "x");
    ok(N.tutorialDone() === true, "didacticiel termine : recuperation depuis .bak");
    N.saveProgress(); N.saveDiscovered();
    ok(localStorage.getItem(K("skins.bak")) === localStorage.getItem(K("skins")) && localStorage.getItem(K("bestiary.bak")) === localStorage.getItem(K("bestiary")), "chaque sauvegarde est doublee (.bak a jour)");
  });

  T("sauvegarde pendant un combat de boss", () => {
    resetMeta();
    let { g, p, b } = mkBoss("big", 2);
    g.time = 77; g.xpNext = 1e9;
    b.hp = b.maxHp * 0.5; b.bossPhase = 2; b.attackIdx = 2; b.specialTimer = 1.2; b.x = p.x + 300; b.y = p.y + 40;
    p.x = 1200; p.y = 1150; p.hp = 55; p.maxHp = 120;
    p.weapons = [{ id: "laser", level: 3, evo: false, timer: 0.3, tick: 0, visual: 0 }];
    g.obstacles.push({ type: World.obstacleFor(2).id, x: 1600, y: 1600, r: 28, hp: 40, maxHp: 40, v: 1, flash: 0 });
    N.state = "playing";
    N.saveRun("playing");
    const raw = N.readSavedRun();
    ok(!!raw && raw.screen === "playing" && raw.game.enemies.some((e) => e.boss), "partie avec boss sauvegardee");
    N.state = "paused"; N.savedRun = null;
    ok(N.restoreGame(raw.game), "restauration de la sauvegarde avec boss");
    const b2 = N.game.enemies.find((e) => e.boss);
    ok(!!b2, "le boss est bien restaure");
    near(b2.hp, b2.maxHp * 0.5, 0.01, "PV du boss conserves");
    ok(b2.bossPhase === 2 && b2.bossPhases === 3 && b2.bossZone === 2 && b2.bossName === N.BOSS_PROFILES[2].big && b2.hazardColor === N.BOSS_PROFILES[2].hazard, "phase, biome, nom et couleur du boss conserves");
    ok(b2.attackIdx === 2 && b2.specialTimer === 1.2 && b2.specialWindup === 0 && b2.dashTime === 0 && b2.spiralTime === 0, "compteur d'attaques et minuteur conserves, etats transitoires reinitialises");
    ok(b2.warded === false && b2.aimTime === 0 && b2.windup === 0 && !b2.dead, "champs V2.5 reinitialises proprement");
    ok(N.game.player.hp === 55 && N.game.player.maxHp === 120 && N.game.player.weapons[0].id === "laser" && N.game.player.weapons[0].level === 3, "joueur (PV, arme) conserve");
    ok(N.game.obstacles.length === 1 && N.game.obstacles[0].hp === 40, "obstacle de la carte conserve");
    N.state = "playing";
    b2.x = 1400; b2.y = 1100; b2.specialTimer = 999;
    b2.hp = b2.maxHp * 0.29; N.updateEnemies(DT);
    ok(b2.bossPhase === 3, "apres reprise, le boss passe bien en phase 3");
    N.damageEnemy(b2, b2.maxHp * 2, 1100, 1100);
    ok(b2.dead === true && N.game.zoneClear === true, "apres reprise, le boss peut etre tue et la carte terminee");
    const bad = JSON.parse(JSON.stringify(raw.game));
    const bb = bad.enemies.find((e) => e.boss);
    bb.bossPhase = 9; bb.bossZone = -3; bb.specialTimer = -50; bb.r = -10;
    N.restoreGame(bad);
    const b3 = N.game.enemies.find((e) => e.boss);
    ok(b3.bossPhase === 3 && b3.bossZone >= 0 && b3.bossZone < 6 && b3.specialTimer >= 0.6 && b3.r >= 6, "sauvegarde aberrante : phase, zone, minuteur et rayon bornes");
    // Mini-boss sauvegarde avec une phase aberrante -> bornee a 2.
    const mraw = { v: 1, savedAt: Date.now(), screen: "playing", game: { time: 10, zone: 1, player: { x: 1100, y: 1100, hp: 100, maxHp: 100 }, enemies: [{ boss: true, bossKind: "mini", bossZone: 1, bossPhase: 7, x: 1400, y: 1100, hp: 40, maxHp: 80, dmg: 9, speed: 60, xp: 12 }] } };
    N.restoreGame(mraw.game);
    const mb = N.game.enemies.find((e) => e.boss);
    ok(mb && mb.bossPhase === 2 && mb.bossPhases === 2 && mb.bossName === N.BOSS_PROFILES[1].mini, "mini-boss sauvegarde : phase bornee a 2, profil du biome 1");
    N.state = "paused";
  });

  // ============================================================
  section("6. BIOMES ET EVENEMENTS");
  T("les six biomes : regles, obstacles, decoration", () => {
    ok(Biomes.count === 6, "6 biomes");
    ok(World.BIOME_RULES.length === 6, "6 regles de biome");
    const names = [];
    for (let z = 0; z < 6; z++) {
      const r = World.biomeRules(z), o = World.obstacleFor(z);
      names.push(r.id);
      ok(!!r.mechanic && !!r.hint && !!o && o.id && o.hp > 0 && o.r > 0, "biome " + z + " (" + r.id + ") : mecanique « " + r.mechanic + " », obstacle " + o.name);
      ok(World.BIOME_RULES[z].events && Object.keys(N.EVENT_BASE).every((k) => typeof r.events[k] === "number" && r.events[k] > 0), "biome " + z + " : affinites d'evenements completes");
      ok(typeof World.eventTitle("meteors", z) === "string" && World.eventTitle("meteors", z).length > 0, "biome " + z + " : titre d'evenement dedie");
    }
    ok(new Set(names).size === 6, "6 biomes distincts : " + names.join(", "));
    ok(World.biomeRules(6).id === World.biomeRules(0).id && World.biomeRules(-1).id === World.biomeRules(5).id, "biome cyclique (zone 6 -> 0, zone -1 -> 5)");
    ok(new Set([0, 1, 2, 3, 4, 5].map((z) => World.obstacleFor(z).id)).size === 6, "un obstacle destructible propre a chaque biome");
    // Generation des obstacles
    for (let z = 0; z < 6; z++) {
      const def = World.obstacleFor(z);
      const list = N.generateObstacles(z, 1100, 1100);
      ok(list.length === 15, "biome " + z + " : 15 obstacles generes");
      ok(list.every((o) => o.type === def.id && o.hp === Math.round(def.hp * (1 + z * 0.28)) && o.hp === o.maxHp && o.hp > 0), "biome " + z + " : type et PV des obstacles conformes");
      ok(list.every((o) => o.x >= 70 && o.x <= N.consts.MAP_W - 70 && o.y >= 70 && o.y <= N.consts.MAP_H - 70), "biome " + z + " : obstacles dans la carte");
      const dp = Math.min(...list.map((o) => Math.hypot(o.x - 1100, o.y - 1100)));
      ok(dp >= 210, "biome " + z + " : aucun obstacle sur le point d'apparition (min " + Math.round(dp) + " px)");
      let minPair = Infinity;
      for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) minPair = Math.min(minPair, Math.hypot(list[i].x - list[j].x, list[i].y - list[j].y));
      ok(minPair >= 150, "biome " + z + " : obstacles espaces (min " + Math.round(minPair) + " px)");
      ok(typeof def.coins?.[0] === "number" || def.heal > 0 || def.explode > 0, "biome " + z + " : butin de l'obstacle defini");
    }
  });

  T("obstacles : collisions, destruction, butin", () => {
    resetMeta(); N.state = "playing";
    const g = freshRun(); const p = g.player; p.x = 1100; p.y = 1100;
    const o = { type: "bush", x: 1200, y: 1100, r: 21, hp: 26, maxHp: 26, v: 0, flash: 0 };
    g.obstacles.push(o);
    // Collision projectile
    ok(N.bulletObstacle({ x: 1300, y: 1100, r: 4.5 }, 1100, 1100) === o, "projectile sur l'axe : obstacle detecte");
    ok(N.bulletObstacle({ x: 1300, y: 1180, r: 4.5 }, 1100, 1180) === null, "projectile hors de l'obstacle : aucun contact");
    // Collision entite : le joueur est repousse hors de l'obstacle
    p.x = 1205; p.y = 1100;
    N.pushOutOfObstacles(p);
    ok(Math.hypot(p.x - o.x, p.y - o.y) >= o.r + p.r * 0.86 - 0.01, "pushOutOfObstacles repousse le joueur hors de l'obstacle");
    // Glissement : le joueur bloque par l'obstacle ne le traverse pas.
    p.x = 1100; p.y = 1100; p.invuln = 0;
    N.keys.add("ArrowRight");
    for (let i = 0; i < 90; i++) N.updatePlayer(DT);
    N.keys.clear();
    ok(p.x <= o.x - o.r * 0.86 - p.r + 0.5, "le joueur ne traverse pas l'obstacle en marchant (x=" + p.x.toFixed(1) + ")");
    ok(p.x > 1150, "le joueur glisse jusqu'au bord de l'obstacle (x=" + p.x.toFixed(1) + ")");
    // Destruction : butin, compteur, retrait
    p.x = 1100; p.y = 1100;
    const before = g.pickups.length;
    N.damageObstacle(o, 5, p.x, p.y, "test");
    ok(o.hp === 21 && o.flash > 0, "les degats baissent les PV de l'obstacle");
    N.damageObstacle(o, 100, p.x, p.y, "test");
    ok(o.hp === 0 && g.stats.obstaclesBroken === 1, "obstacle detruit : PV a zero, compteur +1");
    ok(g.pickups.length > before, "obstacle detruit : butin lache au sol");
    ok(g.rings.length >= 1, "obstacle detruit : onde visuelle");
    N.pushOutOfObstacles(p);
    ok(p.x === 1100, "obstacle detruit : ne bloque plus");
    ok(N.bulletObstacle({ x: 1300, y: 1100, r: 4.5 }, 1100, 1100) === null, "obstacle detruit : ne bloque plus les projectiles");
    // Soute : soin
    g.pickups.length = 0;
    const stump = { type: "stump", x: 1600, y: 1600, r: 21, hp: 5, maxHp: 32, v: 0, flash: 0 };
    N.damageObstacle(stump, 10, 0, 0);
    ok(g.pickups.some((c) => c.kind === "heal" && c.value === 10), "souche detruite : fleur de vie +10");
    // Obsidienne : explosion qui blesse les ennemis proches
    g.pickups.length = 0; g.enemies.length = 0;
    const obs = { type: "obsidian", x: 1500, y: 1200, r: 22, hp: 5, maxHp: 52, v: 0, flash: 0 };
    const victim = dummy(g, { x: 1530, y: 1200, r: 15, hp: 100, maxHp: 100, speed: 0 });
    N.damageObstacle(obs, 10, 0, 0);
    ok(victim.hp < 100, "roche d'obsidienne detruite : onde de choc blesse les ennemis proches");
    N.state = "paused";
  });

  T("mecaniques des six biomes", () => {
    resetMeta();
    let g = freshRun(), p = g.player; p.x = 1100; p.y = 1100; N.state = "playing";
    // Prairie : 2 fleurs de vie
    g.zone = 0; N.triggerBiomeMechanic(0, p);
    const heals = g.pickups.filter((c) => c.kind === "heal");
    ok(heals.length === 2 && heals.every((c) => c.value === 14 && c.ttl === 12), "Prairie : 2 fleurs de vie (+14 PV, 12 s)");
    ok(g.stats.biomeUses === 1, "compteur d'utilisation du biome +1");
    // Plage : 2 sables mouvants
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; N.state = "playing";
    N.triggerBiomeMechanic(1, p);
    ok(g.hazards.length === 2 && g.hazards.every((h) => h.kind === "slow" && h.life === 5.5 && h.delay === 0.7 && h.r === 64), "Plage : 2 sables mouvants (rayon 64, 5,5 s)");
    // Carriere : 3 eboulements
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; N.state = "playing";
    N.triggerBiomeMechanic(2, p);
    ok(g.hazards.length === 3 && g.hazards.every((h) => h.kind === "burst" && h.dmg >= 6 && h.dmg <= 12), "Carriere : 3 eboulements annonces (degats " + g.hazards[0].dmg + ")");
    // Foret : 2 nuages toxiques
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; N.state = "playing";
    N.triggerBiomeMechanic(3, p);
    ok(g.hazards.length === 2 && g.hazards.every((h) => h.kind === "rad" && h.life === 5.5 && h.dmg >= 2 && h.r === 74), "Foret : 2 nuages toxiques (rayon 74, 5,5 s)");
    // Neige : rafale
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; N.state = "playing";
    const pt0 = g.particles.length;
    N.triggerBiomeMechanic(4, p);
    ok(g.gale === 4.5 && g.particles.length > pt0, "Neige : rafale de 4,5 s + particules de neige");
    // Volcan : 4 geysers de lave -> flaques
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; N.state = "playing";
    N.triggerBiomeMechanic(5, p);
    ok(g.hazards.length === 4 && g.hazards.every((h) => h.kind === "burst" && h.lava === true && h.dmg >= 7), "Volcan : 4 geysers annonces (lave)");
    p.x = 100; p.y = 100; p.invuln = 999;
    for (let i = 0; i < 130; i++) N.updateHazards(DT);
    ok(g.hazards.length === 4 && g.hazards.every((h) => h.kind === "field" && h.lava === false && h.life > 0 && h.life <= 3.2), "Volcan : chaque geyser laisse une flaque persistante");
    N.state = "paused";
  });

  T("evenements aleatoires : les sept types", () => {
    resetMeta();
    let g = freshRun(), p = g.player; p.x = 1100; p.y = 1100; g.level = 6; N.state = "playing";
    N.triggerEvent("encircle");
    ok(g.enemies.length === 12 && g.enemies.every((e) => e.type === "basic" || e.type === "fast") && g.enemies.every((e) => !e.elite), "ENCERCLEMENT : 12 ennemis (base/dardeur) sans elite");
    ok(g.stats.eventsSeen === 1, "compteur d'evenements +1");
    const ring = g.rings.length;
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; g.level = 6; N.state = "playing";
    N.triggerEvent("charge");
    ok(g.enemies.length === 8 && g.enemies.every((e) => e.type === "fast" && e.chargeTime > 1.8), "CHARGE : 8 dardeurs en formation, charges pendant 1,9 s");
    for (let i = 0; i < 30; i++) N.updateEnemies(DT);
    ok(g.enemies.every((e) => e.chargeTime > 1.3 && e.chargeTime < 1.42), "CHARGE : le minuteur de charge diminue (environ 1,4 s restantes)");
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; g.level = 6; N.state = "playing";
    N.triggerEvent("meteors");
    ok(g.hazards.length === 10 && g.hazards.every((h) => h.kind === "burst" && h.dmg >= 6 && h.delay >= 0.95 && h.r >= 46 && h.r <= 60), "METEORES : 10 explosions annoncees (rayon 46-60)");
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; g.level = 6; N.state = "playing";
    N.triggerEvent("radioactive");
    ok(g.hazards.length === 2 && g.hazards.every((h) => h.kind === "rad" && h.life === 9 && h.r >= 88 && h.r <= 108), "ZONE RADIOACTIVE : 2 flaques (9 s, rayon 88-108)");
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; g.level = 6; N.state = "playing";
    N.triggerEvent("storm");
    ok(g.stormTime === 4.2 && g.stormTick === 0 && g.flash > 0, "TEMPETE : duree 4,2 s et flash");
    for (let i = 0; i < 64; i++) { N.updateStorm(DT); }
    const bolts = g.hazards.filter((h) => h.kind === "bolt");
    ok(bolts.length >= 6 && bolts.every((h) => h.dmg >= 6 && h.delay >= 0.5), "TEMPETE : eclairs annonces (" + bolts.length + " en 1 s)");
    g = freshRun(); p = g.player; p.x = 1100; p.y = 1100; g.level = 6; N.state = "playing";
    N.triggerEvent("miniboss");
    ok(g.enemies.some((e) => e.boss) && g.bossCount === 1 && N.hasLiveBoss(), "MINI-BOSS ERRANT : un mini-boss apparait");
    // Bonus : chaque variante
    const realRnd = Math.random;
    g = freshRun(); p = g.player; N.state = "playing";
    try {
      Math.random = () => 0.4; N.triggerEvent("bonus");
      ok(g.bonusKind === "speed" && g.bonusTime === 12 && g.stats.bonusTaken === 1, "BONUS VITESSE : 12 s");
      g.bonusKind = ""; g.bonusTime = 0;
      Math.random = () => 0.1; N.triggerEvent("bonus");
      ok(g.bonusKind === "fury" && g.bonusTime === 12 && Math.abs(N.rateMulNow(p) - 1.4) < 1e-9, "BONUS FUREUR : cadence x1.4");
      g.bonusKind = ""; g.bonusTime = 0;
      Math.random = () => 0.6; N.triggerEvent("bonus");
      ok(g.bonusKind === "gold" && g.bonusTime === 12, "BONUS RUEE D'OR : 12 s");
      Math.random = () => 0.99; N.triggerEvent("bonus");
      ok(p.shield === 50, "BONUS BOUCLIER : +50 boucliers");
    } finally { Math.random = realRnd; }
    // RUEE D'OR : une piece compte double.
    g = freshRun(); p = g.player; g.bonusKind = "gold"; g.bonusTime = 10; N.state = "playing";
    lockMissions();
    g.pickups.push({ x: p.x + 5, y: p.y, vx: 0, vy: 0, age: 1, spin: 0, value: 1 });
    const wg = N.wallet;
    N.updatePickups(DT);
    ok(N.wallet === wg + 2, "piece ramassee sous RUEE D'OR : comptee double (1 -> 2)");
    // pickEvent : pas deux fois le meme evenement marquant, pas de mini-boss avant le niveau 8.
    g = freshRun(); g.level = 6;
    let seen = {};
    for (let i = 0; i < 300; i++) { g.lastEvent = "meteors"; seen[N.pickEvent(0)] = true; }
    ok(!seen.meteors && !seen.miniboss && seen.encircle && seen.bonus && seen.radioactive && seen.storm && seen.charge, "pickEvent : jamais deux fois METEORES de suite, mini-boss exclu avant le niveau 8, les 6 autres evenements sortent");
    g.level = 10; seen = {};
    for (let i = 0; i < 200; i++) { g.lastEvent = "meteors"; seen[N.pickEvent(0)] = true; }
    ok(seen.miniboss === true, "pickEvent : mini-boss possible a partir du niveau 8+");
    const pickRate = N.pickSpawnType(); ok(!!N.ENEMY_TYPES[pickRate], "pickSpawnType renvoie un type valide");
    g = freshRun(); g.level = 1; seen = {};
    for (let i = 0; i < 300; i++) { if (i > 0) g.lastEvent = "meteors"; seen[N.pickSpawnType()] = true; }
    ok(Object.keys(seen).join() === "basic", "niveau 1 : seuls les Rampeurs apparaissent (" + Object.keys(seen).join() + ")");
    g.level = 6; seen = {};
    for (let i = 0; i < 600; i++) { if (i > 0) g.lastEvent = "meteors"; seen[N.pickSpawnType()] = true; }
    ok(seen.basic && seen.fast && seen.tank && seen.explosive && !seen.shooter && !seen.warden && !seen.burst, "niveau 6 : especes deverrouillees jusqu'au niveau 6 seulement (" + Object.keys(seen).join(",") + ")");
    N.state = "paused";
  });

  T("evenements : aucun blocage de zone (simulation 30 s)", () => {
    resetMeta();
    const g = freshRun(); const p = g.player;
    N.touchMode = true; N.state = "playing";
    p.maxHp = 1e9; p.hp = 1e9; p.dmgMul = 50; g.xpNext = 1e9;
    g.level = 6; g.zone = 0; g.eventTimer = 0.05; g.biomeTimer = 0.05; g.spawnTimer = 1.0;
    let finite = true, maxEnemies = 0, maxHaz = 0, maxParts = 0, steps = 0;
    for (let i = 0; i < 30 / DT && N.state === "playing"; i++) {
      let best = null, bd = 1e18;
      for (const e of g.enemies) { if (e.dead) continue; const dx = e.x - p.x, dy = e.y - p.y; const d = dx * dx + dy * dy; if (d < bd) { bd = d; best = e; } }
      if (best) p.aim = Math.atan2(best.y - p.y, best.x - p.x);
      N.update(DT);
      steps++;
      if (!Number.isFinite(p.x) || !Number.isFinite(p.y) || !Number.isFinite(p.hp)) { finite = false; break; }
      maxEnemies = Math.max(maxEnemies, g.enemies.length);
      maxHaz = Math.max(maxHaz, g.hazards.length);
      maxParts = Math.max(maxParts, g.particles.length);
    }
    R.push("   30 s simulees : evenements=" + g.stats.eventsSeen + ", biomes=" + g.stats.biomeUses + ", kills=" + g.kills + ", ennemis max=" + maxEnemies + ", zones max=" + maxHaz + ", particules max=" + maxParts);
    ok(finite && N.state === "playing", "30 s avec evenements et biomes : etat stable, aucune erreur");
    ok(g.stats.eventsSeen >= 1 && g.stats.biomeUses >= 1, "evenements (" + g.stats.eventsSeen + ") et mecaniques de biome (" + g.stats.biomeUses + ") se declenchent");
    ok(g.kills > 0, "les ennemis sont combattus et tues (" + g.kills + ")");
    ok(maxEnemies <= N.consts.MAX_ENEMIES, "ennemis plafonnes (" + maxEnemies + " <= " + N.consts.MAX_ENEMIES + ")");
    ok(maxHaz <= 40, "zones dangereuses plafonnees (" + maxHaz + ")");
    ok(maxParts <= N.particleCap, "particules plafonnees (" + maxParts + " <= " + N.particleCap + ")");
    ok(g.enemies.every((e) => Number.isFinite(e.x) && Number.isFinite(e.y) && Number.isFinite(e.hp) && e.x >= 0 && e.x <= N.consts.MAP_W && e.y >= 0 && e.y <= N.consts.MAP_H), "tous les ennemis sont dans la carte avec des valeurs finies");
    ok(g.hazards.every((h) => h.x >= 20 && h.x <= N.consts.MAP_W - 20 && h.y >= 20 && h.y <= N.consts.MAP_H - 20), "toutes les zones sont dans la carte");
    N.state = "paused"; N.touchMode = false;
  });

  T("transitions de biome : fin de carte et cycle des six themes", () => {
    resetMeta(); lockMissions(); N.wallet = 0;
    const g = freshRun(); const p = g.player;
    p.x = 1100; p.y = 1100; g.zone = 5;
    g.pickups.push({ x: 1200, y: 1100, vx: 0, vy: 0, age: 1, spin: 0, value: 4 });
    g.eventTimer = 5; g.biomeTimer = 2; g.stormTime = 2; g.bonusKind = "fury"; g.bonusTime = 5; g.gale = 3; p.slow = 1;
    const wBefore = N.wallet;
    N.finishZone();
    ok(g.zone === 6 && g.zoneClear === false && g.clearTimer === 0, "fin de carte : zone 5 -> 6, attente reinitialisee");
    ok(g.obstacles.length === 15 && g.obstacles.every((o) => o.type === World.obstacleFor(0).id), "nouvelle carte : obstacles du biome 0 (Prairie) apres le Volcan");
    ok(p.x === N.consts.MAP_W / 2 && p.y === N.consts.MAP_H / 2 && p.invuln >= 1.2, "joueur replace au centre avec 1,2 s de repit");
    ok(g.biomeTimer === 12 && g.eventTimer >= 14 && g.lastEvent === "" && g.stormTime === 0 && g.gale === 0 && p.slow === 0 && g.bonusKind === "" && g.bonusTime === 0, "minuteurs, rafale, tempete, bonus et ralentissement remis a zero");
    ok(g.pickups.length === 0 && g.bullets.length === 0 && g.ebullets.length === 0 && g.hazards.length === 0, "projectiles, zones et pieces au sol nettoyes");
    ok(N.wallet === wBefore + 4 + 8 + 5 * 4, "pieces au sol encaissees + prime de carte (8 + 5x4) + 4");
    ok(N.meta.life.zones === 1 && N.meta.daily.prog.zones === 1, "compteurs de cartes terminees +1");
    // Boucle complete des six biomes.
    for (let k = 0; k < 6; k++) {
      const z = g.zone;
      N.finishZone();
      ok(g.obstacles.length === 15 && g.obstacles.every((o) => o.type === World.obstacleFor(z + 1).id), "zone " + (z + 1) + " : biomes cycles (" + World.biomeRules(z).id + " -> " + World.biomeRules(z + 1).id + ")");
      const dp = Math.min(...g.obstacles.map((o) => Math.hypot(o.x - p.x, o.y - p.y)));
      ok(dp > 200, "zone " + (z + 1) + " : point de depart degage");
    }
    ok(g.zone === 12 && World.biomeRules(g.zone).id === "prairie", "apres 12 zones : retour au biome Prairie");
    ok(N.meta.life.zones === 7, "7 cartes terminees au total");
    // Un boss en attente est reporte a la carte suivante.
    g.level = 5; g.nextBossLevel = 10; g.nextBossKind = "big"; g.pendingBosses = ["mini"]; g.zone = 0;
    N.finishZone();
    ok(g.enemies.filter((e) => e.boss && e.bossKind === "mini").length === 1 && g.pendingBosses.length === 0 && g.nextBossLevel === 10, "boss en attente : apparait sur la nouvelle carte sans doublon");
    N.state = "paused";
  });

  // ============================================================
  section("7. QUALITE GRAPHIQUE, INTERFACE, CONTROLES");
  T("qualite graphique Faible / Moyen / Eleve", () => {
    resetMeta();
    N.state = "start";
    N.openSettings("start");
    ok(N.state === "settings", "les parametres s'ouvrent depuis le menu");
    const btns = document.querySelectorAll("#set-quality .seg-btn");
    ok(btns.length === 3 && ["low", "mid", "high"].every((v, i) => btns[i].getAttribute("data-val") === v), "3 boutons qualite : FAIBLE, MOYEN, ELEVE");
    const clickQ = (v) => document.querySelector('#set-quality [data-val="' + v + '"]').click();
    clickQ("high");
    N.qualityIdx = 0; N.applyQuality();
    const dprHigh = N.DPR, wHigh = N.canvas.width;
    ok(N.gfxQuality === "high" && N.particleCap === 400 && N.ambientOn === true && N.bulletGlowOn === true && N.mmEvery === 1, "ELEVE : pleine qualite (400 particules, ambiance, halos)");
    ok(JSON.parse(localStorage.getItem(K("quality"))) === "high" && localStorage.getItem(K("quality.bak")) === JSON.stringify("high"), "choix ELEVE sauvegarde (et copie .bak)");
    ok(document.querySelector('#set-quality [data-val="high"]').classList.contains("on") && !document.querySelector('#set-quality [data-val="low"]').classList.contains("on"), "bouton actif mis en evidence");
    clickQ("low");
    ok(N.gfxQuality === "low" && N.particleCap === 140 && N.ambientOn === false && N.bulletGlowOn === false && N.mmEvery === 3, "FAIBLE : 140 particules, sans ambiance ni halos, mini-carte 1 image sur 3");
    ok(N.DPR < dprHigh && N.canvas.width < wHigh * 0.75, "FAIBLE : resolution de rendu reduite (" + N.canvas.width + " px contre " + wHigh + " px)");
    ok(JSON.parse(localStorage.getItem(K("quality"))) === "low", "choix FAIBLE sauvegarde");
    clickQ("mid");
    ok(N.gfxQuality === "mid" && N.particleCap === 250 && N.ambientOn === true && N.bulletGlowOn === true && N.mmEvery === 2, "MOYEN : 250 particules, ambiance et halos, mini-carte 1 image sur 2");
    ok(N.DPR > 0 && N.DPR < dprHigh && N.canvas.width > wHigh * 0.72, "MOYEN : resolution intermediaire (" + N.canvas.width + " px)");
    clickQ("high");
    ok(N.gfxQuality === "high" && N.DPR === dprHigh && N.canvas.width === wHigh, "retour ELEVE : resolution d'origine restauree");
    // Qualite adaptative : une baisse de resolution reste possible sans changer le reglage.
    N.qualityIdx = 2; N.applyQuality();
    ok(N.DPR < dprHigh && N.DPR >= 0.5, "qualite adaptative : la resolution baisse si le jeu ralentit (" + N.DPR.toFixed(2) + ")");
    ok(N.gfxQuality === "high" && N.particleCap === 400, "qualite adaptative : le reglage ELEVE et les particules ne changent pas");
    N.qualityIdx = 0; N.applyQuality();
    ok(N.DPR === dprHigh, "qualite adaptative : resolution remontee quand ca redevient fluide");
    // Confort toujours fonctionnel
    document.querySelector('#set-shake [data-val="0"]').click();
    ok(N.comfort.shake === 0 && JSON.parse(localStorage.getItem(K("comfort"))).shake === 0, "reglage confort SECOUSSE COUPEE toujours operationnel");
    document.querySelector('#set-shake [data-val="1"]').click();
    ok(N.comfort.shake === 1, "reglage confort SECOUSSE NORMALE retabli");
    N.closeSettings();
    ok(N.state === "start", "fermeture des parametres : retour au menu");
  });

  T("boutique, bestiaire, progression : DOM et achats", () => {
    resetMeta(); N.state = "start";
    N.ownedSkins.clear(); N.ownedSkins.add("eclaireur"); N.equippedSkin = "eclaireur";
    // Boutique
    N.wallet = 0; N.openShop("start");
    ok(N.state === "shop" && document.querySelectorAll("#shop-items .shop-item").length === 9, "boutique : 9 skins affiches");
    ok(document.getElementById("shop-tip").textContent.indexOf(" / 9") !== -1, "boutique : compteur de collection sur 9");
    const monarque = N.SKINS.find((s) => s.id === "monarque");
    N.pickSkin(monarque);
    ok(!N.ownedSkins.has("monarque") && N.wallet === 0, "achat refuse sans pieces");
    N.wallet = 100; N.renderShop();
    N.pickSkin(monarque);
    ok(N.ownedSkins.has("monarque") && N.equippedSkin === "monarque" && N.wallet === 80, "achat MONARQUE : -20 pieces, skin equipe");
    ok(document.getElementById("shop-tip").textContent.indexOf("2 / 9") !== -1, "boutique : compteur mis a jour (2 / 9)");
    const storedSkins = JSON.parse(localStorage.getItem(K("skins")));
    ok(storedSkins.owned.indexOf("monarque") !== -1 && storedSkins.equipped === "monarque", "skins sauvegardes");
    ok(localStorage.getItem(K("coins")) === "80", "pieces sauvegardees apres achat");
    N.pickSkin(monarque);
    ok(N.wallet === 80, "re-cliquer un skin possede ne debite rien");
    document.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }));
    ok(N.state === "start", "Echap ferme la boutique");
    // Bestiaire
    for (const b of N.BESTIARY) N.discovered.add(b.id);
    N.openBestiary("start");
    ok(N.state === "bestia" && document.querySelectorAll("#bestia-items .bestia-card").length === 14, "bestiaire : 14 fiches");
    ok(document.getElementById("bestia-sub").textContent.indexOf("14 / 14") !== -1, "bestiaire : sous-titre 14 / 14");
    N.discovered.delete("burst"); N.renderBestiary();
    ok(document.querySelectorAll("#bestia-items .bestia-card.locked").length === 1 && document.getElementById("bestia-sub").textContent.indexOf("13 / 14") !== -1, "bestiaire : adversaire non decouvert masque (13 / 14)");
    N.discovered.add("burst");
    N.closeBestiary();
    ok(N.state === "start", "bestiaire : retour au menu");
    // Progression : onglets et Echap
    N.wallet = 500; N.openMeta("start");
    ok(document.querySelectorAll("#meta-skills .meta-branch").length === 5, "arbre de competences : 5 branches");
    ok(document.querySelectorAll("#meta-skills .meta-skill").length === 20, "arbre de competences : 20 competences affichees");
    N.setMetaTab("missions");
    ok(!document.getElementById("meta-missions").classList.contains("hidden") && document.querySelectorAll("#meta-missions .meta-mission").length === 3 + NM.MISSIONS.length, "onglet Missions : 3 quotidiennes + " + NM.MISSIONS.length + " permanentes");
    N.setMetaTab("stats");
    const statsHtml = document.getElementById("meta-stats").innerHTML;
    ok(!document.getElementById("meta-stats").classList.contains("hidden") && statsHtml.indexOf("CARRIÈRE") !== -1 && statsHtml.indexOf("Bestiaire") !== -1, "onglet Statistiques : cartes CARRIERE, COMBAT, PROGRESSION");
    ok(statsHtml.indexOf("Bestiaire") !== -1 && statsHtml.indexOf("14 / 14") !== -1, "statistiques : bestiaire affiche 14 / 14 (plus 10 en dur)");
    N.setMetaTab("skills");
    ok(!document.getElementById("meta-skills").classList.contains("hidden"), "retour a l'onglet Competences");
    // Espace/Entree sur un bouton d'achat focalise ne doit pas etre bloque (state meta ajoute aux menus).
    const buyBtn = document.querySelector('#meta-skills .meta-buy:not([disabled])');
    buyBtn.focus();
    const ev = new KeyboardEvent("keydown", { code: "Space", key: " ", bubbles: true, cancelable: true });
    buyBtn.dispatchEvent(ev);
    ok(ev.defaultPrevented === false, "Espace sur un bouton d'achat focalise n'est pas bloque (accessibilite clavier)");
    buyBtn.blur();
    document.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }));
    ok(N.state === "start", "Echap ferme la Progression et revient au menu");
  });

  T("ecran de niveau, pause, HUD de boss, controles", () => {
    resetMeta();
    let g = freshRun(), p = g.player;
    N.state = "paused";
    g.pendingLevels = 1;
    N.openLevelUp();
    ok(N.state === "levelup" && document.querySelectorAll("#upgrades .upgrade-card").length === 3, "ecran de niveau : 3 cartes d'amelioration");
    const cards = document.querySelectorAll("#upgrades .upgrade-card");
    ok(cards[0].className.indexOf("rarity-") !== -1 && cards[0].querySelector(".upgrade-desc").textContent.length > 0, "cartes : rarete et description affichees");
    ok(document.getElementById("screen-levelup").classList.contains("hidden") === false, "ecran de niveau visible");
    // Le garde anti double-clic (250 ms) protege toujours.
    cards[0].click();
    ok(N.state === "levelup" && g.pendingLevels === 1, "clic trop rapide ignore (anti double-clic 250 ms)");
    N.levelupAt = performance.now() - 5000;
    cards[0].click();
    ok(N.state === "playing" && g.pendingLevels === 0, "choix d'une carte : retour en jeu");
    // Pause / reprise
    p.invuln = 0;
    N.setPause(true);
    ok(N.state === "paused" && !document.getElementById("screen-pause").classList.contains("hidden") && N.readSavedRun() && N.readSavedRun().screen === "playing", "pause : ecran de pause affiche et partie sauvegardee");
    N.setPause(false);
    ok(N.state === "playing" && p.invuln >= 0.8 && document.getElementById("hud").classList.contains("hidden") === false, "reprise : HUD visible et 0,8 s d'invulnerabilite");
    // Echap en jeu
    document.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }));
    ok(N.state === "paused", "Echap met le jeu en pause");
    document.dispatchEvent(new KeyboardEvent("keydown", { code: "Escape", key: "Escape", bubbles: true }));
    ok(N.state === "playing", "Echap reprend la partie");
    // Clavier : deplacement
    p.x = 1100; p.y = 1100; N.touchMode = false; p.invuln = 999;
    N.keys.clear();
    N.keys.add("ArrowRight");
    N.updatePlayer(0.2);
    ok(p.x > 1130 && Math.abs(p.y - 1100) < 0.01, "fleche droite : deplacement horizontal (" + (p.x - 1100).toFixed(0) + " px en 0,2 s)");
    N.keys.clear(); N.keys.add("KeyW"); N.keys.add("KeyD");
    p.x = 1100; p.y = 1100; N.updatePlayer(0.2);
    ok(p.x > 1120 && p.y < 1080, "W + D : diagonale normalisee (ZQSD et WASD)");
    N.keys.clear(); N.keys.add("KeyZ"); N.updatePlayer(0.2);
    ok(p.y < 1080, "Z (AZERTY) : deplacement vers le haut");
    N.keys.clear();
    // Joystick tactile
    N.touchMode = true; p.x = 1100; p.y = 1100; p.aim = 0;
    N.joy.move.x = 1; N.joy.move.y = 0; N.joy.move.len = 1;
    N.updatePlayer(0.2);
    ok(p.x > 1130, "joystick gauche : deplacement tactile");
    N.joy.move.x = 0; N.joy.move.len = 0;
    N.joy.aim.x = 0; N.joy.aim.y = 1; N.joy.aim.len = 1;
    N.updatePlayer(0.01);
    near(p.aim, Math.PI / 2, 0.01, "joystick droit : visee tactile");
    N.joy.aim.x = 0; N.joy.aim.y = 0; N.joy.aim.len = 0;
    N.touchMode = false;
    // HUD de boss
    g = freshRun(); p = g.player; N.state = "playing";
    N.spawnBoss("big");
    N.updateHud();
    ok(!document.getElementById("boss-hud").classList.contains("hidden"), "HUD de boss visible pendant le combat");
    const label = document.querySelector("#boss-hud .boss-label").textContent;
    ok(label.indexOf(N.BOSS_PROFILES[0].big) !== -1 && label.indexOf("P1/3") !== -1, "HUD de boss : nom et phase P1/3 (" + label + ")");
    ok(document.getElementById("boss-fill").style.width === "100%", "HUD de boss : barre de vie pleine");
    g.enemies.length = 0; N.updateHud();
    ok(document.getElementById("boss-hud").classList.contains("hidden"), "HUD de boss masque sans boss");
    N.state = "paused";
  });

  // Fin propre : retour au menu, sans sauvegarde de test qui traine.
  N.touchMode = false;
  N.clearRun();
  resetMeta();
  N.state = "start";
  N.showScreen("start");

  R.push("DONE_SUITE_2");
  window.__suiteResult2 = { passed, failed, total: passed + failed, log: R };
})();
