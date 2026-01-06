// ======================= LIFE-BOUND ARTIFACT SYSTEM =======================
// Artifact binding, evolution, and feeding

function getLifeBoundArtifactDisplay() {
    if (!state.lifeBoundArtifact) {
        if (state.realm.id >= 1 && !state.lifeBoundQuest.completed) {
            return `
                <div class="lifebound-quest">
                    <p class="quest-available">✨ The Sect Leader offers you a choice...</p>
                    <button class="lifebound-quest-btn" onclick="showLifeBoundArtifactModal()">
                        Choose Your Life-Bound Artifact
                    </button>
                </div>
            `;
        }
        return `
            <div class="lifebound-empty">
                <p>No Life-Bound Artifact</p>
                <p class="lifebound-hint">Reach Foundation Building realm to receive your soul weapon</p>
            </div>
        `;
    }

    const artifact = LIFEBOUND_ARTIFACTS[state.lifeBoundArtifact];
    const currentTierXp = LIFEBOUND_TIER_XP[state.lifeBoundTier] || 0;
    const nextTierXp = LIFEBOUND_TIER_XP[state.lifeBoundTier + 1] || currentTierXp;
    const xpProgress = nextTierXp > currentTierXp ?
        ((state.lifeBoundXp - currentTierXp) / (nextTierXp - currentTierXp)) * 100 : 100;

    let absorbedHtml = '';
    if (state.lifeBoundAbsorbedElements.length > 0) {
        absorbedHtml = `<div class="absorbed-elements">
            <span class="absorbed-label">Absorbed:</span>
            ${state.lifeBoundAbsorbedElements.map(e =>
            `<span class="absorbed-elem ${e.element}">${e.element} +${e.bonus}</span>`
        ).join('')}
        </div>`;
    }

    return `
        <div class="lifebound-item tier-${state.lifeBoundTier}">
            <div class="lifebound-header">
                <span class="lifebound-icon">${artifact.icon}</span>
                <span class="lifebound-name">${artifact.name}</span>
                <span class="lifebound-tier">Tier ${state.lifeBoundTier}</span>
            </div>
            <div class="lifebound-focus">${artifact.focus}</div>
            <div class="lifebound-xp-bar">
                <div class="xp-progress" style="width: ${xpProgress}%"></div>
                <span class="xp-text">${state.lifeBoundXp} / ${nextTierXp} XP</span>
            </div>
            <div class="lifebound-stats">
                ${Object.entries(artifact.baseStats).map(([stat, val]) =>
        `<span>+${val + (artifact.tierBonuses[stat] || 0) * (state.lifeBoundTier - 1)} ${stat}</span>`
    ).join('')}
            </div>
            <div class="lifebound-abilities">
                ${artifact.abilities.map(a => `<span class="ability">✦ ${a}</span>`).join('')}
            </div>
            ${absorbedHtml}
            <button class="feed-artifact-btn" onclick="showFeedArtifactModal()">🔨 Feed Weapon</button>
        </div>
    `;
}

function showLifeBoundArtifactModal() {
    const modal = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');

    let artifactCards = Object.entries(LIFEBOUND_ARTIFACTS).map(([id, art]) => `
        <div class="artifact-choice" onclick="selectLifeBoundArtifact('${id}')">
            <div class="artifact-icon">${art.icon}</div>
            <h4>${art.name}</h4>
            <p class="artifact-focus">${art.focus}</p>
            <div class="artifact-stats">
                ${Object.entries(art.baseStats).map(([stat, val]) => `<span>+${val} ${stat}</span>`).join('')}
            </div>
            <div class="artifact-abilities">
                ${art.abilities.map(a => `<p>• ${a}</p>`).join('')}
            </div>
        </div>
    `).join('');

    content.innerHTML = `
        <div class="lifebound-modal">
            <h2>⚔️ Choose Your Life-Bound Artifact</h2>
            <p class="modal-desc">The Sect Leader presents three ancient Artifact Husks. Choose wisely - this weapon will grow with your soul forever.</p>
            <p class="modal-cost">Cost: 💎 1000 Spirit Stones + Blood Essence (temporary stat debuff)</p>
            <div class="artifact-choices">${artifactCards}</div>
            <button class="modal-close" onclick="hideModal()">Cancel</button>
        </div>
    `;

    modal.classList.remove('hidden');
}

