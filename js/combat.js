// ======================= COMBAT SYSTEM =======================
// All combat-related functionality

const STANCES = {
    aggressive: { name: "Aggressive", atkMult: 1.5, defMult: 0.8, crit: 0.2, desc: "+Atk, -Def, +Crit" },
    meditative: { name: "Meditative", regen: 5, reduction: 0.3, desc: "+Regen, +Damage Reduction" },
    flowing: { name: "Flowing Water", evasion: 0.2, cdMult: 0.7, desc: "+Evasion, Faster Skills" }
};

const ELEMENT_CYCLE = {
    metal: 'wood', wood: 'earth', earth: 'water', water: 'fire', fire: 'metal'
};

const ENEMIES_DATA = [
    // Qi Refining (Realm 0)
    { name: "Spirit Rat", realm: 0, hp: 50, atk: 5, element: 'wood', drops: ['Monster Core'] },
    { name: "Thicket Serpent", realm: 0, hp: 80, atk: 8, element: 'earth', drops: ['Serpent Scale'] },
    { name: "Wind-Whistle Wolf", realm: 0, hp: 120, atk: 12, element: 'metal', drops: ['Wolf Fang'] },

    // Foundation Building (Realm 1)
    { name: "Thousand-Year Frost Python", realm: 1, hp: 400, atk: 35, element: 'water', drops: ['Frost Skin', 'Monster Core'] },
    { name: "Cloud-Step Tiger", realm: 1, hp: 600, atk: 50, element: 'wood', drops: ['Tiger Claw'] },
    { name: "Obsidian Golem", realm: 1, hp: 900, atk: 25, element: 'earth', drops: ['Pure Earth Essence'] },

    // Core Formation (Realm 2)
    { name: "Tiger Demon General", realm: 2, hp: 2000, atk: 120, element: 'fire', drops: ['Tiger Bone', 'Demon Soul'] },
    { name: "Azure Dragon Hatchling", realm: 2, hp: 3500, atk: 180, element: 'water', drops: ['Dragon Scale'] },
    { name: "Golden Crow Guard", realm: 2, hp: 2500, atk: 220, element: 'fire', drops: ['Sun Crow Feather'] },

    // Nascent Soul (Realm 3)
    { name: "Mountain-Sized Turtle", realm: 3, hp: 10000, atk: 300, element: 'earth', drops: ['World Turtle Shell'] },
    { name: "Void-Rift Specter", realm: 3, hp: 7000, atk: 600, element: 'metal', drops: ['Void Fragment'] },
    { name: "Crimson Phoenix Maiden", realm: 3, hp: 8500, atk: 550, element: 'fire', drops: ['Phoenix Down'] },

    // Soul Formation (Realm 4)
    { name: "Ancient Myriad-Eye Beast", realm: 4, hp: 30000, atk: 1500, element: 'wood', drops: ['Gaze of the Abyss'] },
    { name: "Celestial Sword Spirit", realm: 4, hp: 20000, atk: 3000, element: 'metal', drops: ['Divine Sword Shard'] }
];

const SKILLS_DATA = {
    basic_hit: { name: "Basic Hit", cost: 0, power: 10, elem: 'metal' },
    azure_shield: { name: "Azure Shield", cost: 10, shield: 30, elem: 'water' },
    heaven_sword: { name: "Heaven Sword", cost: 25, power: 50, elem: 'metal', cond: (e) => (e.hp / e.maxHp) > 0.5 },
    soul_palm: { name: "Soul Palm", cost: 20, power: 100, elem: 'fire', cond: (e) => (e.hp / e.maxHp) < 0.2 }
};

let combatTimer = 0;

