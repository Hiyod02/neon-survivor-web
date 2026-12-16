#!/usr/bin/env python3
"""Construit debug.html + game-debug.js (copie de index.html/game.js avec un crochet window.__neon).

Usage : python3 tests/build_debug.py
Les deux fichiers produits a la racine sont temporaires et ne font pas partie du ZIP.
"""
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

HOOK = r'''
  // ===================== CROCHET DE TEST (temporaire, hors production) =====================
  window.__neon = {
    get state() { return state; }, set state(v) { state = v; },
    get game() { return game; },
    get fx() { return fx; }, set fx(v) { fx = v; },
    get meta() { return meta; }, set meta(v) { meta = v; },
    get metaDirty() { return metaDirty; }, set metaDirty(v) { metaDirty = v; },
    get wallet() { return wallet; }, set wallet(v) { wallet = v; },
    get ownedSkins() { return ownedSkins; },
    get equippedSkin() { return equippedSkin; }, set equippedSkin(v) { equippedSkin = v; },
    get discovered() { return discovered; },
    get tutorial() { return tutorial; }, set tutorial(v) { tutorial = v; },
    get comfort() { return comfort; },
    get gfxQuality() { return gfxQuality; },
    get savedRun() { return savedRun; }, set savedRun(v) { savedRun = v; },
    get best() { return best; }, set best(v) { best = v; },
    get bestLevel() { return bestLevel; }, set bestLevel(v) { bestLevel = v; },
    get touchMode() { return touchMode; }, set touchMode(v) { touchMode = v; },
    get keys() { return keys; },
    get joy() { return joy; },
    get metaTab() { return metaTab; },
    get levelupAt() { return levelupAt; }, set levelupAt(v) { levelupAt = v; },
    get DPR() { return DPR; },
    get particleCap() { return particleCap; },
    get ambientOn() { return ambientOn; },
    get bulletGlowOn() { return bulletGlowOn; },
    get mmEvery() { return mmEvery; },
    get qualityIdx() { return qualityIdx; }, set qualityIdx(v) { qualityIdx = v; },
    get perfGood() { return perfGood; }, set perfGood(v) { perfGood = v; },
    get W() { return W; }, get H() { return H; },
    get viewScale() { return viewScale; },
    consts: { MAX_ENEMIES, MAX_PARTICLES, MAP_W, MAP_H, MAX_WEAPONS, MINI_BOSS_LEVEL, BIG_BOSS_LEVEL, TAU, QUALITY_LEVELS },
    NM: window.NeonMeta, World: window.NeonWorld, Biomes: window.NeonBiomes, SkinsMod: window.NeonSkins, AudioMod: window.NeonAudio,
    ENEMY_TYPES, BOSS_INFO, BOSS_PROFILES, WEAPONS, UPGRADES, SKINS, BESTIARY, RARITY_WEIGHT, EVENT_BASE, BONUS_TITLES,
    bossProfile, weaponCount, buildOffers, makePlayer, makeGame, pickOffers, resolveOffer, offerWeight,
    startNewGame, startGame, resumeRun, resetGame, saveRun, clearRun, readSavedRun, snapshotGame, restoreGame,
    saveCurrentRun, saveMeta, loadMeta, saveProgress, loadProgress, saveDiscovered, loadDiscovered,
    saveComfort, loadComfort, saveQuality, loadQuality, readStore, writeStore, dropStore, flushStoreNotices,
    loadBest, saveBest, loadBestLevel, noteBestLevel, tutorialDone, markTutorialDone, controlsSeen,
    applyMetaSync, checkMissions, metricFor, noteRunKill, noteBestLevel, grantWallet, addCoins, ensureDaily,
    buySkill, pickSkin, discover, gameOver, openVictory, continueFromVictory, finishZone, victoryFromGame,
    update, updatePlayer, updateWeapons, fireWeapon, updateFlamer, updateBullets, updateMissile, updateCannons,
    lineHit, arcPoints, damageEnemy, killEnemy, explodeEnemy, hurtPlayer, updateEnemies, updateEnemyBullets,
    updateHazards, updateBlasts, updatePickups, updateSpawning, updateTutorial, updateStorm, updateParticles,
    updateFloaters, updateRings, updateBeams, updateHud,
    spawnEnemy, spawnEnemyAt, spawnBoss, spawnHazard, spawnSplitter, spawnCoins, spawnHeal, spawnPoint,
    bossCastSpecial, bossPickAttack, bossAttackPool, hasLiveBoss, triggerEvent, triggerBiomeMechanic,
    pickEvent, pickSpawnType, spawnRate, enemyScale, rollElite, aliveCount, generateObstacles,
    pushOutOfObstacles, bulletObstacle, damageObstacle, destroyObstacle, aoeExplode, burst,
    nearestEnemy, applySap, rollDamage, dmgMulNow, rateMulNow, rangeMulNow, sapFactor,
    addXp, openLevelUp, renderLevelUp, chooseUpgrade, render, renderStats, renderMeta, renderShop,
    renderBestiary, updateMenuUi, renderOverDetail, renderMissions, renderSkillTree,
    setMetaTab, openMeta, closeMeta, openSettings, closeSettings, openHowto, closeHowto, openShop,
    closeShop, openBestiary, closeBestiary, setPause, quitRunToMenu, quitVictoryToMenu, returnToMenu,
    goToStart, startTutorialFromMenu, applyQuality, resize, drawMinimap, showBanner, showToast,
    showScreen, updatePlayButton, fmtTime, fmtNum, fmtMissionValue, weaponBarsHtml, pickRunTip,
    syncComfortUI, syncSettingsUI, updateTutorialUi, tutSetStep, finishTutorial, onCoinPickup, el, canvas,
  };
'''


def main():
    game = (ROOT / "game.js").read_text(encoding="utf-8")
    marker = "\n})();\n"
    idx = game.rfind(marker)
    if idx == -1:
        sys.exit("marqueur de fin introuvable dans game.js")
    debug = game[:idx] + HOOK + game[idx:]
    (ROOT / "game-debug.js").write_text(debug, encoding="utf-8")
    html = (ROOT / "index.html").read_text(encoding="utf-8")
    if '<script src="game.js"></script>' not in html:
        sys.exit("balise script game.js introuvable dans index.html")
    html = html.replace('<script src="game.js"></script>', '<script src="game-debug.js"></script>')
    (ROOT / "debug.html").write_text(html, encoding="utf-8")
    print("OK debug.html + game-debug.js")


if __name__ == "__main__":
    main()
