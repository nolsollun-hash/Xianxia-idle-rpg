// ======================= KARMA SYSTEM =======================
// Heavenly Alignment: -1000 (Arch-Fiend) to +1000 (Immortal Saint)

// Karma thresholds and titles
const KARMA_TIERS = [
    { threshold: -1000, title: "Arch-Fiend", color: "#1a0000", auraClass: "karma-archfiend" },
    { threshold: -750, title: "Demon Lord", color: "#330000", auraClass: "karma-demon" },
    { threshold: -500, title: "Evil Cultivator", color: "#660000", auraClass: "karma-evil" },
    { threshold: -250, title: "Dark Cultivator", color: "#993333", auraClass: "karma-dark" },
    { threshold: -50, title: "Shadowed Soul", color: "#cc6666", auraClass: "karma-shadowed" },
    { threshold: 50, title: "Neutral", color: "#888888", auraClass: "karma-neutral" },
    { threshold: 250, title: "Righteous", color: "#66cc66", auraClass: "karma-righteous" },
    { threshold: 500, title: "Noble Cultivator", color: "#33aa33", auraClass: "karma-noble" },
    { threshold: 750, title: "Heavenly Sage", color: "#22dd88", auraClass: "karma-sage" },
    { threshold: 1000, title: "Immortal Saint", color: "#ffdd77", auraClass: "karma-saint" }
];

// Karmic events that can appear during World Travel
const KARMIC_EVENTS = [
    {
        id: "dying_elder",
        title: "A Dying Elder",
        description: "You find a dying Elder from a rival sect holding a Rare Jade Slip.",
        choices: [
            { text: "Save Him", karma: 50, reward: { item: 'spirit_herbs', qty: 5 }, message: "He gives you medicinal herbs and a blessing." },
            { text: "Kill and Rob", karma: -100, reward: { item: 'sword_intent', qty: 1 }, message: "You obtain the Jade Slip. His sect will remember this..." }
        ]
    },
    {
        id: "merchant_robbery",
        title: "Robbery in Progress",
        description: "Bandits are robbing a traveling merchant on the road.",
        choices: [
            { text: "Intervene and Save", karma: 40, reward: { spiritStones: 100 }, message: "The grateful merchant rewards you with Spirit Stones." },
            { text: "Help the Bandits", karma: -60, reward: { item: 'monster_core', qty: 3 }, message: "You split the loot with the bandits." },
            { text: "Walk Away", karma: -5, reward: null, message: "You pretend not to see anything." }
        ]
    },
    {
        id: "spirit_beast_cub",
        title: "Orphaned Spirit Beast",
        description: "You discover a wounded spirit beast cub, its mother slain by hunters.",
        choices: [
            { text: "Nurse it Back to Health", karma: 30, reward: { buff: 'spiritBeastCompanion' }, message: "The cub bonds with you, providing combat assistance." },
            { text: "Harvest its Core", karma: -80, reward: { item: 'monster_core', qty: 2 }, message: "You extract its nascent core. The heavens grow darker." }
        ]
    },
    {
        id: "forbidden_manual",
        title: "Forbidden Knowledge",
        description: "You discover a blood-stained manual radiating dark energy.",
        choices: [
            { text: "Destroy It", karma: 25, reward: { scp: 100 }, message: "You burn the evil scripture. The Sect commends your virtue." },
            { text: "Study the Blood Arts", karma: -150, reward: { technique: 'blood_palm' }, message: "Dark power flows through you... at a cost." }
        ]
    },
    {
        id: "beggar_cultivator",
        title: "Fallen Cultivator",
        description: "A crippled cultivator begs for Spirit Stones to buy medicine.",
        choices: [
            { text: "Give 50 Spirit Stones", karma: 20, reward: null, cost: { spiritStones: 50 }, message: "Blessings upon you, young cultivator." },
            { text: "Rob His Remaining Possessions", karma: -40, reward: { spiritStones: 20 }, message: "His curses follow you as you leave." },
            { text: "Ignore", karma: 0, reward: null, message: "You walk past without a word." }
        ]
    }
];

// Blood Arts (unlockable with negative karma)
const BLOOD_ARTS = {
    blood_palm: { name: "Blood Palm", cost: -200, karmaCost: 50, power: 80, hpCost: 0.1, desc: "Sacrifice 10% HP to deal massive damage" },
    soul_devour: { name: "Soul Devour", cost: -400, karmaCost: 100, power: 150, hpCost: 0.2, desc: "Absorb enemy soul for power" },
    demonic_transformation: { name: "Demonic Transformation", cost: -600, karmaCost: 200, statBoost: 0.5, duration: 60, desc: "+50% all stats for 60 seconds" }
};

// ======================= KARMA FUNCTIONS =======================