function getCombatContent() {
    const c = state.combat;
    return `
        <div class="combat-container">
            <div class="combat-stage ${c.domainProgress >= 100 ? 'domain-active' : ''}">
                <div class="combatant player">
                    <h4>The Cultivator</h4>
                    <p>HP</p><div class="bar-container"><div id="p-hp" class="bar hp-bar" style="width:${(c.hp / c.maxHp) * 100}%"></div></div>
                    <p>Qi Reserve</p><div class="bar-container"><div id="p-qi" class="bar qi-bar" style="width:${(c.qi / c.maxQi) * 100}%"></div></div>
                    <p>Spirit Pressure</p><div class="bar-container"><div id="p-sp" class="bar sp-bar" style="width:${(c.sp / c.maxSp) * 100}%"></div></div>
                </div>
                <div class="vs-badge">VS</div>
                <div class="combatant enemy">
                    <h4 id="e-name">${c.enemy ? c.enemy.name : 'Searching...'}</h4>
                    <p>HP</p><div class="bar-container"><div id="e-hp" class="bar hp-bar" style="width:${c.enemy ? (c.enemy.hp / c.enemy.maxHp) * 100 : 0}%"></div></div>
                    <p>Spirit Pressure</p><div class="bar-container"><div id="e-sp" class="bar sp-bar" style="width:${c.enemy ? (c.enemy.sp / c.enemy.maxSp) * 100 : 0}%"></div></div>
                    <p id="e-scan" class="label">${getEnemyAssessment()}</p>
                </div>
            </div>
            <div class="combat-controls">
                <div class="stance-selector">
                    <h5>Auto-Stance</h5>
                    <div class="stance-btns">
                        ${Object.keys(STANCES).map(s => `
                            <button class="stance-btn ${c.stance === s ? 'active' : ''}" onclick="setStance('${s}')">${STANCES[s].name}</button>
                        `).join('')}
                    </div>
                </div>
                <div class="sutra-config">
                    <h5>Sutra Sequence</h5>
                    <div class="sutra-slots">
                        ${c.sutra.map((s, i) => `
                            <div class="sutra-slot" onclick="configureSutra(${i})">${s ? SKILLS_DATA[s].name.split(' ')[0] : '+'}</div>
                        `).join('')}
                    </div>
                </div>
            </div>
            <div class="combat-log" id="combat-log"></div>
            <div class="actions">
                ${!c.active ? '<button id="find-enemy-btn">Search for Prey</button>' : '<button id="retreat-btn">Retreat</button>'}
            </div>
        </div>
    `;
}

function setupCombatListeners() {
    const c = state.combat;
    if (!c.active) {
        const btn = document.getElementById('find-enemy-btn');
        if (btn) btn.onclick = findEnemy;
    } else {
        const btn = document.getElementById('retreat-btn');
        if (btn) btn.onclick = retreat;
    }
    updateCombatLog();
}

function getEnemyAssessment() {
    if (!state.combat.enemy) return "Divine Sense: Idle";
    const e = state.combat.enemy;
    const diff = e.realm - state.realm.id;
    if (diff < 0) return "Divine Sense: Weak Presence";
    if (diff === 0) return "Divine Sense: Even Match";
    return "Divine Sense: DANGEROUS";
}

function setStance(stance) {
    state.combat.stance = stance;
    showNotification(`Stance set to ${STANCES[stance].name}`);
    if (state.worldSubTab === 'combat') renderWorldTab();
}

function findEnemy() {
    const possible = ENEMIES_DATA.filter(e => e.realm <= state.realm.id + 1);
    const e = JSON.parse(JSON.stringify(possible[Math.floor(Math.random() * possible.length)]));
    e.maxHp = e.hp;
    e.maxSp = 100;
    e.sp = 100;
    state.combat.enemy = e;
    state.combat.active = true;
    state.combat.domainProgress = 0;
    logCombat(`A ${e.name} appears!`);
    if (state.worldSubTab === 'combat') renderWorldTab();
}

function retreat() {
    state.combat.active = false;
    state.combat.enemy = null;
    logCombat("You retreated from battle.");
    if (state.worldSubTab === 'combat') renderWorldTab();
}

function logCombat(msg, type = '') {
    state.combat.log.unshift({ msg, type });
    if (state.combat.log.length > 10) state.combat.log.pop();
}

function updateCombatLog() {
    const el = document.getElementById('combat-log');
    if (el) el.innerHTML = state.combat.log.map(l => `<p class="${l.type}">${l.msg}</p>`).join('');
}

