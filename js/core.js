// ======================= CORE GAME FUNCTIONALITY =======================
// Game loop, initialization, UI updates, and utility functions

// DOM Element References
let elements = {};

// Initialize Game
function init() {
    cacheElements();
    setupEventListeners();
    giveStarterItems();
    loadTab('home');
    gameLoop();
}

function cacheElements() {
    elements = {
        realm: document.getElementById('player-realm'),
        stage: document.getElementById('player-stage'),
        tabContent: document.getElementById('tab-content'),
        navBtns: document.querySelectorAll('.nav-btn'),
        qiProgress: null
    };
}

function setupEventListeners() {
    elements.navBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            elements.navBtns.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            loadTab(btn.dataset.tab);
        });
    });
}

// Core Game Loop
function gameLoop() {
    const now = Date.now();
    const dt = (now - state.lastUpdate) / 1000;
    state.lastUpdate = now;

    // Enhanced Idle Mode Multipliers
    const idleMultipliers = {
        cultivation: { qi: 3.0, loot: 0, toxDecay: 0.5, cloudyQiGen: 0, repair: 0 },
        adventure: { qi: 1.0, loot: 1.0, toxDecay: 0.2, cloudyQiGen: 0.5, repair: 0 },
        refinement: { qi: 0.3, loot: 0, toxDecay: 5.0, cloudyQiGen: 0, repair: 1 }
    };
    const mult = idleMultipliers[state.idleMode] || idleMultipliers.cultivation;

    // === CLOSED-DOOR CULTIVATION MODE ===
    if (state.idleMode === 'cultivation') {
        const timeSinceSwitch = (now - state.lastIdleModeSwitch) / 1000;
        const newStacks = Math.floor(timeSinceSwitch / 600);
        if (newStacks > state.heartDemonStacks) {
            state.heartDemonStacks = newStacks;
            if (state.heartDemonStacks > 0) {
                addAdventureLogEntry(`⚠️ Heart Demon manifests... Breakthrough chance -${state.heartDemonStacks * 5}%`);
            }
        }
    }

    // === WORLD TRAVEL MODE ===
    if (state.idleMode === 'adventure') {
        state.cloudyQi += mult.cloudyQiGen * dt;

        if (Math.random() < 0.02 * dt) {
            generateAdventureEvent();
        }

        if (!state.secretGrottoAvailable && Math.random() < 0.0005 * dt * state.luck) {
            state.secretGrottoAvailable = true;
            addAdventureLogEntry("🕳️ A mysterious cave entrance appears nearby...");
            showNotification("🕳️ Secret Grotto discovered! Check World tab.");
        }
    }

    // === DIVINE REFINEMENT MODE ===
    if (state.idleMode === 'refinement') {
        if (state.cloudyQi > 0) {
            const refineAmount = Math.min(state.cloudyQi, 0.5 * dt);
            state.cloudyQi -= refineAmount;
            state.pureQi += refineAmount;
        }

        if (mult.repair > 0) {
            Object.keys(state.equipped).forEach(slot => {
                if (state.equipped[slot] && state.equipmentDurability[slot] !== undefined) {
                    state.equipmentDurability[slot] = Math.min(100, state.equipmentDurability[slot] + mult.repair * dt);
                }
            });
        }
    }

    // Qi Cultivation
    const rootBoneBonus = 1 + (state.stats.rootBone / 100);
    const pureQiBonus = 1 + (state.pureQi / 1000);
    const qiGain = state.qiPerSec * dt * mult.qi * rootBoneBonus * pureQiBonus;
    state.qi += qiGain;

    // Spirit Qi regen
    state.combat.qi = Math.min(state.combat.maxQi, state.combat.qi + (0.5 * state.spiritVeinLevel * dt));

    // HP regen when not in combat
    if (!state.combat.active) {
        state.combat.hp = Math.min(state.combat.maxHp, state.combat.hp + (1 * dt));
    }

    // Pill Toxicity decay
    if (state.pillToxicity > 0) {
        state.pillToxicity = Math.max(0, state.pillToxicity - (0.1 * mult.toxDecay * dt));
    }

    // Passive loot in adventure mode
    if (mult.loot > 0 && Math.random() < 0.002 * dt * state.luck / 10) {
        const lootTable = ['spirit_herbs', 'iron_ore', 'monster_core', 'refined_essence'];
        const item = lootTable[Math.floor(Math.random() * lootTable.length)];
        const qty = 1 + Math.floor(Math.random() * 3);
        addToInventory(item, qty);
        addAdventureLogEntry(`Found ${ITEMS_DB[item]?.name || item} x${qty}.`);
    }

    // Process passive systems
    processStallSales(dt);
    processNurturing(dt);
    processCombat(dt);

    // === KARMA SYSTEM INTEGRATION ===
    // Check Qi Deviation (blocks cultivation if active)
    if (state.qiDeviationActive && state.idleMode === 'cultivation') {
        if (checkQiDeviation()) {
            // Qi gain is halted during deviation
            state.qi -= qiGain; // Remove the Qi we just added
        }
    }

    // Apply karma modifiers to idle modes
    const karmaModifiers = getKarmaIdleModifiers();

    // Demonic Qi Deviation chance in cultivation mode
    if (state.idleMode === 'cultivation' && isDemonic()) {
        if (Math.random() < karmaModifiers.cultivation.deviationChance * dt) {
            triggerQiDeviation();
        }
        // Demonic Qi boost
        state.qi += qiGain * (karmaModifiers.cultivation.qiMult - 1);
    }

    // Karmic events in adventure mode
    if (state.idleMode === 'adventure') {
        triggerKarmicEvent();

        // Righteous: Spirit Beast help chance
        if (isRighteous() && Math.random() < karmaModifiers.adventure.spiritBeastChance * dt) {
            addAdventureLogEntry("🦊 A friendly Spirit Beast assists you!");
            addToInventory('monster_core', 1);
        }

        // Demonic: Ambush by righteous cultivators
        if (isDemonic() && Math.random() < karmaModifiers.adventure.ambushChance * dt) {
            addAdventureLogEntry("⚔️ Righteous cultivators ambush you!");
            if (state.combat.hp > 50) {
                state.combat.hp -= 30;
                addToInventory('spirit_herbs', 2); // Loot if you survive
            }
        }

        checkWanderingMerchant();
    }

    // Divine Refinement karma effects
    if (state.idleMode === 'refinement') {
        // Righteous: Faster toxicity decay
        if (isRighteous() && state.pillToxicity > 0) {
            state.pillToxicity -= 0.05 * karmaModifiers.refinement.toxDecayMult * dt;
        }

        // Hall of Reflection karma gain
        if (isDemonic() && Math.random() < 0.001 * dt) {
            modifyKarma(1, "Meditation");
        }
    }

    // Check for Heavenly Sentinels
    checkHeavenlySentinels();

    updateUI();
    setTimeout(gameLoop, 100);
}

