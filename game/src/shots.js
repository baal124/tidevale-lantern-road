import { NPCS, QUESTS, buildScenery } from './world.js';
import { phaseTint } from './art.js';
import { updateObjective } from './game.js';

export function applyShot(g, name) {
    g.frozen = true;
    g.t = 12.5;
    g.scenery = null; // will be built by buildScenery

    // Reset NPC wander positions
    g.npcs = NPCS.map(n => ({
        ...n,
        homeX: n.x,
        homeY: n.y,
        phase: 0,
        dir: 1,
        moving: false
    }));

    if (name === 'title') {
        g.mode = 'title';
        g.scenery = buildScenery(g.seed);
        const tint = phaseTint(g.timeMin || 12 * 60);
        g.lampGlow = tint.lampGlow;
        return true;
    }

    g.mode = 'play';

    if (name === 'market') {
        g.questIndex = 1; // Quest 2: deliver oil to Sella
        g.progress = 0;
        g.coins = 34;
        g.timeMin = 17 * 60 + 30; // Golden hour
        g.weather = 'sunny';
        g.district = 'Market Square';
        g.player.vehicle = 'foot';
        g.player.x = 1560;
        g.player.y = 1340;
        g.player.angle = -Math.PI / 2; // Facing north
        g.scooter.x = 1650;
        g.scooter.y = 1360;
        g.scooter.angle = 0;
        g.scooter.parked = true;
        g.questNpcId = 'sella';
        g.banner = {
            text: 'Market Square',
            sub: 'Fountain, stalls, clock tower & Sella',
            until: 9999
        };
        g.prompt = 'F — Ride the scooter';
        g.dialogue = null;
        g.waypoint = null;
    } else if (name === 'harbor') {
        g.questIndex = 0; // Quest 1: The Lantern Oil
        g.progress = 0;
        g.coins = 20;
        g.timeMin = 9 * 60 + 20; // Morning
        g.weather = 'sunny';
        g.district = 'Harbor Town';
        g.player.vehicle = 'boat';
        g.player.x = 1980;
        g.player.y = 1920; // Open water
        g.boat.x = 1980;
        g.boat.y = 1920;
        g.boat.angle = -Math.PI / 4;
        g.questNpcId = 'bram';
        g.banner = {
            text: 'Harbor Town',
            sub: 'Dock, fishing boats and the lighthouse',
            until: 9999
        };
        g.prompt = 'F — Step ashore at the dock';
        g.dialogue = null; // NO dialogue open
        g.waypoint = null;
    } else if (name === 'highlands') {
        g.questIndex = 3; // Quest 4: Three Wind Gears
        g.progress = 2; // 2/3 gears collected
        g.coins = 35;
        g.timeMin = 17 * 60 + 40; // Golden hour 17:40
        g.weather = 'sunny';
        g.district = 'Pine Highlands';
        g.player.vehicle = 'foot';
        g.player.x = 690;
        g.player.y = 560;
        g.questNpcId = 'wren';
        g.banner = {
            text: 'Pine Highlands',
            sub: 'Windmill path and wind gears',
            until: 9999
        };
        g.prompt = 'E — Pick up the wind gear';
        g.dialogue = null;
        g.waypoint = null;
    } else if (name === 'map') {
        g.mode = 'map';
        g.questIndex = 2; // Quest 3: Five Sunberries
        g.progress = 3; // 3/5 berries collected
        g.coins = 50;
        g.timeMin = 12 * 60; // Midday
        g.weather = 'sunny';
        g.district = 'Sunberry Farm';
        g.player.vehicle = 'foot';
        g.player.x = 2460;
        g.player.y = 1040;
        g.questNpcId = 'pella';
        g.banner = null;
        g.prompt = '';
        g.dialogue = null;
        g.waypoint = { x: 2220, y: 1820 };
    } else {
        return false;
    }

    g.scenery = buildScenery(g.seed);

    // For highlands shot, ensure one untaken gear is placed ~90px from player and clearly visible
    if (name === 'highlands' && g.scenery && g.scenery.gears && g.scenery.gears.length > 0) {
        g.scenery.gears[0].x = g.player.x + 90;
        g.scenery.gears[0].y = g.player.y;
        g.scenery.gears[0].taken = false;
    }

    const tint = phaseTint(g.timeMin);
    g.lampGlow = tint.lampGlow;
    updateObjective(g);

    return true;
}
