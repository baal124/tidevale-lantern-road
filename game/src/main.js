import { createGame, updateGame, pressInteract, pressVehicle, setWaypoint, clearWaypoint } from './game.js';
import { drawGame, cameraFor } from './render.js';
import { applyShot } from './shots.js';
import { ensureAudio, toggleMute, sfx } from './audio.js';
import { WORLD } from './world.js';

window.addEventListener('DOMContentLoaded', () => {
    const canvas = document.getElementById('gameCanvas');
    if (!canvas) {
        console.error('Canvas #gameCanvas not found');
        return;
    }
    const ctx = canvas.getContext('2d');

    // Parse URL params
    const params = new URLSearchParams(window.location.search);
    const seed = parseInt(params.get('seed')) || 7;
    const shot = params.get('shot');

    const g = createGame(seed);
    window.__tidevale = g;

    if (shot) {
        applyShot(g, shot);
    }

    const input = {
        up: false,
        down: false,
        left: false,
        right: false,
        sprint: false
    };

    // Keyboard listeners
    window.addEventListener('keydown', e => {
        ensureAudio();
        const code = e.code;
        const key = e.key.toLowerCase();

        if (code === 'KeyW' || code === 'ArrowUp') input.up = true;
        if (code === 'KeyS' || code === 'ArrowDown') input.down = true;
        if (code === 'KeyA' || code === 'ArrowLeft') input.left = true;
        if (code === 'KeyD' || code === 'ArrowRight') input.right = true;
        if (code === 'ShiftLeft' || code === 'ShiftRight') input.sprint = true;

        if (code === 'KeyE') {
            pressInteract(g);
        }
        if (code === 'KeyF') {
            pressVehicle(g);
        }
        if (code === 'KeyM' || code === 'Tab' || code === 'KeyQ') {
            e.preventDefault();
            if (g.mode === 'play') g.mode = 'map';
            else if (g.mode === 'map') g.mode = 'play';
        }
        if (code === 'KeyP' || code === 'Escape') {
            e.preventDefault();
            if (g.mode === 'map') {
                g.mode = 'play';
            } else if (g.mode === 'play') {
                g.mode = 'pause';
            } else if (g.mode === 'pause') {
                g.mode = 'play';
            }
        }
        if (code === 'Enter') {
            if (g.mode === 'title') {
                g.mode = 'play';
                sfx('quest');
            } else if (g.mode === 'win') {
                g.mode = 'play';
                g.questIndex = 0;
                g.coins += 20;
            }
        }
        if (code === 'KeyR') {
            if (g.mode === 'pause' || g.mode === 'win') {
                const newG = createGame(seed);
                Object.assign(g, newG);
                g.mode = 'play';
            }
        }
        if (code === 'KeyN') {
            toggleMute();
        }
    });

    window.addEventListener('keyup', e => {
        const code = e.code;
        if (code === 'KeyW' || code === 'ArrowUp') input.up = false;
        if (code === 'KeyS' || code === 'ArrowDown') input.down = false;
        if (code === 'KeyA' || code === 'ArrowLeft') input.left = false;
        if (code === 'KeyD' || code === 'ArrowRight') input.right = false;
        if (code === 'ShiftLeft' || code === 'ShiftRight') input.sprint = false;
    });

    // Mouse click handling for map / waypoint
    canvas.addEventListener('click', e => {
        ensureAudio();
        const rect = canvas.getBoundingClientRect();
        const clientX = e.clientX - rect.left;
        const clientY = e.clientY - rect.top;
        
        // Scale client coords to 1280x720 canvas internal resolution
        const scaleX = 1280 / rect.width;
        const scaleY = 720 / rect.height;
        const x = clientX * scaleX;
        const y = clientY * scaleY;

        if (g.mode === 'title') {
            g.mode = 'play';
            sfx('quest');
            return;
        }

        // Check if clicking minimap (top-right: 1020..1256, 24..186)
        if (x >= 1020 && x <= 1256 && y >= 24 && y <= 186) {
            const mmX = 1028, mmY = 46, mmW = 220, mmH = 140;
            const relX = (x - mmX) / mmW;
            const relY = (y - mmY) / mmH;
            if (relX >= 0 && relX <= 1 && relY >= 0 && relY <= 1) {
                const worldX = relX * WORLD.w;
                const worldY = relY * WORLD.h;
                setWaypoint(g, worldX, worldY);
                return;
            }
        }

        // Check if map mode open
        if (g.mode === 'map') {
            // Full map panel bounds: 240..1040, 150..620
            const mx = 240, my = 150, mw = 800, mh = 470;
            if (x >= mx && x <= mx + mw && y >= my && y <= my + mh) {
                const relX = (x - mx) / mw;
                const relY = (y - my) / mh;
                const worldX = relX * WORLD.w;
                const worldY = relY * WORLD.h;
                setWaypoint(g, worldX, worldY);
                g.mode = 'play';
                return;
            } else {
                // Clicking outside map closes it
                g.mode = 'play';
                return;
            }
        }

        // Play mode click -> set waypoint in world
        if (g.mode === 'play') {
            const cam = cameraFor(g);
            const worldX = cam.x + x;
            const worldY = cam.y + y;
            setWaypoint(g, worldX, worldY);
        }
    });

    // Game loop
    let lastTime = performance.now();
    function loop(now) {
        const dt = Math.min(0.033, (now - lastTime) / 1000);
        lastTime = now;

        updateGame(g, dt, input);
        drawGame(ctx, g);

        requestAnimationFrame(loop);
    }

    requestAnimationFrame(loop);
});
