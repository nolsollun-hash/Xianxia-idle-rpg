// ======================= UI RENDERING =======================
// Tab rendering and content generation functions

// ======================= HOME TAB =======================
function renderHomeTab() {
    elements.tabContent.innerHTML = `
        <div class="home-container">
            <nav class="sub-nav">
                <button class="sub-nav-btn ${state.homeSubTab === 'spiritual' ? 'active' : ''}" onclick="switchHomeSubTab('spiritual')">🧘 Spiritual</button>
                <button class="sub-nav-btn ${state.homeSubTab === 'cultivation' ? 'active' : ''}" onclick="switchHomeSubTab('cultivation')">⚡ Cultivation</button>
                <button class="sub-nav-btn ${state.homeSubTab === 'techniques' ? 'active' : ''}" onclick="switchHomeSubTab('techniques')">📜 Techniques</button>
                <button class="sub-nav-btn ${state.homeSubTab === 'alchemy' ? 'active' : ''}" onclick="switchHomeSubTab('alchemy')">🔥 Alchemy</button>
                <button class="sub-nav-btn ${state.homeSubTab === 'crafting' ? 'active' : ''}" onclick="switchHomeSubTab('crafting')">⚒️ Crafting</button>
            </nav>
            <div class="sub-tab-content" id="home-sub-content"></div>
        </div>
    `;
    renderHomeSubContent();
}

function switchHomeSubTab(subTab) {
    state.homeSubTab = subTab;
    renderHomeSubContent();
}

function renderHomeSubContent() {
    const container = document.getElementById('home-sub-content');
    if (!container) return;

    document.querySelectorAll('.sub-nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.textContent.toLowerCase().includes(state.homeSubTab));
    });

    switch (state.homeSubTab) {
        case 'spiritual': container.innerHTML = getSpiritualContent(); break;
        case 'cultivation': container.innerHTML = getCultivationContent(); break;
        case 'techniques': container.innerHTML = getTechniquesContent(); break;
        case 'alchemy': container.innerHTML = getAlchemyContent(); break;
        case 'crafting': container.innerHTML = getCraftingContent(); break;
    }
}

function getCultivationContent() {
    const currentRealm = REALM_DATA[state.realm.id];
    const qiToNext = calculateNextQi();
    const progress = (state.qi / qiToNext) * 100;

    return `
        <div class="cultivation-panel">
            <h3>⚡ Cultivation Progress</h3>
            <p class="realm-info">${state.realm.name} - Stage ${state.realm.stage}/${state.realm.maxStage}</p>
            <div class="progress-container">
                <div class="progress-bar qi-fill" style="width: ${Math.min(100, progress)}%"></div>
            </div>
            <p class="qi-info">${Math.floor(state.qi).toLocaleString()} / ${qiToNext.toLocaleString()} Qi</p>
            <button class="breakthrough-btn" onclick="handleBreakthrough()" ${state.qi >= qiToNext ? '' : 'disabled'}>
                Attempt Breakthrough
            </button>
            ${state.heartDemonStacks > 0 ? `<p class="heart-demon-warning">⚠️ Heart Demons: -${state.heartDemonStacks * 5}% success rate</p>` : ''}
        </div>
    `;
}

