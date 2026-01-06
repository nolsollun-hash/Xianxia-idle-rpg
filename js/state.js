// ======================= GAME STATE =======================
// Central game state object - all game data lives here

const state = {
    // Core cultivation stats
    qi: 0,
    maxQi: 100,
    spiritualSense: 10,
    qiPerSec: 1,
    lastUpdate: Date.now(),
    realm: { id: 0, stage: 1, name: "Qi Refining", maxStage: 10 },
    unlockedZones: ["Tranquil Forest"],
    techniques: [],
    stats: { attack: 10, defense: 20, soulStrength: 5, rootBone: 10 },

    // Sect system
    scp: 0,
    sectRank: 0,
    sectFacilities: {
        scriptPavilion: { level: 1, progress: 0, currentSkill: null },
        herbGarden: { level: 1, plants: [], autoHarvest: false },
        missionHall: { level: 1, activeMissions: [] }
    },
    disciples: [],
    sectEvents: { nextTournament: 300, nextSiege: 600 },
    spiritVeinLevel: 1,
    isSectLeader: false,

    // Combat system
    combat: {
        hp: 100, maxHp: 100, qi: 50, maxQi: 50, sp: 100, maxSp: 100,
        stance: 'aggressive', sutra: ['basic_hit', null, null],
        active: false, enemy: null, domainProgress: 0, log: []
    },
    items: { pills: 3 },

    // Alchemy system
    alchemy: {
        cauldronTier: 1, flame: 'common', toxicity: 0, maxToxicity: 100,
        knownRecipes: ['qi_gathering_pill'], autoRefine: null
    },

    // Crafting system
    crafting: { forgeTier: 1, knownBlueprints: ['iron_sword'], equippedArtifact: null },

    // Inventory system
    inventory: [],
    invCapacity: 50,
    invOpen: false,
    invCategory: 'resources',
    equipped: { head: null, weapon: null, body: null, boots: null, accessory1: null, accessory2: null },
    spiritStones: { low: 100, mid: 0, high: 0, top: 0 },
    nurtureSlot: null,
    nurtureProgress: 0,
    autoSell: false,
    autoConsume: { enabled: false, threshold: 0.2, pillId: 'qi_gathering_pill' },

    // UI state
    activeTab: 'home',
    homeSubTab: 'spiritual',
    worldSubTab: 'gathering',

    // Character stats
    vitality: { hp: 100, maxHp: 100, qi: 50, maxQi: 50 },
    physique: 10,
    mentalSense: 10,
    comprehension: 10,
    pillToxicity: 0,
    maxPillToxicity: 100,
    karma: 0,
    luck: 10,

    // Elemental affinities (0-100)
    elements: { metal: 10, wood: 5, water: 15, fire: 20, earth: 10 },

    // Life-Bound Artifact
    lifeBoundArtifact: null,
    lifeBoundXp: 0,
    lifeBoundTier: 1,
    lifeBoundAbsorbedElements: [],
    lifeBoundQuest: { available: false, completed: false },

    // Enhanced Idle Mode System
    heartDemonStacks: 0,
    lastIdleModeSwitch: Date.now(),
    cloudyQi: 0,
    pureQi: 0,
    adventureLog: [],
    secretGrottoAvailable: false,
    equipmentDurability: {},
    idleMode: 'cultivation',

    // Karma System (Heavenly Alignment)
    karma: 0, // Range: -1000 to +1000
    karmaTitle: 'Neutral',
    karmicDebt: 0, // Accumulated negative karma debt
    heavenlySentinelTimer: 0, // Timer for sentinel spawns
    qiDeviationActive: false, // Debuff from demonic cultivation
    qiDeviationEndTime: 0,
    kickedFromSect: false,
    hasRogueSect: false,

    // Market system
    market: {
        sectExchange: { lastRestock: Date.now() },
        myriadCity: {
            inventory: [],
            lastRefresh: Date.now(),
            refreshInterval: 4 * 60 * 60 * 1000,
            pendingOrders: []
        },
        blackMarket: {
            available: false,
            inventory: [],
            nextAppearance: Date.now() + 86400000
        },
        playerStall: {
            listed: [],
            earnings: 0,
            manager: null
        },
        wanderingMerchant: {
            active: false,
            expiresAt: null,
            inventory: []
        },
        karma: 0,
        nextAuction: Date.now() + 86400000,
        marketSubTab: 'sect'
    }
};
