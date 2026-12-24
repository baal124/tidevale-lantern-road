import { WORLD, DISTRICTS, LANDMARKS, ROADS, BUILDINGS, STALLS, isWater } from './world.js';

export function phaseTint(timeMin) {
    const hour = (timeMin / 60) % 24;
    if (hour >= 5 && hour < 8) return { overlay: 'rgba(255, 200, 150, 0.2)', lampGlow: 0.5, label: 'Dawn' };
    if (hour >= 8 && hour < 17) return { overlay: 'rgba(0, 0, 0, 0)', lampGlow: 0, label: 'Day' };
    if (hour >= 17 && hour < 19) return { overlay: 'rgba(255, 150, 50, 0.3)', lampGlow: 0.3, label: 'Golden Hour' };
    if (hour >= 19 && hour < 21) return { overlay: 'rgba(100, 50, 150, 0.4)', lampGlow: 0.8, label: 'Dusk' };
    return { overlay: 'rgba(0, 0, 20, 0.6)', lampGlow: 1, label: 'Night' };
}

export function drawCharacter(ctx, x, y, opts = {}) {
    const { colour = '#20b2aa', hat = 'hat', dir = 0, walkPhase = 0, moving = false, lantern = true, scale = 1 } = opts;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);

    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath();
    ctx.ellipse(0, 0, 15, 8, 0, 0, Math.PI * 2);
    ctx.fill();

    const bob = moving ? Math.abs(Math.sin(walkPhase * 10)) * 5 : 0;
    const legSwing = moving ? Math.sin(walkPhase * 10) * 10 : 0;

    // Legs
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-5, -5); ctx.lineTo(-5 + legSwing, 0);
    ctx.moveTo(5, -5); ctx.lineTo(5 - legSwing, 0);
    ctx.stroke();

    // Body (Cloak)
    ctx.fillStyle = colour;
    ctx.strokeStyle = '#111';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(-12, -bob);
    ctx.lineTo(12, -bob);
    ctx.lineTo(16, -35 - bob);
    ctx.lineTo(-16, -35 - bob);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Head
    ctx.fillStyle = '#ffdbac';
    ctx.beginPath();
    ctx.arc(0, -42 - bob, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Hat
    ctx.fillStyle = '#d2b48c';
    if (hat === 'hat') { // Straw hat
        ctx.beginPath();
        ctx.ellipse(0, -48 - bob, 22, 6, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -50 - bob, 8, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
    } else if (hat === 'cap') {
        ctx.fillStyle = '#444';
        ctx.beginPath();
        ctx.arc(0, -48 - bob, 10, Math.PI, 0);
        ctx.fill();
        ctx.stroke();
        ctx.fillRect(0, -48 - bob, 15, 3);
    } else if (hat === 'hood') {
        ctx.fillStyle = colour;
        ctx.beginPath();
        ctx.arc(0, -45 - bob, 12, Math.PI * 1.1, Math.PI * 1.9);
        ctx.fill();
        ctx.stroke();
    }

    // Lantern
    if (lantern) {
        const lx = 18 * (dir >= 0 ? 1 : -1);
        const ly = -25 - bob;
        ctx.strokeStyle = '#444';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(lx - 5, ly); ctx.lineTo(lx + 5, ly);
        ctx.lineTo(lx, ly - 10); ctx.closePath();
        ctx.stroke();
        ctx.fillStyle = '#ffff00';
        ctx.beginPath();
        ctx.arc(lx, ly - 4, 4, 0, Math.PI * 2);
        ctx.fill();
        // Glow
        const grad = ctx.createRadialGradient(lx, ly - 4, 0, lx, ly - 4, 20);
        grad.addColorStop(0, 'rgba(255, 255, 0, 0.4)');
        grad.addColorStop(1, 'rgba(255, 255, 0, 0)');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(lx, ly - 4, 20, 0, Math.PI * 2);
        ctx.fill();
    }

    ctx.restore();
}

export function drawScooter(ctx, x, y, angle, riderColour) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.fillRect(-25, -10, 50, 20);
    // Body
    ctx.fillStyle = '#ff4444';
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-20, -8, 40, 16, 4);
    ctx.fill(); ctx.stroke();
    // Handlebar
    ctx.beginPath();
    ctx.moveTo(15, -12); ctx.lineTo(15, 12);
    ctx.stroke();
    ctx.restore();
}

