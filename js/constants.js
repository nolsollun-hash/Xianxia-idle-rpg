// ======================= GAME CONSTANTS =======================
// All static game data - items, realms, enemies, skills, etc.

// Item Rarity Grades
const ITEM_GRADES = {
    1: { name: 'Mortal', color: '#888888' },
    2: { name: 'Earth', color: '#2ecc71' },
    3: { name: 'Spirit', color: '#3498db' },
    4: { name: 'Heaven', color: '#9b59b6' },
    5: { name: 'Immortal', color: '#f1c40f' },
    6: { name: 'Chaos', color: '#e74c3c' }
};

// Master Item Database
const ITEMS_DB = {
    // Resources (stackable)
    spirit_herbs: { id: 'spirit_herbs', name: 'Spirit Herbs', cat: 'resources', grade: 1, stack: 9999, desc: 'Common herbs infused with spiritual energy.', origin: 'Tranquil Forest' },
    monster_core: { id: 'monster_core', name: 'Monster Core', cat: 'resources', grade: 2, stack: 999, desc: 'The crystallized essence of a defeated beast.', origin: 'Combat Drops' },
    iron_ore: { id: 'iron_ore', name: 'Iron Ore', cat: 'resources', grade: 1, stack: 999, desc: 'Raw ore suitable for basic forging.', origin: 'Mystic Cave' },
    spirit_stones_low: { id: 'spirit_stones_low', name: 'Spirit Stones (Low)', cat: 'resources', grade: 1, stack: 9999, desc: 'Basic cultivation currency.', origin: 'Various' },
    dragon_scale: { id: 'dragon_scale', name: 'Dragon Scale', cat: 'resources', grade: 4, stack: 99, desc: 'A scale from an Azure Dragon. Radiates ancient power.', origin: 'Azure Dragon Hatchling' },
    frost_skin: { id: 'frost_skin', name: 'Frost Skin', cat: 'resources', grade: 3, stack: 99, desc: 'Icy hide from a Frost Python.', origin: 'Thousand-Year Frost Python' },
    tiger_bone: { id: 'tiger_bone', name: 'Tiger Bone', cat: 'resources', grade: 3, stack: 99, desc: 'Bone filled with fierce yang energy.', origin: 'Tiger Demon General' },
    heavenly_silk: { id: 'heavenly_silk', name: 'Heavenly Silk', cat: 'resources', grade: 3, stack: 99, desc: 'Silk woven by celestial silkworms.', origin: 'Cloud Peaks' },
    refined_essence: { id: 'refined_essence', name: 'Refined Essence', cat: 'resources', grade: 2, stack: 999, desc: 'Purified herbal essence.', origin: 'Herb Garden' },
    void_fragment: { id: 'void_fragment', name: 'Void Fragment', cat: 'resources', grade: 5, stack: 10, desc: 'A shard of the void between worlds.', origin: 'Void-Rift Specter' },
    phoenix_down: { id: 'phoenix_down', name: 'Phoenix Down', cat: 'resources', grade: 5, stack: 10, desc: 'A feather that burns with eternal flame.', origin: 'Crimson Phoenix Maiden' },

    // Elixirs
    qi_pill: { id: 'qi_pill', name: 'Qi Gathering Pill', cat: 'elixirs', grade: 1, stack: 99, desc: 'Restores Qi over time.', effect: { type: 'qiRate', value: 0.5 } },
    healing_pill: { id: 'healing_pill', name: 'Healing Pill', cat: 'elixirs', grade: 2, stack: 99, desc: 'Restores 50 HP instantly.', effect: { type: 'heal', value: 50 } },
    foundation_pill: { id: 'foundation_pill', name: 'Foundation Pill', cat: 'elixirs', grade: 3, stack: 20, desc: '+5% Breakthrough Success.', effect: { type: 'breakthrough', value: 5 } },
    marrow_pill: { id: 'marrow_pill', name: 'Marrow Cleansing Pill', cat: 'elixirs', grade: 4, stack: 10, desc: 'Permanently increases Root Bone.', effect: { type: 'rootBone', value: 2 } },

    // Equipment - Weapons
    iron_sword: { id: 'iron_sword', name: 'Iron Sword', cat: 'equipment', grade: 1, slot: 'weapon', stats: { attack: 5 }, desc: 'A simple iron blade.', realmReq: 0, sellPrice: 10 },
    steel_blade: { id: 'steel_blade', name: 'Refined Steel Blade', cat: 'equipment', grade: 2, slot: 'weapon', stats: { attack: 12 }, desc: 'Well-forged steel with a keen edge.', realmReq: 0, sellPrice: 30 },
    spirit_sword: { id: 'spirit_sword', name: 'Spirit-Infused Sword', cat: 'equipment', grade: 3, slot: 'weapon', stats: { attack: 25, soulStrength: 3 }, desc: 'A blade that hums with spiritual energy.', realmReq: 1, sellPrice: 100 },
    dragon_blade: { id: 'dragon_blade', name: 'Dragon Scale Blade', cat: 'equipment', grade: 4, slot: 'weapon', stats: { attack: 50 }, desc: 'Forged with dragon scales, burns with inner fire.', realmReq: 2, element: 'fire', elementBonus: 15, sellPrice: 500 },
    void_saber: { id: 'void_saber', name: 'Void Saber', cat: 'equipment', grade: 5, slot: 'weapon', stats: { attack: 100, soulStrength: 10 }, desc: 'Cuts through the fabric of reality itself.', realmReq: 3, sellPrice: 2000 },
    jade_staff: { id: 'jade_staff', name: 'Jade Spirit Staff', cat: 'equipment', grade: 2, slot: 'weapon', stats: { attack: 8, soulStrength: 5 }, desc: 'A staff carved from spiritual jade.', realmReq: 0, sellPrice: 40 },

    // Equipment - Body Armor
    cloth_robe: { id: 'cloth_robe', name: 'Cultivator Robe', cat: 'equipment', grade: 1, slot: 'body', stats: { defense: 3 }, desc: 'Simple robes for beginning cultivators.', realmReq: 0, sellPrice: 8 },
    azure_robe: { id: 'azure_robe', name: 'Azure Silk Robe', cat: 'equipment', grade: 3, slot: 'body', stats: { defense: 10, soulStrength: 3 }, desc: 'Woven from heavenly silk.', realmReq: 1, sellPrice: 120 },
    golden_armor: { id: 'golden_armor', name: 'Golden Scale Armor', cat: 'equipment', grade: 4, slot: 'body', stats: { defense: 30, attack: 5 }, desc: 'Armor made from golden dragon scales.', realmReq: 2, sellPrice: 600 },
    celestial_robe: { id: 'celestial_robe', name: 'Celestial Emperor Robe', cat: 'equipment', grade: 5, slot: 'body', stats: { defense: 50, soulStrength: 20 }, desc: 'Worn by immortal emperors of old.', realmReq: 3, sellPrice: 2500 },

    // Equipment - Head
    leather_cap: { id: 'leather_cap', name: 'Leather Cap', cat: 'equipment', grade: 1, slot: 'head', stats: { defense: 2 }, desc: 'Basic head protection.', realmReq: 0, sellPrice: 5 },
    spirit_crown: { id: 'spirit_crown', name: 'Spirit Crown', cat: 'equipment', grade: 2, slot: 'head', stats: { defense: 5, soulStrength: 3 }, desc: 'Enhances mental focus.', realmReq: 0, sellPrice: 35 },
    jade_circlet: { id: 'jade_circlet', name: 'Jade Circlet', cat: 'equipment', grade: 3, slot: 'head', stats: { defense: 8, soulStrength: 8 }, desc: 'A circlet of pure jade.', realmReq: 1, sellPrice: 150 },
    phoenix_crown: { id: 'phoenix_crown', name: 'Phoenix Crown', cat: 'equipment', grade: 5, slot: 'head', stats: { soulStrength: 20, defense: 15 }, desc: 'Wreathed in immortal flames.', realmReq: 3, element: 'fire', elementBonus: 25, sellPrice: 3000 },

    // Equipment - Boots
    straw_sandals: { id: 'straw_sandals', name: 'Straw Sandals', cat: 'equipment', grade: 1, slot: 'boots', stats: { defense: 1 }, desc: 'Simple footwear.', realmReq: 0, sellPrice: 3 },
    cloud_boots: { id: 'cloud_boots', name: 'Cloud-Treading Boots', cat: 'equipment', grade: 2, slot: 'boots', stats: { defense: 4 }, desc: 'Walk as light as clouds.', realmReq: 0, sellPrice: 25 },
    wind_walkers: { id: 'wind_walkers', name: 'Wind Walker Boots', cat: 'equipment', grade: 3, slot: 'boots', stats: { defense: 7, attack: 3 }, desc: 'Move with the speed of wind.', realmReq: 1, sellPrice: 90 },
    void_boots: { id: 'void_boots', name: 'Void-Step Boots', cat: 'equipment', grade: 5, slot: 'boots', stats: { defense: 10 }, desc: 'Step through the void.', realmReq: 3, sellPrice: 1800 },

    // Equipment - Accessories
    wooden_charm: { id: 'wooden_charm', name: 'Wooden Charm', cat: 'equipment', grade: 1, slot: 'accessory1', stats: { soulStrength: 2 }, desc: 'A simple protective charm.', realmReq: 0, sellPrice: 5 },
    jade_pendant: { id: 'jade_pendant', name: 'Jade Pendant', cat: 'equipment', grade: 2, slot: 'accessory1', stats: { soulStrength: 5, defense: 2 }, desc: 'Carved from spirit jade.', realmReq: 0, sellPrice: 40 },
    dragon_ring: { id: 'dragon_ring', name: 'Dragon Blood Ring', cat: 'equipment', grade: 3, slot: 'accessory1', stats: { attack: 10, soulStrength: 5 }, desc: 'Contains a drop of dragon blood.', realmReq: 1, sellPrice: 200 },
    spirit_bracelet: { id: 'spirit_bracelet', name: 'Spirit Gathering Bracelet', cat: 'equipment', grade: 2, slot: 'accessory2', stats: { soulStrength: 4 }, desc: 'Helps gather ambient Qi.', realmReq: 0, sellPrice: 30 },
    phoenix_feather: { id: 'phoenix_feather', name: 'Phoenix Feather Ornament', cat: 'equipment', grade: 4, slot: 'accessory2', stats: { attack: 15, soulStrength: 10 }, desc: 'A genuine phoenix feather.', realmReq: 2, element: 'fire', elementBonus: 10, sellPrice: 800 },

    // Manuals
    cloud_breathing: { id: 'cloud_breathing', name: 'Cloud Breathing Manual', cat: 'manuals', grade: 2, desc: 'A fundamental technique to harmonize Qi flow.', techId: 'breathe_easy' },
    sword_intent: { id: 'sword_intent', name: 'Sword Intent Scripture', cat: 'manuals', grade: 3, desc: 'Contains the insights of an ancient sword master.', techId: 'sword_intent' },

    // Misc
    pill_dross: { id: 'pill_dross', name: 'Pill Dross', cat: 'misc', grade: 1, stack: 9999, desc: 'Residue from failed alchemy. Can be recycled for SCP.', origin: 'Alchemy Failures' },
    sect_token: { id: 'sect_token', name: 'Sect Contribution Token', cat: 'misc', grade: 2, stack: 999, desc: 'Proof of service to the Sect.', origin: 'Sect Missions' },
    space_stone: { id: 'space_stone', name: 'Space Stone', cat: 'misc', grade: 4, stack: 10, desc: 'Used to expand Spatial Ring capacity.', origin: 'Rare Drops' }
};