function getSpiritualContent() {
    return `
        <div class="spiritual-panel">
            <!-- Character Stats -->
            <section class="char-stats">
                <h3>📊 Character Stats</h3>
                <div class="stats-grid">
                    <div class="stat-item"><span class="stat-label">Attack</span><span class="stat-value">${state.stats.attack}</span></div>
                    <div class="stat-item"><span class="stat-label">Defense</span><span class="stat-value">${state.stats.defense}</span></div>
                    <div class="stat-item"><span class="stat-label">Soul Strength</span><span class="stat-value">${state.stats.soulStrength}</span></div>
                    <div class="stat-item"><span class="stat-label">Root Bone</span><span class="stat-value">${state.stats.rootBone}</span></div>
                    <div class="stat-item"><span class="stat-label">Physique</span><span class="stat-value">${state.physique}</span></div>
                    <div class="stat-item"><span class="stat-label">Comprehension</span><span class="stat-value">${state.comprehension}</span></div>
                    <div class="stat-item"><span class="stat-label">Luck</span><span class="stat-value">${state.luck}</span></div>
                    <div class="stat-item"><span class="stat-label">Karma</span><span class="stat-value ${state.karma < 0 ? 'karma-bad' : ''}">${state.karma}</span></div>
                </div>
            </section>
            
            <!-- Pill Toxicity -->
            <section class="toxicity-section">
                <h3>☠️ Pill Toxicity</h3>
                <div class="toxicity-bar-container">
                    <div class="toxicity-bar" style="width: ${(state.pillToxicity / state.maxPillToxicity) * 100}%"></div>
                </div>
                <p class="toxicity-text">${Math.floor(state.pillToxicity)} / ${state.maxPillToxicity}</p>
            </section>
            
            <!-- Elemental Affinities -->
            <section class="elements-section">
                <h3>🔮 Elemental Affinities</h3>
                <div class="elements-grid">
                    <div class="element-bar">
                        <span class="elem-icon">⚙️</span>
                        <span class="elem-name">Metal</span>
                        <div class="elem-progress"><div class="elem-fill metal" style="width: ${state.elements.metal}%"></div></div>
                        <span class="elem-value">${state.elements.metal}%</span>
                    </div>
                    <div class="element-bar">
                        <span class="elem-icon">🌿</span>
                        <span class="elem-name">Wood</span>
                        <div class="elem-progress"><div class="elem-fill wood" style="width: ${state.elements.wood}%"></div></div>
                        <span class="elem-value">${state.elements.wood}%</span>
                    </div>
                    <div class="element-bar">
                        <span class="elem-icon">💧</span>
                        <span class="elem-name">Water</span>
                        <div class="elem-progress"><div class="elem-fill water" style="width: ${state.elements.water}%"></div></div>
                        <span class="elem-value">${state.elements.water}%</span>
                    </div>
                    <div class="element-bar">
                        <span class="elem-icon">🔥</span>
                        <span class="elem-name">Fire</span>
                        <div class="elem-progress"><div class="elem-fill fire" style="width: ${state.elements.fire}%"></div></div>
                        <span class="elem-value">${state.elements.fire}%</span>
                    </div>
                    <div class="element-bar">
                        <span class="elem-icon">⛰️</span>
                        <span class="elem-name">Earth</span>
                        <div class="elem-progress"><div class="elem-fill earth" style="width: ${state.elements.earth}%"></div></div>
                        <span class="elem-value">${state.elements.earth}%</span>
                    </div>
                </div>
            </section>
            
            <!-- Karma / Heavenly Alignment -->
            <section class="karma-section">
                <h3>⚖️ Heavenly Alignment</h3>
                ${getKarmaDisplay()}
                ${state.qiDeviationActive ? `
                    <div class="qi-deviation-warning">
                        <h4>⚠️ QI DEVIATION ACTIVE</h4>
                        <p>Cultivation halted. Time remaining: ${Math.ceil((state.qiDeviationEndTime - Date.now()) / 60000)} minutes</p>
                    </div>
                ` : ''}
                ${state.karma < -50 ? `
                    <div class="repentance-section">
                        <h4>🙏 Repentance Options</h4>
                        <button class="wash-karma-btn" onclick="washKarma(10)">Donate 100 Stones (+10 Karma)</button>
                        <button class="wash-karma-btn" onclick="washKarma(50)">Donate 500 Stones (+50 Karma)</button>
                    </div>
                ` : ''}
                ${state.karma <= -200 ? `
                    <div class="blood-arts-section">
                        <h4>🩸 Blood Arts (Forbidden)</h4>
                        ${Object.entries(BLOOD_ARTS).map(([id, art]) => `
                            <div class="blood-art-card">
                                <div class="blood-art-info">
                                    <strong>${art.name}</strong>
                                    <p>${art.desc}</p>
                                    <span class="blood-art-cost">Requires: ${art.cost} Karma, ${art.karmaCost} Karma Cost</span>
                                </div>
                                <button class="learn-blood-art-btn" 
                                    onclick="learnBloodArt('${id}')"
                                    ${state.karma <= art.cost ? '' : 'disabled'}>
                                    Learn
                                </button>
                            </div>
                        `).join('')}
                    </div>
                ` : ''}
                ${state.kickedFromSect && !state.hasRogueSect ? `
                    <div class="rogue-sect-option">
                        <h4>🏴 Forge Your Own Path</h4>
                        <p>Found a Rogue Demonic Sect (5000 Spirit Stones)</p>
                        <button class="rogue-sect-btn" onclick="createRogueSect()">Establish Rogue Sect</button>
                    </div>
                ` : ''}
            </section>
            
            <!-- Life-Bound Artifact -->
            <section class="lifebound-section">
                <h3>⚔️ Life-Bound Artifact</h3>
                ${getLifeBoundArtifactDisplay()}
            </section>
            
            <!-- Idle State Toggles -->
            <section class="idle-section">
                <h3>🎯 Cultivation Focus</h3>
                <div class="idle-toggles">
                    <button class="idle-btn cultivation ${state.idleMode === 'cultivation' ? 'active' : ''}" onclick="setIdleMode('cultivation')">
                        <span class="idle-icon">🧘</span>
                        <span class="idle-name">Closed-Door Cultivation</span>
                        <span class="idle-desc">+200% Qi Gain, No Loot</span>
                        <span class="idle-warning">${state.idleMode === 'cultivation' && state.heartDemonStacks > 0 ? `⚠️ Heart Demons: ${state.heartDemonStacks} (-${state.heartDemonStacks * 5}% Breakthrough)` : ''}</span>
                    </button>
                    <button class="idle-btn adventure ${state.idleMode === 'adventure' ? 'active' : ''}" onclick="setIdleMode('adventure')">
                        <span class="idle-icon">🗺️</span>
                        <span class="idle-name">World Travel</span>
                        <span class="idle-desc">Standard Qi, Full Loot, Events</span>
                        <span class="idle-info">Cloudy Qi: ${Math.floor(state.cloudyQi)}</span>
                    </button>
                    <button class="idle-btn refinement ${state.idleMode === 'refinement' ? 'active' : ''}" onclick="setIdleMode('refinement')">
                        <span class="idle-icon">💆</span>
                        <span class="idle-name">Divine Refinement</span>
                        <span class="idle-desc">5x Toxicity Decay, Auto-Repair</span>
                        <span class="idle-info">Pure Qi: ${Math.floor(state.pureQi)} (+${(state.pureQi / 10).toFixed(1)}% stat bonus)</span>
                    </button>
                </div>
            </section>
        </div>
    `;
}

