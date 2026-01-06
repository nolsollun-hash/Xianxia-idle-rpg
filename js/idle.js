// ======================= IDLE MODE SYSTEM =======================
// Cultivation focus modes and adventure log

function setIdleMode(mode) {
    const previousMode = state.idleMode;
    state.idleMode = mode;
    state.lastIdleModeSwitch = Date.now();

    // Clear Heart Demons when switching away from Closed-Door Cultivation
    if (previousMode === 'cultivation' && mode !== 'cultivation') {
        if (state.heartDemonStacks > 0) {
            showNotification(`Heart Demons cleared. Your mind is at peace.`);
        }
        state.heartDemonStacks = 0;
    }

    // Mode-specific notifications
    const modeNames = {
        cultivation: 'Closed-Door Cultivation',
        adventure: 'World Travel',
        refinement: 'Divine Refinement'
    };

    showNotification(`Switched to ${modeNames[mode] || mode} mode.`);
    addAdventureLogEntry(`Mode changed to ${modeNames[mode]}.`);
    renderHomeTab();
}

// ======================= ADVENTURE LOG FUNCTIONS =======================

function addAdventureLogEntry(message) {
    const now = new Date();
    const timestamp = `${now.getHours().toString().padStart(2, '0')}:${now.getMinutes().toString().padStart(2, '0')}`;

    state.adventureLog.unshift({
        time: timestamp,
        msg: message
    });

    // Keep only last 20 entries
    if (state.adventureLog.length > 20) {
        state.adventureLog.pop();
    }

    updateAdventureLogUI();
}

function updateAdventureLogUI() {
    const logEl = document.getElementById('log-entries');
    if (!logEl) return;

    logEl.innerHTML = state.adventureLog.map(entry =>
        `<div class="log-entry"><span class="log-time">[${entry.time}]</span> ${entry.msg}</div>`
    ).join('');
}

function generateAdventureEvent() {
    const zones = ZONES_DATA.filter(z => state.realm.id >= z.realmReq);
    const currentZone = zones[Math.floor(Math.random() * zones.length)] || ZONES_DATA[0];

    const eventTypes = ['travel', 'loot', 'buff', 'flavor', 'gather'];
    const type = eventTypes[Math.floor(Math.random() * eventTypes.length)];

    let message = '';
    switch (type) {
        case 'travel':
            message = `Entered ${currentZone.name}.`;
            break;
        case 'loot':
            const loot = currentZone.resources[Math.floor(Math.random() * currentZone.resources.length)];
            const lootName = ITEMS_DB[loot]?.name || loot;
            message = `Spotted ${lootName} nearby.`;
            break;
        case 'buff':
            const levels = ['low', 'medium', 'high', 'exceptional'];
            const level = levels[Math.floor(Math.random() * levels.length)];
            const bonus = level === 'exceptional' ? 20 : level === 'high' ? 10 : level === 'medium' ? 5 : 0;
            message = `Level of Spirit Qi in the area is ${level}. Qi Gain +${bonus}%.`;
            break;
        case 'flavor':
            const flavors = [
                "The wind carries whispers of ancient secrets.",
                "Distant thunder rumbles across the mountains.",
                "A gentle breeze brings the scent of spirit herbs.",
                "The stars seem to align in an auspicious pattern.",
                "You sense the dao resonating in nature around you."
            ];
            message = flavors[Math.floor(Math.random() * flavors.length)];
            break;
        case 'gather':
            message = "Spiritual herbs are abundant in this area.";
            break;
    }

    addAdventureLogEntry(message);
}

// ======================= BREAKTHROUGH CHANCE =======================
function getBreakthroughChance() {
    const baseChance = 100;
    const heartDemonPenalty = state.heartDemonStacks * 5;
    return Math.max(0, baseChance - heartDemonPenalty);
}
