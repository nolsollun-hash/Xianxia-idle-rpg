// ======================= MARKET SYSTEM =======================
// Trading, shops, and player stall

const SECT_SHOP_ITEMS = [
    { id: 'spirit_herbs', name: 'Spirit Herbs x10', cost: 30, qty: 10, rankReq: 0 },
    { id: 'iron_ore', name: 'Iron Ore x5', cost: 20, qty: 5, rankReq: 0 },
    { id: 'qi_pill', name: 'Qi Gathering Pill', cost: 50, qty: 1, rankReq: 0 },
    { id: 'healing_pill', name: 'Healing Pill', cost: 100, qty: 1, rankReq: 1 },
    { id: 'monster_core', name: 'Monster Core', cost: 80, qty: 1, rankReq: 1 },
    { id: 'foundation_pill', name: 'Foundation Pill', cost: 500, qty: 1, rankReq: 2 },
    { id: 'refined_essence', name: 'Refined Essence x3', cost: 150, qty: 3, rankReq: 2 }
];

const MYRIAD_MARKET_POOL = [
    { id: 'azure_robe', name: 'Azure Silk Robe', basePrice: 500, rarity: 3 },
    { id: 'dragon_scale', name: 'Dragon Scale', basePrice: 1000, rarity: 4 },
    { id: 'heavenly_silk', name: 'Heavenly Silk', basePrice: 300, rarity: 3 },
    { id: 'void_fragment', name: 'Void Fragment', basePrice: 2000, rarity: 5 },
    { id: 'phoenix_down', name: 'Phoenix Down', basePrice: 2500, rarity: 5 },
    { id: 'marrow_pill', name: 'Marrow Cleansing Pill', basePrice: 800, rarity: 4 },
    { id: 'frost_skin', name: 'Frost Skin', basePrice: 400, rarity: 3 },
    { id: 'tiger_bone', name: 'Tiger Bone', basePrice: 350, rarity: 3 }
];

const BLACK_MARKET_ITEMS = [
    { id: 'void_fragment', name: 'Void Fragment (Tainted)', basePrice: 1500, karmaLoss: 10 },
    { id: 'marrow_pill', name: 'Forbidden Marrow Pill', basePrice: 600, karmaLoss: 5 }
];

function renderMarketTab() {
    elements.tabContent.innerHTML = `
        <div class="home-container market-container">
            <nav class="sub-nav market-nav">
                <button class="sub-nav-btn ${state.market.marketSubTab === 'sect' ? 'active' : ''}" onclick="switchMarketSubTab('sect')">🏛️ Sect Exchange</button>
                <button class="sub-nav-btn ${state.market.marketSubTab === 'myriad' ? 'active' : ''}" onclick="switchMarketSubTab('myriad')">🏪 Myriad City</button>
                <button class="sub-nav-btn ${state.market.marketSubTab === 'black' ? 'active' : ''}" onclick="switchMarketSubTab('black')">🌑 Black Market</button>
                <button class="sub-nav-btn ${state.market.marketSubTab === 'stall' ? 'active' : ''}" onclick="switchMarketSubTab('stall')">📦 My Stall</button>
            </nav>
            <div class="sub-tab-content market-content" id="market-sub-content"></div>
        </div>
    `;
    renderMarketSubContent();
}

function switchMarketSubTab(subTab) {
    state.market.marketSubTab = subTab;
    renderMarketTab();
}

function renderMarketSubContent() {
    const container = document.getElementById('market-sub-content');
    if (!container) return;

    switch (state.market.marketSubTab) {
        case 'sect': container.innerHTML = getSectExchangeContent(); break;
        case 'myriad': container.innerHTML = getMyriadCityContent(); break;
        case 'black': container.innerHTML = getBlackMarketContent(); break;
        case 'stall': container.innerHTML = getPlayerStallContent(); break;
    }
}

function getSectExchangeContent() {
    let itemsHtml = '';
    SECT_SHOP_ITEMS.forEach((item, idx) => {
        const canBuy = state.scp >= item.cost && state.sectRank >= item.rankReq;
        const rankName = SECT_RANKS[item.rankReq]?.name || 'Outer Disciple';
        itemsHtml += `
            <div class="shop-item ${canBuy ? '' : 'disabled'}">
                <div class="shop-item-info">
                    <span class="item-name">${item.name}</span>
                    <span class="item-cost">💠 ${item.cost} SCP</span>
                    ${item.rankReq > 0 ? `<span class="item-req">Requires: ${rankName}</span>` : ''}
                </div>
                <button onclick="buySectItem(${idx})" ${canBuy ? '' : 'disabled'}>Buy</button>
            </div>
        `;
    });

    return `
        <div class="shop-panel sect-exchange">
            <div class="shop-header">
                <h3>🏛️ Sect Exchange</h3>
                <p class="shop-currency">Your SCP: <span class="currency-value">💠 ${Math.floor(state.scp)}</span></p>
            </div>
            <p class="shop-desc">Trade Sect Contribution Points for essential cultivation supplies.</p>
            <div class="shop-items">${itemsHtml}</div>
        </div>
    `;
}

