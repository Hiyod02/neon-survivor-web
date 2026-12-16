/* NEON SURVIVOR — V2.2 : progression permanente.
   Données et calculs purs : arbre de compétences, missions, quotidiennes.
   La sauvegarde, l'affichage et l'application en jeu restent dans game.js. */
(function () {
  "use strict";

  const BRANCHES = [
    { id: "atk", name: "ATTAQUE", icon: "⚔", color: "#ff4d6d", desc: "Dégâts, critiques, boss." },
    { id: "def", name: "DÉFENSE", icon: "⛨", color: "#39ff88", desc: "PV, armure, régénération." },
    { id: "mob", name: "MOBILITÉ", icon: "➤", color: "#4ad7ff", desc: "Vitesse, esquive, réflexes." },
    { id: "tec", name: "TECHNOLOGIE", icon: "⚙", color: "#ffd24a", desc: "Cadence, portée, machines." },
    { id: "sur", name: "SURVIE", icon: "♥", color: "#c86bff", desc: "Pièces, XP, soins." },
  ];

  // Chaque compétence a un coût progressif par rang. Les rangs s'additionnent.
  const SKILLS = [
    { id: "atk_dmg", branch: "atk", name: "PUISSANCE DE FEU", desc: "+4 % de dégâts par rang.", max: 5, costs: [20, 35, 55, 85, 125] },
    { id: "atk_crit", branch: "atk", name: "PRÉCISION", desc: "+4 % de chances de coup critique par rang.", max: 4, costs: [25, 45, 75, 110] },
    { id: "atk_boss", branch: "atk", name: "BRISE-BOSS", desc: "+6 % de dégâts contre les élites et les boss par rang.", max: 4, costs: [25, 45, 75, 110] },
    { id: "atk_surge", branch: "atk", name: "SURCHARGE", desc: "La Surcharge des boss dure +25 % par rang.", max: 3, costs: [35, 60, 100] },

    { id: "def_hp", branch: "def", name: "VITALITÉ", desc: "+10 PV max par rang.", max: 5, costs: [20, 35, 55, 85, 125] },
    { id: "def_armor", branch: "def", name: "BLINDAGE", desc: "-3 % de dégâts subis par rang.", max: 4, costs: [25, 45, 75, 110] },
    { id: "def_regen", branch: "def", name: "RÉGÉNÉRATION", desc: "+0,25 PV par seconde par rang.", max: 4, costs: [25, 45, 75, 110] },
    { id: "def_shield", branch: "def", name: "BOUCLIER", desc: "+20 bouclier au début de chaque partie par rang.", max: 3, costs: [35, 60, 100] },

    { id: "mob_speed", branch: "mob", name: "VITESSE", desc: "+3 % de vitesse de déplacement par rang.", max: 5, costs: [20, 35, 55, 85, 125] },
    { id: "mob_dodge", branch: "mob", name: "ESQUIVE", desc: "+4 % de chances d'esquiver un coup par rang.", max: 3, costs: [35, 60, 100] },
    { id: "mob_invuln", branch: "mob", name: "RÉFLEXES", desc: "+0,15 s d'invulnérabilité après un coup par rang.", max: 3, costs: [35, 60, 100] },
    { id: "mob_antidote", branch: "mob", name: "ANTIDOTE", desc: "Réduit l'affaiblissement des parasites de 25 % par rang.", max: 3, costs: [20, 40, 65] },

    { id: "tec_rate", branch: "tec", name: "CADENCE", desc: "+4 % de cadence de tir par rang.", max: 5, costs: [20, 35, 55, 85, 125] },
    { id: "tec_range", branch: "tec", name: "PORTÉE", desc: "+4 % de portée des armes par rang.", max: 4, costs: [25, 45, 75, 110] },
    { id: "tec_cannon", branch: "tec", name: "TOURELLE", desc: "+1 tourelle orbitale au début de chaque partie par rang.", max: 2, costs: [90, 180] },
    { id: "tec_proj", branch: "tec", name: "PROJECTILE", desc: "+1 projectile au début de chaque partie par rang.", max: 2, costs: [120, 240] },

    { id: "sur_coins", branch: "sur", name: "CUPIDITÉ", desc: "+8 % de pièces gagnées par rang.", max: 4, costs: [25, 45, 75, 110] },
    { id: "sur_xp", branch: "sur", name: "SAVOIR", desc: "+6 % d'XP gagnée par rang.", max: 4, costs: [25, 45, 75, 110] },
    { id: "sur_heal", branch: "sur", name: "SOIN DE NIVEAU", desc: "+4 PV rendus à chaque niveau par rang.", max: 3, costs: [35, 60, 100] },
    { id: "sur_boss", branch: "sur", name: "HERBORISTE", desc: "+20 % de soin quand un boss est vaincu par rang.", max: 3, costs: [35, 60, 100] },
  ];

  // Objectifs permanents, missions d'armes, objectifs de boss et défis de survie.
  // metric : compteur suivi automatiquement par game.js (voir metricFor).
  const MISSIONS = [
    { id: "o_kills_100", kind: "objectif", name: "PREMIER SANG", desc: "Éliminer 100 ennemis.", metric: "kills", target: 100, reward: 30 },
    { id: "o_kills_1000", kind: "objectif", name: "CHASSEUR", desc: "Éliminer 1 000 ennemis.", metric: "kills", target: 1000, reward: 70 },
    { id: "o_kills_5000", kind: "objectif", name: "LÉGENDE", desc: "Éliminer 5 000 ennemis.", metric: "kills", target: 5000, reward: 160 },
    { id: "o_level_10", kind: "objectif", name: "AGUERRI", desc: "Atteindre le niveau 10.", metric: "bestLevel", target: 10, reward: 35 },
    { id: "o_level_20", kind: "objectif", name: "VÉTÉRAN", desc: "Atteindre le niveau 20.", metric: "bestLevel", target: 20, reward: 70 },
    { id: "o_level_30", kind: "objectif", name: "MAÎTRE", desc: "Atteindre le niveau 30.", metric: "bestLevel", target: 30, reward: 120 },
    { id: "o_time_300", kind: "objectif", name: "SURVIVANT", desc: "Survivre 5 min en une partie.", metric: "bestTime", target: 300, reward: 45, time: true },
    { id: "o_time_600", kind: "objectif", name: "MARATHONIEN", desc: "Survivre 10 min en une partie.", metric: "bestTime", target: 600, reward: 90, time: true },
    { id: "o_coins_200", kind: "objectif", name: "ÉCONOME", desc: "Gagner 200 pièces en jeu.", metric: "coins", target: 200, reward: 50 },
    { id: "o_coins_1000", kind: "objectif", name: "FORTUNE", desc: "Gagner 1 000 pièces en jeu.", metric: "coins", target: 1000, reward: 150 },
    { id: "o_elites_25", kind: "objectif", name: "CHASSEUR D'ÉLITES", desc: "Éliminer 25 élites.", metric: "elites", target: 25, reward: 60 },
    { id: "o_discover_10", kind: "objectif", name: "EXPLORATEUR", desc: "Découvrir 10 adversaires.", metric: "discovered", target: 10, reward: 60 },
    { id: "o_discover_14", kind: "objectif", name: "GRAND BESTIAIRE", desc: "Découvrir les 14 adversaires.", metric: "discovered", target: 14, reward: 180 },
    { id: "o_evo_1", kind: "objectif", name: "ÉVOLUTION", desc: "Obtenir 1 évolution d'arme.", metric: "evos", target: 1, reward: 50 },
    { id: "o_evo_5", kind: "objectif", name: "ALCHIMISTE", desc: "Obtenir 5 évolutions d'arme.", metric: "evos", target: 5, reward: 90 },
    { id: "o_zones_3", kind: "objectif", name: "CONQUÉRANT", desc: "Terminer 3 cartes.", metric: "zones", target: 3, reward: 90 },
    { id: "o_zones_10", kind: "objectif", name: "EMPEREUR", desc: "Terminer 10 cartes.", metric: "zones", target: 10, reward: 200 },

    { id: "w_plasma", kind: "arme", name: "MAÎTRE DU PLASMA", desc: "Infliger 5 000 dégâts avec le plasma.", metric: "weapon:plasma", target: 5000, reward: 50 },
    { id: "w_flamer", kind: "arme", name: "PYROMANE", desc: "Infliger 5 000 dégâts avec le lance-flammes.", metric: "weapon:flamer", target: 5000, reward: 50 },
    { id: "w_laser", kind: "arme", name: "RAYON X", desc: "Infliger 5 000 dégâts avec le laser.", metric: "weapon:laser", target: 5000, reward: 50 },
    { id: "w_missiles", kind: "arme", name: "ARTILLEUR", desc: "Infliger 5 000 dégâts avec les missiles.", metric: "weapon:missiles", target: 5000, reward: 50 },
    { id: "w_chain", kind: "arme", name: "TONNERRE", desc: "Infliger 5 000 dégâts avec la chaîne électrique.", metric: "weapon:chain", target: 5000, reward: 50 },
    { id: "w_all", kind: "arme", name: "ARSENAL", desc: "Infliger 50 000 dégâts toutes armes confondues.", metric: "weapon:any", target: 50000, reward: 150 },

    { id: "b_mini_5", kind: "boss", name: "CHASSEUR DE MINI-BOSS", desc: "Vaincre 5 mini-boss.", metric: "miniBoss", target: 5, reward: 50 },
    { id: "b_big_3", kind: "boss", name: "TUEUR DE GÉANTS", desc: "Vaincre 3 gros boss.", metric: "bigBoss", target: 3, reward: 80 },
    { id: "b_big_10", kind: "boss", name: "FLÉAU DES BIOMES", desc: "Vaincre 10 gros boss.", metric: "bigBoss", target: 10, reward: 150 },

    { id: "d_marathon", kind: "defi", name: "SANS FIN", desc: "Survivre 8 min en une partie.", metric: "bestTime", target: 480, reward: 100, time: true },
    { id: "d_bossrun", kind: "defi", name: "CHASSE EN SÉRIE", desc: "Vaincre 4 boss dans la même partie.", metric: "runBosses", target: 4, reward: 100 },
    { id: "d_bigrun", kind: "defi", name: "DOUBLE COURONNE", desc: "Vaincre 2 gros boss dans la même partie.", metric: "runBig", target: 2, reward: 130 },
    { id: "d_clean", kind: "defi", name: "SANS UNE ÉRAFLURE", desc: "Terminer une carte sans subir de dégâts.", metric: "cleanZones", target: 1, reward: 150 },
    { id: "d_fast", kind: "defi", name: "ÉCLAIR", desc: "Terminer une carte en moins de 5 min.", metric: "fastZones", target: 1, reward: 120 },
  ];

  // Missions quotidiennes : 3 tirees par jour (date locale), renouvelees a minuit.
  const DAILY_POOL = [
    { id: "dk_kills", name: "CHASSE DU JOUR", desc: "Éliminer 120 ennemis.", metric: "kills", target: 120, reward: 25 },
    { id: "dk_fast", name: "VITESSE", desc: "Éliminer 30 Dardeurs.", metric: "kills:fast", target: 30, reward: 25 },
    { id: "dk_tank", name: "MARTEAU", desc: "Éliminer 12 Brutes.", metric: "kills:tank", target: 12, reward: 30 },
    { id: "dk_expl", name: "DÉMINAGE", desc: "Éliminer 10 Détonateurs.", metric: "kills:explosive", target: 10, reward: 25 },
    { id: "dk_para", name: "ANTIPARASITAIRE", desc: "Éliminer 10 Parasites.", metric: "kills:parasite", target: 10, reward: 25 },
    { id: "dk_summ", name: "BRISEUR D'INVOCATIONS", desc: "Éliminer 4 Invocateurs.", metric: "kills:summoner", target: 4, reward: 30 },
    { id: "dk_sniper", name: "ŒIL POUR ŒIL", desc: "Éliminer 8 Œils.", metric: "kills:sniper", target: 8, reward: 25 },
    { id: "dk_warden", name: "BRISEUR D'AURA", desc: "Éliminer 5 Porteurs.", metric: "kills:warden", target: 5, reward: 30 },
    { id: "dk_belier", name: "TAUREAU DÉCHAÎNÉ", desc: "Éliminer 8 Béliers.", metric: "kills:charger", target: 8, reward: 25 },
    { id: "dk_burst", name: "FEU D'ARTIFICE", desc: "Éliminer 8 Éclateurs.", metric: "kills:burst", target: 8, reward: 25 },
    { id: "db_mini", name: "MINI-BOSS", desc: "Vaincre 1 mini-boss.", metric: "miniBoss", target: 1, reward: 30 },
    { id: "db_big", name: "GROS BOSS", desc: "Vaincre 1 gros boss.", metric: "bigBoss", target: 1, reward: 45 },
    { id: "dt_time", name: "ENDURANCE", desc: "Survivre 3 min en une partie.", metric: "bestTime", target: 180, reward: 30, time: true },
    { id: "dl_level", name: "ASCENSION", desc: "Atteindre le niveau 8.", metric: "bestLevel", target: 8, reward: 25 },
    { id: "dc_coins", name: "RÉCOLTE", desc: "Gagner 30 pièces en jeu.", metric: "coins", target: 30, reward: 25 },
    { id: "dz_zone", name: "CARTE NETTOYÉE", desc: "Terminer 1 carte.", metric: "zones", target: 1, reward: 40 },
    { id: "de_evo", name: "ALCHIMIE", desc: "Obtenir 1 évolution d'arme.", metric: "evos", target: 1, reward: 35 },
  ];

  const skillMap = {};
  for (const s of SKILLS) skillMap[s.id] = s;
  const missionMap = {};
  for (const m of MISSIONS) missionMap[m.id] = m;
  const dailyMap = {};
  for (const m of DAILY_POOL) dailyMap[m.id] = m;

  function skillById(id) { return skillMap[id] || null; }
  function missionById(id) { return missionMap[id] || dailyMap[id] || null; }
  function isDaily(id) { return !!dailyMap[id]; }
  function nextCost(skill, rank) {
    if (!skill) return null;
    const r = Math.max(0, Math.floor(rank || 0));
    if (r >= skill.max) return null;
    return skill.costs[r];
  }

  // Effets agrégés des compétences achetées. Les valeurs sont des fractions (0.04 = +4 %).
  function effects(ranks) {
    const r = (id) => {
      const s = skillMap[id];
      const v = Math.floor(Number(ranks && ranks[id]) || 0);
      return Math.max(0, Math.min(s.max, Number.isFinite(v) ? v : 0));
    };
    return {
      dmg: 0.04 * r("atk_dmg"),
      crit: 0.04 * r("atk_crit"),
      bossDmg: 0.06 * r("atk_boss"),
      surge: 0.25 * r("atk_surge"),
      maxHp: 10 * r("def_hp"),
      armor: 0.03 * r("def_armor"),
      regen: 0.25 * r("def_regen"),
      shield: 20 * r("def_shield"),
      speed: 0.03 * r("mob_speed"),
      dodge: 0.04 * r("mob_dodge"),
      invuln: 0.15 * r("mob_invuln"),
      antidote: r("mob_antidote"),
      rate: 0.04 * r("tec_rate"),
      range: 0.04 * r("tec_range"),
      cannons: r("tec_cannon"),
      proj: r("tec_proj"),
      coins: 0.08 * r("sur_coins"),
      xp: 0.06 * r("sur_xp"),
      levelHeal: 4 * r("sur_heal"),
      bossHeal: 0.2 * r("sur_boss"),
    };
  }

  function pad2(n) { return n < 10 ? "0" + n : String(n); }

  // Date locale du joueur (AAAA-MM-JJ). Le navigateur fournit l'heure locale.
  function dateKey(d) {
    const t = d instanceof Date ? d : new Date();
    return t.getFullYear() + "-" + pad2(t.getMonth() + 1) + "-" + pad2(t.getDate());
  }

  function hashStr(s) {
    let h = 2166136261 >>> 0;
    for (let i = 0; i < s.length; i++) {
      h ^= s.charCodeAt(i);
      h = Math.imul(h, 16777619) >>> 0;
    }
    return h >>> 0;
  }

  // 3 missions quotidiennes differentes, tirees de facon stable pour une date donnee.
  function dailyIdsFor(key) {
    const pool = DAILY_POOL.map((m) => m.id);
    const out = [];
    let s = hashStr("neon-daily-" + key);
    while (out.length < 3 && pool.length) {
      s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
      const idx = s % pool.length;
      out.push(pool.splice(idx, 1)[0]);
    }
    return out;
  }

  window.NeonMeta = {
    BRANCHES, SKILLS, MISSIONS, DAILY_POOL,
    skillById, missionById, isDaily, nextCost, effects, dateKey, dailyIdsFor,
  };
})();
