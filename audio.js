/* ============================================================
   NEON SURVIVOR — musique et effets sonores
   Tout est synthétisé avec WebAudio : aucun fichier audio externe.
   Expose window.NeonAudio.
   ============================================================ */
(() => {
  "use strict";

  const STORE_KEY = "neonSurvivor.settings";
  const settings = { music: 60, sfx: 80 };

  const clampPct = (v) => Math.max(0, Math.min(100, Math.round(Number(v) || 0)));

  // V3.0 : lecture tolérante des réglages (copie de secours « .bak », archive « .corrupt »).
  function readSettings() {
    let raw = null;
    try { raw = localStorage.getItem(STORE_KEY); } catch (e) { return; }
    if (raw === null) return;
    const apply = (str) => {
      let obj;
      try { obj = JSON.parse(str); } catch (e) { return false; }
      if (!obj || typeof obj !== "object" || Array.isArray(obj)) return false;
      if (Number.isFinite(obj.music)) settings.music = clampPct(obj.music);
      if (Number.isFinite(obj.sfx)) settings.sfx = clampPct(obj.sfx);
      return true;
    };
    if (apply(raw)) return;
    // Réglage principal illisible : on tente la copie de secours sans effacer l'original.
    let bak = null;
    try { bak = localStorage.getItem(STORE_KEY + ".bak"); } catch (e) { bak = null; }
    try { localStorage.setItem(STORE_KEY + ".corrupt", raw); } catch (e) { /* stockage plein */ }
    if (bak !== null && apply(bak)) {
      try { localStorage.setItem(STORE_KEY, bak); } catch (e) { /* la copie reste en secours */ }
    }
  }
  readSettings();

  function save() {
    const str = JSON.stringify(settings);
    try {
      localStorage.setItem(STORE_KEY, str);
      try { localStorage.setItem(STORE_KEY + ".bak", str); } catch (e) { /* la copie est un bonus */ }
    } catch (e) { /* on ignore */ }
  }

  // ---------- État audio ----------
  let ac = null;
  let musicBus = null;
  let sfxBus = null;
  let delayIn = null;
  let noiseBuf = null;
  let unlocked = false;
  let step = 0;
  let nextStepTime = 0;

  const lastPlay = Object.create(null);
  const MIN_GAP = {
    shoot: 0.055, cannon: 0.075, hit: 0.045, kill: 0.05,
    explode: 0.075, hurt: 0.12, click: 0.03, coin: 0.035,
    flame: 0.16, laser: 0.08, missile: 0.09, chain: 0.08,
    shield: 0.18, evolve: 0.2,
    fuse: 0.09, summon: 0.15, phase: 0.2, hazard: 0.12, sap: 0.15,
    // V3.0 : limite aussi les rafales de sons rares (tempête, boss, écrans).
    thunder: 0.28, heal: 0.1, levelup: 0.25, upgrade: 0.05,
    bossdown: 0.25, boss: 0.25, victory: 0.3, gameover: 0.3,
  };

  // ---------- Musique : petit morceau synthwave en boucle ----------
  const BPM = 104;
  const STEP_DUR = 60 / BPM / 4; // une double-croche
  const CHORDS = [
    { bass: 45, notes: [57, 60, 64, 69] }, // La mineur
    { bass: 41, notes: [53, 57, 60, 65] }, // Fa
    { bass: 48, notes: [60, 64, 67, 72] }, // Do
    { bass: 43, notes: [55, 59, 62, 67] }, // Sol
  ];
  const ARP = [0, 1, 2, 3, 2, 1, 2, 3, 0, 1, 2, 3, 3, 2, 1, 2];
  const BASS_SEQ = [0, 0, 12, 0, 0, 12, 0, 7];

  const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

  function note(dest, freq, t0, dur, type, vol, opts) {
    if (!ac || !dest) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = type || "sine";
    o.frequency.setValueAtTime(Math.max(20, freq), t0);
    if (opts && opts.to) {
      o.frequency.exponentialRampToValueAtTime(Math.max(20, opts.to), t0 + dur);
    }
    const att = (opts && opts.att) || 0.005;
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t0 + att);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    let tail = o;
    if (opts && opts.lp) {
      const f = ac.createBiquadFilter();
      f.type = "lowpass";
      f.frequency.value = opts.lp;
      o.connect(f);
      tail = f;
    }
    tail.connect(g);
    g.connect(dest);
    o.start(t0);
    o.stop(t0 + dur + 0.04);
  }

  function noise(dest, t0, dur, vol, type, f0, f1, q) {
    if (!ac || !dest || !noiseBuf) return;
    const src = ac.createBufferSource();
    src.buffer = noiseBuf;
    src.loop = true;
    const f = ac.createBiquadFilter();
    f.type = type || "bandpass";
    f.Q.value = q || 1;
    f.frequency.setValueAtTime(Math.max(20, f0), t0);
    if (f1) f.frequency.exponentialRampToValueAtTime(Math.max(20, f1), t0 + dur);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0);
    g.gain.linearRampToValueAtTime(Math.max(0.0002, vol), t0 + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(f);
    f.connect(g);
    g.connect(dest);
    src.start(t0, Math.random() * 0.5);
    src.stop(t0 + dur + 0.05);
  }

  function pad(freq, t, dur, vol) {
    if (!ac) return;
    const o = ac.createOscillator();
    const o2 = ac.createOscillator();
    const f = ac.createBiquadFilter();
    const g = ac.createGain();
    o.type = "triangle";
    o.frequency.value = freq;
    o2.type = "sawtooth";
    o2.frequency.value = freq * 1.004;
    f.type = "lowpass";
    f.frequency.value = 680;
    f.Q.value = 0.6;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(vol, t + 0.5);
    g.gain.setValueAtTime(vol, t + Math.max(0.5, dur - 0.6));
    g.gain.linearRampToValueAtTime(0.0001, t + dur);
    o.connect(f);
    o2.connect(f);
    f.connect(g);
    g.connect(musicBus);
    o.start(t);
    o2.start(t);
    o.stop(t + dur + 0.05);
    o2.stop(t + dur + 0.05);
  }

  function kick(t) {
    if (!ac) return;
    const o = ac.createOscillator();
    const g = ac.createGain();
    o.type = "sine";
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(42, t + 0.13);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(0.4, t + 0.004);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.2);
    o.connect(g);
    g.connect(musicBus);
    o.start(t);
    o.stop(t + 0.22);
  }

  function scheduleStep(s, t) {
    const chord = CHORDS[Math.floor(s / 32) % CHORDS.length];
    const p = s % 32;

    // Basse (croches)
    if (p % 2 === 0) {
      const n = chord.bass + BASS_SEQ[(p / 2) % 8];
      note(musicBus, mtof(n), t, 0.24, "sawtooth", 0.09, { lp: 420 });
      note(musicBus, mtof(n), t, 0.22, "triangle", 0.09);
    }
    // Arpège (doubles-croches) avec écho
    const a = chord.notes[ARP[p % 16]] + 12;
    const av = p % 4 === 0 ? 0.05 : 0.034;
    note(musicBus, mtof(a), t, 0.13, "square", av, { lp: 2400 });
    note(delayIn, mtof(a), t, 0.13, "square", av * 0.55, { lp: 2000 });
    // Nappe au début de chaque accord
    if (p === 0) {
      for (let i = 0; i < 3; i++) pad(mtof(chord.notes[i]), t, 32 * STEP_DUR * 0.96, 0.026);
    }
    // Batterie
    if (p % 8 === 0) kick(t);
    if (p % 8 === 4) noise(musicBus, t, 0.14, 0.1, "bandpass", 1900, 1200, 0.8);
    if (p % 2 === 0) noise(musicBus, t, p % 8 === 6 ? 0.07 : 0.035, p % 4 === 2 ? 0.04 : 0.02, "highpass", 7200, 0, 0.7);
    if (p === 30) noise(musicBus, t, 0.11, 0.035, "highpass", 6500, 0, 0.7);
  }

  function tick() {
    if (!ac || ac.state !== "running") return;
    const now = ac.currentTime;
    if (nextStepTime < now - 0.05) nextStepTime = now + 0.05;
    while (nextStepTime < now + 0.14) {
      scheduleStep(step, nextStepTime);
      step++;
      nextStepTime += STEP_DUR;
    }
  }

  function applyVolumes() {
    if (!ac) return;
    const now = ac.currentTime;
    if (musicBus) musicBus.gain.setTargetAtTime((settings.music / 100) * 0.8, now, 0.03);
    if (sfxBus) sfxBus.gain.setTargetAtTime((settings.sfx / 100) * 0.9, now, 0.03);
  }

  // ---------- Démarrage (après le premier geste de l'utilisateur) ----------
  function unlock() {
    if (unlocked) {
      if (ac && ac.state === "suspended") ac.resume().catch(() => {});
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try {
      ac = new AC();
    } catch (e) {
      ac = null;
      return;
    }
    unlocked = true;

    const master = ac.createGain();
    master.gain.value = 0.9;
    const comp = ac.createDynamicsCompressor();
    comp.threshold.value = -16;
    comp.knee.value = 18;
    comp.ratio.value = 5;
    comp.attack.value = 0.004;
    comp.release.value = 0.18;
    master.connect(comp);
    comp.connect(ac.destination);

    musicBus = ac.createGain();
    musicBus.gain.value = 0;
    musicBus.connect(master);

    sfxBus = ac.createGain();
    sfxBus.gain.value = 0;
    sfxBus.connect(master);

    // Écho pour l'arpège
    const delay = ac.createDelay(1);
    delay.delayTime.value = STEP_DUR * 2;
    const fb = ac.createGain();
    fb.gain.value = 0.28;
    const dFilter = ac.createBiquadFilter();
    dFilter.type = "lowpass";
    dFilter.frequency.value = 1700;
    delayIn = ac.createGain();
    delayIn.connect(delay);
    delay.connect(dFilter);
    dFilter.connect(fb);
    fb.connect(delay);
    dFilter.connect(musicBus);

    // Bruit blanc d'une seconde pour la batterie et les effets
    noiseBuf = ac.createBuffer(1, Math.floor(ac.sampleRate * 1), ac.sampleRate);
    const data = noiseBuf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;

    applyVolumes();
    nextStepTime = ac.currentTime + 0.1;
    setInterval(tick, 25);
    if (ac.state === "suspended") ac.resume().catch(() => {});
    tick();
  }

  // ---------- Effets sonores ----------
  function sfx(name) {
    if (!ac || !sfxBus || ac.state !== "running" || settings.sfx <= 0) return;
    const now = ac.currentTime;
    const gap = MIN_GAP[name];
    if (gap && lastPlay[name] !== undefined && now - lastPlay[name] < gap) return;
    lastPlay[name] = now;
    const out = sfxBus;
    const t = now + 0.001;
    switch (name) {
      case "click":
        note(out, 660, t, 0.06, "sine", 0.14, { to: 880 });
        break;
      case "shoot":
        note(out, 760, t, 0.07, "triangle", 0.16, { to: 320 });
        note(out, 1500, t, 0.04, "square", 0.035, { to: 900, lp: 3000 });
        break;
      case "cannon":
        note(out, 520, t, 0.09, "square", 0.1, { to: 210, lp: 1600 });
        break;
      case "hit":
        noise(out, t, 0.035, 0.12, "highpass", 2200, 0, 0.7);
        break;
      case "kill":
        note(out, 430, t, 0.13, "triangle", 0.18, { to: 110 });
        noise(out, t, 0.06, 0.09, "bandpass", 1000, 500, 0.8);
        break;
      case "explode":
        noise(out, t, 0.3, 0.26, "lowpass", 1500, 140, 0.6);
        note(out, 140, t, 0.28, "sine", 0.3, { to: 38 });
        break;
      case "hurt":
        note(out, 250, t, 0.22, "sawtooth", 0.2, { to: 70, lp: 900 });
        noise(out, t, 0.12, 0.16, "lowpass", 700, 200, 0.6);
        break;
      case "levelup":
        [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
          note(out, f, t + i * 0.075, 0.24, "triangle", 0.17));
        break;
      case "upgrade":
        note(out, 587.33, t, 0.15, "triangle", 0.17);
        note(out, 880, t + 0.07, 0.22, "triangle", 0.17);
        break;
      case "coin":
        note(out, 1320, t, 0.08, "triangle", 0.13);
        note(out, 1760, t + 0.05, 0.14, "triangle", 0.12);
        break;
      case "boss":
        note(out, 55, t, 1.1, "sawtooth", 0.25, { lp: 420 });
        note(out, 82.4, t + 0.18, 1.0, "sawtooth", 0.18, { lp: 500 });
        note(out, 110, t + 0.36, 0.9, "square", 0.1, { lp: 600 });
        noise(out, t, 0.7, 0.14, "lowpass", 320, 90, 0.8);
        break;
      case "bossdown":
        noise(out, t, 0.9, 0.34, "lowpass", 1800, 90, 0.5);
        note(out, 120, t, 0.8, "sine", 0.38, { to: 30 });
        [392, 523.25, 659.25, 784].forEach((f, i) =>
          note(out, f, t + i * 0.09, 0.3, "triangle", 0.17));
        break;
      case "victory":
        [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((f, i) =>
          note(out, f, t + i * 0.11, 0.34, "triangle", 0.18));
        note(out, 261.63, t, 0.6, "sine", 0.16, { to: 523.25 });
        break;
      case "gameover":
        [392, 349.23, 293.66, 220, 164.81].forEach((f, i) =>
          note(out, f, t + i * 0.16, 0.42, "triangle", 0.18));
        break;
      // V2.0 : sons des nouvelles armes et des évolutions.
      case "flame":
        noise(out, t, 0.16, 0.13, "bandpass", 760, 240, 0.9);
        noise(out, t, 0.12, 0.05, "lowpass", 500, 180, 0.6);
        break;
      case "laser":
        note(out, 1750, t, 0.2, "sawtooth", 0.11, { to: 240, lp: 2800 });
        note(out, 2400, t, 0.06, "square", 0.05, { to: 900, lp: 3200 });
        noise(out, t, 0.08, 0.07, "highpass", 4200, 0, 0.8);
        break;
      case "missile":
        note(out, 240, t, 0.22, "sawtooth", 0.11, { to: 640, lp: 1500 });
        noise(out, t, 0.24, 0.1, "bandpass", 700, 1900, 0.8);
        break;
      case "chain":
        noise(out, t, 0.14, 0.15, "highpass", 3400, 0, 1.3);
        note(out, 1350, t, 0.08, "square", 0.09, { to: 420 });
        note(out, 2100, t + 0.03, 0.06, "triangle", 0.06, { to: 700 });
        break;
      case "shield":
        note(out, 660, t, 0.18, "sine", 0.14, { to: 1320 });
        note(out, 990, t + 0.05, 0.16, "triangle", 0.06);
        break;
      case "evolve":
        [587.33, 739.99, 880, 1174.66, 1479.98].forEach((f, i) =>
          note(out, f, t + i * 0.07, 0.32, "triangle", 0.16));
        noise(out, t, 0.5, 0.06, "highpass", 5200, 8000, 0.7);
        note(out, 146.83, t, 0.6, "sawtooth", 0.14, { lp: 600 });
        break;
      // V2.1 : ennemis et boss.
      case "fuse":
        note(out, 1180, t, 0.05, "square", 0.07, { to: 1500 });
        break;
      case "summon":
        note(out, 180, t, 0.38, "sawtooth", 0.14, { to: 420, lp: 900 });
        note(out, 620, t + 0.08, 0.3, "triangle", 0.08, { to: 930 });
        break;
      case "phase":
        note(out, 110, t, 0.7, "sawtooth", 0.2, { lp: 700 });
        [220, 330, 440, 660].forEach((f, i) =>
          note(out, f, t + i * 0.08, 0.28, "triangle", 0.12));
        noise(out, t, 0.45, 0.12, "lowpass", 1800, 300, 0.7);
        break;
      case "hazard":
        noise(out, t, 0.35, 0.16, "bandpass", 480, 160, 0.7);
        note(out, 120, t, 0.3, "sine", 0.14, { to: 60 });
        break;
      case "sap":
        note(out, 520, t, 0.2, "sawtooth", 0.1, { to: 140, lp: 900 });
        noise(out, t, 0.14, 0.08, "bandpass", 600, 200, 0.8);
        break;
      // V2.3 : soin ramassé et coup de foudre.
      case "heal":
        note(out, 523.25, t, 0.16, "sine", 0.12);
        note(out, 783.99, t + 0.07, 0.22, "triangle", 0.1);
        break;
      case "thunder":
        noise(out, t, 0.5, 0.2, "lowpass", 3200, 200, 0.6);
        noise(out, t + 0.04, 0.2, 0.11, "highpass", 3000, 1200, 0.7);
        note(out, 72, t, 0.38, "sawtooth", 0.15, { lp: 400, to: 45 });
        break;
      default:
        break;
    }
  }

  // ---------- Réglages ----------
  function getSettings() {
    return { music: settings.music, sfx: settings.sfx };
  }

  function setVolume(kind, percent) {
    const v = clampPct(percent);
    if (kind === "music") settings.music = v;
    else if (kind === "sfx") settings.sfx = v;
    else return;
    save();
    applyVolumes();
  }

  // Le contexte audio ne peut démarrer qu'après un geste : on l'écoute partout.
  window.addEventListener("pointerdown", () => unlock(), { capture: true, passive: true });
  window.addEventListener("keydown", () => unlock(), { capture: true });
  document.addEventListener("visibilitychange", () => {
    if (!ac) return;
    if (document.hidden) ac.suspend().catch(() => {});
    else ac.resume().catch(() => {});
  });

  window.NeonAudio = { getSettings, setVolume, unlock, sfx };
})();
