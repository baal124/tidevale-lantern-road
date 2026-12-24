import { WORLD, DISTRICTS, LANDMARKS, ROADS, BUILDINGS, STALLS, isWater } from './world.js';

export function phaseTint(timeMin) {
    const hour = (timeMin / 60) % 24;
    if (hour >= 5 && hour < 8) return { overlay: 'rgba(255, 200, 150, 0.2)', lampGlow: 0.5, label: 'Dawn' };
    if (hour >= 8 && hour < 17) return { overlay: 'rgba(0, 0, 0, 0)', lampGlow: 0, label: 'Day' };
    if (hour >= 17 && hour < 19) return { overlay: 'rgba(255, 170, 80, 0.25)', lampGlow: 0.4, label: 'Golden Hour' };
    if (hour >= 19 && hour < 21) return { overlay: 'rgba(80, 40, 140, 0.45)', lampGlow: 0.85, label: 'Dusk' };
    return { overlay: 'rgba(10, 20, 40, 0.65)', lampGlow: 1, label: 'Night' };
}

export function drawCharacter(ctx, x, y, opts = {}) {
    const { colour = '#20b2aa', hat = 'hat', dir = 0, walkPhase = 0, moving = false, lantern = true, scale = 1.35 } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Soft Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath();
    ctx.ellipse(0, 2, 12, 6, 0, 0, Math.PI * 2);
    ctx.fill();

    const bob = moving ? Math.abs(Math.sin(walkPhase * 12)) * 6 : 0;
    const legSwing = moving ? Math.sin(walkPhase * 12) * 12 : 0;

    // Legs / Boots
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-4, -4); ctx.lineTo(-4 + legSwing, 4);
    ctx.moveTo(4, -4); ctx.lineTo(4 - legSwing, 4);
    ctx.stroke();

    // Body (Cloak with trim)
    ctx.fillStyle = colour;
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(-14, -2 - bob);
    ctx.lineTo(14, -2 - bob);
    ctx.lineTo(18, -38 - bob);
    ctx.lineTo(-18, -38 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Cloak trim
    ctx.strokeStyle = '#ffd700';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-18, -38 - bob); ctx.lineTo(18, -38 - bob);
    ctx.stroke();

    // Scarf
    ctx.fillStyle = '#cc3333';
    ctx.beginPath();
    ctx.roundRect(-10, -38 - bob, 20, 6, 3);
    ctx.fill(); ctx.stroke();

    // Head & Face
    ctx.fillStyle = '#ffdbac';
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(0, -48 - bob, 11, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Eyes & Smile
    ctx.fillStyle = '#222';
    ctx.fillRect(-4, -51 - bob, 2, 3);
    ctx.fillRect(2, -51 - bob, 2, 3);
    ctx.beginPath();
    ctx.arc(0, -45 - bob, 4, 0, Math.PI);
    ctx.stroke();

    // Hat
    if (hat === 'hat') { // Straw hat
        ctx.fillStyle = '#d2b48c';
        ctx.beginPath();
        ctx.ellipse(0, -56 - bob, 24, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -58 - bob, 9, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
    } else if (hat === 'cap') {
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(0, -56 - bob, 11, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(0, -56 - bob, 16, 4);
    } else if (hat === 'hood') {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(0, -52 - bob, 13, Math.PI * 1.05, Math.PI * 1.95);
        ctx.fill();
        ctx.stroke();
    }

    // Lantern
    if (lantern) {
        const lx = 20 * (dir >= 0 ? 1 : -1);
        const ly = -28 - bob;
        ctx.strokeStyle = '#333';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx - 6, ly); ctx.lineTo(lx + 6, ly);
        ctx.lineTo(lx, ly - 12); ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = '#ffff66';
        ctx.beginPath();
        ctx.arc(lx, ly - 5, 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        // Warm Glow Halo
        const grad = ctx.createRadialGradient(lx, ly - 5, 0, lx, ly - 5, 30);
        grad.addColorStop(0, 'rgba(255, 255, 100, 0.6)');
        grad.addColorStop(1, 'rgba(255, 200, 50, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly - 5, 30, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

export function drawScooter(ctx, x, y, angle, riderColour, playerOpts = {}) {
    ctx.save();
    ctx.translate(x, y);

    // 1. Draw vehicle first (rotated)
    ctx.save();
    ctx.rotate(angle);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(-28, -12, 56, 24);

    // Wheels
    ctx.fillStyle = '#222';
    ctx.beginPath(); ctx.arc(-20, 0, 8, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(20, 0, 8, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = '#888';
    ctx.beginPath(); ctx.arc(-20, 0, 3, 0, Math.PI*2); ctx.fill();
    ctx.beginPath(); ctx.arc(20, 0, 3, 0, Math.PI*2); ctx.fill();

    // Floorboard & Body
    ctx.fillStyle = '#e63946';
    ctx.strokeStyle = '#1d3557';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-24, -10, 48, 20, 6);
    ctx.fill(); ctx.stroke();

    // Front Shield / Steering Column
    ctx.fillStyle = '#f1faee';
    ctx.fillRect(12, -16, 8, 14);
    ctx.strokeRect(12, -16, 8, 14);

    // Handlebar & Headlamp
    ctx.strokeStyle = '#1d3557';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(15, -16); ctx.lineTo(15, 16);
    ctx.stroke();
    // Headlamp Glow
    ctx.fillStyle = '#ffb703';
    ctx.beginPath(); ctx.arc(18, -18, 5, 0, Math.PI*2); ctx.fill();

    ctx.restore();

    // 2. Draw rider character seated above vehicle at readable size, upright (not rotated sideways)
    drawCharacter(ctx, 0, -8, { colour: riderColour, hat: playerOpts.hat || 'cap', scale: 1.3, lantern: false, dir: playerOpts.dir || 1 });

    ctx.restore();
}

export function drawBoat(ctx, x, y, angle, playerOpts = {}) {
    ctx.save();
    ctx.translate(x, y);

    // 1. Draw vehicle first (rotated)
    ctx.save();
    ctx.rotate(angle);

    // Wake / Shadow
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.beginPath(); ctx.ellipse(-15, 0, 50, 30, 0, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.beginPath(); ctx.ellipse(0, 0, 42, 22, 0, 0, Math.PI*2); ctx.fill();

    // Wooden Hull
    ctx.fillStyle = '#8b5a2b';
    ctx.strokeStyle = '#2b1810';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-45, -20); ctx.lineTo(30, -20); ctx.lineTo(50, 0); ctx.lineTo(30, 20); ctx.lineTo(-45, 20); ctx.closePath();
    ctx.fill(); ctx.stroke();

    // Benches / Interior
    ctx.fillStyle = '#a0522d';
    ctx.fillRect(-12, -18, 6, 36);
    ctx.fillRect(18, -18, 6, 36);

    // Mast & Sail
    ctx.fillStyle = '#333';
    ctx.fillRect(-2, -3, 4, 6);
    ctx.fillStyle = '#fdfcdc';
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -3); ctx.lineTo(0, -50); ctx.lineTo(30, -25); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Teal stripe on sail
    ctx.fillStyle = '#20b2aa';
    ctx.beginPath();
    ctx.moveTo(5, -20); ctx.lineTo(15, -30); ctx.lineTo(20, -25); ctx.lineTo(10, -15); ctx.closePath();
    ctx.fill();

    // Bow Lantern
    ctx.fillStyle = '#ffd700';
    ctx.beginPath(); ctx.arc(45, 0, 4, 0, Math.PI*2); ctx.fill();

    ctx.restore();

    // 2. Draw rider character seated above vehicle at readable size, upright (not rotated sideways)
    drawCharacter(ctx, -5, -6, { colour: playerOpts.colour || '#20b2aa', hat: playerOpts.hat || 'cap', scale: 1.3, lantern: false, dir: playerOpts.dir || 1 });

    ctx.restore();
}

export function drawScene(ctx, g, cam) {
    const tint = phaseTint(g.timeMin);
    
    // 1. Water Background with rich gradient & animated waves
    const seaGrad = ctx.createRadialGradient(WORLD.w/2 - cam.x, WORLD.h/2 - cam.y, 0, WORLD.w/2 - cam.x, WORLD.h/2 - cam.y, WORLD.w);
    seaGrad.addColorStop(0, '#1d3557');
    seaGrad.addColorStop(0.6, '#14213d');
    seaGrad.addColorStop(1, '#0b132b');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    // Animated Waves & Shore Sparkle
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 55; i++) {
        const wx = (Math.sin(i * 123) * WORLD.w + g.t * 60) % WORLD.w;
        const wy = (Math.cos(i * 456) * WORLD.h + g.t * 40) % WORLD.h;
        ctx.beginPath();
        ctx.arc(wx, wy, 24, 0, Math.PI);
        ctx.stroke();
    }

    // 2. Island Ground Base (Sand Shore Ring)
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.08) {
        const wobble = 0.05 * Math.sin(8 * a) + 0.02 * Math.sin(15 * a);
        const r = 1 + wobble;
        const px = 1600 + 1440 * r * Math.cos(a);
        const py = 1100 + 940 * r * Math.sin(a);
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.fillStyle = '#e9d8a6'; // Rich Sand Shore
    ctx.fill();
    ctx.strokeStyle = '#bb9457';
    ctx.lineWidth = 14;
    ctx.stroke();

    // Grass Mask & Layered Grass Patches
    ctx.save();
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.08) {
        const wobble = 0.05 * Math.sin(8 * a) + 0.02 * Math.sin(15 * a);
        const r = 1 + wobble;
        const px = 1600 + 1380 * r * Math.cos(a);
        const py = 1100 + 880 * r * Math.sin(a);
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.clip();
    
    ctx.fillStyle = '#38a3a5'; // Lush Base Grass
    ctx.fillRect(0, 0, WORLD.w, WORLD.h);
    
    // District Ground Identities & Large Soft Patches in 3 Greens
    const patchGreens = ['#2b9348', '#55a630', '#80b918', '#2d6a4f'];
    for (const d of DISTRICTS) {
        const g2 = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
        g2.addColorStop(0, patchGreens[d.x % patchGreens.length] + 'aa');
        g2.addColorStop(0.7, patchGreens[(d.y) % patchGreens.length] + '55');
        g2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g2;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI*2); ctx.fill();
    }

    // Market Stone Plaza (Big paved circle around fountain)
    ctx.fillStyle = '#b0c4de';
    ctx.strokeStyle = '#778899';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(1600, 1200, 160, 0, Math.PI*2); ctx.fill(); ctx.stroke();
    // Plaza Ring pattern
    ctx.strokeStyle = '#4682b4';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(1600, 1200, 110, 0, Math.PI*2); ctx.stroke();
    ctx.beginPath(); ctx.arc(1600, 1200, 60, 0, Math.PI*2); ctx.stroke();

    // Harbor Boardwalk
    ctx.fillStyle = '#deb887';
    ctx.strokeStyle = '#8b4513';
    ctx.lineWidth = 3;
    ctx.fillRect(1650, 1920, 280, 80);
    ctx.strokeRect(1650, 1920, 280, 80);
    // Plank lines on boardwalk
    ctx.strokeStyle = '#a0522d';
    ctx.lineWidth = 2;
    for (let bx = 1660; bx < 1920; bx += 20) {
        ctx.beginPath(); ctx.moveTo(bx, 1920); ctx.lineTo(bx, 2000); ctx.stroke();
    }
    // Barrels & crates on boardwalk
    ctx.fillStyle = '#8b4513';
    ctx.fillRect(1670, 1940, 24, 30);
    ctx.fillStyle = '#cd853f';
    ctx.fillRect(1710, 1945, 25, 25);
    ctx.fillRect(1745, 1940, 28, 28);
    // Coiled rope circle
    ctx.strokeStyle = '#daa520';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.arc(1820, 1960, 14, 0, Math.PI*2); ctx.stroke();

    // Farm Striped Crop Rows in 3 Colours + Sunflowers
    const cropColours = ['#f4a261', '#e9c46a', '#2a9d8f'];
    let cIdx = 0;
    for (let x = 2300; x < 2800; x += 35) {
        ctx.fillStyle = cropColours[cIdx % cropColours.length];
        ctx.fillRect(x, 800, 20, 420);
        cIdx++;
    }
    // Sunflowers in farm
    for (let sx = 2320; sx < 2780; sx += 70) {
        for (let sy = 830; sy < 1180; sy += 90) {
            ctx.fillStyle = '#2b9348';
            ctx.fillRect(sx+4, sy+10, 4, 15);
            ctx.fillStyle = '#ffd166';
            ctx.beginPath(); ctx.arc(sx+6, sy+10, 9, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#582f0e';
            ctx.beginPath(); ctx.arc(sx+6, sy+10, 4, 0, Math.PI*2); ctx.fill();
        }
    }

    // Highlands Rocky Grey-Brown Tint & Boulders
    ctx.fillStyle = 'rgba(112, 128, 144, 0.35)';
    ctx.beginPath(); ctx.ellipse(750, 600, 280, 200, 0, 0, Math.PI*2); ctx.fill();
    // Boulders
    const boulders = [[620,520], [840,480], [680,720], [810,650]];
    boulders.forEach(([bx, by]) => {
        ctx.fillStyle = '#6c757d';
        ctx.strokeStyle = '#343a40';
        ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(bx, by, 22, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#adb5bd';
        ctx.beginPath(); ctx.arc(bx-6, by-6, 8, 0, Math.PI*2); ctx.fill();
    });

    // Ruins Pale Stone Slabs & Glowing Crystals
    ctx.fillStyle = '#e9ecef';
    ctx.strokeStyle = '#ced4da';
    ctx.lineWidth = 2;
    ctx.fillRect(2300, 1600, 180, 140);
    ctx.strokeRect(2300, 1600, 180, 140);
    // Glowing Crystals in ruins
    const crystals = [[2340, 1640], [2420, 1690], [2380, 1710]];
    crystals.forEach(([cx, cy]) => {
        ctx.fillStyle = '#4cc9f0';
        ctx.beginPath();
        ctx.moveTo(cx, cy-18); ctx.lineTo(cx+10, cy); ctx.lineTo(cx, cy+18); ctx.lineTo(cx-10, cy);
        ctx.closePath();
        ctx.fill();
        const cGlow = ctx.createRadialGradient(cx, cy, 0, cx, cy, 25);
        cGlow.addColorStop(0, 'rgba(76, 201, 240, 0.7)');
        cGlow.addColorStop(1, 'rgba(76, 201, 240, 0)');
        ctx.fillStyle = cGlow;
        ctx.beginPath(); ctx.arc(cx, cy, 25, 0, Math.PI*2); ctx.fill();
    });

    // Lake & River
    ctx.fillStyle = '#1d3557';
    ctx.beginPath(); ctx.ellipse(640, 1220, 320, 220, 0, 0, Math.PI*2); ctx.fill();
    // Lake Sandy Shore Ring
    ctx.strokeStyle = '#e9d8a6';
    ctx.lineWidth = 12;
    ctx.beginPath(); ctx.ellipse(640, 1220, 310, 210, 0, 0, Math.PI*2); ctx.stroke();

    // River
    ctx.lineWidth = 120; ctx.lineCap = 'round'; ctx.strokeStyle = '#1d3557';
    ctx.beginPath(); ctx.moveTo(820, 1300); ctx.lineTo(1420, 1480); ctx.lineTo(1560, 1900); ctx.stroke();

    ctx.restore(); // End grass mask

    // 3. Roads (Warm sand with darker edge lines, dashed centre, occasional edge stones, wooden signposts)
    for (const road of ROADS) {
        // Road edges
        ctx.lineWidth = 36;
        ctx.strokeStyle = '#b08968';
        ctx.lineJoin = 'round';
        ctx.beginPath();
        road.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.stroke();

        // Road main
        ctx.lineWidth = 30;
        ctx.strokeStyle = '#dda15e';
        ctx.beginPath();
        road.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.stroke();

        // Dashed centre line
        ctx.lineWidth = 3;
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
        ctx.setLineDash([12, 12]);
        ctx.beginPath();
        road.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.stroke();
        ctx.setLineDash([]);
    }

    // Wooden Signposts at district centres
    DISTRICTS.forEach(d => {
        ctx.fillStyle = '#8b5a2b';
        ctx.fillRect(d.x - 4, d.y - 45, 8, 45);
        ctx.fillStyle = '#f4e4bc';
        ctx.strokeStyle = '#5c3a21';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(d.x - 55, d.y - 65, 110, 26, 4);
        ctx.fill(); ctx.stroke();
        ctx.fillStyle = '#2c1810';
        ctx.font = 'bold 12px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(d.name, d.x, d.y - 48);
    });

    // 4. Scenery & Buildings & Landmarks (Depth Sorted)
    const drawables = [];
    const trees = (g.scenery && g.scenery.trees) || [];
    trees.forEach(t => drawables.push({ y: t.y, draw: () => {
        // Soft Tree Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath(); ctx.ellipse(t.x, t.y + 4, 18*t.s, 9*t.s, 0, 0, Math.PI*2); ctx.fill();

        // Trunk
        ctx.fillStyle = '#8b5a2b';
        ctx.fillRect(t.x - 4*t.s, t.y - 20*t.s, 8*t.s, 22*t.s);

        if (t.kind === 'pine') {
            // 3 stacked dark-green tiers with highlight
            const ts = t.s;
            ctx.fillStyle = '#1b4332';
            ctx.strokeStyle = '#081c15';
            ctx.lineWidth = 2;
            // Bottom tier
            ctx.beginPath(); ctx.moveTo(t.x, t.y-50*ts); ctx.lineTo(t.x-26*ts, t.y-20*ts); ctx.lineTo(t.x+26*ts, t.y-20*ts); ctx.closePath(); ctx.fill(); ctx.stroke();
            // Middle tier
            ctx.beginPath(); ctx.moveTo(t.x, t.y-75*ts); ctx.lineTo(t.x-20*ts, t.y-45*ts); ctx.lineTo(t.x+20*ts, t.y-45*ts); ctx.closePath(); ctx.fill(); ctx.stroke();
            // Top tier
            ctx.beginPath(); ctx.moveTo(t.x, t.y-95*ts); ctx.lineTo(t.x-14*ts, t.y-70*ts); ctx.lineTo(t.x+14*ts, t.y-70*ts); ctx.closePath(); ctx.fill(); ctx.stroke();
            // Highlight
            ctx.fillStyle = '#40916c';
            ctx.beginPath(); ctx.moveTo(t.x, t.y-92*ts); ctx.lineTo(t.x-6*ts, t.y-73*ts); ctx.lineTo(t.x, t.y-73*ts); ctx.closePath(); ctx.fill();
        } else if (t.kind === 'willow') {
            // Willow drooping strands
            ctx.fillStyle = '#52b788';
            ctx.beginPath(); ctx.arc(t.x, t.y - 45*t.s, 28*t.s, 0, Math.PI*2); ctx.fill();
            ctx.strokeStyle = '#40916c';
            ctx.lineWidth = 2;
            for(let w = -20; w <= 20; w += 10) {
                ctx.beginPath(); ctx.moveTo(t.x + w*t.s, t.y - 45*t.s); ctx.quadraticCurveTo(t.x + w*t.s*1.3, t.y - 15*t.s, t.x + w*t.s*0.8, t.y); ctx.stroke();
            }
        } else {
            // Round tree with 3 overlapping canopy circles in 2 greens + fruit dots
            ctx.fillStyle = '#2d6a4f';
            ctx.beginPath(); ctx.arc(t.x - 12*t.s, t.y - 42*t.s, 20*t.s, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(t.x + 12*t.s, t.y - 42*t.s, 20*t.s, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#40916c';
            ctx.beginPath(); ctx.arc(t.x, t.y - 58*t.s, 22*t.s, 0, Math.PI*2); ctx.fill();
            // Fruit dots
            ctx.fillStyle = '#e76f51';
            ctx.beginPath(); ctx.arc(t.x - 8*t.s, t.y - 50*t.s, 4, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(t.x + 10*t.s, t.y - 45*t.s, 4, 0, Math.PI*2); ctx.fill();
            ctx.beginPath(); ctx.arc(t.x + 3*t.s, t.y - 62*t.s, 4, 0, Math.PI*2); ctx.fill();
        }
    }}));

    // Buildings (~1.5x larger than footprint: cream walls, shaded side, big roof, ridge line, chimney, door, 2 windows, awning, sign board)
    BUILDINGS.forEach(b => drawables.push({ y: b.y + b.h, draw: () => {
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.25)';
        ctx.fillRect(b.x - 8, b.y - 8, b.w + 16, b.h + 16);

        // Walls (Cream with shaded side)
        ctx.fillStyle = '#fdfcdc';
        ctx.strokeStyle = '#222'; ctx.lineWidth = 3.5;
        ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeRect(b.x, b.y, b.w, b.h);

        // Shaded right side
        ctx.fillStyle = 'rgba(0,0,0,0.08)';
        ctx.fillRect(b.x + b.w - 18, b.y, 18, b.h);

        // Door
        ctx.fillStyle = '#654321';
        ctx.fillRect(b.x + b.w/2 - 14, b.y + b.h - 45, 28, 45);
        ctx.strokeRect(b.x + b.w/2 - 14, b.y + b.h - 45, 28, 45);

        // 2 Windows (warm lit when lampGlow high)
        ctx.fillStyle = tint.lampGlow > 0.3 ? '#ffea00' : '#8ecae6';
        ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
        ctx.fillRect(b.x + 18, b.y + 25, 24, 32); ctx.strokeRect(b.x + 18, b.y + 25, 24, 32);
        ctx.fillRect(b.x + b.w - 42, b.y + 25, 24, 32); ctx.strokeRect(b.x + b.w - 42, b.y + 25, 24, 32);

        // Chimney
        ctx.fillStyle = '#bc6c25';
        ctx.fillRect(b.x + b.w - 35, b.y - 32, 16, 32);
        ctx.strokeRect(b.x + b.w - 35, b.y - 32, 16, 32);

        // Roof (Two-tone, ridge line)
        ctx.fillStyle = b.roof;
        ctx.beginPath();
        ctx.moveTo(b.x - 12, b.y); ctx.lineTo(b.x + b.w + 12, b.y);
        ctx.lineTo(b.x + b.w/2, b.y - 55); ctx.closePath();
        ctx.fill(); ctx.stroke();

        // Sign board with bold label (fitted to text width + 16px, height 20, font bold 13, attached at building front)
        ctx.font = 'bold 13px monospace';
        const btw = ctx.measureText(b.label).width;
        const bsw = btw + 16;
        const bsh = 20;
        ctx.fillStyle = '#ffb703';
        ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
        ctx.fillRect(b.x + b.w/2 - bsw/2, b.y + b.h - 18, bsw, bsh);
        ctx.strokeRect(b.x + b.w/2 - bsw/2, b.y + b.h - 18, bsw, bsh);
        ctx.fillStyle = '#2c1810'; ctx.textAlign = 'center';
        ctx.fillText(b.label, b.x + b.w/2, b.y + b.h - 4.5);
    }}));

    // Stalls in market/world
    STALLS.forEach(s => drawables.push({ y: s.y + 30, draw: () => {
        // Striped canopy
        ctx.fillStyle = '#e63946'; ctx.fillRect(s.x - 30, s.y - 30, 60, 15);
        ctx.fillStyle = '#f1faee'; ctx.fillRect(s.x - 20, s.y - 30, 20, 15);
        // Counter & crates
        ctx.fillStyle = '#a0522d'; ctx.fillRect(s.x - 25, s.y - 15, 50, 25);
        ctx.fillStyle = '#e9c46a'; ctx.fillRect(s.x - 18, s.y - 10, 12, 12);
        ctx.fillStyle = '#2a9d8f'; ctx.fillRect(s.x + 6, s.y - 10, 12, 12);
        // Sign board (fitted to text width + 16px, height 20, font bold 13, attached at stall front)
        ctx.font = 'bold 13px monospace';
        const stw = ctx.measureText(s.label).width;
        const ssw = stw + 16;
        const ssh = 20;
        ctx.fillStyle = '#ffb703';
        ctx.strokeStyle = '#222'; ctx.lineWidth = 2;
        ctx.fillRect(s.x - ssw/2, s.y - 6, ssw, ssh);
        ctx.strokeRect(s.x - ssw/2, s.y - 6, ssw, ssh);
        ctx.fillStyle = '#2c1810'; ctx.textAlign = 'center';
        ctx.fillText(s.label, s.x, s.y + 7.5);
    }}));

    // Landmarks BIG and unmistakable
    LANDMARKS.forEach(l => drawables.push({ y: l.y, draw: () => {
        if (l.kind === 'lighthouse') {
            // Tapered red/white striped tower ~150px tall, gallery + lamp room with glowing lamp, rotating beam
            ctx.fillStyle = '#fff'; ctx.strokeStyle = '#222'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(l.x-24, l.y); ctx.lineTo(l.x-14, l.y-140); ctx.lineTo(l.x+14, l.y-140); ctx.lineTo(l.x+24, l.y); ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Red stripes
            ctx.fillStyle = '#e63946';
            ctx.fillRect(l.x-19, l.y-40, 38, 25);
            ctx.fillRect(l.x-16, l.y-90, 32, 25);
            // Gallery & Lamp Room
            ctx.fillStyle = '#222'; ctx.fillRect(l.x-20, l.y-152, 40, 12);
            ctx.fillStyle = '#ffea00'; ctx.fillRect(l.x-14, l.y-178, 28, 26);
            ctx.strokeRect(l.x-14, l.y-178, 28, 26);
            // Rotating Beam when lampGlow > 0.25
            if (tint.lampGlow > 0.25) {
                ctx.save(); ctx.translate(l.x, l.y-165); ctx.rotate(g.t * 1.5);
                const beam = ctx.createRadialGradient(0,0,0, 220,0,450);
                beam.addColorStop(0, 'rgba(255, 255, 150, 0.85)');
                beam.addColorStop(1, 'rgba(255, 255, 150, 0)');
                ctx.fillStyle = beam;
                ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(450, -80); ctx.lineTo(450, 80); ctx.fill();
                ctx.restore();
            }
        } else if (l.kind === 'windmill') {
            // Stone tower ~120px, cap, 4 long lattice blades rotating with g.windmillAngle
            ctx.fillStyle = '#adb5bd'; ctx.strokeStyle = '#343a40'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.moveTo(l.x-22, l.y); ctx.lineTo(l.x-14, l.y-110); ctx.lineTo(l.x+14, l.y-110); ctx.lineTo(l.x+22, l.y); ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Cap roof
            ctx.fillStyle = '#6c757d'; ctx.beginPath(); ctx.arc(l.x, l.y-110, 16, Math.PI, 0); ctx.fill(); ctx.stroke();
            // Rotating blades
            ctx.save(); ctx.translate(l.x, l.y-110); ctx.rotate(g.windmillAngle);
            ctx.strokeStyle = '#fff'; ctx.lineWidth = 6;
            for(let i=0; i<4; i++) {
                ctx.rotate(Math.PI/2);
                ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(75,0); ctx.stroke();
                // Lattice mesh
                ctx.lineWidth = 2;
                for(let lx=15; lx<70; lx+=12) {
                    ctx.beginPath(); ctx.moveTo(lx, -6); ctx.lineTo(lx, 6); ctx.stroke();
                }
            }
            ctx.restore();
        } else if (l.kind === 'clocktower') {
            // Clock tower ~140px, big clock face, pointed roof
            ctx.fillStyle = '#e9ecef'; ctx.strokeStyle = '#333'; ctx.lineWidth = 4;
            ctx.fillRect(l.x-25, l.y-130, 50, 130); ctx.strokeRect(l.x-25, l.y-130, 50, 130);
            // Pointed roof
            ctx.fillStyle = '#b7094c';
            ctx.beginPath(); ctx.moveTo(l.x-30, l.y-130); ctx.lineTo(l.x+30, l.y-130); ctx.lineTo(l.x, l.y-165); ctx.closePath();
            ctx.fill(); ctx.stroke();
            // Clock face
            ctx.fillStyle = '#fff'; ctx.strokeStyle = '#333'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(l.x, l.y-80, 18, 0, Math.PI*2); ctx.fill(); ctx.stroke();
            // Hands
            ctx.save(); ctx.translate(l.x, l.y-80); ctx.rotate(g.timeMin * 0.01);
            ctx.strokeStyle = '#000'; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-12); ctx.stroke();
            ctx.rotate(Math.PI/3); ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(0,-10); ctx.stroke();
            ctx.restore();
        } else if (l.kind === 'fountain') {
            // Wide basin, centre pillar, animated water jets + sparkle
            ctx.fillStyle = '#adb5bd'; ctx.strokeStyle = '#495057'; ctx.lineWidth = 4;
            ctx.beginPath(); ctx.ellipse(l.x, l.y, 50, 25, 0, 0, Math.PI*2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#1d3557'; ctx.beginPath(); ctx.ellipse(l.x, l.y, 42, 20, 0, 0, Math.PI*2); ctx.fill();
            // Centre pillar & jets
            ctx.fillStyle = '#fff'; ctx.fillRect(l.x-6, l.y-30, 12, 35);
            ctx.fillStyle = '#8ecae6';
            for (let j = 0; j < 6; j++) {
                const jx = l.x + Math.sin(g.t*6 + j) * 20;
                const jy = l.y - 25 - Math.abs(Math.cos(g.t*4 + j)) * 25;
                ctx.beginPath(); ctx.arc(jx, jy, 4, 0, Math.PI*2); ctx.fill();
            }
        }
    }}));

    // Collectibles: Berry Bush (leafy mound + big red berries + gold sparkle ring)
    const bushes = (g.scenery && g.scenery.bushes) || [];
    bushes.forEach(b => drawables.push({ y: b.y, draw: () => {
        ctx.fillStyle = '#2d6a4f'; ctx.strokeStyle = '#1b4332'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, 16, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        // Berries
        ctx.fillStyle = '#e63946';
        ctx.beginPath(); ctx.arc(b.x-5, b.y-4, 5, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(b.x+6, b.y-2, 5, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(b.x, b.y+5, 5, 0, Math.PI*2); ctx.fill();
        // Gold sparkle ring
        ctx.strokeStyle = 'rgba(255, 215, 0, 0.7)'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.arc(b.x, b.y, 22 + Math.sin(g.t*5)*3, 0, Math.PI*2); ctx.stroke();
    }}));

    // Wind Gears (Big brass cog teeth + sparkle)
    const gears = (g.scenery && g.scenery.gears) || [];
    gears.forEach(ge => {
        if (!ge.taken) {
            drawables.push({ y: ge.y, draw: () => {
                ctx.save(); ctx.translate(ge.x, ge.y); ctx.rotate(g.t * 2);
                ctx.fillStyle = '#d4af37'; ctx.strokeStyle = '#5c4033'; ctx.lineWidth = 3;
                ctx.beginPath(); ctx.arc(0, 0, 16, 0, Math.PI*2); ctx.fill(); ctx.stroke();
                // Cog teeth
                for(let i=0; i<8; i++) {
                    ctx.rotate(Math.PI/4);
                    ctx.fillRect(-4, -22, 8, 8);
                }
                ctx.restore();
                // Sparkle ring
                ctx.strokeStyle = 'rgba(255, 255, 100, 0.8)'; ctx.lineWidth = 2;
                ctx.beginPath(); ctx.arc(ge.x, ge.y, 24 + Math.sin(g.t*6)*4, 0, Math.PI*2); ctx.stroke();
            }});
        }
    });

    // NPCs
    const npcs = g.npcs || [];
    npcs.forEach(n => drawables.push({ y: n.y, draw: () => {
        drawCharacter(ctx, n.x, n.y, { colour: n.colour, hat: n.hat, lantern: false, scale: 1.35 });
        // NPC Name label bold with dark outline
        ctx.font = 'bold 14px sans-serif';
        ctx.lineWidth = 3;
        ctx.strokeStyle = '#000';
        ctx.fillStyle = '#fff';
        ctx.strokeText(n.name, n.x, n.y - 72);
        ctx.fillText(n.name, n.x, n.y - 72);

        if (g.questNpcId === n.id) {
            // Quest '!' in a gold bubble bigger
            ctx.fillStyle = '#ffd700'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
            ctx.beginPath(); ctx.arc(n.x, n.y - 102, 16, 0, Math.PI*2); ctx.fill(); ctx.stroke();
            ctx.fillStyle = '#000'; ctx.font = 'bold 18px monospace'; ctx.textAlign = 'center';
            ctx.fillText('!', n.x, n.y - 95);
        }
    }}));

    // Parked Scooter & Boat when not mounted
    if (g.player.vehicle !== 'scooter' && g.scooter) {
        drawables.push({ y: g.scooter.y, draw: () => {
            drawScooter(ctx, g.scooter.x, g.scooter.y, g.scooter.angle || 0, '#e63946');
        }});
    }
    if (g.player.vehicle !== 'boat' && g.boat) {
        drawables.push({ y: g.boat.y, draw: () => {
            drawBoat(ctx, g.boat.x, g.boat.y, g.boat.angle || 0);
        }});
    }

    // Player
    drawables.push({ y: g.player.y, draw: () => {
        if (g.player.vehicle === 'scooter') {
            drawScooter(ctx, g.player.x, g.player.y, g.player.angle, g.player.colour, g.player);
            // Speed lines
            ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.moveTo(g.player.x - 35, g.player.y - 10); ctx.lineTo(g.player.x - 55, g.player.y - 15); ctx.stroke();
            ctx.beginPath(); ctx.moveTo(g.player.x - 35, g.player.y + 10); ctx.lineTo(g.player.x - 55, g.player.y + 15); ctx.stroke();
        } else if (g.player.vehicle === 'boat') {
            drawBoat(ctx, g.player.x, g.player.y, g.player.angle, g.player);
            // Wake foam
            ctx.fillStyle = 'rgba(255,255,255,0.6)';
            ctx.beginPath(); ctx.arc(g.player.x - 45, g.player.y, 8 + Math.sin(g.t*10)*3, 0, Math.PI*2); ctx.fill();
        } else {
            drawCharacter(ctx, g.player.x, g.player.y, g.player);
        }
    }});

    drawables.sort((a,b) => a.y - b.y).forEach(d => d.draw());

    // 5. Objective Marker: pulsing gold STAR with white outline + vertical light beam + ground ring
    if (g.objective) {
        ctx.save();
        ctx.translate(g.objective.x, g.objective.y);
        // Ground Ring
        ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(0, 0, 45 + Math.sin(g.t*6)*8, 0, Math.PI*2); ctx.stroke();
        // Vertical light beam
        const beam = ctx.createLinearGradient(0, -200, 0, 0);
        beam.addColorStop(0, 'rgba(255, 215, 0, 0)');
        beam.addColorStop(1, 'rgba(255, 215, 0, 0.45)');
        ctx.fillStyle = beam;
        ctx.fillRect(-15, -200, 30, 200);

        // Pulsing Gold Star with White Outline
        ctx.fillStyle = '#ffd700'; ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3;
        ctx.beginPath();
        const spikes = 5, outerR = 24 + Math.sin(g.t*8)*4, innerR = 11;
        for (let i = 0; i < spikes * 2; i++) {
            const r = (i % 2 === 0) ? outerR : innerR;
            const a = (i * Math.PI) / spikes - Math.PI / 2;
            const sx = Math.cos(a) * r, sy = Math.sin(a) * r;
            if (i === 0) ctx.moveTo(sx, sy); else ctx.lineTo(sx, sy);
        }
        ctx.closePath();
        ctx.fill(); ctx.stroke();
        ctx.restore();

        // Dotted Gold Route Trail in the world from player toward objective (short dashes, subtle, only within view)
        ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 3;
        ctx.setLineDash([8, 12]);
        ctx.beginPath();
        ctx.moveTo(g.player.x, g.player.y);
        ctx.lineTo(g.objective.x, g.objective.y);
        ctx.stroke();
        ctx.setLineDash([]);
    }

    ctx.restore(); // End world space

    // 6. Sky Ambience: Fireflies at dusk/night, rain streaks if weather rain
    if (tint.lampGlow > 0.4) {
        ctx.fillStyle = 'rgba(255, 255, 150, 0.8)';
        for (let f = 0; f < 25; f++) {
            const fx = (Math.sin(f * 89 + g.t * 2) * 640 + 640);
            const fy = (Math.cos(f * 77 + g.t * 1.5) * 360 + 360);
            ctx.beginPath(); ctx.arc(fx, fy, 2.5, 0, Math.PI*2); ctx.fill();
        }
    }
    if (g.weather === 'rain') {
        ctx.strokeStyle = 'rgba(200, 220, 255, 0.6)'; ctx.lineWidth = 1.5;
        for (let r = 0; r < 120; r++) {
            const rx = (r * 113 + g.t * 300) % 1280;
            const ry = (r * 89 + g.t * 500) % 720;
            ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 6, ry + 18); ctx.stroke();
        }
    }

    // Global Phase Tint
    ctx.fillStyle = tint.overlay;
    ctx.fillRect(0, 0, 1280, 720);
}

