import { createRng } from './rng.js';

export const WORLD = { w: 3200, h: 2200 };

export const DISTRICTS = [
    { id: 'highlands', name: 'Pine Highlands', x: 640, y: 500, r: 420, colour: '#2d4d2d' },
    { id: 'ruins', name: 'Crystal Ruins', x: 2560, y: 430, r: 380, colour: '#3d3d5d' },
    { id: 'farm', name: 'Sunberry Farm', x: 2520, y: 980, r: 460, colour: '#5d5d2d' },
    { id: 'market', name: 'Market Square', x: 1600, y: 1120, r: 340, colour: '#5d3d2d' },
    { id: 'lake', name: 'Willow Lake', x: 680, y: 1220, r: 400, colour: '#2d4d5d' },
    { id: 'harbor', name: 'Harbor Town', x: 1600, y: 1780, r: 440, colour: '#3d4d5d' }
];

export const LANDMARKS = [
    { id: 'lighthouse', name: 'Lighthouse', x: 2220, y: 1820, kind: 'lighthouse' },
    { id: 'clocktower', name: 'Clock Tower', x: 1600, y: 980, kind: 'clocktower' },
    { id: 'windmill', name: 'Windmill', x: 600, y: 400, kind: 'windmill' },
    { id: 'fountain', name: 'Fountain', x: 1600, y: 1120, kind: 'fountain' },
    { id: 'barn', name: 'Grand Barn', x: 2520, y: 860, kind: 'barn' },
    { id: 'ruins-arch', name: 'Ancient Arch', x: 2560, y: 430, kind: 'arch' },
    { id: 'bridge', name: 'Willow Bridge', x: 1420, y: 1480, kind: 'bridge' },
    { id: 'harbor-dock', name: 'Harbor Dock', x: 1600, y: 1960, kind: 'dock' },
    { id: 'lake-dock', name: 'Lake Dock', x: 860, y: 1220, kind: 'dock' }
];

// Roads form a loop and connect districts
export const ROADS = [
    // Market -> Harbor (via Bridge)
    [[1600, 1120], [1600, 1300], [1420, 1480], [1420, 1650], [1600, 1780]],
    // Market -> Highlands
    [[1600, 1120], [1300, 1000], [900, 800], [640, 500]],
    // Market -> Farm
    [[1600, 1120], [1900, 1100], [2200, 1050], [2520, 980]],
    // Farm -> Ruins
    [[2520, 980], [2560, 700], [2560, 430]],
    // Highlands -> Ruins (North Road)
    [[640, 500], [1200, 400], [1800, 350], [2200, 380], [2560, 430]],
    // Highlands -> Lake
    [[640, 500], [660, 800], [680, 1220]],
    // Lake -> Market
    [[680, 1220], [1000, 1200], [1300, 1180], [1600, 1120]],
    // Harbor -> Lighthouse Point
    [[1600, 1780], [1900, 1800], [2220, 1820]],
    // Farm -> Harbor (East Coast Road)
    [[2520, 980], [2600, 1300], [2500, 1600], [2200, 1750], [1600, 1780]]
];

export const BUILDINGS = [
    // Harbor
    { x: 1450, y: 1750, w: 60, h: 50, roof: '#8b4513', wall: '#deb887', label: 'FISH', kind: 'shop' },
    { x: 1530, y: 1750, w: 60, h: 50, roof: '#8b4513', wall: '#deb887', label: 'INN', kind: 'inn' },
    { x: 1670, y: 1750, w: 60, h: 50, roof: '#8b4513', wall: '#deb887', label: 'BAKE', kind: 'shop' },
    { x: 1750, y: 1750, w: 60, h: 50, roof: '#8b4513', wall: '#deb887', label: 'HOME', kind: 'house' },
    // Market
    { x: 1400, y: 950, w: 80, h: 60, roof: '#a52a2a', wall: '#f5f5dc', label: 'HALL', kind: 'hall' },
    { x: 1750, y: 950, w: 70, h: 50, roof: '#a52a2a', wall: '#f5f5dc', label: 'GEAR', kind: 'shop' },
    { x: 1400, y: 1250, w: 70, h: 50, roof: '#a52a2a', wall: '#f5f5dc', label: 'MAPS', kind: 'shop' },
    { x: 1750, y: 1250, w: 70, h: 50, roof: '#a52a2a', wall: '#f5f5dc', label: 'TEA', kind: 'shop' },
    // Highlands
    { x: 550, y: 550, w: 50, h: 40, roof: '#2f4f4f', wall: '#cd853f', label: 'CABIN', kind: 'cabin' },
    { x: 730, y: 450, w: 50, h: 40, roof: '#2f4f4f', wall: '#cd853f', label: 'WOOD', kind: 'cabin' },
    // Farm
    { x: 2520, y: 860, w: 100, h: 80, roof: '#800000', wall: '#d2b48c', label: 'BARN', kind: 'barn' },
    { x: 2400, y: 950, w: 60, h: 50, roof: '#800000', wall: '#d2b48c', label: 'FARM', kind: 'house' },
    // Lake
    { x: 860, y: 1150, w: 60, h: 50, roof: '#4682b4', wall: '#f0f8ff', label: 'BOAT', kind: 'boathouse' }
];