function getMyriadCityContent() {
    refreshMyriadInventory();

    let itemsHtml = '';
    state.market.myriadCity.inventory.forEach((item, idx) => {
        const totalStones = state.spiritStones.low + state.spiritStones.mid * 100 + state.spiritStones.high * 10000;
        const canBuy = totalStones >= item.price;
        const grade = ITEM_GRADES[item.rarity];
        itemsHtml += `
            <div class="shop-item myriad-item ${canBuy ? '' : 'disabled'}" style="border-color: ${grade.color}">
                <div class="shop-item-info">
                    <span class="item-name" style="color: ${grade.color}">${item.name}</span>
                    <span class="item-grade">${grade.name} Grade</span>
                    <span class="item-cost">💎 ${item.price} Spirit Stones</span>
                </div>
                <button onclick="buyMyriadItem(${idx})" ${canBuy ? '' : 'disabled'}>Buy</button>
            </div>
        `;
    });

    const nextRefresh = Math.max(0, Math.floor((state.market.myriadCity.lastRefresh + state.market.myriadCity.refreshInterval - Date.now()) / 60000));

    return `
        <div class="shop-panel myriad-market">
            <div class="shop-header">
                <h3>🏪 Myriad City Market</h3>
                <p class="shop-currency">Spirit Stones: <span class="currency-value">💎 ${state.spiritStones.low} Low / ${state.spiritStones.mid} Mid</span></p>
            </div>
            <p class="shop-desc">Exotic goods from across the realm. Inventory refreshes in ${nextRefresh} minutes.</p>
            <button onclick="forceRefreshMyriad()" class="refresh-btn">🔄 Refresh (100 Spirit Stones)</button>
            <div class="shop-items">${itemsHtml}</div>
        </div>
    `;
}

function getBlackMarketContent() {
    const available = state.market.karma < -20 || isBloodMoon();

    if (!available) {
        return `
            <div class="shop-panel black-market locked">
                <div class="shop-header">
                    <h3>🌑 Black Market</h3>
                </div>
                <div class="locked-message">
                    <p>🔒 The shadows whisper no secrets to the righteous...</p>
                    <p>Karma: ${state.market.karma} (Need -20 or lower to access)</p>
                    <p>Or wait for the Blood Moon...</p>
                </div>
            </div>
        `;
    }

    let itemsHtml = '';
    BLACK_MARKET_ITEMS.forEach((item, idx) => {
        const canBuy = state.spiritStones.low >= item.basePrice;
        itemsHtml += `
            <div class="shop-item black-item ${canBuy ? '' : 'disabled'}">
                <div class="shop-item-info">
                    <span class="item-name forbidden">${item.name}</span>
                    <span class="item-cost">💎 ${item.basePrice} Spirit Stones</span>
                    <span class="karma-warning">⚠️ Karma -${item.karmaLoss}</span>
                </div>
                <button onclick="buyBlackMarketItem(${idx})" ${canBuy ? '' : 'disabled'}>Buy</button>
            </div>
        `;
    });

    return `
        <div class="shop-panel black-market">
            <div class="shop-header">
                <h3>🌑 Black Market</h3>
                <p class="karma-display">Karma: ${state.market.karma}</p>
            </div>
            <p class="shop-desc forbidden-text">Forbidden treasures... at a cost to your soul.</p>
            <div class="shop-items">${itemsHtml}</div>
        </div>
    `;
}

function getPlayerStallContent() {
    let listedHtml = '';
    if (state.market.playerStall.listed.length === 0) {
        listedHtml = '<p class="empty-stall">No items listed. Open inventory to list items for sale.</p>';
    } else {
        state.market.playerStall.listed.forEach((listing, idx) => {
            const data = ITEMS_DB[listing.id];
            listedHtml += `
                <div class="stall-item">
                    <span>${data?.name || listing.id} x${listing.qty}</span>
                    <span>💎 ${listing.price}</span>
                    <button onclick="removeFromStall(${idx})">Remove</button>
                </div>
            `;
        });
    }

    return `
        <div class="shop-panel player-stall">
            <div class="shop-header">
                <h3>📦 Your Merchant Stall</h3>
                <p class="earnings">Earnings: 💎 ${state.market.playerStall.earnings} Spirit Stones</p>
            </div>
            <button onclick="collectEarnings()" ${state.market.playerStall.earnings > 0 ? '' : 'disabled'}>Collect Earnings</button>
            <h4>Listed Items</h4>
            <div class="stall-items">${listedHtml}</div>
        </div>
    `;
}