function modifyKarma(amount, reason = '') {
    const oldKarma = state.karma;
    state.karma = Math.max(-1000, Math.min(1000, state.karma + amount));

    // Update karma title
    updateKarmaTitle();

    // Track karmic debt if going more negative
    if (amount < 0) {
        state.karmicDebt += Math.abs(amount);
    }

    // Show notification
    const direction = amount > 0 ? '+' : '';
    const color = amount > 0 ? 'karma-gain' : 'karma-loss';
    showNotification(`${direction}${amount} Karma${reason ? ': ' + reason : ''}`);

    // Check for sect expulsion
    if (state.karma < -200 && !state.kickedFromSect && state.sectRank > 0) {
        triggerSectExpulsion();
    }

    // Check for Heavenly Sentinels
    if (state.karmicDebt > 500 && !state.heavenlySentinelTimer) {
        startHeavenlySentinelHunt();
    }

    addAdventureLogEntry(`Karma ${direction}${amount}${reason ? ' (' + reason + ')' : ''}`);
}

function updateKarmaTitle() {
    for (let i = KARMA_TIERS.length - 1; i >= 0; i--) {
        if (state.karma >= KARMA_TIERS[i].threshold) {
            state.karmaTitle = KARMA_TIERS[i].title;
            return;
        }
    }
    state.karmaTitle = KARMA_TIERS[0].title;
}

function getKarmaTier() {
    for (let i = KARMA_TIERS.length - 1; i >= 0; i--) {
        if (state.karma >= KARMA_TIERS[i].threshold) {
            return KARMA_TIERS[i];
        }
    }
    return KARMA_TIERS[0];
}

function isRighteous() {
    return state.karma >= 50;
}

function isDemonic() {
    return state.karma <= -50;
}

// ======================= KARMA EFFECTS ON BREAKTHROUGH =======================

function getKarmaBreakthroughModifier() {
    if (state.karma >= 250) {
        return { chance: 10, damage: 0.5, statBonus: 1.0, message: "The Heavens smile upon your virtue." };
    } else if (state.karma >= 50) {
        return { chance: 5, damage: 0.7, statBonus: 1.0, message: "The tribulation is mild." };
    } else if (state.karma >= -50) {
        return { chance: 0, damage: 1.0, statBonus: 1.0, message: "The tribulation is balanced." };
    } else if (state.karma >= -250) {
        return { chance: -10, damage: 1.5, statBonus: 1.15, message: "Violet lightning punishes your sins!" };
    } else {
        return { chance: -20, damage: 2.0, statBonus: 1.3, message: "The Heavens unleash their WRATH!" };
    }
}

// ======================= KARMA EFFECTS ON IDLE MODES =======================

function getKarmaIdleModifiers() {
    const karma = state.karma;

    if (karma >= 250) {
        // Righteous bonuses
        return {
            cultivation: { qiMult: 1.0, deviationChance: 0 },
            adventure: { spiritBeastChance: 0.1, ambushChance: 0 },
            refinement: { toxDecayMult: 1.5, mutatedPillChance: 0 }
        };
    } else if (karma <= -250) {
        // Demonic bonuses/penalties
        return {
            cultivation: { qiMult: 1.3, deviationChance: 0.001 },
            adventure: { spiritBeastChance: 0, ambushChance: 0.05 },
            refinement: { toxDecayMult: 0.8, mutatedPillChance: 0.2 }
        };
    } else {
        // Neutral
        return {
            cultivation: { qiMult: 1.0, deviationChance: 0 },
            adventure: { spiritBeastChance: 0.02, ambushChance: 0.01 },
            refinement: { toxDecayMult: 1.0, mutatedPillChance: 0.05 }
        };
    }
}

function checkQiDeviation() {
    if (state.qiDeviationActive) {
        if (Date.now() > state.qiDeviationEndTime) {
            state.qiDeviationActive = false;
            showNotification("Qi Deviation has ended. You can cultivate again.");
            addAdventureLogEntry("Qi Deviation subsided.");
        }
        return true;
    }
    return false;
}

function triggerQiDeviation() {
    state.qiDeviationActive = true;
    state.qiDeviationEndTime = Date.now() + (60 * 60 * 1000); // 1 hour
    showNotification("⚠️ QI DEVIATION! Cultivation halted for 1 hour.");
    addAdventureLogEntry("⚠️ Qi Deviation triggered! Progress halted.");
}

// ======================= KARMA EVENTS =======================

function triggerKarmicEvent() {
    if (Math.random() > 0.01) return; // 1% chance per call

    const event = KARMIC_EVENTS[Math.floor(Math.random() * KARMIC_EVENTS.length)];
    showKarmicEventModal(event);
}

function showKarmicEventModal(event) {
    const modal = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');

    let choicesHtml = event.choices.map((choice, idx) => {
        const karmaColor = choice.karma > 0 ? '#2ecc71' : choice.karma < 0 ? '#e74c3c' : '#888';
        const karmaText = choice.karma > 0 ? `+${choice.karma}` : choice.karma;
        return `
            <button class="karmic-choice" onclick="resolveKarmicEvent('${event.id}', ${idx})">
                <span class="choice-text">${choice.text}</span>
                <span class="choice-karma" style="color: ${karmaColor}">${karmaText} Karma</span>
            </button>
        `;
    }).join('');

    content.innerHTML = `
        <div class="karmic-event-modal">
            <h2>⚖️ ${event.title}</h2>
            <p class="event-desc">${event.description}</p>
            <div class="karmic-choices">${choicesHtml}</div>
        </div>
    `;

    modal.classList.remove('hidden');
}