function processCombat(dt) {
    if (!state.combat.active || !state.combat.enemy) return;
    combatTimer += dt;
    if (combatTimer < 1.5) return;
    combatTimer = 0;

    const c = state.combat;
    const e = c.enemy;
    const stance = STANCES[c.stance];

    executeSutra(c, e);

    if (e.hp > 0) {
        let dmg = e.atk;
        if (stance.reduction) dmg *= (1 - stance.reduction);
        c.hp -= dmg;
        logCombat(`${e.name} strikes for ${Math.floor(dmg)} damage!`, 'log-enemy');
        if (c.hp < c.maxHp * 0.1 && state.items.pills > 0) {
            state.items.pills--;
            c.hp += c.maxHp * 0.5;
            showNotification("Life-saving pill consumed!");
        }
    }

    if (stance.regen) c.hp = Math.min(c.maxHp, c.hp + stance.regen);
    if (c.domainProgress < 100) c.domainProgress += 5;

    if (e.hp <= 0) winBattle();
    if (c.hp <= 0) loseBattle();

    if (state.worldSubTab === 'combat') updateCombatUI();
}

function executeSutra(c, e) {
    const skillId = c.sutra.find(s => {
        if (!s) return false;
        const data = SKILLS_DATA[s];
        if (c.qi < data.cost) return false;
        if (data.cond && !data.cond(e)) return false;
        return true;
    }) || 'basic_hit';

    const skill = SKILLS_DATA[skillId];
    c.qi -= skill.cost;
    let power = skill.power * (STANCES[c.stance].atkMult || 1);
    const isCounter = ELEMENT_CYCLE[skill.elem] === e.element;
    if (isCounter) {
        power *= 1.5;
        logCombat(`Elemental Suppression!`, 'log-critical');
    }
    if (c.domainProgress >= 100) power *= 2;
    e.hp -= power;
    e.sp -= 20;
    logCombat(`You use ${skill.name} for ${Math.floor(power)} damage!`, 'log-player');
    if (e.sp <= 0) {
        e.hp -= 50;
        e.sp = e.maxSp;
        logCombat(`Enemy Spirit Pressure BROKEN! Massive damage!`, 'log-critical');
    }
}

function updateCombatUI() {
    const c = state.combat;
    const e = c.enemy;
    if (!e) return;
    const php = document.getElementById('p-hp'), pqi = document.getElementById('p-qi'), psp = document.getElementById('p-sp');
    const ehp = document.getElementById('e-hp'), esp = document.getElementById('e-sp');
    if (php) php.style.width = `${(c.hp / c.maxHp) * 100}%`;
    if (pqi) pqi.style.width = `${(c.qi / c.maxQi) * 100}%`;
    if (psp) psp.style.width = `${(c.sp / c.maxSp) * 100}%`;
    if (ehp) ehp.style.width = `${(e.hp / e.maxHp) * 100}%`;
    if (esp) esp.style.width = `${(e.sp / e.maxSp) * 100}%`;
    updateCombatLog();
}

function winBattle() {
    const e = state.combat.enemy;
    state.combat.active = false;
    state.combat.enemy = null;
    state.qi += 50;
    const dropName = e.drops[0];
    const dropId = getItemIdByName(dropName);
    if (dropId) {
        addToInventory(dropId, 1);
    }
    logCombat(`Victory! Obtained ${dropName}.`);
    showNotification(`Victory over ${e.name}!`);
    if (state.worldSubTab === 'combat') renderWorldTab();
}

function loseBattle() {
    state.combat.active = false;
    state.combat.enemy = null;
    state.combat.hp = state.combat.maxHp;
    logCombat("You were defeated...");
    showNotification("Retreated to safety to recover.");
    if (state.worldSubTab === 'combat') renderWorldTab();
}

function configureSutra(index) {
    const skills = Object.keys(SKILLS_DATA);
    const current = state.combat.sutra[index];
    const nextIdx = (skills.indexOf(current) + 2) % (skills.length + 1) - 1;
    state.combat.sutra[index] = nextIdx === -1 ? null : skills[nextIdx];
    if (state.worldSubTab === 'combat') renderWorldTab();
}
