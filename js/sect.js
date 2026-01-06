// ======================= SECT SYSTEM =======================
// Sect facilities, ranks, missions, and disciples

function renderSectDashboard() {
    elements.tabContent.innerHTML = `
        <div class="sect-container">
            <header class="sect-header">
                <h3>Sect Rank: ${SECT_RANKS[state.sectRank].name}</h3>
                <p>SCP: ${Math.floor(state.scp)}</p>
                <button onclick="promoteRank()" ${canPromote() ? '' : 'disabled'}>Promote</button>
            </header>
            
            <div class="sect-facilities">
                <div class="facility-card" onclick="renderScriptPavilion()">
                    <h4>Script Pavilion (Lv.${state.sectFacilities.scriptPavilion.level})</h4>
                    <p>Comprehend Skills</p>
                </div>
                <div class="facility-card" onclick="renderHerbGarden()">
                    <h4>Herb Garden (Lv.${state.sectFacilities.herbGarden.level})</h4>
                    <p>Auto-Farming</p>
                </div>
                <div class="facility-card" onclick="renderMissionHall()">
                    <h4>Mission Hall (Lv.${state.sectFacilities.missionHall.level})</h4>
                    <p>Bounties & NPC Missions</p>
                </div>
                <div class="facility-card" onclick="renderJuniorDisciples()">
                    <h4>Junior Disciples (${state.disciples.length})</h4>
                    <p>Management & Aura Buffs</p>
                </div>
            </div>

            ${state.isSectLeader ? `
                <div class="ancestor-panel">
                    <h3>Ancestor Controls</h3>
                    <p>Spirit Vein Level: ${state.spiritVeinLevel}</p>
                    <button onclick="upgradeSpiritVein()">Upgrade Veins (${state.spiritVeinLevel * 50000} Qi)</button>
                </div>
            ` : ''}
        </div>
    `;
}

function canPromote() {
    if (state.sectRank >= SECT_RANKS.length - 1) return false;
    const next = SECT_RANKS[state.sectRank + 1];
    return state.realm.id >= next.realmReq && state.scp >= next.scpReq;
}

function promoteRank() {
    if (canPromote()) {
        state.sectRank++;
        if (state.sectRank === 4) state.isSectLeader = true;
        showNotification(`Promoted to ${SECT_RANKS[state.sectRank].name}!`);
        renderSectDashboard();
    }
}

// Script Pavilion
function renderScriptPavilion() {
    elements.tabContent.innerHTML = `
        <div class="facility-view">
            <button class="back-btn" onclick="renderSectDashboard()">← Back</button>
            <h3>Script Pavilion</h3>
            <div class="comprehension-area">
                <p>Comprehension Progress: ${state.sectFacilities.scriptPavilion.progress.toFixed(1)}%</p>
                <div class="progress-container"><div class="progress-bar" style="width:${state.sectFacilities.scriptPavilion.progress}%"></div></div>
                <button onclick="startComprehension()">Dedicate Focus</button>
            </div>
        </div>
    `;
}

function startComprehension() {
    if (state.sectFacilities.scriptPavilion.progress >= 100) {
        state.sectFacilities.scriptPavilion.progress = 0;
        const randomTech = TECHNIQUES_DATA[Math.floor(Math.random() * TECHNIQUES_DATA.length)];
        if (!state.techniques.includes(randomTech.id)) {
            state.techniques.push(randomTech.id);
            showNotification(`Comprehended: ${randomTech.name}!`);
        } else {
            state.scp += 100;
            showNotification("Already known. Gained 100 SCP.");
        }
    } else {
        state.sectFacilities.scriptPavilion.progress += 5 + (state.stats.soulStrength / 10);
    }
    renderScriptPavilion();
}

// Herb Garden
function renderHerbGarden() {
    elements.tabContent.innerHTML = `
        <div class="facility-view">
            <button class="back-btn" onclick="renderSectDashboard()">← Back</button>
            <h3>Spirit Herb Garden</h3>
            <div class="garden-plots">
                ${state.sectFacilities.herbGarden.plants.length === 0 ? '<p>No herbs planted. Plant seeds from Exploration.</p>' : ''}
                <button onclick="plantSeed()">Plant Spirit Seed</button>
                <button onclick="harvestHerbs()">Harvest All</button>
            </div>
        </div>
    `;
}

function plantSeed() {
    if (hasItem('spirit_herbs')) {
        removeItemById('spirit_herbs', 1);
        state.sectFacilities.herbGarden.plants.push({ name: "Spirit Herb", time: Date.now() + 60000 });
        showNotification("Planted a Spirit Seed.");
        renderHerbGarden();
    } else {
        showNotification("No seeds available. Get Spirit Herbs from Exploration.");
    }
}

function harvestHerbs() {
    const now = Date.now();
    const ready = state.sectFacilities.herbGarden.plants.filter(p => now >= p.time);
    state.sectFacilities.herbGarden.plants = state.sectFacilities.herbGarden.plants.filter(p => now < p.time);

    ready.forEach(() => {
        addToInventory('refined_essence', 1);
        state.scp += 20;
    });

    if (ready.length > 0) showNotification(`Harvested ${ready.length} herbs!`);
    renderHerbGarden();
}