function getTechniquesContent() {
    let techCards = '';
    TECHNIQUES_DATA.forEach(tech => {
        const isUnlocked = state.techniques.includes(tech.id);
        const canAfford = state.qi >= tech.cost;
        techCards += `
            <div class="tech-card ${isUnlocked ? 'unlocked' : ''}">
                <div class="tech-info">
                    <h4>${tech.name}</h4>
                    <p>${tech.desc}</p>
                    <p class="cost">${isUnlocked ? 'Mastered' : `Cost: ${tech.cost} Qi`}</p>
                </div>
                <button class="unlock-btn" ${isUnlocked || !canAfford ? 'disabled' : ''} onclick="unlockTechnique('${tech.id}')">
                    ${isUnlocked ? 'Owned' : 'Learn'}
                </button>
            </div>
        `;
    });

    return `
        <div class="techniques-panel">
            <h3>📜 Techniques</h3>
            <div class="tech-grid">${techCards}</div>
        </div>
    `;
}

function unlockTechnique(id) {
    const tech = TECHNIQUES_DATA.find(t => t.id === id);
    if (tech && state.qi >= tech.cost && !state.techniques.includes(id)) {
        state.qi -= tech.cost;
        state.techniques.push(id);
        if (tech.qiRateMult) state.qiPerSec *= tech.qiRateMult;
        if (tech.defMult) state.stats.defense = Math.floor(state.stats.defense * tech.defMult);
        if (tech.atkMult) state.stats.attack = Math.floor(state.stats.attack * tech.atkMult);
        showNotification(`Mastered ${tech.name}!`);
        renderHomeTab();
    }
}