function resolveKarmicEvent(eventId, choiceIdx) {
    const event = KARMIC_EVENTS.find(e => e.id === eventId);
    const choice = event.choices[choiceIdx];

    // Apply karma change
    modifyKarma(choice.karma, event.title);

    // Apply reward
    if (choice.reward) {
        if (choice.reward.item) {
            addToInventory(choice.reward.item, choice.reward.qty);
        }
        if (choice.reward.spiritStones) {
            state.spiritStones.low += choice.reward.spiritStones;
        }
        if (choice.reward.scp) {
            state.scp += choice.reward.scp;
        }
    }

    // Apply cost
    if (choice.cost) {
        if (choice.cost.spiritStones) {
            state.spiritStones.low -= choice.cost.spiritStones;
        }
    }

    hideModal();
    showNotification(choice.message);
}

// ======================= SECT EXPULSION =======================

function triggerSectExpulsion() {
    state.kickedFromSect = true;
    state.sectRank = 0;
    state.scp = Math.floor(state.scp * 0.5);

    showNotification("☠️ You have been EXPELLED from the Sect for your demonic actions!");
    addAdventureLogEntry("Expelled from Sect! Lost half of SCP.");
}

function canAccessSect() {
    if (state.kickedFromSect && !state.hasRogueSect) {
        return false;
    }
    return true;
}

function createRogueSect() {
    if (state.spiritStones.low >= 5000 && state.karma <= -200) {
        state.spiritStones.low -= 5000;
        state.hasRogueSect = true;
        state.sectRank = 1;
        showNotification("🏴 You have founded a Rogue Sect in the shadows!");
        addAdventureLogEntry("Founded a Rogue Demonic Sect.");
    }
}

// ======================= HEAVENLY SENTINELS =======================

function startHeavenlySentinelHunt() {
    state.heavenlySentinelTimer = Date.now() + (10 * 60 * 1000); // 10 minutes
    showNotification("⚡ The Heavens have dispatched Sentinels to hunt you!");
    addAdventureLogEntry("⚠️ Heavenly Sentinels are hunting you!");
}

function checkHeavenlySentinels() {
    if (state.heavenlySentinelTimer && Date.now() > state.heavenlySentinelTimer) {
        spawnHeavenlySentinel();
        state.heavenlySentinelTimer = 0;
    }
}

function spawnHeavenlySentinel() {
    const sentinel = {
        name: "Heavenly Sentinel",
        hp: 5000,
        maxHp: 5000,
        atk: 200,
        element: 'metal',
        drops: ['void_fragment'],
        realm: 3
    };

    state.combat.active = true;
    state.combat.enemy = sentinel;
    showNotification("⚔️ A Heavenly Sentinel descends to deliver justice!");

    if (state.activeTab === 'world') renderWorldTab();
}

// ======================= KARMA REPENTANCE =======================

function washKarma(amount) {
    const cost = amount * 10; // 10 Spirit Stones per karma point

    if (state.spiritStones.low >= cost) {
        state.spiritStones.low -= cost;
        modifyKarma(amount, "Repentance donation");
        state.karmicDebt = Math.max(0, state.karmicDebt - amount);
        showNotification(`Donated ${cost} Spirit Stones. Karma cleansed by ${amount}.`);
    } else {
        showNotification("Not enough Spirit Stones for repentance.");
    }
}

function enterHallOfReflection() {
    if (state.idleMode !== 'refinement') {
        setIdleMode('refinement');
    }

    // Bonus karma gain in refinement mode
    modifyKarma(5, "Hall of Self-Reflection");
    state.karmicDebt = Math.max(0, state.karmicDebt - 10);
}

// ======================= KARMA UI =======================

function getKarmaDisplay() {
    const tier = getKarmaTier();
    const percentage = ((state.karma + 1000) / 2000) * 100;

    // Determine aura effect
    let auraEffect = '';
    if (state.karma >= 500) {
        auraEffect = '<div class="karma-aura golden"></div>';
    } else if (state.karma <= -500) {
        auraEffect = '<div class="karma-aura demonic"></div>';
    }

    return `
        <div class="karma-container ${tier.auraClass}">
            <div class="karma-orb">
                ${auraEffect}
                <div class="karma-inner" style="background: radial-gradient(circle, ${tier.color} 0%, transparent 70%)"></div>
            </div>
            <div class="karma-info">
                <span class="karma-title" style="color: ${tier.color}">${tier.title}</span>
                <div class="karma-bar">
                    <div class="karma-fill" style="width: ${percentage}%; background: linear-gradient(90deg, #660000 0%, #888 50%, #ffd700 100%)"></div>
                    <div class="karma-marker" style="left: ${percentage}%"></div>
                </div>
                <span class="karma-value">${state.karma} / 1000</span>
            </div>
            ${state.karmicDebt > 100 ? `<span class="karmic-debt-warning">⚠️ Karmic Debt: ${state.karmicDebt}</span>` : ''}
        </div>
    `;
}