// Realm progression data
const REALM_DATA = [
    { name: "Qi Refining", baseQi: 100, multiplier: 1.5 },
    { name: "Foundation Building", baseQi: 1000, multiplier: 2 },
    { name: "Core Formation", baseQi: 10000, multiplier: 2.5 },
    { name: "Nascent Soul", baseQi: 100000, multiplier: 3 },
    { name: "Soul Formation", baseQi: 1000000, multiplier: 3.5 },
    { name: "Dao Seeking", baseQi: 10000000, multiplier: 4 },
    { name: "Immortal Ascension", baseQi: 100000000, multiplier: 5 }
];

// Techniques data
const TECHNIQUES_DATA = [
    { id: 'breathe_easy', name: "Cloud Breathing", cost: 50, qiRateMult: 1.2, desc: "A fundamental technique to harmonize Qi flow." },
    { id: 'iron_skin', name: "Iron Skin Mantra", cost: 200, defMult: 1.5, desc: "Toughens the physical body like iron." },
    { id: 'sword_intent', name: "Basic Sword Intent", cost: 500, atkMult: 1.5, desc: "A sharp insight into the way of the sword." }
];

// Exploration zones
const ZONES_DATA = [
    { name: "Tranquil Forest", realmReq: 0, resources: ['spirit_herbs', 'iron_ore'], danger: 0 },
    { name: "Mystic Cave", realmReq: 1, resources: ['monster_core', 'iron_ore', 'refined_essence'], danger: 10 },
    { name: "Cloud Peaks", realmReq: 2, resources: ['heavenly_silk', 'frost_skin', 'tiger_bone'], danger: 25 }
];

