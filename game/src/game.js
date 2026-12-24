import { WORLD, DISTRICTS, LANDMARKS, ROADS, BUILDINGS, NPCS, QUESTS, isWater, districtAt, nearestRoadDist, buildScenery } from './world.js';
import { createRng } from './rng.js';
import { sfx } from './audio.js';
import { phaseTint } from './art.js';

export function createGame(seed = 7) {
    const rng = createRng(seed);
    const npcs = NPCS.map(n => ({
        ...n,
        homeX: n.x,
        homeY: n.y,
        phase: rng.range(0, Math.PI * 2),
        dir: 1,
        moving: true
    }));

    return {
        seed,
        t: 0,
        mode: 'title', // title | play | map | pause | win
        player: {
            x: 1560,
            y: 1720,
            vx: 0,
            vy: 0,
            dir: 1,
            walkPhase: 0,
            moving: false,
            vehicle: 'foot', // foot | scooter | boat
            sprinting: false,
            speed: 0,
            colour: '#20b2aa',
            hat: 'hat',
            lantern: true
        },
        scooter: {
            x: 1660,
            y: 1180,
            angle: 0,
            parked: true
        },
        boat: {
            x: 1600,
            y: 2010,
            angle: -Math.PI / 2
        },
        npcs,
        scenery: buildScenery(seed),
        questIndex: 0,
        progress: 0,
        coins: 12,
        lanternsLit: 0,
        timeMin: 9 * 60 + 20,
        weather: 'sunny',
        weatherTimer: 90,
        dialogue: null, // {name, role, lines, line}
        banner: null, // {text, sub, until}
        district: 'Harbor Town',
        objective: QUESTS[0].target,
        questNpcId: 'bram',
        waypoint: null,
        lampGlow: 0,
        windmillAngle: 0,
        windmillFixed: false,
        lighthouseLit: false,
        message: '',
        messageUntil: 0,
        prompt: '',
        stats: { steps: 0, rides: 0, sails: 0, talks: 0 },
        frozen: false
    };
}

export function currentQuest(g) {
    return QUESTS[g.questIndex] || null;
}

export function setWaypoint(g, x, y) {
    g.waypoint = { x, y };
    g.message = 'Waypoint set';
    g.messageUntil = g.t + 2;
}

export function clearWaypoint(g) {
    g.waypoint = null;
}

export function pressInteract(g) {
    if (g.frozen || g.mode !== 'play') return;

    // Dialogue active
    if (g.dialogue) {
        g.dialogue.line++;
        if (g.dialogue.line >= g.dialogue.lines.length) {
            const endedNpcId = g.dialogue.npcId;
            g.dialogue = null;
            // Check quest completion on dialogue close with quest NPC
            const q = currentQuest(g);
            if (q && (q.kind === 'talk' || q.kind === 'repair') && g.questNpcId === endedNpcId) {
                completeQuest(g);
            }
        }
        return;
    }

    // Check Windmill repair / Wren
    const q = currentQuest(g);
    if (q && (q.kind === 'repair' || q.id === 5) && !g.windmillFixed) {
        const wm = LANDMARKS.find(l => l.kind === 'windmill');
        const wren = g.npcs.find(n => n.id === 'wren');
        const nearWm = wm && Math.hypot(g.player.x - wm.x, g.player.y - wm.y) < 70;
        const nearWren = wren && Math.hypot(g.player.x - wren.x, g.player.y - wren.y) < 65;
        if (nearWm || nearWren) {
            g.windmillFixed = true;
            sfx('quest');
            completeQuest(g);
            return;
        }
    }

    // Check Lighthouse light
    if (q && (q.kind === 'light' || q.id === 6)) {
        const lh = LANDMARKS.find(l => l.kind === 'lighthouse');
        if (lh && Math.hypot(g.player.x - lh.x, g.player.y - lh.y) < 110) {
            g.lighthouseLit = true;
            g.lanternsLit = 6;
            sfx('win');
            g.mode = 'win';
            return;
        }
    }

    // Check NPCs
    for (const n of g.npcs) {
        if (Math.hypot(g.player.x - n.x, g.player.y - n.y) < 65) {
            g.stats.talks++;
            sfx('talk');
            g.dialogue = { npcId: n.id, name: n.name, role: n.role, lines: n.lines, line: 0 };
            return;
        }
    }

    // Check nearby lamps at dusk/night
    if (g.scenery && g.scenery.lamps) {
        for (const l of g.scenery.lamps) {
            if (!l.lit && Math.hypot(g.player.x - l.x, g.player.y - l.y) < 40) {
                l.lit = true;
                g.coins += 1;
                sfx('coin');
                g.message = 'Lamp lit! +1 coin';
                g.messageUntil = g.t + 2.5;
                return;
            }
        }
    }
}