// Mission Hall
function renderMissionHall() {
    elements.tabContent.innerHTML = `
        <div class="facility-view">
            <button class="back-btn" onclick="renderSectDashboard()">← Back</button>
            <h3>Mission Hall</h3>
            <div class="mission-list" id="active-missions-list"></div>
            <hr>
            <h4>Available Bounties</h4>
            <div class="available-missions">
                <div class="mission-card">
                    <p>Spirit Mine Guarding (30s)</p>
                    <p>Reward: 100 SCP, 200 Qi</p>
                    <button onclick="startMission('Spirit Mine', 100, 200, 30)">Send Disciple</button>
                </div>
                <div class="mission-card">
                    <p>Herb Gathering (60s)</p>
                    <p>Reward: 250 SCP, 1 Spirit Herb</p>
                    <button onclick="startMission('Gathering', 250, 0, 60, 'Spirit Herb')">Send Disciple</button>
                </div>
            </div>
        </div>
    `;
    updateMissionDisplay();
}

function startMission(name, scp, qi, duration, item = null) {
    if (state.disciples.length === 0) {
        showNotification("No disciples available to send!");
        return;
    }
    const mission = {
        name, scp, qi, item,
        endTime: Date.now() + (duration * 1000)
    };
    state.sectFacilities.missionHall.activeMissions.push(mission);
    showNotification(`Disciples sent on ${name} mission.`);
    renderMissionHall();
}

function updateMissionDisplay() {
    const list = document.getElementById('active-missions-list');
    if (!list) return;

    const now = Date.now();
    const active = state.sectFacilities.missionHall.activeMissions;

    if (active.length === 0) {
        list.innerHTML = "<p>No active missions.</p>";
        return;
    }

    list.innerHTML = active.map((m, i) => {
        const remaining = Math.max(0, Math.ceil((m.endTime - now) / 1000));
        return `
            <div class="mission-status-card">
                <p>${m.name}: ${remaining > 0 ? remaining + 's remaining' : 'COMPLETED'}</p>
                ${remaining === 0 ? `<button onclick="claimMission(${i})">Claim Rewards</button>` : ''}
            </div>
        `;
    }).join('');
}

function claimMission(index) {
    const m = state.sectFacilities.missionHall.activeMissions[index];
    state.scp += m.scp;
    state.qi += m.qi;
    if (m.item) addToInventory('spirit_herbs', 1);
    state.sectFacilities.missionHall.activeMissions.splice(index, 1);
    showNotification(`Claimed rewards for ${m.name}!`);
    renderMissionHall();
}

function checkAutoHarvest() {
    if (state.sectRank >= 3) {
        const now = Date.now();
        const readyCount = state.sectFacilities.herbGarden.plants.filter(p => now >= p.time).length;
        if (readyCount > 0) {
            harvestHerbs();
            showNotification(`Disciples auto-harvested ${readyCount} herbs.`);
        }
    }
}

// Junior Disciples
function renderJuniorDisciples() {
    elements.tabContent.innerHTML = `
        <div class="facility-view">
            <button class="back-btn" onclick="renderSectDashboard()">← Back</button>
            <h3>Junior Disciples</h3>
            <button onclick="recruitDisciple()">Hold Grand Trial (1000 SCP)</button>
            <div class="disciple-list">
                ${state.disciples.map(d => `
                    <div class="artifact-card">
                        <p>${d.name} (${d.type})</p>
                        <p>Potential: ${d.rootBone}</p>
                    </div>
                `).join('')}
            </div>
        </div>
    `;
}

function recruitDisciple() {
    if (state.scp >= 1000) {
        state.scp -= 1000;
        const types = ["Fire Arts", "Sword Intent", "Alchemist"];
        const d = {
            name: "Disciple " + (state.disciples.length + 1),
            type: types[Math.floor(Math.random() * types.length)],
            rootBone: Math.floor(Math.random() * 100)
        };
        state.disciples.push(d);
        state.stats.attack += 5;
        showNotification(`Recruited ${d.name}! Aura Buff applied.`);
        renderJuniorDisciples();
    }
}

function upgradeSpiritVein() {
    const cost = state.spiritVeinLevel * 50000;
    if (state.qi >= cost) {
        state.qi -= cost;
        state.spiritVeinLevel++;
        state.qiPerSec += 10;
        showNotification("Spirit Veins upgraded! Passive Qi increased.");
        renderSectDashboard();
    }
}

function triggerSectSiege() {
    showNotification("DEMONIC SIEGE! Defend the gate!");
    if (state.stats.attack + state.stats.defense > 100) {
        state.scp += 500;
        showNotification("Siege repelled! Gained 500 SCP.");
    } else {
        state.scp = Math.max(0, state.scp - 200);
        showNotification("The Sect suffered losses. Lost 200 SCP.");
    }
}