// Sect ranks
const SECT_RANKS = [
    { name: "Outer Disciple", realmReq: 0, scpReq: 0, benefits: "Basic chores, entry-level Qi rooms." },
    { name: "Inner Disciple", realmReq: 1, scpReq: 500, benefits: "Specialized halls, better pills." },
    { name: "Core Disciple", realmReq: 2, scpReq: 2000, benefits: "Personal cave estate, junior followers." },
    { name: "Sect Elder", realmReq: 3, scpReq: 10000, benefits: "Manage halls, passive income." },
    { name: "Sect Leader", realmReq: 6, scpReq: 50000, benefits: "Full control, war declarations." }
];

// Facility upgrade costs
const FACILITY_COSTS = {
    script: (lv) => 1000 * Math.pow(2, lv - 1),
    garden: (lv) => 1500 * Math.pow(2, lv - 1),
    mission: (lv) => 2000 * Math.pow(2, lv - 1)
};

// Life-Bound Artifact data
const LIFEBOUND_ARTIFACTS = {
    heavy_cauldron: {
        id: 'heavy_cauldron',
        name: "The Heavy Cauldron",
        icon: "🔥",
        focus: "Defense/Alchemy",
        baseStats: { defense: 20 },
        alchemyBonus: 15,
        abilities: ["Reduces pill toxicity gain by 20%", "Increases defense on breakthrough"],
        tierBonuses: { defense: 5 }
    },
    azure_sword: {
        id: 'azure_sword',
        name: "The Azure Sword",
        icon: "⚔️",
        focus: "Attack/Speed",
        baseStats: { attack: 25 },
        alchemyBonus: 0,
        abilities: ["10% critical hit chance", "Increases attack on breakthrough"],
        tierBonuses: { attack: 5 }
    },
    spirit_mirror: {
        id: 'spirit_mirror',
        name: "The Spirit Mirror",
        icon: "🪞",
        focus: "Magic/Crowd Control",
        baseStats: { soulStrength: 20 },
        alchemyBonus: 0,
        abilities: ["15% chance to reflect damage", "Increases soul strength on breakthrough"],
        tierBonuses: { soulStrength: 5 }
    }
};

const LIFEBOUND_TIER_XP = [0, 100, 300, 600, 1000, 1500, 2100, 2800, 3600, 4500];
const FEED_XP_BY_GRADE = { 1: 10, 2: 25, 3: 50, 4: 100, 5: 250, 6: 500 };

// Adventure log event templates
const ADVENTURE_EVENTS = [
    { msg: "Entered {zone}.", type: "travel" },
    { msg: "Found {item} x{qty}.", type: "loot" },
    { msg: "Defeated {enemy}.", type: "combat" },
    { msg: "Level of Spirit Qi in the area is {level}. Qi Gain {bonus}%.", type: "buff" },
    { msg: "A mysterious cave entrance appears nearby...", type: "grotto" },
    { msg: "Sensed a wandering merchant in the distance.", type: "merchant" },
    { msg: "The wind carries whispers of ancient secrets.", type: "flavor" },
    { msg: "Spiritual herbs are abundant here.", type: "gather" }
];
