// ======================= INVENTORY SYSTEM =======================
// Item management, equipment, and inventory UI

function toggleInventory() {
    state.invOpen = !state.invOpen;
    const panel = document.getElementById('inventory-panel');
    panel.classList.toggle('hidden', !state.invOpen);
    if (state.invOpen) renderInventory();
}

function renderInventory() {
    updateInvCount();
    renderSpiritStones();
    renderInvGrid();
    renderEquipSlots();
    renderNurtureSlot();
    setupInvTabListeners();
}

function updateInvCount() {
    document.getElementById('inv-count').textContent = `${state.inventory.length}/${state.invCapacity}`;
}

function renderSpiritStones() {
    const el = document.getElementById('stone-display');
    el.innerHTML = `
        <p>Low: <span class="stone-low">${state.spiritStones.low}</span></p>
        <p>Mid: <span class="stone-mid">${state.spiritStones.mid}</span></p>
        <p>High: <span class="stone-high">${state.spiritStones.high}</span></p>
        <p>Top: <span class="stone-top">${state.spiritStones.top}</span></p>
    `;
}

function compressStones() {
    if (state.spiritStones.low >= 100) {
        state.spiritStones.low -= 100;
        state.spiritStones.mid += 1;
        showNotification("Compressed 100 Low-Grade → 1 Mid-Grade Stone!");
        renderSpiritStones();
    } else {
        showNotification("Need 100 Low-Grade Stones to compress.");
    }
}

function renderInvGrid() {
    const grid = document.getElementById('inv-grid');
    const searchEl = document.getElementById('inv-search');
    const search = searchEl ? searchEl.value.toLowerCase() : '';

    const itemsWithIndices = state.inventory.map((item, realIdx) => ({
        item,
        realIdx,
        data: ITEMS_DB[item.id]
    })).filter(({ data }) =>
        data.cat === state.invCategory && data.name.toLowerCase().includes(search)
    );

    grid.innerHTML = itemsWithIndices.map(({ item, realIdx, data }) => {
        const grade = ITEM_GRADES[data.grade];
        return `
            <div class="inv-item" style="border-color:${grade.color}" onclick="showItemPopup('${item.id}', ${realIdx})">
                <span class="item-name" style="color:${grade.color}">${data.name}</span>
                ${item.qty > 1 ? `<span class="item-qty">x${item.qty}</span>` : ''}
            </div>
        `;
    }).join('') || '<p class="inv-empty">No items in this category.</p>';
}