// Add more buildings to reach ~26
for (let i = 0; i < 13; i++) {
    const x = 1400 + (i % 4) * 150 + (i > 6 ? 400 : 0);
    const y = 1850 + Math.floor(i / 4) * 80;
    if (x < 1550 || x > 1650) { // Keep off harbor road
         BUILDINGS.push({ x, y, w: 50, h: 40, roof: '#555', wall: '#aaa', label: 'HOME', kind: 'house' });
    }
}

export const STALLS = [
    { x: 1600 + 170 * Math.cos(0), y: 1120 + 170 * Math.sin(0), colour: '#ff6347', label: 'BERRIES' },
    { x: 1600 + 170 * Math.cos(Math.PI/4), y: 1120 + 170 * Math.sin(Math.PI/4), colour: '#ffd700', label: 'LAMPS' },
    { x: 1600 + 170 * Math.cos(Math.PI/2), y: 1120 + 170 * Math.sin(Math.PI/2), colour: '#deb887', label: 'BREAD' },
    { x: 1600 + 170 * Math.cos(3*Math.PI/4), y: 1120 + 170 * Math.sin(3*Math.PI/4), colour: '#4682b4', label: 'MAPS' },
    { x: 1600 + 170 * Math.cos(Math.PI), y: 1120 + 170 * Math.sin(Math.PI), colour: '#ff69b4', label: 'FLOWERS' },
    { x: 1600 + 170 * Math.cos(5*Math.PI/4), y: 1120 + 170 * Math.sin(5*Math.PI/4), colour: '#00ced1', label: 'FISH' },
    { x: 1600 + 170 * Math.cos(3*Math.PI/2), y: 1120 + 170 * Math.sin(3*Math.PI/2), colour: '#708090', label: 'TOOLS' },
    { x: 1600 + 170 * Math.cos(7*Math.PI/4), y: 1120 + 170 * Math.sin(7*Math.PI/4), colour: '#800080', label: 'TEA' }
];

export const NPCS = [
    { id: 'bram', name: 'Bram', role: 'Harbor Master', x: 1560, y: 1880, colour: '#4a6fa5', hat: 'cap', lines: ["Welcome to Tidevale!", "The lighthouse needs oil.", "Check the harbor stores."] },
    { id: 'sella', name: 'Sella', role: 'Market Keeper', x: 1700, y: 1060, colour: '#a54a6f', hat: 'hood', lines: ["Fresh goods today!", "The road north is scenic.", "Watch for the crystals."] },
    { id: 'wren', name: 'Wren', role: 'Windmill Keeper', x: 700, y: 520, colour: '#6fa54a', hat: 'hat', lines: ["The wind is strong.", "I need some gears.", "Highlands are peaceful."] },
    { id: 'pella', name: 'Pella', role: 'Farmer', x: 2440, y: 1020, colour: '#a58a4a', hat: 'hat', lines: ["Harvest is soon.", "Sunberries are ripe.", "The east road is fast."] },
    { id: 'orin', name: 'Orin', role: 'Ruin Scholar', x: 2480, y: 500, colour: '#6f4aa5', hat: 'hood', lines: ["Ancient magic here.", "The crystals glow.", "Mind the ruins."] },
    { id: 'mira', name: 'Mira', role: 'Fisher', x: 900, y: 1160, colour: '#4aa5a5', hat: 'cap', lines: ["Fish are biting.", "Nice day for a boat.", "Lake is deep here."] },
    { id: 'tomm', name: 'Tomm', role: 'Baker', x: 1480, y: 1200, colour: '#d2b48c', hat: 'cap', lines: ["Hot bread coming!", "Smell that yeast?", "Stay for a treat."] },
    { id: 'juno', name: 'Juno', role: 'Lamp Lighter', x: 2140, y: 1760, colour: '#ffd700', hat: 'hat', lines: ["Keeping it bright.", "Watch the beam.", "Night is coming."] }
];

