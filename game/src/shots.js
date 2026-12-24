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
        g.questIndex = 2;
        g.progress = 0;
        g.coins = 42;
        g.timeMin = 17 * 60 + 50; // Golden hour
        g.weather = 'sunny';
        g.district = 'Market Square';
        g.player.vehicle = 'scooter';
        g.player.x = 1600;
        g.player.y = 1300;
        g.player.angle = -Math.PI / 2; // Heading north towards fountain/clocktower/Sella
        g.scooter.x = 1600;
        g.scooter.y = 1300;
        g.scooter.angle = -Math.PI / 2;
        g.questNpcId = 'sella';
        g.banner = {
            text: 'Market Square',
            sub: 'Stalls, fountain, clock tower & Sella',
            until: 9999
        };
        g.prompt = 'F — Step off the scooter';
        g.dialogue = null;
        g.waypoint = null;
    } else if (name === 'harbor') {
        g.questIndex = 1;
        g.progress = 0;
        g.coins = 20;
        g.timeMin = 9 * 60 + 20; // Morning
        g.weather = 'sunny';
        g.district = 'Harbor Town';
        g.player.vehicle = 'boat';
        g.player.x = 1900;
        g.player.y = 1960; // Open water near harbor & lighthouse
        g.boat.x = 1900;
        g.boat.y = 1960;
        g.boat.angle = -Math.PI / 4;
        g.questNpcId = 'bram';
        g.banner = {
            text: 'Harbor Town',
            sub: 'Dock, fishing boats and the lighthouse',
            until: 9999
        };
        g.prompt = '';
        const bram = NPCS.find(n => n.id === 'bram');
        g.dialogue = {
            npcId: bram.id,
            name: bram.name,
            role: bram.role,
            lines: bram.lines,
            line: 0
        };
        g.waypoint = null;
    } else if (name === 'highlands') {
        g.questIndex = 4;
        g.progress = 2; // 2/3 gears collected
        g.coins = 35;
        g.timeMin = 18 * 60 + 40; // Dusk
        g.weather = 'sunny';
        g.district = 'Pine Highlands';
        g.player.vehicle = 'foot';
        g.player.x = 700;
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
        g.questIndex = 3;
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
        g.scenery.gears[0].x = 790;
        g.scenery.gears[0].y = 560;
        g.scenery.gears[0].taken = false;
    }

    const tint = phaseTint(g.timeMin);
    g.lampGlow = tint.lampGlow;
    updateObjective(g);

    return true;
}