function selectLifeBoundArtifact(artifactId) {
    if (state.spiritStones.low < 1000) {
        showNotification("Not enough Spirit Stones! Need 1000.");
        return;
    }

    state.spiritStones.low -= 1000;

    // Apply Blood Essence debuff
    state.bloodEssenceDebuff = {
        active: true,
        expiresAt: Date.now() + (5 * 60 * 1000),
        hpReduction: 0.2
    };
    state.combat.maxHp = Math.floor(state.combat.maxHp * 0.8);
    state.combat.hp = Math.min(state.combat.hp, state.combat.maxHp);

    state.lifeBoundArtifact = artifactId;
    state.lifeBoundTier = 1;
    state.lifeBoundXp = 0;
    state.lifeBoundQuest.completed = true;

    const artifact = LIFEBOUND_ARTIFACTS[artifactId];
    Object.entries(artifact.baseStats).forEach(([stat, val]) => {
        if (state.stats[stat] !== undefined) {
            state.stats[stat] += val;
        }
    });

    hideModal();
    showNotification(`🌟 ${artifact.name} has been bound to your soul!`);
    addAdventureLogEntry(`Bound ${artifact.name} as Life-Bound Artifact!`);
    renderHomeTab();
}

function showFeedArtifactModal() {
    const modal = document.getElementById('modal-container');
    const content = document.getElementById('modal-content');

    const feedableItems = state.inventory
        .map((item, idx) => ({ item, idx, data: ITEMS_DB[item.id] }))
        .filter(({ data }) => data && data.cat === 'equipment');

    let itemsHtml = feedableItems.length > 0 ? feedableItems.map(({ item, idx, data }) => {
        const grade = ITEM_GRADES[data.grade];
        const xpValue = FEED_XP_BY_GRADE[data.grade] || 10;
        return `
            <div class="feed-item" onclick="feedItemToArtifact(${idx})">
                <span class="feed-name" style="color: ${grade.color}">${data.name}</span>
                <span class="feed-xp">+${xpValue} XP</span>
                ${data.element ? `<span class="feed-elem">🔥 ${data.element}</span>` : ''}
            </div>
        `;
    }).join('') : '<p class="no-items">No equipment to feed. Find weapons in World Travel mode!</p>';

    content.innerHTML = `
        <div class="feed-modal">
            <h2>🔨 Feed Weapon to ${LIFEBOUND_ARTIFACTS[state.lifeBoundArtifact]?.name}</h2>
            <p class="modal-desc">Sacrifice equipment to strengthen your Life-Bound Artifact. Higher grade items give more XP.</p>
            <p class="current-xp">Current XP: ${state.lifeBoundXp} / ${LIFEBOUND_TIER_XP[state.lifeBoundTier + 1] || 'MAX'}</p>
            <div class="feed-items">${itemsHtml}</div>
            <button class="modal-close" onclick="hideModal()">Close</button>
        </div>
    `;

    modal.classList.remove('hidden');
}

function feedItemToArtifact(invIdx) {
    const item = state.inventory[invIdx];
    if (!item) return;

    const data = ITEMS_DB[item.id];
    const xpGain = FEED_XP_BY_GRADE[data.grade] || 10;

    state.lifeBoundXp += xpGain;

    if (data.element && data.elementBonus) {
        const existing = state.lifeBoundAbsorbedElements.find(e => e.element === data.element);
        if (existing) {
            existing.bonus += Math.floor(data.elementBonus / 5);
        } else {
            state.lifeBoundAbsorbedElements.push({
                element: data.element,
                bonus: Math.floor(data.elementBonus / 5)
            });
        }
        showNotification(`Absorbed ${data.element} essence! +${Math.floor(data.elementBonus / 5)} ${data.element} damage.`);
    }

    const nextTierXp = LIFEBOUND_TIER_XP[state.lifeBoundTier + 1];
    if (nextTierXp && state.lifeBoundXp >= nextTierXp && state.lifeBoundTier < 9) {
        state.lifeBoundTier++;
        const artifact = LIFEBOUND_ARTIFACTS[state.lifeBoundArtifact];

        Object.entries(artifact.tierBonuses).forEach(([stat, val]) => {
            if (state.stats[stat] !== undefined) {
                state.stats[stat] += val;
            }
        });

        showNotification(`🌟 ${artifact.name} advanced to Tier ${state.lifeBoundTier}!`);
        addAdventureLogEntry(`Life-Bound Artifact reached Tier ${state.lifeBoundTier}!`);
    }

    state.inventory.splice(invIdx, 1);
    showNotification(`Fed ${data.name} to artifact. +${xpGain} XP!`);
    showFeedArtifactModal();
}

function hideModal() {
    document.getElementById('modal-container').classList.add('hidden');
}