function cultivate(dt) {
    const gain = state.qiPerSec * dt;
    state.qi += gain;
}

// Update UI
function updateUI() {
    if (elements.realm) elements.realm.textContent = state.realm.name;
    if (elements.stage) elements.stage.textContent = state.realm.stage;

    const qiDisplay = document.getElementById('qi-display');
    const qiPerSecDisplay = document.getElementById('qi-per-sec');
    if (qiDisplay) qiDisplay.textContent = Math.floor(state.qi).toLocaleString();
    if (qiPerSecDisplay) {
        const mult = state.idleMode === 'cultivation' ? 3.0 : state.idleMode === 'refinement' ? 0.3 : 1.0;
        qiPerSecDisplay.textContent = (state.qiPerSec * mult).toFixed(1);
    }
}

// Tab Loading
function loadTab(tabId) {
    state.activeTab = tabId;
    switch (tabId) {
        case 'home': renderHomeTab(); break;
        case 'world': renderWorldTab(); break;
        case 'sect': renderSectDashboard(); break;
        case 'market': renderMarketTab(); break;
        default: renderHomeTab();
    }
}

// Notification System
function showNotification(msg) {
    const notif = document.createElement('div');
    notif.className = 'notification';
    notif.textContent = msg;
    document.body.appendChild(notif);
    setTimeout(() => notif.remove(), 3000);
}

// Visual effects
function spawnQiParticle() {
    const area = document.getElementById('meditation-area');
    if (!area) return;
    const p = document.createElement('div');
    p.className = 'qi-particle';
    p.style.left = Math.random() * 100 + '%';
    p.style.top = Math.random() * 100 + '%';
    p.style.animationDuration = (2 + Math.random()) + 's';
    area.appendChild(p);
    setTimeout(() => p.remove(), 3000);
}

setInterval(spawnQiParticle, 500);

// Initialize on DOM ready
document.addEventListener('DOMContentLoaded', init);