function setupInvTabListeners() {
    document.querySelectorAll('.inv-tab').forEach(tab => {
        tab.onclick = () => {
            document.querySelectorAll('.inv-tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            state.invCategory = tab.dataset.cat;
            renderInvGrid();
        };
    });
}

function renderEquipSlots() {
    document.querySelectorAll('.equip-slot').forEach(slot => {
        const slotName = slot.dataset.slot;
        const equipped = state.equipped[slotName];
        if (equipped) {
            const data = ITEMS_DB[equipped];
            const grade = ITEM_GRADES[data.grade];
            slot.innerHTML = `
                <span style="color:${grade.color}">${data.name}</span>
                <button class="unequip-btn" onclick="event.stopPropagation(); unequipItem('${slotName}')">✕</button>
            `;
            slot.style.borderColor = grade.color;
            slot.style.cursor = 'pointer';
            slot.onclick = () => unequipItem(slotName);
        } else {
            slot.innerHTML = slotName.charAt(0).toUpperCase() + slotName.slice(1);
            slot.style.borderColor = '#444';
            slot.style.cursor = 'default';
            slot.onclick = null;
        }
    });
}

function unequipItem(slotName) {
    const itemId = state.equipped[slotName];
    if (!itemId) return;

    const data = ITEMS_DB[itemId];

    if (data.stats) {
        for (const [stat, val] of Object.entries(data.stats)) {
            state.stats[stat] -= val;
        }
    }

    addToInventory(itemId, 1);
    state.equipped[slotName] = null;
    showNotification(`Unequipped ${data.name}!`);
    renderInventory();
}

function renderNurtureSlot() {
    const el = document.getElementById('nurture-item');
    if (state.nurtureSlot) {
        const data = ITEMS_DB[state.nurtureSlot];
        el.innerHTML = `${data.name} (${state.nurtureProgress.toFixed(0)}% grown)`;
    } else {
        el.innerHTML = 'Empty - Place item to nurture';
    }
}

function showItemPopup(itemId, invIdx) {
    const data = ITEMS_DB[itemId];
    const grade = ITEM_GRADES[data.grade];
    const item = state.inventory[invIdx];
    const sellPrice = data.sellPrice || (data.grade * data.grade * 5);

    const popup = document.getElementById('item-popup');
    const content = document.getElementById('item-popup-content');

    let actions = '';
    if (data.cat === 'elixirs') {
        actions = `<button onclick="useItem(${invIdx})">Consume</button>`;
    } else if (data.cat === 'equipment') {
        actions = `<button onclick="equipItem(${invIdx})">Equip</button>`;
    } else if (data.cat === 'misc' && data.id === 'pill_dross') {
        actions = `<button onclick="recycleDross(${invIdx})">Recycle for SCP</button>`;
    } else if (data.cat === 'misc' && data.id === 'space_stone') {
        actions = `<button onclick="useSpaceStone(${invIdx})">Expand Capacity (+10)</button>`;
    } else if (data.cat === 'manuals') {
        actions = `<button onclick="learnManual(${invIdx})">Learn Technique</button>`;
    }

    actions += `<button class="sell-btn" onclick="sellItem(${invIdx})">Sell (💎${sellPrice})</button>`;
    actions += `<button class="stall-btn" onclick="listOnStall(${invIdx})">List on Stall</button>`;

    content.innerHTML = `
        <div class="item-popup-header" style="border-color:${grade.color}">
            <h4 style="color:${grade.color}">${data.name}</h4>
            <span class="grade-badge" style="background:${grade.color}">${grade.name}</span>
            <button class="close-popup" onclick="hideItemPopup()">✕</button>
        </div>
        <p class="item-desc">"${data.desc}"</p>
        ${data.origin ? `<p class="item-origin">Origin: ${data.origin}</p>` : ''}
        ${data.realmReq !== undefined ? `<p class="item-req">Requires: ${REALM_DATA[data.realmReq].name} Realm</p>` : ''}
        ${data.element ? `<p class="item-elem">Element: ${data.element} (+${data.elementBonus}% damage)</p>` : ''}
        ${data.stats ? `<p class="item-stats">Stats: ${Object.entries(data.stats).map(([k, v]) => `+${v} ${k}`).join(', ')}</p>` : ''}
        <p class="item-qty-info">Quantity: ${item.qty}</p>
        <p class="item-value">Value: 💎${sellPrice} Spirit Stones</p>
        <div class="item-actions">${actions}</div>
    `;

    popup.classList.remove('hidden');
}

function hideItemPopup() {
    document.getElementById('item-popup').classList.add('hidden');
}

function addToInventory(itemId, qty = 1) {
    if (state.autoSell && ITEMS_DB[itemId].grade === 1) {
        state.spiritStones.low += qty * 5;
        showNotification(`Auto-sold ${ITEMS_DB[itemId].name} for ${qty * 5} Spirit Stones.`);
        return;
    }

    const existing = state.inventory.find(i => i.id === itemId);
    if (existing && ITEMS_DB[itemId].stack) {
        existing.qty = Math.min(existing.qty + qty, ITEMS_DB[itemId].stack);
    } else if (state.inventory.length < state.invCapacity) {
        state.inventory.push({ id: itemId, qty });
    } else {
        showNotification("Inventory full!");
        return;
    }
    updateInvCount();
}

function removeFromInventory(invIdx, qty = 1) {
    const item = state.inventory[invIdx];
    if (item) {
        item.qty -= qty;
        if (item.qty <= 0) state.inventory.splice(invIdx, 1);
        updateInvCount();
    }
}

function hasItem(itemId) {
    return state.inventory.some(i => i.id === itemId && i.qty > 0);
}

function getItemIdByName(name) {
    for (const [id, data] of Object.entries(ITEMS_DB)) {
        if (data.name === name) return id;
    }
    return null;
}

function hasItemByName(name) {
    const id = getItemIdByName(name);
    return id ? hasItem(id) : false;
}

function removeItemByName(name, qty = 1) {
    const id = getItemIdByName(name);
    return id ? removeItemById(id, qty) : false;
}

function removeItemById(itemId, qty = 1) {
    const item = state.inventory.find(i => i.id === itemId);
    if (item) {
        item.qty -= qty;
        if (item.qty <= 0) {
            const idx = state.inventory.indexOf(item);
            state.inventory.splice(idx, 1);
        }
        updateInvCount();
        return true;
    }
    return false;
}

function useItem(invIdx) {
    const item = state.inventory[invIdx];
    const data = ITEMS_DB[item.id];

    if (data.effect) {
        switch (data.effect.type) {
            case 'heal':
                state.combat.hp = Math.min(state.combat.maxHp, state.combat.hp + data.effect.value);
                showNotification(`Used ${data.name}. Restored ${data.effect.value} HP.`);
                break;
            case 'qiRate':
                state.qiPerSec += data.effect.value;
                showNotification(`Used ${data.name}. +${data.effect.value} Qi/sec.`);
                break;
            case 'rootBone':
                state.stats.rootBone += data.effect.value;
                showNotification(`Used ${data.name}. +${data.effect.value} Root Bone.`);
                break;
        }
        removeFromInventory(invIdx, 1);
        hideItemPopup();
        renderInventory();
    }
}

function equipItem(invIdx) {
    const item = state.inventory[invIdx];
    const data = ITEMS_DB[item.id];

    if (state.realm.id < data.realmReq) {
        showNotification(`Requires ${REALM_DATA[data.realmReq].name} Realm to equip!`);
        return;
    }

    if (state.equipped[data.slot]) {
        const oldId = state.equipped[data.slot];
        const oldData = ITEMS_DB[oldId];
        for (const [stat, val] of Object.entries(oldData.stats)) {
            state.stats[stat] -= val;
        }
    }

    state.equipped[data.slot] = item.id;
    for (const [stat, val] of Object.entries(data.stats)) {
        state.stats[stat] += val;
    }

    removeFromInventory(invIdx, 1);
    hideItemPopup();
    showNotification(`Equipped ${data.name}!`);
    renderInventory();
}

function recycleDross(invIdx) {
    const item = state.inventory[invIdx];
    state.scp += item.qty * 5;
    showNotification(`Recycled ${item.qty} Pill Dross for ${item.qty * 5} SCP!`);
    state.inventory.splice(invIdx, 1);
    hideItemPopup();
    renderInventory();
}

function useSpaceStone(invIdx) {
    state.invCapacity += 10;
    removeFromInventory(invIdx, 1);
    hideItemPopup();
    showNotification("Spatial Ring expanded! +10 slots.");
    renderInventory();
}

function sortInventory() {
    state.inventory.sort((a, b) => ITEMS_DB[b.id].grade - ITEMS_DB[a.id].grade);
    renderInvGrid();
    showNotification("Sorted by quality.");
}

function filterInventory() {
    renderInvGrid();
}

function sellItem(invIdx) {
    const item = state.inventory[invIdx];
    const data = ITEMS_DB[item.id];
    const sellPrice = data.sellPrice || (data.grade * data.grade * 5);

    state.spiritStones.low += sellPrice * item.qty;
    showNotification(`Sold ${data.name} x${item.qty} for 💎${sellPrice * item.qty} Spirit Stones!`);

    state.inventory.splice(invIdx, 1);
    hideItemPopup();
    renderInventory();
}

function listOnStall(invIdx) {
    const item = state.inventory[invIdx];
    const data = ITEMS_DB[item.id];
    const sellPrice = data.sellPrice || (data.grade * data.grade * 5);

    state.market.playerStall.listed.push({
        id: item.id,
        qty: item.qty,
        price: Math.floor(sellPrice * 1.5)
    });

    state.inventory.splice(invIdx, 1);
    hideItemPopup();
    showNotification(`Listed ${data.name} on your stall! NPCs will buy while you're away.`);
    renderInventory();
}

function learnManual(invIdx) {
    const item = state.inventory[invIdx];
    const data = ITEMS_DB[item.id];

    if (data.techId) {
        if (!state.techniques.includes(data.techId)) {
            state.techniques.push(data.techId);
            removeFromInventory(invIdx, 1);
            hideItemPopup();
            showNotification(`Learned technique: ${SKILLS_DATA[data.techId]?.name || data.techId}!`);
            renderInventory();
        } else {
            showNotification("You already know this technique!");
        }
    }
}

function toggleAutoSell() {
    state.autoSell = !state.autoSell;
    document.getElementById('auto-sell-status').textContent = state.autoSell ? 'ON' : 'OFF';
    showNotification(`Auto-Sell ${state.autoSell ? 'enabled' : 'disabled'}.`);
}

function processNurturing(dt) {
    if (state.nurtureSlot) {
        state.nurtureProgress += dt * 0.5;
        if (state.nurtureProgress >= 100) {
            state.nurtureProgress = 0;
            addToInventory(state.nurtureSlot, 2);
            showNotification(`Nurturing complete! ${ITEMS_DB[state.nurtureSlot].name} x2 added.`);
            state.nurtureSlot = null;
            if (state.invOpen) renderNurtureSlot();
        }
    }
}

function giveStarterItems() {
    addToInventory('spirit_herbs', 10);
    addToInventory('iron_ore', 5);
    addToInventory('monster_core', 3);
    addToInventory('qi_pill', 5);
    addToInventory('iron_sword', 1);
}
