import { WORLD, DISTRICTS, LANDMARKS, ROADS, isWater } from './world.js';
import { drawScene, phaseTint, drawCharacter } from './art.js';
import { currentQuest } from './game.js';

export function cameraFor(g) {
    const p = g.player;
    const camW = 1280;
    const camH = 720;
    let cx = p.x - camW / 2;
    let cy = p.y - camH / 2;
    cx = Math.max(0, Math.min(WORLD.w - camW, cx));
    cy = Math.max(0, Math.min(WORLD.h - camH, cy));
    return { x: cx, y: cy };
}

export function drawGame(ctx, g) {
    ctx.clearRect(0, 0, 1280, 720);

    if (g.mode === 'title') {
        // Panning title camera with rich new art
        const titleCam = {
            x: 1600 + Math.sin(g.t * 0.3) * 400 - 640,
            y: 1300 + Math.cos(g.t * 0.2) * 200 - 360
        };
        drawScene(ctx, g, titleCam);

        // Dark moody vignette overlay
        ctx.fillStyle = 'rgba(10, 15, 30, 0.55)';
        ctx.fillRect(0, 0, 1280, 720);

        // Title Panel / Card
        ctx.fillStyle = 'rgba(255, 246, 224, 0.96)';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(160, 80, 960, 560, 16);
        ctx.fill();
        ctx.stroke();

        ctx.fillStyle = '#2c1810';
        ctx.font = 'bold 88px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('TIDEVALE', 640, 185);

        ctx.font = 'italic 28px serif';
        ctx.fillStyle = '#654321';
        ctx.fillText('— The Lantern Road —', 640, 230);

        ctx.font = '18px monospace';
        ctx.fillStyle = '#3a2e2b';
        ctx.fillText('An Open World Journey of Coastal Discovery & Light', 640, 270);

        // How-to / Controls panel
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.strokeStyle = '#c2b280';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(210, 300, 420, 220, 10);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#2c1810';
        ctx.font = 'bold 18px monospace';
        ctx.textAlign = 'left';
        ctx.fillText('CONTROLS & GUIDE', 235, 335);
        ctx.font = '15px monospace';
        ctx.fillStyle = '#444';
        const controls = [
            'WASD / Arrows — Move character',
            'Shift — Sprint on foot',
            'E — Talk, Collect, Repair, Light',
            'F — Mount / Dismount Scooter & Boat',
            'M — Toggle Full Map (Click to route)',
            'Click anywhere in world — Set Waypoint',
            'P — Pause · N — Mute Audio'
        ];
        controls.forEach((c, i) => {
            ctx.fillText('• ' + c, 235, 365 + i * 22);
        });

        // Quest chain preview
        ctx.fillStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.roundRect(650, 300, 420, 220, 10);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#2c1810';
        ctx.font = 'bold 18px monospace';
        ctx.fillText('JOURNEY QUESTS (1 — 6)', 675, 335);
        ctx.font = '14px monospace';
        ctx.fillStyle = '#444';
        const questsPreview = [
            '1. The Lantern Oil (Meet Bram)',
            '2. Oil for Market Lamps (Sella)',
            '3. Sunberries for Festival (Farm)',
            '4. Three Wind Gears (Highlands)',
            '5. Wake the Windmill (Wren)',
            '6. Light the Great Lantern (Lighthouse)'
        ];
        questsPreview.forEach((qp, i) => {
            ctx.fillText(qp, 675, 365 + i * 22);
        });

        // Press Enter prompt
        ctx.fillStyle = '#2c1810';
        ctx.font = 'bold 22px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Press ENTER to begin — Harbor Town, 09:20', 640, 575);
        return;
    }

    // Play / Map / Pause / Win rendering
    const cam = cameraFor(g);
    drawScene(ctx, g, cam);

    if (!g.noTint) {
        const tint = phaseTint(g.timeMin);
        ctx.fillStyle = tint.overlay;
        ctx.fillRect(0, 0, 1280, 720);
    }

    // Vignette
    const vig = ctx.createRadialGradient(640, 360, 400, 640, 360, 750);
    vig.addColorStop(0, 'rgba(0,0,0,0)');
    vig.addColorStop(1, 'rgba(0,0,0,0.35)');
    ctx.fillStyle = vig;
    ctx.fillRect(0, 0, 1280, 720);

    // HUD: Top-Left Objective Panel (Sized to fit title text without clipping)
    const q = currentQuest(g);
    ctx.fillStyle = 'rgba(255, 246, 224, 0.95)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(24, 24, 400, 120, 10);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#2c1810';
    ctx.font = 'bold 13px monospace';
    ctx.textAlign = 'left';
    if (q) {
        ctx.fillText(`TASK ${q.id}/6 — ${q.title}`, 40, 50);
        ctx.font = '13px monospace';
        ctx.fillStyle = '#555';
        ctx.fillText(q.desc, 40, 72);

        if (q.need > 1) {
            ctx.font = 'bold 14px monospace';
            ctx.fillStyle = '#8b4513';
            ctx.fillText(`Progress: ${g.progress} / ${q.need}`, 40, 98);
        } else if (g.objective) {
            const dist = Math.hypot(g.player.x - g.objective.x, g.player.y - g.objective.y);
            ctx.font = '13px monospace';
            ctx.fillStyle = '#654321';
            ctx.fillText(`Route: ${Math.round(dist)} m to ${g.objective.label}`, 40, 98);
        }
    } else {
        ctx.fillText('ALL TASKS COMPLETE', 40, 50);
        ctx.font = '14px monospace';
        ctx.fillStyle = '#444';
        ctx.fillText('Explore freely or light lamps!', 40, 75);
    }

    // Coins & Lanterns badge
    ctx.font = 'bold 14px monospace';
    ctx.fillStyle = '#b8860b';
    ctx.fillText(`🪙 Coins: ${g.coins}   🏮 Lit: ${g.lanternsLit}/6`, 40, 124);

    // Minimap Top-Right (236x170) with tiny district labels, dashed gold route, gold star, player arrow, vehicle dot, N arrow
    const mmX = 1280 - 260, mmY = 24, mmW = 236, mmH = 170;
    ctx.fillStyle = 'rgba(255, 246, 224, 0.95)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(mmX, mmY, mmW, mmH, 10);
    ctx.fill(); ctx.stroke();

    ctx.save();
    ctx.beginPath();
    ctx.roundRect(mmX + 8, mmY + 24, mmW - 16, mmH - 32, 6);
    ctx.clip();

    // Minimap background (Water)
    ctx.fillStyle = '#1d3557';
    ctx.fillRect(mmX + 8, mmY + 24, mmW - 16, mmH - 32);

    const scaleX = (mmW - 16) / WORLD.w;
    const scaleY = (mmH - 32) / WORLD.h;
    const toMm = (x, y) => ({
        x: mmX + 8 + x * scaleX,
        y: mmY + 24 + y * scaleY
    });

    // Island on minimap (Spring Green)
    ctx.fillStyle = '#52b788';
    ctx.beginPath();
    for (let a = 0; a <= Math.PI * 2; a += 0.2) {
        const r = 1 + 0.05 * Math.sin(8 * a);
        const pt = toMm(1600 + 1420 * r * Math.cos(a), 1100 + 920 * r * Math.sin(a));
        if (a === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    }
    ctx.fill();

    // Lake on minimap
    ctx.fillStyle = '#1d3557';
    ctx.beginPath();
    const mlpt = toMm(640, 1220);
    ctx.ellipse(mlpt.x, mlpt.y, 300 * scaleX, 210 * scaleY, 0, 0, Math.PI * 2);
    ctx.fill();

    // River on minimap
    ctx.strokeStyle = '#1d3557';
    ctx.lineWidth = 2;
    const riverPts = [[820, 1300], [1420, 1480], [1560, 1900]];
    ctx.beginPath();
    riverPts.forEach((p, i) => {
        const pt = toMm(p[0], p[1]);
        if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
    });
    ctx.stroke();

    // Roads on minimap
    ctx.strokeStyle = '#dda15e';
    ctx.lineWidth = 2;
    for (const road of ROADS) {
        ctx.beginPath();
        road.forEach((p, i) => {
            const pt = toMm(p[0], p[1]);
            if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();
    }

    // Tiny District labels on minimap
    DISTRICTS.forEach(d => {
        const dpt = toMm(d.x, d.y);
        ctx.fillStyle = '#ffffff';
        ctx.font = 'bold 9px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(d.name.split(' ')[0], dpt.x, dpt.y);
    });

    // Thick dashed gold route line player -> objective on minimap
    if (g.objective) {
        const opt = toMm(g.objective.x, g.objective.y);
        const ppt = toMm(g.player.x, g.player.y);
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2.5;
        ctx.setLineDash([4, 4]);
        ctx.beginPath(); ctx.moveTo(ppt.x, ppt.y); ctx.lineTo(opt.x, opt.y); ctx.stroke();
        ctx.setLineDash([]);

        // Gold star at objective
        ctx.fillStyle = '#ffd700';
        ctx.beginPath(); ctx.arc(opt.x, opt.y, 5, 0, Math.PI*2); ctx.fill();
    }

    // Vehicle dot or parked vehicle on minimap
    if (g.scooter) {
        const spt = toMm(g.scooter.x, g.scooter.y);
        ctx.fillStyle = '#e63946'; ctx.beginPath(); ctx.arc(spt.x, spt.y, 3, 0, Math.PI*2); ctx.fill();
    }
    if (g.boat) {
        const bpt = toMm(g.boat.x, g.boat.y);
        ctx.fillStyle = '#8b5a2b'; ctx.beginPath(); ctx.arc(bpt.x, bpt.y, 4, 0, Math.PI*2); ctx.fill();
    }

    // White player arrow with dark outline
    const ppt = toMm(g.player.x, g.player.y);
    ctx.fillStyle = '#ffffff';
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(ppt.x, ppt.y, 4.5, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();

    ctx.restore();

    ctx.fillStyle = '#2c1810';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText('MAP · N ↑', mmX + mmW / 2, mmY + 16);

    // Bottom-Left District + Controls hint
    ctx.fillStyle = 'rgba(255, 246, 224, 0.92)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(24, 650, 360, 48, 8);
    ctx.fill(); ctx.stroke();

    ctx.fillStyle = '#2c1810';
    ctx.font = 'bold 16px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(g.district, 40, 672);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#555';
    ctx.fillText('M: Map · P: Pause · WASD: Move · F: Vehicle', 40, 690);

    // Bottom-Right Clock & Status
    ctx.fillStyle = 'rgba(255, 246, 224, 0.92)';
    ctx.strokeStyle = '#d4af37';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(1280 - 320, 650, 296, 48, 8);
    ctx.fill(); ctx.stroke();

    const hour = Math.floor(g.timeMin / 60);
    const min = Math.floor(g.timeMin % 60);
    const timeStr = `${String(hour).padStart(2, '0')}:${String(min).padStart(2, '0')}`;
    const tint = phaseTint(g.timeMin);
    const vehicleStr = g.player.vehicle === 'foot' ? 'On foot' : g.player.vehicle === 'scooter' ? 'Scooter 38 km/h' : 'Sailing';

    ctx.fillStyle = '#2c1810';
    ctx.font = 'bold 15px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(`${timeStr} (${tint.label})`, 1280 - 302, 672);
    ctx.font = '12px monospace';
    ctx.fillStyle = '#555';
    ctx.fillText(`Weather: ${g.weather} · ${vehicleStr}`, 1280 - 302, 690);

    // Prompt Pill (Bottom-Centre) - HIDE while dialogue is open
    if (g.prompt && !g.dialogue) {
        ctx.font = 'bold 24px monospace';
        const pw = ctx.measureText(g.prompt).width + 60;
        ctx.fillStyle = 'rgba(44, 24, 16, 0.94)';
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(640 - pw / 2, 570, pw, 50, 25);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#fff6e0';
        ctx.textAlign = 'center';
        ctx.fillText(g.prompt, 640, 602);
    }

    // Message Toast (Above Prompt / Centre)
    if (g.message) {
        ctx.font = 'bold 16px monospace';
        const mw = ctx.measureText(g.message).width + 40;
        ctx.fillStyle = 'rgba(255, 246, 224, 0.95)';
        ctx.strokeStyle = '#8b4513';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.roundRect(640 - mw / 2, 515, mw, 38, 19);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#2c1810';
        ctx.textAlign = 'center';
        ctx.fillText(g.message, 640, 539);
    }

    // Dialogue Box (Compact height so player/boat stays visible, positioned above bottom HUD)
    if (g.dialogue) {
        ctx.fillStyle = 'rgba(255, 246, 224, 0.97)';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.roundRect(220, 480, 840, 130, 14);
        ctx.fill(); ctx.stroke();

        // Speaker name & role
        ctx.fillStyle = '#2c1810';
        ctx.font = 'bold 18px monospace';
        ctx.textAlign = 'left';
        ctx.fillText(`${g.dialogue.name} — ${g.dialogue.role}`, 250, 512);

        // Line text
        ctx.font = '20px monospace';
        ctx.fillStyle = '#3a2e2b';
        const lineText = g.dialogue.lines[g.dialogue.line] || '';
        ctx.fillText(lineText, 250, 550);

        ctx.font = 'bold 14px monospace';
        ctx.fillStyle = '#b8860b';
        ctx.textAlign = 'right';
        ctx.fillText('E ▸ Next', 1030, 592);
    }

    // Banner (Very top centre y 14, height 64, width 470, centred x 640)
    if (g.banner) {
        ctx.fillStyle = 'rgba(44, 24, 16, 0.94)';
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.roundRect(640 - 235, 14, 470, 64, 12);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#ffd700';
        ctx.font = 'bold 26px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(g.banner.text, 640, 42);

        ctx.font = '16px monospace';
        ctx.fillStyle = '#fff6e0';
        ctx.fillText(g.banner.sub, 640, 66);
    }

    // Full Map Overlay when mode 'map'
    if (g.mode === 'map') {
        ctx.fillStyle = 'rgba(10, 15, 30, 0.8)';
        ctx.fillRect(0, 0, 1280, 720);

        // Parchment map panel (~980x620)
        ctx.fillStyle = 'rgba(255, 246, 224, 0.98)';
        ctx.strokeStyle = '#d4af37';
        ctx.lineWidth = 5;
        ctx.beginPath();
        ctx.roundRect(140, 45, 1000, 630, 18);
        ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#2c1810';
        ctx.font = 'bold 26px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('Map of Tidevale — The Lantern Road', 640, 85);
        ctx.font = '13px monospace';
        ctx.fillStyle = '#654321';
        ctx.fillText('M / Esc to close · Click anywhere on map to set route waypoint', 640, 105);

        // Render mini world map inside panel (centered at 640, 360, size ~760x420)
        const mx = 180, my = 120, mw = 920, mh = 430;
        ctx.save();
        ctx.beginPath();
        ctx.roundRect(mx, my, mw, mh, 10);
        ctx.clip();

        // Sea
        ctx.fillStyle = '#1d3557';
        ctx.fillRect(mx, my, mw, mh);

        const mScaleX = mw / WORLD.w;
        const mScaleY = mh / WORLD.h;
        const toFullMap = (x, y) => ({
            x: mx + x * mScaleX,
            y: my + y * mScaleY
        });

        // Island (Spring Green)
        ctx.fillStyle = '#52b788';
        ctx.beginPath();
        for (let a = 0; a <= Math.PI * 2; a += 0.1) {
            const r = 1 + 0.05 * Math.sin(8 * a);
            const pt = toFullMap(1600 + 1420 * r * Math.cos(a), 1100 + 920 * r * Math.sin(a));
            if (a === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        }
        ctx.fill();

        // Lake & River on full map
        ctx.fillStyle = '#1d3557';
        ctx.beginPath();
        const flpt = toFullMap(640, 1220);
        ctx.ellipse(flpt.x, flpt.y, 300 * mScaleX, 210 * mScaleY, 0, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#1d3557';
        ctx.lineWidth = 3;
        const riverPts = [[820, 1300], [1420, 1480], [1560, 1900]];
        ctx.beginPath();
        riverPts.forEach((p, i) => {
            const pt = toFullMap(p[0], p[1]);
            if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
        });
        ctx.stroke();

        // Roads
        ctx.strokeStyle = '#dda15e';
        ctx.lineWidth = 3;
        for (const road of ROADS) {
            ctx.beginPath();
            road.forEach((p, i) => {
                const pt = toFullMap(p[0], p[1]);
                if (i === 0) ctx.moveTo(pt.x, pt.y); else ctx.lineTo(pt.x, pt.y);
            });
            ctx.stroke();
        }

        // District tint circles smaller + translucent so labels sit ON TOP with dark outline and never crossed out
        DISTRICTS.forEach(d => {
            const pt = toFullMap(d.x, d.y);
            ctx.fillStyle = 'rgba(255, 255, 255, 0.25)';
            ctx.beginPath(); ctx.arc(pt.x, pt.y, 40, 0, Math.PI * 2); ctx.fill();

            // Label on top with dark outline
            ctx.font = 'bold 13px monospace';
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#000';
            ctx.fillStyle = '#ffd700';
            ctx.strokeText(d.name, pt.x, pt.y + 4);
            ctx.fillText(d.name, pt.x, pt.y + 4);
        });

        // Landmark glyphs (lighthouse, windmill, clock tower)
        LANDMARKS.forEach(l => {
            const lpt = toFullMap(l.x, l.y);
            ctx.fillStyle = '#ffb703'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(lpt.x, lpt.y, 6, 0, Math.PI*2); ctx.fill(); ctx.stroke();
        });

        // Dashed gold route player -> objective on full map
        if (g.objective) {
            const fopt = toFullMap(g.objective.x, g.objective.y);
            const fppt = toFullMap(g.player.x, g.player.y);
            ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 3.5;
            ctx.setLineDash([8, 8]);
            ctx.beginPath(); ctx.moveTo(fppt.x, fppt.y); ctx.lineTo(fopt.x, fopt.y); ctx.stroke();
            ctx.setLineDash([]);

            // Gold star at objective
            ctx.fillStyle = '#ffd700'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(fopt.x, fopt.y, 9, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // Waypoint flag on full map
        if (g.waypoint) {
            const fwpt = toFullMap(g.waypoint.x, g.waypoint.y);
            ctx.fillStyle = '#e63946'; ctx.strokeStyle = '#000'; ctx.lineWidth = 2;
            ctx.beginPath(); ctx.arc(fwpt.x, fwpt.y, 7, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        }

        // Player marker with "YOU" label
        const fppt = toFullMap(g.player.x, g.player.y);
        ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
        ctx.beginPath(); ctx.arc(fppt.x, fppt.y, 8, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        ctx.font = 'bold 11px monospace'; ctx.fillStyle = '#fff'; ctx.strokeStyle = '#000'; ctx.lineWidth = 3;
        ctx.strokeText('YOU', fppt.x, fppt.y - 12);
        ctx.fillText('YOU', fppt.x, fppt.y - 12);

        ctx.restore();

        // Legend Row at bottom of full map panel
        ctx.fillStyle = '#2c1810';
        ctx.font = 'bold 13px monospace';
        ctx.textAlign = 'center';
        ctx.fillText('⭐ = Task Objective    📍 = Waypoint    — — = Route Path    ● = You', 640, 580);
    }

    // Pause Overlay
    if (g.mode === 'pause') {
        ctx.fillStyle = 'rgba(0,0,0,0.6)';
        ctx.fillRect(0, 0, 1280, 720);

        ctx.fillStyle = 'rgba(255, 246, 224, 0.95)';
        ctx.strokeStyle = '#d4af37'; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.roundRect(380, 200, 520, 320, 16); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#2c1810'; ctx.font = 'bold 36px monospace'; ctx.textAlign = 'center';
        ctx.fillText('GAME PAUSED', 640, 270);

        ctx.font = '18px monospace';
        ctx.fillStyle = '#444';
        ctx.fillText('P or ESC — Resume game', 640, 330);
        ctx.fillText('R — Restart day', 640, 370);
        ctx.fillText(`Coins: ${g.coins} · Tasks Completed: ${g.questIndex}/6`, 640, 430);
    }

    // Win Overlay
    if (g.mode === 'win') {
        ctx.fillStyle = 'rgba(10, 15, 30, 0.85)';
        ctx.fillRect(0, 0, 1280, 720);

        ctx.fillStyle = 'rgba(255, 246, 224, 0.97)';
        ctx.strokeStyle = '#ffd700'; ctx.lineWidth = 5;
        ctx.beginPath(); ctx.roundRect(240, 110, 800, 500, 18); ctx.fill(); ctx.stroke();

        ctx.fillStyle = '#2c1810'; ctx.font = 'bold 42px monospace'; ctx.textAlign = 'center';
        ctx.fillText('THE GREAT LANTERN IS LIT!', 640, 185);

        ctx.font = 'italic 22px serif'; ctx.fillStyle = '#654321';
        ctx.fillText('Tidevale is bathed in warm golden light. The festival begins!', 640, 230);

        ctx.font = '18px monospace'; ctx.fillStyle = '#333';
        ctx.fillText(`Journey Completed in ${Math.floor(g.t / 60)}m ${Math.floor(g.t % 60)}s`, 640, 290);
        ctx.fillText(`Coins Collected: ${g.coins}   Street Lamps Lit: ${g.lanternsLit}/6`, 640, 330);
        ctx.fillText(`Scooter Rides: ${g.stats.rides}   Boat Sails: ${g.stats.sails}   Conversations: ${g.stats.talks}`, 640, 370);

        ctx.font = 'bold 20px monospace'; ctx.fillStyle = '#2c1810';
        ctx.fillText('ENTER — Keep exploring · R — New journey', 640, 530);
    }
}

