/* Neon Survivor V3.0 — suite de tests navigateur (executee sur debug.html, crochet window.__neon).
   Tout est synchrone dans une seule evaluation : la boucle rAF ne s'intercale jamais.
   Resultat : window.__suiteResult = { passed, failed, total, log }. */
(async () => {
  const N = window.__neon;
  if (!N) { window.__suiteResult = { passed: 0, failed: 1, total: 1, log: ["FAIL crochet __neon absent"] }; return; }
  const NM = window.NeonMeta, World = window.NeonWorld, Biomes = window.NeonBiomes;
  const DT = 1 / 60;
  const R = [];
  let passed = 0, failed = 0;
  function ok(cond, msg) { if (cond) { passed++; R.push("PASS " + msg); } else { failed++; R.push("FAIL " + msg); } }
  function near(a, b, tol, msg) { ok(Number.isFinite(a) && Math.abs(a - b) <= tol, msg + " [attendu " + b + " +-" + tol + ", obtenu " + (Number.isFinite(a) ? Number(a).toFixed(3) : a) + "]"); }
  function between(a, lo, hi, msg) { ok(Number.isFinite(a) && a >= lo && a <= hi, msg + " [attendu " + lo + ".." + hi + ", obtenu " + (Number.isFinite(a) ? Number(a).toFixed(3) : a) + "]"); }
  function section(t) { R.push("## " + t); }
  function T(name, fn) { try { fn(); } catch (e) { failed++; R.push("FAIL " + name + " EXCEPTION " + (e && e.message ? e.message : e)); } }
  function rnd(seed) { let s = seed >>> 0; return () => { s = (Math.imul(s, 1664525) + 1013904223) >>> 0; return s / 4294967296; }; }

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
    p.x = 1100; p.y = 1100; p.invuln = 0; p.aim = 0; p.hp = p.maxHp; p.shield = 0; p.shieldMax = 0;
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
    if (e) { e.shootTimer = 0; }
    return e;
  }

  // Simulation d'arme : cible fixe a distance, visee a droite, 30 s virtuelles.
  function measureWeapon(id, level, evo) {
    const g = freshRun();
    const p = g.player;
    const oldTouch = N.touchMode;
    N.touchMode = true;
    N.state = "playing";
    p.weapons = [{ id, level, evo: !!evo, timer: 0, tick: 0, visual: 0 }];
    p.aim = 0; p.crit = 0; p.surge = 0;
    const dist = id === "flamer" ? 120 : id === "laser" ? 300 : id === "chain" ? 220 : 280;
    const target = dummy(g, { x: p.x + dist, y: p.y, r: 30, hp: 1e9, maxHp: 1e9, xp: 0 });
    g.xpNext = 1e9;
    const T = 30, steps = Math.round(T / DT);
    for (let i = 0; i < steps && N.state === "playing"; i++) {
      // Cible maintenue en place (le recul des tirs ne doit pas la sortir de portee).
      target.x = p.x + dist; target.y = p.y; target.kbX = 0; target.kbY = 0;
      N.updatePlayer(DT);
      N.updateBullets(DT);
      N.updateEnemies(DT);
      N.updateBlasts();
    }
    const dealt = 1e9 - target.hp;
    N.state = "paused";
    N.touchMode = oldTouch;
    return dealt / T;
  }

  function countShots(id, level, rateMul, sec) {
    const g = freshRun();
    const p = g.player;
    p.weapons = [{ id, level, evo: false, timer: 0, tick: 0, visual: 0 }];
    p.rateMul = rateMul;
    let shots = 0;
    const steps = Math.round(sec * 120);
    for (let i = 0; i < steps; i++) {
      N.updateWeapons(1 / 120);
      shots += g.bullets.length + g.beams.length;
      g.bullets.length = 0; g.beams.length = 0;
    }
    return shots;
  }

  function bonusDps(id, level, evo) {
    const d = N.WEAPONS[id];
    if (id === "plasma") return (d.count(level) || 1) * d.dmg(level) * (evo ? 1.35 : 1) / d.interval(level);
    if (id === "flamer") { const b = d.dmg(level) * (evo ? 1.25 : 1); return b / d.interval(level) + (evo ? 0.55 * b : 0); }
    if (id === "laser") return d.dmg(level) * (evo ? 1.15 : 1) / d.interval(level);
    if (id === "missiles") return (1 + Math.floor((level - 1) / 2) + (evo ? 2 : 0)) * d.dmg(level) * (evo ? 1.2 : 1) / d.interval(level);
    if (id === "chain") return d.dmg(level) * (evo ? 1.3 : 1) / d.interval(level);
    return 0;
  }

  // ============================================================
  section("1. ARMES : degats, cadence, portee, evolutions");
  resetMeta();
  T("DPS par arme", () => {
    const rows = [];
    for (const id of ["plasma", "flamer", "laser", "missiles", "chain"]) {
      for (const lvl of [1, 5]) {
        for (const evo of lvl === 5 ? [false, true] : [false]) {
          const dps = measureWeapon(id, lvl, evo);
          const exp = bonusDps(id, lvl, evo);
          rows.push(id + " n" + lvl + (evo ? " evo" : "") + "=" + dps.toFixed(1));
          near(dps, exp, Math.max(0.8, exp * (id === "missiles" ? 0.1 : 0.08)), "DPS " + id + " niv." + lvl + (evo ? " evo" : ""));
        }
      }
    }
    R.push("   DPS mesures : " + rows.join(" | "));
  });

  T("cadence", () => {
    const n = countShots("plasma", 1, 1, 10);
    ok(n >= 27 && n <= 29, "plasma niv.1 : " + n + " tirs en 10 s (attendu ~28)");
    const n2 = countShots("plasma", 1, 1.5, 10);
    ok(n2 >= 41 && n2 <= 43, "plasma niv.1 cadence x1.5 : " + n2 + " tirs (attendu ~42)");
    const n3 = countShots("laser", 1, 2, 10);
    ok(n3 >= 16 && n3 <= 18, "laser niv.1 cadence x2 : " + n3 + " tirs (attendu ~17)");
    const n4 = countShots("missiles", 5, 1, 10);
    const salves = Math.floor(10 / N.WEAPONS.missiles.interval(5)) + 1;
    ok(n4 >= salves * 3 - 2 && n4 <= salves * 3 + 2, "missiles niv.5 : " + n4 + " missiles en 10 s (" + salves + " salves de 3)");
  });

  T("portee et ciblage", () => {
    function hitAt(id, dist, level) {
      const g = freshRun();
      const p = g.player;
      const oldTouch = N.touchMode; N.touchMode = true; N.state = "playing";
      p.weapons = [{ id, level: level || 1, evo: false, timer: 0, tick: 0, visual: 0 }];
      p.aim = 0;
      const e = dummy(g, { x: p.x + dist, y: p.y, r: 15, hp: 1000, maxHp: 1000 });
      g.xpNext = 1e9;
      for (let i = 0; i < 150 && N.state === "playing"; i++) { N.updatePlayer(DT); N.updateBullets(DT); N.updateEnemies(DT); }
      const r = 1000 - e.hp;
      N.state = "paused"; N.touchMode = oldTouch;
      return r;
    }
    ok(hitAt("plasma", 500) > 0, "plasma touche a 500 px");
    near(hitAt("plasma", 700), 0, 0.001, "plasma ne touche pas a 700 px (portee 560)");
    ok(hitAt("laser", 600) > 0, "laser touche a 600 px");
    near(hitAt("laser", 720), 0, 0.001, "laser ne touche pas a 720 px (portee 660)");
    ok(hitAt("chain", 380) > 0, "chaine touche a 380 px");
    near(hitAt("chain", 470), 0, 0.001, "chaine ne touche pas a 470 px (portee 415)");
    ok(hitAt("flamer", 150) > 0, "lance-flammes touche a 150 px");
    near(hitAt("flamer", 270), 0, 0.001, "lance-flammes ne touche pas a 270 px (portee 210)");
    const back = hitAt("flamer", -100);
    ok(back === 0 || back < 0.01, "lance-flammes ne touche pas derriere le joueur");
    ok(hitAt("missiles", 520) > 0, "missiles touchent a 520 px (guide)");
  });

  T("collisions et projectiles", () => {
    // Plasma : touché puis projectile retire.
    let g = freshRun(), p = g.player;
    N.touchMode = true; N.state = "playing";
    p.weapons = [{ id: "plasma", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    let e = dummy(g, { x: p.x + 300, y: p.y, r: 25, hp: 1000, maxHp: 1000 });
    N.updateWeapons(DT);
    ok(g.bullets.length === 1, "plasma cree 1 projectile");
    let frames = 0;
    while (g.bullets.length && frames++ < 200) { N.updateBullets(DT); }
    ok(e.hp < 1000 && g.bullets.length === 0, "projectile plasma touche puis disparait");

    // Nova : traverse 4 ennemis alignes, pas les suivants.
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "plasma", level: 3, evo: true, timer: 0, tick: 0, visual: 0 }];
    const line = [];
    for (let i = 0; i < 6; i++) line.push(dummy(g, { x: p.x + 180 + i * 80, y: p.y, r: 25, hp: 1000, maxHp: 1000 }));
    N.updateWeapons(DT);
    ok(g.bullets.length === 1 && g.bullets[0].kind === "nova", "plasma evo tire un projectile nova");
    frames = 0;
    while (g.bullets.length && frames++ < 300) N.updateBullets(DT);
    const touched = line.filter((x) => x.hp < 1000).length;
    ok(touched === 4, "nova traverse exactement 4 ennemis (obtenu " + touched + ")");
    ok(line[4].hp === 1000 && line[5].hp === 1000, "nova epargne les ennemis au-dela de 4");

    // Laser : traverse tous les ennemis alignes, epargne le hors-axe.
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "laser", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    const aligned = [dummy(g, { x: p.x + 220, y: p.y, hp: 1000, maxHp: 1000 }), dummy(g, { x: p.x + 330, y: p.y, hp: 1000, maxHp: 1000 }), dummy(g, { x: p.x + 460, y: p.y, hp: 1000, maxHp: 1000 })];
    const offAxis = dummy(g, { x: p.x + 330, y: p.y + 90, hp: 1000, maxHp: 1000 });
    N.updateWeapons(DT);
    ok(aligned.every((x) => x.hp < 1000), "laser traverse les 3 ennemis alignes");
    ok(offAxis.hp === 1000, "laser epargne l'ennemi hors du rayon");
    // Laser evolution : 3 rayons (l'ennemi central est touche 3 fois).
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "laser", level: 5, evo: true, timer: 0, tick: 0, visual: 0 }];
    const big = dummy(g, { x: p.x + 80, y: p.y, r: 46, hp: 1000, maxHp: 1000 });
    N.updateWeapons(DT);
    ok(g.beams.length === 3, "laser evo (Prisme) trace 3 rayons");
    between(1000 - big.hp, 90, 140, "Prisme : 3 rayons touchent une grosse cible proche");

    // Chaine : rebonds limites et portee de saut.
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "chain", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    const ch = [dummy(g, { x: p.x + 150, y: p.y, hp: 1000, maxHp: 1000 }), dummy(g, { x: p.x + 240, y: p.y, hp: 1000, maxHp: 1000 }), dummy(g, { x: p.x + 330, y: p.y, hp: 1000, maxHp: 1000 }), dummy(g, { x: p.x + 420, y: p.y, hp: 1000, maxHp: 1000 }), dummy(g, { x: p.x + 900, y: p.y, hp: 1000, maxHp: 1000 })];
    N.updateWeapons(DT);
    const zapped = ch.filter((x) => x.hp < 1000).length;
    ok(zapped === 3, "chaine niv.1 touche 3 ennemis (2 rebonds, obtenu " + zapped + ")");
    ok(ch[3].hp === 1000 && ch[4].hp === 1000, "chaine epargne les ennemis hors de portee de saut");
    ok(g.beams.length === 3, "chaine trace 3 eclairs");
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "chain", level: 5, evo: true, timer: 0, tick: 0, visual: 0 }];
    const st = dummy(g, { x: p.x + 150, y: p.y, hp: 1000, maxHp: 1000 });
    N.updateWeapons(DT);
    ok(st.stun > 0, "chaine evo (Orage) etourdit les ennemis touches");

    // Lance-flammes : cone uniquement.
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "flamer", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    const front = dummy(g, { x: p.x + 120, y: p.y + 20, hp: 1000, maxHp: 1000 });
    const behind = dummy(g, { x: p.x - 100, y: p.y, hp: 1000, maxHp: 1000 });
    const side = dummy(g, { x: p.x + 40, y: p.y + 180, hp: 1000, maxHp: 1000 });
    for (let i = 0; i < 30; i++) { N.updateFlamer(p, p.weapons[0], N.WEAPONS.flamer, DT, 1); }
    ok(front.hp < 1000, "lance-flammes brûle l'ennemi dans le cone");
    ok(behind.hp === 1000 && side.hp === 1000, "lance-flammes epargne derriere et sur le cote");
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "flamer", level: 5, evo: true, timer: 0, tick: 0, visual: 0 }];
    const burnT = dummy(g, { x: p.x + 120, y: p.y, hp: 1e9, maxHp: 1e9 });
    N.updateFlamer(p, p.weapons[0], N.WEAPONS.flamer, DT, 1);
    ok(burnT.burn > 0 && burnT.burnDps > 0, "Inferno applique une brûlure");
    const hpBefore = burnT.hp;
    N.state = "playing";
    for (let i = 0; i < 80; i++) N.updateEnemies(DT);
    N.state = "paused";
    ok(burnT.hp < hpBefore, "la brûlure inflige des degats dans le temps");
    ok(burnT.burn === 0 && burnT.burnDps === 0, "la brûlure s'eteint proprement apres 1,2 s");

    // Missiles : guidage + degats de zone.
    g = freshRun(); p = g.player;
    N.touchMode = true; N.state = "playing";
    p.weapons = [{ id: "missiles", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    p.aim = 0;
    const target = dummy(g, { x: p.x + 380, y: p.y + 90, r: 20, hp: 1000, maxHp: 1000 });
    const near1 = dummy(g, { x: p.x + 380, y: p.y + 125, r: 20, hp: 1000, maxHp: 1000 });
    const far1 = dummy(g, { x: p.x + 380, y: p.y + 330, r: 20, hp: 1000, maxHp: 1000 });
    N.updateWeapons(DT);
    ok(g.bullets.length === 1 && g.bullets[0].kind === "missile", "missiles : 1 missile tire");
    frames = 0;
    while (frames++ < 300 && near1.hp === 1000) { N.updateBullets(DT); }
    ok(target.hp < 1000, "missile guide atteint sa cible decalee");
    ok(near1.hp < 1000, "explosion du missile blesse un voisin (splash)");
    ok(far1.hp === 1000, "explosion du missile epargne le voisin eloigne");
    N.state = "paused"; N.touchMode = false;

    // Obstacles : le projectile les brise et s'arrete.
    g = freshRun(); p = g.player;
    N.touchMode = true; N.state = "playing";
    p.weapons = [{ id: "plasma", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    p.aim = 0;
    g.obstacles.push({ type: "bush", x: p.x + 160, y: p.y, r: 28, hp: 50, maxHp: 50, v: 0, flash: 0 });
    const shield = dummy(g, { x: p.x + 300, y: p.y, r: 25, hp: 1000, maxHp: 1000 });
    N.updateWeapons(DT);
    frames = 0;
    while (g.bullets.length && frames++ < 200) N.updateBullets(DT);
    ok(g.obstacles[0].hp < 50, "plasma abime l'obstacle sur sa trajectoire");
    ok(shield.hp === 1000, "l'obstacle bloque le projectile (ennemi derriere epargne)");
    N.state = "paused"; N.touchMode = false;
  });

  T("ameliorations et synergies", () => {
    // Tir multiple : +1 projectile par rang (plasma et missiles).
    let g = freshRun(), p = g.player;
    p.weapons = [{ id: "plasma", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    p.projAdd = 2; N.updateWeapons(0.001);
    ok(g.bullets.length === 3, "plasma + TIR MULTIPLE x2 : 3 projectiles");
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "missiles", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    p.projAdd = 1; N.updateWeapons(0.001);
    ok(g.bullets.length === 2, "missiles + TIR MULTIPLE x1 : 2 missiles");
    p.weapons = [{ id: "missiles", level: 5, evo: true, timer: 0, tick: 0, visual: 0 }];
    g.bullets.length = 0; N.updateWeapons(0.001);
    ok(g.bullets.length === 6, "missiles niv.5 evo + TIR MULTIPLE x1 : 6 missiles (1+2+2+1)");

    // Degats et critiques.
    g = freshRun(); p = g.player;
    p.crit = 1; p.dmgMul = 1.5;
    let r = N.rollDamage(p, 10);
    ok(r.crit === true, "crit garanti avec 100 % de chances");
    near(r.dmg, 30, 0.001, "coup critique x2 avec multiplicateur de degats x1.5");
    p.crit = 0; p.dmgMul = 1;
    p.hp = p.maxHp * 0.3; p.rage = 1;
    near(N.dmgMulNow(p), 1.3, 0.001, "Frenesie sous 40 % de vie : degats x1.3");
    p.surge = 5;
    near(N.dmgMulNow(p), 1.3 * 1.25, 0.001, "Surcharge : degats x1.25 (cumule avec Frenesie)");
    near(N.rateMulNow(p), 1.3 * 1.25, 0.001, "Surcharge + Frenesie : cadence x1.625");
    p.hp = p.maxHp; p.rage = 0; p.surge = 0;

    // Portee et cadence des ameliorations de niveau.
    g = freshRun(); p = g.player;
    p.rangeMul = 1.5; p.rateMul = 1.0;
    const n1 = countShots("plasma", 1, 1.0, 10), n2 = countShots("plasma", 1, 1.2, 10);
    ok(n2 > n1 + 4, "CADENCE +20 % augmente le nombre de tirs (" + n1 + " -> " + n2 + ")");
    p.rateMul = 1;

    // Degats de zone (AOE) : le tir plasma explose et touche un voisin.
    g = freshRun(); p = g.player;
    N.touchMode = true; N.state = "playing"; p.aim = 0;
    p.weapons = [{ id: "plasma", level: 1, evo: false, timer: 0, tick: 0, visual: 0 }];
    p.aoe = 2;
    const hit1 = dummy(g, { x: p.x + 300, y: p.y, r: 22, hp: 1000, maxHp: 1000 });
    const splash = dummy(g, { x: p.x + 300, y: p.y + 55, r: 15, hp: 1000, maxHp: 1000 });
    N.updateWeapons(DT);
    let fr = 0;
    while (g.bullets.length && fr++ < 200) N.updateBullets(DT);
    ok(hit1.hp < 1000 && splash.hp < 1000, "DEGATS DE ZONE : explosion plasma blesse le voisin");
    N.state = "paused"; N.touchMode = false;

    // Bouclier : absorbe avant la vie, recharge apres 5 s.
    g = freshRun(); p = g.player;
    p.shieldMax = 25; p.shield = 25;
    let dead = N.hurtPlayer(10);
    ok(dead === false && p.shield === 15 && p.hp === p.maxHp, "bouclier absorbe 10 degats (25 -> 15) sans toucher la vie");
    p.invuln = 0; p.shield = 0;
    dead = N.hurtPlayer(12);
    near(p.hp, p.maxHp - 12, 0.001, "sans bouclier, les degats vont a la vie");
    ok(p.invuln > 0.7, "invulnerabilite temporaire apres un coup");
    const inv = p.invuln; N.hurtPlayer(50);
    near(p.hp, p.maxHp - 12, 0.001, "invulnerable pendant le delai (pas de double coup)");

    // Vol de vie, epines, bombe de mort.
    g = freshRun(); p = g.player;
    p.lifesteal = 2; p.leechPool = 1.5; p.hp = 50; p.maxHp = 100;
    g.xpNext = 1e9;
    const victim = spawn(g, "basic", 200, 0);
    N.damageEnemy(victim, 9999, p.x, p.y);
    ok(p.hp > 50, "VOL DE VIE soigne apres une elimination");
    // Epines : contact -> l'ennemi subit des degats.
    g = freshRun(); p = g.player;
    p.thorns = 6; p.invuln = 0; N.state = "playing";
    const biter = dummy(g, { type: "basic", x: p.x + 10, y: p.y, r: 15, hp: 500, maxHp: 500, dmg: 4 });
    N.updateEnemies(DT);
    N.state = "paused";
    near(500 - biter.hp, 6, 0.01, "EPINES renvoie 6 degats au contact (niveau 1)");
    ok(p.hp < p.maxHp, "le contact blesse aussi le joueur");
    // Bombe de mort : explosion en chaine.
    g = freshRun(); p = g.player;
    p.bomb = 1; g.xpNext = 1e9;
    const boom = dummy(g, { x: p.x + 400, y: p.y, r: 15, hp: 1, maxHp: 10, dmg: 3 });
    const neighbor = dummy(g, { x: p.x + 430, y: p.y, r: 15, hp: 500, maxHp: 500 });
    N.killEnemy(boom);
    ok(g.blasts.length === 1, "BOMBE DE MORT : explosion en attente a la mort");
    N.updateBlasts();
    ok(neighbor.hp < 500, "BOMBE DE MORT blesse les voisins");
    ok(g.blasts.length === 0, "explosions en chaine videes sans recursion infinie");

    // Soin d'urgence et regeneration.
    g = freshRun(); p = g.player;
    p.regen = 1; p.hp = 50;
    N.updatePlayer(1);
    ok(p.hp > 50, "REGENERATION rend des PV dans le temps");

    // Evolutions : offre disponible seulement avec le prerequis.
    g = freshRun(); p = g.player;
    for (const id of ["plasma", "flamer", "laser", "missiles", "chain"]) {
      const def = N.WEAPONS[id];
      g = freshRun(); p = g.player;
      p.weapons = [{ id, level: 5, evo: false, timer: 0, tick: 0, visual: 0 }];
      p.up[def.evo.reqId] = def.evo.req - 1;
      let ids = N.buildOffers(p).map((o) => o.id);
      ok(ids.indexOf("evo:" + id) === -1, def.short + " : pas d'evolution sans prerequis (" + def.evo.reqId + " x" + def.evo.req + ")");
      p.up[def.evo.reqId] = def.evo.req;
      ids = N.buildOffers(p).map((o) => o.id);
      ok(ids.indexOf("evo:" + id) !== -1, def.short + " : evolution " + def.evo.name + " proposee avec prerequis");
      ok(ids.indexOf("wup:" + id) === -1, def.short + " niv.5 : plus d'amelioration d'arme simple");
    }
    // Choix d'evolution via l'ecran de niveau.
    resetMeta();
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "plasma", level: 5, evo: false, timer: 0, tick: 0, visual: 0 }];
    p.up.aoe = 2;
    g.pendingLevels = 1;
    g.offers = [N.resolveOffer("evo:plasma")];
    N.state = "levelup"; N.levelupAt = performance.now() - 5000;
    N.chooseUpgrade(0);
    ok(p.weapons[0].evo === true, "choisir l'evolution marque l'arme evo");
    ok(N.meta.life.evos === 1 && N.meta.daily.prog.evos === 1, "compteurs d'evolution carriere + quotidien +1");
    ok(N.state === "playing" && g.pendingLevels === 0, "retour en jeu apres le choix");
    g.pendingLevels = 0;
    // Nouvelle arme et amelioration d'arme.
    g = freshRun(); p = g.player; g.pendingLevels = 1;
    g.offers = [N.resolveOffer("wnew:laser")];
    N.state = "levelup"; N.levelupAt = performance.now() - 5000;
    N.chooseUpgrade(0);
    ok(p.weapons.length === 2 && p.weapons[1].id === "laser" && p.weapons[1].level === 1, "NOUVELLE ARME ajoute le laser niv.1");
    ok(p.up["wnew:laser"] === 1, "compteur d'offre nouvelle arme incremente");
    g = freshRun(); p = g.player; g.pendingLevels = 1;
    g.offers = [N.resolveOffer("wup:plasma")];
    N.state = "levelup"; N.levelupAt = performance.now() - 5000;
    N.chooseUpgrade(0);
    ok(p.weapons[0].level === 2, "amelioration d'arme : plasma passe niv.2");
    // Maximum d'armes.
    g = freshRun(); p = g.player;
    p.weapons = [{ id: "plasma", level: 1, evo: false }, { id: "laser", level: 1, evo: false }, { id: "chain", level: 1, evo: false }];
    ok(p.weapons.length === 3 && !N.buildOffers(p).some((o) => o.weaponNew), "3 armes maximum : plus d'offre NOUVELLE ARME");
    // Toutes ameliorations au max, 3 armes evoluees : seule l'offre de soin reste.
    g = freshRun(); p = g.player;
    for (const u of N.UPGRADES) p.up[u.id] = u.max;
    p.weapons = [{ id: "plasma", level: 5, evo: true }, { id: "laser", level: 5, evo: true }, { id: "chain", level: 5, evo: true }];
    const offs = N.buildOffers(p);
    ok(offs.length === 1 && offs[0].id === "heal", "tout au max : seule l'offre SOIN D'URGENCE reste");
    g.pendingLevels = 1; p.hp = 40; g.offers = offs;
    N.state = "levelup"; N.levelupAt = performance.now() - 5000;
    N.chooseUpgrade(0);
    ok(p.hp === 80 && p.up.heal === undefined, "SOIN D'URGENCE rend 40 PV sans compter comme amelioration");
  });

  // ============================================================
  section("2. ENNEMIS : stats, deplacements, attaques, recompenses");
  resetMeta();
  T("stats de base des 12 ennemis", () => {
    const g = freshRun();
    let n = 0;
    for (const type in N.ENEMY_TYPES) {
      const def = N.ENEMY_TYPES[type];
      const e = spawn(g, type, 400, 0);
      ok(!!e && e.hp > 0 && e.maxHp === e.hp && e.dmg >= 1 && e.speed > 0 && e.xp > 0, "type " + type + " : PV " + (e ? Math.round(e.hp) : "?") + ", degats " + (e ? e.dmg : "?") + ", vitesse " + (e ? Math.round(e.speed) : "?"));
      n++;
      g.enemies.length = 0;
    }
    ok(n === 12, "12 types d'ennemis ordinaires");
    ok(Object.keys(N.ENEMY_TYPES).length === 12 && N.BESTIARY.length === 14, "bestiaire = 12 ennemis + 2 boss = 14");
  });

  T("deplacements", () => {
    N.state = "playing";
    let g = freshRun(), p = g.player;
    N.state = "playing";
    let a = dummy(g, { x: p.x + 300, y: p.y, r: 15, hp: 100, maxHp: 100, speed: 64 });
    for (let i = 0; i < 30; i++) N.updateEnemies(DT);
    near(a.x, p.x + 300 - 64 * 0.5, 4, "Rampeur avance vers le joueur a sa vitesse");
    g = freshRun(); p = g.player; N.state = "playing";
    a = dummy(g, { x: p.x + 300, y: p.y, r: 15, hp: 100, maxHp: 100, speed: 122 });
    for (let i = 0; i < 30; i++) N.updateEnemies(DT);
    near(a.x, p.x + 300 - 122 * 0.5, 6, "Dardeur (vitesse 122) parcourt plus vite");
    // Limite de carte
    g = freshRun(); p = g.player; N.state = "playing";
    a = dummy(g, { x: 30, y: 30, r: 15, hp: 100, maxHp: 100, speed: 64 });
    for (let i = 0; i < 20; i++) N.updateEnemies(DT);
    ok(a.x >= 18 && a.y >= 18, "un ennemi reste dans les limites de la carte");
    N.state = "paused";
  });

  T("Cracheur, Oeil, Belier, Invocateur, Porteur", () => {
    N.state = "playing";
    // Cracheur : garde ses distances et tire.
    let g = freshRun(), p = g.player; N.state = "playing";
    p.x = 1100; p.y = 1100;
    let sh = dummy(g, { type: "shooter", x: p.x + 160, y: p.y, r: 16, hp: 50, maxHp: 50, speed: 58, dmg: 5, shootTimer: 0.01 });
    for (let i = 0; i < 30; i++) N.updateEnemies(DT);
    ok(sh.x > p.x + 160, "Cracheur recule quand le joueur est proche");
    ok(g.ebullets.length >= 1, "Cracheur tire un projectile d'acide");
    g.enemies.length = 0; g.ebullets.length = 0;
    sh = dummy(g, { type: "shooter", x: p.x + 600, y: p.y, r: 16, hp: 50, maxHp: 50, speed: 58, dmg: 5, shootTimer: 0.01 });
    for (let i = 0; i < 30; i++) N.updateEnemies(DT);
    ok(g.ebullets.length === 0, "Cracheur ne tire pas hors de portee (600 px)");

    // Oeil : verrouille puis tire un projectile rapide.
    g = freshRun(); p = g.player; N.state = "playing";
    const sn = dummy(g, { type: "sniper", x: p.x + 400, y: p.y, r: 15, hp: 50, maxHp: 50, speed: 52, dmg: 8, shootTimer: 0.01 });
    N.updateEnemies(DT);
    ok(sn.aimTime > 0.9, "Oeil verrouille sa cible (0,95 s)");
    near(sn.aimAng, Math.PI, 0.05, "Oeil vise le joueur (angle)");
    for (let i = 0; i < 70; i++) N.updateEnemies(DT);
    const shot = g.ebullets.find((b) => b.kind === "sniper");
    ok(!!shot, "Oeil tire apres le verrouillage");
    ok(!!shot && Math.abs(Math.hypot(shot.vx, shot.vy) - 470) < 1, "projectile d'Oeil a 470 px/s");
    g.enemies.length = 0; g.ebullets.length = 0;
    // Oeil recule quand le joueur est trop proche.
    g = freshRun(); p = g.player; N.state = "playing";
    const sn2 = dummy(g, { type: "sniper", x: p.x + 200, y: p.y, r: 15, hp: 50, maxHp: 50, speed: 52, dmg: 8, shootTimer: 5 });
    for (let i = 0; i < 30; i++) N.updateEnemies(DT);
    ok(sn2.x > p.x + 200, "Oeil garde ses distances");

    // Belier : se bloque, vise, puis charge vite.
    g = freshRun(); p = g.player; N.state = "playing";
    const ch = dummy(g, { type: "charger", x: p.x + 300, y: p.y, r: 20, hp: 50, maxHp: 50, speed: 56, dmg: 11, chargeCd: 0 });
    N.updateEnemies(DT);
    ok(ch.windup > 0.6, "Belier prepare sa charge (windup)");
    const x0 = ch.x;
    for (let i = 0; i < 46; i++) N.updateEnemies(DT);
    ok(ch.windup <= 0 && ch.dashTime > 0, "Belier libere sa charge apres 0,72 s");
    const x1 = ch.x;
    for (let i = 0; i < 12; i++) N.updateEnemies(DT);
    ok((x0 - ch.x) > 56 * 0.72 * 0.05, "Belier commence a charger");
    ok((x1 - ch.x) / (12 * DT) > 100, "Belier charge a grande vitesse (" + Math.round((x1 - ch.x) / (12 * DT)) + " px/s)");

    // Invocateur : reste a distance, prepare puis invoque des sbires.
    g = freshRun(); p = g.player; N.state = "playing";
    const su = dummy(g, { type: "summoner", x: p.x + 300, y: p.y, r: 18, hp: 50, maxHp: 50, speed: 46, dmg: 6, castTimer: 0.01, wob: 1 });
    // castTimer=0.01 -> passe en casting 0.75 s puis invoque.
    for (let i = 0; i < 120; i++) N.updateEnemies(DT);
    ok(g.enemies.length >= 3, "Invocateur appelle des sbires (ennemis : " + g.enemies.length + ")");
    ok(su.castTimer > 0, "Invocateur programme son prochain sort");

    // Porteur : aura de protection.
    g = freshRun(); p = g.player; N.state = "playing";
    const wd = dummy(g, { type: "warden", x: p.x + 400, y: p.y, r: 19, hp: 50, maxHp: 50, speed: 44, attackIdx: 0 });
    const nearE = dummy(g, { x: p.x + 470, y: p.y, r: 15, hp: 100, maxHp: 100, speed: 0 });
    const farE = dummy(g, { x: p.x + 800, y: p.y, r: 15, hp: 100, maxHp: 100, speed: 0 });
    const bossE = dummy(g, { x: p.x + 430, y: p.y + 10, r: 40, hp: 100, maxHp: 100, speed: 0, boss: true });
    for (let i = 0; i < 3; i++) N.updateEnemies(DT);
    ok(nearE.warded === true, "Porteur protege les ennemis proches (warded)");
    ok(farE.warded === false, "Porteur ne protege pas les ennemis eloignes");
    ok(bossE.warded === false && wd.warded === false, "Porteur ne protege ni les boss ni lui-meme");
    const hp0 = nearE.hp;
    N.damageEnemy(nearE, 10, p.x, p.y);
    near(hp0 - nearE.hp, 6, 0.001, "ennemi protege subit -40 % de degats (10 -> 6)");
    N.state = "paused";
  });

  T("Detonateur, Eclateur, Diviseur, Parasite", () => {
    N.state = "playing";
    // Detonateur : la meche explose VRAIMENT (degats de zone au joueur et aux voisins).
    let g = freshRun(), p = g.player; N.state = "playing";
    g.xpNext = 1e9;
    p.x = 1100; p.y = 1100;
    const ex = dummy(g, { type: "explosive", x: p.x + 60, y: p.y, r: 17, hp: 20, maxHp: 20, dmg: 12, speed: 72, fuse: 0.05 });
    const nb = dummy(g, { x: p.x + 70, y: p.y + 10, r: 15, hp: 100, maxHp: 100, dmg: 3 });
    const bossN = dummy(g, { x: p.x + 70, y: p.y - 10, r: 40, hp: 500, maxHp: 500, boss: true });
    for (let i = 0; i < 4; i++) N.updateEnemies(DT);
    ok(ex.dead === true, "Detonateur explose a la fin de sa meche");
    between(p.maxHp - p.hp, 13, 16, "explosion du Detonateur blesse le joueur (12 x 1,2 = 14,4)");
    ok(nb.hp < 100, "explosion du Detonateur blesse les ennemis voisins");
    ok(bossN.hp === 500, "explosion du Detonateur n'affaiblit pas les boss");
    ok(g.enemies.indexOf(ex) === -1, "Detonateur mort retire de la liste");
    // Meche declenchee a l'approche.
    g = freshRun(); p = g.player; N.state = "playing";
    const ex2 = dummy(g, { type: "explosive", x: p.x + 70, y: p.y, r: 17, hp: 20, maxHp: 20, dmg: 12, speed: 72, fuse: 0 });
    N.updateEnemies(DT);
    ok(ex2.fuse > 0, "Detonateur allume sa meche quand le joueur est proche");
    // Meche loin du joueur : pas de degats.
    g = freshRun(); p = g.player; N.state = "playing";
    const ex3 = dummy(g, { type: "explosive", x: p.x + 260, y: p.y, r: 17, hp: 20, maxHp: 20, dmg: 12, speed: 0, fuse: 0.05 });
    for (let i = 0; i < 4; i++) N.updateEnemies(DT);
    ok(ex3.dead === true && p.hp === p.maxHp, "explosion a distance n'affecte pas le joueur");

    // Eclateur : eclats en mourant.
    g = freshRun(); p = g.player; g.xpNext = 1e9; N.state = "playing";
    const bu = spawn(g, "burst", 300, 0);
    N.damageEnemy(bu, 9999, p.x, p.y);
    const shards = g.ebullets.filter((b) => b.kind === "burst");
    ok(shards.length === 7, "Eclateur projette 7 eclats en mourant (obtenu " + shards.length + ")");
    ok(bu.dead && g.kills === 1, "Eclateur tue compte dans les eliminations");

    // Diviseur : deux petites gelees.
    g = freshRun(); p = g.player; g.xpNext = 1e9; N.state = "playing";
    const sp = spawn(g, "splitter", 300, 0);
    N.damageEnemy(sp, 9999, p.x, p.y);
    const smalls = g.enemies.filter((e) => e.small);
    ok(smalls.length === 2, "Diviseur se separe en 2 petites gelees");
    ok(smalls.every((e) => e.type === "splitter" && e.maxHp >= 2), "les petites gelees ont des PV et le type splitter");
    // Les petites gelees ne se divisent plus.
    N.damageEnemy(smalls[0], 9999, p.x, p.y);
    ok(g.enemies.filter((e) => e.small && !e.dead).length === 1, "une petite gelee ne se divise pas a son tour");

    // Parasite : bond + affaiblissement au contact.
    g = freshRun(); p = g.player; N.state = "playing";
    const pa = dummy(g, { type: "parasite", x: p.x + 12, y: p.y, r: 13, hp: 50, maxHp: 50, speed: 86, dmg: 5, lungeTimer: 0.01 });
    N.updateEnemies(DT);
    ok(pa.lunge > 0, "Parasite bondit periodiquement");
    ok(p.sap > 0, "morsure du Parasite affaiblit le joueur (sap)");
    ok(p.hp < p.maxHp, "le contact du Parasite blesse");
    near(N.sapFactor(p), 0.8, 0.001, "affaiblissement : multiplicateurs x0.8 sans Antidote");
    N.state = "paused";
  });

  T("contacts, recompenses, pieces, elites", () => {
    let g = freshRun(), p = g.player; N.state = "playing";
    g.xpNext = 1e9;
    let e = dummy(g, { type: "basic", x: p.x + 20, y: p.y, r: 15, hp: 100, maxHp: 100, dmg: 7, speed: 64 });
    const hp0 = p.hp;
    N.updateEnemies(DT);
    near(hp0 - p.hp, 7, 0.001, "contact : le joueur subit les degats de l'ennemi");
    ok(p.invuln > 0.7 && (e.kbX !== 0 || e.kbY !== 0), "contact : invulnerabilite + recul de l'ennemi");
    ok(e.x > p.x + 20, "l'ennemi est repousse pour ne pas rester colle");
    N.updateEnemies(DT);
    near(hp0 - p.hp, 7, 0.001, "pas de second coup pendant l'invulnerabilite");

    // Elimination : XP, compteurs, pitie de pieces.
    g = freshRun(); p = g.player; g.xpNext = 1e9; N.state = "playing";
    const realRnd = Math.random;
    Math.random = () => 0.999; // aucun jet de piece au hasard
    try {
      for (let i = 0; i < 8; i++) {
        const m = spawn(g, "basic", 300, 0);
        N.damageEnemy(m, 9999, p.x, p.y);
      }
    } finally { Math.random = realRnd; }
    ok(g.kills === 8, "8 eliminations comptees");
    ok(g.pickups.length === 1, "pitie de pieces : 1 piece garantie au 8e kill sans chance (pieces au sol : " + g.pickups.length + ")");
    ok(g.xp > 0, "l'XP des eliminations est creditee");
    // Une piece ramassee credit le portefeuille et les compteurs.
    g = freshRun(); p = g.player;
    const w0 = N.wallet;
    g.pickups.push({ x: p.x + 5, y: p.y, vx: 0, vy: 0, age: 1, spin: 0, value: 2 });
    N.updatePickups(DT);
    ok(N.wallet === w0 + 2, "piece ramassee : portefeuille +2");
    // Elite : PV x2.8, XP x2, butin garanti.
    g = freshRun(); p = g.player; g.level = 12; g.xpNext = 1e9; N.state = "playing";
    Math.random = () => 0.0; // rollElite true (chance > 0 au niveau 12)
    let elite = null;
    try { elite = spawn(g, "tank", 300, 0, { noElite: false }); } finally { Math.random = realRnd; }
    ok(elite && elite.elite === true, "elite genere au niveau 12");
    ok(elite && elite.maxHp > 18 * 2, "elite : PV x2.8 (" + (elite ? Math.round(elite.maxHp) : "?") + ")");
    ok(elite && elite.color === "#ffd24a", "elite : couleur doree");
    const pk0 = g.pickups.length;
    if (elite) N.damageEnemy(elite, 1e9, p.x, p.y);
    ok(g.pickups.length >= pk0 + 2, "elite : 2 pieces garanties");

    // Limites d'apparition.
    g = freshRun();
    for (let i = 0; i < 6; i++) spawn(g, "shooter", 300 + i * 20, 0);
    ok(g.enemies.filter((x) => x.type === "shooter").length === 4, "Cracheurs limites a 4 en meme temps");
    g.enemies.length = 0;
    for (let i = 0; i < 6; i++) spawn(g, "warden", 300 + i * 20, 0);
    ok(g.enemies.filter((x) => x.type === "warden").length === 2, "Porteurs limites a 2 en meme temps");
    g.enemies.length = 0;
    for (let i = 0; i < 6; i++) spawn(g, "charger", 300 + i * 20, 0);
    ok(g.enemies.filter((x) => x.type === "charger").length === 3, "Beliers limites a 3 en meme temps");
    g.enemies.length = 0;
    for (let i = 0; i < 6; i++) spawn(g, "burst", 300 + i * 20, 0);
    ok(g.enemies.filter((x) => x.type === "burst").length === 4, "Eclateurs limites a 4 en meme temps");
    g.enemies.length = 0;
    for (let i = 0; i < 6; i++) spawn(g, "sniper", 300 + i * 20, 0);
    ok(g.enemies.filter((x) => x.type === "sniper").length === 3, "Oeils limites a 3 en meme temps");
    N.state = "paused";
  });

  T("updateEnemies s'arrete quand un niveau est gagne", () => {
    // Un ennemi tue fait passer au niveau superieur : les autres ennemis ne doivent pas frapper.
    let g = freshRun(), p = g.player;
    N.state = "playing";
    g.xp = 17.9; g.xpNext = 18; g.level = 1;
    p.x = 1100; p.y = 1100; p.invuln = 0;
    const a = dummy(g, { type: "basic", x: p.x + 800, y: p.y, r: 15, hp: 1, maxHp: 5, dmg: 5, speed: 0, xp: 5, burn: 0.1, burnDps: 1000, burnSrc: "flamer" });
    const biter = dummy(g, { type: "basic", x: p.x + 10, y: p.y, r: 15, hp: 999, maxHp: 999, dmg: 30, speed: 0, xp: 0 });
    N.updateEnemies(DT);
    ok(N.state === "levelup", "la brûlure qui tue declenche l'ecran de niveau");
    ok(p.hp === p.maxHp, "l'ennemi au contact ne frappe pas derriere l'ecran de niveau");
    // On reprend le jeu pour la suite.
    N.state = "paused";
    g.pendingLevels = 0; g.enemies.length = 0;
    R.push("DONE_SUITE_1");
  });

  window.__suiteResult = { passed, failed, total: passed + failed, log: R };
})();