export function pressVehicle(g) {
    if (g.frozen || g.mode !== 'play') return;

    if (g.player.vehicle !== 'foot') {
        // Dismount
        if (g.player.vehicle === 'boat') {
            // Find nearby land or dock
            let nearestDock = null;
            let minDist = Infinity;
            for (const l of LANDMARKS) {
                if (l.kind === 'dock') {
                    const d = Math.hypot(g.player.x - l.x, g.player.y - l.y);
                    if (d < minDist) { minDist = d; nearestDock = l; }
                }
            }
            if (minDist < 120 || !isWater(g.player.x, g.player.y)) {
                g.player.vehicle = 'foot';
                if (nearestDock && minDist < 120) {
                    g.player.x = nearestDock.x + 30;
                    g.player.y = nearestDock.y;
                }
                sfx('mount');
            } else {
                g.message = 'Sail to a dock or shallow shore to step ashore!';
                g.messageUntil = g.t + 3;
            }
        } else {
            // Scooter dismount
            g.player.vehicle = 'foot';
            sfx('mount');
        }
        return;
    }

    // Mount scooter
    const ds = Math.hypot(g.player.x - g.scooter.x, g.player.y - g.scooter.y);
    if (ds < 75) {
        g.player.vehicle = 'scooter';
        g.stats.rides++;
        sfx('mount');
        return;
    }

    // Mount boat
    const db = Math.hypot(g.player.x - g.boat.x, g.player.y - g.boat.y);
    if (db < 90) {
        g.player.vehicle = 'boat';
        g.stats.sails++;
        sfx('splash');
        return;
    }

    g.message = 'Scooter is parked at Market Square; Boat is at Harbor Dock.';
    g.messageUntil = g.t + 3;
}

function completeQuest(g) {
    const q = currentQuest(g);
    if (!q) return;
    const reward = 15 + g.questIndex * 5;
    g.coins += reward;
    g.banner = {
        text: `Quest Complete: ${q.title}`,
        sub: `Reward: +${reward} coins`,
        until: g.t + 3.5
    };
    g.questIndex++;
    g.progress = 0;
    updateObjective(g);
    sfx('quest');
}

export function updateObjective(g) {
    const q = currentQuest(g);
    if (!q) {
        g.objective = null;
        g.questNpcId = null;
        return;
    }
    g.questNpcId = null;
    if (q.kind === 'talk') {
        if (q.id === 1) g.questNpcId = 'bram';
        else if (q.id === 2) g.questNpcId = 'sella';
        else if (q.id === 5) g.questNpcId = 'wren';
        else if (q.id === 6) g.questNpcId = 'lighthouse';

        const npc = NPCS.find(n => n.id === g.questNpcId);
        if (npc) {
            g.objective = { x: npc.x, y: npc.y, label: npc.name };
        } else {
            g.objective = q.target;
        }
    } else if (q.kind === 'repair') {
        g.questNpcId = 'wren';
        const wm = LANDMARKS.find(l => l.kind === 'windmill');
        g.objective = wm ? { x: wm.x, y: wm.y, label: 'Windmill' } : q.target;
    } else if (q.kind === 'light') {
        g.questNpcId = 'lighthouse';
        const lh = LANDMARKS.find(l => l.kind === 'lighthouse');
        g.objective = lh ? { x: lh.x, y: lh.y, label: 'Lighthouse' } : q.target;
    } else if (q.kind === 'collect-berry' && g.scenery) {
        const untaken = g.scenery.berries.find(b => !b.taken);
        g.objective = untaken ? { x: untaken.x, y: untaken.y, label: 'Sunberry' } : q.target;
    } else if (q.kind === 'collect-gear' && g.scenery) {
        const untaken = g.scenery.gears.find(gr => !gr.taken);
        g.objective = untaken ? { x: untaken.x, y: untaken.y, label: 'Wind Gear' } : q.target;
    } else {
        g.objective = q.target;
    }
}