export const QUESTS = [
    { id: 1, title: "The Lantern Oil", desc: "Talk to Bram at the harbor dock.", target: { x: 1560, y: 1880, label: "Bram" }, kind: 'talk', need: 1 },
    { id: 2, title: "Oil for the Market Lamps", desc: "Deliver oil to Sella at Market Square.", target: { x: 1700, y: 1060, label: "Sella" }, kind: 'talk', need: 1 },
    { id: 3, title: "Five Sunberries for the Festival", desc: "Collect 5 berries from Sunberry Farm.", target: { x: 2520, y: 980, label: "Farm" }, kind: 'collect-berry', need: 5 },
    { id: 4, title: "Three Wind Gears", desc: "Find 3 gears in the Highlands or Ruins.", target: { x: 600, y: 400, label: "Windmill" }, kind: 'collect-gear', need: 3 },
    { id: 5, title: "Wake the Windmill", desc: "Take gears to Wren in the Highlands.", target: { x: 700, y: 520, label: "Wren" }, kind: 'repair', need: 1 },
    { id: 6, title: "Light the Great Lantern", desc: "Light the lighthouse on the point.", target: { x: 2220, y: 1820, label: "Lighthouse" }, kind: 'light', need: 1 }
];

export function isWater(x, y) {
    // Island ellipse
    const dx = (x - 1600) / 1420;
    const dy = (y - 1100) / 920;
    const dist = dx * dx + dy * dy;
    
    // Wobbled edge
    const angle = Math.atan2(y - 1100, x - 1600);
    const wobble = 0.05 * Math.sin(8 * angle) + 0.02 * Math.sin(15 * angle);
    const inIsland = dist < (1 + wobble);

    // Willow Lake
    const ldx = (x - 640) / 300;
    const ldy = (y - 1220) / 210;
    const inLake = (ldx * ldx + ldy * ldy) < 1;

    // River
    const distToSegment = (px, py, x1, y1, x2, y2) => {
        const l2 = (x1 - x2) ** 2 + (y1 - y2) ** 2;
        if (l2 === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
        let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
        t = Math.max(0, Math.min(1, t));
        return Math.sqrt((px - (x1 + t * (x2 - x1))) ** 2 + (py - (y1 + t * (y2 - y1))) ** 2);
    };

    const d1 = distToSegment(x, y, 820, 1300, 1420, 1480);
    const d2 = distToSegment(x, y, 1420, 1480, 1560, 1900);
    const inRiver = Math.min(d1, d2) < 55;

    // Bridge is land
    const nearBridge = Math.sqrt((x - 1420) ** 2 + (y - 1480) ** 2) < 70;
    
    // Harbor bay
    const inBay = y > 1980 && x > 1300 && x < 1900;

    if (nearBridge) return false;
    if (inLake || inRiver || inBay) return true;
    return !inIsland;
}

export function buildScenery(seed = 7) {
    const rng = createRng(seed);
    const scenery = {
        trees: [], flowers: [], rocks: [], grass: [],
        berries: [], gears: [], lamps: [], crystals: [], sunflowers: []
    };

    const isOccupied = (x, y) => {
        for (const b of BUILDINGS) {
            if (x > b.x - 40 && x < b.x + b.w + 40 && y > b.y - 40 && y < b.y + b.h + 40) return true;
        }
        return false;
    };

    // Trees ~260
    for (let i = 0; i < 260; i++) {
        let x = rng.range(0, WORLD.w), y = rng.range(0, WORLD.h);
        if (!isWater(x, y) && !isOccupied(x, y)) {
            let kind = 'round';
            if (x < 1000 && y < 800) kind = 'pine';
            else if (x < 1000 && y > 1000) kind = 'willow';
            else if (y > 1700) kind = 'palm';
            scenery.trees.push({ x, y, s: rng.range(0.8, 1.4), kind });
        }
    }

    // Flowers ~300
    for (let i = 0; i < 300; i++) {
        let x = rng.range(0, WORLD.w), y = rng.range(0, WORLD.h);
        if (!isWater(x, y) && !isOccupied(x, y)) {
            scenery.flowers.push({ x, y, colour: rng.pick(['#ff69b4', '#ffd700', '#ffffff', '#87ceeb']) });
        }
    }

    // Rocks ~90
    for (let i = 0; i < 90; i++) {
        let x = rng.range(0, WORLD.w), y = rng.range(0, WORLD.h);
        if (!isWater(x, y) && !isOccupied(x, y)) {
            scenery.rocks.push({ x, y, s: rng.range(10, 30) });
        }
    }

    // Grass ~350
    for (let i = 0; i < 350; i++) {
        let x = rng.range(0, WORLD.w), y = rng.range(0, WORLD.h);
        if (!isWater(x, y) && !isOccupied(x, y)) {
            scenery.grass.push({ x, y });
        }
    }

    // Berries 9 around farm
    for (let i = 0; i < 9; i++) {
        scenery.berries.push({ id: i, x: 2520 + rng.range(-200, 200), y: 980 + rng.range(-200, 200), taken: false });
    }

    // Gears 5 around highlands + ruins
    for (let i = 0; i < 5; i++) {
        const area = rng.chance(0.5) ? { x: 640, y: 500 } : { x: 2560, y: 430 };
        scenery.gears.push({ id: i, x: area.x + rng.range(-150, 150), y: area.y + rng.range(-150, 150), taken: false });
    }

    // Lamps ~40 along roads
    for (const road of ROADS) {
        for (let i = 0; i < road.length - 1; i++) {
            const p1 = road[i], p2 = road[i+1];
            scenery.lamps.push({ x: (p1[0] + p2[0]) / 2 + 30, y: (p1[1] + p2[1]) / 2 + 30 });
        }
    }

    // Crystals ~26 ruins
    for (let i = 0; i < 26; i++) {
        scenery.crystals.push({
            x: 2560 + rng.range(-200, 200),
            y: 430 + rng.range(-200, 200),
            s: rng.range(5, 15),
            colour: rng.pick(['#00ffff', '#ff00ff', '#ffffff'])
        });
    }

    // Sunflowers ~70 farm rows
    for (let i = 0; i < 70; i++) {
        const row = Math.floor(i / 10);
        const col = i % 10;
        scenery.sunflowers.push({ x: 2400 + col * 30, y: 1100 + row * 40 });
    }

    return scenery;
}

export function districtAt(x, y) {
    if (isWater(x, y)) return "Open Water";
    for (const d of DISTRICTS) {
        const dist = Math.sqrt((x - d.x) ** 2 + (y - d.y) ** 2);
        if (dist < d.r) return d.name;
    }
    return "The Lantern Road";
}

export function nearestRoadDist(x, y) {
    let minDist = Infinity;
    const distToSegment = (px, py, x1, y1, x2, y2) => {
        const l2 = (x1 - x2) ** 2 + (y1 - y2) ** 2;
        if (l2 === 0) return Math.sqrt((px - x1) ** 2 + (py - y1) ** 2);
        let t = ((px - x1) * (x2 - x1) + (py - y1) * (y2 - y1)) / l2;
        t = Math.max(0, Math.min(1, t));
        return Math.sqrt((px - (x1 + t * (x2 - x1))) ** 2 + (py - (y1 + t * (y2 - y1))) ** 2);
    };

    for (const road of ROADS) {
        for (let i = 0; i < road.length - 1; i++) {
            minDist = Math.min(minDist, distToSegment(x, y, road[i][0], road[i][1], road[i+1][0], road[i+1][1]));
        }
    }
    return minDist;
}