export function drawBoat(ctx, x, y, angle) {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    // Shadow
    ctx.fillStyle = 'rgba(0,0,0,0.2)';
    ctx.beginPath(); ctx.ellipse(0, 0, 45, 25, 0, 0, Math.PI*2); ctx.fill();
    // Hull
    ctx.fillStyle = '#8b4513';
    ctx.strokeStyle = '#222';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(-40, -20); ctx.lineTo(30, -20); ctx.lineTo(45, 0); ctx.lineTo(30, 20); ctx.lineTo(-40, 20); ctx.closePath();
    ctx.fill(); ctx.stroke();
    // Benches
    ctx.fillStyle = '#a0522d';
    ctx.fillRect(-10, -18, 5, 36);
    ctx.fillRect(15, -18, 5, 36);
    ctx.restore();
}

export function drawScene(ctx, g, cam) {
    const tint = phaseTint(g.timeMin);
    
    // 1. Water Background
    const seaGrad = ctx.createRadialGradient(WORLD.w/2 - cam.x, WORLD.h/2 - cam.y, 0, WORLD.w/2 - cam.x, WORLD.h/2 - cam.y, WORLD.w);
    seaGrad.addColorStop(0, '#1e3f66');
    seaGrad.addColorStop(1, '#0e1f33');
    ctx.fillStyle = seaGrad;
    ctx.fillRect(0, 0, 1280, 720);

    ctx.save();
    ctx.translate(-cam.x, -cam.y);

    // Waves
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.1)';
    ctx.lineWidth = 2;
    for (let i = 0; i < 40; i++) {
        const wx = (Math.sin(i * 123) * WORLD.w + g.t * 50) % WORLD.w;
        const wy = (Math.cos(i * 456) * WORLD.h + g.t * 30) % WORLD.h;
        ctx.beginPath();
        ctx.arc(wx, wy, 20, 0, Math.PI);
        ctx.stroke();
    }

    // 2. Island Ground
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.1) {
        const wobble = 0.05 * Math.sin(8 * a) + 0.02 * Math.sin(15 * a);
        const r = 1 + wobble;
        const px = 1600 + 1420 * r * Math.cos(a);
        const py = 1100 + 920 * r * Math.sin(a);
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.fillStyle = '#f4e4bc'; // Sand
    ctx.fill();
    ctx.strokeStyle = '#d4c49c';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Grass Mask
    ctx.save();
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.1) {
        const wobble = 0.05 * Math.sin(8 * a) + 0.02 * Math.sin(15 * a);
        const r = 1 + wobble;
        const px = 1600 + 1380 * r * Math.cos(a);
        const py = 1100 + 880 * r * Math.sin(a);
        if (a === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.clip();
    
    ctx.fillStyle = '#4a8a4a'; // Main grass
    ctx.fillRect(0, 0, WORLD.w, WORLD.h);
    
    // District Color Patches
    for (const d of DISTRICTS) {
        const g2 = ctx.createRadialGradient(d.x, d.y, 0, d.x, d.y, d.r);
        g2.addColorStop(0, d.colour + '66');
        g2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = g2;
        ctx.beginPath(); ctx.arc(d.x, d.y, d.r, 0, Math.PI*2); ctx.fill();
    }

    // Farm Stripes
    ctx.strokeStyle = 'rgba(0,0,0,0.1)';
    ctx.lineWidth = 10;
    for (let x = 2300; x < 2800; x += 40) {
        ctx.beginPath(); ctx.moveTo(x, 800); ctx.lineTo(x, 1200); ctx.stroke();
    }

    // Lake & River (Water again)
    ctx.fillStyle = '#1e3f66';
    ctx.beginPath(); ctx.ellipse(640, 1220, 300, 210, 0, 0, Math.PI*2); ctx.fill(); // Lake
    ctx.lineWidth = 110; ctx.lineCap = 'round'; ctx.strokeStyle = '#1e3f66';
    ctx.beginPath(); ctx.moveTo(820, 1300); ctx.lineTo(1420, 1480); ctx.lineTo(1560, 1900); ctx.stroke(); // River
    
    ctx.restore(); // End grass mask

    // 3. Roads
    ctx.lineWidth = 30;
    ctx.strokeStyle = '#d2b48c';
    ctx.lineJoin = 'round';
    for (const road of ROADS) {
        ctx.beginPath();
        road.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.stroke();
    }
    // Road center line
    ctx.lineWidth = 2;
    ctx.strokeStyle = 'rgba(255,255,255,0.3)';
    ctx.setLineDash([10, 10]);
    for (const road of ROADS) {
        ctx.beginPath();
        road.forEach((p, i) => { if (i === 0) ctx.moveTo(p[0], p[1]); else ctx.lineTo(p[0], p[1]); });
        ctx.stroke();
    }
    ctx.setLineDash([]);

    // 4. Scenery & Buildings (Depth Sorted)
    const drawables = [];
    const trees = (g.scenery && g.scenery.trees) || [];
    trees.forEach(t => drawables.push({ y: t.y, draw: () => {
        ctx.fillStyle = t.kind === 'pine' ? '#1a331a' : t.kind === 'willow' ? '#4a6a4a' : '#2d5d2d';
        ctx.beginPath(); ctx.moveTo(t.x, t.y); ctx.lineTo(t.x-20*t.s, t.y); ctx.lineTo(t.x, t.y-60*t.s); ctx.lineTo(t.x+20*t.s, t.y); ctx.fill();
        ctx.stroke();
    }}));
    
    BUILDINGS.forEach(b => drawables.push({ y: b.y + b.h, draw: () => {
        // Shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.fillRect(b.x-5, b.y-5, b.w+10, b.h+10);
        // Walls
        ctx.fillStyle = b.wall;
        ctx.strokeStyle = '#222'; ctx.lineWidth = 3;
        ctx.fillRect(b.x, b.y, b.w, b.h); ctx.strokeRect(b.x, b.y, b.w, b.h);
        // Roof
        ctx.fillStyle = b.roof;
        ctx.beginPath();
        ctx.moveTo(b.x - 5, b.y); ctx.lineTo(b.x + b.w + 5, b.y);
        ctx.lineTo(b.x + b.w/2, b.y - 30); ctx.closePath();
        ctx.fill(); ctx.stroke();
        // Label
        ctx.fillStyle = '#000'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'center';
        ctx.fillText(b.label, b.x + b.w/2, b.y + b.h/2 + 5);
    }}));

    LANDMARKS.forEach(l => drawables.push({ y: l.y, draw: () => {
        if (l.kind === 'lighthouse') {
            ctx.fillStyle = '#eee'; ctx.strokeStyle = '#222'; ctx.lineWidth = 4;
            ctx.fillRect(l.x-20, l.y-100, 40, 100); ctx.strokeRect(l.x-20, l.y-100, 40, 100);
            ctx.fillStyle = '#ff4444'; ctx.fillRect(l.x-20, l.y-100, 40, 20); ctx.fillRect(l.x-20, l.y-60, 40, 20);
            if (tint.lampGlow > 0.3) {
                ctx.save(); ctx.translate(l.x, l.y-90); ctx.rotate(g.t);
                const beam = ctx.createRadialGradient(0,0,0, 150,0,300);
                beam.addColorStop(0, 'rgba(255,255,200,0.8)'); beam.addColorStop(1, 'rgba(255,255,200,0)');
                ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(300, -60); ctx.lineTo(300, 60); ctx.fill();
                ctx.restore();
            }
        }
        if (l.kind === 'windmill') {
            ctx.fillStyle = '#deb887'; ctx.fillRect(l.x-15, l.y-50, 30, 50); ctx.strokeRect(l.x-15, l.y-50, 30, 50);
            ctx.save(); ctx.translate(l.x, l.y-45); ctx.rotate(g.windmillAngle);
            ctx.strokeStyle = '#eee'; ctx.lineWidth = 8;
            for(let i=0; i<4; i++) { ctx.rotate(Math.PI/2); ctx.beginPath(); ctx.moveTo(0,0); ctx.lineTo(40,0); ctx.stroke(); }
            ctx.restore();
        }
    }}));

    const npcs = g.npcs || [];
    npcs.forEach(n => drawables.push({ y: n.y, draw: () => {
        drawCharacter(ctx, n.x, n.y, { colour: n.colour, hat: n.hat, lantern: false });
        ctx.fillStyle = '#000'; ctx.font = 'bold 14px sans-serif'; ctx.textAlign = 'center';
        ctx.fillText(n.name, n.x, n.y - 65);
        if (g.questNpcId === n.id) {
            ctx.fillStyle = '#ffff00'; ctx.beginPath(); ctx.arc(n.x, n.y - 90, 12, 0, Math.PI*2); ctx.fill();
            ctx.fillStyle = '#000'; ctx.fillText('!', n.x, n.y - 85);
        }
    }}));

    // Player
    drawables.push({ y: g.player.y, draw: () => {
        if (g.player.vehicle === 'scooter') drawScooter(ctx, g.player.x, g.player.y, g.player.angle, g.player.colour);
        else if (g.player.vehicle === 'boat') drawBoat(ctx, g.player.x, g.player.y, g.player.angle);
        drawCharacter(ctx, g.player.x, g.player.y, g.player);
    }});

    drawables.sort((a,b) => a.y - b.y).forEach(d => d.draw());

    // 5. Overlays
    if (g.objective) {
        ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(g.objective.x, g.objective.y, 40 + Math.sin(g.t*5)*10, 0, Math.PI*2); ctx.stroke();
    }

    ctx.restore(); // End world space

    // 6. Global Tint
    ctx.fillStyle = tint.overlay;
    ctx.fillRect(0, 0, 1280, 720);
}
