// ======================= ALCHEMY SYSTEM =======================
// Pill crafting and cauldron management

const CAULDRONS = {
    1: { name: "Bronze Cauldron", explosionRate: 0.3, gradeBonus: 0 },
    2: { name: "Silver Cauldron", explosionRate: 0.15, gradeBonus: 0.1 },
    3: { name: "Golden Cauldron", explosionRate: 0.05, gradeBonus: 0.25 }
};

const FLAMES = {
    common: { name: "Common Fire", timeMult: 1, color: '#ff6600' },
    earth_core: { name: "Earth Core Flame", timeMult: 0.7, color: '#ff3300' },
    heavenly_violet: { name: "Heavenly Violet Flame", timeMult: 0.4, color: '#9933ff' }
};

const PILL_RECIPES = {
    qi_gathering_pill: { name: "Qi Gathering Pill", ingredients: ["Spirit Herbs"], time: 10, effect: "qiRate", value: 0.5, desc: "+0.5 Qi/sec" },
    foundation_pill: { name: "Foundation Pill", ingredients: ["Spirit Herbs", "Monster Core"], time: 30, effect: "breakthrough", value: 5, desc: "+5% Breakthrough Success" },
    marrow_cleansing: { name: "Marrow Cleansing Pill", ingredients: ["Refined Essence", "Dragon Scale"], time: 60, effect: "rootBone", value: 2, desc: "+2 Root Bone (Permanent)" },
    healing_pill: { name: "Healing Pill", ingredients: ["Spirit Herbs"], time: 5, effect: "heal", value: 50, desc: "Restores 50 HP in combat" }
};

function getAlchemyContent() {
    const a = state.alchemy;
    const cauldron = CAULDRONS[a.cauldronTier];
    const flame = FLAMES[a.flame];

    let recipeCards = '';
    a.knownRecipes.forEach(id => {
        const r = PILL_RECIPES[id];
        const canCraft = r.ingredients.every(i => hasItemByName(i));
        recipeCards += `
            <div class="recipe-card ${canCraft ? '' : 'disabled'}">
                <div class="recipe-info">
                    <strong>${r.name}</strong>
                    <p>${r.desc}</p>
                    <small>Needs: ${r.ingredients.join(', ')}</small>
                </div>
                <button onclick="craftPill('${id}')" ${canCraft ? '' : 'disabled'}>Refine</button>
            </div>
        `;
    });

    return `
        <div class="alchemy-container">
            <header class="alchemy-header">
                <h3>🔥 Alchemy Hall</h3>
                <div class="toxicity-bar">
                    <span>Toxicity: ${a.toxicity}/${a.maxToxicity}</span>
                    <div class="bar-container"><div class="bar toxicity-fill" style="width:${(a.toxicity / a.maxToxicity) * 100}%"></div></div>
                </div>
            </header>
            
            <div class="alchemy-setup">
                <div class="cauldron-panel">
                    <h4>${cauldron.name}</h4>
                    <p>Explosion Rate: ${(cauldron.explosionRate * 100).toFixed(0)}%</p>
                    <button onclick="upgradeCauldron()" ${a.cauldronTier >= 3 ? 'disabled' : ''}>Upgrade (5000 Qi)</button>
                </div>
                <div class="flame-panel" style="border-color:${flame.color}">
                    <h4 style="color:${flame.color}">${flame.name}</h4>
                    <p>Refine Speed: ${((1 - flame.timeMult) * 100).toFixed(0)}% Faster</p>
                </div>
            </div>

            <div class="recipe-list">
                <h4>Known Recipes</h4>
                ${recipeCards}
            </div>
        </div>
    `;
}

function upgradeCauldron() {
    if (state.qi >= 5000 && state.alchemy.cauldronTier < 3) {
        state.qi -= 5000;
        state.alchemy.cauldronTier++;
        showNotification(`Upgraded to ${CAULDRONS[state.alchemy.cauldronTier].name}!`);
        renderHomeTab();
    }
}

function craftPill(recipeId) {
    const recipe = PILL_RECIPES[recipeId];
    const cauldron = CAULDRONS[state.alchemy.cauldronTier];

    // Check ingredients
    for (const ing of recipe.ingredients) {
        if (!hasItemByName(ing)) {
            return showNotification("Missing ingredients!");
        }
    }

    // Remove ingredients
    for (const ing of recipe.ingredients) {
        removeItemByName(ing, 1);
    }

    // Explosion check
    if (Math.random() < cauldron.explosionRate) {
        state.scp += 10;
        showNotification("Cauldron exploded! Gained 10 SCP from dross.");
        return renderHomeTab();
    }

    // Determine quality
    const qualityRoll = Math.random() + cauldron.gradeBonus;
    let grade = 'Low';
    let toxicityGain = 20;
    let efficacy = 0.5;

    if (qualityRoll > 0.9) { grade = 'Top'; toxicityGain = 0; efficacy = 1; }
    else if (qualityRoll > 0.6) { grade = 'High'; toxicityGain = 5; efficacy = 0.8; }
    else if (qualityRoll > 0.3) { grade = 'Mid'; toxicityGain = 10; efficacy = 0.65; }

    // Apply effect
    const effectValue = recipe.value * efficacy;
    switch (recipe.effect) {
        case 'qiRate': state.qiPerSec += effectValue; break;
        case 'rootBone': state.stats.rootBone += Math.floor(effectValue); break;
        case 'heal': state.items.pills++; break;
    }

    state.alchemy.toxicity = Math.min(state.alchemy.maxToxicity, state.alchemy.toxicity + toxicityGain);
    showNotification(`Refined ${grade} Grade ${recipe.name}!`);
    renderHomeTab();
}