function buySectItem(idx) {
    const item = SECT_SHOP_ITEMS[idx];
    if (state.scp >= item.cost && state.sectRank >= item.rankReq) {
        state.scp -= item.cost;
        addToInventory(item.id, item.qty);
        showNotification(`Purchased ${item.name}!`);
        renderMarketTab();
    }
}

function refreshMyriadInventory() {
    const now = Date.now();
    if (state.market.myriadCity.inventory.length === 0 ||
        now - state.market.myriadCity.lastRefresh > state.market.myriadCity.refreshInterval) {
        generateMyriadInventory();
    }
}

function generateMyriadInventory() {
    state.market.myriadCity.inventory = [];
    const count = 4 + Math.floor(Math.random() * 4);
    const shuffled = [...MYRIAD_MARKET_POOL].sort(() => Math.random() - 0.5);

    for (let i = 0; i < Math.min(count, shuffled.length); i++) {
        const item = shuffled[i];
        const priceVar = 0.8 + Math.random() * 0.4;
        state.market.myriadCity.inventory.push({
            ...item,
            price: Math.floor(item.basePrice * priceVar)
        });
    }
    state.market.myriadCity.lastRefresh = Date.now();
}

function forceRefreshMyriad() {
    if (state.spiritStones.low >= 100) {
        state.spiritStones.low -= 100;
        generateMyriadInventory();
        showNotification('Market refreshed!');
        renderMarketTab();
    } else {
        showNotification('Not enough Spirit Stones!');
    }
}

function buyMyriadItem(idx) {
    const item = state.market.myriadCity.inventory[idx];
    if (state.spiritStones.low >= item.price) {
        state.spiritStones.low -= item.price;
        addToInventory(item.id, 1);
        state.market.myriadCity.inventory.splice(idx, 1);
        showNotification(`Purchased ${item.name}!`);
        renderMarketTab();
    }
}

function buyBlackMarketItem(idx) {
    const item = BLACK_MARKET_ITEMS[idx];
    if (state.spiritStones.low >= item.basePrice) {
        state.spiritStones.low -= item.basePrice;
        state.market.karma -= item.karmaLoss;
        addToInventory(item.id, 1);
        showNotification(`Purchased ${item.name}. Your karma darkens...`);
        renderMarketTab();
    }
}

function isBloodMoon() {
    return new Date().getHours() % 7 === 0;
}

function collectEarnings() {
    if (state.market.playerStall.earnings > 0) {
        state.spiritStones.low += state.market.playerStall.earnings;
        showNotification(`Collected 💎 ${state.market.playerStall.earnings} Spirit Stones!`);
        state.market.playerStall.earnings = 0;
        renderMarketTab();
    }
}

function removeFromStall(idx) {
    const listing = state.market.playerStall.listed[idx];
    addToInventory(listing.id, listing.qty);
    state.market.playerStall.listed.splice(idx, 1);
    showNotification('Item removed from stall.');
    renderMarketTab();
}

function processStallSales(dt) {
    if (state.market.playerStall.listed.length === 0) return;

    state.market.playerStall.listed.forEach((listing, idx) => {
        const sellChance = 0.005 * dt * (1 + state.luck / 50);
        if (Math.random() < sellChance) {
            state.market.playerStall.earnings += listing.price;
            state.market.playerStall.listed.splice(idx, 1);
        }
    });
}

function checkWanderingMerchant() {
    if (state.market.wanderingMerchant.active) {
        if (Date.now() > state.market.wanderingMerchant.expiresAt) {
            state.market.wanderingMerchant.active = false;
            state.market.wanderingMerchant.inventory = [];
        }
    } else {
        if (Math.random() < 0.00001 * state.luck) {
            spawnWanderingMerchant();
        }
    }
}

function spawnWanderingMerchant() {
    state.market.wanderingMerchant.active = true;
    state.market.wanderingMerchant.expiresAt = Date.now() + (15 * 60 * 1000);
    state.market.wanderingMerchant.inventory = [
        { id: 'marrow_pill', name: 'Marrow Cleansing Pill', price: 500, qty: 1 },
        { id: 'space_stone', name: 'Space Stone', price: 1000, qty: 1 }
    ];
    showNotification('🔮 A mysterious merchant has appeared!');
}
