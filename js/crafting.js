// ======================= CRAFTING SYSTEM =======================
// Artifact forging and upgrading

const ARTIFACT_BLUEPRINTS = {
    iron_sword: { name: "Iron Sword", type: "weapon", materials: ["Iron Ore"], atk: 5, tier: 1 },
    azure_robe: { name: "Azure Silk Robe", type: "armor", materials: ["Heavenly Silk"], def: 10, tier: 1 },
    spirit_bell: { name: "Spirit Warning Bell", type: "accessory", materials: ["Spirit Stones", "Monster Core"], soulStr: 5, tier: 2 },
    dragon_blade: { name: "Dragon Scale Blade", type: "weapon", materials: ["Dragon Scale", "Tiger Bone"], atk: 50, tier: 3 }
};

function getCraftingContent() {
    const c = state.crafting;

    let blueprintCards = '';
    c.knownBlueprints.forEach(id => {
        const bp = ARTIFACT_BLUEPRINTS[id];
        const canCraft = bp.materials.every(m => hasItemByName(m));
        blueprintCards += `
            <div class="blueprint-card ${canCraft ? '' : 'disabled'}">
                <div class="bp-info">
                    <strong>${bp.name}</strong>
                    <p>${bp.type === 'weapon' ? `+${bp.atk} ATK` : bp.type === 'armor' ? `+${bp.def} DEF` : `+${bp.soulStr} Soul`}</p>
                    <small>Materials: ${bp.materials.join(', ')}</small>
                </div>
                <button onclick="forgeArtifact('${id}')" ${canCraft ? '' : 'disabled'}>Forge</button>
            </div>
        `;
    });

    return `
        <div class="crafting-container">
            <header class="crafting-header">
                <h3>⚒️ Artifact Forge</h3>
                <p>Forge Tier: ${c.forgeTier} | Equipped: ${c.equippedArtifact || 'None'}</p>
            </header>

            <div class="blueprint-list">
                <h4>Blueprints</h4>
                ${blueprintCards}
            </div>
            
            <div class="forge-upgrade">
                <button onclick="upgradeForge()">Upgrade Forge (10000 Qi)</button>
            </div>
        </div>
    `;
}

function forgeArtifact(bpId) {
    const bp = ARTIFACT_BLUEPRINTS[bpId];

    // Check materials
    for (const mat of bp.materials) {
        if (!hasItemByName(mat)) {
            return showNotification("Missing materials!");
        }
    }

    // Remove materials
    for (const mat of bp.materials) {
        removeItemByName(mat, 1);
    }

    // Apply stats
    if (bp.atk) state.stats.attack += bp.atk;
    if (bp.def) state.stats.defense += bp.def;
    if (bp.soulStr) state.stats.soulStrength += bp.soulStr;

    state.crafting.equippedArtifact = bp.name;
    showNotification(`Forged ${bp.name}! Stats increased.`);
    renderHomeTab();
}

function upgradeForge() {
    if (state.qi >= 10000) {
        state.qi -= 10000;
        state.crafting.forgeTier++;

        // Unlock new blueprints based on tier
        if (state.crafting.forgeTier === 2 && !state.crafting.knownBlueprints.includes('azure_robe')) {
            state.crafting.knownBlueprints.push('azure_robe');
        }
        if (state.crafting.forgeTier === 3 && !state.crafting.knownBlueprints.includes('dragon_blade')) {
            state.crafting.knownBlueprints.push('spirit_bell', 'dragon_blade');
        }
        showNotification("Forge Upgraded!");
        renderHomeTab();
    }
}