export function updateGame(g, dt, input) {
    if (g.frozen) return;

    if (!g.scenery) {
        g.scenery = buildScenery(g.seed);
        updateObjective(g);
    }

    g.t += dt;

    if (g.mode === 'title') {
        g.windmillAngle += dt * 0.5;
        return;
    }

    if (g.mode === 'pause' || g.mode === 'win') {
        return;
    }

    // Time & weather
    g.timeMin += dt * 2.2;
    if (g.timeMin >= 1440) g.timeMin -= 1440;
    const tint = phaseTint(g.timeMin);
    g.lampGlow = tint.lampGlow;

    if (g.windmillFixed || g.windmillAngle > 0.01) {
        g.windmillAngle += dt * (g.windmillFixed ? 2.5 : 0.8);
    }

    // Weather cycle
    g.weatherTimer -= dt;
    if (g.weatherTimer <= 0) {
        g.weatherTimer = 120;
        g.weather = g.weather === 'sunny' ? 'cloudy' : g.weather === 'cloudy' ? 'rain' : 'sunny';
    }

    // Banner & Message expiry
    if (g.banner && g.t > g.banner.until) g.banner = null;
    if (g.message && g.t > g.messageUntil) g.message = '';

    // Movement input
    let mx = 0, my = 0;
    if (input.up) my -= 1;
    if (input.down) my += 1;
    if (input.left) mx -= 1;
    if (input.right) mx += 1;
    const len = Math.hypot(mx, my);
    if (len > 0) { mx /= len; my /= len; }

    const p = g.player;
    p.sprinting = input.sprint;

    let targetSpeed = 0;
    let maxSpeed = 0;

    if (p.vehicle === 'foot') {
        maxSpeed = p.sprinting ? 340 : 235;
    } else if (p.vehicle === 'scooter') {
        const onRoad = nearestRoadDist(p.x, p.y) < 60;
        maxSpeed = onRoad ? 620 : 300;
    } else if (p.vehicle === 'boat') {
        maxSpeed = 380;
    }

    if (len > 0) {
        targetSpeed = maxSpeed;
        p.dir = mx >= 0 ? 1 : -1;
        p.moving = true;
        p.walkPhase += dt * (p.sprinting ? 14 : 10);
        if (p.vehicle === 'scooter') {
            g.scooter.angle = Math.atan2(my, mx);
        } else if (p.vehicle === 'boat') {
            g.boat.angle = Math.atan2(my, mx);
        }
    } else {
        p.moving = false;
    }

    // Smooth velocity
    p.speed += (targetSpeed - p.speed) * Math.min(1, dt * 10);
    const vx = mx * p.speed;
    const vy = my * p.speed;

    // Movement & Collision
    if (vx !== 0 || vy !== 0) {
        let newX = p.x + vx * dt;
        let newY = p.y + vy * dt;

        // Bounds clamp
        newX = Math.max(80, Math.min(WORLD.w - 80, newX));
        newY = Math.max(80, Math.min(WORLD.h - 80, newY));

        const checkCollision = (cx, cy) => {
            // Water check for foot/scooter
            if (p.vehicle !== 'boat' && isWater(cx, cy)) {
                // Allow near docks
                let nearDock = false;
                for (const l of LANDMARKS) {
                    if (l.kind === 'dock' && Math.hypot(cx - l.x, cy - l.y) < 55) nearDock = true;
                }
                if (!nearDock) return true;
            }
            // Land check for boat
            if (p.vehicle === 'boat' && !isWater(cx, cy)) {
                let nearDock = false;
                for (const l of LANDMARKS) {
                    if (l.kind === 'dock' && Math.hypot(cx - l.x, cy - l.y) < 80) nearDock = true;
                }
                if (!nearDock) return true;
            }
            // Buildings
            for (const b of BUILDINGS) {
                if (cx > b.x - 6 && cx < b.x + b.w + 6 && cy > b.y - 6 && cy < b.y + b.h + 6) return true;
            }
            // Landmark solids
            for (const l of LANDMARKS) {
                if ((l.kind === 'lighthouse' || l.kind === 'clocktower' || l.kind === 'windmill' || l.kind === 'fountain') &&
                    Math.hypot(cx - l.x, cy - l.y) < 32) return true;
            }
            return false;
        };

        // Slide collision test (try X then Y)
        if (!checkCollision(newX, p.y)) {
            p.x = newX;
        }
        if (!checkCollision(p.x, newY)) {
            p.y = newY;
        }

        if (p.vehicle === 'scooter') {
            g.scooter.x = p.x;
            g.scooter.y = p.y;
        } else if (p.vehicle === 'boat') {
            g.boat.x = p.x;
            g.boat.y = p.y;
        }

        if (p.moving && p.vehicle === 'foot') {
            g.stats.steps += Math.hypot(vx * dt, vy * dt);
        }
    }

    // District change notification
    const curDist = districtAt(p.x, p.y);
    if (curDist !== g.district) {
        g.district = curDist;
        const dObj = DISTRICTS.find(d => d.name === curDist);
        g.banner = {
            text: curDist,
            sub: dObj ? `Landmark of Tidevale` : `Exploring the open world`,
            until: g.t + 3
        };
    }

    // NPC wander & idle
    for (const n of g.npcs) {
        n.phase += dt * 0.8;
        n.x = n.homeX + Math.sin(n.phase) * 35;
        n.y = n.homeY + Math.cos(n.phase * 0.7) * 20;
    }

    // Collectibles collection check
    const q = currentQuest(g);
    if (g.scenery) {
        // Berries
        for (const b of g.scenery.berries) {
            if (!b.taken && Math.hypot(p.x - b.x, p.y - b.y) < 40) {
                b.taken = true;
                g.coins += 2;
                sfx('coin');
                g.message = 'Collected Sunberry (+2 coins)!';
                g.messageUntil = g.t + 2;
                if (q && q.kind === 'collect-berry') {
                    g.progress++;
                    if (g.progress >= q.need) completeQuest(g);
                    else updateObjective(g);
                }
            }
        }
        // Gears
        for (const gr of g.scenery.gears) {
            if (!gr.taken && Math.hypot(p.x - gr.x, p.y - gr.y) < 40) {
                gr.taken = true;
                g.coins += 5;
                sfx('coin');
                g.message = 'Collected Wind Gear (+5 coins)!';
                g.messageUntil = g.t + 2;
                if (q && q.kind === 'collect-gear') {
                    g.progress++;
                    if (g.progress >= q.need) completeQuest(g);
                    else updateObjective(g);
                }
            }
        }
    }

    // Proximity Prompts
    g.prompt = '';
    if (g.dialogue) {
        g.prompt = 'E — Next line';
    } else {
        // Check NPC prompt
        let nearNpc = false;
        for (const n of g.npcs) {
            if (Math.hypot(p.x - n.x, p.y - n.y) < 65) {
                g.prompt = `E — Talk to ${n.name} (${n.role})`;
                nearNpc = true;
                break;
            }
        }
        if (!nearNpc) {
            if (q && (q.kind === 'repair' || q.id === 5)) {
                const wm = LANDMARKS.find(l => l.kind === 'windmill');
                const wren = g.npcs.find(n => n.id === 'wren');
                const nearWm = wm && Math.hypot(p.x - wm.x, p.y - wm.y) < 70;
                const nearWren = wren && Math.hypot(p.x - wren.x, p.y - wren.y) < 65;
                if (nearWm || nearWren) {
                    g.prompt = 'E — Repair the windmill';
                }
            } else if (q && (q.kind === 'light' || q.id === 6)) {
                const lh = LANDMARKS.find(l => l.kind === 'lighthouse');
                if (lh && Math.hypot(p.x - lh.x, p.y - lh.y) < 110) {
                    g.prompt = 'E — Light the Great Lantern';
                }
            } else if (p.vehicle !== 'foot') {
                g.prompt = 'F — Step off vehicle';
            } else if (Math.hypot(p.x - g.scooter.x, p.y - g.scooter.y) < 75) {
                g.prompt = 'F — Ride the Scooter';
            } else if (Math.hypot(p.x - g.boat.x, p.y - g.boat.y) < 90) {
                g.prompt = 'F — Sail the Boat';
            } else if (g.scenery && g.scenery.lamps.some(l => !l.lit && Math.hypot(p.x - l.x, p.y - l.y) < 40)) {
                g.prompt = 'E — Light Street Lamp';
            }
        }
    }
}