// ======================= WORLD TAB =======================
function renderWorldTab() {
    elements.tabContent.innerHTML = `
        <div class="world-container">
            <nav class="sub-nav">
                <button class="sub-nav-btn ${state.worldSubTab === 'gathering' ? 'active' : ''}" onclick="switchWorldSubTab('gathering')">🌿 Gathering</button>
                <button class="sub-nav-btn ${state.worldSubTab === 'combat' ? 'active' : ''}" onclick="switchWorldSubTab('combat')">⚔️ Combat</button>
            </nav>
            <div class="sub-tab-content" id="world-sub-content"></div>
        </div>
    `;
    renderWorldSubContent();
}

function switchWorldSubTab(subTab) {
    state.worldSubTab = subTab;
    renderWorldSubContent();
}

function renderWorldSubContent() {
    const container = document.getElementById('world-sub-content');
    if (!container) return;

    document.querySelectorAll('.sub-nav-btn').forEach(btn => {
        btn.classList.toggle('active', btn.textContent.toLowerCase().includes(state.worldSubTab));
    });

    switch (state.worldSubTab) {
        case 'gathering': container.innerHTML = getGatheringContent(); break;
        case 'combat': container.innerHTML = getCombatContent(); setupCombatListeners(); break;
    }
}

function getGatheringContent() {
    let zoneCards = '';
    ZONES_DATA.forEach(zone => {
        const unlocked = state.realm.id >= zone.realmReq;
        zoneCards += `
            <div class="zone-card ${unlocked ? '' : 'locked'}">
                <h4>${zone.name}</h4>
                <p>Resources: ${zone.resources.map(r => ITEMS_DB[r]?.name || r).join(', ')}</p>
                <p>Danger: ${zone.danger}%</p>
                ${zone.realmReq > 0 ? `<p class="req">Requires: ${REALM_DATA[zone.realmReq].name}</p>` : ''}
                <button onclick="startExploration('${zone.name}')" ${unlocked ? '' : 'disabled'}>Explore</button>
            </div>
        `;
    });

    return `
        <div class="gathering-panel">
            <h3>🌿 Exploration Zones</h3>
            <div class="zones-grid">${zoneCards}</div>
            ${state.secretGrottoAvailable ? `
                <div class="secret-grotto">
                    <h4>🕳️ Secret Grotto Discovered!</h4>
                    <button onclick="enterSecretGrotto()">Enter the Unknown</button>
                </div>
            ` : ''}
        </div>
    `;
}

function startExploration(zoneName) {
    const zone = ZONES_DATA.find(z => z.name === zoneName);
    if (!zone) return;

    if (Math.random() < zone.danger / 100) {
        showNotification(`Encountered danger in ${zoneName}! Barely escaped.`);
        return;
    }

    const resource = zone.resources[Math.floor(Math.random() * zone.resources.length)];
    const qty = 1 + Math.floor(Math.random() * 3);
    addToInventory(resource, qty);
    showNotification(`Gathered ${ITEMS_DB[resource]?.name || resource} x${qty}!`);
    addAdventureLogEntry(`Explored ${zoneName}, found ${ITEMS_DB[resource]?.name || resource} x${qty}.`);
}

function enterSecretGrotto() {
    state.secretGrottoAvailable = false;

    // Random rewards
    const rewards = [
        { id: 'monster_core', qty: 5, msg: "Found a cache of monster cores!" },
        { id: 'marrow_pill', qty: 1, msg: "Discovered a hidden alchemy cache!" },
        { id: 'dragon_scale', qty: 1, msg: "Found the scales of an ancient dragon!" }
    ];

    const reward = rewards[Math.floor(Math.random() * rewards.length)];
    addToInventory(reward.id, reward.qty);
    showNotification(`🕳️ ${reward.msg}`);
    addAdventureLogEntry(`Explored Secret Grotto: ${reward.msg}`);
    renderWorldTab();
}

// ======================= CULTIVATION FUNCTIONS =======================
function calculateNextQi() {
    const realm = REALM_DATA[state.realm.id];
    return realm.baseQi * Math.pow(realm.multiplier, state.realm.stage);
}

function handleBreakthrough() {
    const qiNeeded = calculateNextQi();
    if (state.qi >= qiNeeded) {
        triggerTribulation();
    }
}

function triggerTribulation() {
    const chance = getBreakthroughChance();
    const karmaModifier = getKarmaBreakthroughModifier();
    const finalChance = Math.max(0, Math.min(100, chance + karmaModifier.chance));

    showNotification(`⚡ Heavenly Tribulation descends! (${finalChance}% success)`);

    // Karma-based tribulation visual
    const lightningColor = state.karma >= 50 ? 'golden' : state.karma <= -50 ? 'violet' : 'normal';

    elements.tabContent.innerHTML = `
        <div class="tribulation-screen ${lightningColor}">
            <h2>⚡ Heavenly Tribulation ⚡</h2>
            <p>${karmaModifier.message}</p>
            <p>Success Chance: ${finalChance}%</p>
            ${state.karma <= -50 ? `<p class="tribulation-damage-warning">⚠️ Tribulation Damage: ${(karmaModifier.damage * 100).toFixed(0)}%</p>` : ''}
            ${state.karma >= 250 ? `<p class="tribulation-blessing">✨ The Heavens bless your breakthrough</p>` : ''}
            <div class="tribulation-actions">
                <button onclick="resistTribulation()">Resist the Lightning</button>
                <button onclick="failTribulation()">Retreat (Lose Progress)</button>
            </div>
        </div>
    `;
}

function resistTribulation() {
    const chance = getBreakthroughChance();
    const karmaModifier = getKarmaBreakthroughModifier();
    const finalChance = Math.max(0, Math.min(100, chance + karmaModifier.chance));

    // Apply tribulation damage (karma-based)
    const damage = state.combat.maxHp * 0.2 * karmaModifier.damage;
    state.combat.hp = Math.max(10, state.combat.hp - damage);

    if (Math.random() * 100 < finalChance) {
        // Success - demonic cultivators get bonus stats
        completeBreakthrough(karmaModifier.statBonus);
    } else {
        state.qi *= 0.5;
        showNotification("Tribulation failed! Lost half your Qi.");
        renderHomeTab();
    }
}

function failTribulation() {
    state.qi *= 0.7;
    renderHomeTab();
}

function completeBreakthrough(statBonus = 1.0) {
    state.qi = 0;
    state.realm.stage++;

    if (state.realm.stage > state.realm.maxStage) {
        state.realm.stage = 1;
        state.realm.id++;
        if (state.realm.id < REALM_DATA.length) {
            state.realm.name = REALM_DATA[state.realm.id].name;
        }
        // Apply karma-based stat bonus
        const baseHpGain = Math.floor(50 * statBonus);
        const baseAtkGain = Math.floor(5 * statBonus);
        const baseDefGain = Math.floor(5 * statBonus);

        state.combat.maxHp += baseHpGain;
        state.combat.hp = state.combat.maxHp;
        state.stats.attack += baseAtkGain;
        state.stats.defense += baseDefGain;

        // Karma effects on breakthrough
        if (state.karma <= -250) {
            showNotification(`🌟 Advanced to ${state.realm.name} Realm! (Demonic Power Surge: +${baseAtkGain} ATK, +${baseDefGain} DEF)`);
        } else {
            showNotification(`🌟 Advanced to ${state.realm.name} Realm!`);
        }
        addAdventureLogEntry(`Breakthrough! Advanced to ${state.realm.name} Realm!`);
    } else {
        showNotification(`Reached ${state.realm.name} Stage ${state.realm.stage}!`);
    }

    renderHomeTab();
}

// Blood Arts learning
function learnBloodArt(artId) {
    const art = BLOOD_ARTS[artId];
    if (state.karma <= art.cost) {
        modifyKarma(-art.karmaCost, `Learned ${art.name}`);
        if (!state.techniques.includes(artId)) {
            state.techniques.push(artId);
        }
        showNotification(`🩸 Learned forbidden technique: ${art.name}!`);
        renderHomeTab();
    }
}
